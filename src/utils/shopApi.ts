export type ShopCategory = 'hat' | 'outfit' | 'sticker' | 'cover';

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

export interface BuyShopItemResponse {
  item: { id: number; name: string; category: ShopCategory; icon: string };
  pricePaid: number;
  wasDeal: boolean;
  coins: number;
  equipped: EquippedCosmeticsDTO;
}

export interface EquipShopItemResponse {
  itemId: number;
  equippedState: boolean;
  equipped: EquippedCosmeticsDTO;
}

export class ShopClientError extends Error {
  public readonly statusCode: number;
  public readonly code?: string;
  public readonly coinsNeeded?: number;

  constructor(
    message: string,
    statusCode: number,
    code?: string,
    coinsNeeded?: number
  ) {
    super(message);
    this.name = 'ShopClientError';
    this.statusCode = statusCode;
    this.code = code;
    this.coinsNeeded = coinsNeeded;
  }
}

export async function fetchShopCatalog(): Promise<ShopCatalogDTO> {
  const res = await fetch('/api/shop/items', {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });
  const data = (await res.json().catch(() => ({}))) as ShopCatalogDTO & {
    error?: string;
  };
  if (!res.ok) {
    throw new ShopClientError(data.error || 'Could not load Kedai Kancil.', res.status);
  }
  return data;
}

export async function buyShopItem(itemId: number): Promise<BuyShopItemResponse> {
  const res = await fetch('/api/shop/buy', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    // Only send itemId — price is always resolved securely on the server
    body: JSON.stringify({ itemId }),
  });
  const data = (await res.json().catch(() => ({}))) as BuyShopItemResponse & {
    error?: string;
    code?: string;
    coinsNeeded?: number;
  };
  if (!res.ok) {
    throw new ShopClientError(
      data.error || 'Purchase could not be completed.',
      res.status,
      data.code,
      data.coinsNeeded
    );
  }
  return data;
}

export async function equipShopItemApi(
  itemId: number,
  equipped: boolean
): Promise<EquipShopItemResponse> {
  const res = await fetch('/api/shop/equip', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ itemId, equipped }),
  });
  const data = (await res.json().catch(() => ({}))) as EquipShopItemResponse & {
    error?: string;
    code?: string;
  };
  if (!res.ok) {
    throw new ShopClientError(
      data.error || 'Could not update equipped item.',
      res.status,
      data.code
    );
  }
  return data;
}
