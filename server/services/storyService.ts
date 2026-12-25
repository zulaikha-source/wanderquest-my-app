import { and, asc, eq } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import {
  attractions,
  destinations,
  passportStamps,
  storyChapters,
  users,
} from '../../src/db/schema.ts';
import { ensureDatabaseSeeded } from '../db/seed.ts';
import { AuthValidationError } from './authService.ts';
import { FLASH_MODEL, GeminiConfigError, getGeminiClient } from './geminiClient.ts';

export interface StoryChapterDTO {
  id: number;
  destinationId: number;
  destinationName: string;
  destinationState: string;
  chapterNumber: number;
  title: string;
  body: string;
  wordCount: number;
  stampedAt: string;
  createdAt: string;
}

export interface LockedStorySlotDTO {
  destinationId: number;
  destinationName: string;
  destinationState: string;
  unlocked: false;
}

export interface StorybookDTO {
  storyTitle: string;
  storySubtitle: string;
  travellerName: string;
  totalChaptersPossible: number;
  unlockedCount: number;
  chapters: StoryChapterDTO[];
  lockedDestinations: LockedStorySlotDTO[];
  generationWarning: string | null;
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function parseChapterJson(raw: string): { title: string; body: string } {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const parsed = JSON.parse(cleaned) as Record<string, unknown>;
  const rawTitle = typeof parsed['title'] === 'string' ? parsed['title'].trim() : '';
  const title = rawTitle.replace(/^chapter\s+\d+\s*:\s*/i, '').trim() || rawTitle;
  const body = typeof parsed['body'] === 'string' ? parsed['body'].trim() : '';

  if (title.length < 2 || title.length > 160) {
    throw new Error('Generated chapter title had invalid length.');
  }
  if (body.length < 100 || body.length > 3500) {
    throw new Error('Generated chapter body had invalid length.');
  }

  return { title, body };
}

const inFlightChapterGenerations = new Map<string, Promise<StoryChapterDTO | null>>();

export function ensureStoryChapterForStamp(
  userId: number,
  destinationId: number
): Promise<StoryChapterDTO | null> {
  const key = `${userId}:${destinationId}`;
  const existingPromise = inFlightChapterGenerations.get(key);
  if (existingPromise) {
    return existingPromise;
  }

  const run = ensureStoryChapterForStampInternal(userId, destinationId).finally(() => {
    inFlightChapterGenerations.delete(key);
  });
  inFlightChapterGenerations.set(key, run);
  return run;
}

async function ensureStoryChapterForStampInternal(
  userId: number,
  destinationId: number
): Promise<StoryChapterDTO | null> {
  await ensureDatabaseSeeded();

  const [existing] = await db
    .select({
      id: storyChapters.id,
      destinationId: storyChapters.destinationId,
      destinationName: destinations.name,
      destinationState: destinations.state,
      chapterNumber: storyChapters.chapterNumber,
      title: storyChapters.title,
      body: storyChapters.body,
      createdAt: storyChapters.createdAt,
    })
    .from(storyChapters)
    .innerJoin(destinations, eq(storyChapters.destinationId, destinations.id))
    .where(
      and(
        eq(storyChapters.userId, userId),
        eq(storyChapters.destinationId, destinationId)
      )
    )
    .limit(1);

  if (existing) {
    const [stamp] = await db
      .select({ stampedAt: passportStamps.stampedAt })
      .from(passportStamps)
      .where(
        and(
          eq(passportStamps.userId, userId),
          eq(passportStamps.destinationId, destinationId)
        )
      )
      .limit(1);

    return {
      ...existing,
      wordCount: countWords(existing.body),
      stampedAt: (stamp?.stampedAt ?? existing.createdAt).toISOString(),
      createdAt: existing.createdAt.toISOString(),
    };
  }

  const userStamps = await db
    .select({
      destinationId: passportStamps.destinationId,
      stampedAt: passportStamps.stampedAt,
      destinationName: destinations.name,
      destinationState: destinations.state,
      destinationDescription: destinations.description,
    })
    .from(passportStamps)
    .innerJoin(destinations, eq(passportStamps.destinationId, destinations.id))
    .where(eq(passportStamps.userId, userId))
    .orderBy(asc(passportStamps.stampedAt), asc(passportStamps.destinationId));

  const stampIndex = userStamps.findIndex((s) => s.destinationId === destinationId);
  if (stampIndex === -1) {
    return null;
  }

  const targetStamp = userStamps[stampIndex];
  const chapterNumber = stampIndex + 1;

  const [userRow] = await db
    .select({ displayName: users.displayName })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!userRow) {
    throw new AuthValidationError('User account not found.', 404);
  }

