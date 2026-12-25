import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import type { LandmarkId } from '../../data/travelData';
import type { AttractionHotspotDTO } from '../../utils/authApi';
import { LandmarkIllustration } from '../art';
import {
  MELAKA_DECOYS_BY_SCENE,
  MelakaSceneBackdrop,
  MelakaSceneForeground,
  resolveMelakaSceneKey,
  type SceneDecoySpot,
} from './MelakaScenes';
import {
  EXTRA_DECOYS_BY_SCENE,
  ExtraSceneBackdrop,
  ExtraSceneForeground,
  resolveExtraSceneKey,
} from './CityScenes';
import {
  NEW_CITY_DECOYS_BY_SCENE,
  NewCitySceneBackdrop,
  NewCitySceneForeground,
  resolveNewCitySceneKey,
} from './NewCityScenes';
import {
  EAST_COAST_BORNEO_DECOYS,
  EastCoastBorneoSceneBackdrop,
  EastCoastBorneoSceneForeground,
  resolveEastCoastBorneoSceneKey,
} from './EastCoastBorneoScenes';
import type { PlacePhoto } from '../../hooks/usePlacePhotos';
import { PhotoCredit } from '../ui/PlacePhotoImage';

export const SCENE_WIDTH = 1600;
export const SCENE_HEIGHT = 400;

interface HiddenObjectSceneProps {
  attractionId: number;
  attractionName: string;
  destinationName: string;
  illustrationId: LandmarkId;
  skyGradient: string;
  isNight: boolean;
  hotspots: AttractionHotspotDTO[];
  findingHotspotId: number | null;
  hintDirection: 'left' | 'centre' | 'right' | null;
  onFindHotspot: (hotspotId: number) => void;
  onDecoyClick: () => void;
  disabled?: boolean;
  celebrating?: boolean;
  replayFoundIds?: number[] | null;
  /** Real photo backdrop (Wikimedia Commons); falls back to the illustrated scene. */
  scenePhoto?: PlacePhoto | null;
}

type HiddenObjectKind =
  | 'lantern'
  | 'spire'
  | 'urn'
  | 'bell'
  | 'monkey'
  | 'telescope'
  | 'bat'
  | 'kopi'
  | 'tile'
  | 'emblem'
  | 'block'
  | 'banyan'
  | 'weathercock'
  | 'pinwheel'
  | 'fountain'
  | 'tingkat'
  | 'dragon'
  | 'clogs'
  | 'bearing'
  | 'star'
  | 'pool'
  | 'flagpole'
  | 'dome'
  | 'clock'
  | 'bridge'
  | 'gasing'
  | 'hornbill'
  | 'cannonball'
  | 'crest'
  | 'spyglass'
  | 'pigeon'
  | 'cendol'
  | 'jade-lantern'
  | 'sampan'
  | 'coin'
  | 'durian'
  | 'bike-bell'
  | 'wau'
  | 'turtle'
  | 'lotus'
  | 'langur'
  | 'ticket'
  | 'binoculars'
  | 'firefly'
  | 'paper-boat'
  | 'owl'
  | 'macaque'
  | 'mango'
  | 'cricket-ball'
  | 'pocket-watch'
  | 'sun-hat'
  | 'swallow'
  | 'seashell'
  | 'starfish'
  | 'coconut'
  | 'mangrove-seed'
  | 'crab'
  | 'paddle'
  | 'tin-ingot'
  | 'parasol'
  | 'trowel'
  | 'brass-key'
  | 'rubber-cup'
  | 'butterfly'
  | 'pebble-obj'
  | 'hibiscus'
  | 'tea-basket'
  | 'teapot'
  | 'pitcher-plant'
  | 'orchid'
  | 'compass-obj'
  | 'strawberry'
  | 'watering-can'
  | 'berry-crate'
  | 'batik'
  | 'keropok'
  | 'egret'
  | 'coral'
  | 'snorkel'
  | 'clownfish'
  | 'buoy'
  | 'cat-figurine'
  | 'pepper'
  | 'sape'
  | 'banana'
  | 'feather'
  | 'charm';

function resolveObjectKind(label: string): HiddenObjectKind {
  const lower = label.toLowerCase();
  if (lower.includes('cannonball')) return 'cannonball';
  if (lower.includes('crest')) return 'crest';
  if (lower.includes('spyglass')) return 'spyglass';
  if (lower.includes('pigeon')) return 'pigeon';
  if (lower.includes('cendol')) return 'cendol';
  if (lower.includes('jade') && lower.includes('lantern')) return 'jade-lantern';
  if (lower.includes('sampan')) return 'sampan';
  if (lower.includes('coin')) return 'coin';
  if (lower.includes('durian')) return 'durian';
  if (lower.includes('bicycle bell')) return 'bike-bell';
  if (lower.includes('wau') || lower.includes('kite')) return 'wau';
  if (lower.includes('turtle')) return 'turtle';
  if (lower.includes('lotus')) return 'lotus';
  if (lower.includes('dusky leaf')) return 'langur';
  if (lower.includes('ticket')) return 'ticket';
  if (lower.includes('binoculars')) return 'binoculars';
  if (lower.includes('firefly')) return 'firefly';
  if (lower.includes('paper boat')) return 'paper-boat';
  if (lower.includes('owl')) return 'owl';
  if (lower.includes('macaque')) return 'macaque';
  if (lower.includes('mango')) return 'mango';
  if (lower.includes('cricket ball')) return 'cricket-ball';
  if (lower.includes('pocket watch')) return 'pocket-watch';
  if (lower.includes('sun hat')) return 'sun-hat';
  if (lower.includes('swallow')) return 'swallow';
  if (lower.includes('seashell')) return 'seashell';
  if (lower.includes('starfish')) return 'starfish';
  if (lower.includes('coconut')) return 'coconut';
  if (lower.includes('mangrove seed')) return 'mangrove-seed';
  if (lower.includes('crab')) return 'crab';
  if (lower.includes('paddle')) return 'paddle';
  if (lower.includes('tin ingot')) return 'tin-ingot';
  if (lower.includes('parasol')) return 'parasol';
  if (lower.includes('trowel')) return 'trowel';
  if (lower.includes('brass key')) return 'brass-key';
  if (lower.includes('rubber sap')) return 'rubber-cup';
  if (lower.includes('butterfly')) return 'butterfly';
  if (lower.includes('river pebble')) return 'pebble-obj';
  if (lower.includes('hibiscus')) return 'hibiscus';
  if (lower.includes('tea basket')) return 'tea-basket';
  if (lower.includes('teapot')) return 'teapot';
  if (lower.includes('pitcher plant')) return 'pitcher-plant';
  if (lower.includes('orchid')) return 'orchid';
  if (lower.includes('compass')) return 'compass-obj';
  if (lower.includes('strawberry')) return 'strawberry';
  if (lower.includes('watering can')) return 'watering-can';
  if (lower.includes('berry crate')) return 'berry-crate';
  if (lower.includes('songket') || lower.includes('batik') || lower.includes('pua cloth')) return 'batik';
  if (lower.includes('keropok')) return 'keropok';
  if (lower.includes('egret')) return 'egret';
  if (lower.includes('coral')) return 'coral';
  if (lower.includes('snorkel')) return 'snorkel';
  if (lower.includes('rhododendron')) return 'hibiscus';
  if (lower.includes('trail sign')) return 'ticket';
  if (lower.includes('mountain hawk')) return 'hornbill';
  if (lower.includes('clownfish')) return 'clownfish';
  if (lower.includes('flip-flop')) return 'clogs';
  if (lower.includes('buoy')) return 'buoy';
  if (lower.includes('bamboo hat')) return 'sun-hat';
  if (lower.includes('kettle')) return 'teapot';
  if (lower.includes('river boat') || lower.includes('river taxi')) return 'sampan';
  if (lower.includes('cat figurine')) return 'cat-figurine';
  if (lower.includes('peppercorn')) return 'pepper';
  if (lower.includes('sape')) return 'sape';
  if (lower.includes('rattan basket')) return 'tea-basket';
  if (lower.includes('banana')) return 'banana';
  if (lower.includes('feather')) return 'feather';
  if (lower.includes('lantern')) return 'lantern';
  if (lower.includes('spire')) return 'spire';
  if (lower.includes('urn') || lower.includes('incense')) return 'urn';
  if (lower.includes('bell')) return 'bell';
  if (lower.includes('monkey') || lower.includes('langur')) return 'monkey';
  if (lower.includes('telescope')) return 'telescope';
  if (lower.includes('bat') || lower.includes('vent')) return 'bat';
  if (lower.includes('kopi') || lower.includes('cup')) return 'kopi';
  if (lower.includes('tile') || lower.includes('majolica')) return 'tile';
  if (lower.includes('voc') || lower.includes('relief') || lower.includes('carving')) return 'emblem';
  if (lower.includes('laterite') || lower.includes('block')) return 'block';
  if (lower.includes('banyan') || lower.includes('root')) return 'banyan';
  if (lower.includes('weathercock')) return 'weathercock';
  if (lower.includes('pinwheel')) return 'pinwheel';
  if (lower.includes('fountain')) return 'fountain';
  if (lower.includes('tingkat') || lower.includes('carrier')) return 'tingkat';
  if (lower.includes('dragon')) return 'dragon';
  if (lower.includes('clog') || lower.includes('terompah')) return 'clogs';
  if (lower.includes('bearing') || lower.includes('skybridge')) return 'bearing';
  if (lower.includes('star')) return 'star';
  if (lower.includes('pool') || lower.includes('symphony')) return 'pool';
  if (lower.includes('flagpole')) return 'flagpole';
  if (lower.includes('dome')) return 'dome';
  if (lower.includes('clock')) return 'clock';
  if (lower.includes('bridge') || lower.includes('canopy')) return 'bridge';
  if (lower.includes('gasing') || lower.includes('top')) return 'gasing';
  if (lower.includes('hornbill') || lower.includes('bird')) return 'hornbill';
  return 'charm';
}

function mapHotspotToSceneCoords(pitch: number, yaw: number): { x: number; y: number } {
  const clampedYaw = Math.max(-125, Math.min(125, yaw));
  const clampedPitch = Math.max(-28, Math.min(28, pitch));
  const x = Math.round(SCENE_WIDTH * (0.5 + (clampedYaw / 125) * 0.42));
  const y = Math.round(SCENE_HEIGHT * (0.54 - (clampedPitch / 28) * 0.34));
  return {
    x: Math.max(85, Math.min(SCENE_WIDTH - 85, x)),
    y: Math.max(66, Math.min(SCENE_HEIGHT - 54, y)),
  };
}

