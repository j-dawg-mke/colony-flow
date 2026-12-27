import type { BuiltLevel, LevelBlueprint } from '../types.ts';
import { LEVEL_BLUEPRINTS as LEVELS_1_TO_50 } from './art.ts';
import { LEVELS_51_TO_100 } from './artCh2_3.ts';
import { LEVELS_101_TO_150 } from './artCh4_5.ts';
import { buildLevel } from './generator.ts';

export const LEVEL_BLUEPRINTS: LevelBlueprint[] = [
  ...LEVELS_1_TO_50,
  ...LEVELS_51_TO_100,
  ...LEVELS_101_TO_150,
];

export const TOTAL_LEVELS = LEVEL_BLUEPRINTS.length;

export interface LevelChapter {
  id: string;
  label: string;
  subtitle: string;
  start: number;
  end: number;
}

export const LEVEL_CHAPTERS: LevelChapter[] = [
  { id: 'ch1', label: '1–50', subtitle: 'Classic Colony', start: 1, end: 50 },
  { id: 'ch2', label: '51–75', subtitle: 'Clever Tactics', start: 51, end: 75 },
  { id: 'ch3', label: '76–100', subtitle: 'Master Colony', start: 76, end: 100 },
  { id: 'ch4', label: '101–125', subtitle: 'Grand Architect', start: 101, end: 125 },
  { id: 'ch5', label: '126–150', subtitle: 'Legend of the Nest', start: 126, end: 150 },
];

export function getLevelBlueprint(levelNumber: number): LevelBlueprint {
  const clamped = Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(levelNumber)));
  return LEVEL_BLUEPRINTS[clamped - 1];
}

export function createLevel(levelNumber: number): BuiltLevel {
  return buildLevel(getLevelBlueprint(levelNumber));
}
