export interface LevelDefinition {
  level: number;
  title: string;
  minXp: number;
}

export const LEVEL_DEFINITIONS: readonly LevelDefinition[] = [
  { level: 1, title: 'Backpacker', minXp: 0 },
  { level: 2, title: 'Kampung Explorer', minXp: 100 },
  { level: 3, title: 'City Hopper', minXp: 250 },
  { level: 4, title: 'Island Voyager', minXp: 450 },
  { level: 5, title: 'Jalan-Jalan Legend', minXp: 700 },
] as const;

export function computeLevelFromXp(xp: number): number {
  const safeXp = Math.max(0, Math.floor(xp));
  let resolvedLevel = 1;
  for (const def of LEVEL_DEFINITIONS) {
    if (safeXp >= def.minXp) {
      resolvedLevel = def.level;
    }
  }
  return resolvedLevel;
}

export function getLevelTitle(level: number): string {
  const clamped = Math.max(1, Math.min(LEVEL_DEFINITIONS.length, Math.floor(level)));
  return LEVEL_DEFINITIONS[clamped - 1]?.title ?? 'Backpacker';
}

export interface XpProgressInfo {
  level: number;
  title: string;
  xp: number;
  currentLevelMinXp: number;
  nextLevelMinXp: number | null;
  xpIntoLevel: number;
  xpNeededForNext: number;
  progressPercent: number;
  isMaxLevel: boolean;
}

export function getXpProgress(xp: number): XpProgressInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  const level = computeLevelFromXp(safeXp);
  const currentDef = LEVEL_DEFINITIONS[level - 1] ?? LEVEL_DEFINITIONS[0];
  const nextDef = LEVEL_DEFINITIONS[level] ?? null;

  if (!nextDef) {
    return {
      level,
      title: currentDef.title,
      xp: safeXp,
      currentLevelMinXp: currentDef.minXp,
      nextLevelMinXp: null,
      xpIntoLevel: safeXp - currentDef.minXp,
      xpNeededForNext: 0,
      progressPercent: 100,
      isMaxLevel: true,
    };
  }

  const span = Math.max(1, nextDef.minXp - currentDef.minXp);
  const xpIntoLevel = Math.max(0, safeXp - currentDef.minXp);
  const progressPercent = Math.min(100, Math.max(0, Math.round((xpIntoLevel / span) * 100)));

  return {
    level,
    title: currentDef.title,
    xp: safeXp,
    currentLevelMinXp: currentDef.minXp,
    nextLevelMinXp: nextDef.minXp,
    xpIntoLevel,
    xpNeededForNext: Math.max(0, nextDef.minXp - safeXp),
    progressPercent,
    isMaxLevel: false,
  };
}
