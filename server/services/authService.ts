import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { and, eq, gt, isNull, lt, ne, or, sql } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import { roles, sessions, users } from '../../src/db/schema.ts';
import { computeLevelFromXp, getLevelTitle } from '../../src/utils/levelProgress.ts';
import { ensureDatabaseSeeded } from '../db/seed.ts';
import {
  computeCoinsEarned,
  computeVisibleStreakDays,
  getMalaysiaDateKey,
} from './progressionHelpers.ts';
import {
  ensureFreeDefaultCoverForUser,
  getEquippedCosmeticsForUser,
  type EquippedCosmeticsDTO,
} from './shopService.ts';
import { runAtomic } from '../db/atomic.ts';

export const SESSION_COOKIE_NAME = 'wq_session';
export const SESSION_IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const SESSION_REFRESH_INTERVAL_MS = 60 * 1000;
const BCRYPT_COST = 12;
export const DAILY_LOGIN_BONUS_POINTS = 10;

export const INVALID_CREDENTIALS_MESSAGE = 'Invalid username/email or password.';

export interface PublicUserDTO {
  id: number;
  username: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  xp: number;
  level: number;
  levelTitle: string;
  totalPoints: number;
  coins: number;
  streakDays: number;
  comboStreak: number;
  makanMatchBestScore: number;
  equipped: EquippedCosmeticsDTO;
  dailyBonusAwarded?: number;
}

export class AuthValidationError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'AuthValidationError';
    this.statusCode = statusCode;
  }
}

export function validateUsername(raw: string): string {
  const username = raw.trim();
  if (!/^[a-zA-Z0-9_-]{3,24}$/.test(username)) {
    throw new AuthValidationError(
      'Username must be 3 to 24 characters using letters, numbers, underscores, or hyphens.'
    );
  }
  return username;
}

export function validateEmail(raw: string): string {
  const email = raw.trim().toLowerCase();
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AuthValidationError('Please enter a valid email address.');
  }
  return email;
}

export function validatePasswordStrength(password: string): string {
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    throw new AuthValidationError(
      'Password must be 8 to 128 characters and include at least one letter and one number.'
    );
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    throw new AuthValidationError(
      'Password must include at least one letter and one number.'
    );
  }
  return password;
}

export function validateDisplayName(raw: string | undefined, fallbackUsername: string): string {
  const cleaned = (raw || '').trim();
  if (!cleaned) return fallbackUsername;
  if (/[\u0000-\u001F\u007F]/.test(cleaned)) {
    throw new AuthValidationError('Display name contains invalid control characters.');
  }
  // Defence in depth against stored XSS: React escapes output, but names are also
  // shown in places like map labels and postcards, so markup characters are refused.
  if (/[<>]/.test(cleaned)) {
    throw new AuthValidationError('Display name cannot contain < or > characters.');
  }
  if (cleaned.length < 2 || cleaned.length > 40) {
    throw new AuthValidationError('Display name must be between 2 and 40 characters.');
  }
  return cleaned;
}

function normalizeRole(roleName: string): 'user' | 'admin' {
  return roleName === 'admin' ? 'admin' : 'user';
}

function generateSessionId(): string {
  return crypto.randomBytes(32).toString('hex');
}

async function toPublicUserDTO(
  user: typeof users.$inferSelect,
  roleName: string,
  dailyBonusAwarded = 0
): Promise<PublicUserDTO> {
  const level = computeLevelFromXp(user.xp);
  const todayKey = getMalaysiaDateKey();
  const equipped = await getEquippedCosmeticsForUser(user.id);
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    displayName: user.displayName,
    role: normalizeRole(roleName),
    xp: user.xp,
    level,
    levelTitle: getLevelTitle(level),
    totalPoints: user.totalPoints,
    coins: user.coins,
    streakDays: computeVisibleStreakDays(user.streakDays, user.lastCorrectDate, todayKey),
    comboStreak: user.comboStreak,
    makanMatchBestScore: user.makanMatchBestScore,
    equipped,
    ...(dailyBonusAwarded > 0 ? { dailyBonusAwarded } : {}),
  };
}

