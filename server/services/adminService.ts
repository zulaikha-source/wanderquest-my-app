import bcrypt from 'bcryptjs';
import { and, asc, desc, eq, gte, inArray, ne, or, sql } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import {
  attempts,
  attractions,
  badges,
  challengeOptions,
  challenges,
  destinations,
  hotspots,
  passportStamps,
  roles,
  sessions,
  userBadges,
  userHotspotFinds,
  users,
} from '../../src/db/schema.ts';
import { ensureDatabaseSeeded } from '../db/seed.ts';
import {
  AuthValidationError,
  validateDisplayName,
  validateEmail,
  validatePasswordStrength,
  validateUsername,
} from './authService.ts';
import { getMalaysiaDateKey } from './progressionHelpers.ts';
import { runAtomic } from '../db/atomic.ts';

const BCRYPT_COST = 12;

export const ALLOWED_DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export const ALLOWED_BADGE_ICONS = [
  'compass',
  'sparkles',
  'flame',
  'award',
  'stamp',
  'trophy',
  'eye',
] as const;
export const ALLOWED_BADGE_RULE_TYPES = [
  'points',
  'stamps',
  'correct_answers',
  'hunts_completed',
] as const;

export interface AdminDashboardDTO {
  cards: {
    totalPlayers: number;
    totalAccounts: number;
    adminCount: number;
    challengesAnsweredToday: number;
    correctToday: number;
    mostPopularDestination: {
      id: number;
      name: string;
      state: string;
      attemptCount: number;
      stampCount: number;
    } | null;
    hardestChallenge: {
      id: number;
      question: string;
      difficulty: string;
      attractionName: string;
      destinationName: string;
      attemptsCount: number;
      correctCount: number;
      accuracyPercent: number;
    } | null;
  };
  counts: {
    destinations: number;
    attractions: number;
    challenges: number;
    hotspots: number;
    badges: number;
    users: number;
  };
}

export interface AdminDestinationDTO {
  id: number;
  name: string;
  state: string;
  description: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  attractionCount: number;
  challengeCount: number;
  stampCount: number;
}

export interface AdminAttractionDTO {
  id: number;
  destinationId: number;
  destinationName: string;
  destinationState: string;
  name: string;
  description: string;
  funFact: string;
  panoramaUrl: string | null;
  sortOrder: number;
  openingHours: string | null;
  entryFee: string | null;
  gettingThere: string | null;
  bestTime: string | null;
  officialUrl: string | null;
  visitInfoCheckedAt: string | null;
  challengeCount: number;
  hotspotCount: number;
}

export interface AdminChallengeOptionDTO {
  id: number;
  optionText: string;
  isCorrect: boolean;
}

export interface AdminChallengeDTO {
  id: number;
  attractionId: number;
  attractionName: string;
  destinationId: number;
  destinationName: string;
  type: string;
  question: string;
  imageUrl: string | null;
  points: number;
  difficulty: string;
  isAiGenerated: boolean;
  explanation: string | null;
  attemptCount: number;
  correctCount: number;
  options: AdminChallengeOptionDTO[];
}

export interface AdminHotspotDTO {
  id: number;
  attractionId: number;
  attractionName: string;
  destinationId: number;
  destinationName: string;
  label: string;
  description: string;
  pitch: number;
  yaw: number;
  sortOrder: number;
  foundCount: number;
}

export interface AdminBadgeDTO {
  id: number;
  name: string;
  description: string;
  icon: string;
  ruleType: string;
  ruleValue: number;
  earnedCount: number;
}

export interface AdminUserDTO {
  id: number;
  username: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  xp: number;
  level: number;
  totalPoints: number;
  streakDays: number;
  createdAt: string;
  lastLogin: string | null;
}

function validateSafeUrl(
  raw: unknown,
  fieldLabel: string,
  required: boolean
): string | null {
  if (raw === null || raw === undefined) {
    if (required) {
      throw new AuthValidationError(`${fieldLabel} is required.`);
    }
    return null;
  }
  if (typeof raw !== 'string') {
    throw new AuthValidationError(`${fieldLabel} must be a valid URL or path.`);
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    if (required) {
      throw new AuthValidationError(`${fieldLabel} is required.`);
    }
    return null;
  }
  if (trimmed.length > 500) {
    throw new AuthValidationError(`${fieldLabel} must be 500 characters or fewer.`);
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    // fall through
  }
  throw new AuthValidationError(
    `${fieldLabel} must start with "/" or use http:// or https://.`
  );
}

function requireTextRange(
  raw: unknown,
  fieldLabel: string,
  minLen: number,
  maxLen: number
): string {
  if (typeof raw !== 'string') {
    throw new AuthValidationError(`${fieldLabel} is required.`);
  }
  const trimmed = raw.trim();
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(trimmed)) {
    throw new AuthValidationError(`${fieldLabel} contains invalid control characters.`);
  }
  if (trimmed.length < minLen || trimmed.length > maxLen) {
    throw new AuthValidationError(
      `${fieldLabel} must be between ${minLen} and ${maxLen} characters.`
    );
  }
  return trimmed;
}

function optionalTextRange(
  raw: unknown,
  fieldLabel: string,
  maxLen: number
): string | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw !== 'string') {
    throw new AuthValidationError(`${fieldLabel} must be text.`);
  }
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return requireTextRange(trimmed, fieldLabel, 2, maxLen);
}

