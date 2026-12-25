import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { db, isUniqueViolation } from '../../src/db/index.ts';
import {
  attempts,
  attractions,
  badges,
  challengeOptions,
  challenges,
  destinations,
  hotspotHuntCompletions,
  passportStamps,
  roles,
  userBadges,
  users,
} from '../../src/db/schema.ts';
import { computeLevelFromXp, getLevelTitle } from '../../src/utils/levelProgress.ts';
import { ensureDatabaseSeeded } from '../db/seed.ts';
import { AuthValidationError, type PublicUserDTO } from './authService.ts';
import {
  summarizeAdaptiveDifficulty,
  type AdaptiveLevelDTO,
} from './bonusRoundService.ts';
import { assertDestinationUnlocked } from './destinationService.ts';
import {
  applyPointsReward,
  awardQualifiedBadgesTx,
  computeCoinsEarned,
  computeUpdatedDailyStreak,
  computeVisibleStreakDays,
  getMalaysiaDateKey,
} from './progressionHelpers.ts';
import {
  getEquippedCosmeticsForUser,
  getEquippedCosmeticsForUsers,
  type EquippedCosmeticsDTO,
} from './shopService.ts';
import { runAtomic } from '../db/atomic.ts';


/** Admin (warden) accounts manage the game and are not ranked against players. */
const playersOnly = sql`${users.roleId} NOT IN (SELECT ${roles.id} FROM ${roles} WHERE ${roles.name} = 'admin')`;
export interface EarnedBadgeDTO {
  id: number;
  name: string;
  description: string;
  icon: string;
  ruleType: string;
  ruleValue: number;
  earnedAt: string;
}

export interface NextDestinationCardDTO {
  id: number;
  name: string;
  state: string;
  description: string;
  imageUrl: string;
  challengesSolved: number;
  challengesTotal: number;
  justUnlocked: boolean;
}

export interface StampProgressionDTO {
  nextDestinations: NextDestinationCardDTO[];
  newlyUnlockedIds: number[];
  allUnlockedCompleted: boolean;
  recommendedNextDestinationId: number | null;
  userStampCount: number;
  totalDestinations: number;
  lockedRemainingCount: number;
}

export interface ChallengeAnswerResultDTO {
  correct: boolean;
  alreadySolved: boolean;
  pointsAwarded: number;
  xpAwarded: number;
  comboStreak: number;
  comboMultiplier: number;
  comboActive: boolean;
  leveledUp: boolean;
  levelTitle: string;
  feedbackMessage: string;
  explanation: string | null;
  isAiGenerated: boolean;
  adaptiveLevel: AdaptiveLevelDTO;
  userStats: {
    totalPoints: number;
    coins: number;
    coinsEarned: number;
    xp: number;
    level: number;
    levelTitle: string;
    streakDays: number;
    comboStreak: number;
  };
  newlyStamped: boolean;
  stampProgression: StampProgressionDTO | null;
  destination: {
    id: number;
    name: string;
    state: string;
    challengesSolved: number;
    challengesTotal: number;
  };
  newlyEarnedBadges: EarnedBadgeDTO[];
}

export interface PassportStampSlotDTO {
  destinationId: number;
  name: string;
  state: string;
  imageUrl: string;
  stamped: boolean;
  stampedAt: string | null;
  challengesSolved: number;
  challengesTotal: number;
}

export interface PassportBadgeDTO {
  id: number;
  name: string;
  description: string;
  icon: string;
  ruleType: string;
  ruleValue: number;
  unlocked: boolean;
  earnedAt: string | null;
}

export interface PassportSouvenirDTO {
  attractionId: number;
  attractionName: string;
  destinationId: number;
  destinationName: string;
  state: string;
  funFact: string;
  unlocked: boolean;
  earnedAt: string | null;
  bestTimeSec: number | null;
  bestStars: number | null;
  completedCount: number;
}

export interface PassportDataDTO {
  profile: {
    id: number;
    username: string;
    displayName: string;
    xp: number;
    level: number;
    totalPoints: number;
    coins: number;
    streakDays: number;
    rank: number;
    totalAttempts: number;
    correctAttempts: number;
    accuracyPercent: number;
  };
  stamps: PassportStampSlotDTO[];
  badges: PassportBadgeDTO[];
  souvenirs: PassportSouvenirDTO[];
}

