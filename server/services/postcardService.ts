import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import {
  attractions,
  destinations,
  passportStamps,
  postcards,
  users,
} from '../../src/db/schema.ts';
import { ensureDatabaseSeeded } from '../db/seed.ts';
import { AuthValidationError } from './authService.ts';
import { FLASH_MODEL, GeminiConfigError, getGeminiClient } from './geminiClient.ts';
import { getMalaysiaDateKey } from './progressionHelpers.ts';
import { runAtomic } from '../db/atomic.ts';

export const DAILY_POSTCARD_LIMIT = 3;
const IMAGE_MODEL = 'gemini-3.1-flash-lite-image';

export interface PostcardDTO {
  id: number;
  destinationId: number;
  destinationName: string;
  destinationState: string;
  caption: string;
  imageDataUrl: string;
  createdDateKey: string;
  createdAt: string;
}

export interface PostcardGalleryDTO {
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
  dateKey: string;
  postcards: PostcardDTO[];
}

export interface GeneratePostcardResultDTO {
  postcard: PostcardDTO;
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
  dateKey: string;
}

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
]);

function normalizeImageMime(mime: string | undefined): string {
  const cleaned = (mime || 'image/png').split(';')[0].trim().toLowerCase();
  if (!ALLOWED_IMAGE_MIME_TYPES.has(cleaned)) {
    throw new Error(`Unsupported generated image MIME type: ${cleaned}`);
  }
  return cleaned;
}

function extractImageDataUrl(interaction: {
  output_image?: { data?: string; mime_type?: string };
  steps?: Array<{
    type?: string;
    content?: Array<{ type?: string; data?: string; mime_type?: string }>;
  }>;
}): string | null {
  if (interaction.output_image?.data) {
    const mime = normalizeImageMime(interaction.output_image.mime_type);
    return `data:${mime};base64,${interaction.output_image.data}`;
  }
  for (const step of interaction.steps ?? []) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'image' && block.data) {
          const mime = normalizeImageMime(block.mime_type);
          return `data:${mime};base64,${block.data}`;
        }
      }
    }
  }
  return null;
}

function mapGeminiImageError(err: unknown): GeminiConfigError {
  const message = err instanceof Error ? err.message : String(err);
  const lower = message.toLowerCase();
  if (
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('billing') ||
    lower.includes('paid') ||
    lower.includes('permission_denied') ||
    lower.includes('403')
  ) {
    return new GeminiConfigError(
      'AI Postcard image generation requires a billing-enabled Gemini API key in the .env file (then restart npm run dev).',
      429
    );
  }
  return new GeminiConfigError(
    'Kancil could not paint your postcard right now. Please try again in a moment!',
    502
  );
}

export async function getPostcardsForUser(
  userId: number
): Promise<PostcardGalleryDTO> {
  await ensureDatabaseSeeded();
  const dateKey = getMalaysiaDateKey();

  const rows = await db
    .select({
      id: postcards.id,
      destinationId: postcards.destinationId,
      destinationName: destinations.name,
      destinationState: destinations.state,
      caption: postcards.caption,
      imageDataUrl: postcards.imageDataUrl,
      createdDateKey: postcards.createdDateKey,
      createdAt: postcards.createdAt,
    })
    .from(postcards)
    .innerJoin(destinations, eq(postcards.destinationId, destinations.id))
    .where(eq(postcards.userId, userId))
    .orderBy(desc(postcards.createdAt), desc(postcards.id))
    .limit(30);

  const [{ usedToday }] = await db
    .select({
      usedToday: sql<number>`count(*)`,
    })
    .from(postcards)
    .where(and(eq(postcards.userId, userId), eq(postcards.createdDateKey, dateKey)));

  return {
    dailyLimit: DAILY_POSTCARD_LIMIT,
    usedToday,
    remainingToday: Math.max(0, DAILY_POSTCARD_LIMIT - usedToday),
    dateKey,
    postcards: rows.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  };
}