function optionalHttpsUrl(raw: unknown, fieldLabel: string): string | null {
  const value = validateSafeUrl(raw, fieldLabel, false);
  if (value === null) return null;
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new AuthValidationError(`${fieldLabel} must be a full https:// link.`);
  }
  if (parsed.protocol !== 'https:') {
    throw new AuthValidationError(`${fieldLabel} must be a full https:// link.`);
  }
  return value;
}

/** "Plan your visit" fields: all optional; any edit stamps today's date. */
function parseVisitInfo(raw: Record<string, unknown>) {
  const info = {
    openingHours: optionalTextRange(raw['openingHours'], 'Opening hours', 300),
    entryFee: optionalTextRange(raw['entryFee'], 'Entry fee', 300),
    gettingThere: optionalTextRange(raw['gettingThere'], 'Getting there', 300),
    bestTime: optionalTextRange(raw['bestTime'], 'Best time to visit', 300),
    officialUrl: optionalHttpsUrl(raw['officialUrl'], 'Official website'),
  };
  const hasAny = Object.values(info).some((v) => v !== null);
  return {
    ...info,
    visitInfoCheckedAt: hasAny ? new Date().toISOString().slice(0, 10) : null,
  };
}

function requireFiniteRange(
  raw: unknown,
  fieldLabel: string,
  min: number,
  max: number,
  integerOnly = false
): number {
  const num = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : NaN;
  if (!Number.isFinite(num)) {
    throw new AuthValidationError(`${fieldLabel} must be a valid number.`);
  }
  if (integerOnly && !Number.isInteger(num)) {
    throw new AuthValidationError(`${fieldLabel} must be a whole number.`);
  }
  if (num < min || num > max) {
    throw new AuthValidationError(
      `${fieldLabel} must be between ${min} and ${max}.`
    );
  }
  return num;
}

function requirePositiveForeignId(raw: unknown, fieldLabel: string): number {
  const num = typeof raw === 'number' ? raw : typeof raw === 'string' && /^[1-9]\d*$/.test(raw.trim()) ? Number(raw.trim()) : NaN;
  if (!Number.isSafeInteger(num) || num <= 0 || num > 2147483647) {
    throw new AuthValidationError(`Please select a valid ${fieldLabel}.`);
  }
  return num;
}

// ---------------- DASHBOARD ----------------

export async function getAdminDashboardMetrics(): Promise<AdminDashboardDTO> {
  await ensureDatabaseSeeded();

  const roleCounts = await db
    .select({
      roleName: roles.name,
      count: sql<number>`count(*)`,
    })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .groupBy(roles.name);

  let playerCount = 0;
  let adminCount = 0;
  for (const row of roleCounts) {
    if (row.roleName === 'admin') adminCount = row.count;
    else playerCount += row.count;
  }

  const todayKey = getMalaysiaDateKey();
  const startOfTodayMalaysia = new Date(`${todayKey}T00:00:00+08:00`);

  const [todayAttempts] = await db
    .select({
      total: sql<number>`count(*)`,
      correct: sql<number>`coalesce(sum(case when ${attempts.isCorrect} then 1 else 0 end), 0)`,
    })
    .from(attempts)
    .where(gte(attempts.attemptedAt, startOfTodayMalaysia));

  const destActivityRows = await db
    .select({
      id: destinations.id,
      name: destinations.name,
      state: destinations.state,
      attemptCount: sql<number>`count(distinct ${attempts.id})`,
      stampCount: sql<number>`count(distinct ${passportStamps.userId})`,
    })
    .from(destinations)
    .leftJoin(attractions, eq(attractions.destinationId, destinations.id))
    .leftJoin(challenges, eq(challenges.attractionId, attractions.id))
    .leftJoin(attempts, eq(attempts.challengeId, challenges.id))
    .leftJoin(passportStamps, eq(passportStamps.destinationId, destinations.id))
    .groupBy(destinations.id, destinations.name, destinations.state)
    .orderBy(
      desc(sql`count(distinct ${attempts.id})`),
      desc(sql`count(distinct ${passportStamps.userId})`),
      asc(destinations.id)
    )
    .limit(1);

  const topDest = destActivityRows[0];
  const mostPopularDestination =
    topDest && (topDest.attemptCount > 0 || topDest.stampCount > 0)
      ? topDest
      : null;

  const hardestRows = await db
    .select({
      id: challenges.id,
      question: challenges.question,
      difficulty: challenges.difficulty,
      attractionName: attractions.name,
      destinationName: destinations.name,
      attemptsCount: sql<number>`count(${attempts.id})`,
      correctCount: sql<number>`coalesce(sum(case when ${attempts.isCorrect} then 1 else 0 end), 0)`,
    })
    .from(challenges)
    .innerJoin(attractions, eq(challenges.attractionId, attractions.id))
    .innerJoin(destinations, eq(attractions.destinationId, destinations.id))
    .innerJoin(attempts, eq(attempts.challengeId, challenges.id))
    .groupBy(
      challenges.id,
      challenges.question,
      challenges.difficulty,
      attractions.name,
      destinations.name
    )
    .orderBy(
      asc(
        sql`(coalesce(sum(case when ${attempts.isCorrect} then 1 else 0 end), 0) * 1.0 / count(${attempts.id}))`
      ),
      desc(sql`count(${attempts.id})`),
      asc(challenges.id)
    )
    .limit(1);

  const hardest = hardestRows[0];
  const hardestChallenge = hardest
    ? {
        ...hardest,
        accuracyPercent: Math.round(
          (hardest.correctCount / hardest.attemptsCount) * 100
        ),
      }
    : null;

  const [
    [{ destCount }],
    [{ attrCount }],
    [{ chCount }],
    [{ hsCount }],
    [{ badgeCount }],
  ] = await Promise.all([
    db.select({ destCount: sql<number>`count(*)` }).from(destinations),
    db.select({ attrCount: sql<number>`count(*)` }).from(attractions),
    db.select({ chCount: sql<number>`count(*)` }).from(challenges),
    db.select({ hsCount: sql<number>`count(*)` }).from(hotspots),
    db.select({ badgeCount: sql<number>`count(*)` }).from(badges),
  ]);

  return {
    cards: {
      totalPlayers: playerCount,
      totalAccounts: playerCount + adminCount,
      adminCount,
      challengesAnsweredToday: todayAttempts?.total ?? 0,
      correctToday: todayAttempts?.correct ?? 0,
      mostPopularDestination,
      hardestChallenge,
    },
    counts: {
      destinations: destCount,
      attractions: attrCount,
      challenges: chCount,
      hotspots: hsCount,
      badges: badgeCount,
      users: playerCount + adminCount,
    },
  };
}