  const allDests = await db.select({ id: destinations.id }).from(destinations);
  const totalChaptersPossible = Math.max(allDests.length, chapterNumber);

  const attrRows = await db
    .select({ name: attractions.name, funFact: attractions.funFact })
    .from(attractions)
    .where(eq(attractions.destinationId, destinationId))
    .orderBy(asc(attractions.sortOrder));

  const priorChapters = await db
    .select({
      chapterNumber: storyChapters.chapterNumber,
      title: storyChapters.title,
      body: storyChapters.body,
    })
    .from(storyChapters)
    .where(eq(storyChapters.userId, userId))
    .orderBy(asc(storyChapters.chapterNumber));

  const isFinale = chapterNumber >= totalChaptersPossible;
  const landmarkSummary = attrRows.map((a) => `${a.name} (${a.funFact})`).join('; ');
  const priorSummary =
    priorChapters.length > 0
      ? priorChapters
          .map((c) => `Chapter ${c.chapterNumber} "${c.title}": ${c.body.slice(0, 140)}...`)
          .join('\n')
      : 'This is the very opening chapter where the quest begins.';

  const prompt = [
    `Write Chapter ${chapterNumber} of ${totalChaptersPossible} for the family-friendly Malaysian adventure story "The Lost Keris".`,
    `Hero / player display name: ${userRow.displayName}`,
    `Companion: Kancil, the clever and cheerful Malaysian mousedeer.`,
    `Destination just completed: ${targetStamp.destinationName}, ${targetStamp.destinationState}.`,
    `Destination overview: ${targetStamp.destinationDescription}`,
    landmarkSummary ? `Local attractions explored: ${landmarkSummary}` : '',
    `Previous story context:\n${priorSummary}`,
    isFinale
      ? 'Story arc: Bring the quest to a heartwarming finale where the hero and Kancil recover the missing royal heritage Keris and return it safely.'
      : 'Story arc: The hero and Kancil discover a new carved clue about the missing heritage Keris hidden at this destination, leading onward to the next stop.',
    'Length requirement: Write roughly 145 to 165 words (about 150 words) in warm, vivid, all-ages storybook prose.',
    'Do not use markdown formatting, bullet points, or asterisks. Address the hero by their exact display name naturally.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const ai = getGeminiClient();
  let chapterContent: { title: string; body: string };

  try {
    const interaction = await ai.interactions.create({
      model: FLASH_MODEL,
      input: prompt,
      system_instruction:
        'You are the warm, imaginative storybook author of "The Lost Keris" for WanderQuest MY. Return strictly valid JSON with "title" and "body". Keep the prose family-friendly, culturally respectful of Malaysia, and ~150 words.',
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Short evocative chapter title (3 to 8 words), without "Chapter X:".',
            },
            body: {
              type: 'string',
              description: 'Family-friendly chapter narrative of roughly 150 words.',
            },
          },
          required: ['title', 'body'],
        },
      },
    });

    const rawText = interaction.output_text ?? '';
    if (!rawText.trim()) {
      throw new Error('Gemini returned empty story chapter output.');
    }
    chapterContent = parseChapterJson(rawText);
  } catch (err) {
    console.error('Story chapter generation failed:', err);
    if (err instanceof GeminiConfigError) {
      throw err;
    }
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (msg.includes('429') || msg.includes('rate limit') || msg.includes('too_many_requests') || msg.includes('quota')) {
      throw new GeminiConfigError(
        'Gemini rate limit reached. Please wait a moment or upgrade your API key in the .env file (then restart npm run dev).',
        429
      );
    }
    throw new GeminiConfigError(
      'Kancil could not finish writing this storybook chapter right now. Please try again shortly!',
      502
    );
  }

  await db
    .insert(storyChapters)
    .values({
      userId,
      destinationId,
      chapterNumber,
      title: chapterContent.title,
      body: chapterContent.body,
    })
    .onConflictDoNothing({
      target: [storyChapters.userId, storyChapters.destinationId],
    });

  const [saved] = await db
    .select({
      id: storyChapters.id,
      destinationId: storyChapters.destinationId,
      destinationName: destinations.name,
      destinationState: destinations.state,
      chapterNumber: storyChapters.chapterNumber,
      title: storyChapters.title,
      body: storyChapters.body,
      createdAt: storyChapters.createdAt,
    })
    .from(storyChapters)
    .innerJoin(destinations, eq(storyChapters.destinationId, destinations.id))
    .where(
      and(
        eq(storyChapters.userId, userId),
        eq(storyChapters.destinationId, destinationId)
      )
    )
    .limit(1);

  if (!saved) {
    return null;
  }

  return {
    ...saved,
    wordCount: countWords(saved.body),
    stampedAt: targetStamp.stampedAt.toISOString(),
    createdAt: saved.createdAt.toISOString(),
  };
}