const HiddenObjectGlyph: React.FC<{ kind: HiddenObjectKind; found: boolean }> = ({
  kind,
  found,
}) => {
  const stroke = found ? '#fbf4e4' : '#3a342a';
  switch (kind) {
    case 'cannonball':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#3a3d42" stroke={stroke} strokeWidth="1.5" />
          <circle cx="9" cy="8.5" r="2.6" fill="#7c828c" opacity="0.65" />
          <circle cx="15" cy="15" r="1.4" fill="#232629" opacity="0.55" />
        </svg>
      );
    case 'crest':
      return (
        <svg width="26" height="28" viewBox="0 0 26 28" aria-hidden="true">
          <path d="M5 4 H21 V15 Q21 22 13 26 Q5 22 5 15 Z" fill="#a5573c" stroke={stroke} strokeWidth="1.4" />
          <path d="M13 7 V22 M8 13 H18" stroke="#c9805b" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="13" cy="13" r="2.2" fill="#d99a74" />
        </svg>
      );
    case 'spyglass':
      return (
        <svg width="28" height="22" viewBox="0 0 28 22" aria-hidden="true">
          <g transform="rotate(-18 14 11)">
            <rect x="2" y="8" width="9" height="6" rx="1" fill="#8f6c3d" stroke={stroke} strokeWidth="1.2" />
            <rect x="10" y="7" width="8" height="8" rx="1" fill="#a87f47" stroke={stroke} strokeWidth="1.2" />
            <rect x="17" y="5.5" width="9" height="11" rx="1.5" fill="#bc9254" stroke={stroke} strokeWidth="1.3" />
            <line x1="25" y1="6.5" x2="25" y2="15.5" stroke="#8fd3f4" strokeWidth="1.6" opacity="0.7" />
          </g>
        </svg>
      );
    case 'pigeon':
      return (
        <svg width="26" height="24" viewBox="0 0 26 24" aria-hidden="true">
          <ellipse cx="12" cy="15" rx="8" ry="5.5" fill="#9ea6ad" stroke={stroke} strokeWidth="1.2" />
          <circle cx="18" cy="9" r="3.8" fill="#8b949c" stroke={stroke} strokeWidth="1.2" />
          <polygon points="21.5,8.5 25,10 21.5,11.2" fill="#d99d4a" />
          <circle cx="19" cy="8.5" r="0.9" fill="#1d2433" />
          <path d="M4 16 L1 19 L6 18 Z" fill="#6f777f" />
          <path d="M9 13 Q13 11 15 16" fill="none" stroke="#6f777f" strokeWidth="1.4" />
        </svg>
      );
    case 'cendol':
      return (
        <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
          <path d="M3 12 H25 Q23 22 14 22 Q5 22 3 12 Z" fill="#cbb692" stroke={stroke} strokeWidth="1.3" />
          <path d="M5 12 Q14 3 23 12 Z" fill="#e6dcc6" stroke={stroke} strokeWidth="1" />
          <path d="M8 10 Q11 7 13 11 M15 9 Q17 6 19 10" fill="none" stroke="#478c4b" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M11 8 Q14 12 18 8" fill="none" stroke="#6e3a1a" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
    case 'jade-lantern':
      return (
        <svg width="26" height="30" viewBox="0 0 26 30" aria-hidden="true">
          <line x1="13" y1="0" x2="13" y2="5" stroke="#1d2433" strokeWidth="1.4" />
          <ellipse cx="13" cy="14" rx="8.5" ry="9.5" fill="#4f9b7e" stroke={stroke} strokeWidth="1.3" />
          <ellipse cx="13" cy="14" rx="4.2" ry="9" fill="none" stroke="#a6e0c2" strokeWidth="1" opacity="0.85" />
          <rect x="8.5" y="4" width="9" height="2.6" rx="1" fill="#c99a3f" stroke={stroke} strokeWidth="1" />
          <rect x="8.5" y="22.5" width="9" height="2.6" rx="1" fill="#c99a3f" stroke={stroke} strokeWidth="1" />
          <line x1="13" y1="25" x2="13" y2="29.5" stroke="#d4aa4c" strokeWidth="1.6" />
        </svg>
      );
    case 'sampan':
      return (
        <svg width="32" height="20" viewBox="0 0 32 20" aria-hidden="true">
          <path d="M2 10 Q16 19 30 9 L26 15 Q16 18 6 15 Z" fill="#6b4428" stroke={stroke} strokeWidth="1.2" />
          <path d="M9 11 Q16 5 23 11 Z" fill="#9c7246" stroke={stroke} strokeWidth="1" opacity="0.92" />
          <circle cx="25" cy="9.5" r="1.4" fill="#ffe184" opacity="0.8" />
        </svg>
      );
    case 'coin':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="#c27a3d" stroke={stroke} strokeWidth="1.3" />
          <circle cx="12" cy="12" r="5.5" fill="none" stroke="#f0c88c" strokeWidth="1.1" opacity="0.75" />
          <rect x="10.2" y="10.2" width="3.6" height="3.6" fill="#7d4a21" />
        </svg>
      );
    case 'durian':
      return (
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <ellipse cx="13" cy="14" rx="8.5" ry="9" fill="#8b9647" stroke={stroke} strokeWidth="1.2" />
          <path d="M13 5 L15 2 L16 5 M21 10 L24 11 L21 13 M19 21 L21 23 L17 22 M7 21 L5 23 L9 22 M5 10 L2 11 L5 13 M13 23 L14 25 L12 25" stroke="#5b6628" strokeWidth="1.4" fill="#6f7a34" strokeLinejoin="round" />
          <line x1="13" y1="5" x2="13" y2="2" stroke="#5e4324" strokeWidth="2" strokeLinecap="round" />
          <circle cx="11" cy="12" r="1.2" fill="#b6c26b" opacity="0.65" />
          <circle cx="15.5" cy="15.5" r="1.2" fill="#5e692c" opacity="0.55" />
        </svg>
      );
    case 'bike-bell':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 14 A7 7 0 0 1 19 14 Z" fill="#c79e54" stroke={stroke} strokeWidth="1.3" />
          <rect x="4" y="14" width="16" height="3" rx="1" fill="#6e5a3a" stroke={stroke} strokeWidth="1" />
          <circle cx="12" cy="6.5" r="1.6" fill="#d9ba73" stroke={stroke} strokeWidth="0.9" />
          <path d="M19 15 L22 13" stroke="#544938" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'wau':
      return (
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
          <path d="M14 2 L19 10 L26 12 Q21 17 14 16 Q7 17 2 12 L9 10 Z" fill="#d97254" stroke={stroke} strokeWidth="1.1" />
          <path d="M7 18 Q14 26 21 18 Q17 21 14 19 Q11 21 7 18 Z" fill="#e8b85a" stroke={stroke} strokeWidth="1.1" />
          <line x1="14" y1="3" x2="14" y2="21" stroke="#4f3524" strokeWidth="1" />
          <circle cx="14" cy="11" r="2.2" fill="#fbf4e4" opacity="0.85" />
        </svg>
      );
    case 'turtle':
      return (
        <svg width="28" height="22" viewBox="0 0 28 22" aria-hidden="true">
          <ellipse cx="13" cy="12" rx="8.5" ry="6" fill="#4f6e49" stroke={stroke} strokeWidth="1.2" />
          <path d="M8 10 Q13 7 18 10 M10 14 Q13 16 16 14" fill="none" stroke="#85a373" strokeWidth="1" opacity="0.8" />
          <circle cx="23" cy="11" r="2.8" fill="#68855b" stroke={stroke} strokeWidth="1.1" />
          <circle cx="24" cy="10.4" r="0.7" fill="#1d2433" />
          <ellipse cx="7" cy="17.5" rx="2.5" ry="1.5" fill="#5e7852" />
          <ellipse cx="18" cy="17.5" rx="2.5" ry="1.5" fill="#5e7852" />
        </svg>
      );
    case 'lotus':
      return (
        <svg width="28" height="22" viewBox="0 0 28 22" aria-hidden="true">
          <ellipse cx="14" cy="17.5" rx="11" ry="3.2" fill="#3f854d" stroke={stroke} strokeWidth="0.9" opacity="0.85" />
          <path d="M14 4 Q19 10 16 16 Q14 14 12 16 Q9 10 14 4 Z" fill="#e695b3" stroke={stroke} strokeWidth="1" />
          <path d="M7 10 Q11 11 12 16 Q8 16 7 10 Z" fill="#d47b9c" stroke={stroke} strokeWidth="0.9" />
          <path d="M21 10 Q17 11 16 16 Q20 16 21 10 Z" fill="#d47b9c" stroke={stroke} strokeWidth="0.9" />
          <circle cx="14" cy="13.5" r="2" fill="#f2cf5c" />
        </svg>
      );
    case 'langur':
      return (
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
          <path d="M8 18 Q2 21 4 26" fill="none" stroke="#3f464d" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="14" cy="18" rx="6.5" ry="7.2" fill="#464d54" stroke={stroke} strokeWidth="1.2" />
          <circle cx="14" cy="9.5" r="5.5" fill="#3a4047" stroke={stroke} strokeWidth="1.2" />
          <circle cx="11.8" cy="9" r="2.2" fill="#f0f2f0" />
          <circle cx="16.2" cy="9" r="2.2" fill="#f0f2f0" />
          <circle cx="11.8" cy="9" r="0.9" fill="#1d2433" />
          <circle cx="16.2" cy="9" r="0.9" fill="#1d2433" />
        </svg>
      );
    case 'ticket':
      return (
        <svg width="28" height="20" viewBox="0 0 28 20" aria-hidden="true">
          <g transform="rotate(-10 14 10)">
            <path d="M3 5 H25 V8.2 A1.8 1.8 0 0 0 25 11.8 V15 H3 V11.8 A1.8 1.8 0 0 0 3 8.2 Z" fill="#c79e54" stroke={stroke} strokeWidth="1.2" />
            <line x1="9" y1="6" x2="9" y2="14" stroke="#7d5d2b" strokeWidth="1" strokeDasharray="1.8 1.4" />
            <rect x="12" y="8.5" width="9" height="3" rx="0.8" fill="#8f6b32" opacity="0.6" />
          </g>
        </svg>
      );
    case 'binoculars':
      return (
        <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
          <rect x="3" y="8" width="9" height="12" rx="3" fill="#4f565e" stroke={stroke} strokeWidth="1.2" />
          <rect x="16" y="8" width="9" height="12" rx="3" fill="#4f565e" stroke={stroke} strokeWidth="1.2" />
          <rect x="10" y="11" width="8" height="4" fill="#3a3f45" />
          <circle cx="7.5" cy="18" r="2.2" fill="#86b7cc" opacity="0.85" />
          <circle cx="20.5" cy="18" r="2.2" fill="#86b7cc" opacity="0.85" />
        </svg>
      );
    case 'firefly':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <ellipse cx="9" cy="9" rx="5" ry="2.4" transform="rotate(-28 9 9)" fill="#c9e2ed" opacity="0.58" />
          <ellipse cx="15" cy="9" rx="5" ry="2.4" transform="rotate(28 15 9)" fill="#c9e2ed" opacity="0.58" />
          <ellipse cx="12" cy="12" rx="2.6" ry="4" fill="#2c333b" stroke={stroke} strokeWidth="0.9" />
          <circle cx="12" cy="16" r="3.2" fill="#e8d66b" opacity="0.92" />
        </svg>
      );
    case 'paper-boat':
      return (
        <svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true">
          <polygon points="15,4 9,13 21,13" fill="#dde4e8" stroke={stroke} strokeWidth="1" />
          <polygon points="2,12 28,12 23,19 7,19" fill="#c7cfd4" stroke={stroke} strokeWidth="1.1" />
          <line x1="15" y1="4" x2="15" y2="19" stroke="#9aa3a8" strokeWidth="0.9" />
        </svg>
      );
    case 'owl':
      return (
        <svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true">
          <polygon points="6,8 8,3 11,7" fill="#4f4338" stroke={stroke} strokeWidth="0.9" />
          <polygon points="18,8 16,3 13,7" fill="#4f4338" stroke={stroke} strokeWidth="0.9" />
          <ellipse cx="12" cy="16" rx="7.5" ry="9" fill="#5e4f41" stroke={stroke} strokeWidth="1.2" />
          <circle cx="9.2" cy="12" r="2.6" fill="#d9c68a" />
          <circle cx="14.8" cy="12" r="2.6" fill="#d9c68a" />
          <circle cx="9.2" cy="12" r="1.1" fill="#1d2433" />
          <circle cx="14.8" cy="12" r="1.1" fill="#1d2433" />
          <polygon points="11,14 13,14 12,16.5" fill="#c4913f" />
        </svg>
      );
    case 'macaque':
      return (
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
          <path d="M9 19 Q2 24 5 27" fill="none" stroke="#856547" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="14" cy="18" rx="6.2" ry="6.8" fill="#8f6c4a" stroke={stroke} strokeWidth="1.2" />
          <circle cx="14" cy="9.5" r="5.4" fill="#9c7752" stroke={stroke} strokeWidth="1.2" />
          <ellipse cx="14" cy="10.8" rx="3.8" ry="3.2" fill="#d9bd9c" />
          <circle cx="12.4" cy="9.6" r="0.9" fill="#1d2433" />
          <circle cx="15.6" cy="9.6" r="0.9" fill="#1d2433" />
          <circle cx="8.6" cy="9.5" r="1.8" fill="#c49f78" stroke={stroke} strokeWidth="0.9" />
          <circle cx="19.4" cy="9.5" r="1.8" fill="#c49f78" stroke={stroke} strokeWidth="0.9" />
        </svg>
      );
    case 'mango':
      return (
        <svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true">
          <path d="M6 12 Q6 5 15 6 Q22 7 21 13 Q20 19 12 18 Q6 17 6 12 Z" fill="#d9a13b" stroke={stroke} strokeWidth="1.2" />
          <path d="M12 6 Q15 2 19 3 Q16 7 12 6 Z" fill="#4c8c42" stroke={stroke} strokeWidth="0.9" />
          <ellipse cx="12" cy="10" rx="3" ry="1.3" fill="#f2cf78" opacity="0.7" />
        </svg>
      );
    case 'cricket-ball':
      return (
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
          <circle cx="11" cy="11" r="8" fill="#9c3832" stroke={stroke} strokeWidth="1.3" />
          <path d="M5 7 Q11 11 17 15" fill="none" stroke="#e6d6bc" strokeWidth="1.2" strokeDasharray="1.8 1.5" />
          <circle cx="8.5" cy="8.5" r="1.6" fill="#d16c66" opacity="0.45" />
        </svg>
      );
    case 'pocket-watch':
      return (
        <svg width="24" height="26" viewBox="0 0 24 26" aria-hidden="true">
          <circle cx="12" cy="4.5" r="2.2" fill="none" stroke="#b59045" strokeWidth="1.3" />
          <rect x="10.2" y="6" width="3.6" height="2.4" rx="0.6" fill="#a8843c" />
          <circle cx="12" cy="16" r="8" fill="#bfa05c" stroke={stroke} strokeWidth="1.3" />
          <circle cx="12" cy="16" r="5.8" fill="#ebe2cf" stroke="#856832" strokeWidth="0.9" />
          <line x1="12" y1="16" x2="12" y2="12.2" stroke="#1d2433" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="12" y1="16" x2="14.8" y2="16.8" stroke="#1d2433" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    case 'sun-hat':
      return (
        <svg width="28" height="20" viewBox="0 0 28 20" aria-hidden="true">
          <ellipse cx="14" cy="13" rx="12" ry="4" fill="#d9be8b" stroke={stroke} strokeWidth="1.1" />
          <path d="M7 12 Q8 4 14 4 Q20 4 21 12 Z" fill="#ccb07c" stroke={stroke} strokeWidth="1.1" />
          <path d="M8 10 Q14 12 20 10" fill="none" stroke="#9e533c" strokeWidth="1.8" />
        </svg>
      );
    case 'swallow':
      return (
        <svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true">
          <path d="M3 12 Q9 5 14 11 Q19 5 24 12 Q18 11 14 15 Q9 11 3 12 Z" fill="#3a4a5e" stroke={stroke} strokeWidth="1" />
          <circle cx="15" cy="9" r="1" fill="#e8e8e8" />
        </svg>
      );
    case 'seashell':
      return (
        <svg width="24" height="22" viewBox="0 0 24 22" aria-hidden="true">
          <path d="M4 16 Q5 5 12 4 Q19 5 20 16 L12 19 Z" fill="#e8d0b5" stroke={stroke} strokeWidth="1.1" />
          <path d="M12 4 V19 M8 8 L12 18 M16 8 L12 18" stroke="#b09274" strokeWidth="0.9" />
        </svg>
      );
    case 'starfish':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <polygon points="12,3 14.6,9 21,9.6 16,14 17.5,20.5 12,17 6.5,20.5 8,14 3,9.6 9.4,9" fill="#d16e54" stroke={stroke} strokeWidth="1.1" />
        </svg>
      );
    case 'coconut':
      return (
        <svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true">
          <line x1="14" y1="3" x2="18" y2="11" stroke="#c95b42" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="17" r="8" fill="#6b9454" stroke={stroke} strokeWidth="1.2" />
          <ellipse cx="12" cy="11" rx="5" ry="2" fill="#e6dcc6" stroke={stroke} strokeWidth="0.9" />
        </svg>
      );
    case 'mangrove-seed':
      return (
        <svg width="28" height="20" viewBox="0 0 28 20" aria-hidden="true">
          <path d="M4 14 Q14 8 24 6" stroke="#5e7840" strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="22" cy="6" rx="3" ry="1.8" fill="#465e2e" />
        </svg>
      );
    case 'crab':
      return (
        <svg width="26" height="20" viewBox="0 0 26 20" aria-hidden="true">
          <ellipse cx="13" cy="12" rx="6.5" ry="4.5" fill="#b3543b" stroke={stroke} strokeWidth="1.1" />
          <path d="M6 10 Q3 6 6 5 M20 10 Q23 6 20 5" fill="none" stroke="#b3543b" strokeWidth="2" strokeLinecap="round" />
          <path d="M7 15 L4 18 M19 15 L22 18" stroke="#853c2a" strokeWidth="1.4" />
        </svg>
      );
    case 'paddle':
      return (
        <svg width="30" height="20" viewBox="0 0 30 20" aria-hidden="true">
          <line x1="3" y1="15" x2="21" y2="6" stroke="#7d5330" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="23" cy="5.5" rx="5.5" ry="3" transform="rotate(-24 23 5.5)" fill="#9c6c42" stroke={stroke} strokeWidth="1.1" />
        </svg>
      );
    case 'tin-ingot':
      return (
        <svg width="28" height="20" viewBox="0 0 28 20" aria-hidden="true">
          <polygon points="5,15 8,7 20,7 23,15" fill="#9ea8b0" stroke={stroke} strokeWidth="1.2" />
          <line x1="9" y1="9.5" x2="19" y2="9.5" stroke="#e2e8ed" strokeWidth="1.3" opacity="0.7" />
        </svg>
      );
    case 'parasol':
      return (
        <svg width="28" height="26" viewBox="0 0 28 26" aria-hidden="true">
          <path d="M3 14 Q14 2 25 14 Z" fill="#d97254" stroke={stroke} strokeWidth="1.1" />
          <path d="M9 14 Q14 5 19 14" fill="none" stroke="#f5d9a4" strokeWidth="1" />
          <line x1="14" y1="14" x2="14" y2="23" stroke="#5c4128" strokeWidth="1.6" />
        </svg>
      );
    case 'trowel':
      return (
        <svg width="28" height="22" viewBox="0 0 28 22" aria-hidden="true">
          <rect x="2" y="10" width="9" height="4" rx="1.5" fill="#6b4829" stroke={stroke} strokeWidth="1" />
          <polygon points="12,12 26,6 22,18" fill="#8f969c" stroke={stroke} strokeWidth="1.1" />
        </svg>
      );
    case 'brass-key':
      return (
        <svg width="28" height="20" viewBox="0 0 28 20" aria-hidden="true">
          <circle cx="7" cy="10" r="4.5" fill="none" stroke="#b89342" strokeWidth="2.2" />
          <line x1="11.5" y1="10" x2="25" y2="10" stroke="#b89342" strokeWidth="2.2" />
          <path d="M21 10 V14 M24 10 V13" stroke="#b89342" strokeWidth="2" />
        </svg>
      );
    case 'rubber-cup':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 10 H19 L17 20 H7 Z" fill="#6e655c" stroke={stroke} strokeWidth="1.1" />
          <ellipse cx="12" cy="10" rx="7" ry="2.2" fill="#e6e0d4" stroke={stroke} strokeWidth="0.9" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true">
          <ellipse cx="8" cy="8" rx="5.5" ry="4" transform="rotate(-24 8 8)" fill="#d48c46" stroke={stroke} strokeWidth="1" />
          <ellipse cx="18" cy="8" rx="5.5" ry="4" transform="rotate(24 18 8)" fill="#d48c46" stroke={stroke} strokeWidth="1" />
          <ellipse cx="9" cy="15" rx="4" ry="3" fill="#c9a555" stroke={stroke} strokeWidth="0.9" />
          <ellipse cx="17" cy="15" rx="4" ry="3" fill="#c9a555" stroke={stroke} strokeWidth="0.9" />
          <line x1="13" y1="5" x2="13" y2="18" stroke="#1d2433" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'pebble-obj':
      return (
        <svg width="24" height="18" viewBox="0 0 24 18" aria-hidden="true">
          <ellipse cx="12" cy="10" rx="8.5" ry="5.5" fill="#708080" stroke={stroke} strokeWidth="1.1" />
          <ellipse cx="9" cy="8" rx="3" ry="1.4" fill="#a8bab8" opacity="0.65" />
        </svg>
      );
    case 'hibiscus':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={12 + Math.cos((a * Math.PI) / 180) * 5.2} cy={12 + Math.sin((a * Math.PI) / 180) * 5.2} r="4.2" fill="#c74038" stroke={stroke} strokeWidth="0.8" />
          ))}
          <circle cx="12" cy="12" r="2.2" fill="#f2cf5c" />
        </svg>
      );
    case 'tea-basket':
      return (
        <svg width="26" height="24" viewBox="0 0 26 24" aria-hidden="true">
          <path d="M5 9 H21 L18 21 H8 Z" fill="#a8804a" stroke={stroke} strokeWidth="1.1" />
          <ellipse cx="13" cy="8.5" rx="7.5" ry="2.6" fill="#4f9148" stroke={stroke} strokeWidth="0.9" />
          <path d="M7 13 H19 M8 17 H18" stroke="#75552c" strokeWidth="0.9" />
        </svg>
      );
    case 'teapot':
      return (
        <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
          <ellipse cx="14" cy="14" rx="8" ry="6.5" fill="#b36c42" stroke={stroke} strokeWidth="1.1" />
          <path d="M6 12 Q2 10 4 7" fill="none" stroke="#b36c42" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M22 10 Q26 12 22 16" fill="none" stroke="#b36c42" strokeWidth="2" />
          <circle cx="14" cy="6.5" r="1.8" fill="#8f502e" />
        </svg>
      );
    case 'pitcher-plant':
      return (
        <svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true">
          <path d="M8 10 Q6 24 12 24 Q18 24 16 10 Z" fill="#8fa349" stroke={stroke} strokeWidth="1.1" />
          <path d="M7 10 Q12 6 17 10 Z" fill="#9c5441" stroke={stroke} strokeWidth="0.9" />
        </svg>
      );
    case 'orchid':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <ellipse cx="8" cy="11" rx="4.5" ry="3.2" fill="#d48ec2" stroke={stroke} strokeWidth="0.8" />
          <ellipse cx="16" cy="11" rx="4.5" ry="3.2" fill="#d48ec2" stroke={stroke} strokeWidth="0.8" />
          <ellipse cx="12" cy="7" rx="3.2" ry="4" fill="#c779b3" stroke={stroke} strokeWidth="0.8" />
          <circle cx="12" cy="12" r="2.6" fill="#f0c869" />
        </svg>
      );
    case 'compass-obj':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="#b89342" stroke={stroke} strokeWidth="1.2" />
          <circle cx="12" cy="12" r="6" fill="#ede4cf" />
          <polygon points="12,7 14,12 12,17 10,12" fill="#b84737" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg width="24" height="26" viewBox="0 0 24 26" aria-hidden="true">
          <path d="M12 23 Q5 17 5 11 Q5 6 12 7 Q19 6 19 11 Q19 17 12 23 Z" fill="#cc3d33" stroke={stroke} strokeWidth="1.1" />
          <path d="M8 7 L12 4 L16 7 L12 8.5 Z" fill="#3b8541" />
          <circle cx="10" cy="13" r="0.8" fill="#f5de8a" />
          <circle cx="14" cy="12" r="0.8" fill="#f5de8a" />
          <circle cx="12" cy="17" r="0.8" fill="#f5de8a" />
        </svg>
      );
    case 'watering-can':
      return (
        <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
          <rect x="6" y="10" width="12" height="10" rx="2" fill="#4f8580" stroke={stroke} strokeWidth="1.1" />
          <path d="M18 14 L25 9" stroke="#4f8580" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M7 10 Q12 3 17 10" fill="none" stroke="#3a635f" strokeWidth="2" />
        </svg>
      );
    case 'berry-crate':
      return (
        <svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true">
          <rect x="3" y="8" width="20" height="12" rx="1.5" fill="#9c6e3d" stroke={stroke} strokeWidth="1.1" />
          <circle cx="9" cy="7.5" r="2.6" fill="#cc3d33" />
          <circle cx="13" cy="6.8" r="2.6" fill="#d9463b" />
          <circle cx="17" cy="7.5" r="2.6" fill="#cc3d33" />
        </svg>
      );
    case 'lantern':
      return (
        <svg width="26" height="30" viewBox="0 0 26 30" aria-hidden="true">
          <line x1="13" y1="0" x2="13" y2="5" stroke="#5f4733" strokeWidth="1.5" />
          <ellipse cx="13" cy="14" rx="8" ry="9" fill="#b45a44" stroke={stroke} strokeWidth="1.4" />
          <ellipse cx="13" cy="14" rx="4" ry="8.5" fill="none" stroke="#8a3e2c" strokeWidth="1" />
          <rect x="9" y="4" width="8" height="2.6" rx="1" fill="#8b6f47" stroke={stroke} strokeWidth="1" />
          <rect x="9" y="22" width="8" height="2.6" rx="1" fill="#8b6f47" stroke={stroke} strokeWidth="1" />
          <line x1="13" y1="24.6" x2="13" y2="29" stroke="#9d583c" strokeWidth="1.5" />
        </svg>
      );
    case 'spire':
    case 'dome':
      return (
        <svg width="26" height="30" viewBox="0 0 26 30" aria-hidden="true">
          <path d="M13 2 L16 11 L21 15 L19 25 L7 25 L5 15 L10 11 Z" fill={kind === 'dome' ? '#a66b46' : '#c09c51'} stroke={stroke} strokeWidth="1.4" />
          <rect x="9" y="24" width="8" height="3" fill="#856538" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'urn':
    case 'fountain':
      return (
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
          <ellipse cx="14" cy="10" rx="9" ry="3.5" fill="#9a9386" stroke={stroke} strokeWidth="1.4" />
          <path d="M6 10 Q7 20 11 22 L17 22 Q21 20 22 10 Z" fill="#8c867b" stroke={stroke} strokeWidth="1.4" />
          <rect x="10" y="22" width="8" height="3.5" rx="1" fill="#777168" stroke={stroke} strokeWidth="1.2" />
        </svg>
      );
    case 'bell':
      return (
        <svg width="26" height="28" viewBox="0 0 26 28" aria-hidden="true">
          <path d="M13 4 C8 4 6 10 6 17 L4 21 L22 21 L20 17 C20 10 18 4 13 4 Z" fill="#a88b54" stroke={stroke} strokeWidth="1.4" />
          <circle cx="13" cy="23" r="2.2" fill="#6f5831" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'monkey':
      return (
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="14" cy="13" r="7" fill="#5e5a54" stroke={stroke} strokeWidth="1.3" />
          <circle cx="11.5" cy="12" r="2" fill="#c9c4ba" />
          <circle cx="16.5" cy="12" r="2" fill="#c9c4ba" />
          <circle cx="11.5" cy="12" r="0.9" fill="#2a2723" />
          <circle cx="16.5" cy="12" r="0.9" fill="#2a2723" />
          <path d="M10 19 Q14 25 20 22" fill="none" stroke="#5e5a54" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'telescope':
      return (
        <svg width="30" height="26" viewBox="0 0 30 26" aria-hidden="true">
          <line x1="14" y1="14" x2="9" y2="24" stroke="#63513a" strokeWidth="2" />
          <line x1="14" y1="14" x2="19" y2="24" stroke="#63513a" strokeWidth="2" />
          <rect x="4" y="8" width="21" height="5.5" rx="2" transform="rotate(-14 14 11)" fill="#9c804c" stroke={stroke} strokeWidth="1.3" />
          <circle cx="24" cy="8.5" r="2.2" fill="#829fa8" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'bat':
    case 'emblem':
      return (
        <svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true">
          <path d="M2 12 Q8 5 15 9 Q22 5 28 12 Q22 14 19 18 Q15 14 11 18 Q8 14 2 12 Z" fill="#9c8b78" stroke={stroke} strokeWidth="1.3" />
        </svg>
      );
    case 'kopi':
      return (
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <ellipse cx="13" cy="20" rx="9" ry="3" fill="#cfc7b4" stroke={stroke} strokeWidth="1.2" />
          <path d="M7 10 H19 V16 C19 19 16 20 13 20 C10 20 7 19 7 16 Z" fill="#dcd6c7" stroke={stroke} strokeWidth="1.3" />
          <path d="M19 11.5 C22 11.5 22 16 19 16" fill="none" stroke={stroke} strokeWidth="1.4" />
          <ellipse cx="13" cy="10" rx="5.5" ry="1.8" fill="#634632" />
        </svg>
      );
    case 'tile':
    case 'star':
      return (
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <rect x="3" y="3" width="20" height="20" rx="2" fill="#7aa1a3" stroke={stroke} strokeWidth="1.3" />
          <polygon points="13,5 16,10 21,13 16,16 13,21 10,16 5,13 10,10" fill="#d4cab2" stroke="#536b6c" strokeWidth="1" />
          <circle cx="13" cy="13" r="2.2" fill="#a85b4a" />
        </svg>
      );
    case 'block':
      return (
        <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
          <rect x="3" y="5" width="22" height="14" rx="2" fill="#9c5441" stroke={stroke} strokeWidth="1.4" />
          <circle cx="9" cy="10" r="1.4" fill="#6e3628" />
          <circle cx="17" cy="14" r="1.2" fill="#6e3628" />
          <circle cx="20" cy="9" r="1" fill="#6e3628" />
        </svg>
      );
    case 'banyan':
      return (
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
          <path d="M8 2 C6 12 10 18 5 26 M14 2 C15 12 12 19 15 26 M20 2 C21 13 18 19 23 26" fill="none" stroke="#6e573b" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'weathercock':
    case 'hornbill':
      return (
        <svg width="28" height="26" viewBox="0 0 28 26" aria-hidden="true">
          <path d="M6 16 Q11 9 19 10 L25 8 L20 13 Q17 20 8 20 Z" fill={kind === 'hornbill' ? '#46423d' : '#9c834d'} stroke={stroke} strokeWidth="1.3" />
          {kind === 'hornbill' && <path d="M19 10 L25 8 L21 12 Z" fill="#c9933c" />}
        </svg>
      );
    case 'pinwheel':
      return (
        <svg width="26" height="30" viewBox="0 0 26 30" aria-hidden="true">
          <line x1="13" y1="12" x2="13" y2="29" stroke="#6e573b" strokeWidth="1.6" />
          <path d="M13 12 L13 4 Q19 6 17 12 Z" fill="#b86a53" stroke={stroke} strokeWidth="1" />
          <path d="M13 12 L21 12 Q19 18 13 16 Z" fill="#c7a04e" stroke={stroke} strokeWidth="1" />
          <path d="M13 12 L13 20 Q7 18 9 12 Z" fill="#528a8c" stroke={stroke} strokeWidth="1" />
          <path d="M13 12 L5 12 Q7 6 13 8 Z" fill="#6b965d" stroke={stroke} strokeWidth="1" />
          <circle cx="13" cy="12" r="2" fill="#e8e0cf" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'tingkat':
      return (
        <svg width="24" height="30" viewBox="0 0 24 30" aria-hidden="true">
          <path d="M6 10 V6 C6 3 18 3 18 6 V10" fill="none" stroke="#5b5448" strokeWidth="1.6" />
          <rect x="5" y="10" width="14" height="5.5" rx="1.5" fill="#89a89a" stroke={stroke} strokeWidth="1.2" />
          <rect x="5" y="15.5" width="14" height="5.5" rx="1.5" fill="#c2a36c" stroke={stroke} strokeWidth="1.2" />
          <rect x="5" y="21" width="14" height="5.5" rx="1.5" fill="#b07c6b" stroke={stroke} strokeWidth="1.2" />
        </svg>
      );
    case 'dragon':
      return (
        <svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true">
          <path d="M4 18 Q9 7 15 13 Q20 6 26 11 L23 15 Q17 14 14 19 Q9 20 4 18 Z" fill="#5f8c7a" stroke={stroke} strokeWidth="1.3" />
          <circle cx="23" cy="11" r="1.2" fill="#e2d1a0" />
        </svg>
      );
    case 'clogs':
      return (
        <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
          <path d="M4 15 Q10 9 16 15 V19 H4 Z" fill="#9c4638" stroke={stroke} strokeWidth="1.2" />
          <path d="M12 13 Q18 7 24 13 V17 H12 Z" fill="#8a3c30" stroke={stroke} strokeWidth="1.2" />
        </svg>
      );
    case 'bearing':
    case 'bridge':
      return (
        <svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true">
          <rect x="2" y="12" width="26" height="5" rx="1.5" fill="#77848f" stroke={stroke} strokeWidth="1.3" />
          <circle cx="9" cy="14.5" r="2.2" fill="#a2afb8" stroke={stroke} strokeWidth="1" />
          <circle cx="21" cy="14.5" r="2.2" fill="#a2afb8" stroke={stroke} strokeWidth="1" />
          <line x1="6" y1="7" x2="24" y2="7" stroke="#66717a" strokeWidth="1.5" />
        </svg>
      );
    case 'pool':
      return (
        <svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true">
          <ellipse cx="15" cy="12" rx="12" ry="6" fill="#4f8b94" stroke={stroke} strokeWidth="1.3" />
          <ellipse cx="15" cy="12" rx="6" ry="2.8" fill="none" stroke="#a6cfd4" strokeWidth="1.2" />
        </svg>
      );
    case 'flagpole':
      return (
        <svg width="24" height="30" viewBox="0 0 24 30" aria-hidden="true">
          <line x1="9" y1="4" x2="9" y2="28" stroke="#69635a" strokeWidth="2.2" />
          <circle cx="9" cy="4" r="2.3" fill="#c2a256" stroke={stroke} strokeWidth="1" />
          <path d="M9 6 H21 V13 H9 Z" fill="#9c4c47" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'clock':
      return (
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <circle cx="13" cy="13" r="9" fill="#d9d0ba" stroke={stroke} strokeWidth="1.6" />
          <line x1="13" y1="13" x2="13" y2="7.5" stroke="#3a342a" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="13" y1="13" x2="17" y2="14" stroke="#3a342a" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'gasing':
      return (
        <svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true">
          <ellipse cx="12" cy="12" rx="9" ry="5" fill="#947448" stroke={stroke} strokeWidth="1.3" />
          <path d="M4 13 L12 25 L20 13 Z" fill="#7c5d36" stroke={stroke} strokeWidth="1.3" />
          <line x1="12" y1="3" x2="12" y2="7.5" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case 'batik':
      return (
        <svg width="26" height="24" viewBox="0 0 26 24" aria-hidden="true">
          <rect x="3" y="5" width="20" height="14" rx="2" fill="#8f4a6b" stroke={stroke} strokeWidth="1.3" />
          <path d="M5 12 Q10 7 13 12 T21 12" fill="none" stroke="#e8c670" strokeWidth="1.6" />
          <circle cx="9" cy="9" r="1.4" fill="#8fd3f4" />
          <circle cx="17" cy="15" r="1.4" fill="#8fd3f4" />
        </svg>
      );
    case 'keropok':
      return (
        <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
          <path d="M4 13 H24 L21 21 H7 Z" fill="#a87a4a" stroke={stroke} strokeWidth="1.3" />
          <ellipse cx="10" cy="11" rx="4" ry="2.2" fill="#c9a574" stroke={stroke} strokeWidth="1" />
          <ellipse cx="18" cy="11" rx="4" ry="2.2" fill="#bfa070" stroke={stroke} strokeWidth="1" />
          <ellipse cx="14" cy="8.5" rx="4" ry="2" fill="#d4b384" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'egret':
      return (
        <svg width="26" height="28" viewBox="0 0 26 28" aria-hidden="true">
          <line x1="12" y1="18" x2="11" y2="26" stroke="#4f5459" strokeWidth="1.4" />
          <line x1="15" y1="18" x2="16" y2="26" stroke="#4f5459" strokeWidth="1.4" />
          <ellipse cx="13" cy="16" rx="6" ry="4" fill="#e8ebed" stroke={stroke} strokeWidth="1.2" />
          <path d="M16 14 Q18 9 16 5" fill="none" stroke="#e8ebed" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="16" cy="5" r="2.6" fill="#e8ebed" stroke={stroke} strokeWidth="1.1" />
          <polygon points="18.5,4.5 23,5.5 18.5,6.5" fill="#d99f26" />
        </svg>
      );
    case 'coral':
      return (
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <path d="M13 23 V14 M13 17 L7 10 M7 12 L5 6 M13 15 L19 9 M19 11 L21 5" fill="none" stroke="#d48c7a" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'snorkel':
      return (
        <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
          <rect x="4" y="10" width="16" height="9" rx="3" fill="#4f9da6" stroke={stroke} strokeWidth="1.4" />
          <rect x="7" y="12.5" width="10" height="4" rx="1" fill="#b8e5eb" />
          <path d="M20 15 H23 V5" fill="none" stroke="#d97b38" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'clownfish':
      return (
        <svg width="28" height="20" viewBox="0 0 28 20" aria-hidden="true">
          <ellipse cx="13" cy="10" rx="8.5" ry="5.5" fill="#d97634" stroke={stroke} strokeWidth="1.2" />
          <polygon points="21,10 26,6 26,14" fill="#d97634" stroke={stroke} strokeWidth="1.2" />
          <line x1="11" y1="5" x2="11" y2="15" stroke="#fbf4e4" strokeWidth="2.4" />
          <line x1="16" y1="6" x2="16" y2="14" stroke="#fbf4e4" strokeWidth="2" />
          <circle cx="8" cy="9" r="1" fill="#1d2433" />
        </svg>
      );
    case 'buoy':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="#cf573e" stroke={stroke} strokeWidth="1.3" />
          <rect x="4" y="10" width="16" height="4" fill="#f0e8d5" />
          <circle cx="12" cy="12" r="2.2" fill="#8fa8b5" />
        </svg>
      );
    case 'cat-figurine':
      return (
        <svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true">
          <ellipse cx="12" cy="19" rx="6.5" ry="6.5" fill="#b89852" stroke={stroke} strokeWidth="1.2" />
          <circle cx="12" cy="10" r="4.8" fill="#c7a75e" stroke={stroke} strokeWidth="1.2" />
          <polygon points="8,7 8,2 11,6" fill="#c7a75e" stroke={stroke} strokeWidth="1" />
          <polygon points="16,7 16,2 13,6" fill="#c7a75e" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'pepper':
      return (
        <svg width="24" height="26" viewBox="0 0 24 26" aria-hidden="true">
          <path d="M12 4 Q10 12 12 22" fill="none" stroke="#4f6b3a" strokeWidth="1.8" />
          {[
            [9, 9], [14, 10], [8, 13], [15, 14], [10, 17], [14, 18], [12, 21],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.2" fill="#4f524b" stroke={stroke} strokeWidth="0.9" />
          ))}
        </svg>
      );
    case 'sape':
      return (
        <svg width="30" height="20" viewBox="0 0 30 20" aria-hidden="true">
          <path d="M3 10 Q10 5 24 8 L28 10 L24 12 Q10 15 3 10 Z" fill="#8f5d38" stroke={stroke} strokeWidth="1.3" />
          <line x1="6" y1="10" x2="25" y2="10" stroke="#e0c28b" strokeWidth="1.2" />
        </svg>
      );
    case 'banana':
      return (
        <svg width="26" height="24" viewBox="0 0 26 24" aria-hidden="true">
          <path d="M6 7 Q12 19 20 15" fill="none" stroke="#d4af37" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M8 5 Q14 15 21 11" fill="none" stroke="#c49d2d" strokeWidth="3.6" strokeLinecap="round" />
          <line x1="6" y1="6" x2="10" y2="4" stroke="#5e4326" strokeWidth="2.2" />
        </svg>
      );
    case 'feather':
      return (
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <path d="M6 21 Q12 10 21 4 Q18 14 6 21 Z" fill="#2f3236" stroke={stroke} strokeWidth="1.1" />
          <path d="M12 14 L18 8" stroke="#f0ede4" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <polygon points="13,3 16,10 23,11 18,16 19,23 13,19 7,23 8,16 3,11 10,10" fill="#ad945e" stroke={stroke} strokeWidth="1.3" />
        </svg>
      );
  }
};

interface DecoySpot {
  id: string;
  x: number;
  y: number;
  kind: 'pot' | 'umbrella' | 'bottle' | SceneDecoySpot['kind'];
}

function buildDecoys(attractionId: number): DecoySpot[] {
  const shift = ((attractionId * 37) % 140) - 70;
  return [
    { id: `decoy-${attractionId}-1`, x: Math.max(120, 410 + shift), y: 274, kind: 'pot' },
    { id: `decoy-${attractionId}-2`, x: 960 - Math.round(shift * 0.5), y: 242, kind: 'umbrella' },
    { id: `decoy-${attractionId}-3`, x: Math.min(SCENE_WIDTH - 120, 1295 + Math.round(shift * 0.4)), y: 286, kind: 'bottle' },
  ];
}

const DecoyGlyph: React.FC<{ kind: DecoySpot['kind'] }> = ({ kind }) => {
  if (kind === 'pebble') {
    return (
      <svg width="24" height="18" viewBox="0 0 24 18" aria-hidden="true">
        <ellipse cx="12" cy="10" rx="8.5" ry="5.5" fill="#7c7568" stroke="#3a342a" strokeWidth="1.2" />
        <ellipse cx="9.5" cy="8" rx="3" ry="1.4" fill="#a69e90" opacity="0.6" />
      </svg>
    );
  }
  if (kind === 'flower') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="7" r="4" fill="#e2658d" stroke="#3a342a" strokeWidth="0.9" />
        <circle cx="16.5" cy="11" r="4" fill="#e2658d" stroke="#3a342a" strokeWidth="0.9" />
        <circle cx="14" cy="16" r="4" fill="#e2658d" stroke="#3a342a" strokeWidth="0.9" />
        <circle cx="9" cy="16" r="4" fill="#e2658d" stroke="#3a342a" strokeWidth="0.9" />
        <circle cx="7.5" cy="11" r="4" fill="#e2658d" stroke="#3a342a" strokeWidth="0.9" />
        <circle cx="12" cy="12" r="3" fill="#f5d15c" />
      </svg>
    );
  }
  if (kind === 'crate') {
    return (
      <svg width="24" height="22" viewBox="0 0 24 22" aria-hidden="true">
        <rect x="3" y="4" width="18" height="14" rx="2" fill="#9c6f3e" stroke="#3a342a" strokeWidth="1.2" />
        <line x1="3" y1="11" x2="21" y2="11" stroke="#63421f" strokeWidth="1.1" />
      </svg>
    );
  }
  if (kind === 'lantern') {
    return (
      <svg width="22" height="26" viewBox="0 0 22 26" aria-hidden="true">
        <ellipse cx="11" cy="13" rx="7" ry="8" fill="#c9412e" stroke="#3a342a" strokeWidth="1.1" />
        <rect x="7.5" y="4" width="7" height="2.4" fill="#d9a130" />
        <rect x="7.5" y="20" width="7" height="2.4" fill="#d9a130" />
      </svg>
    );
  }
  if (kind === 'pigeon') {
    return (
      <svg width="24" height="20" viewBox="0 0 24 20" aria-hidden="true">
        <ellipse cx="11" cy="12" rx="6.5" ry="4.5" fill="#7d848a" stroke="#3a342a" strokeWidth="1" />
        <circle cx="16.5" cy="7.5" r="3" fill="#70777d" stroke="#3a342a" strokeWidth="1" />
      </svg>
    );
  }
  if (kind === 'pot') {
    return (
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <path d="M6 12 H20 L18 22 H8 Z" fill="#9c6143" stroke="#3a342a" strokeWidth="1.3" />
        <ellipse cx="13" cy="12" rx="7.5" ry="2.2" fill="#824c32" stroke="#3a342a" strokeWidth="1.2" />
        <path d="M13 11 Q8 6 7 4 M13 11 Q13 4 14 2 M13 11 Q18 6 19 4" fill="none" stroke="#477a47" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'umbrella') {
    return (
      <svg width="28" height="26" viewBox="0 0 28 26" aria-hidden="true">
        <path d="M4 15 Q14 3 24 15 Z" fill="#6f8794" stroke="#3a342a" strokeWidth="1.3" />
        <line x1="14" y1="15" x2="14" y2="23" stroke="#4a4033" strokeWidth="1.6" />
        <path d="M14 23 Q14 25 11 25" fill="none" stroke="#4a4033" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="24" height="26" viewBox="0 0 24 26" aria-hidden="true">
      <rect x="9" y="4" width="6" height="5" rx="1" fill="#6c8c78" stroke="#3a342a" strokeWidth="1.2" />
      <rect x="7" y="9" width="10" height="14" rx="3" fill="#5e7f6a" stroke="#3a342a" strokeWidth="1.3" />
    </svg>
  );
};

export const HiddenObjectScene: React.FC<HiddenObjectSceneProps> = ({
  attractionId,
  attractionName,
  illustrationId,
  skyGradient,
  isNight,
  hotspots,
  findingHotspotId,
  hintDirection,
  onFindHotspot,
  onDecoyClick,
  disabled = false,
  celebrating = false,
  replayFoundIds = null,
  scenePhoto = null,
}) => {
  const [photoFailed, setPhotoFailed] = useState(false);
  const [preferIllustration, setPreferIllustration] = useState(false);
  useEffect(() => setPhotoFailed(false), [scenePhoto?.url]);
  const usePhotoBackdrop = Boolean(scenePhoto) && !photoFailed && !preferIllustration;
  const melakaSceneKey = useMemo(
    () => resolveMelakaSceneKey(attractionName),
    [attractionName]
  );
  const extraSceneKey = useMemo(
    () => (melakaSceneKey ? null : resolveExtraSceneKey(attractionName)),
    [attractionName, melakaSceneKey]
  );
  const newCitySceneKey = useMemo(
    () =>
      melakaSceneKey || extraSceneKey
        ? null
        : resolveNewCitySceneKey(attractionName),
    [attractionName, melakaSceneKey, extraSceneKey]
  );
  const borneoSceneKey = useMemo(
    () =>
      melakaSceneKey || extraSceneKey || newCitySceneKey
        ? null
        : resolveEastCoastBorneoSceneKey(attractionName),
    [attractionName, melakaSceneKey, extraSceneKey, newCitySceneKey]
  );
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [scrollOffset, setScrollOffset] = useState<number>(360);
  const [viewportWidth, setViewportWidth] = useState<number>(760);
  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef<{ pointerId: number; startX: number; startOffset: number; moved: boolean } | null>(null);

  const maxOffset = Math.max(0, SCENE_WIDTH - viewportWidth);

  const clampOffset = useCallback(
    (next: number) => Math.max(0, Math.min(Math.max(0, SCENE_WIDTH - viewportWidth), next)),
    [viewportWidth]
  );

  // Measure viewport width so panning always stays strictly bounded
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const updateWidth = () => {
      const w = el.clientWidth || 760;
      setViewportWidth(w);
      setScrollOffset((prev) => Math.max(0, Math.min(Math.max(0, SCENE_WIDTH - w), prev)));
    };
    updateWidth();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Re-center viewport when switching attractions
  useEffect(() => {
    setScrollOffset(clampOffset(Math.round((SCENE_WIDTH - viewportWidth) / 2)));
  }, [attractionId, clampOffset, viewportWidth]);

  // Smoothly pan toward hint direction when Kancil points
  useEffect(() => {
    if (!hintDirection) return;
    if (hintDirection === 'left') {
      setScrollOffset(0);
    } else if (hintDirection === 'right') {
      setScrollOffset(maxOffset);
    } else {
      setScrollOffset(Math.round(maxOffset / 2));
    }
  }, [hintDirection, maxOffset]);

  const replaySet = useMemo(
    () => (replayFoundIds ? new Set(replayFoundIds) : null),
    [replayFoundIds]
  );

  const placedHotspots = useMemo(
    () =>
      hotspots.map((hs, index) => ({
        hs: replaySet ? { ...hs, found: replaySet.has(hs.id) } : hs,
        index,
        kind: resolveObjectKind(hs.label),
        coords: mapHotspotToSceneCoords(hs.pitch, hs.yaw),
      })),
    [hotspots, replaySet]
  );

  const decoys = useMemo(
    () =>
      melakaSceneKey
        ? MELAKA_DECOYS_BY_SCENE[melakaSceneKey]
        : extraSceneKey
          ? EXTRA_DECOYS_BY_SCENE[extraSceneKey]
          : newCitySceneKey
            ? NEW_CITY_DECOYS_BY_SCENE[newCitySceneKey]
            : borneoSceneKey
              ? EAST_COAST_BORNEO_DECOYS[borneoSceneKey]
              : buildDecoys(attractionId),
    [attractionId, melakaSceneKey, extraSceneKey, newCitySceneKey, borneoSceneKey]
  );

  const handlePanBy = (delta: number) => {
    setScrollOffset((prev) => clampOffset(prev + delta));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startOffset: scrollOffset,
      moved: false,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 4) drag.moved = true;
    setScrollOffset(clampOffset(drag.startOffset - dx));
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragStateRef.current = null;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }
  };

  const handleViewportKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePanBy(-180);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handlePanBy(180);
    }
  };

  return (
    <div className="relative rounded-2xl border border-[#1d2433]/15 overflow-hidden bg-[#172030] select-none">
      {/* Photo / Illustration switch + photo credit (only when a real photo exists) */}
      {scenePhoto && !photoFailed && (
        <div className="absolute left-2 top-2 z-30 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPreferIllustration((v) => !v)}
            aria-pressed={!preferIllustration}
            className="rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm hover:bg-black/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {preferIllustration ? '📷 Real photo' : '🎨 Illustration'}
          </button>
        </div>
      )}
      {usePhotoBackdrop && scenePhoto && (
        <PhotoCredit photo={scenePhoto} className="absolute right-2 top-2 z-30" />
      )}
      {/* Scrollable Wide Viewport */}
      <div
        ref={viewportRef}
        tabIndex={0}
        onKeyDown={handleViewportKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        aria-label={`Wide illustrated scene of ${attractionName}. Drag horizontally or use arrow buttons to look around.`}
        className={`relative w-full h-[380px] sm:h-[400px] overflow-hidden touch-none overscroll-none bg-gradient-to-b ${skyGradient} focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a317] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* 1600px Wide Illustrated World */}
        <div
          className="relative h-full will-change-transform"
          style={{
            width: `${SCENE_WIDTH}px`,
            transform: celebrating
              ? `translate3d(-${Math.round(maxOffset / 2)}px, 0, 0) scale(${Math.max(
                  0.62,
                  viewportWidth / SCENE_WIDTH
                )})`
              : `translate3d(-${scrollOffset}px, 0, 0) scale(1)`,
            transformOrigin: 'center center',
            transition: isDragging
              ? 'none'
              : celebrating
                ? 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Layer 1: Real photo backdrop OR Distinct Melaka / George Town / KL Backdrop OR General Malaysian Heritage Scene */}
          {usePhotoBackdrop && scenePhoto ? (
            <div className="absolute inset-0 pointer-events-none">
              <img
                src={scenePhoto.url}
                alt=""
                draggable={false}
                onError={() => setPhotoFailed(true)}
                className="absolute inset-0 h-full w-full object-cover"
              />
              {/* Light grading so hidden objects sit naturally in the photo */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />
            </div>
          ) : melakaSceneKey ? (
            <div className="absolute inset-0 pointer-events-none">
              <MelakaSceneBackdrop sceneKey={melakaSceneKey} />
            </div>
          ) : extraSceneKey ? (
            <div className="absolute inset-0 pointer-events-none">
              <ExtraSceneBackdrop sceneKey={extraSceneKey} />
            </div>
          ) : newCitySceneKey ? (
            <div className="absolute inset-0 pointer-events-none">
              <NewCitySceneBackdrop sceneKey={newCitySceneKey} />
            </div>
          ) : borneoSceneKey ? (
            <div className="absolute inset-0 pointer-events-none">
              <EastCoastBorneoSceneBackdrop sceneKey={borneoSceneKey} />
            </div>
          ) : (
          <svg
            viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
            width={SCENE_WIDTH}
            height={SCENE_HEIGHT}
            aria-hidden="true"
            className="absolute inset-0 block pointer-events-none"
          >
            {/* Sun / Moon */}
            {isNight ? (
              <g>
                <circle cx="1220" cy="70" r="24" fill="#fbf4e4" opacity="0.92" />
                <circle cx="1230" cy="63" r="20" fill="#1e2d4a" opacity="0.9" />
                <circle cx="240" cy="58" r="2" fill="#fbf4e4" opacity="0.7" />
                <circle cx="520" cy="40" r="1.8" fill="#fbf4e4" opacity="0.75" />
                <circle cx="880" cy="52" r="2.2" fill="#fbf4e4" opacity="0.65" />
                <circle cx="1430" cy="46" r="1.8" fill="#fbf4e4" opacity="0.8" />
              </g>
            ) : (
              <circle cx="1240" cy="74" r="30" fill="#e8a317" stroke="#1d2433" strokeWidth="2" opacity="0.9" />
            )}

            {/* Clouds */}
            <g fill={isNight ? '#344769' : '#fbf4e4'} opacity={isNight ? '0.55' : '0.88'}>
              <ellipse cx="210" cy="72" rx="44" ry="15" />
              <ellipse cx="242" cy="64" rx="28" ry="14" />
              <ellipse cx="640" cy="62" rx="48" ry="14" />
              <ellipse cx="675" cy="54" rx="26" ry="13" />
              <ellipse cx="1020" cy="84" rx="40" ry="13" />
              <ellipse cx="1430" cy="76" rx="46" ry="15" />
            </g>

            {/* Distant Birds */}
            <g fill="none" stroke="#1d2433" strokeWidth="1.6" strokeLinecap="round" opacity="0.65">
              <path d="M320 96 Q326 90 332 96 Q338 90 344 96" />
              <path d="M356 106 Q361 101 366 106 Q371 101 376 106" />
              <path d="M910 88 Q916 82 922 88 Q928 82 934 88" />
              <path d="M1350 104 Q1356 98 1362 104 Q1368 98 1374 104" />
            </g>

            {/* Distant Rolling Hills */}
            <path
              d="M0 205 Q180 130 390 190 T820 175 T1230 190 T1600 165 L1600 400 L0 400 Z"
              fill={isNight ? '#24473e' : '#6cb67b'}
              stroke="#1d2433"
              strokeWidth="2"
            />
            <path
              d="M0 245 Q260 190 540 232 T1060 220 T1600 238 L1600 400 L0 400 Z"
              fill={isNight ? '#1b3d30' : '#4a9e60'}
              stroke="#1d2433"
              strokeWidth="2"
            />

            {/* Courtyard Cobble Street Ground */}
            <rect x="0" y="292" width="1600" height="108" fill="#d4bf9a" stroke="#1d2433" strokeWidth="2" />
            <rect x="0" y="292" width="1600" height="16" fill="#c4ae88" />
            {/* Paving stone texture */}
            <g stroke="#a6916d" strokeWidth="1.2" opacity="0.55">
              <line x1="0" y1="322" x2="1600" y2="322" />
              <line x1="0" y1="348" x2="1600" y2="348" />
              <line x1="0" y1="376" x2="1600" y2="376" />
              {[90, 210, 340, 480, 620, 770, 920, 1080, 1210, 1360, 1490].map((x) => (
                <line key={x} x1={x} y1="308" x2={x - 16} y2="400" />
              ))}
            </g>

            {/* LEFT ZONE: Heritage Shophouses with Windows, Shutters, Flags & Market */}
            <g>
              {/* Shophouse 1 (Cream & Teal) */}
              <rect x="44" y="136" width="136" height="160" fill="#e9dfc7" stroke="#1d2433" strokeWidth="2.2" />
              <path d="M36 138 L112 96 L188 138 Z" fill="#a8553b" stroke="#1d2433" strokeWidth="2.2" />
              <rect x="64" y="156" width="28" height="38" fill="#4f8387" stroke="#1d2433" strokeWidth="1.8" />
              <rect x="130" y="156" width="28" height="38" fill="#4f8387" stroke="#1d2433" strokeWidth="1.8" />
              <rect x="94" y="220" width="36" height="76" rx="4" fill="#6f4d35" stroke="#1d2433" strokeWidth="2" />
              <rect x="44" y="206" width="136" height="14" fill="#0f7c8c" stroke="#1d2433" strokeWidth="1.8" />

              {/* Shophouse 2 (Warm Terracotta) */}
              <rect x="180" y="150" width="142" height="146" fill="#e3be96" stroke="#1d2433" strokeWidth="2.2" />
              <path d="M174 152 L251 112 L328 152 Z" fill="#8f432e" stroke="#1d2433" strokeWidth="2.2" />
              <rect x="200" y="168" width="28" height="36" fill="#5e7f5a" stroke="#1d2433" strokeWidth="1.8" />
              <rect x="272" y="168" width="28" height="36" fill="#5e7f5a" stroke="#1d2433" strokeWidth="1.8" />
              <rect x="196" y="232" width="46" height="64" fill="#59412e" stroke="#1d2433" strokeWidth="1.8" />
              <rect x="258" y="236" width="44" height="36" fill="#9cc2bd" stroke="#1d2433" strokeWidth="1.8" />
              {/* Decorative awning */}
              <rect x="180" y="214" width="142" height="12" fill="#d97b38" stroke="#1d2433" strokeWidth="1.6" />

              {/* Festive Bunting & Flags */}
              <path d="M180 130 Q320 175 460 128" fill="none" stroke="#1d2433" strokeWidth="1.4" />
              <polygon points="215,142 227,145 219,160" fill="#c95b42" stroke="#1d2433" strokeWidth="1" />
              <polygon points="255,152 267,153 260,168" fill="#d9a536" stroke="#1d2433" strokeWidth="1" />
              <polygon points="295,156 307,155 301,170" fill="#3b8287" stroke="#1d2433" strokeWidth="1" />
              <polygon points="340,154 352,152 346,167" fill="#569155" stroke="#1d2433" strokeWidth="1" />
              <polygon points="385,148 397,145 391,160" fill="#c95b42" stroke="#1d2433" strokeWidth="1" />
              <polygon points="424,140 436,136 432,151" fill="#d9a536" stroke="#1d2433" strokeWidth="1" />

              {/* Wooden Crates & Barrels */}
              <rect x="336" y="266" width="34" height="30" fill="#a87c4b" stroke="#1d2433" strokeWidth="1.8" />
              <line x1="336" y1="266" x2="370" y2="296" stroke="#75522c" strokeWidth="1.5" />
              <line x1="370" y1="266" x2="336" y2="296" stroke="#75522c" strokeWidth="1.5" />
              <rect x="372" y="274" width="26" height="22" fill="#996f41" stroke="#1d2433" strokeWidth="1.8" />

              {/* Vintage Lamp Post 1 */}
              <line x1="430" y1="158" x2="430" y2="296" stroke="#2d343d" strokeWidth="4" />
              <rect x="422" y="142" width="16" height="18" rx="3" fill="#e8be68" stroke="#1d2433" strokeWidth="1.8" opacity="0.88" />
              <polygon points="419,142 430,130 441,142" fill="#2d343d" />

              {/* Heritage Bronze Cannon 1 */}
              <g transform="translate(476, 268)">
                <rect x="0" y="12" width="44" height="10" rx="5" fill="#4f5459" stroke="#1d2433" strokeWidth="1.8" />
                <circle cx="14" cy="24" r="9" fill="#6b5036" stroke="#1d2433" strokeWidth="1.8" />
                <circle cx="14" cy="24" r="3" fill="#2b2620" />
                <rect x="26" y="18" width="14" height="8" fill="#5c442d" stroke="#1d2433" strokeWidth="1.5" />
              </g>

              {/* Sleeping Cat curled on shop step */}
              <g transform="translate(116, 286)">
                <ellipse cx="14" cy="8" rx="13" ry="6.5" fill="#d9944e" stroke="#1d2433" strokeWidth="1.6" />
                <circle cx="22" cy="5" r="5" fill="#d9944e" stroke="#1d2433" strokeWidth="1.4" />
                <polygon points="20,1 22,-3 24,1" fill="#d9944e" stroke="#1d2433" strokeWidth="1.1" />
                <polygon points="24,2 27,-1 27,4" fill="#d9944e" stroke="#1d2433" strokeWidth="1.1" />
                <path d="M2 8 Q-4 1 5 3" fill="none" stroke="#9e622b" strokeWidth="2.4" strokeLinecap="round" />
              </g>

              {/* Small Tree Left */}
              <rect x="18" y="218" width="14" height="80" fill="#63472d" stroke="#1d2433" strokeWidth="1.8" />
              <circle cx="26" cy="196" r="34" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2" />
              <circle cx="48" cy="212" r="24" fill="#46a363" stroke="#1d2433" strokeWidth="1.8" />
            </g>

            {/* CENTRE ZONE: Courtyard Wall, Trees, Flag, People, Wishing Pool */}
            <g>
              {/* Courtyard Stone Wall */}
              <rect x="570" y="236" width="460" height="60" fill="#d8cbb3" stroke="#1d2433" strokeWidth="2" />
              <rect x="564" y="230" width="472" height="10" fill="#c2b296" stroke="#1d2433" strokeWidth="1.8" />

              {/* Decorative Pond/Pool */}
              <ellipse cx="645" cy="316" rx="52" ry="15" fill="#4e94a1" stroke="#1d2433" strokeWidth="2" />
              <ellipse cx="645" cy="316" rx="34" ry="8" fill="#77bcc7" opacity="0.5" />

              {/* Palm Tree Centre-Left */}
              <path d="M565 296 Q550 218 575 148" fill="none" stroke="#6b4b2e" strokeWidth="9" strokeLinecap="round" />
              <path d="M575 148 Q530 130 510 156 Q545 152 575 148 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="1.8" />
              <path d="M575 148 Q618 124 640 150 Q604 148 575 148 Z" fill="#3f9e5d" stroke="#1d2433" strokeWidth="1.8" />
              <path d="M575 148 Q558 106 532 118 Q556 130 575 148 Z" fill="#4fad6b" stroke="#1d2433" strokeWidth="1.6" />

              {/* Malaysian Flagpole */}
              <line x1="948" y1="92" x2="948" y2="294" stroke="#4f5459" strokeWidth="4" />
              <rect x="950" y="96" width="48" height="28" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.6" />
              <rect x="950" y="96" width="48" height="5" fill="#c94238" />
              <rect x="950" y="106" width="48" height="5" fill="#c94238" />
              <rect x="950" y="116" width="48" height="5" fill="#c94238" />
              <rect x="950" y="96" width="22" height="15" fill="#244382" />
              <circle cx="961" cy="103.5" r="4" fill="#e8a317" />

              {/* Vintage Lamp Post 2 */}
              <line x1="1010" y1="164" x2="1010" y2="296" stroke="#2d343d" strokeWidth="4" />
              <rect x="1002" y="148" width="16" height="18" rx="3" fill="#e8be68" stroke="#1d2433" strokeWidth="1.8" opacity="0.88" />
              <polygon points="999,148 1010,136 1021,148" fill="#2d343d" />

              {/* Park People Strolling */}
              <g transform="translate(715, 256)">
                <circle cx="8" cy="8" r="6" fill="#f0c4a2" stroke="#1d2433" strokeWidth="1.6" />
                <path d="M2 30 C2 16, 14 16, 14 30 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="1.6" />
                <line x1="5" y1="30" x2="4" y2="40" stroke="#1d2433" strokeWidth="2.4" />
                <line x1="11" y1="30" x2="12" y2="40" stroke="#1d2433" strokeWidth="2.4" />
              </g>
              <g transform="translate(740, 260)">
                <circle cx="7" cy="7" r="5.5" fill="#e8b691" stroke="#1d2433" strokeWidth="1.6" />
                <path d="M1 28 C1 15, 13 15, 13 28 Z" fill="#d9753b" stroke="#1d2433" strokeWidth="1.6" />
                <line x1="4" y1="28" x2="4" y2="37" stroke="#1d2433" strokeWidth="2.2" />
                <line x1="10" y1="28" x2="10" y2="37" stroke="#1d2433" strokeWidth="2.2" />
              </g>
            </g>

            {/* RIGHT ZONE: Trishaw, Market Stall, Heritage Pavilion, Cannon, Bushes, People */}
            <g>
              {/* Heritage Pavilion / Townhouse */}
              <rect x="1140" y="144" width="180" height="152" fill="#e6d6b8" stroke="#1d2433" strokeWidth="2.2" />
              <path d="M1128 146 L1230 92 L1332 146 Z" fill="#2e6f73" stroke="#1d2433" strokeWidth="2.2" />
              <rect x="1164" y="166" width="32" height="42" fill="#c47858" stroke="#1d2433" strokeWidth="1.8" />
              <rect x="1214" y="166" width="32" height="42" fill="#c47858" stroke="#1d2433" strokeWidth="1.8" />
              <rect x="1264" y="166" width="32" height="42" fill="#c47858" stroke="#1d2433" strokeWidth="1.8" />
              <rect x="1198" y="232" width="64" height="64" rx="28" fill="#5e4938" stroke="#1d2433" strokeWidth="2" />

              {/* Second Heritage Building Right Edge */}
              <rect x="1340" y="162" width="150" height="134" fill="#d9cbb0" stroke="#1d2433" strokeWidth="2.2" />
              <path d="M1332 164 L1415 126 L1498 164 Z" fill="#9c4f38" stroke="#1d2433" strokeWidth="2.2" />
              <rect x="1364" y="184" width="26" height="34" fill="#597d7f" stroke="#1d2433" strokeWidth="1.8" />
              <rect x="1434" y="184" width="26" height="34" fill="#597d7f" stroke="#1d2433" strokeWidth="1.8" />
              <rect x="1394" y="236" width="42" height="60" fill="#6b4a33" stroke="#1d2433" strokeWidth="1.8" />

              {/* Hanging Festive Bunting Right */}
              <path d="M1110 132 Q1230 164 1350 128" fill="none" stroke="#1d2433" strokeWidth="1.4" />
              <polygon points="1142,140 1154,142 1148,155" fill="#d9a536" stroke="#1d2433" strokeWidth="1" />
              <polygon points="1186,146 1198,147 1192,160" fill="#c95b42" stroke="#1d2433" strokeWidth="1" />
              <polygon points="1234,148 1246,147 1240,160" fill="#3b8287" stroke="#1d2433" strokeWidth="1" />
              <polygon points="1282,144 1294,141 1288,155" fill="#569155" stroke="#1d2433" strokeWidth="1" />

              {/* Parked Flower Trishaw (Beca) */}
              <g transform="translate(1062, 250)">
                <path d="M12 10 H52 L48 34 H8 Z" fill="#cf5d47" stroke="#1d2433" strokeWidth="2" />
                <path d="M10 10 L18 -8 H52 L54 10 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
                <circle cx="18" cy="40" r="12" fill="none" stroke="#1d2433" strokeWidth="3.5" />
                <circle cx="52" cy="40" r="12" fill="none" stroke="#1d2433" strokeWidth="3.5" />
                <line x1="52" y1="40" x2="72" y2="28" stroke="#1d2433" strokeWidth="2.5" />
                <circle cx="78" cy="40" r="11" fill="none" stroke="#1d2433" strokeWidth="3" />
                {/* Little silk flower garland */}
                <circle cx="22" cy="10" r="3" fill="#e67e91" />
                <circle cx="30" cy="10" r="3" fill="#fbf4e4" />
                <circle cx="38" cy="10" r="3" fill="#e8a317" />
              </g>

              {/* Cannon 2 */}
              <g transform="translate(1332, 272)">
                <rect x="0" y="10" width="40" height="9" rx="4" fill="#4f5459" stroke="#1d2433" strokeWidth="1.8" />
                <circle cx="26" cy="22" r="8" fill="#6b5036" stroke="#1d2433" strokeWidth="1.8" />
              </g>

              {/* Wooden Crates Right */}
              <rect x="1456" y="264" width="38" height="32" fill="#9c7040" stroke="#1d2433" strokeWidth="1.8" />
              <rect x="1496" y="274" width="32" height="22" fill="#8c6338" stroke="#1d2433" strokeWidth="1.8" />

              {/* Big Canopy Tree Right Edge */}
              <rect x="1528" y="198" width="18" height="98" fill="#5e432a" stroke="#1d2433" strokeWidth="2" />
              <circle cx="1536" cy="172" r="44" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2" />
              <circle cx="1504" cy="196" r="28" fill="#4aa667" stroke="#1d2433" strokeWidth="1.8" />

              {/* Visitor taking a photo */}
              <g transform="translate(1260, 260)">
                <circle cx="8" cy="8" r="5.5" fill="#f5cca8" stroke="#1d2433" strokeWidth="1.5" />
                <path d="M2 29 C2 16, 14 16, 14 29 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="1.5" />
                <line x1="5" y1="29" x2="5" y2="39" stroke="#1d2433" strokeWidth="2.2" />
                <line x1="11" y1="29" x2="11" y2="39" stroke="#1d2433" strokeWidth="2.2" />
              </g>

              {/* Lamp Post 3 */}
              <line x1="1492" y1="168" x2="1492" y2="296" stroke="#2d343d" strokeWidth="3.8" />
              <rect x="1484" y="152" width="16" height="17" rx="3" fill="#e8be68" stroke="#1d2433" strokeWidth="1.8" opacity="0.88" />
            </g>
          </svg>
          )}

          {/* Centerpiece Landmark Illustration (general scene only) */}
          {!melakaSceneKey && !extraSceneKey && !newCitySceneKey && !borneoSceneKey && (
            <div
              aria-hidden="true"
              className="absolute bottom-[98px] left-[720px] pointer-events-none drop-shadow-[0_6px_0_rgba(29,36,51,0.22)]"
            >
              <LandmarkIllustration id={illustrationId} size={175} />
            </div>
          )}

          {/* Layer 2: Decoy Spots (blend in naturally, trigger "Bukan ni! Try again (+5s)") */}
          {decoys.map((decoy) => (
            <button
              key={decoy.id}
              type="button"
              disabled={disabled}
              onClick={onDecoyClick}
              aria-label="Hidden spot"
              style={{ left: `${decoy.x}px`, top: `${decoy.y}px` }}
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center bg-transparent border-0 p-0 cursor-pointer transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fbf4e4]"
            >
              <span className={usePhotoBackdrop ? 'wq-photo-blend' : undefined}>
                <DecoyGlyph kind={decoy.kind} />
              </span>
            </button>
          ))}

          {/* Layer 3: Real Hidden Objects (small 24-32px blended parts, no label / no Inspect button before found) */}
          {placedHotspots.map(({ hs, index, kind, coords }) => {
            const isLoading = findingHotspotId === hs.id;
            const twinkleDelay = `${index * 1.9}s`;
            return (
              <button
                key={hs.id}
                type="button"
                disabled={isLoading || disabled}
                onClick={() => onFindHotspot(hs.id)}
                aria-label={hs.found ? `Found: ${hs.label}` : 'Hidden spot'}
                style={{ left: `${coords.x}px`, top: `${coords.y}px` }}
                className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center p-0 cursor-pointer transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fbf4e4] ${
                  hs.found
                    ? 'bg-[#2f8f4e]/95 border-2 border-[#fbf4e4] shadow-[0_2px_6px_rgba(29,36,51,0.5)] scale-105'
                    : 'bg-transparent border-0 hover:scale-105'
                }`}
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#fbf4e4]" aria-hidden="true" />
                ) : hs.found ? (
                  <Check className="w-4 h-4 text-[#fbf4e4]" aria-hidden="true" />
                ) : (
                  <span
                    className={`relative flex items-center justify-center ${usePhotoBackdrop ? 'wq-photo-blend' : ''}`}
                  >
                    <HiddenObjectGlyph kind={kind} found={false} />
                    <span
                      aria-hidden="true"
                      style={{ animationDelay: twinkleDelay }}
                      className="pointer-events-none absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#fbf4e4] shadow-[0_0_5px_rgba(251,244,228,0.85)] animate-wq-faint-twinkle"
                    />
                  </span>
                )}
              </button>
            );
          })}

          {/* Layer 4: Foreground Occlusion Details (partially overlap hidden spots so they sit behind bushes/crates/leaves) */}
          {melakaSceneKey ? (
            <MelakaSceneForeground sceneKey={melakaSceneKey} />
          ) : extraSceneKey ? (
            <ExtraSceneForeground sceneKey={extraSceneKey} />
          ) : newCitySceneKey ? (
            <NewCitySceneForeground sceneKey={newCitySceneKey} />
          ) : borneoSceneKey ? (
            <EastCoastBorneoSceneForeground sceneKey={borneoSceneKey} />
          ) : (
            <svg
              viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
              width={SCENE_WIDTH}
              height={SCENE_HEIGHT}
              aria-hidden="true"
              className="absolute inset-0 block pointer-events-none z-20"
            >
              {/* Foreground Bushes & Tall Grass overlapping lower props */}
              <g fill="#2b7f45" stroke="#1d2433" strokeWidth="1.8" opacity="0.92">
                <ellipse cx="90" cy="300" rx="46" ry="18" />
                <ellipse cx="305" cy="300" rx="38" ry="15" />
                <ellipse cx="458" cy="302" rx="32" ry="14" />
                <ellipse cx="835" cy="298" rx="42" ry="16" />
                <ellipse cx="1185" cy="302" rx="38" ry="15" />
                <ellipse cx="1410" cy="302" rx="44" ry="16" />
              </g>
              {/* Light Foreground Foliage Tufts */}
              <g fill="#459d5f" opacity="0.88">
                <ellipse cx="76" cy="296" rx="22" ry="10" />
                <ellipse cx="318" cy="295" rx="19" ry="9" />
                <ellipse cx="848" cy="294" rx="22" ry="9" />
                <ellipse cx="1398" cy="296" rx="24" ry="10" />
              </g>
              {/* Soft Overhanging Leaf Sprigs partially framing upper edges */}
              <g fill="#2f8f4e" stroke="#1d2433" strokeWidth="1.4" opacity="0.84">
                <path d="M510 0 Q522 32 546 44 Q520 50 498 30 Z" />
                <path d="M1040 0 Q1050 28 1072 40 Q1048 48 1028 24 Z" />
              </g>
              {/* Partial foreground occlusion near each unfound hotspot (never blocks clicks!) */}
              {placedHotspots
                .filter(({ hs }) => !hs.found)
                .map(({ hs, coords }) => (
                  <path
                    key={`occ-${hs.id}`}
                    d={`M${coords.x - 18} ${coords.y + 16} Q${coords.x - 10} ${coords.y + 4} ${coords.x - 2} ${coords.y + 14} Q${coords.x + 8} ${coords.y + 6} ${coords.x + 14} ${coords.y + 16} Z`}
                    fill="#2f8f4e"
                    opacity="0.52"
                  />
                ))}
            </svg>
          )}
        </div>
      </div>

      {/* Left / Right Pan Arrow Buttons */}
      <button
        type="button"
        onClick={() => handlePanBy(-260)}
        disabled={scrollOffset <= 2}
        aria-label="Pan scene left"
        className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full border border-[#1d2433]/15 bg-[#fbf4e4]/92 text-[#1d2433] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] hover:bg-[#fffdf7] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a317]"
      >
        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => handlePanBy(260)}
        disabled={scrollOffset >= maxOffset - 2}
        aria-label="Pan scene right"
        className="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full border border-[#1d2433]/15 bg-[#fbf4e4]/92 text-[#1d2433] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] hover:bg-[#fffdf7] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a317]"
      >
        <ChevronRight className="w-5 h-5" aria-hidden="true" />
      </button>

      {/* Subtle Pan Indicator Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 z-30 w-36 h-1.5 rounded-full bg-[#1d2433]/55 border border-[#fbf4e4]/40 overflow-hidden"
      >
        <div
          className="h-full bg-[#e8a317] rounded-full transition-all duration-150"
          style={{
            width: `${Math.max(20, Math.round((viewportWidth / SCENE_WIDTH) * 100))}%`,
            marginLeft: `${Math.round(
              (scrollOffset / SCENE_WIDTH) * 100
            )}%`,
          }}
        />
      </div>
    </div>
  );
};