// ---------------- DESTINATIONS CRUD ----------------

export async function listAdminDestinations(): Promise<AdminDestinationDTO[]> {
  await ensureDatabaseSeeded();

  const rows = await db
    .select({
      id: destinations.id,
      name: destinations.name,
      state: destinations.state,
      description: destinations.description,
      latitude: destinations.latitude,
      longitude: destinations.longitude,
      imageUrl: destinations.imageUrl,
      attractionCount: sql<number>`count(distinct ${attractions.id})`,
      challengeCount: sql<number>`count(distinct ${challenges.id})`,
      stampCount: sql<number>`count(distinct ${passportStamps.userId})`,
    })
    .from(destinations)
    .leftJoin(attractions, eq(attractions.destinationId, destinations.id))
    .leftJoin(challenges, eq(challenges.attractionId, attractions.id))
    .leftJoin(passportStamps, eq(passportStamps.destinationId, destinations.id))
    .groupBy(destinations.id)
    .orderBy(asc(destinations.id));

  return rows;
}

export async function createAdminDestination(
  raw: Record<string, unknown>
): Promise<AdminDestinationDTO> {
  await ensureDatabaseSeeded();

  const name = requireTextRange(raw['name'], 'Destination name', 2, 80);
  const state = requireTextRange(raw['state'], 'State', 2, 60);
  const description = requireTextRange(raw['description'], 'Description', 10, 800);
  const latitude = requireFiniteRange(raw['latitude'], 'Latitude', -90, 90);
  const longitude = requireFiniteRange(raw['longitude'], 'Longitude', -180, 180);
  const imageUrl = validateSafeUrl(raw['imageUrl'], 'Image URL', true)!;

  const [dup] = await db
    .select({ id: destinations.id })
    .from(destinations)
    .where(sql`lower(${destinations.name}) = lower(${name})`)
    .limit(1);

  if (dup) {
    throw new AuthValidationError(
      'A destination with that name already exists.',
      409
    );
  }

  const [created] = await db
    .insert(destinations)
    .values({
      name,
      state,
      description,
      latitude,
      longitude,
      imageUrl,
    })
    .returning();

  return {
    ...created,
    attractionCount: 0,
    challengeCount: 0,
    stampCount: 0,
  };
}

export async function updateAdminDestination(
  id: number,
  raw: Record<string, unknown>
): Promise<AdminDestinationDTO> {
  await ensureDatabaseSeeded();

  const [existing] = await db
    .select({ id: destinations.id })
    .from(destinations)
    .where(eq(destinations.id, id))
    .limit(1);

  if (!existing) {
    throw new AuthValidationError('Destination not found.', 404);
  }

  const name = requireTextRange(raw['name'], 'Destination name', 2, 80);
  const state = requireTextRange(raw['state'], 'State', 2, 60);
  const description = requireTextRange(raw['description'], 'Description', 10, 800);
  const latitude = requireFiniteRange(raw['latitude'], 'Latitude', -90, 90);
  const longitude = requireFiniteRange(raw['longitude'], 'Longitude', -180, 180);
  const imageUrl = validateSafeUrl(raw['imageUrl'], 'Image URL', true)!;

  const [dup] = await db
    .select({ id: destinations.id })
    .from(destinations)
    .where(and(sql`lower(${destinations.name}) = lower(${name})`, ne(destinations.id, id)))
    .limit(1);

  if (dup) {
    throw new AuthValidationError(
      'Another destination already uses that name.',
      409
    );
  }

  await db
    .update(destinations)
    .set({
      name,
      state,
      description,
      latitude,
      longitude,
      imageUrl,
    })
    .where(eq(destinations.id, id));

  const all = await listAdminDestinations();
  const updated = all.find((d) => d.id === id);
  if (!updated) {
    throw new AuthValidationError('Destination not found.', 404);
  }
  return updated;
}

export async function deleteAdminDestination(id: number): Promise<void> {
  await ensureDatabaseSeeded();
  const deleted = await db
    .delete(destinations)
    .where(eq(destinations.id, id))
    .returning({ id: destinations.id });

  if (deleted.length === 0) {
    throw new AuthValidationError('Destination not found.', 404);
  }
}

// ---------------- ATTRACTIONS CRUD ----------------

