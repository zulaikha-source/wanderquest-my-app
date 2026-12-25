import { asc } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import { attractions, destinations } from '../../src/db/schema.ts';

/*
 * Real photos for destinations and attractions, from Wikipedia / Wikimedia Commons.
 *
 * - Only FREE-licensed lead images are used (MediaWiki PageImages with pilicense=free).
 * - Photographer + licence are returned so the UI can credit every photo (CC BY / BY-SA).
 * - Looked up by the server (never the browser), cached in memory, and if the
 *   internet is unavailable the app simply keeps its illustrated artwork.
 */

export interface PlacePhoto {
  url: string; // ~1280px wide thumbnail on upload.wikimedia.org
  author: string; // plain text
  license: string; // e.g. "CC BY-SA 4.0"
  licenseUrl: string | null;
  sourceUrl: string; // Commons/Wikipedia file description page
}

export interface PlacePhotosResponse {
  destinations: Record<string, PlacePhoto>;
  attractions: Record<string, PlacePhoto>;
  attribution: string;
}

const WIKI_API = 'https://en.wikipedia.org/w/api.php';
const USER_AGENT = 'WanderQuestMY/1.0 (UPM SSE3308 student project; educational use)';
const SUCCESS_TTL_MS = 24 * 60 * 60 * 1000;
const FAILURE_TTL_MS = 10 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;

// Best Wikipedia article(s) for each place, tried in order until one has a free photo.
const WIKI_TITLES: Record<string, string[]> = {
  // Destinations
  'George Town': ['George Town, Penang'],
  'Melaka City': ['Malacca City', 'Malacca'],
  'Kuala Lumpur': ['Kuala Lumpur'],
  Langkawi: ['Langkawi'],
  Ipoh: ['Ipoh'],
  'Cameron Highlands': ['Cameron Highlands'],
  'Kuala Terengganu': ['Kuala Terengganu'],
  'Kota Kinabalu': ['Kota Kinabalu'],
  Kuching: ['Kuching'],
  // Attractions
  'Kek Lok Si Pagoda': ['Kek Lok Si'],
  'Penang Hill Funicular': ['Penang Hill Railway', 'Penang Hill'],
  'Armenian Street & Peranakan Shophouses': [
    'Armenian Street, George Town',
    'Armenian Street, Penang',
    'Pinang Peranakan Mansion',
  ],
  'A Famosa (Porta de Santiago)': ['A Famosa'],
  'Christ Church & Dutch Square': ['Christ Church, Malacca', 'Dutch Square, Malacca', 'Stadthuys'],
  'Jonker Walk Heritage Street': ['Jonker Walk', 'Jonker Street'],
  'Petronas Twin Towers': ['Petronas Towers'],
  'Merdeka Square & Sultan Abdul Samad Building': [
    'Sultan Abdul Samad Building',
    'Merdeka Square, Kuala Lumpur',
  ],
  'Batu Caves': ['Batu Caves'],
  'Langkawi Sky Bridge': ['Langkawi Sky Bridge'],
  'Pantai Cenang': ['Pantai Cenang', 'Cenang Beach'],
  'Kilim Geoforest Park': ['Kilim Karst Geoforest Park', 'Kilim Geoforest Park'],
  'Ipoh Old Town & Concubine Lane': ['Concubine Lane', 'Ipoh Old Town'],
  "Kellie's Castle": ["Kellie's Castle"],
  'Kek Lok Tong Cave Temple': ['Kek Lok Tong', 'Kek Look Tong'],
  'Tea Plantation': ['Boh Tea', 'Sungai Palas'],
  'Mossy Forest': ['Mossy Forest', 'Gunung Brinchang'],
  'Strawberry Farm': ['Brinchang', 'Tanah Rata'],
  'Crystal Mosque': ['Crystal Mosque'],
  'Pasar Payang': ['Pasar Payang', 'Payang Market'],
  'Redang Island': ['Redang Island'],
  'Mount Kinabalu': ['Mount Kinabalu'],
  'Tunku Abdul Rahman Park': ['Tunku Abdul Rahman National Park', 'Tunku Abdul Rahman Park'],
  'Gaya Street Sunday Market': ['Gaya Street'],
  'Kuching Waterfront': ['Kuching Waterfront', 'Darul Hana Bridge'],
  'Sarawak Cultural Village': ['Sarawak Cultural Village'],
  'Semenggoh Wildlife Centre': ['Semenggoh Nature Reserve', 'Semenggoh Wildlife Centre'],
};

