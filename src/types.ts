export type ColorKey =
  | 'O' // Orange
  | 'Y' // Yellow
  | 'W' // White
  | 'K' // Charcoal / Black
  | 'R' // Red
  | 'P' // Bright Pink
  | 'L' // Light Pink
  | 'C' // Cyan / Sky Blue
  | 'B' // Royal Blue
  | 'D' // Deep Navy / Dark Blue
  | 'G' // Bright Green
  | 'E' // Dark Forest Green
  | 'M' // Lime Green
  | 'V' // Violet / Purple
  | 'N' // Brown
  | 'T' // Tan / Peach
  | 'A'; // Maroon / Dark Red

export type DifficultyTier = 'normal' | 'hard' | 'super';

export type BoosterType = 'extraSlot' | 'shuffle' | 'claw' | 'vacuum';

export interface PaletteEntry {
  key: ColorKey;
  name: string;
  top: string;
  topLight: string;
  side: string;
  deep: string;
  stroke: string;
  antBody: string;
  antLight: string;
}

export interface GridCell {
  r: number;
  c: number;
  color: ColorKey;
  state: 'alive' | 'claimed' | 'cleared';
  /** Mystery '?' tile on the board that reveals its true color when adjacent to open space */
  hiddenFood: boolean;
  /** Animation progress 0..1 when flipping from mystery to revealed */
  revealAnim: number;
  /** Optional colored key resting on top of this pixel; collecting this pixel unlocks matching padlocked tray box */
  keyColor?: ColorKey;
  /** Visual pop-in or wobble */
  scale: number;
  hitFlash: number;
}

export interface BoxItem {
  id: string;
  color: ColorKey;
  total: number;
  remaining: number;
  /** Mystery '?' box in tray; reveals when reaching front row or entering slot */
  mystery: boolean;
  revealAnim: number;
  /** Padlocked box in tray; unlocked when matching keyColor pixel is harvested */
  lockedByKey?: ColorKey;
  unlockAnim: number;
  /** Shared linkId if physically connected by a pipe to 1..3 other boxes */
  linkId?: string;
  linkDir?: 'horizontal' | 'vertical';
  /** Current visual position (in canvas CSS pixels) for smooth spring tweening */
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  scale: number;
  shake: number;
  /** When remaining hits 0 in a waiting slot: pop animation 0..1 */
  vanishing: boolean;
  vanishProgress: number;
  /** Last time an ant was dispatched from this box */
  lastSpawnMs: number;
}

export interface SlotState {
  index: number;
  box: BoxItem | null;
}

export interface Point {
  x: number;
  y: number;
}

export interface AntEntity {
  id: number;
  color: ColorKey;
  boxId: string;
  targetR: number;
  targetC: number;
  phase: 'toTarget' | 'toNest';
  waypoints: Point[];
  waypointIndex: number;
  x: number;
  y: number;
  angle: number;
  legPhase: number;
  carryingCube: boolean;
  carriedColor: ColorKey;
  scale: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  shape: 'circle' | 'square' | 'star' | 'ring';
  rotation: number;
  vRot: number;
}

export interface FlyingKey {
  color: ColorKey;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  targetBoxId: string;
  progress: number; // 0..1
}

export interface ClawAnim {
  slotIndex: number;
  x: number;
  y: number;
  progress: number; // 0..1
  boxColor: ColorKey;
  boxRemaining: number;
}

export interface VacuumAnim {
  color: ColorKey;
  originX: number;
  originY: number;
  progress: number; // 0..1
  pulledCubes: { startX: number; startY: number; delay: number; color: ColorKey }[];
}

export interface LevelBlueprint {
  level: number;
  title: string;
  theme: string;
  tier: DifficultyTier;
  /** Pixel art rows using ColorKey characters and '.' for empty space */
  art: string[];
  /** Number of tray columns (3 or 4) */
  trayCols?: 3 | 4;
  /** Feature flags for authentic progressive difficulty */
  mechanics?: {
    mysteryTray?: number;      // count of mystery '?' boxes in tray
    linkedPairs?: number;      // count of connected horizontal/vertical pairs
    linkedChainSize?: number;  // optional 3- or 4-box chain
    mysteryBoard?: boolean;    // add mystery '?' pixel cluster on inner board
    keys?: number;             // count of colored key + padlocked tray box pairs
    /** Strategic difficulty (0 = classic Lv.1-50, 1..5 = progressively trickier burials & interleaved columns) */
    burialLevel?: number;
    /** Target peel fraction (0.20..0.60) for placing keys deeper inside the board */
    keyDepth?: number;
    /** Smaller chunks create tighter tray puzzles (e.g. 0.75..1.0) */
    chunkScale?: number;
  };
  /** Optional deterministic seed tweak */
  seed?: number;
}

export interface BuiltLevel {
  blueprint: LevelBlueprint;
  rows: number;
  cols: number;
  cells: (GridCell | null)[][];
  trayColumns: BoxItem[][];
  totalPixels: number;
  colorCounts: Record<string, number>;
}

export interface SaveData {
  highestLevel: number;
  currentLevel: number;
  completedLevels: number[];
  coins: number;
  boosters: Record<BoosterType, number>;
  settings: {
    sfx: boolean;
    music: boolean;
    haptics: boolean;
    zenUnlimited: boolean;
  };
}

export type GamePhase = 'playing' | 'won' | 'lost';

export interface EngineCallbacks {
  onStateChange: () => void;
  onWin: (level: number, title: string, coinsEarned: number) => void;
  onLose: (level: number) => void;
  onToast: (message: string) => void;
}