export async function listAdminAttractions(): Promise<AdminAttractionDTO[]> {
  await ensureDatabaseSeeded();

  const rows = await db
    .select({
      id: attractions.id,
      destinationId: attractions.destinationId,
      destinationName: destinations.name,
      destinationState: destinations.state,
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
      challengeCount: sql<number>`count(distinct ${challenges.id})`,
      hotspotCount: sql<number>`count(distinct ${hotspots.id})`,
    })
    .from(attractions)
    .innerJoin(destinations, eq(attractions.destinationId, destinations.id))
    .leftJoin(challenges, eq(challenges.attractionId, attractions.id))
    .leftJoin(hotspots, eq(hotspots.attractionId, attractions.id))
    .groupBy(attractions.id, destinations.name, destinations.state)
    .orderBy(asc(attractions.destinationId), asc(attractions.sortOrder), asc(attractions.id));

  return rows;
}

export async function createAdminAttraction(
  raw: Record<string, unknown>
): Promise<AdminAttractionDTO> {
  await ensureDatabaseSeeded();

  const destinationId = requirePositiveForeignId(raw['destinationId'], 'destination');
  const [destRow] = await db
    .select({ id: destinations.id })
    .from(destinations)
    .where(eq(destinations.id, destinationId))
    .limit(1);

  if (!destRow) {
    throw new AuthValidationError('Selected destination was not found.', 404);
  }

  const name = requireTextRange(raw['name'], 'Attraction name', 2, 100);
  const description = requireTextRange(raw['description'], 'Description', 10, 1000);
  const funFact = requireTextRange(raw['funFact'], 'Fun fact', 5, 600);
  const panoramaUrl = validateSafeUrl(raw['panoramaUrl'], 'Panorama URL', false);
  const sortOrder = requireFiniteRange(
    raw['sortOrder'] ?? 1,
    'Sort order',
    1,
    999,
    true
  );
  const visitInfo = parseVisitInfo(raw);

  const [created] = await db
    .insert(attractions)
    .values({
      destinationId,
      name,
      description,
      funFact,
      panoramaUrl,
      sortOrder,
      ...visitInfo,
    })
    .returning();

  const all = await listAdminAttractions();
  return all.find((a) => a.id === created.id)!;
}

export async function updateAdminAttraction(
  id: number,
  raw: Record<string, unknown>
): Promise<AdminAttractionDTO> {
  await ensureDatabaseSeeded();

  const [existing] = await db
    .select({
      id: attractions.id,
      openingHours: attractions.openingHours,
      entryFee: attractions.entryFee,
      gettingThere: attractions.gettingThere,
      bestTime: attractions.bestTime,
      officialUrl: attractions.officialUrl,
      visitInfoCheckedAt: attractions.visitInfoCheckedAt,
    })
    .from(attractions)
    .where(eq(attractions.id, id))
    .limit(1);

  if (!existing) {
    throw new AuthValidationError('Attraction not found.', 404);
  }

  const destinationId = requirePositiveForeignId(raw['destinationId'], 'destination');
  const [destRow] = await db
    .select({ id: destinations.id })
    .from(destinations)
    .where(eq(destinations.id, destinationId))
    .limit(1);

  if (!destRow) {
    throw new AuthValidationError('Selected destination was not found.', 404);
  }

  const name = requireTextRange(raw['name'], 'Attraction name', 2, 100);
  const description = requireTextRange(raw['description'], 'Description', 10, 1000);
  const funFact = requireTextRange(raw['funFact'], 'Fun fact', 5, 600);
  const panoramaUrl = validateSafeUrl(raw['panoramaUrl'], 'Panorama URL', false);
  const sortOrder = requireFiniteRange(
    raw['sortOrder'] ?? 1,
    'Sort order',
    1,
    999,
    true
  );
  const visitInfo = parseVisitInfo(raw);
  const visitInfoUnchanged =
    visitInfo.openingHours === existing.openingHours &&
    visitInfo.entryFee === existing.entryFee &&
    visitInfo.gettingThere === existing.gettingThere &&
    visitInfo.bestTime === existing.bestTime &&
    visitInfo.officialUrl === existing.officialUrl;
  if (visitInfoUnchanged) {
    // Editing other fields must not pretend the travel info was re-checked.
    visitInfo.visitInfoCheckedAt = existing.visitInfoCheckedAt;
  }

  await db
    .update(attractions)
    .set({
      destinationId,
      name,
      description,
      funFact,
      panoramaUrl,
      sortOrder,
      ...visitInfo,
    })
    .where(eq(attractions.id, id));

  const all = await listAdminAttractions();
  return all.find((a) => a.id === id)!;
}

export async function deleteAdminAttraction(id: number): Promise<void> {
  await ensureDatabaseSeeded();
  const deleted = await db
    .delete(attractions)
    .where(eq(attractions.id, id))
    .returning({ id: attractions.id });

  if (deleted.length === 0) {
    throw new AuthValidationError('Attraction not found.', 404);
  }
}

// ---------------- CHALLENGES CRUD ----------------

interface ParsedChallengeInput {
  attractionId: number;
  type: string;
  question: string;
  imageUrl: string | null;
  points: number;
  difficulty: string;
  explanation: string | null;
  options: Array<{
    id?: number;
    optionText: string;
    isCorrect: boolean;
  }>;
}

