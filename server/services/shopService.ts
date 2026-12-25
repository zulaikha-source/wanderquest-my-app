import { and, asc, eq, gte, inArray, sql } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import { shopItems, userItems, users } from '../../src/db/schema.ts';
import { DEFAULT_FREE_COVER_NAME, ensureDatabaseSeeded } from '../db/seed.ts';
import { AuthValidationError } from './authService.ts';
import { getMalaysiaDateKey } from './progressionHelpers.ts';
import { runAtomic } from '../db/atomic.ts';

export type ShopCategory = 'hat' | 'outfit' | 'sticker' | 'cover';

export const SHOP_CATEGORIES: readonly ShopCategory[] = [
  'hat',
  'outfit',
  'sticker',
  'cover',
];

export interface EquippedCosmeticsDTO {
  hat: string | null;
  outfit: string | null;
  cover: string | null;
  stickers: string[];
}

export interface ShopItemDTO {
  id: number;
  name: string;
  category: ShopCategory;
  price: number;
  effectivePrice: number;
  isDeal: boolean;
  dealDiscountPercent: number;
  icon: string;
  description: string;
  isActive: boolean;
  owned: boolean;
  equipped: boolean;
}

export interface ShopCatalogDTO {
  coins: number;
  dealDateKey: string;
  dealItemId: number | null;
  items: ShopItemDTO[];
  equipped: EquippedCosmeticsDTO;
}

export interface AdminShopItemDTO {
  id: number;
  name: string;
  category: ShopCategory;
  price: number;
  icon: string;
  description: string;
  isActive: boolean;
  ownedCount: number;
}

export class ShopActionError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly coinsNeeded?: number;

  constructor(
    message: string,
    statusCode = 400,
    code = 'SHOP_ERROR',
    coinsNeeded?: number
  ) {
    super(message);
    this.name = 'ShopActionError';
    this.statusCode = statusCode;
    this.code = code;
    this.coinsNeeded = coinsNeeded;
  }
}

export function computeDealPrice(price: number): number {
  if (price <= 0) return 0;
  return Math.max(1, Math.round(price * 0.8));
}

function pickDailyDealItemId(
  items: Array<{ id: number; price: number; isActive: boolean }>,
  dateKey: string
): number | null {
  const candidates = items
    .filter((i) => i.isActive && i.price > 0)
    .sort((a, b) => a.id - b.id);
  if (candidates.length === 0) return null;

  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return candidates[hash % candidates.length].id;
}

function isShopCategory(raw: string): raw is ShopCategory {
  return (SHOP_CATEGORIES as readonly string[]).includes(raw);
}

function validateShopItemInput(input: Record<string, unknown>): {
  name: string;
  category: ShopCategory;
  price: number;
  icon: string;
  description: string;
  isActive: boolean;
} {
  const name = typeof input['name'] === 'string' ? input['name'].trim() : '';
  if (name.length < 2 || name.length > 60) {
    throw new AuthValidationError('Item name must be between 2 and 60 characters.', 400);
  }

  const rawCategory =
    typeof input['category'] === 'string' ? input['category'].trim().toLowerCase() : '';
  if (!isShopCategory(rawCategory)) {
    throw new AuthValidationError(
      'Category must be one of: hat, outfit, sticker, cover.',
      400
    );
  }

  const rawPrice = input['price'];
  const price =
    typeof rawPrice === 'number'
      ? Math.trunc(rawPrice)
      : typeof rawPrice === 'string'
        ? Number.parseInt(rawPrice, 10)
        : NaN;
  if (!Number.isInteger(price) || price < 0 || price > 10000) {
    throw new AuthValidationError(
      'Price must be a whole number of coins between 0 and 10,000.',
      400
    );
  }

  const icon = typeof input['icon'] === 'string' ? input['icon'].trim().toLowerCase() : '';
  if (!/^[a-z0-9-]{2,48}$/.test(icon)) {
    throw new AuthValidationError(
      'Icon key must be 2–48 lowercase letters, numbers, or hyphens.',
      400
    );
  }

  const description =
    typeof input['description'] === 'string' ? input['description'].trim() : '';
  if (description.length < 5 || description.length > 240) {
    throw new AuthValidationError(
      'Description must be between 5 and 240 characters.',
      400
    );
  }

  const isActive =
    typeof input['isActive'] === 'boolean'
      ? input['isActive']
      : typeof input['is_active'] === 'boolean'
        ? input['is_active']
        : true;

  return {
    name,
    category: rawCategory,
    price,
    icon,
    description,
    isActive,
  };
}

