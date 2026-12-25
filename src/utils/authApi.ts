export interface AuthUserDTO {
  id: number;
  username: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  xp: number;
  level: number;
  levelTitle: string;
  totalPoints: number;
  coins: number;
  streakDays: number;
  comboStreak: number;
  makanMatchBestScore: number;
  equipped?: {
    hat: string | null;
    outfit: string | null;
    cover: string | null;
    stickers: string[];
  };
  dailyBonusAwarded?: number;
}

export interface PublicDestinationItem {
  id: string;
  name: string;
  state: string;
  shortDescription: string;
  attractionCount: number;
  attractions: Array<{
    id: number;
    name: string;
    description: string;
  }>;
}

export interface DestinationWithProgressDTO {
  id: number;
  name: string;
  state: string;
  description: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  attractionCount: number;
  requiredStamps: number;
  unlocked: boolean;
  userStampCount: number;
  stamped: boolean;
  stampedAt: string | null;
  challengesSolved: number;
  challengesTotal: number;
}

export type AdaptiveDifficulty = 'easy' | 'medium' | 'hard';

export interface AdaptiveLevelDTO {
  difficulty: AdaptiveDifficulty;
  accuracyPercent: number | null;
  recentAttemptsCount: number;
  message: string;
}

export interface AttractionHotspotDTO {
  id: number;
  label: string;
  description: string;
  pitch: number;
  yaw: number;
  found: boolean;
}

export interface AttractionHuntCompletionDTO {
  completed: boolean;
  bestTimeSec: number;
  bestStars: number;
  bestDecoysClicked: number;
  completedCount: number;
  firstCompletedAt: string;
}

export interface AttractionVisitInfoDTO {
  openingHours: string | null;
  entryFee: string | null;
  gettingThere: string | null;
  bestTime: string | null;
  officialUrl: string | null;
  checkedAt: string | null;
}

export interface DestinationAttractionDTO {
  id: number;
  name: string;
  description: string;
  funFact: string;
  panoramaUrl: string | null;
  sortOrder: number;
  visitInfo?: AttractionVisitInfoDTO | null;
  huntCompletion?: AttractionHuntCompletionDTO | null;
  hotspots: AttractionHotspotDTO[];
  challenges: Array<{
    id: number;
    type: string;
    question: string;
    imageUrl: string | null;
    points: number;
    difficulty: string;
    isAiGenerated: boolean;
    solved: boolean;
    explanation: string | null;
    options: Array<{
      id: number;
      optionText: string;
    }>;
  }>;
}

export interface DestinationDetailDTO {
  id: number;
  name: string;
  state: string;
  description: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  requiredStamps: number;
  unlocked: boolean;
  userStampCount: number;
  stamped: boolean;
  stampedAt: string | null;
  challengesSolved: number;
  challengesTotal: number;
  adaptiveLevel: AdaptiveLevelDTO;
  attractions: DestinationAttractionDTO[];
}

export interface BonusRoundResultDTO {
  attractionId: number;
  attractionName: string;
  adaptiveLevel: AdaptiveLevelDTO;
  challenges: DestinationAttractionDTO['challenges'];
}

export interface AdminOverviewDTO {
  counts: {
    users: number;
    destinations: number;
    attractions: number;
  };
  destinations: Array<{
    id: number;
    name: string;
    state: string;
  }>;
  users: Array<{
    id: number;
    username: string;
    displayName: string;
    role: string;
    totalPoints: number;
    level: number;
    lastLogin: string | null;
  }>;
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Request failed. Please try again.');
  }
  return data;
}

export async function fetchAuthSession(): Promise<{
  authenticated: boolean;
  user: AuthUserDTO | null;
}> {
  const res = await fetch('/api/auth/session', {
    credentials: 'include',
  });
  return parseJsonOrThrow<{ authenticated: boolean; user: AuthUserDTO | null }>(res);
}

export async function registerUser(payload: {
  username: string;
  email: string;
  password: string;
  displayName?: string;
}): Promise<AuthUserDTO> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseJsonOrThrow<{ user: AuthUserDTO }>(res);
  return data.user;
}

export async function loginUser(payload: {
  identifier: string;
  password: string;
}): Promise<AuthUserDTO> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseJsonOrThrow<{ user: AuthUserDTO }>(res);
  return data.user;
}

