import { and, asc, eq, sql } from 'drizzle-orm';
import {
  attempts,
  badges,
  hotspotHuntCompletions,
  passportStamps,
  userBadges,
} from '../../src/db/schema.ts';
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
    .select({ stampCount: sql<number>`count(*)::int` })
    .from(passportStamps)
    .where(eq(passportStamps.userId, userId));

  const [{ correctCount }] = await tx
    .select({
      correctCount: sql<number>`count(distinct ${attempts.challengeId})::int`,
    })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.isCorrect, true)));

  const [{ huntCount }] = await tx
    .select({
      huntCount: sql<number>`count(*)::int`,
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
