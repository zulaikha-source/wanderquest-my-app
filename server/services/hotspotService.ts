import { and, asc, eq, inArray } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import {
  attractions,
  destinations,
  hotspotHuntCompletions,
  hotspots,
  userHotspotFinds,
  users,
} from '../../src/db/schema.ts';
import { computeLevelFromXp, getLevelTitle } from '../../src/utils/levelProgress.ts';
import { ensureDatabaseSeeded } from '../db/seed.ts';
import { AuthValidationError } from './authService.ts';
import { assertDestinationUnlocked } from './destinationService.ts';
import type { EarnedBadgeDTO } from './gameService.ts';
import {
  applyPointsReward,
  awardQualifiedBadgesTx,
  deductPoints,
} from './progressionHelpers.ts';
import { runAtomic } from '../db/atomic.ts';

export const HOTSPOT_HUNT_REWARD_POINTS = 15;
export const HOTSPOT_SPEED_BONUS_POINTS = 5;
export const HOTSPOT_SPEED_LIMIT_SEC = 60;
export const HOTSPOT_HINT_COST_POINTS = 2;
export const HOTSPOT_DECOY_PENALTY_SEC = 5;

const HUNT_SESSION_TTL_MS = 2 * 60 * 60 * 1000;

interface HuntSession {
  startedAtMs: number;
  penaltySec: number;
  decoysClicked: number;
  isReplay: boolean;
  foundReplayIds: Set<number>;
}

const activeHuntSessions = new Map<string, HuntSession>();

function getHuntKey(userId: number, attractionId: number): string {
  return `${userId}:${attractionId}`;
}

function pruneStaleHuntSessions(nowMs: number): void {
  for (const [key, session] of activeHuntSessions.entries()) {
    if (nowMs - session.startedAtMs > HUNT_SESSION_TTL_MS) {
      activeHuntSessions.delete(key);
    }
  }
}

function getOrCreateHuntSession(
  userId: number,
  attractionId: number,
  options?: { reset?: boolean; isReplay?: boolean }
): HuntSession {
  const nowMs = Date.now();
  pruneStaleHuntSessions(nowMs);
  const key = getHuntKey(userId, attractionId);
  if (!options?.reset) {
    const existing = activeHuntSessions.get(key);
    if (existing) return existing;
  }
  const created: HuntSession = {
    startedAtMs: nowMs,
    penaltySec: 0,
    decoysClicked: 0,
    isReplay: Boolean(options?.isReplay),
    foundReplayIds: new Set<number>(),
  };
  activeHuntSessions.set(key, created);
  return created;
}

function computeTiming(session: HuntSession, nowMs = Date.now()) {
  const rawElapsedSec = Math.max(0, Math.floor((nowMs - session.startedAtMs) / 1000));
  const totalElapsedSec = rawElapsedSec + session.penaltySec;
  const remainingSec = Math.max(0, HOTSPOT_SPEED_LIMIT_SEC - totalElapsedSec);
  return {
    elapsedSec: totalElapsedSec,
    penaltySec: session.penaltySec,
    decoysClicked: session.decoysClicked,
    remainingSec,
    timeLimitSec: HOTSPOT_SPEED_LIMIT_SEC,
  };
}

export function computeHuntStars(elapsedSec: number, decoysClicked: number): 1 | 2 | 3 {
  if (elapsedSec <= HOTSPOT_SPEED_LIMIT_SEC && decoysClicked === 0) {
    return 3;
  }
  if (elapsedSec <= 90 || decoysClicked <= 1) {
    return 2;
  }
  return 1;
}

export interface HotspotHuntStartDTO {
  attractionId: number;
  timeLimitSec: number;
  elapsedSec: number;
  penaltySec: number;
  decoysClicked: number;
  remainingSec: number;
  isReplay: boolean;
}

export interface HotspotDecoyResultDTO {
  attractionId: number;
  message: string;
  penaltySecAdded: number;
  elapsedSec: number;
  penaltySec: number;
  decoysClicked: number;
  remainingSec: number;
}

export interface HotspotHintResultDTO {
  attractionId: number;
  direction: 'left' | 'centre' | 'right';
  hintMessage: string;
  pointsDeducted: number;
  userStats: {
    totalPoints: number;
    coins: number;
    coinsEarned: number;
    xp: number;
    level: number;
    levelTitle: string;
  };
}