export async function logoutUser(): Promise<void> {
  const res = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function fetchPublicDestinations(): Promise<PublicDestinationItem[]> {
  const res = await fetch('/api/public/destinations', {
    credentials: 'include',
  });
  const data = await parseJsonOrThrow<{ destinations: PublicDestinationItem[] }>(res);
  return data.destinations;
}

export async function fetchDestinationsWithProgress(): Promise<DestinationWithProgressDTO[]> {
  const res = await fetch('/api/destinations', {
    credentials: 'include',
  });
  const data = await parseJsonOrThrow<{ destinations: DestinationWithProgressDTO[] }>(res);
  return data.destinations;
}

export async function fetchDestinationById(id: number): Promise<DestinationDetailDTO> {
  const res = await fetch(`/api/destinations/${encodeURIComponent(String(id))}`, {
    credentials: 'include',
  });
  const data = await parseJsonOrThrow<{ destination: DestinationDetailDTO }>(res);
  return data.destination;
}

export interface EarnedBadgeDTO {
  id: number;
  name: string;
  description: string;
  icon: string;
  ruleType: string;
  ruleValue: number;
  earnedAt: string;
}

export interface NextDestinationCardDTO {
  id: number;
  name: string;
  state: string;
  description: string;
  imageUrl: string;
  challengesSolved: number;
  challengesTotal: number;
  justUnlocked: boolean;
}

export interface StampProgressionDTO {
  nextDestinations: NextDestinationCardDTO[];
  newlyUnlockedIds: number[];
  allUnlockedCompleted: boolean;
  recommendedNextDestinationId: number | null;
  userStampCount: number;
  totalDestinations: number;
  lockedRemainingCount: number;
}

export interface ChallengeAnswerResultDTO {
  correct: boolean;
  alreadySolved: boolean;
  pointsAwarded: number;
  xpAwarded: number;
  comboStreak: number;
  comboMultiplier: number;
  comboActive: boolean;
  leveledUp: boolean;
  levelTitle: string;
  feedbackMessage: string;
  explanation: string | null;
  isAiGenerated: boolean;
  adaptiveLevel: AdaptiveLevelDTO;
  userStats: {
    totalPoints: number;
    coins?: number;
    coinsEarned?: number;
    xp: number;
    level: number;
    levelTitle: string;
    streakDays: number;
    comboStreak: number;
  };
  newlyStamped: boolean;
  stampProgression: StampProgressionDTO | null;
  destination: {
    id: number;
    name: string;
    state: string;
    challengesSolved: number;
    challengesTotal: number;
  };
  newlyEarnedBadges: EarnedBadgeDTO[];
}

export interface PassportStampSlotDTO {
  destinationId: number;
  name: string;
  state: string;
  imageUrl: string;
  stamped: boolean;
  stampedAt: string | null;
  challengesSolved: number;
  challengesTotal: number;
}

export interface PassportBadgeDTO {
  id: number;
  name: string;
  description: string;
  icon: string;
  ruleType: string;
  ruleValue: number;
  unlocked: boolean;
  earnedAt: string | null;
}

export interface PassportSouvenirDTO {
  attractionId: number;
  attractionName: string;
  destinationId: number;
  destinationName: string;
  state: string;
  funFact: string;
  unlocked: boolean;
  earnedAt: string | null;
  bestTimeSec: number | null;
  bestStars: number | null;
  completedCount: number;
}

export interface PassportDataDTO {
  profile: {
    id: number;
    username: string;
    displayName: string;
    xp: number;
    level: number;
    totalPoints: number;
    coins: number;
    streakDays: number;
    rank: number;
    totalAttempts: number;
    correctAttempts: number;
    accuracyPercent: number;
  };
  stamps: PassportStampSlotDTO[];
  badges: PassportBadgeDTO[];
  souvenirs: PassportSouvenirDTO[];
}

export interface LeaderboardEntryDTO {
  rank: number;
  id: number;
  username: string;
  displayName: string;
  level: number;
  totalPoints: number;
  stampCount: number;
  equippedHat?: string | null;
  equippedOutfit?: string | null;
  isCurrentUser: boolean;
}

export interface LeaderboardDataDTO {
  entries: LeaderboardEntryDTO[];
  currentUserEntry: LeaderboardEntryDTO | null;
  totalExplorers: number;
}

export async function fetchAdminOverview(): Promise<AdminOverviewDTO> {
  const res = await fetch('/api/admin/overview', {
    credentials: 'include',
  });
  return parseJsonOrThrow<AdminOverviewDTO>(res);
}

export async function submitChallengeAnswer(
  challengeId: number,
  optionId: number
): Promise<ChallengeAnswerResultDTO> {
  const res = await fetch(
    `/api/challenges/${encodeURIComponent(String(challengeId))}/answer`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ optionId }),
    }
  );
  return parseJsonOrThrow<ChallengeAnswerResultDTO>(res);
}

