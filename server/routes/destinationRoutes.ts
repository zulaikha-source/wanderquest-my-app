import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import {
  getDestinationDetailForUser,
  listDestinationsWithProgress,
  listPublicDestinations,
} from '../services/destinationService.ts';
import { getPlacePhotos } from '../services/placePhotoService.ts';

export const destinationRouter = express.Router();

// Real, free-licensed photos (Wikimedia Commons) with photographer + licence credits.
// Public and read-only; the server fetches and caches them so browsers never call Wikipedia.
destinationRouter.get('/place-photos', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const photos = await getPlacePhotos();
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.json(photos);
  } catch (err) {
    next(err);
  }
});

destinationRouter.get(
  '/public/destinations',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const q = typeof req.query['q'] === 'string' ? req.query['q'] : undefined;
      const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;

      const rows = await listPublicDestinations({ q, state });
      res.json({
        destinations: rows.map((d) => ({
          id: String(d.id),
          name: d.name,
          state: d.state,
          shortDescription: d.shortDescription,
          attractionCount: d.attractions.length,
          attractions: d.attractions.map((a) => ({
            id: a.id,
            name: a.name,
            description: a.description,
          })),
        })),
      });
    } catch (err) {
      next(err);
    }
  }
);

destinationRouter.get(
  '/destinations',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const destinations = await listDestinationsWithProgress(req.authUser!.id);
      res.json({ destinations });
    } catch (err) {
      next(err);
    }
  }
);

destinationRouter.get(
  '/destinations/:id',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const rawId = typeof req.params['id'] === 'string' ? req.params['id'].trim() : '';
      if (!/^[1-9]\d*$/.test(rawId)) {
        res.status(400).json({ error: 'Destination ID must be a positive integer.' });
        return;
      }

      const destinationId = Number(rawId);
      if (!Number.isSafeInteger(destinationId) || destinationId <= 0 || destinationId > 2147483647) {
        res.status(400).json({ error: 'Destination ID must be a valid positive integer.' });
        return;
      }

      const destination = await getDestinationDetailForUser(destinationId, req.authUser!.id);
      if (!destination) {
        res.status(404).json({ error: 'Destination not found.' });
        return;
      }

      res.json({ destination });
    } catch (err) {
      next(err);
    }
  }
);
