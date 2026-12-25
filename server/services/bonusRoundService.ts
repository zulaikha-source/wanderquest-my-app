import { ThinkingLevel, Type } from '@google/genai';
import { desc, eq } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import {
  attempts,
  attractions,
  challengeOptions,
  challenges,
  destinations,
} from '../../src/db/schema.ts';
import { ensureDatabaseSeeded } from '../db/seed.ts';
import { AuthValidationError } from './authService.ts';
import { assertDestinationUnlocked, shuffleOptionsForUser } from './destinationService.ts';
import { FLASH_MODEL, GeminiConfigError, getGeminiClient } from './geminiClient.ts';
import { runAtomic } from '../db/atomic.ts';

export type AdaptiveDifficulty = 'easy' | 'medium' | 'hard';

export interface AdaptiveLevelDTO {
  difficulty: AdaptiveDifficulty;
  accuracyPercent: number | null;
  recentAttemptsCount: number;
  message: string;
}

export interface BonusChallengeDTO {
  id: number;
  type: string;
  question: string;
  imageUrl: string | null;
  points: number;
  difficulty: string;
  isAiGenerated: boolean;
  solved: boolean;
  explanation: string | null;
  options: Array<{
    id: number;
    optionText: string;
  }>;
}

export interface BonusRoundResultDTO {
  attractionId: number;
  attractionName: string;
  adaptiveLevel: AdaptiveLevelDTO;
  challenges: BonusChallengeDTO[];
}

interface RawGeminiBonusQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const BONUS_POINTS_BY_DIFFICULTY: Record<AdaptiveDifficulty, number> = {
  easy: 10,
  medium: 12,
  hard: 15,
};

export function summarizeAdaptiveDifficulty(
  recentAttempts: Array<{ isCorrect: boolean }>
): AdaptiveLevelDTO {
  const count = recentAttempts.length;
  if (count === 0) {
    return {
      difficulty: 'medium',
      accuracyPercent: null,
      recentAttemptsCount: 0,
      message: "Kancil thinks you're ready for MEDIUM questions!",
    };
  }

  const correctCount = recentAttempts.filter((a) => a.isCorrect).length;
  const ratio = correctCount / count;
  const accuracyPercent = Math.round(ratio * 100);

  let difficulty: AdaptiveDifficulty = 'medium';
  if (ratio > 0.8) {
    difficulty = 'hard';
  } else if (ratio < 0.5) {
    difficulty = 'easy';
  }

  return {
    difficulty,
    accuracyPercent,
    recentAttemptsCount: count,
    message: `Kancil thinks you're ready for ${difficulty.toUpperCase()} questions!`,
  };
}

export async function getUserAdaptiveDifficulty(
  userId: number
): Promise<AdaptiveLevelDTO> {
  const recentAttempts = await db
    .select({ isCorrect: attempts.isCorrect })
    .from(attempts)
    .where(eq(attempts.userId, userId))
    .orderBy(desc(attempts.attemptedAt), desc(attempts.id))
    .limit(10);

  return summarizeAdaptiveDifficulty(recentAttempts);
}

export function validateBonusQuestionsJson(
  parsed: unknown
): RawGeminiBonusQuestion[] {
  if (!Array.isArray(parsed) || parsed.length !== 3) {
    throw new Error(`Expected array of 3 questions, received ${typeof parsed}`);
  }

  const validated: RawGeminiBonusQuestion[] = [];
  for (let i = 0; i < parsed.length; i++) {
    const item = parsed[i] as Record<string, unknown> | null;
    if (!item || typeof item !== 'object') {
      throw new Error(`Question at index ${i} is not an object`);
    }

    const question =
      typeof item['question'] === 'string' ? item['question'].trim() : '';
    if (question.length < 8 || question.length > 450) {
      throw new Error(`Question at index ${i} has invalid length`);
    }

    const rawOptions = item['options'];
    if (!Array.isArray(rawOptions) || rawOptions.length !== 4) {
      throw new Error(`Question at index ${i} must have exactly 4 options`);
    }

    const cleanOptions = rawOptions.map((o) =>
      typeof o === 'string' ? o.trim() : ''
    );
    if (cleanOptions.some((o) => o.length < 1 || o.length > 200)) {
      throw new Error(`Question at index ${i} contains empty or oversized option`);
    }

    const uniqueOptions = new Set(cleanOptions.map((o) => o.toLowerCase()));
    if (uniqueOptions.size !== 4) {
      throw new Error(`Question at index ${i} contains duplicate options`);
    }

    const correctIndex = item['correctIndex'];
    if (
      typeof correctIndex !== 'number' ||
      !Number.isInteger(correctIndex) ||
      correctIndex < 0 ||
      correctIndex > 3
    ) {
      throw new Error(`Question at index ${i} has invalid correctIndex`);
    }

    const explanation =
      typeof item['explanation'] === 'string' ? item['explanation'].trim() : '';
    if (explanation.length < 8 || explanation.length > 600) {
      throw new Error(`Question at index ${i} has invalid explanation`);
    }

    validated.push({
      question,
      options: cleanOptions,
      correctIndex,
      explanation,
    });
  }

  return validated;
}

