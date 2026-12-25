import { and, desc, eq, isNull } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import { makanMatchRuns, users } from '../../src/db/schema.ts';
import { computeLevelFromXp, getLevelTitle } from '../../src/utils/levelProgress.ts';
import { ensureDatabaseSeeded } from '../db/seed.ts';
import { AuthValidationError } from './authService.ts';
import type { EarnedBadgeDTO } from './gameService.ts';
import { applyPointsReward, awardQualifiedBadgesTx } from './progressionHelpers.ts';
import { runAtomic } from '../db/atomic.ts';

export const MAKAN_MATCH_TIME_LIMIT_SEC = 60;
const POINTS_PER_CORRECT_DISH = 15;

interface CanonicalDishItem {
  id: string;
  name: string;
  tagline: string;
  state: string;
}

const CANONICAL_DISHES: readonly CanonicalDishItem[] = [
  {
    id: 'penang-asam-laksa',
    name: 'Penang Asam Laksa',
    tagline: 'Tangy tamarind mackerel broth with thick rice noodles & mint',
    state: 'Penang',
  },
  {
    id: 'chicken-rice-balls',
    name: 'Chicken Rice Balls',
    tagline: 'Fragrant poached chicken with golf-ball-sized pandan rice',
    state: 'Melaka',
  },
  {
    id: 'kajang-satay',
    name: 'Kajang Satay',
    tagline: 'Charcoal-grilled skewers served with chunky peanut sauce',
    state: 'Selangor',
  },
  {
    id: 'nasi-kerabu',
    name: 'Nasi Kerabu',
    tagline: 'Butterfly-pea blue rice topped with fresh ulam & budu',
    state: 'Kelantan',
  },
  {
    id: 'sarawak-laksa',
    name: 'Sarawak Laksa',
    tagline: 'Aromatic spiced sambal belacan & coconut noodle soup',
    state: 'Sarawak',
  },
  {
    id: 'mee-bandung-muar',
    name: 'Mee Bandung Muar',
    tagline: 'Rich dried-shrimp & beef gravy over yellow noodles',
    state: 'Johor',
  },
] as const;

const DISH_MAP = new Map(CANONICAL_DISHES.map((d) => [d.id, d]));
const VALID_STATES = CANONICAL_DISHES.map((d) => d.state);
const VALID_STATE_SET = new Set(VALID_STATES);

export interface MakanMatchOverviewDTO {
  timeLimitSec: number;
  personalBest: number;
  dishes: Array<{
    id: string;
    name: string;
    tagline: string;
  }>;
  states: string[];
  recentScores: Array<{
    id: number;
    score: number;
    correctCount: number;
    timeRemainingSec: number;
    playedAt: string;
  }>;
}

export interface MakanMatchStartDTO {
  runId: number;
  timeLimitSec: number;
  startedAt: string;
}

export interface MakanMatchSubmitResultDTO {
  score: number;
  correctCount: number;
  totalDishes: number;
  timeRemainingSec: number;
  personalBest: number;
  isNewBest: boolean;
  pointsAwarded: number;
  xpAwarded: number;
  leveledUp: boolean;
  levelTitle: string;
  resultsByDish: Array<{
    dishId: string;
    dishName: string;
    submittedState: string | null;
    correctState: string;
    isCorrect: boolean;
  }>;
  userStats: {
    totalPoints: number;
    coins: number;
    coinsEarned: number;
    xp: number;
    level: number;
    levelTitle: string;
    makanMatchBestScore: number;
  };
  newlyEarnedBadges: EarnedBadgeDTO[];
}

function shuffleCopy<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function getMakanMatchOverview(
  userId: number
): Promise<MakanMatchOverviewDTO> {
  await ensureDatabaseSeeded();

  const [userRow] = await db
    .select({ makanMatchBestScore: users.makanMatchBestScore })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!userRow) {
    throw new AuthValidationError('User account not found.', 404);
  }

  const recentRows = await db
    .select({
      id: makanMatchRuns.id,
      score: makanMatchRuns.score,
      correctCount: makanMatchRuns.correctCount,
      timeRemainingSec: makanMatchRuns.timeRemainingSec,
      submittedAt: makanMatchRuns.submittedAt,
    })
    .from(makanMatchRuns)
    .where(eq(makanMatchRuns.userId, userId))
    .orderBy(desc(makanMatchRuns.id))
    .limit(10);

  const recentScores = recentRows
    .filter(
      (r) =>
        r.submittedAt !== null &&
        r.score !== null &&
        r.correctCount !== null &&
        r.timeRemainingSec !== null
    )
    .slice(0, 5)
    .map((r) => ({
      id: r.id,
      score: r.score!,
      correctCount: r.correctCount!,
      timeRemainingSec: r.timeRemainingSec!,
      playedAt: r.submittedAt!.toISOString(),
    }));

  // Never send dish->state answer mapping to the browser
  return {
    timeLimitSec: MAKAN_MATCH_TIME_LIMIT_SEC,
    personalBest: userRow.makanMatchBestScore,
    dishes: shuffleCopy(
      CANONICAL_DISHES.map((d) => ({
        id: d.id,
        name: d.name,
        tagline: d.tagline,
      }))
    ),
    states: [...VALID_STATES],
    recentScores,
  };
}

export async function startMakanMatchRun(
  userId: number
): Promise<MakanMatchStartDTO> {
  await ensureDatabaseSeeded();

  const [created] = await db
    .insert(makanMatchRuns)
    .values({
      userId,
    })
    .returning({
      id: makanMatchRuns.id,
      startedAt: makanMatchRuns.startedAt,
    });

  return {
    runId: created.id,
    timeLimitSec: MAKAN_MATCH_TIME_LIMIT_SEC,
    startedAt: created.startedAt.toISOString(),
  };
}