export interface HuntCompletionSummaryDTO {
  timeTakenSec: number;
  starsEarned: number;
  decoysClicked: number;
  isReplay: boolean;
  isNewBestTime: boolean;
  bestTimeSec: number;
  bestStars: number;
  completedCount: number;
  souvenir: {
    attractionId: number;
    attractionName: string;
    destinationId: number;
    destinationName: string;
    state: string;
    funFact: string;
    newlyUnlocked: boolean;
  };
  destinationProgress: {
    destinationId: number;
    destinationName: string;
    exploredCount: number;
    totalAttractions: number;
  };
}

export interface FindHotspotResultDTO {
  hotspotId: number;
  attractionId: number;
  label: string;
  description: string;
  newlyFound: boolean;
  foundCount: number;
  totalCount: number;
  allFound: boolean;
  pointsAwarded: number;
  speedBonusAwarded: boolean;
  speedBonusPoints: number;
  elapsedSec: number | null;
  xpAwarded: number;
  leveledUp: boolean;
  levelTitle: string;
  userStats: {
    totalPoints: number;
    xp: number;
    level: number;
    levelTitle: string;
  };
  newlyEarnedBadges: EarnedBadgeDTO[];
  completionSummary: HuntCompletionSummaryDTO | null;
}

export async function startHotspotHunt(input: {
  userId: number;
  attractionId: number;
  replay?: boolean;
}): Promise<HotspotHuntStartDTO> {
  await ensureDatabaseSeeded();

  const [attrRow] = await db
    .select({ id: attractions.id, destinationId: attractions.destinationId })
    .from(attractions)
    .where(eq(attractions.id, input.attractionId))
    .limit(1);

  if (!attrRow) {
    throw new AuthValidationError('Attraction not found.', 404);
  }

  await assertDestinationUnlocked(db, input.userId, attrRow.destinationId);

  const session = getOrCreateHuntSession(input.userId, input.attractionId, {
    reset: Boolean(input.replay),
    isReplay: Boolean(input.replay),
  });
  const timing = computeTiming(session);
  return {
    attractionId: input.attractionId,
    timeLimitSec: timing.timeLimitSec,
    elapsedSec: timing.elapsedSec,
    penaltySec: timing.penaltySec,
    decoysClicked: timing.decoysClicked,
    remainingSec: timing.remainingSec,
    isReplay: session.isReplay,
  };
}

export async function recordHotspotDecoy(input: {
  userId: number;
  attractionId: number;
}): Promise<HotspotDecoyResultDTO> {
  await ensureDatabaseSeeded();

  const [attrRow] = await db
    .select({ id: attractions.id, destinationId: attractions.destinationId })
    .from(attractions)
    .where(eq(attractions.id, input.attractionId))
    .limit(1);

  if (!attrRow) {
    throw new AuthValidationError('Attraction not found.', 404);
  }

  await assertDestinationUnlocked(db, input.userId, attrRow.destinationId);

  const session = getOrCreateHuntSession(input.userId, input.attractionId);
  session.penaltySec = Math.min(session.penaltySec + HOTSPOT_DECOY_PENALTY_SEC, 600);
  session.decoysClicked = Math.min(session.decoysClicked + 1, 999);
  const timing = computeTiming(session);

  return {
    attractionId: input.attractionId,
    message: 'Bukan ni! Try again',
    penaltySecAdded: HOTSPOT_DECOY_PENALTY_SEC,
    elapsedSec: timing.elapsedSec,
    penaltySec: timing.penaltySec,
    decoysClicked: timing.decoysClicked,
    remainingSec: timing.remainingSec,
  };
}