export function wikiTitlesFor(placeName: string): string[] {
  return WIKI_TITLES[placeName] ?? [placeName];
}

// ---------------------------------------------------------------------------
// HTTP (injectable for tests)
// ---------------------------------------------------------------------------

type Fetcher = (url: string) => Promise<unknown>;

async function defaultFetcher(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, 'Api-User-Agent': USER_AGENT },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Wikipedia API responded ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

let fetcher: Fetcher = defaultFetcher;

/** Test hook: replace the HTTP layer and clear the cache. */
export function setPlacePhotoFetcherForTests(next: Fetcher | null): void {
  fetcher = next ?? defaultFetcher;
  cache = null;
  inflight = null;
}

function apiUrl(params: Record<string, string>): string {
  const qs = new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...params });
  return `${WIKI_API}?${qs.toString()}`;
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

// ---------------------------------------------------------------------------
// MediaWiki lookups
// ---------------------------------------------------------------------------

interface PageImagesResponse {
  query?: {
    normalized?: Array<{ from: string; to: string }>;
    redirects?: Array<{ from: string; to: string }>;
    pages?: Array<{ title: string; missing?: boolean; pageimage?: string }>;
  };
}

/** title -> free lead image file name (without "File:") */
async function lookupLeadImages(titles: string[]): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  for (const group of chunk(titles, 40)) {
    const data = (await fetcher(
      apiUrl({
        action: 'query',
        prop: 'pageimages',
        piprop: 'name',
        pilicense: 'free',
        redirects: '1',
        titles: group.join('|'),
      })
    )) as PageImagesResponse;

    const forward = new Map<string, string>();
    for (const n of data.query?.normalized ?? []) forward.set(n.from, n.to);
    for (const r of data.query?.redirects ?? []) forward.set(r.from, r.to);
    const resolve = (t: string) => {
      let cur = t;
      for (let i = 0; i < 4 && forward.has(cur); i++) cur = forward.get(cur)!;
      return cur;
    };

    const imageByFinalTitle = new Map<string, string>();
    for (const page of data.query?.pages ?? []) {
      if (!page.missing && page.pageimage) imageByFinalTitle.set(page.title, page.pageimage);
    }
    for (const t of group) {
      const file = imageByFinalTitle.get(resolve(t));
      if (file) result.set(t, file);
    }
  }
  return result;
}

