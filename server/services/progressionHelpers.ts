import { and, asc, eq, sql } from 'drizzle-orm';
import {
  attempts,
  badges,
  hotspotHuntCompletions,
  passportStamps,
  userBadges,
  users,
} from '../../src/db/schema.ts';
import { computeLevelFromXp } from '../../src/utils/levelProgress.ts';
import type { Tx } from '../db/atomic.ts';
import type { EarnedBadgeDTO } from './gameService.ts';

export function getMalaysiaDateKey(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kuala_Lumpur',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function getPreviousMalaysiaDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const prev = new Date(Date.UTC(y, m - 1, d) - 86_400_000);
  return prev.toISOString().slice(0, 10);
}

export function computeUpdatedDailyStreak(
  currentStreakDays: number,
  lastCorrectDate: string | null,
  todayKey: string = getMalaysiaDateKey()
): number {
  if (lastCorrectDate === todayKey) {
    return Math.max(1, currentStreakDays);
  }
  const yesterdayKey = getPreviousMalaysiaDateKey(todayKey);
  if (lastCorrectDate === yesterdayKey) {
    return Math.max(0, currentStreakDays) + 1;
  }
  return 1;
}

export function computeVisibleStreakDays(
  storedStreakDays: number,
  lastCorrectDate: string | null,
  todayKey: string = getMalaysiaDateKey()
): number {
  if (!lastCorrectDate) return 0;
  const yesterdayKey = getPreviousMalaysiaDateKey(todayKey);
  if (lastCorrectDate === todayKey || lastCorrectDate === yesterdayKey) {
    return Math.max(0, storedStreakDays);
  }
  return 0;
}

export function computeCoinsEarned(
  previousTotalPoints: number,
  pointsAwarded: number
): number {
  if (pointsAwarded <= 0) return 0;
  const safePrev = Math.max(0, previousTotalPoints);
  return Math.floor((safePrev + pointsAwarded) / 10) - Math.floor(safePrev / 10);
}

export interface RewardResult {
  previousTotalPoints: number;
  totalPoints: number;
  coins: number;
  coinsEarned: number;
  previousXp: number;
  xp: number;
  previousLevel: number;
  level: number;
  leveledUp: boolean;
}

/**
 * Adds points (+ matching coins and XP) to a player in ONE atomic SQL statement:
 *
 *   UPDATE users SET total_points = total_points + :p,
 *                    coins = coins + (1 coin per 10-point boundary crossed),
 *                    xp = xp + :xp
 *   WHERE id = :userId RETURNING ...
 *
 * Because the database does the arithmetic, two requests arriving at the same
 * time can never overwrite each other's reward (no lost updates), which is how
 * integrity is kept on Cloudflare D1 without interactive transactions.
 * `extra` lets callers update other columns (streaks, timestamps) in the same statement.
 */
export async function applyPointsReward(
  tx: Tx,
  userId: number,
  points: number,
  options: { xp?: number; extra?: Partial<typeof users.$inferInsert> } = {}
): Promise<RewardResult> {
  const safePoints = Math.max(0, Math.trunc(points));
  const xpGain = Math.max(0, Math.trunc(options.xp ?? safePoints));

  const [row] = await tx
    .update(users)
    .set({
      ...(options.extra ?? {}),
      totalPoints: sql`${users.totalPoints} + ${safePoints}`,
      coins: sql`${users.coins} + (CAST((max(${users.totalPoints}, 0) + ${safePoints}) / 10 AS INTEGER) - CAST(max(${users.totalPoints}, 0) / 10 AS INTEGER))`,
      xp: sql`${users.xp} + ${xpGain}`,
    })
    .where(eq(users.id, userId))
    .returning({
      totalPoints: users.totalPoints,
      coins: users.coins,
      xp: users.xp,
      level: users.level,
    });

  if (!row) {
    throw new Error('User account not found.');
  }

  const previousTotalPoints = row.totalPoints - safePoints;
  const previousXp = row.xp - xpGain;
  const previousLevel = computeLevelFromXp(previousXp);
  const level = computeLevelFromXp(row.xp);
  if (level !== row.level) {
    await tx.update(users).set({ level }).where(eq(users.id, userId));
  }

  return {
    previousTotalPoints,
    totalPoints: row.totalPoints,
    coins: row.coins,
    coinsEarned: computeCoinsEarned(previousTotalPoints, safePoints),
    previousXp,
    xp: row.xp,
    previousLevel,
    level,
    leveledUp: level > previousLevel,
  };
}