async function parseChallengePayload(
  raw: Record<string, unknown>
): Promise<ParsedChallengeInput> {
  const attractionId = requirePositiveForeignId(raw['attractionId'], 'attraction');
  const [attrRow] = await db
    .select({ id: attractions.id })
    .from(attractions)
    .where(eq(attractions.id, attractionId))
    .limit(1);

  if (!attrRow) {
    throw new AuthValidationError('Selected attraction was not found.', 404);
  }

  const type = requireTextRange(raw['type'], 'Challenge type', 2, 30).toLowerCase();
  const question = requireTextRange(raw['question'], 'Question', 5, 500);
  const points = requireFiniteRange(raw['points'], 'Points', 5, 500, true);
  const imageUrl = validateSafeUrl(raw['imageUrl'], 'Image URL', false);

  const rawDiff = typeof raw['difficulty'] === 'string' ? raw['difficulty'].trim().toLowerCase() : '';
  if (!ALLOWED_DIFFICULTIES.includes(rawDiff as (typeof ALLOWED_DIFFICULTIES)[number])) {
    throw new AuthValidationError('Difficulty must be easy, medium, or hard.');
  }

  let explanation: string | null = null;
  if (typeof raw['explanation'] === 'string' && raw['explanation'].trim().length > 0) {
    explanation = requireTextRange(raw['explanation'], 'Explanation', 4, 600);
  }

  const rawOptions = raw['options'];
  if (!Array.isArray(rawOptions) || rawOptions.length < 2 || rawOptions.length > 6) {
    throw new AuthValidationError(
      'Challenges must have between 2 and 6 answer options.'
    );
  }

  const seenTexts = new Set<string>();
  let correctCount = 0;
  const options: ParsedChallengeInput['options'] = [];

  for (let i = 0; i < rawOptions.length; i++) {
    const item = rawOptions[i] as Record<string, unknown> | null;
    if (!item || typeof item !== 'object') {
      throw new AuthValidationError(`Option ${i + 1} is invalid.`);
    }
    const optionText = requireTextRange(
      item['optionText'],
      `Option ${i + 1}`,
      1,
      200
    );
    const normalized = optionText.toLowerCase();
    if (seenTexts.has(normalized)) {
      throw new AuthValidationError(
        `Duplicate option detected: "${optionText}". Every option must be unique.`
      );
    }
    seenTexts.add(normalized);

    const isCorrect = item['isCorrect'] === true;
    if (isCorrect) correctCount += 1;

    const rawOptId = item['id'];
    const parsedOptId =
      typeof rawOptId === 'number' && Number.isSafeInteger(rawOptId) && rawOptId > 0
        ? rawOptId
        : undefined;

    options.push({
      id: parsedOptId,
      optionText,
      isCorrect,
    });
  }

  if (correctCount !== 1) {
    throw new AuthValidationError(
      'Exactly one answer option must be marked as correct.'
    );
  }

  return {
    attractionId,
    type,
    question,
    imageUrl,
    points,
    difficulty: rawDiff,
    explanation,
    options,
  };
}

export async function listAdminChallenges(): Promise<AdminChallengeDTO[]> {
  await ensureDatabaseSeeded();

  const rows = await db
    .select({
      id: challenges.id,
      attractionId: challenges.attractionId,
      attractionName: attractions.name,
      destinationId: destinations.id,
      destinationName: destinations.name,
      type: challenges.type,
      question: challenges.question,
      imageUrl: challenges.imageUrl,
      points: challenges.points,
      difficulty: challenges.difficulty,
      isAiGenerated: challenges.isAiGenerated,
      explanation: challenges.explanation,
      attemptCount: sql<number>`count(${attempts.id})`,
      correctCount: sql<number>`coalesce(sum(case when ${attempts.isCorrect} then 1 else 0 end), 0)`,
    })
    .from(challenges)
    .innerJoin(attractions, eq(challenges.attractionId, attractions.id))
    .innerJoin(destinations, eq(attractions.destinationId, destinations.id))
    .leftJoin(attempts, eq(attempts.challengeId, challenges.id))
    .groupBy(
      challenges.id,
      attractions.name,
      destinations.id,
      destinations.name
    )
    .orderBy(asc(challenges.isAiGenerated), asc(challenges.id));

  const chIds = rows.map((r) => r.id);
  const optRows =
    chIds.length > 0
      ? await db
          .select({
            id: challengeOptions.id,
            challengeId: challengeOptions.challengeId,
            optionText: challengeOptions.optionText,
            isCorrect: challengeOptions.isCorrect,
          })
          .from(challengeOptions)
          .where(inArray(challengeOptions.challengeId, chIds))
          .orderBy(asc(challengeOptions.id))
      : [];

  const optMap = new Map<number, AdminChallengeOptionDTO[]>();
  for (const opt of optRows) {
    const list = optMap.get(opt.challengeId) ?? [];
    list.push({
      id: opt.id,
      optionText: opt.optionText,
      isCorrect: opt.isCorrect,
    });
    optMap.set(opt.challengeId, list);
  }

  return rows.map((r) => ({
    ...r,
    options: optMap.get(r.id) ?? [],
  }));
}