export async function ensureFreeDefaultCoverForUser(
  userId: number,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  executor: any = db
): Promise<void> {
  const [classicCover] = await executor
    .select({ id: shopItems.id })
    .from(shopItems)
    .where(eq(shopItems.name, DEFAULT_FREE_COVER_NAME))
    .limit(1);

  if (!classicCover) return;

  const ownedRows: Array<{ itemId: number; category: string; equipped: boolean }> =
    await executor
      .select({
        itemId: userItems.itemId,
        category: shopItems.category,
        equipped: userItems.equipped,
      })
      .from(userItems)
      .innerJoin(shopItems, eq(userItems.itemId, shopItems.id))
      .where(eq(userItems.userId, userId));

  const alreadyOwnsClassic = ownedRows.some((r) => r.itemId === classicCover.id);
  if (alreadyOwnsClassic) return;

  const hasEquippedCover = ownedRows.some(
    (r) => r.category === 'cover' && r.equipped
  );

  await executor
    .insert(userItems)
    .values({
      userId,
      itemId: classicCover.id,
      equipped: !hasEquippedCover,
    })
    .onConflictDoNothing();
}

export async function getEquippedCosmeticsForUser(
  userId: number
): Promise<EquippedCosmeticsDTO> {
  const map = await getEquippedCosmeticsForUsers([userId]);
  return (
    map.get(userId) ?? {
      hat: null,
      outfit: null,
      cover: null,
      stickers: [],
    }
  );
}

export async function getEquippedCosmeticsForUsers(
  userIds: number[]
): Promise<Map<number, EquippedCosmeticsDTO>> {
  const result = new Map<number, EquippedCosmeticsDTO>();
  if (userIds.length === 0) return result;

  for (const id of userIds) {
    result.set(id, { hat: null, outfit: null, cover: null, stickers: [] });
  }

  const rows = await db
    .select({
      userId: userItems.userId,
      category: shopItems.category,
      icon: shopItems.icon,
    })
    .from(userItems)
    .innerJoin(shopItems, eq(userItems.itemId, shopItems.id))
    .where(and(inArray(userItems.userId, userIds), eq(userItems.equipped, true)))
    .orderBy(asc(shopItems.id));

  for (const row of rows) {
    const entry = result.get(row.userId);
    if (!entry) continue;
    if (row.category === 'hat') entry.hat = row.icon;
    else if (row.category === 'outfit') entry.outfit = row.icon;
    else if (row.category === 'cover') entry.cover = row.icon;
    else if (row.category === 'sticker') entry.stickers.push(row.icon);
  }

  return result;
}

