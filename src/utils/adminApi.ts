export interface AdminDashboardDTO {
  cards: {
    totalPlayers: number;
    totalAccounts: number;
    adminCount: number;
    challengesAnsweredToday: number;
    correctToday: number;
    mostPopularDestination: {
      id: number;
      name: string;
      state: string;
      attemptCount: number;
      stampCount: number;
    } | null;
    hardestChallenge: {
      id: number;
      question: string;
      difficulty: string;
      attractionName: string;
      destinationName: string;
      attemptsCount: number;
      correctCount: number;
      accuracyPercent: number;
    } | null;
  };
  counts: {
    destinations: number;
    attractions: number;
    challenges: number;
    hotspots: number;
    badges: number;
    users: number;
  };
}

export interface AdminDestinationDTO {
  id: number;
  name: string;
  state: string;
  description: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  attractionCount: number;
  challengeCount: number;
  stampCount: number;
}

export interface AdminAttractionDTO {
  id: number;
  destinationId: number;
  destinationName: string;
  destinationState: string;
  name: string;
  description: string;
  funFact: string;
  panoramaUrl: string | null;
  sortOrder: number;
  openingHours: string | null;
  entryFee: string | null;
  gettingThere: string | null;
  bestTime: string | null;
  officialUrl: string | null;
  visitInfoCheckedAt: string | null;
  challengeCount: number;
  hotspotCount: number;
}

export interface AdminChallengeOptionInput {
  id?: number;
  optionText: string;
  isCorrect: boolean;
}

export interface AdminChallengeDTO {
  id: number;
  attractionId: number;
  attractionName: string;
  destinationId: number;
  destinationName: string;
  type: string;
  question: string;
  imageUrl: string | null;
  points: number;
  difficulty: string;
  isAiGenerated: boolean;
  explanation: string | null;
  attemptCount: number;
  correctCount: number;
  options: Array<{
    id: number;
    optionText: string;
    isCorrect: boolean;
  }>;
}

export interface AdminDraftChallengeDTO {
  tempId: string;
  attractionId: number;
  type: string;
  question: string;
  points: number;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation: string;
  options: Array<{
    optionText: string;
    isCorrect: boolean;
  }>;
}

export interface AdminDraftResultDTO {
  attractionId: number;
  attractionName: string;
  destinationName: string;
  drafts: AdminDraftChallengeDTO[];
}

export interface AdminHotspotDTO {
  id: number;
  attractionId: number;
  attractionName: string;
  destinationId: number;
  destinationName: string;
  label: string;
  description: string;
  pitch: number;
  yaw: number;
  sortOrder: number;
  foundCount: number;
}

export interface AdminBadgeDTO {
  id: number;
  name: string;
  description: string;
  icon: string;
  ruleType: string;
  ruleValue: number;
  earnedCount: number;
}

export interface AdminUserDTO {
  id: number;
  username: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  xp: number;
  level: number;
  totalPoints: number;
  streakDays: number;
  createdAt: string;
  lastLogin: string | null;
}

async function parseAdminJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Admin request failed. Please try again.');
  }
  return data;
}

export async function fetchAdminDashboard(): Promise<AdminDashboardDTO> {
  const res = await fetch('/api/admin/dashboard', { credentials: 'include' });
  return parseAdminJson<AdminDashboardDTO>(res);
}

// Destinations
export async function fetchAdminDestinations(): Promise<AdminDestinationDTO[]> {
  const res = await fetch('/api/admin/destinations', { credentials: 'include' });
  const data = await parseAdminJson<{ destinations: AdminDestinationDTO[] }>(res);
  return data.destinations;
}

