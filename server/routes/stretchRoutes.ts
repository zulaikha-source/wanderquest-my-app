import express from 'express';
import type { NextFunction, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import {
  generatePostcardForUser,
  getPostcardsForUser,
} from '../services/postcardService.ts';
import {
  ensureStoryChapterForStamp,
  getStorybookForUser,
} from '../services/storyService.ts';
import {
  generateRealTripPlan,
  getVisitedAttractionsForUser,
} from '../services/tripPlannerService.ts';

export const stretchRouter = express.Router();

const tripPlannerRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  skipFailedRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => {
    const authReq = req as AuthenticatedRequest;
    return `trip-planner-${authReq.authUser?.id ?? 'anon'}`;
  },
  validate: { keyGeneratorIpFallback: false },
  message: {
    error:
      'You have generated 10 travel itineraries this hour. Take a short break before planning another trip!',
  },
});

function parsePositiveInt(raw: unknown): number | null {
  if (typeof raw === 'number') {
    return Number.isSafeInteger(raw) && raw > 0 && raw <= 2147483647 ? raw : null;
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!/^[1-9]\d*$/.test(trimmed)) return null;
    const parsed = Number(trimmed);
    return Number.isSafeInteger(parsed) && parsed > 0 && parsed <= 2147483647
      ? parsed
      : null;
  }
  return null;
}

// ---------------- STORY MODE ("The Lost Keris") ----------------

stretchRouter.get(
  '/story',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const storybook = await getStorybookForUser(req.authUser!.id);
      res.json(storybook);
    } catch (err) {
      next(err);
    }
  }
);

stretchRouter.post(
  '/story/unlock/:destinationId',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const destinationId = parsePositiveInt(req.params['destinationId']);
      if (!destinationId) {
        res.status(400).json({ error: 'Destination ID must be a positive integer.' });
        return;
      }
      const chapter = await ensureStoryChapterForStamp(
        req.authUser!.id,
        destinationId
      );
      if (!chapter) {
        res.status(403).json({
          error: 'Earn the passport stamp for this destination first to unlock its chapter!',
        });
        return;
      }
      res.json({ chapter });
    } catch (err) {
      next(err);
    }
  }
);

// ---------------- AI POSTCARDS ----------------

stretchRouter.get(
  '/postcards',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const gallery = await getPostcardsForUser(req.authUser!.id);
      res.json(gallery);
    } catch (err) {
      next(err);
    }
  }
);

stretchRouter.post(
  '/postcards',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const destinationId = parsePositiveInt(body['destinationId']);
      if (!destinationId) {
        res.status(400).json({ error: 'A valid destinationId is required.' });
        return;
      }
      const result = await generatePostcardForUser(
        req.authUser!.id,
        destinationId
      );
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  }
);

// ---------------- REAL-TRIP PLANNER ----------------

stretchRouter.get(
  '/trip-planner/visited',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const visitedAttractions = await getVisitedAttractionsForUser(req.authUser!.id);
      res.json({ visitedAttractions });
    } catch (err) {
      next(err);
    }
  }
);

stretchRouter.post(
  '/trip-planner',
  requireAuth,
  tripPlannerRateLimiter,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const plan = await generateRealTripPlan({
        userId: req.authUser!.id,
        days: body['days'],
        budgetRm: body['budgetRm'],
        interests: body['interests'],
      });
      res.json({ plan });
    } catch (err) {
      next(err);
    }
  }
);