export async function getShopCatalogForUser(userId: number): Promise<ShopCatalogDTO> {
  await ensureDatabaseSeeded();
  await ensureFreeDefaultCoverForUser(userId);

  const [userRow] = await db
    .select({ coins: users.coins })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!userRow) {
    throw new AuthValidationError('User account not found.', 404);
  }

  const allItems = await db
    .select()
    .from(shopItems)
    .where(eq(shopItems.isActive, true))
    .orderBy(asc(shopItems.category), asc(shopItems.price), asc(shopItems.id));

  const ownedRows = await db
    .select({
      itemId: userItems.itemId,
      equipped: userItems.equipped,
      category: shopItems.category,
      icon: shopItems.icon,
    })
    .from(userItems)
    .innerJoin(shopItems, eq(userItems.itemId, shopItems.id))
    .where(eq(userItems.userId, userId));

  const ownedMap = new Map(ownedRows.map((r) => [r.itemId, r.equipped]));
  const dateKey = getMalaysiaDateKey();
  const dealItemId = pickDailyDealItemId(allItems, dateKey);

  const equipped: EquippedCosmeticsDTO = {
    hat: null,
    outfit: null,
    cover: null,
    stickers: [],
  };
  for (const r of ownedRows) {
    if (!r.equipped) continue;
    if (r.category === 'hat') equipped.hat = r.icon;
    else if (r.category === 'outfit') equipped.outfit = r.icon;
    else if (r.category === 'cover') equipped.cover = r.icon;
    else if (r.category === 'sticker') equipped.stickers.push(r.icon);
  }

  const items: ShopItemDTO[] = allItems.map((item) => {
    const isDeal = item.id === dealItemId && item.price > 0;
    const effectivePrice = isDeal ? computeDealPrice(item.price) : item.price;
    const owned = ownedMap.has(item.id);
    const isEquipped = ownedMap.get(item.id) ?? false;
    return {
      id: item.id,
      name: item.name,
      category: isShopCategory(item.category) ? item.category : 'sticker',
      price: item.price,
      effectivePrice,
      isDeal,
      dealDiscountPercent: isDeal ? 20 : 0,
      icon: item.icon,
      description: item.description,
      isActive: item.isActive,
      owned,
      equipped: isEquipped,
    };
  });

  return {
    coins: userRow.coins,
    dealDateKey: dateKey,
    dealItemId,
    items,
    equipped,
  };
}

export async function purchaseShopItem(input: {
  userId: number;
  itemId: number;
}): Promise<{
  item: { id: number; name: string; category: ShopCategory; icon: string };
  pricePaid: number;
  wasDeal: boolean;
  coins: number;
  equipped: EquippedCosmeticsDTO;
}> {
  await ensureDatabaseSeeded();

  return runAtomic(async (tx) => {
    // Lock user row to prevent concurrent double-spends or duplicate purchases
    const [lockedUser] = await tx
      .select({ id: users.id, coins: users.coins })
      .from(users)
      .where(eq(users.id, input.userId));

    if (!lockedUser) {
      throw new AuthValidationError('User account not found.', 404);
    }

    // Fetch authoritative item details from database (never trust client price)
    const [item] = await tx
      .select()
      .from(shopItems)
      .where(and(eq(shopItems.id, input.itemId), eq(shopItems.isActive, true)))
      .limit(1);

    if (!item) {
      throw new ShopActionError('That shop item is not available.', 404, 'ITEM_NOT_FOUND');
    }

    // Check duplicate ownership
    const [existingOwned] = await tx
      .select({ itemId: userItems.itemId })
      .from(userItems)
      .where(
        and(eq(userItems.userId, input.userId), eq(userItems.itemId, item.id))
      )
      .limit(1);

    if (existingOwned) {
      throw new ShopActionError('You already own this item!', 409, 'ALREADY_OWNED');
    }

    // Recompute today's deal strictly on the server
    const activeItems = await tx
      .select({
        id: shopItems.id,
        price: shopItems.price,
        isActive: shopItems.isActive,
      })
      .from(shopItems)
      .where(eq(shopItems.isActive, true));
    const dateKey = getMalaysiaDateKey();
    const dealItemId = pickDailyDealItemId(activeItems, dateKey);
    const wasDeal = item.id === dealItemId && item.price > 0;
    const authoritativePrice = wasDeal ? computeDealPrice(item.price) : item.price;

    const insufficient = (currentCoins: number) => {
      const coinsNeeded = Math.max(1, authoritativePrice - currentCoins);
      const noun = coinsNeeded === 1 ? 'coin' : 'coins';
      return new ShopActionError(
        `You need ${coinsNeeded} more ${noun}. Finish a destination to earn more!`,
        400,
        'INSUFFICIENT_COINS',
        coinsNeeded
      );
    };

    if (lockedUser.coins < authoritativePrice) {
      throw insufficient(lockedUser.coins);
    }

    // 1) Claim the item. The (user_id, item_id) PRIMARY KEY means a double-click
    //    or a replayed request can only ever create ONE ownership row.
    const claimed = await tx
      .insert(userItems)
      .values({ userId: input.userId, itemId: item.id, equipped: false })
      .onConflictDoNothing()
      .returning({ itemId: userItems.itemId });
    if (claimed.length === 0) {
      throw new ShopActionError('You already own this item!', 409, 'ALREADY_OWNED');
    }

    // 2) Pay in a single conditional statement: coins can never go negative and
    //    two purchases racing each other cannot both spend the same coins.
    const [paid] = await tx
      .update(users)
      .set({ coins: sql`${users.coins} - ${authoritativePrice}` })
      .where(and(eq(users.id, input.userId), gte(users.coins, authoritativePrice)))
      .returning({ coins: users.coins });

    if (!paid) {
      // Not enough coins after all: undo the claim so the item stays buyable.
      await tx
        .delete(userItems)
        .where(and(eq(userItems.userId, input.userId), eq(userItems.itemId, item.id)));
      const [fresh] = await tx
        .select({ coins: users.coins })
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);
      throw insufficient(fresh?.coins ?? 0);
    }

    const newCoins = paid.coins;

    const equippedRows = await tx
      .select({ category: shopItems.category, icon: shopItems.icon })
      .from(userItems)
      .innerJoin(shopItems, eq(userItems.itemId, shopItems.id))
      .where(and(eq(userItems.userId, input.userId), eq(userItems.equipped, true)));

    const equipped: EquippedCosmeticsDTO = {
      hat: null,
      outfit: null,
      cover: null,
      stickers: [],
    };
    for (const r of equippedRows) {
      if (r.category === 'hat') equipped.hat = r.icon;
      else if (r.category === 'outfit') equipped.outfit = r.icon;
      else if (r.category === 'cover') equipped.cover = r.icon;
      else if (r.category === 'sticker') equipped.stickers.push(r.icon);
    }

    return {
      item: {
        id: item.id,
        name: item.name,
        category: isShopCategory(item.category) ? item.category : 'sticker',
        icon: item.icon,
      },
      pricePaid: authoritativePrice,
      wasDeal,
      coins: newCoins,
      equipped,
    };
  });
}

