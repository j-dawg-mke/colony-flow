import type { BoosterType, SaveData } from './types';

const STORAGE_KEY = 'colony_flow_save_v1';

export const BOOSTER_UNLOCK_LEVELS: Record<BoosterType, number> = {
  extraSlot: 3,
  shuffle: 4,
  claw: 6,
  vacuum: 9,
};

export const BOOSTER_COSTS: Record<BoosterType, number> = {
  extraSlot: 60,
  shuffle: 50,
  claw: 70,
  vacuum: 100,
};

export function defaultSave(): SaveData {
  return {
    highestLevel: 1,
    currentLevel: 1,
    completedLevels: [],
    coins: 200,
    boosters: {
      extraSlot: 3,
      shuffle: 3,
      claw: 3,
      vacuum: 3,
    },
    settings: {
      sfx: true,
      music: true,
      haptics: true,
      zenUnlimited: false,
    },
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const base = defaultSave();
    return {
      highestLevel: typeof parsed.highestLevel === 'number' ? Math.max(1, parsed.highestLevel) : base.highestLevel,
      currentLevel: typeof parsed.currentLevel === 'number' ? Math.max(1, parsed.currentLevel) : base.currentLevel,
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      coins: typeof parsed.coins === 'number' ? Math.max(0, parsed.coins) : base.coins,
      boosters: {
        ...base.boosters,
        ...(parsed.boosters ?? {}),
      },
      settings: {
        ...base.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return defaultSave();
  }
}

export function persistSave(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted modes
  }
}