export async function claimDailyLoginBonusIfEligible(
  userId: number
): Promise<{ user: typeof users.$inferSelect; bonusAwarded: number }> {
  const todayKey = getMalaysiaDateKey();

  return runAtomic(async (tx) => {
    const [locked] = await tx
      .select()
      .from(users)
      .where(eq(users.id, userId));

    if (!locked) {
      throw new AuthValidationError('User account not found.', 404);
    }

    if (locked.lastDailyBonusDate === todayKey) {
      return { user: locked, bonusAwarded: 0 };
    }

    const bonus = DAILY_LOGIN_BONUS_POINTS;
    const now = new Date();

    // One statement: the WHERE clause makes the bonus claimable once per day,
    // and the relative increments mean no concurrent update can be lost.
    const [updated] = await tx
      .update(users)
      .set({
        totalPoints: sql`${users.totalPoints} + ${bonus}`,
        coins: sql`${users.coins} + (CAST((max(${users.totalPoints}, 0) + ${bonus}) / 10 AS INTEGER) - CAST(max(${users.totalPoints}, 0) / 10 AS INTEGER))`,
        xp: sql`${users.xp} + ${bonus}`,
        lastDailyBonusDate: todayKey,
        lastActiveDate: now,
      })
      .where(
        and(
          eq(users.id, userId),
          or(
            isNull(users.lastDailyBonusDate),
            ne(users.lastDailyBonusDate, todayKey)
          )
        )
      )
      .returning();

    if (!updated) {
      return { user: locked, bonusAwarded: 0 };
    }

    const correctLevel = computeLevelFromXp(updated.xp);
    if (correctLevel !== updated.level) {
      await tx.update(users).set({ level: correctLevel }).where(eq(users.id, userId));
      updated.level = correctLevel;
    }

    return { user: updated, bonusAwarded: bonus };
  });
}

async function createFreshSession(
  userId: number,
  previousSessionId?: string
): Promise<string> {
  const sessionId = generateSessionId();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_IDLE_TIMEOUT_MS);

  await runAtomic(async (tx) => {
    // Prune expired sessions and invalidate any prior session ID held by this browser
    await tx.delete(sessions).where(lt(sessions.expiresAt, now));
    if (previousSessionId) {
      await tx.delete(sessions).where(eq(sessions.id, previousSessionId));
    }
    await tx.insert(sessions).values({
      id: sessionId,
      userId,
      lastActivityAt: now,
      expiresAt,
    });
  });

  return sessionId;
}