interface ImageInfoResponse {
  query?: {
    normalized?: Array<{ from: string; to: string }>;
    pages?: Array<{
      title: string;
      imageinfo?: Array<{
        thumburl?: string;
        url?: string;
        descriptionurl?: string;
        extmetadata?: Record<string, { value?: string }>;
      }>;
    }>;
  };
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

const FREE_LICENSE = /^(CC0|CC BY|CC-BY|Public domain|PD|GFDL|FAL|Attribution)/i;

/** file name -> photo with attribution */
async function lookupImageInfo(files: string[]): Promise<Map<string, PlacePhoto>> {
  const result = new Map<string, PlacePhoto>();
  for (const group of chunk(files, 40)) {
    const fileTitles = group.map((f) => `File:${f}`);
    const data = (await fetcher(
      apiUrl({
        action: 'query',
        prop: 'imageinfo',
        iiprop: 'url|extmetadata',
        iiurlwidth: '1280',
        iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl',
        titles: fileTitles.join('|'),
      })
    )) as ImageInfoResponse;

    const normalizedBack = new Map<string, string>();
    for (const n of data.query?.normalized ?? []) normalizedBack.set(n.to, n.from);

    for (const page of data.query?.pages ?? []) {
      const info = page.imageinfo?.[0];
      const url = info?.thumburl || info?.url;
      if (!info || !url || !url.startsWith('https://upload.wikimedia.org/')) continue;
      const meta = info.extmetadata ?? {};
      const license = stripHtml(meta['LicenseShortName']?.value ?? '');
      if (!FREE_LICENSE.test(license)) continue;
      const originalTitle = normalizedBack.get(page.title) ?? page.title;
      const fileName = originalTitle.replace(/^File:/, '');
      result.set(fileName, {
        url,
        author: stripHtml(meta['Artist']?.value ?? '') || 'Wikimedia Commons contributor',
        license,
        licenseUrl: meta['LicenseUrl']?.value?.startsWith('https://') ? meta['LicenseUrl'].value : null,
        sourceUrl:
          info.descriptionurl && info.descriptionurl.startsWith('https://')
            ? info.descriptionurl
            : `https://commons.wikimedia.org/wiki/${encodeURIComponent(originalTitle)}`,
      });
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// Public API with caching
// ---------------------------------------------------------------------------

let cache: { value: PlacePhotosResponse; expiresAt: number } | null = null;
let inflight: Promise<PlacePhotosResponse> | null = null;

const ATTRIBUTION =
  'Photos from Wikimedia Commons, used under their free licences. Tap a photo credit for details.';

async function buildPlacePhotos(): Promise<PlacePhotosResponse> {
  const destRows = await db
    .select({ id: destinations.id, name: destinations.name })
    .from(destinations)
    .orderBy(asc(destinations.id));
  const attrRows = await db
    .select({ id: attractions.id, name: attractions.name })
    .from(attractions)
    .orderBy(asc(attractions.id));

  const allTitles = Array.from(
    new Set([...destRows, ...attrRows].flatMap((row) => wikiTitlesFor(row.name)))
  );
  const leadImages = await lookupLeadImages(allTitles);
  const photosByFile = await lookupImageInfo(Array.from(new Set(leadImages.values())));

  const pick = (name: string): PlacePhoto | null => {
    for (const title of wikiTitlesFor(name)) {
      const file = leadImages.get(title);
      const photo = file ? photosByFile.get(file) : undefined;
      if (photo) return photo;
    }
    return null;
  };

  const response: PlacePhotosResponse = { destinations: {}, attractions: {}, attribution: ATTRIBUTION };
  for (const d of destRows) {
    const photo = pick(d.name);
    if (photo) response.destinations[String(d.id)] = photo;
  }
  for (const a of attrRows) {
    const photo = pick(a.name);
    if (photo) response.attractions[String(a.id)] = photo;
  }
  return response;
}

export async function getPlacePhotos(): Promise<PlacePhotosResponse> {
  const now = Date.now();
  if (cache && cache.expiresAt > now) return cache.value;
  if (inflight) return inflight;

  inflight = buildPlacePhotos()
    .then((value) => {
      const found = Object.keys(value.destinations).length + Object.keys(value.attractions).length;
      cache = { value, expiresAt: Date.now() + (found > 0 ? SUCCESS_TTL_MS : FAILURE_TTL_MS) };
      return value;
    })
    .catch((err) => {
      console.warn('[photos] Could not load Wikimedia photos, using illustrations:', (err as Error).message);
      const empty: PlacePhotosResponse = { destinations: {}, attractions: {}, attribution: ATTRIBUTION };
      cache = { value: empty, expiresAt: Date.now() + FAILURE_TTL_MS };
      return empty;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

/** Clear cached photos (e.g. after an admin adds a destination). */
export function invalidatePlacePhotos(): void {
  cache = null;
}
