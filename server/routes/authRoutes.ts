import express from 'express';
import type { NextFunction, Response } from 'express';
import {
  getClearSessionCookieOptions,
  getSessionCookieOptions,
  loginRateLimiter,
  readSessionCookie,
  requireAuth,
  type AuthenticatedRequest,
} from '../middleware/auth.ts';
import {
  destroySession,
  loginAccount,
  registerAccount,
  resolveAndRefreshSession,
  SESSION_COOKIE_NAME,
} from '../services/authService.ts';

export const authRouter = express.Router();

authRouter.get(
  '/session',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const sid = readSessionCookie(req);
      const user = sid
        ? await resolveAndRefreshSession(sid, { claimDailyBonus: true })
        : null;
      if (sid && !user) {
        res.clearCookie(SESSION_COOKIE_NAME, getClearSessionCookieOptions(req));
      }
      res.json({
        authenticated: Boolean(user),
        user,
      });
    } catch (err) {
      next(err);
    }
  }
);

authRouter.get(
  '/me',
  requireAuth,
  (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: req.authUser });
  }
);

authRouter.post(
  '/register',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const username = typeof body['username'] === 'string' ? body['username'] : '';
      const email = typeof body['email'] === 'string' ? body['email'] : '';
      const password = typeof body['password'] === 'string' ? body['password'] : '';
      const displayName =
        typeof body['displayName'] === 'string' ? body['displayName'] : undefined;

      const previousSessionId = readSessionCookie(req);
      const result = await registerAccount({
        username,
        email,
        password,
        displayName,
        previousSessionId,
      });

      res.cookie(SESSION_COOKIE_NAME, result.sessionId, getSessionCookieOptions(req));
      res.status(201).json({ user: result.user });
    } catch (err) {
      next(err);
    }
  }
);

authRouter.post(
  '/login',
  loginRateLimiter,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const identifier =
        typeof body['identifier'] === 'string'
          ? body['identifier']
          : typeof body['username'] === 'string'
            ? body['username']
            : typeof body['email'] === 'string'
              ? body['email']
              : '';
      const password = typeof body['password'] === 'string' ? body['password'] : '';

      const previousSessionId = readSessionCookie(req);
      const result = await loginAccount({
        identifier,
        password,
        previousSessionId,
      });

      res.cookie(SESSION_COOKIE_NAME, result.sessionId, getSessionCookieOptions(req));
      res.json({ user: result.user });
    } catch (err) {
      next(err);
    }
  }
);

authRouter.post(
  '/logout',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const sid = readSessionCookie(req);
      await destroySession(sid);
      res.clearCookie(SESSION_COOKIE_NAME, getClearSessionCookieOptions(req));
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);
