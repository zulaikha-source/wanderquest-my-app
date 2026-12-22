import { eq } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import { attractions, challenges, destinations } from '../../src/db/schema.ts';
import { ensureDatabaseSeeded } from '../db/seed.ts';
import { AuthValidationError } from './authService.ts';
import { FLASH_MODEL, GeminiConfigError, getGeminiClient } from './geminiClient.ts';

export interface AdminDraftChallengeDTO {
  tempId: string;
  attractionId: number;
  type: string;
  question: string;
  points: number;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation: string;
  options: Array<{
    optionText: string;
    isCorrect: boolean;
  }>;
}

export interface AdminDraftResultDTO {
  attractionId: number;
  attractionName: string;
  destinationName: string;
  drafts: AdminDraftChallengeDTO[];
}

interface RawAdminDraftQuestion {
  question: string;
  type: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const VALID_TYPES = new Set([
  'trivia',
  'food',
  'heritage',
  'culture',
  'nature',
  'landmark',
]);

export function validateAdminDraftQuestionsJson(
  parsed: unknown
): RawAdminDraftQuestion[] {
  if (!Array.isArray(parsed) || parsed.length !== 5) {
    throw new Error(
      `Expected an array of 5 drafted questions, received ${
        Array.isArray(parsed) ? parsed.length : typeof parsed
      }.`
    );
  }

  const results: RawAdminDraftQuestion[] = [];
  for (let i = 0; i < parsed.length; i++) {
    const item = parsed[i] as Record<string, unknown> | null;
    if (!item || typeof item !== 'object') {
      throw new Error(`Draft question ${i + 1} is not an object.`);
    }

    const question =
      typeof item['question'] === 'string' ? item['question'].trim() : '';
    if (question.length < 8 || question.length > 450) {
      throw new Error(`Draft question ${i + 1} has invalid length.`);
    }

    const rawType =
      typeof item['type'] === 'string' ? item['type'].trim().toLowerCase() : 'trivia';
    const type = VALID_TYPES.has(rawType) ? rawType : 'trivia';

    const rawDiff =
      typeof item['difficulty'] === 'string'
        ? item['difficulty'].trim().toLowerCase()
        : 'medium';
    const difficulty: 'easy' | 'medium' | 'hard' =
      rawDiff === 'easy' || rawDiff === 'hard' ? rawDiff : 'medium';

    const defaultPoints = difficulty === 'easy' ? 20 : difficulty === 'hard' ? 35 : 25;
    const rawPts = item['points'];
    const points =
      typeof rawPts === 'number' && Number.isInteger(rawPts) && rawPts >= 10 && rawPts <= 100
        ? rawPts
        : defaultPoints;

    const rawOptions = item['options'];
    if (!Array.isArray(rawOptions) || rawOptions.length < 2 || rawOptions.length > 6) {
      throw new Error(`Draft question ${i + 1} must have 2 to 6 options.`);
    }

    const options = rawOptions.map((o) => (typeof o === 'string' ? o.trim() : ''));
    if (options.some((o) => o.length < 1 || o.length > 200)) {
      throw new Error(`Draft question ${i + 1} has an empty or oversized option.`);
    }
    if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) {
      throw new Error(`Draft question ${i + 1} has duplicate options.`);
    }

    const correctIndex = item['correctIndex'];
    if (
      typeof correctIndex !== 'number' ||
      !Number.isInteger(correctIndex) ||
      correctIndex < 0 ||
      correctIndex >= options.length
    ) {
      throw new Error(`Draft question ${i + 1} has invalid correctIndex.`);
    }

    const explanation =
      typeof item['explanation'] === 'string' ? item['explanation'].trim() : '';
    if (explanation.length < 6 || explanation.length > 500) {
      throw new Error(`Draft question ${i + 1} has invalid explanation.`);
    }

    results.push({
      question,
      type,
      difficulty,
      points,
      options,
      correctIndex,
      explanation,
    });
  }

  return results;
}

