import express from 'express';
import type { NextFunction, Response } from 'express';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../middleware/auth.ts';
import { draftChallengesWithAi } from '../services/adminAiService.ts';
import {
  createAdminAttraction,
  createAdminBadge,
  createAdminChallenge,
  createAdminDestination,
  createAdminHotspot,
  createAdminUser,
  deleteAdminAttraction,
  deleteAdminBadge,
  deleteAdminChallenge,
  deleteAdminDestination,
  deleteAdminHotspot,
  deleteAdminUser,
  getAdminDashboardMetrics,
  listAdminAttractions,
  listAdminBadges,
  listAdminChallenges,
  listAdminDestinations,
  listAdminHotspots,
  listAdminUsers,
  updateAdminAttraction,
  updateAdminBadge,
  updateAdminChallenge,
  updateAdminDestination,
  updateAdminHotspot,
  updateAdminUser,
} from '../services/adminService.ts';
import { getAdminOverviewStats } from '../services/destinationService.ts';
import {
  createAdminShopItem,
  deleteAdminShopItem,
  listAdminShopItems,
  updateAdminShopItem,
} from '../services/shopService.ts';
import { invalidatePlacePhotos } from '../services/placePhotoService.ts';

export const adminRouter = express.Router();

// Enforce authentication + admin role on EVERY admin endpoint
adminRouter.use(requireAuth, requireRole('admin'));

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

function bodyObj(req: AuthenticatedRequest): Record<string, unknown> {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return {};
  }
  return req.body as Record<string, unknown>;
}

// Keep existing overview endpoint + add rich dashboard metrics endpoint
adminRouter.get(
  '/overview',
  async (_req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const overview = await getAdminOverviewStats();
      res.json(overview);
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.get(
  '/dashboard',
  async (_req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const dashboard = await getAdminDashboardMetrics();
      res.json(dashboard);
    } catch (err) {
      next(err);
    }
  }
);

// ---------------- DESTINATIONS ----------------

adminRouter.get(
  '/destinations',
  async (_req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const destinations = await listAdminDestinations();
      res.json({ destinations });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.post(
  '/destinations',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const destination = await createAdminDestination(bodyObj(req));
      invalidatePlacePhotos();
      res.status(201).json({ destination });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.put(
  '/destinations/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'Destination ID must be a positive integer.' });
        return;
      }
      const destination = await updateAdminDestination(id, bodyObj(req));
      invalidatePlacePhotos();
      res.json({ destination });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.delete(
  '/destinations/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'Destination ID must be a positive integer.' });
        return;
      }
      await deleteAdminDestination(id);
      invalidatePlacePhotos();
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

// ---------------- ATTRACTIONS & AI DRAFTING ----------------

adminRouter.get(
  '/attractions',
  async (_req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const attractions = await listAdminAttractions();
      res.json({ attractions });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.post(
  '/attractions',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const attraction = await createAdminAttraction(bodyObj(req));
      invalidatePlacePhotos();
      res.status(201).json({ attraction });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.put(
  '/attractions/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'Attraction ID must be a positive integer.' });
        return;
      }
      const attraction = await updateAdminAttraction(id, bodyObj(req));
      invalidatePlacePhotos();
      res.json({ attraction });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.delete(
  '/attractions/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'Attraction ID must be a positive integer.' });
        return;
      }
      await deleteAdminAttraction(id);
      invalidatePlacePhotos();
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.post(
  '/attractions/:id/draft-challenges',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'Attraction ID must be a positive integer.' });
        return;
      }
      const result = await draftChallengesWithAi(id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

// ---------------- CHALLENGES ----------------

adminRouter.get(
  '/challenges',
  async (_req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const challenges = await listAdminChallenges();
      res.json({ challenges });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.post(
  '/challenges',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const challenge = await createAdminChallenge(bodyObj(req));
      res.status(201).json({ challenge });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.put(
  '/challenges/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'Challenge ID must be a positive integer.' });
        return;
      }
      const challenge = await updateAdminChallenge(id, bodyObj(req));
      res.json({ challenge });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.delete(
  '/challenges/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'Challenge ID must be a positive integer.' });
        return;
      }
      await deleteAdminChallenge(id);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

// ---------------- HOTSPOTS ----------------

adminRouter.get(
  '/hotspots',
  async (_req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const hotspots = await listAdminHotspots();
      res.json({ hotspots });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.post(
  '/hotspots',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const hotspot = await createAdminHotspot(bodyObj(req));
      res.status(201).json({ hotspot });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.put(
  '/hotspots/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'Hotspot ID must be a positive integer.' });
        return;
      }
      const hotspot = await updateAdminHotspot(id, bodyObj(req));
      res.json({ hotspot });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.delete(
  '/hotspots/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'Hotspot ID must be a positive integer.' });
        return;
      }
      await deleteAdminHotspot(id);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

// ---------------- BADGES ----------------

adminRouter.get(
  '/badges',
  async (_req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const badges = await listAdminBadges();
      res.json({ badges });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.post(
  '/badges',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const badge = await createAdminBadge(bodyObj(req));
      res.status(201).json({ badge });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.put(
  '/badges/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'Badge ID must be a positive integer.' });
        return;
      }
      const badge = await updateAdminBadge(id, bodyObj(req));
      res.json({ badge });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.delete(
  '/badges/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'Badge ID must be a positive integer.' });
        return;
      }
      await deleteAdminBadge(id);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

// ---------------- USERS ----------------

adminRouter.get(
  '/users',
  async (_req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const users = await listAdminUsers();
      res.json({ users });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.post(
  '/users',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const user = await createAdminUser(bodyObj(req));
      res.status(201).json({ user });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.patch(
  '/users/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'User ID must be a positive integer.' });
        return;
      }
      const user = await updateAdminUser(req.authUser!.id, id, bodyObj(req));
      res.json({ user });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.put(
  '/users/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'User ID must be a positive integer.' });
        return;
      }
      const user = await updateAdminUser(req.authUser!.id, id, bodyObj(req));
      res.json({ user });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.delete(
  '/users/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'User ID must be a positive integer.' });
        return;
      }
      await deleteAdminUser(req.authUser!.id, id);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

// ---------------- SHOP ITEMS ----------------

adminRouter.get(
  '/shop-items',
  async (_req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const items = await listAdminShopItems();
      res.json({ items });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.post(
  '/shop-items',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const item = await createAdminShopItem(bodyObj(req));
      res.status(201).json({ item });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.put(
  '/shop-items/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'Shop item ID must be a positive integer.' });
        return;
      }
      const item = await updateAdminShopItem(id, bodyObj(req));
      res.json({ item });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.delete(
  '/shop-items/:id',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveInt(req.params['id']);
      if (!id) {
        res.status(400).json({ error: 'Shop item ID must be a positive integer.' });
        return;
      }
      await deleteAdminShopItem(id);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);