export async function getStorybookForUser(userId: number): Promise<StorybookDTO> {
  await ensureDatabaseSeeded();

  const [userRow] = await db
    .select({ displayName: users.displayName })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!userRow) {
    throw new AuthValidationError('User account not found.', 404);
  }

  const allDestinations = await db
    .select({
      id: destinations.id,
      name: destinations.name,
      state: destinations.state,
    })
    .from(destinations)
    .orderBy(asc(destinations.id));

  const userStamps = await db
    .select({
      destinationId: passportStamps.destinationId,
      stampedAt: passportStamps.stampedAt,
    })
    .from(passportStamps)
    .where(eq(passportStamps.userId, userId))
    .orderBy(asc(passportStamps.stampedAt), asc(passportStamps.destinationId));

  let existingChapters = await db
    .select({
      id: storyChapters.id,
      destinationId: storyChapters.destinationId,
      chapterNumber: storyChapters.chapterNumber,
      title: storyChapters.title,
      body: storyChapters.body,
      createdAt: storyChapters.createdAt,
    })
    .from(storyChapters)
    .where(eq(storyChapters.userId, userId))
    .orderBy(asc(storyChapters.chapterNumber), asc(storyChapters.id));

  const existingDestIds = new Set(existingChapters.map((c) => c.destinationId));
  let generationWarning: string | null = null;

  // Generate any stamped destinations that do not yet have a saved chapter
  for (const stamp of userStamps) {
    if (!existingDestIds.has(stamp.destinationId)) {
      try {
        await ensureStoryChapterForStamp(userId, stamp.destinationId);
        existingDestIds.add(stamp.destinationId);
      } catch (err) {
        generationWarning =
          err instanceof Error
            ? err.message
            : 'Some unlocked chapters are still waiting to be written.';
      }
    }
  }

  // Re-read from DB so order and saved chapters are strictly authoritative
  existingChapters = await db
    .select({
      id: storyChapters.id,
      destinationId: storyChapters.destinationId,
      chapterNumber: storyChapters.chapterNumber,
      title: storyChapters.title,
      body: storyChapters.body,
      createdAt: storyChapters.createdAt,
    })
    .from(storyChapters)
    .where(eq(storyChapters.userId, userId))
    .orderBy(asc(storyChapters.chapterNumber), asc(storyChapters.id));

  const destMap = new Map(allDestinations.map((d) => [d.id, d]));
  const stampMap = new Map(userStamps.map((s) => [s.destinationId, s.stampedAt]));
  const stampedSet = new Set(userStamps.map((s) => s.destinationId));

  const chapters: StoryChapterDTO[] = existingChapters.map((c) => {
    const dest = destMap.get(c.destinationId);
    const stampedAt = stampMap.get(c.destinationId) ?? c.createdAt;
    return {
      id: c.id,
      destinationId: c.destinationId,
      destinationName: dest?.name ?? 'Malaysia',
      destinationState: dest?.state ?? 'Malaysia',
      chapterNumber: c.chapterNumber,
      title: c.title,
      body: c.body,
      wordCount: countWords(c.body),
      stampedAt: stampedAt.toISOString(),
      createdAt: c.createdAt.toISOString(),
    };
  });

  const lockedDestinations: LockedStorySlotDTO[] = allDestinations
    .filter((d) => !stampedSet.has(d.id))
    .map((d) => ({
      destinationId: d.id,
      destinationName: d.name,
      destinationState: d.state,
      unlocked: false,
    }));

  return {
    storyTitle: 'The Lost Keris',
    storySubtitle: 'An Illustrated Malaysian Folktale Adventure',
    travellerName: userRow.displayName,
    totalChaptersPossible: allDestinations.length,
    unlockedCount: chapters.length,
    chapters,
    lockedDestinations,
    generationWarning,
  };
}
