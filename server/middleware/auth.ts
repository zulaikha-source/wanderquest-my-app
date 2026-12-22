import type { CookieOptions, NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import {
  resolveAndRefreshSession,
  SESSION_COOKIE_NAME,
  SESSION_IDLE_TIMEOUT_MS,
  type PublicUserDTO,
} from '../services/authService.ts';

export interface AuthenticatedRequest extends Request {
  authUser?: PublicUserDTO;
  sessionId?: string;
}

function shouldUseSecureCookie(req: Request): boolean {
  if (process.env['NODE_ENV'] === 'production') {
    return true;
  }
  const forwardedProto = req.get('x-forwarded-proto');
  if (forwardedProto && forwardedProto.split(',')[0].trim().toLowerCase() === 'https') {
    return true;
  }
  return Boolean(req.secure);
}

export function getSessionCookieOptions(req: Request): CookieOptions {
  const isSecure = shouldUseSecureCookie(req);
  if (isSecure) {
    return {
      httpOnly: true,
      sameSite: 'none',
      secure: true,
      partitioned: true,
      path: '/',
      maxAge: SESSION_IDLE_TIMEOUT_MS,
    };
  }
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
    maxAge: SESSION_IDLE_TIMEOUT_MS,
  };
}

export function getClearSessionCookieOptions(req: Request): CookieOptions {
  const isSecure = shouldUseSecureCookie(req);
  if (isSecure) {
    return {
      httpOnly: true,
      sameSite: 'none',
      secure: true,
      partitioned: true,
      path: '/',
    };
  }
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
  };
}

export function verifySameOriginCsrf(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }

  const originHeader = req.get('origin');
  if (!originHeader) {
    // Non-browser API clients (e.g. curl/Supertest) or same-origin requests without Origin header
    next();
    return;
  }

  try {
    const parsedOrigin = new URL(originHeader);
    const forwardedHost = (req.get('x-forwarded-host') || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const directHost = (req.get('host') || '')
      .split(',')[0]
      .trim()
      .toLowerCase();

    const allowedHosts = new Set<string>();
    if (forwardedHost) allowedHosts.add(forwardedHost);
    if (directHost) allowedHosts.add(directHost);

    const appUrl = process.env['APP_URL']?.trim();
    if (appUrl && appUrl !== 'MY_APP_URL') {
      try {
        allowedHosts.add(new URL(appUrl).host.toLowerCase());
      } catch {
        // Ignore malformed APP_URL
      }
    }

    if (allowedHosts.size > 0 && allowedHosts.has(parsedOrigin.host.toLowerCase())) {
      next();
      return;
    }
  } catch {
    // Fall through to 403
  }

  res.status(403).json({ error: 'Forbidden: cross-origin request rejected.' });
}

export function readSessionCookie(req: Request): string | undefined {
  const cookies = req.cookies as Record<string, unknown> | undefined;
  const raw = cookies?.[SESSION_COOKIE_NAME];
  return typeof raw === 'string' ? raw : undefined;
}

export async function attachOptionalSession(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const sid = readSessionCookie(req);
    if (!sid) {
      next();
      return;
    }

    const user = await resolveAndRefreshSession(sid);
    if (!user) {
      res.clearCookie(SESSION_COOKIE_NAME, getClearSessionCookieOptions(req));
      next();
      return;
    }

    req.authUser = user;
    req.sessionId = sid;
    res.cookie(SESSION_COOKIE_NAME, sid, getSessionCookieOptions(req));
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const sid = readSessionCookie(req);
    if (!sid) {
      res.status(401).json({ error: 'Authentication required. Please log in.' });
      return;
    }

    const user = await resolveAndRefreshSession(sid);
    if (!user) {
      res.clearCookie(SESSION_COOKIE_NAME, getClearSessionCookieOptions(req));
      res.status(401).json({ error: 'Your session expired. Please log in again.' });
      return;
    }

    req.authUser = user;
    req.sessionId = sid;
    res.cookie(SESSION_COOKIE_NAME, sid, getSessionCookieOptions(req));
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(...allowedRoles: Array<'user' | 'admin'>) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required. Please log in.' });
      return;
    }
    if (!allowedRoles.includes(req.authUser.role)) {
      res.status(403).json({ error: 'Forbidden: insufficient permissions.' });
      return;
    }
    next();
  };
}

// 5 failed login attempts per 15 minutes per IP
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many failed login attempts. Please wait 15 minutes before trying again.',
  },
});
