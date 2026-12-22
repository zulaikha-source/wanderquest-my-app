import type {
  AdminShopItemDTO,
  JourneyResponseDTO,
  LeaderboardEntryDTO,
  ShopCategory,
  ShopResponseDTO,
} from '../types/journey';

const TRAVELLER_ID_KEY = 'wanderquest_traveller_id';

function getTravellerId(): string {
  if (typeof window === 'undefined') return 'default-traveller';
  let id = window.localStorage.getItem(TRAVELLER_ID_KEY);
  if (!id || !/^[a-zA-Z0-9_-]{6,48}$/.test(id)) {
    id = `trv_${Math.random().toString(36).slice(2, 12)}${Date.now().toString(36)}`;
    window.localStorage.setItem(TRAVELLER_ID_KEY, id);
  }
  return id;
}

async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Traveller-Id': getTravellerId(),
      ...(options?.headers || {}),
    },
  });
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || `Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export function fetchJourney(): Promise<JourneyResponseDTO> {
  return apiRequest<JourneyResponseDTO>('/api/journey');
}

export function visitDestination(destinationId: string): Promise<JourneyResponseDTO> {
  return apiRequest<JourneyResponseDTO>('/api/journey/visit', {
    method: 'POST',
    body: JSON.stringify({ destinationId }),
  });
}

export interface AnswerChallengeResult {
  correct: boolean;
  funFact?: string;
  kancilHint?: string;
  newlyCompletedDestination: boolean;
  coinsAwarded?: number;
  journey: JourneyResponseDTO;
}

export function submitChallengeAnswer(
  destinationId: string,
  questionId: string,
  choiceIndex: number
): Promise<AnswerChallengeResult> {
  return apiRequest<AnswerChallengeResult>('/api/journey/answer', {
    method: 'POST',
    body: JSON.stringify({ destinationId, questionId, choiceIndex }),
  });
}

export interface FindObjectResult {
  newlyFound: boolean;
  newlyCompletedDestination: boolean;
  coinsAwarded?: number;
  journey: JourneyResponseDTO;
}

export function collectHiddenObject(
  destinationId: string,
  objectId: string
): Promise<FindObjectResult> {
  return apiRequest<FindObjectResult>('/api/journey/find-object', {
    method: 'POST',
    body: JSON.stringify({ destinationId, objectId }),
  });
}

export function updateTravellerProfile(payload: {
  isLoggedIn?: boolean;
  name?: string;
  hatColor?: string;
  shirtColor?: string;
}): Promise<JourneyResponseDTO> {
  return apiRequest<JourneyResponseDTO>('/api/journey/profile', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchShopCatalog(): Promise<ShopResponseDTO> {
  return apiRequest<ShopResponseDTO>('/api/shop');
}

export interface BuyShopItemResult {
  purchasedItem: {
    id: string;
    name: string;
    category: ShopCategory;
    icon: string;
    pricePaid: number;
  };
  journey: JourneyResponseDTO;
  shop: ShopResponseDTO;
}

export function buyShopItem(itemId: string): Promise<BuyShopItemResult> {
  return apiRequest<BuyShopItemResult>('/api/shop/buy', {
    method: 'POST',
    body: JSON.stringify({ itemId }),
  });
}

export function equipWardrobeItem(
  itemId: string,
  equipped: boolean
): Promise<{ journey: JourneyResponseDTO }> {
  return apiRequest<{ journey: JourneyResponseDTO }>('/api/wardrobe/equip', {
    method: 'POST',
    body: JSON.stringify({ itemId, equipped }),
  });
}

export function fetchLeaderboard(): Promise<{ entries: LeaderboardEntryDTO[] }> {
  return apiRequest<{ entries: LeaderboardEntryDTO[] }>('/api/leaderboard');
}

// Admin API helpers (Bearer token kept strictly in React state memory)
export interface AdminStatusDTO {
  configured: boolean;
  usingEnvPasscode: boolean;
  authenticated: boolean;
}

export function fetchAdminStatus(token?: string | null): Promise<AdminStatusDTO> {
  return apiRequest<AdminStatusDTO>('/api/admin/status', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

export function setupAdminPassword(password: string): Promise<{ token: string }> {
  return apiRequest<{ token: string }>('/api/admin/setup', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function loginAdminPassword(password: string): Promise<{ token: string }> {
  return apiRequest<{ token: string }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function logoutAdmin(token: string): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>('/api/admin/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function fetchAdminShopItems(
  token: string
): Promise<{ dailyDealId: string | null; items: AdminShopItemDTO[] }> {
  return apiRequest<{ dailyDealId: string | null; items: AdminShopItemDTO[] }>(
    '/api/admin/shop-items',
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
}

export interface UpsertShopItemPayload {
  name: string;
  category: ShopCategory;
  price: number;
  icon: string;
  description: string;
  isActive: boolean;
  isDailyDeal?: boolean;
}

export function createAdminShopItem(
  token: string,
  payload: UpsertShopItemPayload
): Promise<{ id: string }> {
  return apiRequest<{ id: string }>('/api/admin/shop-items', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export function updateAdminShopItem(
  token: string,
  id: string,
  payload: Partial<UpsertShopItemPayload>
): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>(`/api/admin/shop-items/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export function deleteAdminShopItem(token: string, id: string): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>(`/api/admin/shop-items/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}
