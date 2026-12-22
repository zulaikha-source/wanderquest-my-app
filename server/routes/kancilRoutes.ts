import express from 'express';
import type { NextFunction, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import {
  askKancilChat,
  askKancilHint,
  synthesizeKancilSpeech,
} from '../services/kancilService.ts';

export const kancilRouter = express.Router();

// Limit to 20 messages/hints per authenticated user per 10 minutes
export const kancilMessageRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => {
    const authReq = req as AuthenticatedRequest;
    return `kancil-user-${authReq.authUser?.id ?? 'anon'}`;
  },
  validate: { keyGeneratorIpFallback: false },
  message: {
    error:
      'Whoa, slow down lah! Kancil needs a quick Milo break after 20 messages. Please chat again in a few minutes!',
  },
});

const kancilTtsRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => {
    const authReq = req as AuthenticatedRequest;
    return `kancil-tts-${authReq.authUser?.id ?? 'anon'}`;
  },
  validate: { keyGeneratorIpFallback: false },
  message: {
    error: 'Kancil’s voice is resting for a bit. Try listening again in a few minutes!',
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

kancilRouter.post(
  '/kancil/chat',
  requireAuth,
  kancilMessageRateLimiter,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const destinationId = parsePositiveInt(body['destinationId']);
      if (!destinationId) {
        res.status(400).json({ error: 'A valid destinationId is required.' });
        return;
      }

      const attractionId =
        body['attractionId'] !== undefined && body['attractionId'] !== null
          ? parsePositiveInt(body['attractionId'])
          : undefined;
      if (body['attractionId'] !== undefined && body['attractionId'] !== null && !attractionId) {
        res.status(400).json({ error: 'attractionId must be a positive integer.' });
        return;
      }

      const question =
        typeof body['question'] === 'string' ? body['question'] : '';

      const result = await askKancilChat({
        destinationId,
        attractionId: attractionId ?? undefined,
        question,
        travellerName: req.authUser!.displayName,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

kancilRouter.post(
  '/kancil/hint',
  requireAuth,
  kancilMessageRateLimiter,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const challengeId = parsePositiveInt(body['challengeId']);
      if (!challengeId) {
        res.status(400).json({ error: 'A valid challengeId is required.' });
        return;
      }

      const result = await askKancilHint({
        userId: req.authUser!.id,
        challengeId,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

kancilRouter.post(
  '/kancil/tts',
  requireAuth,
  kancilTtsRateLimiter,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const text = typeof body['text'] === 'string' ? body['text'] : '';

      const result = await synthesizeKancilSpeech(text);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);
