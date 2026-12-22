import express from 'express';
import type { NextFunction, Response } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import {
  equipShopItem,
  getShopCatalogForUser,
  purchaseShopItem,
  ShopActionError,
} from '../services/shopService.ts';

export const shopRouter = express.Router();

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

shopRouter.get(
  '/shop/items',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const catalog = await getShopCatalogForUser(req.authUser!.id);
      res.json(catalog);
    } catch (err) {
      next(err);
    }
  }
);

shopRouter.post(
  '/shop/buy',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const rawBody =
        req.body && typeof req.body === 'object' && !Array.isArray(req.body)
          ? (req.body as Record<string, unknown>)
          : {};
      const itemId = parsePositiveInt(rawBody['itemId']);
      if (!itemId) {
        res.status(400).json({ error: 'Valid itemId is required.' });
        return;
      }

      // Only pass userId and itemId — never read any price/discount from req.body
      const result = await purchaseShopItem({
        userId: req.authUser!.id,
        itemId,
      });
      res.json(result);
    } catch (err) {
      if (err instanceof ShopActionError) {
        res.status(err.statusCode).json({
          error: err.message,
          code: err.code,
          ...(typeof err.coinsNeeded === 'number'
            ? { coinsNeeded: err.coinsNeeded }
            : {}),
        });
        return;
      }
      next(err);
    }
  }
);

shopRouter.post(
  '/shop/equip',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const rawBody =
        req.body && typeof req.body === 'object' && !Array.isArray(req.body)
          ? (req.body as Record<string, unknown>)
          : {};
      const itemId = parsePositiveInt(rawBody['itemId']);
      if (!itemId) {
        res.status(400).json({ error: 'Valid itemId is required.' });
        return;
      }

      const equipped =
        typeof rawBody['equipped'] === 'boolean' ? rawBody['equipped'] : true;

      const result = await equipShopItem({
        userId: req.authUser!.id,
        itemId,
        equipped,
      });
      res.json(result);
    } catch (err) {
      if (err instanceof ShopActionError) {
        res.status(err.statusCode).json({
          error: err.message,
          code: err.code,
        });
        return;
      }
      next(err);
    }
  }
);
