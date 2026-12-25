import React, { useState } from 'react';
import { Camera } from 'lucide-react';
import type { PlacePhoto } from '../../hooks/usePlacePhotos';

interface PlacePhotoImageProps {
  photo: PlacePhoto | null | undefined;
  alt: string;
  /** Shown when there is no photo or it fails to load (e.g. offline demo). */
  fallback: React.ReactNode;
  className?: string;
  imgClassName?: string;
  /** Show the photographer / licence credit over the photo. */
  showCredit?: boolean;
  creditPosition?: 'bottom-right' | 'bottom-left' | 'top-right';
  eager?: boolean;
}

/** Real photo with automatic fallback to the illustrated artwork. */
export const PlacePhotoImage: React.FC<PlacePhotoImageProps> = ({
  photo,
  alt,
  fallback,
  className = '',
  imgClassName = '',
  showCredit = false,
  creditPosition = 'bottom-right',
  eager = false,
}) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const usable = photo && photo.url !== failedUrl;

  if (!usable) return <>{fallback}</>;

  const pos =
    creditPosition === 'bottom-left'
      ? 'left-2 bottom-2'
      : creditPosition === 'top-right'
        ? 'right-2 top-2'
        : 'right-2 bottom-2';

  // Callers often pass "absolute inset-0"; only add "relative" when they don't,
  // otherwise the two position classes conflict and the photo collapses to 0px.
  const positioned = /(^|\s)(absolute|fixed)(\s|$)/.test(className) ? '' : 'relative';

  return (
    <div className={`${positioned} overflow-hidden ${className}`}>
      <img
        src={photo.url}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="strict-origin-when-cross-origin"
        onError={() => setFailedUrl(photo.url)}
        className={`absolute inset-0 w-full h-full object-cover ${imgClassName}`}
        draggable={false}
      />
      {showCredit && <PhotoCredit photo={photo} className={`absolute ${pos} z-20`} />}
    </div>
  );
};

/** Small "photo by X · licence" credit linking to the Commons file page. */
export const PhotoCredit: React.FC<{ photo: PlacePhoto; className?: string }> = ({
  photo,
  className = '',
}) => (
  <a
    href={photo.sourceUrl}
    target="_blank"
    rel="noopener noreferrer"
    onClick={(e) => e.stopPropagation()}
    onPointerDown={(e) => e.stopPropagation()}
    title={`Photo: ${photo.author} · ${photo.license} · Wikimedia Commons`}
    className={`inline-flex max-w-[70%] items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-sm hover:bg-black/70 ${className}`}
  >
    <Camera className="h-3 w-3 shrink-0" aria-hidden="true" />
    <span className="truncate">
      {photo.author} · {photo.license}
    </span>
  </a>
);