export async function submitMakanMatchRun(input: {
  userId: number;
  runId: number;
  matches: Record<string, unknown>;
}): Promise<MakanMatchSubmitResultDTO> {
  await ensureDatabaseSeeded();

  const cleanMatches: Record<string, string | null> = {};
  for (const dish of CANONICAL_DISHES) {
    const rawState = input.matches[dish.id];
    if (typeof rawState === 'string' && VALID_STATE_SET.has(rawState.trim())) {
      cleanMatches[dish.id] = rawState.trim();
    } else {
      cleanMatches[dish.id] = null;
    }
  }

  return runAtomic(async (tx) => {
    const [lockedUser] = await tx
      .select({
        id: users.id,
        totalPoints: users.totalPoints,
        coins: users.coins,
        xp: users.xp,
        level: users.level,
        makanMatchBestScore: users.makanMatchBestScore,
      })
      .from(users)
      .where(eq(users.id, input.userId));

    if (!lockedUser) {
      throw new AuthValidationError('User account not found.', 404);
    }

    const [runRow] = await tx
      .select()
      .from(makanMatchRuns)
      .where(
        and(
          eq(makanMatchRuns.id, input.runId),
          eq(makanMatchRuns.userId, input.userId)
        )
      );

    if (!runRow) {
      throw new AuthValidationError('Makan Match round not found.', 404);
    }

    if (runRow.submittedAt !== null) {
      throw new AuthValidationError(
        'This Makan Match round has already been scored.',
        409
      );
    }

    const now = new Date();
    const elapsedSec = Math.max(
      0,
      Math.floor((now.getTime() - runRow.startedAt.getTime()) / 1000)
    );
    const timeRemainingSec =
      elapsedSec > MAKAN_MATCH_TIME_LIMIT_SEC + 5
        ? 0
        : Math.max(0, MAKAN_MATCH_TIME_LIMIT_SEC - elapsedSec);

    let correctCount = 0;
    const resultsByDish = CANONICAL_DISHES.map((dish) => {
      const submittedState = cleanMatches[dish.id] ?? null;
      const isCorrect = submittedState === dish.state;
      if (isCorrect) correctCount += 1;
      return {
        dishId: dish.id,
        dishName: dish.name,
        submittedState,
        correctState: dish.state,
        isCorrect,
      };
    });

    const speedBonus = correctCount === CANONICAL_DISHES.length ? timeRemainingSec : 0;
    const score = correctCount * POINTS_PER_CORRECT_DISH + speedBonus;

    // Claim the round atomically: only the first submission can flip
    // submitted_at from NULL, so a round can never be scored twice.
    const claimedRun = await tx
      .update(makanMatchRuns)
      .set({
        submittedAt: now,
        score,
        correctCount,
        timeRemainingSec,
      })
      .where(and(eq(makanMatchRuns.id, runRow.id), isNull(makanMatchRuns.submittedAt)))
      .returning({ id: makanMatchRuns.id });

    if (claimedRun.length === 0) {
      throw new AuthValidationError('This Makan Match round has already been scored.', 409);
    }

    const previousBest = lockedUser.makanMatchBestScore;
    let isNewBest = score > previousBest;
    let personalBest = Math.max(previousBest, score);

    // Award WanderQuest points & XP only for personal-best improvement (capped by max score 150).
    // Compare-and-swap on the stored best score, so two rounds finishing at the
    // same moment cannot both claim the same improvement.
    let pointsAwarded = 0;
    if (isNewBest) {
      const swapped = await tx
        .update(users)
        .set({ makanMatchBestScore: score })
        .where(and(eq(users.id, input.userId), eq(users.makanMatchBestScore, previousBest)))
        .returning({ id: users.id });
      if (swapped.length > 0) {
        pointsAwarded = score - previousBest;
      } else {
        const [fresh] = await tx
          .select({ best: users.makanMatchBestScore })
          .from(users)
          .where(eq(users.id, input.userId))
          .limit(1);
        personalBest = Math.max(fresh?.best ?? previousBest, score);
        isNewBest = false;
      }
    }
    const xpAwarded = pointsAwarded;

    let newTotalPoints = lockedUser.totalPoints;
    let newCoins = lockedUser.coins;
    let newXp = lockedUser.xp;
    let coinsEarned = 0;
    let newLevel = computeLevelFromXp(lockedUser.xp);
    let leveledUp = false;
    if (pointsAwarded > 0) {
      const reward = await applyPointsReward(tx, input.userId, pointsAwarded, {
        extra: { lastActiveDate: now },
      });
      newTotalPoints = reward.totalPoints;
      newCoins = reward.coins;
      newXp = reward.xp;
      coinsEarned = reward.coinsEarned;
      newLevel = reward.level;
      leveledUp = reward.leveledUp;
    } else {
      await tx.update(users).set({ lastActiveDate: now }).where(eq(users.id, input.userId));
    }
    const levelTitle = getLevelTitle(newLevel);

    const newlyEarnedBadges =
      pointsAwarded > 0
        ? await awardQualifiedBadgesTx(tx, input.userId, newTotalPoints)
        : [];

    return {
      score,
      correctCount,
      totalDishes: CANONICAL_DISHES.length,
      timeRemainingSec,
      personalBest,
      isNewBest,
      pointsAwarded,
      xpAwarded,
      leveledUp,
      levelTitle,
      resultsByDish,
      userStats: {
        totalPoints: newTotalPoints,
        coins: newCoins,
        coinsEarned,
        xp: newXp,
        level: newLevel,
        levelTitle,
        makanMatchBestScore: personalBest,
      },
      newlyEarnedBadges,
    };
  });
}

export function isValidDishId(id: string): boolean {
  return DISH_MAP.has(id);
}
