import { asc, eq } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import {
  attempts,
  attractions,
  challenges,
  destinations,
  hotspots,
  passportStamps,
  userHotspotFinds,
  users,
} from '../../src/db/schema.ts';
import { ensureDatabaseSeeded } from '../db/seed.ts';
import { AuthValidationError } from './authService.ts';
import { FLASH_MODEL, GeminiConfigError, getGeminiClient } from './geminiClient.ts';

export interface VisitedAttractionSummaryDTO {
  id: number;
  name: string;
  destinationName: string;
  state: string;
  funFact: string;
}

export interface TripPlanDayDTO {
  dayNumber: number;
  title: string;
  destination: string;
  morning: string;
  afternoon: string;
  evening: string;
  foodSpot: string;
  estimatedDayCostRm: number;
}

export interface TripPlanResultDTO {
  tripTitle: string;
  summary: string;
  daysRequested: number;
  budgetRm: number;
  estimatedTotalRm: number;
  interests: string;
  packingTip: string;
  visitedAttractions: VisitedAttractionSummaryDTO[];
  days: TripPlanDayDTO[];
}

export async function getVisitedAttractionsForUser(
  userId: number
): Promise<VisitedAttractionSummaryDTO[]> {
  await ensureDatabaseSeeded();

  const attemptAttrs = await db
    .select({ attractionId: challenges.attractionId })
    .from(attempts)
    .innerJoin(challenges, eq(attempts.challengeId, challenges.id))
    .where(eq(attempts.userId, userId));

  const hotspotAttrs = await db
    .select({ attractionId: hotspots.attractionId })
    .from(userHotspotFinds)
    .innerJoin(hotspots, eq(userHotspotFinds.hotspotId, hotspots.id))
    .where(eq(userHotspotFinds.userId, userId));

  const stampedDests = await db
    .select({ destinationId: passportStamps.destinationId })
    .from(passportStamps)
    .where(eq(passportStamps.userId, userId));

  const visitedAttrIds = new Set<number>([
    ...attemptAttrs.map((a) => a.attractionId),
    ...hotspotAttrs.map((h) => h.attractionId),
  ]);
  const stampedDestIds = new Set<number>(stampedDests.map((s) => s.destinationId));

  const allAttrs = await db
    .select({
      id: attractions.id,
      name: attractions.name,
      funFact: attractions.funFact,
      destinationId: attractions.destinationId,
      destinationName: destinations.name,
      state: destinations.state,
    })
    .from(attractions)
    .innerJoin(destinations, eq(attractions.destinationId, destinations.id))
    .orderBy(asc(destinations.id), asc(attractions.sortOrder));

  return allAttrs
    .filter((a) => visitedAttrIds.has(a.id) || stampedDestIds.has(a.destinationId))
    .map((a) => ({
      id: a.id,
      name: a.name,
      destinationName: a.destinationName,
      state: a.state,
      funFact: a.funFact,
    }));
}

function parseTripPlanJson(
  raw: string,
  expectedDays: number
): Omit<TripPlanResultDTO, 'daysRequested' | 'budgetRm' | 'interests' | 'visitedAttractions'> {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const parsed = JSON.parse(cleaned) as Record<string, unknown>;
  const tripTitle =
    typeof parsed['tripTitle'] === 'string' ? parsed['tripTitle'].trim() : '';
  const summary = typeof parsed['summary'] === 'string' ? parsed['summary'].trim() : '';
  const packingTip =
    typeof parsed['packingTip'] === 'string' ? parsed['packingTip'].trim() : '';
  const estimatedTotalRm =
    typeof parsed['estimatedTotalRm'] === 'number' && Number.isFinite(parsed['estimatedTotalRm'])
      ? Math.max(0, Math.round(parsed['estimatedTotalRm']))
      : 0;

  const rawDays = parsed['days'];
  if (!tripTitle || !summary || !Array.isArray(rawDays) || rawDays.length !== expectedDays) {
    throw new Error('Generated trip plan did not match expected day count or structure.');
  }

  const days: TripPlanDayDTO[] = rawDays.map((item, idx) => {
    const row = item as Record<string, unknown>;
    const title = typeof row['title'] === 'string' ? row['title'].trim() : '';
    const destination =
      typeof row['destination'] === 'string' ? row['destination'].trim() : '';
    const morning = typeof row['morning'] === 'string' ? row['morning'].trim() : '';
    const afternoon = typeof row['afternoon'] === 'string' ? row['afternoon'].trim() : '';
    const evening = typeof row['evening'] === 'string' ? row['evening'].trim() : '';
    const foodSpot = typeof row['foodSpot'] === 'string' ? row['foodSpot'].trim() : '';
    const estimatedDayCostRm =
      typeof row['estimatedDayCostRm'] === 'number' && Number.isFinite(row['estimatedDayCostRm'])
        ? Math.max(0, Math.round(row['estimatedDayCostRm']))
        : 0;

    if (!title || !destination || !morning || !afternoon || !evening || !foodSpot) {
      throw new Error(`Day ${idx + 1} itinerary fields were incomplete.`);
    }

    return {
      dayNumber: idx + 1,
      title,
      destination,
      morning,
      afternoon,
      evening,
      foodSpot,
      estimatedDayCostRm,
    };
  });

  return {
    tripTitle,
    summary,
    estimatedTotalRm,
    packingTip: packingTip || 'Pack light breathable clothes, sunblock, and comfortable walking shoes.',
    days,
  };
}

