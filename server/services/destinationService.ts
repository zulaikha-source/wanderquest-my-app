import { and, asc, eq, inArray, isNull, or, sql, type SQL } from 'drizzle-orm';
import type { SQLiteColumn } from 'drizzle-orm/sqlite-core';
import { db } from '../../src/db/index.ts';
import {
  attempts,
  attractions,
  challengeOptions,
  challenges,
  destinations,
  hotspotHuntCompletions,
  hotspots,
  passportStamps,
  roles,
  userHotspotFinds,
  users,
} from '../../src/db/schema.ts';
import { ensureDatabaseSeeded } from '../db/seed.ts';
import { AuthValidationError } from './authService.ts';
import {
  getUserAdaptiveDifficulty,
  type AdaptiveLevelDTO,
} from './bonusRoundService.ts';

export interface AttractionVisitInfoDTO {
  openingHours: string | null;
  entryFee: string | null;
  gettingThere: string | null;
  bestTime: string | null;
  officialUrl: string | null;
  checkedAt: string | null;
}

function toVisitInfo(row: {
  openingHours: string | null;
  entryFee: string | null;
  gettingThere: string | null;
  bestTime: string | null;
  officialUrl: string | null;
  visitInfoCheckedAt: string | null;
}): AttractionVisitInfoDTO | null {
  if (!row.openingHours && !row.entryFee && !row.gettingThere && !row.bestTime) {
    return null;
  }
  return {
    openingHours: row.openingHours,
    entryFee: row.entryFee,
    gettingThere: row.gettingThere,
    bestTime: row.bestTime,
    officialUrl: row.officialUrl,
    checkedAt: row.visitInfoCheckedAt,
  };
}

export interface PublicDestinationSummary {
  id: number;
  name: string;
  state: string;
  shortDescription: string;
  description: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  attractions: Array<{
    id: number;
    name: string;
    description: string;
    funFact: string;
    sortOrder: number;
  }>;
}

export interface DestinationWithProgressDTO {
  id: number;
  name: string;
  state: string;
  description: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  attractionCount: number;
  requiredStamps: number;
  unlocked: boolean;
  userStampCount: number;
  stamped: boolean;
  stampedAt: string | null;
  challengesSolved: number;
  challengesTotal: number;
}

export interface DestinationDetailDTO {
  id: number;
  name: string;
  state: string;
  description: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  requiredStamps: number;
  unlocked: boolean;
  userStampCount: number;
  stamped: boolean;
  stampedAt: string | null;
  challengesSolved: number;
  challengesTotal: number;
  adaptiveLevel: AdaptiveLevelDTO;
  attractions: Array<{
    id: number;
    name: string;
    description: string;
    funFact: string;
    panoramaUrl: string | null;
    sortOrder: number;
    visitInfo: AttractionVisitInfoDTO | null;
    huntCompletion: {
      completed: boolean;
      bestTimeSec: number;
      bestStars: number;
      bestDecoysClicked: number;
      completedCount: number;
      firstCompletedAt: string;
    } | null;
    hotspots: Array<{
      id: number;
      label: string;
      description: string;
      pitch: number;
      yaw: number;
      found: boolean;
    }>;
    challenges: Array<{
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
    }>;
  }>;
}

/**
 * Stable per-player shuffle for multiple-choice options.
 * Seeded options were authored with the correct answer first, so without this
 * every answer would be "A". The order is deterministic for a given user +
 * challenge, so it does not jump around when the page reloads.
 */
