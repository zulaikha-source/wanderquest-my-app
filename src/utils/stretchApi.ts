export interface StoryChapterDTO {
  id: number;
  destinationId: number;
  destinationName: string;
  destinationState: string;
  chapterNumber: number;
  title: string;
  body: string;
  wordCount: number;
  stampedAt: string;
  createdAt: string;
}

export interface LockedStorySlotDTO {
  destinationId: number;
  destinationName: string;
  destinationState: string;
  unlocked: false;
}

export interface StorybookDTO {
  storyTitle: string;
  storySubtitle: string;
  travellerName: string;
  totalChaptersPossible: number;
  unlockedCount: number;
  chapters: StoryChapterDTO[];
  lockedDestinations: LockedStorySlotDTO[];
  generationWarning: string | null;
}

export interface PostcardDTO {
  id: number;
  destinationId: number;
  destinationName: string;
  destinationState: string;
  caption: string;
  imageDataUrl: string;
  createdDateKey: string;
  createdAt: string;
}

export interface PostcardGalleryDTO {
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
  dateKey: string;
  postcards: PostcardDTO[];
}

export interface GeneratePostcardResultDTO {
  postcard: PostcardDTO;
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
  dateKey: string;
}

export interface VisitedAttractionSummaryDTO {
  id: number;
  name: string;
  destinationName: string;
  state: string;
  funFact: string;
}

export interface TripPlanDayDTO {
  dayNumber: number;
  title: string;
  destination: string;
  morning: string;
  afternoon: string;
  evening: string;
  foodSpot: string;
  estimatedDayCostRm: number;
}

export interface TripPlanResultDTO {
  tripTitle: string;
  summary: string;
  daysRequested: number;
  budgetRm: number;
  estimatedTotalRm: number;
  interests: string;
  packingTip: string;
  visitedAttractions: VisitedAttractionSummaryDTO[];
  days: TripPlanDayDTO[];
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Request failed. Please try again.');
  }
  return data;
}

export async function fetchStorybook(): Promise<StorybookDTO> {
  const res = await fetch('/api/story', { credentials: 'include' });
  return parseJsonOrThrow<StorybookDTO>(res);
}

export async function fetchPostcardGallery(): Promise<PostcardGalleryDTO> {
  const res = await fetch('/api/postcards', { credentials: 'include' });
  return parseJsonOrThrow<PostcardGalleryDTO>(res);
}

export async function generateDestinationPostcard(
  destinationId: number
): Promise<GeneratePostcardResultDTO> {
  const res = await fetch('/api/postcards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ destinationId }),
  });
  return parseJsonOrThrow<GeneratePostcardResultDTO>(res);
}

export async function fetchVisitedAttractions(): Promise<VisitedAttractionSummaryDTO[]> {
  const res = await fetch('/api/trip-planner/visited', {
    credentials: 'include',
  });
  const data = await parseJsonOrThrow<{
    visitedAttractions: VisitedAttractionSummaryDTO[];
  }>(res);
  return data.visitedAttractions;
}

export async function generateRealTripPlan(payload: {
  days: number;
  budgetRm: number;
  interests: string;
}): Promise<TripPlanResultDTO> {
  const res = await fetch('/api/trip-planner', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await parseJsonOrThrow<{ plan: TripPlanResultDTO }>(res);
  return data.plan;
}