export async function generateRealTripPlan(input: {
  userId: number;
  days: unknown;
  budgetRm: unknown;
  interests: unknown;
}): Promise<TripPlanResultDTO> {
  await ensureDatabaseSeeded();

  const daysNum =
    typeof input.days === 'number'
      ? input.days
      : typeof input.days === 'string'
        ? Number(input.days)
        : NaN;
  if (!Number.isInteger(daysNum) || daysNum < 1 || daysNum > 7) {
    throw new AuthValidationError('Trip duration must be between 1 and 7 days.', 400);
  }

  const budgetNum =
    typeof input.budgetRm === 'number'
      ? input.budgetRm
      : typeof input.budgetRm === 'string'
        ? Number(input.budgetRm)
        : NaN;
  if (!Number.isFinite(budgetNum) || budgetNum < 100 || budgetNum > 25000) {
    throw new AuthValidationError('Budget must be between RM 100 and RM 25,000.', 400);
  }
  const budgetRm = Math.round(budgetNum);

  const interests =
    typeof input.interests === 'string' ? input.interests.trim().slice(0, 200) : '';
  if (interests.length < 2) {
    throw new AuthValidationError(
      'Please enter at least one travel interest (2–200 characters).',
      400
    );
  }

  const [userRow] = await db
    .select({ displayName: users.displayName })
    .from(users)
    .where(eq(users.id, input.userId))
    .limit(1);

  if (!userRow) {
    throw new AuthValidationError('User account not found.', 404);
  }

  const visitedAttractions = await getVisitedAttractionsForUser(input.userId);
  if (visitedAttractions.length === 0) {
    throw new AuthValidationError(
      'Visit at least one attraction on the Map and try a challenge or hotspot first so Kancil can build your itinerary around it!',
      400
    );
  }

  const visitedListText = visitedAttractions
    .map((a) => `- ${a.name} (${a.destinationName}, ${a.state}): ${a.funFact}`)
    .join('\n');

  const prompt = [
    `Create a practical, realistic ${daysNum}-day Malaysia travel itinerary for ${userRow.displayName}.`,
    `Total budget: RM ${budgetRm} (keep estimatedTotalRm realistic and within or close to RM ${budgetRm}).`,
    `Traveller interests: ${interests}`,
    `Visited in-game attractions to anchor the real-life itinerary around:\n${visitedListText}`,
    `Ensure every day highlights at least one of the visited in-game attractions above (spreading them naturally across the ${daysNum} days) alongside nearby local Malaysian eateries, transit tips, and realistic RM pricing.`,
  ].join('\n\n');

  const ai = getGeminiClient();
  let plan: Omit<TripPlanResultDTO, 'daysRequested' | 'budgetRm' | 'interests' | 'visitedAttractions'>;

  try {
    const interaction = await ai.interactions.create({
      model: FLASH_MODEL,
      input: prompt,
      system_instruction:
        'You are a knowledgeable Malaysian travel planner for WanderQuest MY. Return strictly valid JSON matching the requested schema, grounded in real Malaysian geography, food, and Ringgit Malaysia (RM) costs.',
      generation_config: {
        thinking_level: 'medium',
      },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            tripTitle: { type: 'string' },
            summary: { type: 'string' },
            estimatedTotalRm: { type: 'integer' },
            packingTip: { type: 'string' },
            days: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  dayNumber: { type: 'integer' },
                  title: { type: 'string' },
                  destination: { type: 'string' },
                  morning: { type: 'string' },
                  afternoon: { type: 'string' },
                  evening: { type: 'string' },
                  foodSpot: { type: 'string' },
                  estimatedDayCostRm: { type: 'integer' },
                },
                required: [
                  'dayNumber',
                  'title',
                  'destination',
                  'morning',
                  'afternoon',
                  'evening',
                  'foodSpot',
                  'estimatedDayCostRm',
                ],
              },
            },
          },
          required: ['tripTitle', 'summary', 'estimatedTotalRm', 'packingTip', 'days'],
        },
      },
    });

    const rawText = interaction.output_text ?? '';
    if (!rawText.trim()) {
      throw new Error('Gemini returned empty trip planner output.');
    }
    plan = parseTripPlanJson(rawText, daysNum);
  } catch (err) {
    console.error('Real-trip planner generation failed:', err);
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
      'Kancil could not put together your real-trip itinerary right now. Please try again!',
      502
    );
  }

  return {
    ...plan,
    daysRequested: daysNum,
    budgetRm,
    interests,
    visitedAttractions,
  };
}