export async function equipShopItem(input: {
  userId: number;
  itemId: number;
  equipped: boolean;
}): Promise<{
  itemId: number;
  equippedState: boolean;
  equipped: EquippedCosmeticsDTO;
}> {
  await ensureDatabaseSeeded();

  return runAtomic(async (tx) => {
    const [owned] = await tx
      .select({
        itemId: userItems.itemId,
        category: shopItems.category,
      })
      .from(userItems)
      .innerJoin(shopItems, eq(userItems.itemId, shopItems.id))
      .where(
        and(eq(userItems.userId, input.userId), eq(userItems.itemId, input.itemId))
      )
      .limit(1);

    if (!owned) {
      throw new ShopActionError(
        'You must own this item before equipping it.',
        403,
        'ITEM_NOT_OWNED'
      );
    }

    if (
      input.equipped &&
      (owned.category === 'hat' ||
        owned.category === 'outfit' ||
        owned.category === 'cover')
    ) {
      // Unequip any other item in the same single-slot category
      const sameCategoryRows = await tx
        .select({ id: shopItems.id })
        .from(shopItems)
        .where(eq(shopItems.category, owned.category));
      const sameCategoryIds = sameCategoryRows.map((r) => r.id);
      if (sameCategoryIds.length > 0) {
        await tx
          .update(userItems)
          .set({ equipped: false })
          .where(
            and(
              eq(userItems.userId, input.userId),
              inArray(userItems.itemId, sameCategoryIds)
            )
          );
      }
    }

    await tx
      .update(userItems)
      .set({ equipped: input.equipped })
      .where(
        and(eq(userItems.userId, input.userId), eq(userItems.itemId, input.itemId))
      );

    const equippedRows = await tx
      .select({ category: shopItems.category, icon: shopItems.icon })
      .from(userItems)
      .innerJoin(shopItems, eq(userItems.itemId, shopItems.id))
      .where(and(eq(userItems.userId, input.userId), eq(userItems.equipped, true)))
      .orderBy(asc(shopItems.id));

    const equipped: EquippedCosmeticsDTO = {
      hat: null,
      outfit: null,
      cover: null,
      stickers: [],
    };
    for (const r of equippedRows) {
      if (r.category === 'hat') equipped.hat = r.icon;
      else if (r.category === 'outfit') equipped.outfit = r.icon;
      else if (r.category === 'cover') equipped.cover = r.icon;
      else if (r.category === 'sticker') equipped.stickers.push(r.icon);
    }

    return {
      itemId: input.itemId,
      equippedState: input.equipped,
      equipped,
    };
  });
}

