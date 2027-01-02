import type { LevelBlueprint } from '../types.ts';
import { paint } from './pixelPainter.ts';

/**
 * Levels 101-150:
 * - Chapter 4: Grand Architect (Lv.101-125, 24x24 intricate murals, burials 4, deep keys & chains)
 * - Chapter 5: Legend of the Nest (Lv.126-150, 26x26 grand puzzles, maximum tactical tension, finale Lv.150!)
 */
export const LEVELS_101_TO_150: LevelBlueprint[] = [
  // ==================== CHAPTER 4: GRAND ARCHITECT (101-125, 24x24) ====================
  {
    level: 101,
    title: 'Koi Pond',
    theme: 'Nature',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 3, chunkScale: 0.9 },
    art: paint(18, 'B', (p) => {
      p.ellipse(4, 4, 2.5, 2.2, 'G');
      p.ellipse(14, 14, 2.6, 2.2, 'E');
      p.set(4, 4, 'P').set(14, 14, 'L');
      p.ellipse(7, 10, 3.5, 2.2, 'O');
      p.ellipse(8, 10, 1.8, 1.2, 'W');
      p.rect(5, 13, 8, 15, 'R');
      p.ellipse(12, 7, 3.4, 2.2, 'W');
      p.ellipse(12, 7, 1.8, 1.2, 'R');
      p.rect(11, 2, 13, 4, 'O');
      p.outline('D');
    }, 24),
  },
  {
    level: 102,
    title: 'Fortune Cat',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, keys: 2, keyDepth: 0.45 },
    art: paint(18, 'R', (p) => {
      p.symRect(2, 4, 4, 6, 'W');
      p.sym(3, 5, 'P');
      p.ellipse(7.5, 8.5, 5.2, 4.2, 'W');
      p.sym(6, 6, 'K');
      p.sym(8, 5, 'L');
      p.rect(10, 4, 11, 13, 'R');
      p.ellipse(11, 8.5, 1.4, 1.4, 'Y');
      p.ellipse(13.5, 8.5, 5.4, 3.2, 'W');
      p.rect(12, 7, 15, 10, 'Y');
      p.rect(6, 13, 11, 15, 'W');
      p.outline('K');
    }, 24),
  },
  {
    level: 103,
    title: 'Star Telescope',
    theme: 'Space',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryBoard: true, mysteryTray: 3 },
    art: paint(18, 'D', (p) => {
      p.set(2, 2, 'Y', false).set(3, 14, 'Y', false).set(5, 15, 'W', false).set(12, 2, 'W', false);
      p.line(3, 4, 9, 13, 'W');
      p.line(4, 3, 10, 12, 'C');
      p.rect(2, 2, 5, 5, 'Y');
      p.rect(8, 12, 10, 14, 'O');
      p.line(9, 9, 15, 5, 'N');
      p.line(9, 9, 15, 13, 'N');
      p.line(9, 9, 16, 9, 'N');
      p.outline('K');
    }, 24),
  },
  {
    level: 104,
    title: 'Lantern Glow',
    theme: 'Seasonal',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 4, mysteryTray: 3 },
    art: paint(18, 'D', (p) => {
      p.rect(1, 8, 2, 9, 'Y');
      p.rect(3, 6, 4, 11, 'K');
      p.ellipse(8.5, 8.5, 5.5, 4.6, 'R');
      p.ellipse(8.5, 8.5, 3.6, 4.2, 'O');
      p.ellipse(8.5, 8.5, 1.8, 3.6, 'Y');
      p.rect(13, 6, 14, 11, 'K');
      p.rect(15, 7, 16, 10, 'Y');
      p.outline('K');
    }, 24),
  },
  {
    level: 105,
    title: 'Treasure Chest',
    theme: 'Treasure',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, keys: 3, keyDepth: 0.45, mysteryTray: 3, chunkScale: 0.88 },
    art: paint(18, 'B', (p) => {
      p.bgBand(13, 17, 'T');
      p.rect(4, 2, 8, 15, 'N');
      p.rect(6, 3, 9, 14, 'Y');
      p.set(7, 5, 'R').set(7, 8, 'C').set(7, 11, 'G').set(6, 9, 'P');
      p.rect(9, 2, 14, 15, 'N');
      p.rect(9, 2, 10, 15, 'O');
      p.rect(10, 7, 12, 10, 'Y');
      p.set(11, 8, 'K').set(11, 9, 'K');
      p.outline('K');
    }, 24),
  },
  {
    level: 106,
    title: 'Coral Seahorse',
    theme: 'Ocean',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryBoard: true },
    art: paint(18, 'B', (p) => {
      p.bgBand(14, 17, 'T');
      p.rect(11, 2, 14, 4, 'G').rect(10, 13, 14, 15, 'P');
      p.ellipse(5, 8.5, 2.8, 2.5, 'O');
      p.rect(5, 11, 6, 13, 'O');
      p.set(4, 9, 'W').set(4, 10, 'K');
      p.ellipse(9.5, 7.5, 3.0, 3.4, 'O');
      p.rect(8, 8, 11, 10, 'Y');
      p.ring(13, 9, 2.5, 2.2, 1.0, 1.0, 'O');
      p.outline('A');
    }, 24),
  },
  {
    level: 107,
    title: 'Warm Croissant',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 4 },
    art: paint(18, 'L', (p) => {
      p.ellipse(9.5, 8.5, 6.8, 5.2, 'W');
      p.ellipse(9, 8.5, 5.6, 3.6, 'O');
      p.ellipse(8.5, 8.5, 3.6, 2.8, 'Y');
      p.rect(11, 3, 13, 5, 'N');
      p.rect(11, 12, 13, 14, 'N');
      p.line(6, 7, 10, 6, 'N').line(6, 10, 10, 11, 'N');
      p.outline('K');
    }, 24),
  },
  {
    level: 108,
    title: 'Origami Crane',
    theme: 'Art',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, keys: 1, keyDepth: 0.48 },
    art: paint(18, 'C', (p) => {
      p.tri(2, 9, 8.5, 6.5, 'W');
      p.tri(4, 10, 11, 4.5, 'L');
      p.line(3, 3, 11, 6, 'P');
      p.rect(2, 2, 4, 4, 'R');
      p.invTri(9, 15, 8.5, 5, 'W');
      p.invTri(10, 14, 8.5, 3, 'P');
      p.outline('D');
    }, 24),
  },
  {
    level: 109,
    title: 'Steam Engine',
    theme: 'Travel',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 3 },
    art: paint(18, 'C', (p) => {
      p.bgBand(14, 17, 'G');
      p.ellipse(2, 6, 2.2, 1.4, 'W', false).ellipse(3, 9, 2.4, 1.4, 'W', false);
      p.rect(4, 3, 7, 5, 'K');
      p.rect(7, 2, 12, 10, 'R');
      p.rect(5, 9, 12, 15, 'B');
      p.rect(6, 10, 9, 14, 'Y');
      p.rect(11, 1, 13, 15, 'K');
      p.ellipse(13, 4, 1.6, 1.6, 'Y');
      p.ellipse(13, 9, 1.6, 1.6, 'Y');
      p.ellipse(13, 13, 1.6, 1.6, 'Y');
      p.outline('K');
    }, 24),
  },
  {
    level: 110,
    title: 'Dragon Pagoda',
    theme: 'Buildings',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedChainSize: 3, linkedPairs: 3, keys: 3, keyDepth: 0.48, mysteryBoard: true, chunkScale: 0.85 },
    art: paint(18, 'O', (p) => {
      p.bgBand(0, 5, 'P');
      p.bgBand(15, 17, 'E');
      p.tri(1, 4, 8.5, 4, 'D');
      p.rect(5, 6, 6, 11, 'W');
      p.tri(6, 8, 8.5, 6, 'R');
      p.rect(9, 5, 10, 12, 'Y');
      p.tri(10, 12, 8.5, 7, 'D');
      p.rect(13, 4, 15, 13, 'R');
      p.rect(13, 7, 15, 10, 'Y');
      p.outline('K');
    }, 24),
  },
  {
    level: 111,
    title: 'Glass Terrarium',
    theme: 'Nature',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryBoard: true },
    art: paint(18, 'L', (p) => {
      p.rect(2, 6, 3, 11, 'N');
      p.ellipse(10, 8.5, 6.2, 5.8, 'C');
      p.rect(12, 3, 15, 14, 'N');
      p.rect(11, 4, 12, 13, 'G');
      p.rect(7, 5, 11, 7, 'E');
      p.ellipse(9, 11, 2.2, 2.2, 'M');
      p.set(7, 11, 'R').set(8, 12, 'Y');
      p.outline('D');
    }, 24),
  },
  {
    level: 112,
    title: 'Forest Hedgehog',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 4 },
    art: paint(18, 'M', (p) => {
      p.bgBand(14, 17, 'E');
      p.ellipse(9, 9.5, 6.0, 5.0, 'N');
      p.ellipse(8.5, 10, 4.6, 3.6, 'A');
      p.ellipse(10, 5.5, 3.6, 3.2, 'T');
      p.set(9, 4, 'K').set(10, 2, 'K').set(11, 5, 'P');
      p.set(6, 8, 'R').set(6, 11, 'Y').set(8, 13, 'G');
      p.outline('K');
    }, 24),
  },
  {
    level: 113,
    title: 'Golden Pretzel',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, keys: 2, keyDepth: 0.48 },
    art: paint(18, 'C', (p) => {
      p.ring(8, 8.5, 6.4, 5.6, 3.6, 3.0, 'N');
      p.line(5, 4, 13, 13, 'O');
      p.line(5, 13, 13, 4, 'O');
      p.set(5, 6, 'W').set(5, 11, 'W').set(9, 3, 'W').set(9, 14, 'W').set(12, 8, 'W');
      p.outline('K');
    }, 24),
  },
  {
    level: 114,
    title: 'Ringed Saturn',
    theme: 'Space',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 4, mysteryTray: 3 },
    art: paint(18, 'D', (p) => {
      p.set(2, 3, 'Y', false).set(3, 15, 'W', false).set(15, 2, 'Y', false).set(15, 14, 'W', false);
      p.ellipse(8.5, 8.5, 4.4, 4.4, 'O');
      p.rect(7, 4, 8, 13, 'Y');
      p.rect(9, 4, 10, 13, 'T');
      p.line(12, 1, 5, 16, 'C');
      p.line(13, 2, 6, 16, 'W');
      p.outline('K');
    }, 24),
  },
  {
    level: 115,
    title: 'Peacock Plume',
    theme: 'Animals',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 4, keys: 2, keyDepth: 0.5, mysteryBoard: true, chunkScale: 0.85 },
    art: paint(18, 'T', (p) => {
      p.ellipse(7, 8.5, 5.6, 6.2, 'E');
      p.ellipse(7, 8.5, 4.2, 4.6, 'G');
      p.ellipse(7, 8.5, 3.0, 3.2, 'C');
      p.ellipse(7, 8.5, 1.8, 2.0, 'D');
      p.set(6, 8, 'Y').set(6, 9, 'Y');
      p.rect(12, 8, 16, 9, 'N');
      p.outline('K');
    }, 24),
  },
  {
    level: 116,
    title: 'Vintage Radio',
    theme: 'Retro',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 4 },
    art: paint(18, 'Y', (p) => {
      p.line(1, 14, 5, 6, 'K');
      p.rect(5, 2, 14, 15, 'N');
      p.rect(6, 3, 13, 14, 'O');
      p.rect(7, 4, 12, 9, 'T');
      p.rect(8, 5, 8, 8, 'K').rect(10, 5, 10, 8, 'K');
      p.rect(7, 11, 9, 13, 'C');
      p.ellipse(11.5, 12, 1.2, 1.2, 'W');
      p.outline('K');
    }, 24),
  },
  {
    level: 117,
    title: 'Winter Globe',
    theme: 'Seasonal',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryBoard: true, keys: 1, keyDepth: 0.5 },
    art: paint(18, 'D', (p) => {
      p.ellipse(7.5, 8.5, 6.0, 5.6, 'C');
      p.tri(4, 10, 8.5, 3, 'E');
      p.set(3, 8, 'Y').set(6, 7, 'R').set(8, 9, 'Y');
      p.set(4, 5, 'W').set(5, 12, 'W').set(7, 4, 'W');
      p.rect(10, 4, 12, 13, 'W');
      p.rect(12, 4, 15, 13, 'R');
      p.rect(13, 6, 14, 11, 'Y');
      p.outline('K');
    }, 24),
  },
  {
    level: 118,
    title: 'Mango Dessert',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 4 },
    art: paint(18, 'M', (p) => {
      p.ellipse(9.5, 8.5, 6.8, 5.5, 'E');
      p.ellipse(9.5, 8.5, 5.8, 4.5, 'W');
      p.ellipse(8.5, 6.5, 3.0, 2.8, 'Y');
      p.ellipse(8.5, 6.5, 1.8, 1.8, 'O');
      p.ellipse(10.5, 11, 2.6, 2.4, 'W');
      p.set(9, 10, 'G').set(9, 11, 'G');
      p.outline('K');
    }, 24),
  },
  {
    level: 119,
    title: 'Sea Turtle',
    theme: 'Ocean',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 4, keys: 2, keyDepth: 0.48 },
    art: paint(18, 'C', (p) => {
      p.ellipse(4, 8.5, 2.2, 2.2, 'M');
      p.sym(3, 7, 'K');
      p.symRect(6, 2, 9, 4, 'M');
      p.symRect(12, 3, 14, 5, 'M');
      p.ellipse(9.5, 8.5, 4.5, 4.8, 'E');
      p.diamond(9.5, 8.5, 3, 'G');
      p.diamond(9.5, 8.5, 1, 'Y');
      p.outline('D');
    }, 24),
  },
  {
    level: 120,
    title: 'Clockwork Owl',
    theme: 'Retro',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedChainSize: 3, linkedPairs: 3, keys: 3, keyDepth: 0.5, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(18, 'D', (p) => {
      p.ellipse(8.5, 8.5, 5.8, 6.4, 'N');
      p.ellipse(9.5, 8.5, 4.2, 4.5, 'O');
      p.symRect(5, 5, 7, 7, 'Y');
      p.sym(6, 6, 'C');
      p.rect(8, 8, 9, 9, 'W');
      p.ring(11.5, 8.5, 2.4, 2.0, 1.0, 0.8, 'Y');
      p.symRect(14, 6, 15, 7, 'Y');
      p.outline('K');
    }, 24),
  },
  {
    level: 121,
    title: 'Violin Sonata',
    theme: 'Music',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryBoard: true },
    art: paint(18, 'V', (p) => {
      p.rect(1, 8, 6, 9, 'K');
      p.ellipse(8, 8.5, 3.4, 2.6, 'O');
      p.ellipse(12.5, 8.5, 4.5, 3.2, 'O');
      p.ellipse(12.5, 8.5, 3.0, 2.0, 'N');
      p.rect(6, 8, 13, 9, 'K');
      p.rect(11, 7, 11, 10, 'Y');
      p.line(3, 14, 15, 3, 'T');
      p.outline('K');
    }, 24),
  },
  {
    level: 122,
    title: 'Totem Mask',
    theme: 'Art',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 4, mysteryTray: 4 },
    art: paint(18, 'T', (p) => {
      p.symRect(4, 1, 7, 4, 'C');
      p.symRect(9, 1, 12, 4, 'R');
      p.rect(2, 5, 15, 12, 'N');
      p.rect(3, 6, 6, 11, 'Y');
      p.sym(5, 7, 'K');
      p.rect(7, 6, 10, 11, 'R');
      p.rect(8, 7, 9, 10, 'W');
      p.rect(11, 6, 14, 11, 'G');
      p.rect(12, 7, 13, 10, 'Y');
      p.outline('K');
    }, 24),
  },
  {
    level: 123,
    title: 'Campfire Tent',
    theme: 'Nature',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, keys: 2, keyDepth: 0.5 },
    art: paint(18, 'D', (p) => {
      p.bgBand(13, 17, 'E');
      p.set(2, 3, 'Y', false).set(3, 14, 'W', false).ellipse(3, 12, 1.4, 1.4, 'Y', false);
      p.tri(4, 13, 6, 5, 'O');
      p.tri(7, 13, 6, 2.5, 'K');
      p.tri(8, 13, 13.5, 2.5, 'R');
      p.tri(10, 13, 13.5, 1.4, 'Y');
      p.rect(13, 11, 14, 15, 'N');
      p.outline('K');
    }, 24),
  },
  {
    level: 124,
    title: 'Swiss Roll',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryBoard: true, mysteryTray: 3 },
    art: paint(18, 'C', (p) => {
      p.ellipse(9, 8.5, 6.2, 5.8, 'P');
      p.ellipse(9, 8.5, 5.0, 4.6, 'W');
      p.ellipse(9, 8.5, 3.6, 3.2, 'L');
      p.ellipse(9, 8.5, 2.2, 2.0, 'W');
      p.set(9, 8, 'R').set(9, 9, 'R');
      p.set(3, 8, 'R').set(3, 9, 'G');
      p.outline('A');
    }, 24),
  },
  {
    level: 125,
    title: 'Crystal Castle',
    theme: 'Buildings',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedChainSize: 3, linkedPairs: 3, keys: 3, keyDepth: 0.5, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(18, 'D', (p) => {
      p.tri(1, 5, 8.5, 2.5, 'C');
      p.symRect(4, 2, 14, 4, 'B');
      p.sym(3, 3, 'C');
      p.rect(5, 5, 14, 12, 'W');
      p.rect(7, 6, 9, 11, 'C');
      p.rect(11, 7, 14, 10, 'V');
      p.rect(12, 8, 14, 9, 'Y');
      p.bgBand(15, 17, 'E');
      p.outline('K');
    }, 24),
  },

  // ==================== CHAPTER 5: LEGEND OF THE NEST (126-150, 26x26) ====================
  {
    level: 126,
    title: 'Solar Eclipse',
    theme: 'Space',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryTray: 4, chunkScale: 0.85 },
    art: paint(18, 'D', (p) => {
      p.diamond(8.5, 8.5, 8, 'O');
      p.ellipse(8.5, 8.5, 6.2, 6.2, 'Y');
      p.ellipse(8.5, 8.5, 4.8, 4.8, 'W');
      p.ellipse(8.5, 8.5, 3.8, 3.8, 'K');
      p.set(6, 6, 'V').set(11, 11, 'V');
      p.outline('A');
    }, 26),
  },
  {
    level: 127,
    title: 'Royal Koi',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, keys: 2, keyDepth: 0.5, mysteryBoard: true },
    art: paint(18, 'E', (p) => {
      p.ring(8.5, 8.5, 7.2, 7.2, 5.8, 5.8, 'C');
      p.ellipse(8.5, 8.5, 5.5, 5.5, 'B');
      p.ellipse(7, 8, 4.0, 2.6, 'R');
      p.ellipse(7, 8, 2.2, 1.4, 'W');
      p.ellipse(11, 9, 3.8, 2.4, 'Y');
      p.ellipse(11, 9, 2.0, 1.2, 'O');
      p.outline('D');
    }, 26),
  },
  {
    level: 128,
    title: 'Coral Reef Arch',
    theme: 'Ocean',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryTray: 4 },
    art: paint(18, 'C', (p) => {
      p.bgBand(14, 17, 'T');
      p.ring(13, 8.5, 7.2, 8.5, 4.2, 5.5, 'P');
      p.ring(13, 8.5, 5.8, 7.0, 4.4, 5.6, 'O');
      p.rect(14, 0, 17, 17, 'T', false);
      p.ellipse(10, 8.5, 2.4, 1.6, 'Y');
      p.set(10, 7, 'K');
      p.rect(11, 2, 14, 3, 'G').rect(11, 14, 14, 15, 'V');
      p.outline('D');
    }, 26),
  },
  {
    level: 129,
    title: 'Stained Rose',
    theme: 'Art',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryBoard: true, keys: 2, keyDepth: 0.52 },
    art: paint(18, 'K', (p) => {
      p.border('B', 1);
      p.diamond(8.5, 8.5, 7, 'V');
      p.ellipse(8.5, 8.5, 5.2, 5.2, 'R');
      p.diamond(8.5, 8.5, 4, 'P');
      p.ellipse(8.5, 8.5, 2.2, 2.2, 'Y');
      p.sym(3, 3, 'C').sym(14, 3, 'G');
      p.outline('K');
    }, 26),
  },
  {
    level: 130,
    title: 'Astral Compass',
    theme: 'Adventure',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedChainSize: 3, linkedPairs: 3, keys: 3, keyDepth: 0.52, mysteryBoard: true, chunkScale: 0.82 },
    art: paint(18, 'D', (p) => {
      p.ring(8.5, 8.5, 7.2, 7.2, 5.8, 5.8, 'Y');
      p.ellipse(8.5, 8.5, 5.6, 5.6, 'B');
      p.rect(2, 8, 15, 9, 'W');
      p.rect(8, 2, 9, 15, 'W');
      p.diamond(8.5, 8.5, 3, 'R');
      p.diamond(8.5, 8.5, 1, 'Y');
      p.outline('K');
    }, 26),
  },
  {
    level: 131,
    title: 'Golden Scarab',
    theme: 'Treasure',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, keys: 2, keyDepth: 0.52 },
    art: paint(18, 'T', (p) => {
      p.ellipse(3.5, 8.5, 2.2, 2.0, 'R');
      p.symRect(4, 2, 11, 4, 'C');
      p.ellipse(10, 8.5, 4.4, 5.4, 'Y');
      p.ellipse(10, 8.5, 3.0, 3.8, 'O');
      p.rect(7, 8, 14, 9, 'D');
      p.ellipse(8, 8.5, 1.4, 1.4, 'C');
      p.outline('K');
    }, 26),
  },
  {
    level: 132,
    title: 'Moon Pagoda',
    theme: 'Buildings',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryTray: 4 },
    art: paint(18, 'D', (p) => {
      p.ellipse(5, 13, 3.2, 3.2, 'Y', false);
      p.bgBand(14, 17, 'B');
      p.tri(3, 6, 7.5, 4.5, 'A');
      p.rect(7, 5, 9, 10, 'W');
      p.tri(9, 11, 7.5, 5.5, 'R');
      p.rect(12, 4, 14, 11, 'N');
      p.rect(12, 6, 14, 9, 'O');
      p.outline('K');
    }, 26),
  },
  {
    level: 133,
    title: 'Ferris Wheel',
    theme: 'Travel',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryBoard: true },
    art: paint(18, 'C', (p) => {
      p.bgBand(15, 17, 'G');
      p.ring(7.5, 8.5, 6.2, 6.2, 4.8, 4.8, 'W');
      p.line(2, 8.5, 13, 8.5, 'Y').line(7.5, 3, 7.5, 14, 'Y');
      p.line(8, 8.5, 15, 4, 'D').line(8, 8.5, 15, 13, 'D');
      p.set(2, 8, 'R').set(2, 9, 'R').set(7, 2, 'P').set(7, 15, 'P').set(13, 8, 'O').set(4, 4, 'V').set(4, 13, 'G');
      p.ellipse(7.5, 8.5, 1.6, 1.6, 'R');
      p.outline('K');
    }, 26),
  },
  {
    level: 134,
    title: 'Aurora Peaks',
    theme: 'Nature',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryTray: 4 },
    art: paint(18, 'D', (p) => {
      p.bgBand(1, 3, 'M');
      p.bgBand(3, 5, 'C');
      p.bgBand(5, 6, 'V');
      p.tri(6, 15, 5, 5, 'B');
      p.tri(5, 15, 12, 6, 'V');
      p.tri(6, 9, 5, 2, 'W');
      p.tri(5, 9, 12, 2.5, 'W');
      p.bgBand(15, 17, 'E');
      p.outline('K');
    }, 26),
  },
  {
    level: 135,
    title: 'Royal Griffin',
    theme: 'Fantasy',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedChainSize: 3, linkedPairs: 4, keys: 3, keyDepth: 0.52, chunkScale: 0.82 },
    art: paint(18, 'A', (p) => {
      p.symRect(2, 1, 8, 5, 'Y');
      p.symRect(3, 2, 6, 4, 'O');
      p.ellipse(6, 8.5, 3.2, 3.0, 'W');
      p.rect(5, 11, 7, 13, 'Y');
      p.set(5, 9, 'K');
      p.ellipse(11.5, 8.5, 4.4, 3.6, 'O');
      p.ellipse(11.5, 8.5, 2.6, 2.2, 'Y');
      p.symRect(14, 5, 16, 7, 'N');
      p.outline('K');
    }, 26),
  },
  {
    level: 136,
    title: 'Clockwork Bee',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryTray: 4 },
    art: paint(18, 'L', (p) => {
      p.symRect(2, 2, 6, 6, 'C');
      p.symRect(3, 3, 5, 5, 'W');
      p.ellipse(10, 8.5, 5.5, 4.2, 'Y');
      p.rect(6, 6, 14, 7, 'K');
      p.rect(6, 10, 14, 11, 'K');
      p.set(9, 4, 'W').set(9, 13, 'R');
      p.outline('K');
    }, 26),
  },
  {
    level: 137,
    title: 'Haunted Manor',
    theme: 'Buildings',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryBoard: true, keys: 2, keyDepth: 0.52 },
    art: paint(18, 'D', (p) => {
      p.ellipse(3, 14, 2.2, 2.2, 'Y', false);
      p.tri(1, 5, 8.5, 4, 'V');
      p.symRect(4, 2, 14, 5, 'V');
      p.rect(5, 5, 14, 12, 'K');
      p.symRect(7, 3, 8, 4, 'Y');
      p.rect(7, 7, 9, 10, 'O');
      p.rect(11, 7, 14, 10, 'N');
      p.bgBand(15, 17, 'E');
      p.outline('K');
    }, 26),
  },
  {
    level: 138,
    title: 'Ramen Stall',
    theme: 'Buildings',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryTray: 4 },
    art: paint(18, 'D', (p) => {
      p.rect(2, 1, 5, 16, 'A');
      p.rect(5, 2, 7, 15, 'R');
      p.rect(6, 3, 7, 5, 'W').rect(6, 7, 7, 10, 'W').rect(6, 12, 7, 14, 'W');
      p.rect(8, 2, 12, 15, 'Y');
      p.ellipse(10, 5, 1.4, 1.4, 'O').ellipse(10, 12, 1.4, 1.4, 'O');
      p.rect(12, 1, 16, 16, 'N');
      p.rect(13, 3, 15, 14, 'T');
      p.outline('K');
    }, 26),
  },
  {
    level: 139,
    title: 'Prism Diamond',
    theme: 'Treasure',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryBoard: true, mysteryTray: 3 },
    art: paint(18, 'V', (p) => {
      p.diamond(8.5, 8.5, 7, 'C');
      p.diamond(8.5, 8.5, 5, 'W');
      p.diamond(8.5, 8.5, 4, 'B');
      p.diamond(8.5, 8.5, 2, 'P');
      p.set(8, 8, 'Y').set(9, 9, 'Y');
      p.outline('D');
    }, 26),
  },
  {
    level: 140,
    title: 'Kraken Galleon',
    theme: 'Ocean',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedChainSize: 3, linkedPairs: 4, keys: 3, keyDepth: 0.55, mysteryBoard: true, chunkScale: 0.8 },
    art: paint(18, 'D', (p) => {
      p.bgBand(12, 17, 'B');
      p.rect(2, 8, 9, 8, 'N');
      p.rect(3, 5, 8, 12, 'W');
      p.rect(9, 4, 12, 13, 'N');
      p.ellipse(13.5, 8.5, 4.2, 2.8, 'P');
      p.sym(13, 7, 'Y');
      p.line(11, 3, 15, 1, 'R').line(11, 14, 15, 16, 'R');
      p.line(12, 4, 16, 5, 'P').line(12, 13, 16, 12, 'P');
      p.outline('K');
    }, 26),
  },
  {
    level: 141,
    title: 'Enchanted Tree',
    theme: 'Fantasy',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryTray: 4 },
    art: paint(18, 'D', (p) => {
      p.bgBand(14, 17, 'E');
      p.ellipse(6, 8.5, 6.4, 4.8, 'V');
      p.ellipse(5.5, 8.5, 4.6, 3.4, 'P');
      p.set(4, 6, 'Y').set(5, 11, 'C').set(7, 8, 'W').set(3, 9, 'L');
      p.rect(10, 7, 15, 10, 'N');
      p.rect(12, 8, 15, 9, 'Y');
      p.outline('K');
    }, 26),
  },
  {
    level: 142,
    title: 'Cyber Synth',
    theme: 'Music',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, keys: 2, keyDepth: 0.55 },
    art: paint(18, 'K', (p) => {
      p.border('V', 1);
      p.rect(3, 2, 14, 15, 'D');
      p.rect(4, 3, 8, 14, 'C');
      p.rect(5, 4, 7, 13, 'P');
      p.set(6, 5, 'Y').set(6, 8, 'W').set(6, 11, 'M');
      p.rect(10, 3, 13, 14, 'W');
      p.rect(10, 5, 11, 5, 'K').rect(10, 8, 11, 8, 'K').rect(10, 11, 11, 11, 'K');
      p.outline('K');
    }, 26),
  },
  {
    level: 143,
    title: 'Lotus Temple',
    theme: 'Flowers',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryBoard: true, mysteryTray: 4 },
    art: paint(18, 'B', (p) => {
      p.bgBand(13, 17, 'E');
      p.tri(2, 12, 8.5, 6, 'P');
      p.tri(4, 12, 5, 3.5, 'L');
      p.tri(4, 12, 12, 3.5, 'L');
      p.tri(5, 12, 8.5, 3, 'W');
      p.ellipse(10, 8.5, 2.0, 2.0, 'Y');
      p.rect(12, 3, 14, 14, 'G');
      p.outline('A');
    }, 26),
  },
  {
    level: 144,
    title: 'Starlight Whale',
    theme: 'Space',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, keys: 3, keyDepth: 0.52 },
    art: paint(18, 'D', (p) => {
      p.set(2, 2, 'Y', false).set(3, 15, 'Y', false).set(15, 3, 'C', false).set(15, 14, 'Y', false);
      p.ellipse(9, 7.5, 5.8, 4.0, 'V');
      p.ellipse(8.5, 7, 4.0, 2.5, 'B');
      p.rect(10, 3, 12, 11, 'C');
      p.set(7, 5, 'Y').set(8, 8, 'W').set(7, 10, 'P');
      p.rect(6, 13, 10, 15, 'V');
      p.rect(4, 13, 6, 16, 'P');
      p.outline('K');
    }, 26),
  },
  {
    level: 145,
    title: 'Obsidian Crown',
    theme: 'Treasure',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedChainSize: 3, linkedPairs: 4, keys: 3, keyDepth: 0.55, mysteryTray: 4, chunkScale: 0.8 },
    art: paint(18, 'A', (p) => {
      p.rect(11, 2, 15, 15, 'K');
      p.rect(5, 2, 11, 4, 'K').rect(3, 7, 11, 10, 'K').rect(5, 13, 11, 15, 'K');
      p.rect(9, 3, 12, 14, 'Y');
      p.set(4, 8, 'C').set(4, 9, 'C').set(6, 3, 'R').set(6, 14, 'R');
      p.set(10, 5, 'G').set(10, 8, 'P').set(10, 9, 'P').set(10, 12, 'G');
      p.rect(13, 4, 14, 13, 'O');
      p.outline('Y');
    }, 26),
  },
  {
    level: 146,
    title: 'Star Lantern',
    theme: 'Cozy',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryBoard: true },
    art: paint(18, 'D', (p) => {
      p.rect(1, 7, 3, 10, 'Y');
      p.rect(4, 4, 14, 13, 'N');
      p.rect(5, 5, 13, 12, 'O');
      p.diamond(9, 8.5, 3, 'Y');
      p.diamond(9, 8.5, 1, 'W');
      p.rect(14, 3, 16, 14, 'K');
      p.outline('K');
    }, 26),
  },
  {
    level: 147,
    title: 'Phoenix Lotus',
    theme: 'Fantasy',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, keys: 3, keyDepth: 0.55, mysteryTray: 4 },
    art: paint(18, 'D', (p) => {
      p.diamond(8.5, 8.5, 8, 'R');
      p.ellipse(8.5, 8.5, 6.0, 6.0, 'O');
      p.diamond(8.5, 8.5, 5, 'Y');
      p.ellipse(8.5, 8.5, 3.2, 3.2, 'P');
      p.diamond(8.5, 8.5, 2, 'W');
      p.set(8, 8, 'C').set(9, 9, 'C');
      p.outline('K');
    }, 26),
  },
  {
    level: 148,
    title: 'Emerald Maze',
    theme: 'Art',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedPairs: 4, mysteryBoard: true, mysteryTray: 4 },
    art: paint(18, 'E', (p) => {
      p.border('G', 2);
      p.rect(3, 3, 14, 14, 'M');
      p.rect(5, 5, 12, 12, 'E');
      p.rect(6, 6, 11, 11, 'C');
      p.rect(7, 7, 10, 10, 'Y');
      p.rect(8, 8, 9, 9, 'R');
      p.outline('K');
    }, 26),
  },
  {
    level: 149,
    title: 'Cosmic Mandala',
    theme: 'Art',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 5, linkedChainSize: 3, linkedPairs: 4, keys: 3, keyDepth: 0.55, mysteryBoard: true, chunkScale: 0.8 },
    art: paint(18, 'D', (p) => {
      p.border('V', 1);
      p.diamond(8.5, 8.5, 7, 'B');
      p.ellipse(8.5, 8.5, 5.8, 5.8, 'C');
      p.diamond(8.5, 8.5, 5, 'P');
      p.ellipse(8.5, 8.5, 3.6, 3.6, 'O');
      p.diamond(8.5, 8.5, 2, 'Y');
      p.set(8, 8, 'W').set(9, 9, 'W');
      p.outline('K');
    }, 26),
  },

  // 150. GRAND FINALE: Golden Ant Queen! (Super Hard — all mechanics combined!)
  {
    level: 150,
    title: 'Golden Ant Queen',
    theme: 'Colony',
    tier: 'super',
    trayCols: 4,
    mechanics: {
      burialLevel: 5,
      linkedChainSize: 3,
      linkedPairs: 4,
      keys: 4,
      keyDepth: 0.55,
      mysteryBoard: true,
      mysteryTray: 4,
      chunkScale: 0.78,
    },
    art: paint(18, 'V', (p) => {
      p.border('Y', 1);
      // Royal golden crown
      p.rect(2, 6, 4, 11, 'Y');
      p.set(2, 7, 'V', false).set(2, 10, 'V', false);
      p.set(3, 8, 'R').set(3, 9, 'R');
      // Ant Queen head with big glossy eyes
      p.ellipse(6.5, 8.5, 3.5, 2.8, 'O');
      p.sym(6, 7, 'W');
      p.sym(6, 7, 'K');
      p.sym(5, 7, 'W');
      // Shimmering royal wings
      p.symRect(8, 2, 12, 5, 'C');
      p.symRect(9, 3, 11, 5, 'W');
      // Thorax + golden striped royal abdomen
      p.ellipse(10, 8.5, 2.2, 1.8, 'O');
      p.ellipse(13.5, 8.5, 3.8, 3.0, 'O');
      p.rect(12, 6, 12, 11, 'Y');
      p.rect(14, 6, 14, 11, 'Y');
      p.set(13, 8, 'R').set(13, 9, 'R');
      p.outline('K');
    }, 26),
  },
];