export interface LeaderboardEntryDTO {
  rank: number;
  id: number;
  username: string;
  displayName: string;
  level: number;
  totalPoints: number;
  stampCount: number;
  equippedHat: string | null;
  equippedOutfit: string | null;
  isCurrentUser: boolean;
}

export interface LeaderboardDataDTO {
  entries: LeaderboardEntryDTO[];
  currentUserEntry: LeaderboardEntryDTO | null;
  totalExplorers: number;
}

export async function submitChallengeAnswer(input: {
  userId: number;
  challengeId: number;
  optionId: number;
}): Promise<ChallengeAnswerResultDTO> {
  await ensureDatabaseSeeded();

  return runAtomic(async (tx) => {
    // Serialize concurrent submissions for the same user to prevent double-awarding points
    const [lockedUser] = await tx
      .select({
        id: users.id,
        totalPoints: users.totalPoints,
        coins: users.coins,
        xp: users.xp,
        level: users.level,
        streakDays: users.streakDays,
        comboStreak: users.comboStreak,
        lastCorrectDate: users.lastCorrectDate,
      })
      .from(users)
      .where(eq(users.id, input.userId));

    if (!lockedUser) {
      throw new AuthValidationError('User account not found.', 404);
    }

    const [challengeRow] = await tx
      .select({
        id: challenges.id,
        attractionId: challenges.attractionId,
        points: challenges.points,
        isAiGenerated: challenges.isAiGenerated,
        explanation: challenges.explanation,
        generatedForUserId: challenges.generatedForUserId,
        attractionFunFact: attractions.funFact,
        destinationId: attractions.destinationId,
        destinationName: destinations.name,
        destinationState: destinations.state,
      })
      .from(challenges)
      .innerJoin(attractions, eq(challenges.attractionId, attractions.id))
      .innerJoin(destinations, eq(attractions.destinationId, destinations.id))
      .where(eq(challenges.id, input.challengeId))
      .limit(1);

    if (
      !challengeRow ||
      (challengeRow.isAiGenerated &&
        challengeRow.generatedForUserId !== null &&
        challengeRow.generatedForUserId !== input.userId)
    ) {
      throw new AuthValidationError('Challenge not found.', 404);
    }

    await assertDestinationUnlocked(tx, input.userId, challengeRow.destinationId);

    // Verify option belongs to this challenge
    const [selectedOption] = await tx
      .select({
        id: challengeOptions.id,
        isCorrect: challengeOptions.isCorrect,
      })
      .from(challengeOptions)
      .where(
        and(
          eq(challengeOptions.id, input.optionId),
          eq(challengeOptions.challengeId, challengeRow.id)
        )
      )
      .limit(1);

    if (!selectedOption) {
      throw new AuthValidationError(
        'Invalid answer option for this challenge.',
        400
      );
    }

    const [priorSolved] = await tx
      .select({ id: attempts.id })
      .from(attempts)
      .where(
        and(
          eq(attempts.userId, input.userId),
          eq(attempts.challengeId, challengeRow.id),
          eq(attempts.isCorrect, true)
        )
      )
      .limit(1);

    const alreadySolved = Boolean(priorSolved);
    const isCorrect = selectedOption.isCorrect;
    const now = new Date();
    const todayKey = getMalaysiaDateKey(now);

    let comboMultiplier = 1;
    let newComboStreak = lockedUser.comboStreak;
    let pointsAwarded = 0;
    let xpAwarded = 0;
    let newStreakDays = computeVisibleStreakDays(
      lockedUser.streakDays,
      lockedUser.lastCorrectDate,
      todayKey
    );
    let newLastCorrectDate = lockedUser.lastCorrectDate;

    if (!isCorrect) {
      newComboStreak = 0;
    } else {
      newStreakDays = computeUpdatedDailyStreak(
        lockedUser.streakDays,
        lockedUser.lastCorrectDate,
        todayKey
      );
      newLastCorrectDate = todayKey;

      if (!alreadySolved) {
        comboMultiplier = lockedUser.comboStreak >= 3 ? 2 : 1;
        newComboStreak = lockedUser.comboStreak + 1;
        pointsAwarded = challengeRow.points * comboMultiplier;
        xpAwarded = pointsAwarded;
      }
    }

    let alreadySolvedFinal = alreadySolved;

    if (isCorrect && !alreadySolved) {
      // The partial UNIQUE index (one correct attempt per user + challenge) makes
      // this insert the single source of truth: if two identical submissions race,
      // only one can succeed, so points can never be awarded twice.
      try {
        await tx.insert(attempts).values({
          userId: input.userId,
          challengeId: challengeRow.id,
          optionId: selectedOption.id,
          isCorrect: true,
          pointsAwarded,
        });
      } catch (err) {
        if (!isUniqueViolation(err)) throw err;
        alreadySolvedFinal = true;
        pointsAwarded = 0;
        xpAwarded = 0;
        comboMultiplier = 1;
        newComboStreak = lockedUser.comboStreak;
      }
    } else if (!isCorrect) {
      await tx.insert(attempts).values({
        userId: input.userId,
        challengeId: challengeRow.id,
        optionId: selectedOption.id,
        isCorrect: false,
        pointsAwarded: 0,
      });
    }
    // (A repeat correct answer on an already-solved challenge is not stored again.)

    const progressFields = {
      streakDays: newStreakDays,
      comboStreak: newComboStreak,
      lastCorrectDate: newLastCorrectDate,
      lastActiveDate: now,
    };

    let newTotalPoints = lockedUser.totalPoints;
    let newCoins = lockedUser.coins;
    let newXp = lockedUser.xp;
    let coinsEarned = 0;
    let newLevel = computeLevelFromXp(lockedUser.xp);
    let leveledUp = false;

    if (pointsAwarded > 0) {
      const reward = await applyPointsReward(tx, input.userId, pointsAwarded, {
        xp: xpAwarded,
        extra: progressFields,
      });
      newTotalPoints = reward.totalPoints;
      newCoins = reward.coins;
      newXp = reward.xp;
      coinsEarned = reward.coinsEarned;
      newLevel = reward.level;
      leveledUp = reward.leveledUp;
    } else {
      await tx.update(users).set(progressFields).where(eq(users.id, input.userId));
    }
    const levelTitle = getLevelTitle(newLevel);

    // Compute progress across all challenges in this destination
    const destChallengeRows = await tx
      .select({
        id: challenges.id,
        isAiGenerated: challenges.isAiGenerated,
      })
      .from(challenges)
      .innerJoin(attractions, eq(challenges.attractionId, attractions.id))
      .where(eq(attractions.destinationId, challengeRow.destinationId));

    const destChallengeIds = destChallengeRows.map((c) => c.id);
    const solvedDestRows =
      destChallengeIds.length > 0
        ? await tx
            .select({ challengeId: attempts.challengeId })
            .from(attempts)
            .where(
              and(
                eq(attempts.userId, input.userId),
                eq(attempts.isCorrect, true),
                inArray(attempts.challengeId, destChallengeIds)
              )
            )
        : [];

    const solvedDestSet = new Set(solvedDestRows.map((r) => r.challengeId));

    // Award passport stamp when every non-AI challenge in this destination is solved
    let newlyStamped = false;
    const nonAiChallengeIds = destChallengeRows
      .filter((c) => !c.isAiGenerated)
      .map((c) => c.id);

    if (
      isCorrect &&
      nonAiChallengeIds.length > 0 &&
      nonAiChallengeIds.every((id) => solvedDestSet.has(id))
    ) {
      const insertedStamp = await tx
        .insert(passportStamps)
        .values({
          userId: input.userId,
          destinationId: challengeRow.destinationId,
        })
        .onConflictDoNothing()
        .returning({ destinationId: passportStamps.destinationId });

      newlyStamped = insertedStamp.length > 0;
    }

    // Evaluate badge rules (points, stamps, correct_answers)
    const newlyEarnedBadges = isCorrect
      ? await awardQualifiedBadgesTx(tx, input.userId, newTotalPoints)
      : [];

    // When a destination is newly stamped, compute newly unlocked & remaining destinations server-side
    let stampProgression: StampProgressionDTO | null = null;
    if (newlyStamped) {
      const allDestRows = await tx
        .select()
        .from(destinations)
        .orderBy(asc(destinations.id));
      const allAttrRows = await tx
        .select({ id: attractions.id, destinationId: attractions.destinationId })
        .from(attractions);
      const allStandardChallenges = await tx
        .select({ id: challenges.id, attractionId: challenges.attractionId })
        .from(challenges)
        .where(eq(challenges.isAiGenerated, false));
      const userSolvedAll = await tx
        .select({ challengeId: attempts.challengeId })
        .from(attempts)
        .where(and(eq(attempts.userId, input.userId), eq(attempts.isCorrect, true)));
      const userAllStamps = await tx
        .select({ destinationId: passportStamps.destinationId })
        .from(passportStamps)
        .where(eq(passportStamps.userId, input.userId));

      const solvedAllSet = new Set(userSolvedAll.map((r) => r.challengeId));
      const stampedDestSet = new Set(userAllStamps.map((s) => s.destinationId));
      const attrToDestMap = new Map(allAttrRows.map((a) => [a.id, a.destinationId]));
      const totalByDestMap = new Map<number, number>();
      const solvedByDestMap = new Map<number, number>();

      for (const ch of allStandardChallenges) {
        const destId = attrToDestMap.get(ch.attractionId);
        if (destId === undefined) continue;
        totalByDestMap.set(destId, (totalByDestMap.get(destId) ?? 0) + 1);
        if (solvedAllSet.has(ch.id)) {
          solvedByDestMap.set(destId, (solvedByDestMap.get(destId) ?? 0) + 1);
        }
      }

      const userStampCount = stampedDestSet.size;
      const previousStampCount = Math.max(0, userStampCount - 1);
      const newlyUnlockedIds: number[] = [];
      let lockedRemainingCount = 0;
      const unfinishedUnlocked: NextDestinationCardDTO[] = [];

      for (const d of allDestRows) {
        const req = d.requiredStamps ?? 0;
        const isUnlockedNow = userStampCount >= req;
        const wasUnlockedBefore = previousStampCount >= req;
        const justUnlocked = isUnlockedNow && !wasUnlockedBefore;
        if (justUnlocked) {
          newlyUnlockedIds.push(d.id);
        }
        if (!isUnlockedNow) {
          lockedRemainingCount += 1;
          continue;
        }
        if (!stampedDestSet.has(d.id)) {
          unfinishedUnlocked.push({
            id: d.id,
            name: d.name,
            state: d.state,
            description: d.description,
            imageUrl: d.imageUrl,
            challengesSolved: solvedByDestMap.get(d.id) ?? 0,
            challengesTotal: totalByDestMap.get(d.id) ?? 0,
            justUnlocked,
          });
        }
      }

      // Present just-unlocked destinations first, then other unfinished unlocked ones
      unfinishedUnlocked.sort((a, b) => Number(b.justUnlocked) - Number(a.justUnlocked));

      stampProgression = {
        nextDestinations: unfinishedUnlocked,
        newlyUnlockedIds,
        allUnlockedCompleted: unfinishedUnlocked.length === 0,
        recommendedNextDestinationId: unfinishedUnlocked[0]?.id ?? null,
        userStampCount,
        totalDestinations: allDestRows.length,
        lockedRemainingCount,
      };
    }

    const recentUserAttempts = await tx
      .select({ isCorrect: attempts.isCorrect })
      .from(attempts)
      .where(eq(attempts.userId, input.userId))
      .orderBy(desc(attempts.attemptedAt), desc(attempts.id))
      .limit(10);

    const adaptiveLevel = summarizeAdaptiveDifficulty(recentUserAttempts);

    const feedbackMessage = !isCorrect
      ? 'Not quite! Read Kancil’s Did You Know note above and try another option.'
      : alreadySolvedFinal
        ? 'Betul! You already solved this challenge earlier.'
        : comboMultiplier === 2
          ? `COMBO x2! Betul! You earned +${pointsAwarded} points!`
          : `Betul! You earned +${pointsAwarded} points!`;

    const nonAiSolvedCount = nonAiChallengeIds.filter((id) =>
      solvedDestSet.has(id)
    ).length;

    return {
      correct: isCorrect,
      alreadySolved: alreadySolvedFinal,
      pointsAwarded,
      xpAwarded,
      comboStreak: newComboStreak,
      comboMultiplier,
      comboActive: comboMultiplier === 2,
      leveledUp,
      levelTitle,
      feedbackMessage,
      explanation: isCorrect
        ? challengeRow.explanation ?? challengeRow.attractionFunFact
        : null,
      isAiGenerated: challengeRow.isAiGenerated,
      adaptiveLevel,
      userStats: {
        totalPoints: newTotalPoints,
        coins: newCoins,
        coinsEarned,
        xp: newXp,
        level: newLevel,
        levelTitle,
        streakDays: newStreakDays,
        comboStreak: newComboStreak,
      },
      newlyStamped,
      stampProgression,
      destination: {
        id: challengeRow.destinationId,
        name: challengeRow.destinationName,
        state: challengeRow.destinationState,
        challengesSolved: nonAiSolvedCount,
        challengesTotal: nonAiChallengeIds.length,
      },
      newlyEarnedBadges,
    };
  });
}