// ---------------- ADMIN CRUD ----------------

export async function listAdminShopItems(): Promise<AdminShopItemDTO[]> {
  await ensureDatabaseSeeded();
  const rows = await db
    .select({
      id: shopItems.id,
      name: shopItems.name,
      category: shopItems.category,
      price: shopItems.price,
      icon: shopItems.icon,
      description: shopItems.description,
      isActive: shopItems.isActive,
      ownedCount: sql<number>`count(${userItems.userId})`,
    })
    .from(shopItems)
    .leftJoin(userItems, eq(shopItems.id, userItems.itemId))
    .groupBy(shopItems.id)
    .orderBy(asc(shopItems.category), asc(shopItems.price), asc(shopItems.id));

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    category: isShopCategory(r.category) ? r.category : 'sticker',
    price: r.price,
    icon: r.icon,
    description: r.description,
    isActive: r.isActive,
    ownedCount: r.ownedCount,
  }));
}

export async function createAdminShopItem(
  raw: Record<string, unknown>
): Promise<AdminShopItemDTO> {
  await ensureDatabaseSeeded();
  const data = validateShopItemInput(raw);

  const [existing] = await db
    .select({ id: shopItems.id })
    .from(shopItems)
    .where(eq(shopItems.name, data.name))
    .limit(1);
  if (existing) {
    throw new AuthValidationError('A shop item with that name already exists.', 409);
  }

  const [created] = await db.insert(shopItems).values(data).returning();
  return {
    id: created.id,
    name: created.name,
    category: isShopCategory(created.category) ? created.category : 'sticker',
    price: created.price,
    icon: created.icon,
    description: created.description,
    isActive: created.isActive,
    ownedCount: 0,
  };
}

export async function updateAdminShopItem(
  id: number,
  raw: Record<string, unknown>
): Promise<AdminShopItemDTO> {
  await ensureDatabaseSeeded();
  const data = validateShopItemInput(raw);

  const [existing] = await db
    .select({ id: shopItems.id })
    .from(shopItems)
    .where(eq(shopItems.id, id))
    .limit(1);
  if (!existing) {
    throw new AuthValidationError('Shop item not found.', 404);
  }

  const [duplicate] = await db
    .select({ id: shopItems.id })
    .from(shopItems)
    .where(and(eq(shopItems.name, data.name), sql`${shopItems.id} <> ${id}`))
    .limit(1);
  if (duplicate) {
    throw new AuthValidationError('Another shop item already uses that name.', 409);
  }

  const [updated] = await db
    .update(shopItems)
    .set(data)
    .where(eq(shopItems.id, id))
    .returning();

  const [{ ownedCount }] = await db
    .select({ ownedCount: sql<number>`count(*)` })
    .from(userItems)
    .where(eq(userItems.itemId, id));

  return {
    id: updated.id,
    name: updated.name,
    category: isShopCategory(updated.category) ? updated.category : 'sticker',
    price: updated.price,
    icon: updated.icon,
    description: updated.description,
    isActive: updated.isActive,
    ownedCount,
  };
}

export async function deleteAdminShopItem(id: number): Promise<void> {
  await ensureDatabaseSeeded();
  const [deleted] = await db
    .delete(shopItems)
    .where(eq(shopItems.id, id))
    .returning({ id: shopItems.id });

  if (!deleted) {
    throw new AuthValidationError('Shop item not found.', 404);
  }
}