export async function generateAttractionBonusRound(
  attractionId: number
): Promise<BonusRoundResultDTO> {
  const res = await fetch(
    `/api/attractions/${encodeURIComponent(String(attractionId))}/bonus-round`,
    {
      method: 'POST',
      credentials: 'include',
    }
  );
  return parseJsonOrThrow<BonusRoundResultDTO>(res);
}

export async function fetchPassportData(): Promise<PassportDataDTO> {
  const res = await fetch('/api/passport', {
    credentials: 'include',
  });
  return parseJsonOrThrow<PassportDataDTO>(res);
}

export async function updatePassportDisplayName(
  displayName: string
): Promise<AuthUserDTO> {
  const res = await fetch('/api/passport/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ displayName }),
  });
  const data = await parseJsonOrThrow<{ user: AuthUserDTO }>(res);
  return data.user;
}

export async function fetchLeaderboardData(): Promise<LeaderboardDataDTO> {
  const res = await fetch('/api/leaderboard', {
    credentials: 'include',
  });
  return parseJsonOrThrow<LeaderboardDataDTO>(res);
}

export interface KancilChatResultDTO {
  reply: string;
  destinationName: string;
  attractionName: string | null;
}

export interface KancilHintResultDTO {
  hint: string;
  pointsDeducted: number;
  userStats: {
    totalPoints: number;
    xp: number;
    level: number;
  };
}

export interface KancilTtsResultDTO {
  audioBase64: string;
  mimeType: 'audio/wav';
}

export async function askKancilChat(payload: {
  destinationId: number;
  attractionId?: number;
  question: string;
}): Promise<KancilChatResultDTO> {
  const res = await fetch('/api/kancil/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<KancilChatResultDTO>(res);
}

export async function askKancilHint(
  challengeId: number
): Promise<KancilHintResultDTO> {
  const res = await fetch('/api/kancil/hint', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ challengeId }),
  });
  return parseJsonOrThrow<KancilHintResultDTO>(res);
}

export async function fetchKancilSpeech(
  text: string
): Promise<KancilTtsResultDTO> {
  const res = await fetch('/api/kancil/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ text }),
  });
  return parseJsonOrThrow<KancilTtsResultDTO>(res);
}

export interface HotspotHuntStartDTO {
  attractionId: number;
  timeLimitSec: number;
  elapsedSec: number;
  penaltySec: number;
  decoysClicked?: number;
  remainingSec: number;
  isReplay?: boolean;
}

export interface HotspotDecoyResultDTO {
  attractionId: number;
  message: string;
  penaltySecAdded: number;
  elapsedSec: number;
  penaltySec: number;
  decoysClicked?: number;
  remainingSec: number;
}

export interface HotspotHintResultDTO {
  attractionId: number;
  direction: 'left' | 'centre' | 'right';
  hintMessage: string;
  pointsDeducted: number;
  userStats: {
    totalPoints: number;
    coins?: number;
    coinsEarned?: number;
    xp: number;
    level: number;
    levelTitle: string;
  };
}

export interface HuntCompletionSummaryDTO {
  timeTakenSec: number;
  starsEarned: number;
  decoysClicked: number;
  isReplay: boolean;
  isNewBestTime: boolean;
  bestTimeSec: number;
  bestStars: number;
  completedCount: number;
  souvenir: {
    attractionId: number;
    attractionName: string;
    destinationId: number;
    destinationName: string;
    state: string;
    funFact: string;
    newlyUnlocked: boolean;
  };
  destinationProgress: {
    destinationId: number;
    destinationName: string;
    exploredCount: number;
    totalAttractions: number;
  };
}