export async function requestHotspotHint(input: {
  userId: number;
  attractionId: number;
  replay?: boolean;
}): Promise<HotspotHintResultDTO> {
  await ensureDatabaseSeeded();

  return runAtomic(async (tx) => {
    const [lockedUser] = await tx
      .select({
        id: users.id,
        totalPoints: users.totalPoints,
        coins: users.coins,
        xp: users.xp,
        level: users.level,
      })
      .from(users)
      .where(eq(users.id, input.userId));

    if (!lockedUser) {
      throw new AuthValidationError('User account not found.', 404);
    }

    const [attrRow] = await tx
      .select({ id: attractions.id, destinationId: attractions.destinationId })
      .from(attractions)
      .where(eq(attractions.id, input.attractionId))
      .limit(1);

    if (!attrRow) {
      throw new AuthValidationError('Attraction not found.', 404);
    }

    await assertDestinationUnlocked(tx, input.userId, attrRow.destinationId);

    const attrHotspots = await tx
      .select({
        id: hotspots.id,
        yaw: hotspots.yaw,
      })
      .from(hotspots)
      .where(eq(hotspots.attractionId, input.attractionId))
      .orderBy(asc(hotspots.sortOrder), asc(hotspots.id));

    if (attrHotspots.length === 0) {
      throw new AuthValidationError('No hidden objects found for this attraction.', 404);
    }

    const huntKey = getHuntKey(input.userId, input.attractionId);
    const activeSession = activeHuntSessions.get(huntKey);
    const isReplay = Boolean(input.replay || activeSession?.isReplay);

    let foundSet: Set<number>;
    if (isReplay && activeSession) {
      foundSet = activeSession.foundReplayIds;
    } else {
      const attrHotspotIds = attrHotspots.map((h) => h.id);
      const foundRows = await tx
        .select({ hotspotId: userHotspotFinds.hotspotId })
        .from(userHotspotFinds)
        .where(
          and(
            eq(userHotspotFinds.userId, input.userId),
            inArray(userHotspotFinds.hotspotId, attrHotspotIds)
          )
        );
      foundSet = new Set(foundRows.map((r) => r.hotspotId));
    }

    const unfound = attrHotspots.find((h) => !foundSet.has(h.id));
    if (!unfound) {
      throw new AuthValidationError('You already found every hidden object here!', 400);
    }

    // Atomic "never below zero" deduction (replays are free)
    const { pointsDeducted, totalPoints: newTotalPoints } = await deductPoints(
      tx,
      input.userId,
      isReplay ? 0 : HOTSPOT_HINT_COST_POINTS
    );

    const direction: 'left' | 'centre' | 'right' =
      unfound.yaw < -25 ? 'left' : unfound.yaw > 25 ? 'right' : 'centre';

    const hintMessage =
      direction === 'left'
        ? 'Psst! Kancil sniffs something hiding on the LEFT side of the scene...'
        : direction === 'right'
          ? 'Psst! Try panning towards the RIGHT side of the scene, lah!'
          : 'Psst! Keep your eyes around the CENTRE area of the scene!';

    const level = computeLevelFromXp(lockedUser.xp);
    return {
      attractionId: input.attractionId,
      direction,
      hintMessage,
      pointsDeducted,
      userStats: {
        totalPoints: newTotalPoints,
        coins: lockedUser.coins,
        coinsEarned: 0,
        xp: lockedUser.xp,
        level,
        levelTitle: getLevelTitle(level),
      },
    };
  });
}