export async function createAdminChallenge(
  raw: Record<string, unknown>
): Promise<AdminChallengeDTO> {
  await ensureDatabaseSeeded();
  const parsed = await parseChallengePayload(raw);

  const createdId = await runAtomic(async (tx) => {
    const [inserted] = await tx
      .insert(challenges)
      .values({
        attractionId: parsed.attractionId,
        type: parsed.type,
        question: parsed.question,
        imageUrl: parsed.imageUrl,
        points: parsed.points,
        difficulty: parsed.difficulty,
        isAiGenerated: false,
        explanation: parsed.explanation,
        generatedForUserId: null,
      })
      .returning({ id: challenges.id });

    try {
      await tx.insert(challengeOptions).values(
        parsed.options.map((opt) => ({
          challengeId: inserted.id,
          optionText: opt.optionText,
          isCorrect: opt.isCorrect,
        }))
      );
    } catch (err) {
      // No transactions on D1: remove the half-created challenge so no
      // question is ever left without answer options.
      await tx.delete(challenges).where(eq(challenges.id, inserted.id));
      throw err;
    }

    return inserted.id;
  });

  const all = await listAdminChallenges();
  return all.find((c) => c.id === createdId)!;
}

export async function updateAdminChallenge(
  id: number,
  raw: Record<string, unknown>
): Promise<AdminChallengeDTO> {
  await ensureDatabaseSeeded();

  const [existing] = await db
    .select({ id: challenges.id })
    .from(challenges)
    .where(eq(challenges.id, id))
    .limit(1);

  if (!existing) {
    throw new AuthValidationError('Challenge not found.', 404);
  }

  const parsed = await parseChallengePayload(raw);

  await runAtomic(async (tx) => {
    await tx
      .update(challenges)
      .set({
        attractionId: parsed.attractionId,
        type: parsed.type,
        question: parsed.question,
        imageUrl: parsed.imageUrl,
        points: parsed.points,
        difficulty: parsed.difficulty,
        explanation: parsed.explanation,
      })
      .where(eq(challenges.id, id));

    const existingOpts = await tx
      .select({ id: challengeOptions.id })
      .from(challengeOptions)
      .where(eq(challengeOptions.challengeId, id));

    const existingOptIdSet = new Set(existingOpts.map((o) => o.id));
    const keptIds = new Set<number>();

    for (const opt of parsed.options) {
      if (opt.id && existingOptIdSet.has(opt.id)) {
        keptIds.add(opt.id);
        await tx
          .update(challengeOptions)
          .set({
            optionText: opt.optionText,
            isCorrect: opt.isCorrect,
          })
          .where(
            and(
              eq(challengeOptions.id, opt.id),
              eq(challengeOptions.challengeId, id)
            )
          );
      } else {
        await tx.insert(challengeOptions).values({
          challengeId: id,
          optionText: opt.optionText,
          isCorrect: opt.isCorrect,
        });
      }
    }

    const idsToDelete = existingOpts
      .map((o) => o.id)
      .filter((optId) => !keptIds.has(optId));
    if (idsToDelete.length > 0) {
      await tx
        .delete(challengeOptions)
        .where(
          and(
            eq(challengeOptions.challengeId, id),
            inArray(challengeOptions.id, idsToDelete)
          )
        );
    }
  });

  const all = await listAdminChallenges();
  return all.find((c) => c.id === id)!;
}

export async function deleteAdminChallenge(id: number): Promise<void> {
  await ensureDatabaseSeeded();
  const deleted = await db
    .delete(challenges)
    .where(eq(challenges.id, id))
    .returning({ id: challenges.id });

  if (deleted.length === 0) {
    throw new AuthValidationError('Challenge not found.', 404);
  }
}

// ---------------- HOTSPOTS CRUD ----------------

export async function listAdminHotspots(): Promise<AdminHotspotDTO[]> {
  await ensureDatabaseSeeded();

  const rows = await db
    .select({
      id: hotspots.id,
      attractionId: hotspots.attractionId,
      attractionName: attractions.name,
      destinationId: destinations.id,
      destinationName: destinations.name,
      label: hotspots.label,
      description: hotspots.description,
      pitch: hotspots.pitch,
      yaw: hotspots.yaw,
      sortOrder: hotspots.sortOrder,
      foundCount: sql<number>`count(${userHotspotFinds.userId})`,
    })
    .from(hotspots)
    .innerJoin(attractions, eq(hotspots.attractionId, attractions.id))
    .innerJoin(destinations, eq(attractions.destinationId, destinations.id))
    .leftJoin(userHotspotFinds, eq(userHotspotFinds.hotspotId, hotspots.id))
    .groupBy(hotspots.id, attractions.name, destinations.id, destinations.name)
    .orderBy(asc(hotspots.attractionId), asc(hotspots.sortOrder), asc(hotspots.id));

  return rows;
}

export async function createAdminHotspot(
  raw: Record<string, unknown>
): Promise<AdminHotspotDTO> {
  await ensureDatabaseSeeded();

  const attractionId = requirePositiveForeignId(raw['attractionId'], 'attraction');
  const [attrRow] = await db
    .select({ id: attractions.id })
    .from(attractions)
    .where(eq(attractions.id, attractionId))
    .limit(1);

  if (!attrRow) {
    throw new AuthValidationError('Selected attraction was not found.', 404);
  }

  const label = requireTextRange(raw['label'], 'Hotspot label', 2, 80);
  const description = requireTextRange(raw['description'], 'Description', 5, 400);
  const pitch = requireFiniteRange(raw['pitch'], 'Pitch', -90, 90);
  const yaw = requireFiniteRange(raw['yaw'], 'Yaw', -180, 180);
  const sortOrder = requireFiniteRange(
    raw['sortOrder'] ?? 1,
    'Sort order',
    1,
    99,
    true
  );

  const [created] = await db
    .insert(hotspots)
    .values({
      attractionId,
      label,
      description,
      pitch,
      yaw,
      sortOrder,
    })
    .returning();

  const all = await listAdminHotspots();
  return all.find((h) => h.id === created.id)!;
}