export interface FindHotspotResultDTO {
  hotspotId: number;
  attractionId: number;
  label: string;
  description: string;
  newlyFound: boolean;
  foundCount: number;
  totalCount: number;
  allFound: boolean;
  pointsAwarded: number;
  speedBonusAwarded?: boolean;
  speedBonusPoints?: number;
  elapsedSec?: number | null;
  xpAwarded: number;
  leveledUp: boolean;
  levelTitle: string;
  userStats: {
    totalPoints: number;
    xp: number;
    level: number;
    levelTitle: string;
  };
  newlyEarnedBadges: EarnedBadgeDTO[];
  completionSummary?: HuntCompletionSummaryDTO | null;
}

export async function startHotspotHunt(
  attractionId: number,
  options?: { replay?: boolean }
): Promise<HotspotHuntStartDTO> {
  const res = await fetch(
    `/api/attractions/${encodeURIComponent(String(attractionId))}/hunt/start`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ replay: Boolean(options?.replay) }),
    }
  );
  return parseJsonOrThrow<HotspotHuntStartDTO>(res);
}

export async function recordHotspotDecoy(
  attractionId: number
): Promise<HotspotDecoyResultDTO> {
  const res = await fetch(
    `/api/attractions/${encodeURIComponent(String(attractionId))}/hunt/decoy`,
    {
      method: 'POST',
      credentials: 'include',
    }
  );
  return parseJsonOrThrow<HotspotDecoyResultDTO>(res);
}

export async function requestHotspotHint(
  attractionId: number,
  options?: { replay?: boolean }
): Promise<HotspotHintResultDTO> {
  const res = await fetch(
    `/api/attractions/${encodeURIComponent(String(attractionId))}/hunt/hint`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ replay: Boolean(options?.replay) }),
    }
  );
  return parseJsonOrThrow<HotspotHintResultDTO>(res);
}

export async function findAttractionHotspot(
  hotspotId: number,
  options?: { replay?: boolean }
): Promise<FindHotspotResultDTO> {
  const res = await fetch(
    `/api/hotspots/${encodeURIComponent(String(hotspotId))}/find`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ replay: Boolean(options?.replay) }),
    }
  );
  return parseJsonOrThrow<FindHotspotResultDTO>(res);
}

export interface MakanMatchOverviewDTO {
  timeLimitSec: number;
  personalBest: number;
  dishes: Array<{
    id: string;
    name: string;
    tagline: string;
  }>;
  states: string[];
  recentScores: Array<{
    id: number;
    score: number;
    correctCount: number;
    timeRemainingSec: number;
    playedAt: string;
  }>;
}

export interface MakanMatchStartDTO {
  runId: number;
  timeLimitSec: number;
  startedAt: string;
}

export interface MakanMatchSubmitResultDTO {
  score: number;
  correctCount: number;
  totalDishes: number;
  timeRemainingSec: number;
  personalBest: number;
  isNewBest: boolean;
  pointsAwarded: number;
  xpAwarded: number;
  leveledUp: boolean;
  levelTitle: string;
  resultsByDish: Array<{
    dishId: string;
    dishName: string;
    submittedState: string | null;
    correctState: string;
    isCorrect: boolean;
  }>;
  userStats: {
    totalPoints: number;
    coins?: number;
    coinsEarned?: number;
    xp: number;
    level: number;
    levelTitle: string;
    makanMatchBestScore: number;
  };
  newlyEarnedBadges: EarnedBadgeDTO[];
}

export async function fetchMakanMatchOverview(): Promise<MakanMatchOverviewDTO> {
  const res = await fetch('/api/makan-match', {
    credentials: 'include',
  });
  return parseJsonOrThrow<MakanMatchOverviewDTO>(res);
}

export async function startMakanMatchRound(): Promise<MakanMatchStartDTO> {
  const res = await fetch('/api/makan-match/start', {
    method: 'POST',
    credentials: 'include',
  });
  return parseJsonOrThrow<MakanMatchStartDTO>(res);
}

export async function submitMakanMatchRound(payload: {
  runId: number;
  matches: Record<string, string>;
}): Promise<MakanMatchSubmitResultDTO> {
  const res = await fetch('/api/makan-match/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<MakanMatchSubmitResultDTO>(res);
}