export async function generateBonusRound(input: {
  userId: number;
  attractionId: number;
}): Promise<BonusRoundResultDTO> {
  await ensureDatabaseSeeded();

  const [attractionRow] = await db
    .select({
      id: attractions.id,
      name: attractions.name,
      description: attractions.description,
      funFact: attractions.funFact,
      destinationId: attractions.destinationId,
      destinationName: destinations.name,
      destinationState: destinations.state,
      destinationDescription: destinations.description,
    })
    .from(attractions)
    .innerJoin(destinations, eq(attractions.destinationId, destinations.id))
    .where(eq(attractions.id, input.attractionId))
    .limit(1);

  if (!attractionRow) {
    throw new AuthValidationError('Attraction not found.', 404);
  }

  await assertDestinationUnlocked(db, input.userId, attractionRow.destinationId);

  const adaptiveLevel = await getUserAdaptiveDifficulty(input.userId);

  const existingQuestions = await db
    .select({ question: challenges.question })
    .from(challenges)
    .where(eq(challenges.attractionId, attractionRow.id));

  const difficultyGuidance =
    adaptiveLevel.difficulty === 'hard'
      ? 'Make the questions challenging and insightful, testing specific Malaysian historical, architectural, or cultural details.'
      : adaptiveLevel.difficulty === 'easy'
        ? 'Make the questions approachable and fun, focusing on well-known highlights and memorable facts.'
        : 'Make the questions moderately challenging, blending landmark facts with Malaysian heritage and culture.';

  const prompt = [
    `Create exactly 3 brand-new multiple-choice trivia questions about "${attractionRow.name}" in ${attractionRow.destinationName}, ${attractionRow.destinationState}, Malaysia.`,
    `Attraction description: ${attractionRow.description}`,
    `Attraction fun fact: ${attractionRow.funFact}`,
    `Destination context: ${attractionRow.destinationDescription}`,
    `Difficulty level: ${adaptiveLevel.difficulty.toUpperCase()}. ${difficultyGuidance}`,
    existingQuestions.length > 0
      ? `Avoid repeating these existing questions: ${existingQuestions
          .slice(-8)
          .map((q) => q.question)
          .join(' | ')}`
      : '',
    'Each question must have 4 distinct, plausible options, a zero-based correctIndex (0..3), and a short 1-2 sentence educational explanation (under 45 words) so the player learns something new.',
    'Keep everything accurate, family-friendly, and engaging.',
  ]
    .filter(Boolean)
    .join('\n');

  const ai = getGeminiClient();
  let validatedQuestions: RawGeminiBonusQuestion[];

  try {
    const response = await ai.models.generateContent({
      model: FLASH_MODEL,
      contents: prompt,
      config: {
        systemInstruction:
          'You are Kancil, an expert Malaysian heritage quiz creator. Always output valid JSON matching the schema with accurate Malaysian facts.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: {
                type: Type.STRING,
                description: 'Trivia question about the Malaysian attraction.',
              },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exactly 4 distinct multiple-choice options.',
              },
              correctIndex: {
                type: Type.INTEGER,
                description: 'Zero-based index (0 to 3) of the single correct option.',
              },
              explanation: {
                type: Type.STRING,
                description:
                  'Short 1-2 sentence educational explanation shown after answering.',
              },
            },
            required: ['question', 'options', 'correctIndex', 'explanation'],
          },
        },
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        abortSignal: AbortSignal.timeout(25000),
      },
    });

    const rawText = (response.text ?? '')
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    if (!rawText) {
      throw new Error('Gemini returned empty response for bonus round');
    }
    const parsed = JSON.parse(rawText) as unknown;
    validatedQuestions = validateBonusQuestionsJson(parsed);
  } catch (err) {
    console.error('Bonus round generation failed:', err);
    throw new GeminiConfigError('Kancil is thinking too hard, try again!', 502);
  }

  const bonusPoints = BONUS_POINTS_BY_DIFFICULTY[adaptiveLevel.difficulty];

  const createdChallenges = await runAtomic(async (tx) => {
    const saved: BonusChallengeDTO[] = [];

    for (const q of validatedQuestions) {
      const [insertedChallenge] = await tx
        .insert(challenges)
        .values({
          attractionId: attractionRow.id,
          type: 'bonus',
          question: q.question,
          imageUrl: null,
          points: bonusPoints,
          difficulty: adaptiveLevel.difficulty,
          isAiGenerated: true,
          explanation: q.explanation,
          generatedForUserId: input.userId,
        })
        .returning({
          id: challenges.id,
          type: challenges.type,
          question: challenges.question,
          imageUrl: challenges.imageUrl,
          points: challenges.points,
          difficulty: challenges.difficulty,
          isAiGenerated: challenges.isAiGenerated,
        });

      let insertedOptions: Array<{ id: number; optionText: string }>;
      try {
        insertedOptions = await tx
          .insert(challengeOptions)
          .values(
            q.options.map((optText, idx) => ({
              challengeId: insertedChallenge.id,
              optionText: optText,
              isCorrect: idx === q.correctIndex,
            }))
          )
          .returning({
            id: challengeOptions.id,
            optionText: challengeOptions.optionText,
          });
      } catch (err) {
        // No transactions on D1: never leave a bonus question without options
        await tx.delete(challenges).where(eq(challenges.id, insertedChallenge.id));
        throw err;
      }

      // Never send isCorrect, correctIndex, or explanation for unsolved questions
      saved.push({
        id: insertedChallenge.id,
        type: insertedChallenge.type,
        question: insertedChallenge.question,
        imageUrl: insertedChallenge.imageUrl,
        points: insertedChallenge.points,
        difficulty: insertedChallenge.difficulty,
        isAiGenerated: insertedChallenge.isAiGenerated,
        solved: false,
        explanation: null,
        options: shuffleOptionsForUser(insertedOptions, input.userId, insertedChallenge.id),
      });
    }

    return saved;
  });

  return {
    attractionId: attractionRow.id,
    attractionName: attractionRow.name,
    adaptiveLevel,
    challenges: createdChallenges,
  };
}