export async function createAdminDestinationApi(payload: {
  name: string;
  state: string;
  description: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
}): Promise<AdminDestinationDTO> {
  const res = await fetch('/api/admin/destinations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ destination: AdminDestinationDTO }>(res);
  return data.destination;
}

export async function updateAdminDestinationApi(
  id: number,
  payload: {
    name: string;
    state: string;
    description: string;
    latitude: number;
    longitude: number;
    imageUrl: string;
  }
): Promise<AdminDestinationDTO> {
  const res = await fetch(`/api/admin/destinations/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ destination: AdminDestinationDTO }>(res);
  return data.destination;
}

export async function deleteAdminDestinationApi(id: number): Promise<void> {
  const res = await fetch(`/api/admin/destinations/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  await parseAdminJson<{ ok: boolean }>(res);
}

// Attractions
export async function fetchAdminAttractions(): Promise<AdminAttractionDTO[]> {
  const res = await fetch('/api/admin/attractions', { credentials: 'include' });
  const data = await parseAdminJson<{ attractions: AdminAttractionDTO[] }>(res);
  return data.attractions;
}

export interface AdminVisitInfoInput {
  openingHours: string | null;
  entryFee: string | null;
  gettingThere: string | null;
  bestTime: string | null;
  officialUrl: string | null;
}

export async function createAdminAttractionApi(payload: {
  destinationId: number;
  name: string;
  description: string;
  funFact: string;
  panoramaUrl: string | null;
  sortOrder: number;
} & AdminVisitInfoInput): Promise<AdminAttractionDTO> {
  const res = await fetch('/api/admin/attractions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ attraction: AdminAttractionDTO }>(res);
  return data.attraction;
}

export async function updateAdminAttractionApi(
  id: number,
  payload: {
    destinationId: number;
    name: string;
    description: string;
    funFact: string;
    panoramaUrl: string | null;
    sortOrder: number;
  } & AdminVisitInfoInput
): Promise<AdminAttractionDTO> {
  const res = await fetch(`/api/admin/attractions/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ attraction: AdminAttractionDTO }>(res);
  return data.attraction;
}

export async function deleteAdminAttractionApi(id: number): Promise<void> {
  const res = await fetch(`/api/admin/attractions/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  await parseAdminJson<{ ok: boolean }>(res);
}

export async function draftAdminAttractionChallengesApi(
  attractionId: number
): Promise<AdminDraftResultDTO> {
  const res = await fetch(
    `/api/admin/attractions/${encodeURIComponent(String(attractionId))}/draft-challenges`,
    {
      method: 'POST',
      credentials: 'include',
    }
  );
  return parseAdminJson<AdminDraftResultDTO>(res);
}

// Challenges
export async function fetchAdminChallenges(): Promise<AdminChallengeDTO[]> {
  const res = await fetch('/api/admin/challenges', { credentials: 'include' });
  const data = await parseAdminJson<{ challenges: AdminChallengeDTO[] }>(res);
  return data.challenges;
}

export async function createAdminChallengeApi(payload: {
  attractionId: number;
  type: string;
  question: string;
  imageUrl?: string | null;
  points: number;
  difficulty: string;
  explanation?: string | null;
  options: AdminChallengeOptionInput[];
}): Promise<AdminChallengeDTO> {
  const res = await fetch('/api/admin/challenges', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ challenge: AdminChallengeDTO }>(res);
  return data.challenge;
}

export async function updateAdminChallengeApi(
  id: number,
  payload: {
    attractionId: number;
    type: string;
    question: string;
    imageUrl?: string | null;
    points: number;
    difficulty: string;
    explanation?: string | null;
    options: AdminChallengeOptionInput[];
  }
): Promise<AdminChallengeDTO> {
  const res = await fetch(`/api/admin/challenges/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ challenge: AdminChallengeDTO }>(res);
  return data.challenge;
}

export async function deleteAdminChallengeApi(id: number): Promise<void> {
  const res = await fetch(`/api/admin/challenges/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  await parseAdminJson<{ ok: boolean }>(res);
}

// Hotspots
export async function fetchAdminHotspots(): Promise<AdminHotspotDTO[]> {
  const res = await fetch('/api/admin/hotspots', { credentials: 'include' });
  const data = await parseAdminJson<{ hotspots: AdminHotspotDTO[] }>(res);
  return data.hotspots;
}

export async function createAdminHotspotApi(payload: {
  attractionId: number;
  label: string;
  description: string;
  pitch: number;
  yaw: number;
  sortOrder: number;
}): Promise<AdminHotspotDTO> {
  const res = await fetch('/api/admin/hotspots', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ hotspot: AdminHotspotDTO }>(res);
  return data.hotspot;
}

export async function updateAdminHotspotApi(
  id: number,
  payload: {
    attractionId: number;
    label: string;
    description: string;
    pitch: number;
    yaw: number;
    sortOrder: number;
  }
): Promise<AdminHotspotDTO> {
  const res = await fetch(`/api/admin/hotspots/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ hotspot: AdminHotspotDTO }>(res);
  return data.hotspot;
}

export async function deleteAdminHotspotApi(id: number): Promise<void> {
  const res = await fetch(`/api/admin/hotspots/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  await parseAdminJson<{ ok: boolean }>(res);
}

// Badges
export async function fetchAdminBadges(): Promise<AdminBadgeDTO[]> {
  const res = await fetch('/api/admin/badges', { credentials: 'include' });
  const data = await parseAdminJson<{ badges: AdminBadgeDTO[] }>(res);
  return data.badges;
}

export async function createAdminBadgeApi(payload: {
  name: string;
  description: string;
  icon: string;
  ruleType: string;
  ruleValue: number;
}): Promise<AdminBadgeDTO> {
  const res = await fetch('/api/admin/badges', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ badge: AdminBadgeDTO }>(res);
  return data.badge;
}

export async function updateAdminBadgeApi(
  id: number,
  payload: {
    name: string;
    description: string;
    icon: string;
    ruleType: string;
    ruleValue: number;
  }
): Promise<AdminBadgeDTO> {
  const res = await fetch(`/api/admin/badges/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ badge: AdminBadgeDTO }>(res);
  return data.badge;
}

export async function deleteAdminBadgeApi(id: number): Promise<void> {
  const res = await fetch(`/api/admin/badges/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  await parseAdminJson<{ ok: boolean }>(res);
}

// Users
export async function fetchAdminUsers(): Promise<AdminUserDTO[]> {
  const res = await fetch('/api/admin/users', { credentials: 'include' });
  const data = await parseAdminJson<{ users: AdminUserDTO[] }>(res);
  return data.users;
}

export async function createAdminUserApi(payload: {
  username: string;
  email: string;
  password: string;
  displayName?: string;
  role: 'user' | 'admin';
}): Promise<AdminUserDTO> {
  const res = await fetch('/api/admin/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ user: AdminUserDTO }>(res);
  return data.user;
}

export async function updateAdminUserApi(
  id: number,
  payload: {
    role: 'user' | 'admin';
    displayName?: string;
  }
): Promise<AdminUserDTO> {
  const res = await fetch(`/api/admin/users/${encodeURIComponent(String(id))}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ user: AdminUserDTO }>(res);
  return data.user;
}

export async function deleteAdminUserApi(id: number): Promise<void> {
  const res = await fetch(`/api/admin/users/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  await parseAdminJson<{ ok: boolean }>(res);
}

// Shop items (Kedai Kancil)
export interface AdminShopItemDTO {
  id: number;
  name: string;
  category: 'hat' | 'outfit' | 'sticker' | 'cover';
  price: number;
  icon: string;
  description: string;
  isActive: boolean;
  ownedCount: number;
}

export async function fetchAdminShopItems(): Promise<AdminShopItemDTO[]> {
  const res = await fetch('/api/admin/shop-items', { credentials: 'include' });
  const data = await parseAdminJson<{ items: AdminShopItemDTO[] }>(res);
  return data.items;
}

export async function createAdminShopItemApi(payload: {
  name: string;
  category: 'hat' | 'outfit' | 'sticker' | 'cover';
  price: number;
  icon: string;
  description: string;
  isActive: boolean;
}): Promise<AdminShopItemDTO> {
  const res = await fetch('/api/admin/shop-items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ item: AdminShopItemDTO }>(res);
  return data.item;
}

export async function updateAdminShopItemApi(
  id: number,
  payload: {
    name: string;
    category: 'hat' | 'outfit' | 'sticker' | 'cover';
    price: number;
    icon: string;
    description: string;
    isActive: boolean;
  }
): Promise<AdminShopItemDTO> {
  const res = await fetch(`/api/admin/shop-items/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseAdminJson<{ item: AdminShopItemDTO }>(res);
  return data.item;
}

export async function deleteAdminShopItemApi(id: number): Promise<void> {
  const res = await fetch(`/api/admin/shop-items/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  await parseAdminJson<{ ok: boolean }>(res);
}