export async function updateAdminHotspot(
  id: number,
  raw: Record<string, unknown>
): Promise<AdminHotspotDTO> {
  await ensureDatabaseSeeded();

  const [existing] = await db
    .select({ id: hotspots.id })
    .from(hotspots)
    .where(eq(hotspots.id, id))
    .limit(1);

  if (!existing) {
    throw new AuthValidationError('Hotspot not found.', 404);
  }

  const attractionId = requirePositiveForeignId(raw['attractionId'], 'attraction');
  const [attrRow] = await db
    .select({ id: attractions.id })
    .from(attractions)
    .where(eq(attractions.id, attractionId))
    .limit(1);

  if (!attrRow) {
    throw new AuthValidationError('Selected attraction was not found.', 404);
  }

  const label = requireTextRange(raw['label'], 'Hotspot label', 2, 80);
  const description = requireTextRange(raw['description'], 'Description', 5, 400);
  const pitch = requireFiniteRange(raw['pitch'], 'Pitch', -90, 90);
  const yaw = requireFiniteRange(raw['yaw'], 'Yaw', -180, 180);
  const sortOrder = requireFiniteRange(
    raw['sortOrder'] ?? 1,
    'Sort order',
    1,
    99,
    true
  );

  await db
    .update(hotspots)
    .set({
      attractionId,
      label,
      description,
      pitch,
      yaw,
      sortOrder,
    })
    .where(eq(hotspots.id, id));

  const all = await listAdminHotspots();
  return all.find((h) => h.id === id)!;
}

export async function deleteAdminHotspot(id: number): Promise<void> {
  await ensureDatabaseSeeded();
  const deleted = await db
    .delete(hotspots)
    .where(eq(hotspots.id, id))
    .returning({ id: hotspots.id });

  if (deleted.length === 0) {
    throw new AuthValidationError('Hotspot not found.', 404);
  }
}

// ---------------- BADGES CRUD ----------------

export async function listAdminBadges(): Promise<AdminBadgeDTO[]> {
  await ensureDatabaseSeeded();

  const rows = await db
    .select({
      id: badges.id,
      name: badges.name,
      description: badges.description,
      icon: badges.icon,
      ruleType: badges.ruleType,
      ruleValue: badges.ruleValue,
      earnedCount: sql<number>`count(${userBadges.userId})`,
    })
    .from(badges)
    .leftJoin(userBadges, eq(userBadges.badgeId, badges.id))
    .groupBy(badges.id)
    .orderBy(asc(badges.id));

  return rows;
}

function parseBadgeInput(raw: Record<string, unknown>) {
  const name = requireTextRange(raw['name'], 'Badge name', 2, 60);
  const description = requireTextRange(raw['description'], 'Description', 5, 300);

  const icon = typeof raw['icon'] === 'string' ? raw['icon'].trim() : '';
  if (!ALLOWED_BADGE_ICONS.includes(icon as (typeof ALLOWED_BADGE_ICONS)[number])) {
    throw new AuthValidationError(
      `Badge icon must be one of: ${ALLOWED_BADGE_ICONS.join(', ')}.`
    );
  }

  const ruleType = typeof raw['ruleType'] === 'string' ? raw['ruleType'].trim() : '';
  if (
    !ALLOWED_BADGE_RULE_TYPES.includes(
      ruleType as (typeof ALLOWED_BADGE_RULE_TYPES)[number]
    )
  ) {
    throw new AuthValidationError(
      'Rule type must be points, stamps, or correct_answers.'
    );
  }

  const ruleValue = requireFiniteRange(
    raw['ruleValue'],
    'Rule threshold value',
    1,
    100000,
    true
  );

  return { name, description, icon, ruleType, ruleValue };
}

export async function createAdminBadge(
  raw: Record<string, unknown>
): Promise<AdminBadgeDTO> {
  await ensureDatabaseSeeded();
  const parsed = parseBadgeInput(raw);

  const [dup] = await db
    .select({ id: badges.id })
    .from(badges)
    .where(sql`lower(${badges.name}) = lower(${parsed.name})`)
    .limit(1);

  if (dup) {
    throw new AuthValidationError('A badge with that name already exists.', 409);
  }

  const [created] = await db.insert(badges).values(parsed).returning();
  return {
    ...created,
    earnedCount: 0,
  };
}

export async function updateAdminBadge(
  id: number,
  raw: Record<string, unknown>
): Promise<AdminBadgeDTO> {
  await ensureDatabaseSeeded();

  const [existing] = await db
    .select({ id: badges.id })
    .from(badges)
    .where(eq(badges.id, id))
    .limit(1);

  if (!existing) {
    throw new AuthValidationError('Badge not found.', 404);
  }

  const parsed = parseBadgeInput(raw);

  const [dup] = await db
    .select({ id: badges.id })
    .from(badges)
    .where(and(sql`lower(${badges.name}) = lower(${parsed.name})`, ne(badges.id, id)))
    .limit(1);

  if (dup) {
    throw new AuthValidationError(
      'Another badge already uses that name.',
      409
    );
  }

  await db.update(badges).set(parsed).where(eq(badges.id, id));
  const all = await listAdminBadges();
  return all.find((b) => b.id === id)!;
}