export function shuffleOptionsForUser<T>(items: T[], userId: number, challengeId: number): T[] {
  let seed = (Math.imul(userId, 2654435761) ^ Math.imul(challengeId, 40503)) >>> 0 || 1;
  const next = () => {
    seed ^= seed << 13;
    seed >>>= 0;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    seed >>>= 0;
    return seed / 4294967296;
  };
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// SQLite needs an explicit ESCAPE clause for backslash-escaped % and _ (LIKE is
// case-insensitive for ASCII, like Postgres ILIKE).
function likeEscaped(column: SQLiteColumn, pattern: string): SQL {
  return sql`${column} LIKE ${pattern} ESCAPE '\\'`;
}

function escapeLikePattern(raw: string): string {
  return raw.replace(/[\\%_]/g, '\\$&');
}

export async function assertDestinationUnlocked(
  txOrDb: Pick<typeof db, 'select'>,
  userId: number,
  destinationId: number
): Promise<number> {
  const [dest] = await txOrDb
    .select({
      id: destinations.id,
      name: destinations.name,
      requiredStamps: destinations.requiredStamps,
    })
    .from(destinations)
    .where(eq(destinations.id, destinationId))
    .limit(1);

  if (!dest) {
    throw new AuthValidationError('Destination not found.', 404);
  }

  const [{ stampCount }] = await txOrDb
    .select({ stampCount: sql<number>`count(*)` })
    .from(passportStamps)
    .where(eq(passportStamps.userId, userId));

  if (stampCount < dest.requiredStamps) {
    const noun = dest.requiredStamps === 1 ? 'stamp' : 'stamps';
    throw new AuthValidationError(
      `Belum sampai! Earn ${dest.requiredStamps} passport ${noun} to unlock ${dest.name}.`,
      403
    );
  }

  return stampCount;
}

export async function listPublicDestinations(filters?: {
  q?: string;
  state?: string;
}): Promise<PublicDestinationSummary[]> {
  await ensureDatabaseSeeded();

  const q = filters?.q?.trim().slice(0, 80);
  const state = filters?.state?.trim().slice(0, 80);

  const conditions = [];
  if (q) {
    const pattern = `%${escapeLikePattern(q)}%`;
    conditions.push(
      or(
        likeEscaped(destinations.name, pattern),
        likeEscaped(destinations.state, pattern),
        likeEscaped(destinations.description, pattern)
      )
    );
  }
  if (state && state.toLowerCase() !== 'all') {
    conditions.push(likeEscaped(destinations.state, escapeLikePattern(state)));
  }

  const destRows = await db
    .select()
    .from(destinations)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(asc(destinations.id));

  const attrRows = await db
    .select({
      id: attractions.id,
      destinationId: attractions.destinationId,
      name: attractions.name,
      description: attractions.description,
      funFact: attractions.funFact,
      sortOrder: attractions.sortOrder,
    })
    .from(attractions)
    .orderBy(asc(attractions.sortOrder), asc(attractions.id));

  const byDestination = new Map<number, PublicDestinationSummary['attractions']>();
  for (const attr of attrRows) {
    const bucket = byDestination.get(attr.destinationId) || [];
    bucket.push({
      id: attr.id,
      name: attr.name,
      description: attr.description,
      funFact: attr.funFact,
      sortOrder: attr.sortOrder,
    });
    byDestination.set(attr.destinationId, bucket);
  }

  return destRows.map((d) => ({
    id: d.id,
    name: d.name,
    state: d.state,
    shortDescription: d.description,
    description: d.description,
    latitude: d.latitude,
    longitude: d.longitude,
    imageUrl: d.imageUrl,
    attractions: byDestination.get(d.id) || [],
  }));
}

export async function listDestinationsWithProgress(
  userId: number
): Promise<DestinationWithProgressDTO[]> {
  await ensureDatabaseSeeded();

  const destRows = await db
    .select()
    .from(destinations)
    .orderBy(asc(destinations.id));

  const attrRows = await db
    .select({
      id: attractions.id,
      destinationId: attractions.destinationId,
    })
    .from(attractions);

  // Bonus AI questions do not count toward destination stamp progress
  const challengeRows = await db
    .select({
      id: challenges.id,
      attractionId: challenges.attractionId,
    })
    .from(challenges)
    .where(eq(challenges.isAiGenerated, false));

  const stampRows = await db
    .select({
      destinationId: passportStamps.destinationId,
      stampedAt: passportStamps.stampedAt,
    })
    .from(passportStamps)
    .where(eq(passportStamps.userId, userId));

  const solvedRows = await db
    .select({
      challengeId: attempts.challengeId,
    })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.isCorrect, true)));

  const solvedChallengeIds = new Set(solvedRows.map((r) => r.challengeId));
  const stampMap = new Map(
    stampRows.map((s) => [s.destinationId, s.stampedAt.toISOString()])
  );

  const attrToDest = new Map<number, number>();
  const attrCountMap = new Map<number, number>();
  for (const attr of attrRows) {
    attrToDest.set(attr.id, attr.destinationId);
    attrCountMap.set(
      attr.destinationId,
      (attrCountMap.get(attr.destinationId) ?? 0) + 1
    );
  }

  const totalByDest = new Map<number, number>();
  const solvedByDest = new Map<number, number>();
  for (const ch of challengeRows) {
    const destId = attrToDest.get(ch.attractionId);
    if (destId === undefined) continue;
    totalByDest.set(destId, (totalByDest.get(destId) ?? 0) + 1);
    if (solvedChallengeIds.has(ch.id)) {
      solvedByDest.set(destId, (solvedByDest.get(destId) ?? 0) + 1);
    }
  }

  const userStampCount = stampRows.length;

  return destRows.map((d) => {
    const stampedAt = stampMap.get(d.id) ?? null;
    const requiredStamps = d.requiredStamps ?? 0;
    return {
      id: d.id,
      name: d.name,
      state: d.state,
      description: d.description,
      latitude: d.latitude,
      longitude: d.longitude,
      imageUrl: d.imageUrl,
      attractionCount: attrCountMap.get(d.id) ?? 0,
      requiredStamps,
      unlocked: userStampCount >= requiredStamps,
      userStampCount,
      stamped: stampedAt !== null,
      stampedAt,
      challengesSolved: solvedByDest.get(d.id) ?? 0,
      challengesTotal: totalByDest.get(d.id) ?? 0,
    };
  });
}