export async function getPassportForUser(userId: number): Promise<PassportDataDTO> {
  await ensureDatabaseSeeded();

  const [userRow] = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      xp: users.xp,
      level: users.level,
      totalPoints: users.totalPoints,
      coins: users.coins,
      streakDays: users.streakDays,
      lastCorrectDate: users.lastCorrectDate,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!userRow) {
    throw new AuthValidationError('User account not found.', 404);
  }

  // Deterministic rank: higher totalPoints, then higher xp, then lower user id
  const [{ aheadCount }] = await db
    .select({
      aheadCount: sql<number>`count(*)`,
    })
    .from(users)
    .where(
      and(
        playersOnly,
        sql`((${users.totalPoints} > ${userRow.totalPoints})
        OR (${users.totalPoints} = ${userRow.totalPoints} AND ${users.xp} > ${userRow.xp})
        OR (${users.totalPoints} = ${userRow.totalPoints} AND ${users.xp} = ${userRow.xp} AND ${users.id} < ${userRow.id}))`
      )
    );

  const [attemptStats] = await db
    .select({
      totalAttempts: sql<number>`count(*)`,
      correctAttempts: sql<number>`coalesce(sum(case when ${attempts.isCorrect} then 1 else 0 end), 0)`,
    })
    .from(attempts)
    .where(eq(attempts.userId, userId));

  const totalAttempts = attemptStats?.totalAttempts ?? 0;
  const correctAttempts = attemptStats?.correctAttempts ?? 0;
  const accuracyPercent =
    totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

  const destRows = await db
    .select()
    .from(destinations)
    .orderBy(asc(destinations.id));

  const attrRows = await db
    .select({
      id: attractions.id,
      destinationId: attractions.destinationId,
      name: attractions.name,
      funFact: attractions.funFact,
      sortOrder: attractions.sortOrder,
    })
    .from(attractions)
    .orderBy(asc(attractions.destinationId), asc(attractions.sortOrder), asc(attractions.id));

  const challengeRows = await db
    .select({
      id: challenges.id,
      attractionId: challenges.attractionId,
    })
    .from(challenges)
    .where(eq(challenges.isAiGenerated, false));

  const solvedRows = await db
    .select({ challengeId: attempts.challengeId })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.isCorrect, true)));

  const stampRows = await db
    .select({
      destinationId: passportStamps.destinationId,
      stampedAt: passportStamps.stampedAt,
    })
    .from(passportStamps)
    .where(eq(passportStamps.userId, userId));

  const solvedSet = new Set(solvedRows.map((r) => r.challengeId));
  const stampMap = new Map(
    stampRows.map((s) => [s.destinationId, s.stampedAt.toISOString()])
  );

  const attrToDest = new Map<number, number>();
  for (const attr of attrRows) {
    attrToDest.set(attr.id, attr.destinationId);
  }

  const totalByDest = new Map<number, number>();
  const solvedByDest = new Map<number, number>();
  for (const ch of challengeRows) {
    const destId = attrToDest.get(ch.attractionId);
    if (destId === undefined) continue;
    totalByDest.set(destId, (totalByDest.get(destId) ?? 0) + 1);
    if (solvedSet.has(ch.id)) {
      solvedByDest.set(destId, (solvedByDest.get(destId) ?? 0) + 1);
    }
  }

  const allBadges = await db.select().from(badges).orderBy(asc(badges.id));
  const earnedRows = await db
    .select({
      badgeId: userBadges.badgeId,
      earnedAt: userBadges.earnedAt,
    })
    .from(userBadges)
    .where(eq(userBadges.userId, userId));

  const earnedMap = new Map(
    earnedRows.map((e) => [e.badgeId, e.earnedAt.toISOString()])
  );

  const huntCompletionRows = await db
    .select({
      attractionId: hotspotHuntCompletions.attractionId,
      bestTimeSec: hotspotHuntCompletions.bestTimeSec,
      bestStars: hotspotHuntCompletions.bestStars,
      completedCount: hotspotHuntCompletions.completedCount,
      firstCompletedAt: hotspotHuntCompletions.firstCompletedAt,
    })
    .from(hotspotHuntCompletions)
    .where(eq(hotspotHuntCompletions.userId, userId));

  const huntCompletionMap = new Map(
    huntCompletionRows.map((r) => [r.attractionId, r])
  );
  const destMap = new Map(destRows.map((d) => [d.id, d]));

  const souvenirs: PassportSouvenirDTO[] = attrRows
    .map((attr) => {
      const dest = destMap.get(attr.destinationId);
      const comp = huntCompletionMap.get(attr.id);
      return {
        attractionId: attr.id,
        attractionName: attr.name,
        destinationId: attr.destinationId,
        destinationName: dest?.name ?? '',
        state: dest?.state ?? '',
        funFact: attr.funFact,
        unlocked: Boolean(comp),
        earnedAt: comp ? comp.firstCompletedAt.toISOString() : null,
        bestTimeSec: comp ? comp.bestTimeSec : null,
        bestStars: comp ? comp.bestStars : null,
        completedCount: comp ? comp.completedCount : 0,
      };
    });

  return {
    profile: {
      id: userRow.id,
      username: userRow.username,
      displayName: userRow.displayName,
      xp: userRow.xp,
      level: computeLevelFromXp(userRow.xp),
      totalPoints: userRow.totalPoints,
      coins: userRow.coins,
      streakDays: computeVisibleStreakDays(
        userRow.streakDays,
        userRow.lastCorrectDate,
        getMalaysiaDateKey()
      ),
      rank: aheadCount + 1,
      totalAttempts,
      correctAttempts,
      accuracyPercent,
    },
    stamps: destRows.map((d) => {
      const stampedAt = stampMap.get(d.id) ?? null;
      return {
        destinationId: d.id,
        name: d.name,
        state: d.state,
        imageUrl: d.imageUrl,
        stamped: stampedAt !== null,
        stampedAt,
        challengesSolved: solvedByDest.get(d.id) ?? 0,
        challengesTotal: totalByDest.get(d.id) ?? 0,
      };
    }),
    badges: allBadges.map((b) => {
      const earnedAt = earnedMap.get(b.id) ?? null;
      return {
        id: b.id,
        name: b.name,
        description: b.description,
        icon: b.icon,
        ruleType: b.ruleType,
        ruleValue: b.ruleValue,
        unlocked: earnedAt !== null,
        earnedAt,
      };
    }),
    souvenirs,
  };
}

