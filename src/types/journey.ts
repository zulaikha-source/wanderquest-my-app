export type ShopCategory = 'hats' | 'outfits' | 'stickers' | 'covers';

export interface PublicDestinationDTO {
  id: string;
  name: string;
  state: string;
  shortDescription: string;
}

export interface ChallengeQuestionDTO {
  id: string;
  prompt: string;
  choices: string[];
  kancilHint: string;
  solved: boolean;
}

export interface HiddenObjectDTO {
  id: string;
  label: string;
  x: number;
  y: number;
  found: boolean;
}

export interface JourneyDestinationDTO {
  id: string;
  order: number;
  name: string;
  state: string;
  tagline: string;
  story: string;
  badgeTitle: string;
  stampTitle: string;
  rewardPoints: number;
  awningVariant: 'teal' | 'orange' | 'jungle';
  mapX: number;
  mapY: number;
  lat: number;
  lng: number;
  visited: boolean;
  completed: boolean;
  completionPercent: number;
  challengesSolved: number;
  challengesTotal: number;
  hiddenObjectsFound: number;
  hiddenObjectsTotal: number;
  questions: ChallengeQuestionDTO[];
  hiddenObjects: HiddenObjectDTO[];
}

export interface JourneyStatsDTO {
  xp: number;
  points: number;
  coins: number;
  level: number;
  xpIntoLevel: number;
  xpPerLevel: number;
  totalPercentExplored: number;
  completedCount: number;
  totalDestinations: number;
}

export interface CurrentQuestDTO {
  title: string;
  description: string;
  targetDestinationId: string;
}

export interface EquippedGearDTO {
  hat: string | null;
  outfit: string | null;
  cover: string | null;
  stickers: string[];
}

export interface TravellerProfileDTO {
  isLoggedIn: boolean;
  name: string;
  hatColor: string;
  shirtColor: string;
  equipped: EquippedGearDTO;
}

export interface OwnedShopItemDTO {
  itemId: string;
  name: string;
  category: ShopCategory;
  price: number;
  icon: string;
  description: string;
  equipped: boolean;
  boughtAt: string;
}

export interface ShopItemDTO {
  id: string;
  name: string;
  category: ShopCategory;
  price: number;
  effectivePrice: number;
  discountPercent: number;
  isDailyDeal: boolean;
  icon: string;
  description: string;
  isActive: boolean;
  owned: boolean;
  equipped: boolean;
}

export interface AdminShopItemDTO extends ShopItemDTO {
  purchaseCount: number;
  createdAt: string;
}

export interface ShopResponseDTO {
  coins: number;
  dailyDealId: string | null;
  items: ShopItemDTO[];
}

export interface JourneyResponseDTO {
  traveller: TravellerProfileDTO;
  stats: JourneyStatsDTO;
  currentQuest: CurrentQuestDTO;
  lastVisitedId: string;
  ownedSouvenirs: string[];
  ownedItems: OwnedShopItemDTO[];
  destinations: JourneyDestinationDTO[];
}

export interface LeaderboardEntryDTO {
  rank: number;
  name: string;
  level: number;
  points: number;
  stamps: number;
  hatColor: string;
  shirtColor: string;
  equippedHat?: string | null;
  equippedOutfit?: string | null;
  isCurrentPlayer?: boolean;
}