export async function deleteAdminBadge(id: number): Promise<void> {
  await ensureDatabaseSeeded();
  const deleted = await db
    .delete(badges)
    .where(eq(badges.id, id))
    .returning({ id: badges.id });

  if (deleted.length === 0) {
    throw new AuthValidationError('Badge not found.', 404);
  }
}

// ---------------- USERS CRUD ----------------

export async function listAdminUsers(): Promise<AdminUserDTO[]> {
  await ensureDatabaseSeeded();

  const rows = await db
    .select({
      id: users.id,
      username: users.username,
      email: users.email,
      displayName: users.displayName,
      roleName: roles.name,
      xp: users.xp,
      level: users.level,
      totalPoints: users.totalPoints,
      streakDays: users.streakDays,
      createdAt: users.createdAt,
      lastLogin: users.lastLogin,
    })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .orderBy(asc(users.id));

  return rows.map((r) => ({
    id: r.id,
    username: r.username,
    email: r.email,
    displayName: r.displayName,
    role: r.roleName === 'admin' ? 'admin' : 'user',
    xp: r.xp,
    level: r.level,
    totalPoints: r.totalPoints,
    streakDays: r.streakDays,
    createdAt: r.createdAt.toISOString(),
    lastLogin: r.lastLogin ? r.lastLogin.toISOString() : null,
  }));
}

export async function createAdminUser(
  raw: Record<string, unknown>
): Promise<AdminUserDTO> {
  await ensureDatabaseSeeded();

  const username = validateUsername(
    typeof raw['username'] === 'string' ? raw['username'] : ''
  );
  const email = validateEmail(
    typeof raw['email'] === 'string' ? raw['email'] : ''
  );
  const password = validatePasswordStrength(
    typeof raw['password'] === 'string' ? raw['password'] : ''
  );
  const displayName = validateDisplayName(
    typeof raw['displayName'] === 'string' ? raw['displayName'] : undefined,
    username
  );
  const roleStr = typeof raw['role'] === 'string' ? raw['role'].trim() : 'user';
  if (roleStr !== 'user' && roleStr !== 'admin') {
    throw new AuthValidationError('Role must be user or admin.');
  }

  const normalizedUsername = username.toLowerCase();
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(
      or(
        eq(users.email, email),
        eq(users.username, username),
        eq(users.username, normalizedUsername)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    throw new AuthValidationError(
      'An account with that username or email already exists.',
      409
    );
  }

  const [roleRow] = await db
    .select()
    .from(roles)
    .where(eq(roles.name, roleStr))
    .limit(1);

  if (!roleRow) {
    throw new Error('Requested role not found.');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  const [created] = await db
    .insert(users)
    .values({
      username: normalizedUsername,
      email,
      passwordHash,
      displayName,
      roleId: roleRow.id,
      xp: 0,
      level: 1,
      totalPoints: 0,
      streakDays: 0,
      comboStreak: 0,
      makanMatchBestScore: 0,
    })
    .returning();

  return {
    id: created.id,
    username: created.username,
    email: created.email,
    displayName: created.displayName,
    role: roleStr,
    xp: created.xp,
    level: created.level,
    totalPoints: created.totalPoints,
    streakDays: created.streakDays,
    createdAt: created.createdAt.toISOString(),
    lastLogin: null,
  };
}

export async function updateAdminUser(
  actorUserId: number,
  targetUserId: number,
  raw: Record<string, unknown>
): Promise<AdminUserDTO> {
  await ensureDatabaseSeeded();

  if (actorUserId === targetUserId) {
    throw new AuthValidationError(
      'You cannot modify or change the role of your own account.',
      403
    );
  }

  const [targetRow] = await db
    .select({
      user: users,
      roleName: roles.name,
    })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .where(eq(users.id, targetUserId))
    .limit(1);

  if (!targetRow) {
    throw new AuthValidationError('User account not found.', 404);
  }

  const nextRoleName =
    typeof raw['role'] === 'string' ? raw['role'].trim() : targetRow.roleName;
  if (nextRoleName !== 'user' && nextRoleName !== 'admin') {
    throw new AuthValidationError('Role must be user or admin.');
  }

  const nextDisplayName =
    typeof raw['displayName'] === 'string'
      ? validateDisplayName(raw['displayName'], targetRow.user.username)
      : targetRow.user.displayName;

  const [roleRow] = await db
    .select()
    .from(roles)
    .where(eq(roles.name, nextRoleName))
    .limit(1);

  if (!roleRow) {
    throw new Error('Target role not found.');
  }

  await runAtomic(async (tx) => {
    await tx
      .update(users)
      .set({
        roleId: roleRow.id,
        displayName: nextDisplayName,
      })
      .where(eq(users.id, targetUserId));

    if (nextRoleName !== targetRow.roleName) {
      await tx.delete(sessions).where(eq(sessions.userId, targetUserId));
    }
  });

  const all = await listAdminUsers();
  return all.find((u) => u.id === targetUserId)!;
}

export async function deleteAdminUser(
  actorUserId: number,
  targetUserId: number
): Promise<void> {
  await ensureDatabaseSeeded();

  if (actorUserId === targetUserId) {
    throw new AuthValidationError(
      'You cannot delete your own admin account.',
      403
    );
  }

  const deleted = await db
    .delete(users)
    .where(eq(users.id, targetUserId))
    .returning({ id: users.id });

  if (deleted.length === 0) {
    throw new AuthValidationError('User account not found.', 404);
  }
}