export async function draftChallengesWithAi(
  attractionId: number
): Promise<AdminDraftResultDTO> {
  await ensureDatabaseSeeded();

  const [attractionRow] = await db
    .select({
      id: attractions.id,
      name: attractions.name,
      description: attractions.description,
      funFact: attractions.funFact,
      destinationName: destinations.name,
      destinationState: destinations.state,
      destinationDescription: destinations.description,
    })
    .from(attractions)
    .innerJoin(destinations, eq(attractions.destinationId, destinations.id))
    .where(eq(attractions.id, attractionId))
    .limit(1);

  if (!attractionRow) {
    throw new AuthValidationError('Attraction not found.', 404);
  }

  const existingQuestions = await db
    .select({ question: challenges.question })
    .from(challenges)
    .where(eq(challenges.attractionId, attractionId));

  const prompt = [
    `Draft exactly 5 brand-new multiple-choice travel trivia challenges for "${attractionRow.name}" in ${attractionRow.destinationName}, ${attractionRow.destinationState}, Malaysia.`,
    `Attraction description: ${attractionRow.description}`,
    `Attraction fun fact: ${attractionRow.funFact}`,
    `Destination context: ${attractionRow.destinationDescription}`,
    existingQuestions.length > 0
      ? `Avoid repeating these existing challenges: ${existingQuestions
          .slice(-10)
          .map((q) => q.question)
          .join(' | ')}`
      : '',
    'Provide a balanced mix of difficulties (easy, medium, hard) and types (trivia, heritage, culture, food, landmark, nature).',
    'Points should match difficulty (easy ~20, medium ~25, hard ~30-35).',
    'Each question must have 4 distinct options, a zero-based correctIndex (0..3), and a brief 1-2 sentence explanation.',
  ]
    .filter(Boolean)
    .join('\n');

  const ai = getGeminiClient();
  let validated: RawAdminDraftQuestion[];

  try {
    const interaction = await ai.interactions.create({
      model: FLASH_MODEL,
      input: prompt,
      system_instruction:
        'You are an editorial quiz author for WanderQuest MY, a Malaysian virtual tourism game. Always return strictly accurate Malaysian facts in valid JSON matching the requested schema.',
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              question: {
                type: 'string',
                description: 'Multiple-choice question text about the Malaysian attraction.',
              },
              type: {
                type: 'string',
                description: 'Category such as trivia, heritage, culture, food, nature, or landmark.',
              },
              difficulty: {
                type: 'string',
                description: 'One of: easy, medium, or hard.',
              },
              points: {
                type: 'integer',
                description: 'Points reward between 15 and 40.',
              },
              options: {
                type: 'array',
                items: { type: 'string' },
                description: 'Exactly 4 distinct answer choices.',
              },
              correctIndex: {
                type: 'integer',
                description: 'Zero-based index (0 to 3) of the single correct option.',
              },
              explanation: {
                type: 'string',
                description: 'Short 1-2 sentence explanation shown after answering.',
              },
            },
            required: [
              'question',
              'type',
              'difficulty',
              'points',
              'options',
              'correctIndex',
              'explanation',
            ],
          },
        },
      },
    });

    const rawText = (interaction.output_text ?? '')
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    if (!rawText) {
      throw new Error('Gemini returned an empty response while drafting challenges.');
    }

    const parsed = JSON.parse(rawText) as unknown;
    validated = validateAdminDraftQuestionsJson(parsed);
  } catch (err) {
    console.error('Admin AI challenge draft error:', err);
    if (err instanceof GeminiConfigError) {
      throw err;
    }
    throw new GeminiConfigError(
      'Kancil could not draft challenges right now. Please try again in a moment.',
      502
    );
  }

  // IMPORTANT: Nothing AI-generated is saved to the DB until the admin explicitly approves it.
  const timestamp = Date.now();
  const drafts: AdminDraftChallengeDTO[] = validated.map((q, idx) => ({
    tempId: `draft-${attractionRow.id}-${timestamp}-${idx}`,
    attractionId: attractionRow.id,
    type: q.type,
    question: q.question,
    points: q.points,
    difficulty: q.difficulty,
    explanation: q.explanation,
    options: q.options.map((optText, optIdx) => ({
      optionText: optText,
      isCorrect: optIdx === q.correctIndex,
    })),
  }));

  return {
    attractionId: attractionRow.id,
    attractionName: attractionRow.name,
    destinationName: attractionRow.destinationName,
    drafts,
  };
}