export async function updateDisplayName(
  userId: number,
  rawDisplayName: string
): Promise<PublicUserDTO> {
  await ensureDatabaseSeeded();

  const cleaned = typeof rawDisplayName === 'string' ? rawDisplayName.trim() : '';
  if (/[\u0000-\u001F\u007F]/.test(cleaned)) {
    throw new AuthValidationError(
      'Display name contains invalid control characters.',
      400
    );
  }
  if (cleaned.length < 2 || cleaned.length > 40) {
    throw new AuthValidationError(
      'Display name must be between 2 and 40 characters.',
      400
    );
  }

  const [updated] = await db
    .update(users)
    .set({ displayName: cleaned })
    .where(eq(users.id, userId))
    .returning();

  if (!updated) {
    throw new AuthValidationError('User account not found.', 404);
  }

  const [roleRow] = await db
    .select({ name: roles.name })
    .from(roles)
    .where(eq(roles.id, updated.roleId))
    .limit(1);

  const resolvedLevel = computeLevelFromXp(updated.xp);
  const equipped: EquippedCosmeticsDTO = await getEquippedCosmeticsForUser(updated.id);
  return {
    id: updated.id,
    username: updated.username,
    email: updated.email,
    displayName: updated.displayName,
    role: roleRow?.name === 'admin' ? 'admin' : 'user',
    xp: updated.xp,
    level: resolvedLevel,
    levelTitle: getLevelTitle(resolvedLevel),
    totalPoints: updated.totalPoints,
    coins: updated.coins,
    streakDays: computeVisibleStreakDays(
      updated.streakDays,
      updated.lastCorrectDate,
      getMalaysiaDateKey()
    ),
    comboStreak: updated.comboStreak,
    makanMatchBestScore: updated.makanMatchBestScore,
    equipped,
  };
}

