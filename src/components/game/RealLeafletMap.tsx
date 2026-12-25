import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Compass, Minus, Plane, Plus } from 'lucide-react';
import type { DestinationWithProgressDTO } from '../../utils/authApi';

interface RealLeafletMapProps {
  destinations: DestinationWithProgressDTO[];
  selectedDestinationId: number | null;
  highlightedDestinationId?: number | null;
  flyToDestination: DestinationWithProgressDTO | null;
  onSelectDestination: (dest: DestinationWithProgressDTO) => void;
}

const PENINSULA_CENTER: L.LatLngExpression = [3.8, 101.8];
const PENINSULA_ZOOM = 7;
const BORNEO_CENTER: L.LatLngExpression = [3.8, 113.5];
const BORNEO_ZOOM = 6;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const RealLeafletMap: React.FC<RealLeafletMapProps> = ({
  destinations,
  selectedDestinationId,
  highlightedDestinationId = null,
  flyToDestination,
  onSelectDestination,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const initialFitDoneRef = useRef(false);
  const onSelectRef = useRef(onSelectDestination);
  onSelectRef.current = onSelectDestination;
  const [viewingBorneo, setViewingBorneo] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const malaysiaBounds = L.latLngBounds([0.3, 98.2], [8.0, 120.2]);

    const map = L.map(container, {
      center: PENINSULA_CENTER,
      zoom: PENINSULA_ZOOM,
      minZoom: 5,
      maxBounds: malaysiaBounds,
      maxBoundsViscosity: 1.0,
      zoomControl: false,
    });

    L.DomEvent.disableClickPropagation(container);
    L.DomEvent.disableScrollPropagation(container);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
      referrerPolicy: 'strict-origin-when-cross-origin',
    }).addTo(map);

    const handleMoveEnd = () => {
      setViewingBorneo(map.getCenter().lng >= 107.5);
    };
    map.on('moveend', handleMoveEnd);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    const rafId = window.requestAnimationFrame(() => {
      map.invalidateSize({ animate: false });
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.invalidateSize({ animate: false });
          })
        : null;
    resizeObserver?.observe(container);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      map.off('moveend', handleMoveEnd);
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      initialFitDoneRef.current = false;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    destinations.forEach((dest) => {
      const isSelected = dest.id === selectedDestinationId;
      const isHighlighted = !isSelected && dest.id === highlightedDestinationId;
      const isStamped = dest.stamped;
      const isLocked = !dest.unlocked;

      const safeName = escapeHtml(dest.name);
      const safeState = escapeHtml(dest.state);
      const pinBg = isLocked ? '#6b7280' : isStamped ? '#2f8f4e' : '#e2552d';
      const rippleColor = isLocked
        ? 'rgba(107,114,128,0.22)'
        : isStamped
          ? 'rgba(47,143,78,0.45)'
          : 'rgba(226,85,45,0.45)';
      const badgeSymbol = isLocked ? '🔒' : isStamped ? '★' : '✈';
      const statusLabel = isLocked
        ? 'Belum sampai'
        : isStamped
          ? 'Stamped'
          : `${dest.challengesSolved}/${dest.challengesTotal}`;
      const ariaState = isLocked
        ? `Locked — Belum sampai, requires ${dest.requiredStamps} stamp${dest.requiredStamps === 1 ? '' : 's'}`
        : isStamped
          ? 'Stamped'
          : 'Unstamped';

      const icon = L.divIcon({
        className: 'wanderquest-leaflet-pin',
        html: `
          <div role="button" aria-label="${safeName}, ${safeState}, ${ariaState}" style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-88%);cursor:pointer;${isLocked ? 'opacity:0.86;' : ''}">
            <div class="${isLocked ? '' : 'wq-pin-float'}" style="position:relative;display:flex;flex-direction:column;align-items:center;">
              ${isLocked ? '' : `<span class="wq-pin-ripple" style="position:absolute;bottom:-4px;width:24px;height:24px;border-radius:999px;background:${rippleColor};pointer-events:none;"></span>`}
              <div class="${isHighlighted ? 'wq-pin-recommended-pulse' : ''}" style="position:relative;z-index:2;background:${isHighlighted ? '#fff7db' : isLocked ? '#e9e3d5' : '#fbf4e4'};border:1px solid ${isHighlighted ? '#e8a317' : 'rgba(29,36,51,0.14)'};border-radius:999px;padding:4px 11px 4px 5px;box-shadow:0 6px 16px -6px rgba(29,36,51,0.45);white-space:nowrap;font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;font-size:13px;color:${isLocked ? '#4b5563' : '#1d2433'};display:flex;align-items:center;gap:6px;${
                isSelected ? 'outline:3px solid #e8a317;' : ''
              }">
                <span style="display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:999px;background:${pinBg};color:#fbf4e4;font-size:11px;border:2px solid #ffffff;">${badgeSymbol}</span>
                <span>${safeName}</span>
              </div>
              <div style="position:relative;z-index:2;margin-top:2px;background:${
                isLocked ? '#d1d5db' : isStamped ? '#e8a317' : '#fbf4e4'
              };color:#1d2433;border:none;border-radius:999px;padding:1px 8px;box-shadow:0 2px 6px -2px rgba(29,36,51,0.35);font-family:'Inter',sans-serif;font-weight:800;font-size:10px;white-space:nowrap;">
                ${statusLabel}
              </div>
              <div style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid #1d2433;margin-top:1px;"></div>
            </div>
          </div>
        `,
        iconSize: [0, 0],
      });

      const marker = L.marker([dest.latitude, dest.longitude], { icon });
      marker.on('click', () => {
        onSelectRef.current(dest);
      });
      marker.addTo(group);
    });

    if (destinations.length > 0 && !initialFitDoneRef.current) {
      map.setView(PENINSULA_CENTER, PENINSULA_ZOOM, { animate: false });
      initialFitDoneRef.current = true;
    }
  }, [destinations, selectedDestinationId, highlightedDestinationId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !flyToDestination) return;
    map.flyTo([flyToDestination.latitude, flyToDestination.longitude], 12, {
      duration: 1.05,
      easeLinearity: 0.25,
    });
  }, [flyToDestination]);

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo(PENINSULA_CENTER, PENINSULA_ZOOM, { duration: 0.7 });
  };

  const handleToggleRegion = () => {
    const map = mapRef.current;
    if (!map) return;
    if (viewingBorneo) {
      map.flyTo(PENINSULA_CENTER, PENINSULA_ZOOM, { duration: 1.05 });
    } else {
      map.flyTo(BORNEO_CENTER, BORNEO_ZOOM, { duration: 1.1 });
    }
  };

  return (
    <div className="relative w-full h-full min-h-[420px] overflow-hidden overscroll-none touch-none">
      <div
        ref={containerRef}
        className="w-full h-full min-h-[420px] z-0 overflow-hidden overscroll-none touch-none"
        aria-label="Interactive OpenStreetMap of Malaysia destinations"
      />

      {/* Fly to Borneo / Peninsula Button */}
      <div className="absolute bottom-4 left-4 z-[400]">
        <button
          type="button"
          onClick={handleToggleRegion}
          aria-label={
            viewingBorneo
              ? 'Fly back to Peninsular Malaysia'
              : 'Fly to Borneo (Sabah and Sarawak)'
          }
          className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[#1d2433]/15 bg-[#0f7c8c] text-[#fbf4e4] font-display font-extrabold text-sm shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] hover:bg-[#138fa1] active:translate-y-[1px] active:shadow-[0_1px_3px_rgba(29,36,51,0.12)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a317]"
        >
          <Plane className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{viewingBorneo ? 'Back to Peninsula' : 'Fly to Borneo'}</span>
        </button>
      </div>

      {/* Custom Map Zoom & Reset Controls */}
      <div className="absolute bottom-7 right-4 z-[400] flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn()}
          aria-label="Zoom in map"
          className="w-10 h-10 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] text-[#1d2433] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] hover:bg-[#fff9ec] active:translate-y-[1px] active:shadow-[0_1px_3px_rgba(29,36,51,0.12)] flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut()}
          aria-label="Zoom out map"
          className="w-10 h-10 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] text-[#1d2433] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] hover:bg-[#fff9ec] active:translate-y-[1px] active:shadow-[0_1px_3px_rgba(29,36,51,0.12)] flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          aria-label="Reset Malaysia map view"
          title="Return to Peninsular Malaysia"
          className="w-10 h-10 rounded-xl border border-[#1d2433]/15 bg-[#e8a317] text-[#1d2433] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] hover:bg-[#f2b22e] active:translate-y-[1px] active:shadow-[0_1px_3px_rgba(29,36,51,0.12)] flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
        >
          <Compass className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