export async function findAttractionHotspot(input: {
  userId: number;
  hotspotId: number;
  replay?: boolean;
}): Promise<FindHotspotResultDTO> {
  await ensureDatabaseSeeded();

  return runAtomic(async (tx) => {
    const [lockedUser] = await tx
      .select({
        id: users.id,
        totalPoints: users.totalPoints,
        coins: users.coins,
        xp: users.xp,
        level: users.level,
      })
      .from(users)
      .where(eq(users.id, input.userId));

    if (!lockedUser) {
      throw new AuthValidationError('User account not found.', 404);
    }

    const [hotspotRow] = await tx
      .select()
      .from(hotspots)
      .where(eq(hotspots.id, input.hotspotId))
      .limit(1);

    if (!hotspotRow) {
      throw new AuthValidationError('Hidden object hotspot not found.', 404);
    }

    const [attrInfo] = await tx
      .select({
        id: attractions.id,
        name: attractions.name,
        funFact: attractions.funFact,
        destinationId: attractions.destinationId,
        destinationName: destinations.name,
        destinationState: destinations.state,
      })
      .from(attractions)
      .innerJoin(destinations, eq(attractions.destinationId, destinations.id))
      .where(eq(attractions.id, hotspotRow.attractionId))
      .limit(1);

    if (!attrInfo) {
      throw new AuthValidationError('Attraction not found.', 404);
    }

    await assertDestinationUnlocked(tx, input.userId, attrInfo.destinationId);

    const attrHotspots = await tx
      .select({ id: hotspots.id })
      .from(hotspots)
      .where(eq(hotspots.attractionId, hotspotRow.attractionId))
      .orderBy(asc(hotspots.sortOrder), asc(hotspots.id));

    const attrHotspotIds = attrHotspots.map((h) => h.id);
    const totalCount = attrHotspotIds.length;

    const huntKey = getHuntKey(input.userId, hotspotRow.attractionId);
    const existingSession = activeHuntSessions.get(huntKey);
    const isReplayMode = Boolean(input.replay || existingSession?.isReplay);

    const session = getOrCreateHuntSession(input.userId, hotspotRow.attractionId, {
      isReplay: isReplayMode,
    });

    // Check if the user has already completed this attraction hunt previously
    const [existingCompletion] = await tx
      .select()
      .from(hotspotHuntCompletions)
      .where(
        and(
          eq(hotspotHuntCompletions.userId, input.userId),
          eq(hotspotHuntCompletions.attractionId, hotspotRow.attractionId)
        )
      )
      .limit(1);

    let newlyFound = false;
    let foundCount = 0;

    if (isReplayMode && existingCompletion) {
      if (!session.foundReplayIds.has(hotspotRow.id)) {
        session.foundReplayIds.add(hotspotRow.id);
        newlyFound = true;
      }
      foundCount = session.foundReplayIds.size;
    } else {
      const insertedFind = await tx
        .insert(userHotspotFinds)
        .values({
          userId: input.userId,
          hotspotId: hotspotRow.id,
        })
        .onConflictDoNothing()
        .returning({ hotspotId: userHotspotFinds.hotspotId });

      newlyFound = insertedFind.length > 0;

      const foundRows =
        attrHotspotIds.length > 0
          ? await tx
              .select({ hotspotId: userHotspotFinds.hotspotId })
              .from(userHotspotFinds)
              .where(
                and(
                  eq(userHotspotFinds.userId, input.userId),
                  inArray(userHotspotFinds.hotspotId, attrHotspotIds)
                )
              )
          : [];
      foundCount = foundRows.length;
    }

    const allFound = totalCount > 0 && foundCount >= totalCount;
    const timing = computeTiming(session);

    let speedBonusAwarded = false;
    let speedBonusPoints = 0;
    let pointsAwarded = 0;
    let newlyEarnedBadges: EarnedBadgeDTO[] = [];
    let completionSummary: HuntCompletionSummaryDTO | null = null;

    if (newlyFound && allFound) {
      const timeTakenSec = Math.max(1, timing.elapsedSec);
      const starsEarned = computeHuntStars(timeTakenSec, timing.decoysClicked);
      const isFirstCompletion = !existingCompletion;

      if (isFirstCompletion) {
        if (timeTakenSec <= HOTSPOT_SPEED_LIMIT_SEC) {
          speedBonusAwarded = true;
          speedBonusPoints = HOTSPOT_SPEED_BONUS_POINTS;
        }
        // The (user_id, attraction_id) PRIMARY KEY guarantees the completion reward
        // is only paid when THIS request created the completion row.
        const insertedCompletion = await tx
          .insert(hotspotHuntCompletions)
          .values({
            userId: input.userId,
            attractionId: hotspotRow.attractionId,
            bestTimeSec: timeTakenSec,
            bestStars: starsEarned,
            bestDecoysClicked: timing.decoysClicked,
            completedCount: 1,
          })
          .onConflictDoNothing()
          .returning({ attractionId: hotspotHuntCompletions.attractionId });

        if (insertedCompletion.length > 0) {
          pointsAwarded = HOTSPOT_HUNT_REWARD_POINTS + speedBonusPoints;
        } else {
          speedBonusAwarded = false;
          speedBonusPoints = 0;
        }
      } else {
        // Replay: never award points again; update personal best time/stars if improved
        const improvedTime = timeTakenSec < existingCompletion.bestTimeSec;
        const improvedStars = starsEarned > existingCompletion.bestStars;
        await tx
          .update(hotspotHuntCompletions)
          .set({
            bestTimeSec: improvedTime ? timeTakenSec : existingCompletion.bestTimeSec,
            bestStars: improvedStars ? starsEarned : existingCompletion.bestStars,
            bestDecoysClicked: Math.min(
              existingCompletion.bestDecoysClicked,
              timing.decoysClicked
            ),
            completedCount: existingCompletion.completedCount + 1,
            lastCompletedAt: new Date(),
          })
          .where(
            and(
              eq(hotspotHuntCompletions.userId, input.userId),
              eq(hotspotHuntCompletions.attractionId, hotspotRow.attractionId)
            )
          );
      }

      const [updatedComp] = await tx
        .select()
        .from(hotspotHuntCompletions)
        .where(
          and(
            eq(hotspotHuntCompletions.userId, input.userId),
            eq(hotspotHuntCompletions.attractionId, hotspotRow.attractionId)
          )
        )
        .limit(1);

      const destAttractions = await tx
        .select({ id: attractions.id })
        .from(attractions)
        .where(eq(attractions.destinationId, attrInfo.destinationId));
      const destAttrIds = destAttractions.map((a) => a.id);

      const exploredRows =
        destAttrIds.length > 0
          ? await tx
              .select({ attractionId: hotspotHuntCompletions.attractionId })
              .from(hotspotHuntCompletions)
              .where(
                and(
                  eq(hotspotHuntCompletions.userId, input.userId),
                  inArray(hotspotHuntCompletions.attractionId, destAttrIds)
                )
              )
          : [];

      const bestTimeSec = updatedComp?.bestTimeSec ?? timeTakenSec;
      const bestStars = updatedComp?.bestStars ?? starsEarned;
      const completedCount = updatedComp?.completedCount ?? 1;
      const isNewBestTime = Boolean(
        existingCompletion && timeTakenSec < existingCompletion.bestTimeSec
      );

      completionSummary = {
        timeTakenSec,
        starsEarned,
        decoysClicked: timing.decoysClicked,
        isReplay: !isFirstCompletion,
        isNewBestTime,
        bestTimeSec,
        bestStars,
        completedCount,
        souvenir: {
          attractionId: attrInfo.id,
          attractionName: attrInfo.name,
          destinationId: attrInfo.destinationId,
          destinationName: attrInfo.destinationName,
          state: attrInfo.destinationState,
          funFact: attrInfo.funFact,
          newlyUnlocked: isFirstCompletion,
        },
        destinationProgress: {
          destinationId: attrInfo.destinationId,
          destinationName: attrInfo.destinationName,
          exploredCount: exploredRows.length,
          totalAttractions: destAttrIds.length,
        },
      };

      activeHuntSessions.delete(huntKey);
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
        extra: { lastActiveDate: new Date() },
      });
      newTotalPoints = reward.totalPoints;
      newCoins = reward.coins;
      newXp = reward.xp;
      coinsEarned = reward.coinsEarned;
      newLevel = reward.level;
      leveledUp = reward.leveledUp;
    }
    const levelTitle = getLevelTitle(newLevel);

    // Check badges on completion (awards Mata Helang at 3 completed hunts, plus points/stamps rules)
    if (completionSummary) {
      newlyEarnedBadges = await awardQualifiedBadgesTx(tx, input.userId, newTotalPoints);
    }

    return {
      hotspotId: hotspotRow.id,
      attractionId: hotspotRow.attractionId,
      label: hotspotRow.label,
      description: hotspotRow.description,
      newlyFound,
      foundCount,
      totalCount,
      allFound,
      pointsAwarded,
      speedBonusAwarded,
      speedBonusPoints,
      elapsedSec: allFound ? Math.max(1, timing.elapsedSec) : null,
      xpAwarded,
      leveledUp,
      levelTitle,
      userStats: {
        totalPoints: newTotalPoints,
        coins: newCoins,
        coinsEarned,
        xp: newXp,
        level: newLevel,
        levelTitle,
      },
      newlyEarnedBadges,
      completionSummary,
    };
  });
}