export async function generatePostcardForUser(
  userId: number,
  destinationId: number
): Promise<GeneratePostcardResultDTO> {
  await ensureDatabaseSeeded();

  const [userRow] = await db
    .select({
      id: users.id,
      displayName: users.displayName,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!userRow) {
    throw new AuthValidationError('User account not found.', 404);
  }

  const [destinationRow] = await db
    .select({
      id: destinations.id,
      name: destinations.name,
      state: destinations.state,
      description: destinations.description,
    })
    .from(destinations)
    .where(eq(destinations.id, destinationId))
    .limit(1);

  if (!destinationRow) {
    throw new AuthValidationError('Destination not found.', 404);
  }

  // Must have earned the passport stamp for this destination
  const [stampRow] = await db
    .select({ destinationId: passportStamps.destinationId })
    .from(passportStamps)
    .where(
      and(
        eq(passportStamps.userId, userId),
        eq(passportStamps.destinationId, destinationId)
      )
    )
    .limit(1);

  if (!stampRow) {
    throw new AuthValidationError(
      `Earn the ${destinationRow.name} passport stamp first to unlock its AI Postcard!`,
      403
    );
  }

  const dateKey = getMalaysiaDateKey();
  const [{ usedBefore }] = await db
    .select({ usedBefore: sql<number>`count(*)` })
    .from(postcards)
    .where(and(eq(postcards.userId, userId), eq(postcards.createdDateKey, dateKey)));

  if (usedBefore >= DAILY_POSTCARD_LIMIT) {
    throw new AuthValidationError(
      `You've already created ${DAILY_POSTCARD_LIMIT} AI postcards today! Come back tomorrow for more.`,
      429
    );
  }

  const attrRows = await db
    .select({ name: attractions.name })
    .from(attractions)
    .where(eq(attractions.destinationId, destinationId));

  const landmarkList = attrRows.map((a) => a.name).join(', ');
  const ai = getGeminiClient();

  // 1. Generate a joyful postcard caption with Gemini Flash
  let caption = `Greetings from ${destinationRow.name}, ${destinationRow.state}! — ${userRow.displayName}`;
  try {
    const captionInteraction = await ai.interactions.create({
      model: FLASH_MODEL,
      input: [
        `Write one cheerful, family-friendly souvenir postcard caption (under 18 words) from ${userRow.displayName} visiting ${destinationRow.name}, ${destinationRow.state}, Malaysia.`,
        landmarkList ? `Mention a highlight like ${landmarkList}.` : '',
        'Return only the plain caption sentence with no quotes or hashtags.',
      ]
        .filter(Boolean)
        .join(' '),
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    const text = captionInteraction.output_text?.trim().replace(/^["']|["']$/g, '');
    if (text && text.length >= 6 && text.length <= 140) {
      caption = text;
    }
  } catch (err) {
    console.warn('Postcard caption fallback used:', err);
  }

  // 2. Generate colourful illustrated scene via Gemini Image Generation
  let imageDataUrl: string | null = null;
  try {
    const imagePrompt = [
      `Colourful illustrated travel postcard scene of ${destinationRow.name} in ${destinationRow.state}, Malaysia`,
      landmarkList ? `featuring iconic Malaysian sights like ${landmarkList}` : '',
      'vibrant tropical sunlight, warm gouache and crisp ink storybook illustration, cheerful family-friendly travel poster artwork, rich Malaysian heritage architecture and lush tropical greenery, no text, no letters, no watermark.',
    ]
      .filter(Boolean)
      .join(', ');

    const imageInteraction = await ai.interactions.create({
      model: IMAGE_MODEL,
      input: imagePrompt,
      response_format: {
        type: 'image',
        aspect_ratio: '4:3',
      },
      store: false,
    });

    imageDataUrl = extractImageDataUrl(imageInteraction);
    if (!imageDataUrl) {
      throw new Error('No image payload returned from Gemini image model.');
    }
  } catch (err) {
    console.error('AI Postcard image generation failed:', err);
    if (err instanceof GeminiConfigError) {
      throw err;
    }
    throw mapGeminiImageError(err);
  }

  // 3. Re-verify daily limit atomically in a transaction before saving
  const saved = await runAtomic(async (tx) => {
    await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId));

    const [{ countNow }] = await tx
      .select({ countNow: sql<number>`count(*)` })
      .from(postcards)
      .where(and(eq(postcards.userId, userId), eq(postcards.createdDateKey, dateKey)));

    if (countNow >= DAILY_POSTCARD_LIMIT) {
      throw new AuthValidationError(
        `You've already created ${DAILY_POSTCARD_LIMIT} AI postcards today! Come back tomorrow for more.`,
        429
      );
    }

    const [inserted] = await tx
      .insert(postcards)
      .values({
        userId,
        destinationId,
        caption,
        imageDataUrl,
        createdDateKey: dateKey,
      })
      .returning();

    return {
      inserted,
      usedToday: countNow + 1,
    };
  });

  return {
    postcard: {
      id: saved.inserted.id,
      destinationId: destinationRow.id,
      destinationName: destinationRow.name,
      destinationState: destinationRow.state,
      caption: saved.inserted.caption,
      imageDataUrl: saved.inserted.imageDataUrl,
      createdDateKey: saved.inserted.createdDateKey,
      createdAt: saved.inserted.createdAt.toISOString(),
    },
    dailyLimit: DAILY_POSTCARD_LIMIT,
    usedToday: saved.usedToday,
    remainingToday: Math.max(0, DAILY_POSTCARD_LIMIT - saved.usedToday),
    dateKey,
  };
}