/**
 * Deducts up to `cost` points without ever going below zero, atomically.
 * Returns how many points were actually taken and the new total.
 */
export async function deductPoints(
  tx: Tx,
  userId: number,
  cost: number
): Promise<{ pointsDeducted: number; totalPoints: number }> {
  const safeCost = Math.max(0, Math.trunc(cost));
  const [before] = await tx
    .select({ totalPoints: users.totalPoints })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!before) throw new Error('User account not found.');
  if (safeCost === 0) return { pointsDeducted: 0, totalPoints: before.totalPoints };

  const [row] = await tx
    .update(users)
    .set({
      totalPoints: sql`max(${users.totalPoints} - ${safeCost}, 0)`,
      lastActiveDate: new Date(),
    })
    .where(eq(users.id, userId))
    .returning({ totalPoints: users.totalPoints });

  const totalPoints = row?.totalPoints ?? before.totalPoints;
  return {
    pointsDeducted: Math.max(0, Math.min(safeCost, before.totalPoints - totalPoints)),
    totalPoints,
  };
}

export async function awardQualifiedBadgesTx(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tx: any,
  userId: number,
  newTotalPoints: number
): Promise<EarnedBadgeDTO[]> {
  const newlyEarnedBadges: EarnedBadgeDTO[] = [];
  const allBadges = await tx.select().from(badges).orderBy(asc(badges.id));
  const existingBadgeRows = await tx
    .select({ badgeId: userBadges.badgeId })
    .from(userBadges)
    .where(eq(userBadges.userId, userId));

  const ownedBadgeIds = new Set(existingBadgeRows.map((b: { badgeId: number }) => b.badgeId));

  const [{ stampCount }] = await tx
    .select({ stampCount: sql<number>`count(*)` })
    .from(passportStamps)
    .where(eq(passportStamps.userId, userId));

  const [{ correctCount }] = await tx
    .select({
      correctCount: sql<number>`count(distinct ${attempts.challengeId})`,
    })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.isCorrect, true)));

  const [{ huntCount }] = await tx
    .select({
      huntCount: sql<number>`count(*)`,
    })
    .from(hotspotHuntCompletions)
    .where(eq(hotspotHuntCompletions.userId, userId));

  for (const badge of allBadges) {
    if (ownedBadgeIds.has(badge.id)) continue;

    let qualified = false;
    if (badge.ruleType === 'points') {
      qualified = newTotalPoints >= badge.ruleValue;
    } else if (badge.ruleType === 'stamps') {
      qualified = stampCount >= badge.ruleValue;
    } else if (badge.ruleType === 'correct_answers') {
      qualified = correctCount >= badge.ruleValue;
    } else if (badge.ruleType === 'hunts_completed') {
      qualified = huntCount >= badge.ruleValue;
    }

    if (qualified) {
      const [inserted] = await tx
        .insert(userBadges)
        .values({
          userId,
          badgeId: badge.id,
        })
        .onConflictDoNothing()
        .returning({ earnedAt: userBadges.earnedAt });

      if (inserted) {
        newlyEarnedBadges.push({
          id: badge.id,
          name: badge.name,
          description: badge.description,
          icon: badge.icon,
          ruleType: badge.ruleType,
          ruleValue: badge.ruleValue,
          earnedAt: inserted.earnedAt.toISOString(),
        });
      }
    }
  }

  return newlyEarnedBadges;
}
