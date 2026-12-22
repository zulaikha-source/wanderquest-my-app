import express from 'express';
import type { NextFunction, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import { generateBonusRound } from '../services/bonusRoundService.ts';
import {
  getLeaderboard,
  getPassportForUser,
  submitChallengeAnswer,
  updateDisplayName,
} from '../services/gameService.ts';
import {
  findAttractionHotspot,
  recordHotspotDecoy,
  requestHotspotHint,
  startHotspotHunt,
} from '../services/hotspotService.ts';
import {
  getMakanMatchOverview,
  startMakanMatchRun,
  submitMakanMatchRun,
} from '../services/makanMatchService.ts';
import { ensureStoryChapterForStamp } from '../services/storyService.ts';

export const gameRouter = express.Router();

const bonusRoundRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  skipFailedRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => {
    const authReq = req as AuthenticatedRequest;
    return `bonus-user-${authReq.authUser?.id ?? 'anon'}`;
  },
  validate: { keyGeneratorIpFallback: false },
  message: {
    error:
      'Whoa lah! You have unlocked 5 Bonus Rounds this hour. Rest your explorer boots and come back in a little while!',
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

gameRouter.post(
  '/attractions/:id/bonus-round',
  requireAuth,
  bonusRoundRateLimiter,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const attractionId = parsePositiveInt(req.params['id']);
      if (!attractionId) {
        res.status(400).json({ error: 'Attraction ID must be a positive integer.' });
        return;
      }

      const result = await generateBonusRound({
        userId: req.authUser!.id,
        attractionId,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

gameRouter.post(
  '/challenges/:id/answer',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const challengeId = parsePositiveInt(req.params['id']);
      if (!challengeId) {
        res.status(400).json({ error: 'Challenge ID must be a positive integer.' });
        return;
      }

      const body = (req.body || {}) as Record<string, unknown>;
      const optionId = parsePositiveInt(body['optionId']);
      if (!optionId) {
        res.status(400).json({ error: 'A valid optionId is required.' });
        return;
      }

      const result = await submitChallengeAnswer({
        userId: req.authUser!.id,
        challengeId,
        optionId,
      });

      if (result.newlyStamped) {
        void ensureStoryChapterForStamp(
          req.authUser!.id,
          result.destination.id
        ).catch((err) => {
          console.warn('Background story chapter generation skipped:', err);
        });
      }

      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

gameRouter.get(
  '/passport',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const passport = await getPassportForUser(req.authUser!.id);
      res.json(passport);
    } catch (err) {
      next(err);
    }
  }
);

gameRouter.patch(
  '/passport/profile',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const displayName =
        typeof body['displayName'] === 'string' ? body['displayName'] : '';

      const user = await updateDisplayName(req.authUser!.id, displayName);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  }
);

gameRouter.get(
  '/leaderboard',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const leaderboard = await getLeaderboard(req.authUser!.id);
      res.json(leaderboard);
    } catch (err) {
      next(err);
    }
  }
);

gameRouter.post(
  '/attractions/:id/hunt/start',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const attractionId = parsePositiveInt(req.params['id']);
      if (!attractionId) {
        res.status(400).json({ error: 'Attraction ID must be a positive integer.' });
        return;
      }

      const body = (req.body || {}) as Record<string, unknown>;
      const replay = body['replay'] === true;

      const result = await startHotspotHunt({
        userId: req.authUser!.id,
        attractionId,
        replay,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

gameRouter.post(
  '/attractions/:id/hunt/replay',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const attractionId = parsePositiveInt(req.params['id']);
      if (!attractionId) {
        res.status(400).json({ error: 'Attraction ID must be a positive integer.' });
        return;
      }

      const result = await startHotspotHunt({
        userId: req.authUser!.id,
        attractionId,
        replay: true,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

gameRouter.post(
  '/attractions/:id/hunt/decoy',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const attractionId = parsePositiveInt(req.params['id']);
      if (!attractionId) {
        res.status(400).json({ error: 'Attraction ID must be a positive integer.' });
        return;
      }

      const result = await recordHotspotDecoy({
        userId: req.authUser!.id,
        attractionId,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

gameRouter.post(
  '/attractions/:id/hunt/hint',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const attractionId = parsePositiveInt(req.params['id']);
      if (!attractionId) {
        res.status(400).json({ error: 'Attraction ID must be a positive integer.' });
        return;
      }

      const body = (req.body || {}) as Record<string, unknown>;
      const replay = body['replay'] === true;

      const result = await requestHotspotHint({
        userId: req.authUser!.id,
        attractionId,
        replay,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

gameRouter.post(
  '/hotspots/:id/find',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const hotspotId = parsePositiveInt(req.params['id']);
      if (!hotspotId) {
        res.status(400).json({ error: 'Hotspot ID must be a positive integer.' });
        return;
      }

      const body = (req.body || {}) as Record<string, unknown>;
      const replay = body['replay'] === true;

      const result = await findAttractionHotspot({
        userId: req.authUser!.id,
        hotspotId,
        replay,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

gameRouter.get(
  '/makan-match',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const overview = await getMakanMatchOverview(req.authUser!.id);
      res.json(overview);
    } catch (err) {
      next(err);
    }
  }
);

gameRouter.post(
  '/makan-match/start',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const round = await startMakanMatchRun(req.authUser!.id);
      res.json(round);
    } catch (err) {
      next(err);
    }
  }
);

gameRouter.post(
  '/makan-match/submit',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const runId = parsePositiveInt(body['runId']);
      if (!runId) {
        res.status(400).json({ error: 'A valid runId is required.' });
        return;
      }

      const rawMatches = body['matches'];
      if (!rawMatches || typeof rawMatches !== 'object' || Array.isArray(rawMatches)) {
        res.status(400).json({ error: 'Matches must be an object mapping dishes to states.' });
        return;
      }

      const result = await submitMakanMatchRun({
        userId: req.authUser!.id,
        runId,
        matches: rawMatches as Record<string, unknown>,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);
