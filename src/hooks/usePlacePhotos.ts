import { useEffect, useState } from 'react';

export interface PlacePhoto {
  url: string;
  author: string;
  license: string;
  licenseUrl: string | null;
  sourceUrl: string;
}

export interface PlacePhotos {
  destinations: Record<string, PlacePhoto>;
  attractions: Record<string, PlacePhoto>;
  attribution: string;
}

const EMPTY: PlacePhotos = { destinations: {}, attractions: {}, attribution: '' };

// One request per page load, shared by every component.
let cached: PlacePhotos | null = null;
let pending: Promise<PlacePhotos> | null = null;

function loadPlacePhotos(): Promise<PlacePhotos> {
  if (cached) return Promise.resolve(cached);
  if (!pending) {
    pending = fetch('/api/place-photos', { credentials: 'include' })
      .then((res) => (res.ok ? (res.json() as Promise<PlacePhotos>) : EMPTY))
      .catch(() => EMPTY)
      .then((data) => {
        cached = data;
        return data;
      });
  }
  return pending;
}

/**
 * Real photos (Wikimedia Commons) for destinations and attractions.
 * Returns empty maps while loading or offline, so callers fall back to illustrations.
 */
export function usePlacePhotos(): PlacePhotos {
  const [photos, setPhotos] = useState<PlacePhotos>(cached ?? EMPTY);
  useEffect(() => {
    let alive = true;
    void loadPlacePhotos().then((data) => {
      if (alive) setPhotos(data);
    });
    return () => {
      alive = false;
    };
  }, []);
  return photos;
}