export async function registerAccount(input: {
  username: string;
  email: string;
  password: string;
  displayName?: string;
  previousSessionId?: string;
}): Promise<{ user: PublicUserDTO; sessionId: string }> {
  await ensureDatabaseSeeded();

  const username = validateUsername(input.username);
  const email = validateEmail(input.email);
  const password = validatePasswordStrength(input.password);
  const displayName = validateDisplayName(input.displayName, username);

  const normalizedUsername = username.toLowerCase();

  // Check if username or email is already registered (case-insensitive check)
  const existing = await db
    .select({ id: users.id, username: users.username, email: users.email })
    .from(users)
    .where(or(eq(users.email, email), eq(users.username, username), eq(users.username, normalizedUsername)))
    .limit(1);

  if (existing.length > 0) {
    throw new AuthValidationError(
      'An account with that username or email already exists.',
      409
    );
  }

  const [userRole] = await db
    .select()
    .from(roles)
    .where(eq(roles.name, 'user'))
    .limit(1);

  if (!userRole) {
    throw new Error('Default user role is missing.');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  const now = new Date();
  const todayKey = getMalaysiaDateKey(now);

  const [created] = await db
    .insert(users)
    .values({
      username: normalizedUsername,
      email,
      passwordHash,
      displayName,
      roleId: userRole.id,
      xp: DAILY_LOGIN_BONUS_POINTS,
      level: 1,
      totalPoints: DAILY_LOGIN_BONUS_POINTS,
      coins: computeCoinsEarned(0, DAILY_LOGIN_BONUS_POINTS),
      streakDays: 0,
      comboStreak: 0,
      lastCorrectDate: null,
      lastDailyBonusDate: todayKey,
      makanMatchBestScore: 0,
      lastActiveDate: now,
      lastLogin: now,
    })
    .returning();

  await ensureFreeDefaultCoverForUser(created.id);
  const sessionId = await createFreshSession(created.id, input.previousSessionId);

  return {
    sessionId,
    user: await toPublicUserDTO(created, 'user', DAILY_LOGIN_BONUS_POINTS),
  };
}

export async function loginAccount(input: {
  identifier: string;
  password: string;
  previousSessionId?: string;
}): Promise<{ user: PublicUserDTO; sessionId: string }> {
  await ensureDatabaseSeeded();

  const identifier = (input.identifier || '').trim().toLowerCase();
  const password = typeof input.password === 'string' ? input.password : '';

  if (!identifier || !password) {
    throw new AuthValidationError(INVALID_CREDENTIALS_MESSAGE, 401);
  }

  const rows = await db
    .select({
      user: users,
      roleName: roles.name,
    })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .where(or(eq(users.username, identifier), eq(users.email, identifier)))
    .limit(1);

  if (rows.length === 0) {
    throw new AuthValidationError(INVALID_CREDENTIALS_MESSAGE, 401);
  }

  const { user, roleName } = rows[0];
  const passwordValid = await bcrypt.compare(password, user.passwordHash);

  if (!passwordValid) {
    throw new AuthValidationError(INVALID_CREDENTIALS_MESSAGE, 401);
  }

  const now = new Date();
  await db
    .update(users)
    .set({
      lastLogin: now,
      lastActiveDate: now,
    })
    .where(eq(users.id, user.id));

  const { user: updatedUser, bonusAwarded } = await claimDailyLoginBonusIfEligible(user.id);

  // Issue a brand-new session ID on login (invalidating any old session ID)
  const sessionId = await createFreshSession(user.id, input.previousSessionId);

  return {
    sessionId,
    user: await toPublicUserDTO(updatedUser, roleName, bonusAwarded),
  };
}

export async function resolveAndRefreshSession(
  sessionId: string,
  options?: { claimDailyBonus?: boolean }
): Promise<PublicUserDTO | null> {
  if (!sessionId || !/^[a-f0-9]{64}$/.test(sessionId)) {
    return null;
  }

  await ensureDatabaseSeeded();

  const now = new Date();

  const rows = await db
    .select({
      session: sessions,
      user: users,
      roleName: roles.name,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .innerJoin(roles, eq(users.roleId, roles.id))
    .where(and(eq(sessions.id, sessionId), gt(sessions.expiresAt, now)))
    .limit(1);

  if (rows.length === 0) {
    // Clean up stale session row if it existed and expired
    await db.delete(sessions).where(eq(sessions.id, sessionId));
    return null;
  }

  const { session, user, roleName } = rows[0];
  const idleMs = now.getTime() - session.lastActivityAt.getTime();
  if (idleMs > SESSION_IDLE_TIMEOUT_MS) {
    await db.delete(sessions).where(eq(sessions.id, sessionId));
    return null;
  }

  // Sliding 30-minute idle timeout. Refreshing at most once a minute keeps the
  // timeout accurate while saving a database round trip on most requests
  // (each query is an HTTPS call when running on Cloudflare D1).
  if (idleMs > SESSION_REFRESH_INTERVAL_MS) {
    const newExpiresAt = new Date(now.getTime() + SESSION_IDLE_TIMEOUT_MS);
    await db
      .update(sessions)
      .set({
        lastActivityAt: now,
        expiresAt: newExpiresAt,
      })
      .where(eq(sessions.id, sessionId));
  }

  if (options?.claimDailyBonus) {
    const { user: updatedUser, bonusAwarded } = await claimDailyLoginBonusIfEligible(user.id);
    return await toPublicUserDTO(updatedUser, roleName, bonusAwarded);
  }

  return await toPublicUserDTO(user, roleName);
}

export async function destroySession(sessionId: string | undefined): Promise<void> {
  if (!sessionId || !/^[a-f0-9]{64}$/.test(sessionId)) {
    return;
  }
  await db.delete(sessions).where(eq(sessions.id, sessionId));
}