export async function getDestinationDetailForUser(
  destinationId: number,
  userId: number
): Promise<DestinationDetailDTO | null> {
  await ensureDatabaseSeeded();

  const [dest] = await db
    .select()
    .from(destinations)
    .where(eq(destinations.id, destinationId))
    .limit(1);

  if (!dest) {
    return null;
  }

  const userStampCount = await assertDestinationUnlocked(db, userId, dest.id);

  const [stampRow] = await db
    .select({ stampedAt: passportStamps.stampedAt })
    .from(passportStamps)
    .where(
      and(
        eq(passportStamps.userId, userId),
        eq(passportStamps.destinationId, dest.id)
      )
    )
    .limit(1);

  const attrRows = await db
    .select({
      id: attractions.id,
      name: attractions.name,
      description: attractions.description,
      funFact: attractions.funFact,
      panoramaUrl: attractions.panoramaUrl,
      sortOrder: attractions.sortOrder,
      openingHours: attractions.openingHours,
      entryFee: attractions.entryFee,
      gettingThere: attractions.gettingThere,
      bestTime: attractions.bestTime,
      officialUrl: attractions.officialUrl,
      visitInfoCheckedAt: attractions.visitInfoCheckedAt,
    })
    .from(attractions)
    .where(eq(attractions.destinationId, dest.id))
    .orderBy(asc(attractions.sortOrder), asc(attractions.id));

  const attrIds = attrRows.map((a) => a.id);

  // Never select isCorrect from challengeOptions; only return standard or this user's own AI bonus challenges
  const challengeRows =
    attrIds.length > 0
      ? await db
          .select({
            id: challenges.id,
            attractionId: challenges.attractionId,
            type: challenges.type,
            question: challenges.question,
            imageUrl: challenges.imageUrl,
            points: challenges.points,
            difficulty: challenges.difficulty,
            isAiGenerated: challenges.isAiGenerated,
            explanation: challenges.explanation,
          })
          .from(challenges)
          .where(
            and(
              inArray(challenges.attractionId, attrIds),
              or(
                eq(challenges.isAiGenerated, false),
                and(
                  eq(challenges.generatedForUserId, userId),
                  eq(challenges.isAiGenerated, true)
                ),
                and(isNull(challenges.generatedForUserId), eq(challenges.isAiGenerated, false))
              )
            )
          )
          .orderBy(asc(challenges.isAiGenerated), asc(challenges.id))
      : [];

  const challengeIds = challengeRows.map((c) => c.id);

  const optionRows =
    challengeIds.length > 0
      ? await db
          .select({
            id: challengeOptions.id,
            challengeId: challengeOptions.challengeId,
            optionText: challengeOptions.optionText,
          })
          .from(challengeOptions)
          .where(inArray(challengeOptions.challengeId, challengeIds))
          .orderBy(asc(challengeOptions.id))
      : [];

  const solvedRows =
    challengeIds.length > 0
      ? await db
          .select({ challengeId: attempts.challengeId })
          .from(attempts)
          .where(
            and(
              eq(attempts.userId, userId),
              eq(attempts.isCorrect, true),
              inArray(attempts.challengeId, challengeIds)
            )
          )
      : [];

  const solvedSet = new Set(solvedRows.map((r) => r.challengeId));
  const optionsByChallenge = new Map<
    number,
    Array<{ id: number; optionText: string }>
  >();

  for (const opt of optionRows) {
    const bucket = optionsByChallenge.get(opt.challengeId) || [];
    bucket.push({ id: opt.id, optionText: opt.optionText });
    optionsByChallenge.set(opt.challengeId, bucket);
  }

  const challengesByAttr = new Map<
    number,
    DestinationDetailDTO['attractions'][number]['challenges']
  >();

  const attrFunFactMap = new Map(attrRows.map((a) => [a.id, a.funFact]));

  for (const ch of challengeRows) {
    const isSolved = solvedSet.has(ch.id);
    const bucket = challengesByAttr.get(ch.attractionId) || [];
    bucket.push({
      id: ch.id,
      type: ch.type,
      question: ch.question,
      imageUrl: ch.imageUrl,
      points: ch.points,
      difficulty: ch.difficulty,
      isAiGenerated: ch.isAiGenerated,
      solved: isSolved,
      explanation: isSolved
        ? ch.explanation ?? attrFunFactMap.get(ch.attractionId) ?? null
        : null,
      options: shuffleOptionsForUser(optionsByChallenge.get(ch.id) || [], userId, ch.id),
    });
    challengesByAttr.set(ch.attractionId, bucket);
  }

  const hotspotRows =
    attrIds.length > 0
      ? await db
          .select({
            id: hotspots.id,
            attractionId: hotspots.attractionId,
            label: hotspots.label,
            description: hotspots.description,
            pitch: hotspots.pitch,
            yaw: hotspots.yaw,
          })
          .from(hotspots)
          .where(inArray(hotspots.attractionId, attrIds))
          .orderBy(asc(hotspots.sortOrder), asc(hotspots.id))
      : [];

  const hotspotIds = hotspotRows.map((h) => h.id);
  const foundHotspotRows =
    hotspotIds.length > 0
      ? await db
          .select({ hotspotId: userHotspotFinds.hotspotId })
          .from(userHotspotFinds)
          .where(
            and(
              eq(userHotspotFinds.userId, userId),
              inArray(userHotspotFinds.hotspotId, hotspotIds)
            )
          )
      : [];

  const foundHotspotSet = new Set(foundHotspotRows.map((r) => r.hotspotId));
  const hotspotsByAttr = new Map<
    number,
    DestinationDetailDTO['attractions'][number]['hotspots']
  >();
  for (const hs of hotspotRows) {
    const bucket = hotspotsByAttr.get(hs.attractionId) || [];
    bucket.push({
      id: hs.id,
      label: hs.label,
      description: hs.description,
      pitch: hs.pitch,
      yaw: hs.yaw,
      found: foundHotspotSet.has(hs.id),
    });
    hotspotsByAttr.set(hs.attractionId, bucket);
  }

  const completionRows =
    attrIds.length > 0
      ? await db
          .select({
            attractionId: hotspotHuntCompletions.attractionId,
            bestTimeSec: hotspotHuntCompletions.bestTimeSec,
            bestStars: hotspotHuntCompletions.bestStars,
            bestDecoysClicked: hotspotHuntCompletions.bestDecoysClicked,
            completedCount: hotspotHuntCompletions.completedCount,
            firstCompletedAt: hotspotHuntCompletions.firstCompletedAt,
          })
          .from(hotspotHuntCompletions)
          .where(
            and(
              eq(hotspotHuntCompletions.userId, userId),
              inArray(hotspotHuntCompletions.attractionId, attrIds)
            )
          )
      : [];

  const completionByAttr = new Map(
    completionRows.map((c) => [
      c.attractionId,
      {
        completed: true,
        bestTimeSec: c.bestTimeSec,
        bestStars: c.bestStars,
        bestDecoysClicked: c.bestDecoysClicked,
        completedCount: c.completedCount,
        firstCompletedAt: c.firstCompletedAt.toISOString(),
      },
    ])
  );

  const nonAiChallenges = challengeRows.filter((c) => !c.isAiGenerated);
  const challengesTotal = nonAiChallenges.length;
  const challengesSolved = nonAiChallenges.filter((c) => solvedSet.has(c.id)).length;
  const adaptiveLevel = await getUserAdaptiveDifficulty(userId);

  return {
    id: dest.id,
    name: dest.name,
    state: dest.state,
    description: dest.description,
    latitude: dest.latitude,
    longitude: dest.longitude,
    imageUrl: dest.imageUrl,
    requiredStamps: dest.requiredStamps ?? 0,
    unlocked: true,
    userStampCount,
    stamped: Boolean(stampRow),
    stampedAt: stampRow ? stampRow.stampedAt.toISOString() : null,
    challengesSolved,
    challengesTotal,
    adaptiveLevel,
    attractions: attrRows.map((attr) => ({
      id: attr.id,
      name: attr.name,
      description: attr.description,
      funFact: attr.funFact,
      panoramaUrl: attr.panoramaUrl,
      sortOrder: attr.sortOrder,
      visitInfo: toVisitInfo(attr),
      huntCompletion: completionByAttr.get(attr.id) ?? null,
      hotspots: hotspotsByAttr.get(attr.id) || [],
      challenges: challengesByAttr.get(attr.id) || [],
    })),
  };
}

export async function getAdminOverviewStats() {
  await ensureDatabaseSeeded();

  const [{ userCount }] = await db
    .select({ userCount: sql<number>`count(*)` })
    .from(users);
  const [{ destinationCount }] = await db
    .select({ destinationCount: sql<number>`count(*)` })
    .from(destinations);
  const [{ attractionCount }] = await db
    .select({ attractionCount: sql<number>`count(*)` })
    .from(attractions);

  const destinationRows = await db
    .select({
      id: destinations.id,
      name: destinations.name,
      state: destinations.state,
    })
    .from(destinations)
    .orderBy(asc(destinations.id));

  const userRows = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      role: roles.name,
      totalPoints: users.totalPoints,
      level: users.level,
      lastLogin: users.lastLogin,
    })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .orderBy(asc(users.id));

  return {
    counts: {
      users: userCount,
      destinations: destinationCount,
      attractions: attractionCount,
    },
    destinations: destinationRows,
    users: userRows,
  };
}
