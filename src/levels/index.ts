import type { BuiltLevel, LevelBlueprint } from '../types';
import { LEVEL_BLUEPRINTS } from './art';
import { buildLevel } from './generator';

export const TOTAL_LEVELS = LEVEL_BLUEPRINTS.length;

export function getLevelBlueprint(levelNumber: number): LevelBlueprint {
  const clamped = Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(levelNumber)));
  return LEVEL_BLUEPRINTS[clamped - 1];
}

export function createLevel(levelNumber: number): BuiltLevel {
  return buildLevel(getLevelBlueprint(levelNumber));
}

export { LEVEL_BLUEPRINTS };