export async function getLeaderboard(
  currentUserId: number
): Promise<LeaderboardDataDTO> {
  await ensureDatabaseSeeded();

  const topRows = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      level: users.level,
      totalPoints: users.totalPoints,
      xp: users.xp,
    })
    .from(users)
    .where(playersOnly)
    .orderBy(desc(users.totalPoints), desc(users.xp), asc(users.id))
    .limit(20);

  const stampCounts = await db
    .select({
      userId: passportStamps.userId,
      stampCount: sql<number>`count(*)`,
    })
    .from(passportStamps)
    .groupBy(passportStamps.userId);

  const stampMap = new Map(stampCounts.map((s) => [s.userId, s.stampCount]));
  const cosmeticsMap = await getEquippedCosmeticsForUsers(topRows.map((r) => r.id));

  const entries: LeaderboardEntryDTO[] = topRows.map((row, idx) => {
    const equipped = cosmeticsMap.get(row.id);
    return {
      rank: idx + 1,
      id: row.id,
      username: row.username,
      displayName: row.displayName,
      level: row.level,
      totalPoints: row.totalPoints,
      stampCount: stampMap.get(row.id) ?? 0,
      equippedHat: equipped?.hat ?? null,
      equippedOutfit: equipped?.outfit ?? null,
      isCurrentUser: row.id === currentUserId,
    };
  });

  const [{ totalExplorers }] = await db
    .select({ totalExplorers: sql<number>`count(*)` })
    .from(users)
    .where(playersOnly);

  let currentUserEntry = entries.find((e) => e.isCurrentUser) ?? null;

  if (!currentUserEntry) {
    const [me] = await db
      .select({
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        level: users.level,
        totalPoints: users.totalPoints,
        xp: users.xp,
      })
      .from(users)
      .where(eq(users.id, currentUserId))
      .limit(1);

    if (me) {
      const [{ aheadCount }] = await db
        .select({ aheadCount: sql<number>`count(*)` })
        .from(users)
        .where(
          and(
            playersOnly,
            sql`((${users.totalPoints} > ${me.totalPoints})
            OR (${users.totalPoints} = ${me.totalPoints} AND ${users.xp} > ${me.xp})
            OR (${users.totalPoints} = ${me.totalPoints} AND ${users.xp} = ${me.xp} AND ${users.id} < ${me.id}))`
          )
        );
      const myEquipped = await getEquippedCosmeticsForUser(me.id);

      currentUserEntry = {
        rank: aheadCount + 1,
        id: me.id,
        username: me.username,
        displayName: me.displayName,
        level: me.level,
        totalPoints: me.totalPoints,
        stampCount: stampMap.get(me.id) ?? 0,
        equippedHat: myEquipped.hat,
        equippedOutfit: myEquipped.outfit,
        isCurrentUser: true,
      };
    }
  }

  return {
    entries,
    currentUserEntry,
    totalExplorers,
  };
}
