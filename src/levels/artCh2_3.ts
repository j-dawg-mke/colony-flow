import type { LevelBlueprint } from '../types.ts';
import { paint } from './pixelPainter.ts';

/**
 * Levels 51-100:
 * - Chapter 2: Clever Tactics (Lv.51-75, 22x22 high-res grids, strategic burials 3-4)
 * - Chapter 3: Master Colony (Lv.76-100, 24x24 high-res grids, deeper burials 4, tighter chains & keys)
 */
export const LEVELS_51_TO_100: LevelBlueprint[] = [
  // ==================== CHAPTER 2: CLEVER TACTICS (51-75) ====================
  {
    level: 51,
    title: 'Red Fox',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryTray: 2 },
    art: paint(16, 'E', (p) => {
      p.bgBand(12, 15, 'G');
      p.symRect(2, 3, 5, 5, 'O');
      p.sym(2, 3, 'K');
      p.sym(3, 4, 'W');
      p.ellipse(8, 7.5, 5.2, 4.3, 'O');
      p.ellipse(10, 7.5, 3.6, 2.3, 'W');
      p.sym(7, 5, 'K');
      p.set(10, 7, 'K').set(10, 8, 'K');
      p.rect(12, 5, 14, 10, 'O');
      p.rect(12, 6, 14, 9, 'W');
      p.outline('K');
    }, 22),
  },
  {
    level: 52,
    title: 'Ramen Bowl',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryBoard: true },
    art: paint(16, 'T', (p) => {
      p.line(1, 5, 4, 5, 'W', false).line(1, 10, 4, 10, 'W', false);
      p.line(2, 12, 6, 9, 'N');
      p.ellipse(8, 7.5, 5.5, 2.6, 'Y');
      p.rect(6, 4, 8, 6, 'E');
      p.ellipse(7, 10.5, 1.8, 1.5, 'W');
      p.set(7, 10, 'O').set(7, 11, 'O');
      p.set(8, 7, 'P').set(8, 8, 'P');
      p.ellipse(11, 7.5, 5.8, 3.6, 'R');
      p.rect(9, 2, 10, 13, 'R');
      p.rect(10, 4, 10, 11, 'Y');
      p.rect(14, 5, 14, 10, 'A');
      p.outline('K');
    }, 22),
  },
  {
    level: 53,
    title: 'Space Rocket',
    theme: 'Space',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryTray: 3 },
    art: paint(16, 'D', (p) => {
      p.set(2, 2, 'Y', false).set(4, 13, 'Y', false).set(12, 2, 'W', false).set(13, 13, 'Y', false);
      p.tri(1, 5, 7.5, 3, 'R');
      p.rect(5, 5, 11, 10, 'W');
      p.ellipse(7.5, 7.5, 1.8, 1.8, 'C');
      p.symRect(9, 3, 12, 4, 'R');
      p.rect(12, 6, 13, 9, 'O');
      p.rect(13, 7, 14, 8, 'Y');
      p.outline('K');
    }, 22),
  },
  {
    level: 54,
    title: 'Blue Whale',
    theme: 'Ocean',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, keys: 1, keyDepth: 0.35, linkedPairs: 2 },
    art: paint(16, 'C', (p) => {
      p.bgBand(11, 15, 'B');
      p.line(2, 6, 4, 6, 'W').line(2, 4, 3, 5, 'W').line(2, 8, 3, 7, 'W');
      p.ellipse(9, 6.5, 5.2, 3.4, 'D');
      p.rect(10, 3, 11, 9, 'W');
      p.set(8, 4, 'W').set(8, 3, 'K');
      p.rect(7, 11, 10, 12, 'D');
      p.rect(5, 11, 7, 14, 'B');
      p.outline('K');
    }, 22),
  },
  {
    level: 55,
    title: 'Boba Milk Tea',
    theme: 'Food',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryTray: 3, mysteryBoard: true },
    art: paint(16, 'L', (p) => {
      p.rect(1, 7, 4, 8, 'P');
      p.ellipse(5, 7.5, 4.2, 2.2, 'W');
      p.rect(6, 4, 13, 11, 'T');
      p.rect(6, 4, 7, 11, 'W');
      p.rect(11, 5, 13, 10, 'N');
      p.set(12, 5, 'K').set(12, 7, 'K').set(12, 9, 'K').set(11, 6, 'K').set(11, 8, 'K').set(11, 10, 'K');
      p.set(8, 6, 'K').set(8, 9, 'K').set(9, 7, 'P').set(9, 8, 'P');
      p.outline('K');
    }, 22),
  },
  {
    level: 56,
    title: 'Monarch Wings',
    theme: 'Nature',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryTray: 2 },
    art: paint(16, 'C', (p) => {
      p.symRect(3, 2, 8, 6, 'O');
      p.symRect(4, 3, 6, 5, 'Y');
      p.symRect(9, 3, 12, 6, 'O');
      p.sym(10, 4, 'W');
      p.sym(3, 2, 'W');
      p.rect(4, 7, 12, 8, 'K');
      p.sym(2, 6, 'K').sym(3, 6, 'K');
      p.outline('K');
    }, 22),
  },
  {
    level: 57,
    title: 'Retro Handheld',
    theme: 'Retro',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, keys: 1, keyDepth: 0.35 },
    art: paint(16, 'V', (p) => {
      p.rect(2, 3, 13, 12, 'W');
      p.rect(3, 4, 8, 11, 'K');
      p.rect(4, 5, 7, 10, 'M');
      p.rect(5, 6, 6, 8, 'E');
      p.rect(10, 5, 12, 5, 'K').rect(11, 4, 11, 6, 'K');
      p.set(10, 10, 'R').set(11, 9, 'R');
      p.rect(12, 7, 12, 8, 'N');
      p.outline('K');
    }, 22),
  },
  {
    level: 58,
    title: 'Torii Gate',
    theme: 'Buildings',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryBoard: true },
    art: paint(16, 'L', (p) => {
      p.bgBand(12, 15, 'G');
      p.rect(2, 1, 3, 14, 'K');
      p.rect(3, 2, 4, 13, 'R');
      p.rect(6, 2, 7, 13, 'R');
      p.rect(4, 7, 6, 8, 'Y');
      p.symRect(4, 4, 13, 5, 'R');
      p.symRect(12, 3, 13, 5, 'K');
      p.outline('K');
    }, 22),
  },
  {
    level: 59,
    title: 'Taco Fiesta',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryTray: 3 },
    art: paint(16, 'C', (p) => {
      p.ellipse(10, 7.5, 6.2, 5.2, 'Y');
      p.rect(11, 1, 15, 14, 'C', false);
      p.ellipse(8.5, 7.5, 5.4, 3.2, 'G');
      p.rect(6, 4, 7, 11, 'N');
      p.set(6, 5, 'R').set(6, 9, 'R').set(7, 7, 'R').set(7, 11, 'R');
      p.ellipse(10, 7.5, 5.8, 3.2, 'O');
      p.rect(9, 2, 11, 13, 'Y');
      p.set(10, 4, 'O').set(10, 8, 'O').set(10, 11, 'O');
      p.outline('K');
    }, 22),
  },
  {
    level: 60,
    title: 'Pirate Galleon',
    theme: 'Travel',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedChainSize: 3, linkedPairs: 2, keys: 2, keyDepth: 0.35, mysteryTray: 2 },
    art: paint(16, 'C', (p) => {
      p.bgBand(12, 15, 'B');
      p.rect(2, 7, 10, 8, 'N');
      p.rect(2, 8, 3, 11, 'R');
      p.rect(4, 4, 8, 11, 'W');
      p.rect(5, 6, 7, 9, 'K');
      p.set(6, 7, 'W').set(6, 8, 'W');
      p.rect(9, 2, 12, 13, 'N');
      p.rect(10, 4, 11, 11, 'O');
      p.set(10, 5, 'Y').set(10, 8, 'Y').set(10, 10, 'Y');
      p.outline('K');
    }, 22),
  },
  {
    level: 61,
    title: 'Crystal Geode',
    theme: 'Treasure',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryBoard: true },
    art: paint(16, 'T', (p) => {
      p.ellipse(7.5, 7.5, 6.2, 6.2, 'N');
      p.ellipse(7.5, 7.5, 5.0, 5.0, 'W');
      p.ellipse(7.5, 7.5, 3.8, 3.8, 'V');
      p.diamond(7.5, 7.5, 2, 'C');
      p.set(7, 7, 'W').set(8, 8, 'W');
      p.outline('K');
    }, 22),
  },
  {
    level: 62,
    title: 'Sleepy Koala',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryTray: 3 },
    art: paint(16, 'M', (p) => {
      p.rect(1, 11, 14, 13, 'N');
      p.rect(2, 13, 4, 14, 'E').rect(8, 13, 10, 14, 'E');
      p.ellipse(5, 3, 2.2, 2.2, 'W').ellipse(5, 10, 2.2, 2.2, 'W');
      p.ellipse(7, 6.5, 3.8, 3.5, 'C');
      p.rect(6, 6, 8, 7, 'K');
      p.set(6, 4, 'K').set(6, 9, 'K');
      p.set(7, 4, 'L').set(7, 9, 'L');
      p.ellipse(11.5, 7, 3.2, 2.6, 'C');
      p.rect(10, 6, 12, 8, 'W');
      p.outline('K');
    }, 22),
  },
  {
    level: 63,
    title: 'Sky Balloon',
    theme: 'Travel',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryTray: 2 },
    art: paint(16, 'C', (p) => {
      p.rect(2, 1, 3, 3, 'W', false).rect(4, 12, 5, 14, 'W', false);
      p.ellipse(6, 7.5, 4.8, 4.5, 'R');
      p.ellipse(6, 7.5, 3.2, 4.4, 'Y');
      p.ellipse(6, 7.5, 1.5, 4.2, 'B');
      p.rect(10, 6, 11, 9, 'O');
      p.rect(12, 6, 14, 9, 'N');
      p.outline('K');
    }, 22),
  },
  {
    level: 64,
    title: 'Rock Guitar',
    theme: 'Music',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, keys: 1, keyDepth: 0.38 },
    art: paint(16, 'Y', (p) => {
      p.line(2, 13, 9, 6, 'N');
      p.rect(1, 12, 3, 14, 'K');
      p.ellipse(11, 5.5, 3.8, 3.4, 'R');
      p.ellipse(9, 7, 2.4, 2.2, 'R');
      p.ellipse(11, 5.5, 1.6, 1.4, 'W');
      p.set(11, 5, 'K').set(10, 6, 'K');
      p.outline('K');
    }, 22),
  },
  {
    level: 65,
    title: 'Clownfish Reef',
    theme: 'Ocean',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryTray: 3, keys: 2, keyDepth: 0.35 },
    art: paint(16, 'B', (p) => {
      p.bgBand(13, 15, 'T');
      p.rect(11, 1, 13, 3, 'P').rect(10, 12, 13, 14, 'G');
      p.ellipse(7.5, 7, 4.5, 3.2, 'O');
      p.rect(5, 6, 10, 7, 'W');
      p.rect(5, 9, 10, 9, 'W');
      p.tri(5, 10, 12.5, 2, 'O');
      p.set(6, 4, 'W').set(6, 3, 'K');
      p.outline('K');
    }, 22),
  },
  {
    level: 66,
    title: 'Wizard Hat',
    theme: 'Fantasy',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryBoard: true, mysteryTray: 2 },
    art: paint(16, 'D', (p) => {
      p.tri(1, 10, 7.5, 4.5, 'V');
      p.rect(9, 4, 10, 11, 'Y');
      p.ellipse(11.5, 7.5, 6.4, 2.2, 'V');
      p.set(5, 7, 'Y').set(6, 8, 'Y').set(7, 6, 'C').set(4, 8, 'W');
      p.outline('K');
    }, 22),
  },
  {
    level: 67,
    title: 'Steaming Bao',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryTray: 3 },
    art: paint(16, 'A', (p) => {
      p.line(1, 5, 3, 5, 'L', false).line(1, 10, 3, 10, 'L', false);
      p.ellipse(9, 7.5, 5.5, 4.2, 'W');
      p.rect(4, 6, 6, 9, 'W');
      p.set(5, 7, 'T').set(5, 8, 'T');
      p.sym(8, 5, 'K');
      p.sym(9, 4, 'P');
      p.rect(12, 2, 14, 13, 'N');
      p.rect(13, 3, 13, 12, 'T');
      p.outline('K');
    }, 22),
  },
  {
    level: 68,
    title: 'Flamingo Pond',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryTray: 2 },
    art: paint(16, 'C', (p) => {
      p.bgBand(12, 15, 'B');
      p.ellipse(3.5, 6, 2.0, 1.6, 'P');
      p.set(3, 4, 'W').set(4, 3, 'K');
      p.rect(4, 7, 8, 7, 'P');
      p.ellipse(8.5, 8.5, 3.6, 2.4, 'P');
      p.ellipse(8.5, 9, 2.2, 1.4, 'L');
      p.rect(10, 8, 14, 8, 'O');
      p.line(11, 9, 12, 11, 'O');
      p.outline('K');
    }, 22),
  },
  {
    level: 69,
    title: 'Viking Shield',
    theme: 'Adventure',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryBoard: true },
    art: paint(16, 'E', (p) => {
      p.ellipse(7.5, 7.5, 6.2, 6.2, 'N');
      p.ellipse(7.5, 7.5, 5.0, 5.0, 'R');
      p.rect(3, 7, 12, 8, 'Y');
      p.rect(7, 3, 8, 12, 'Y');
      p.ellipse(7.5, 7.5, 2.1, 2.1, 'W');
      p.outline('K');
    }, 22),
  },
  {
    level: 70,
    title: 'Neon Cassette',
    theme: 'Retro',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedChainSize: 3, linkedPairs: 2, keys: 2, keyDepth: 0.38, mysteryTray: 3 },
    art: paint(16, 'D', (p) => {
      p.rect(3, 1, 12, 14, 'P');
      p.rect(4, 2, 10, 13, 'W');
      p.rect(4, 2, 5, 13, 'C');
      p.rect(6, 3, 9, 12, 'K');
      p.ellipse(7.5, 5, 1.3, 1.3, 'W');
      p.ellipse(7.5, 10, 1.3, 1.3, 'W');
      p.rect(7, 7, 8, 8, 'Y');
      p.rect(11, 4, 12, 11, 'V');
      p.outline('K');
    }, 22),
  },
  {
    level: 71,
    title: 'Snowy Owl',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryTray: 3 },
    art: paint(16, 'D', (p) => {
      p.rect(13, 1, 14, 14, 'N');
      p.ellipse(7.5, 7.5, 4.8, 5.5, 'W');
      p.sym(3, 4, 'W');
      p.symRect(5, 4, 6, 6, 'Y');
      p.sym(5, 5, 'K');
      p.set(7, 7, 'O').set(7, 8, 'O');
      p.rect(9, 5, 11, 10, 'C');
      p.set(9, 6, 'W').set(9, 9, 'W').set(11, 7, 'W');
      p.sym(12, 6, 'O');
      p.outline('K');
    }, 22),
  },
  {
    level: 72,
    title: 'Bento Box',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryBoard: true },
    art: paint(16, 'T', (p) => {
      p.rect(2, 2, 13, 13, 'A');
      p.rect(3, 3, 7, 7, 'W');
      p.set(5, 5, 'R');
      p.rect(3, 9, 7, 12, 'G');
      p.set(4, 10, 'R').set(6, 11, 'Y');
      p.rect(9, 3, 12, 7, 'O');
      p.rect(10, 4, 11, 6, 'Y');
      p.rect(9, 9, 12, 12, 'N');
      p.set(10, 10, 'P').set(11, 11, 'P');
      p.outline('K');
    }, 22),
  },
  {
    level: 73,
    title: 'Lighthouse Cove',
    theme: 'Buildings',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, keys: 1, keyDepth: 0.4 },
    art: paint(16, 'C', (p) => {
      p.bgBand(12, 15, 'B');
      p.rect(2, 1, 4, 5, 'Y', false);
      p.rect(2, 10, 4, 14, 'Y', false);
      p.tri(1, 3, 7.5, 2, 'R');
      p.rect(4, 6, 5, 9, 'Y');
      p.rect(6, 6, 7, 9, 'W');
      p.rect(8, 5, 9, 10, 'R');
      p.rect(10, 5, 11, 10, 'W');
      p.rect(12, 4, 13, 11, 'N');
      p.outline('K');
    }, 22),
  },
  {
    level: 74,
    title: 'Pastel Unicorn',
    theme: 'Fantasy',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryTray: 3 },
    art: paint(16, 'C', (p) => {
      p.line(1, 8, 4, 7, 'Y');
      p.rect(4, 8, 9, 11, 'P');
      p.rect(5, 10, 10, 12, 'V');
      p.ellipse(6.5, 6.5, 3.2, 2.8, 'W');
      p.rect(6, 3, 8, 5, 'L');
      p.set(6, 6, 'K');
      p.rect(9, 6, 13, 10, 'W');
      p.rect(12, 3, 14, 12, 'L');
      p.outline('K');
    }, 22),
  },
  {
    level: 75,
    title: 'Bonsai Tree',
    theme: 'Nature',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryBoard: true, keys: 2, keyDepth: 0.4 },
    art: paint(16, 'T', (p) => {
      p.ellipse(4, 8, 4.5, 2.3, 'G');
      p.ellipse(6, 4.5, 2.8, 1.8, 'E');
      p.ellipse(6.5, 11, 2.6, 1.8, 'M');
      p.line(5, 7, 10, 8, 'N');
      p.line(6, 5, 8, 7, 'N');
      p.line(7, 10, 9, 8, 'N');
      p.rect(10, 4, 13, 11, 'D');
      p.rect(10, 3, 11, 12, 'B');
      p.rect(13, 5, 14, 10, 'N');
      p.outline('K');
    }, 22),
  },

  // ==================== CHAPTER 3: MASTER COLONY (76-100, 24x24) ====================
  {
    level: 76,
    title: 'Rubber Duck',
    theme: 'Toys',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 3 },
    art: paint(17, 'C', (p) => {
      p.bgBand(12, 16, 'B');
      p.ellipse(5, 6.5, 3.0, 2.6, 'Y');
      p.rect(5, 2, 6, 4, 'O');
      p.set(4, 5, 'K');
      p.ellipse(10.5, 8.5, 5.2, 3.5, 'Y');
      p.ellipse(10.5, 9, 3.0, 1.8, 'O');
      p.rect(7, 12, 9, 14, 'Y');
      p.outline('K');
    }, 24),
  },
  {
    level: 77,
    title: 'UFO Beam',
    theme: 'Space',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryBoard: true },
    art: paint(17, 'D', (p) => {
      p.tri(8, 15, 8, 5, 'M');
      p.tri(9, 15, 8, 2.5, 'Y');
      p.ellipse(5, 8, 3.2, 2.4, 'C');
      p.ellipse(7, 8, 6.2, 2.1, 'V');
      p.set(7, 4, 'Y').set(7, 8, 'Y').set(7, 12, 'Y');
      p.outline('K');
    }, 24),
  },
  {
    level: 78,
    title: 'Frosted Donut',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 3 },
    art: paint(17, 'C', (p) => {
      p.ring(8, 8, 6.5, 6.5, 2.4, 2.4, 'T');
      p.ring(7.5, 8, 6.0, 5.8, 2.5, 2.5, 'P');
      p.set(4, 6, 'Y').set(5, 10, 'W').set(8, 4, 'G').set(9, 12, 'C').set(11, 7, 'Y').set(11, 10, 'W');
      p.outline('K');
    }, 24),
  },
  {
    level: 79,
    title: 'Jungle Toucan',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 2, keys: 1, keyDepth: 0.42 },
    art: paint(17, 'G', (p) => {
      p.rect(13, 1, 15, 15, 'N');
      p.ellipse(8.5, 6, 3.5, 5.2, 'K');
      p.ellipse(6.5, 6.5, 2.2, 2.2, 'Y');
      p.set(5, 6, 'C').set(5, 5, 'K');
      p.rect(4, 8, 7, 14, 'O');
      p.rect(4, 12, 7, 14, 'R');
      p.rect(6, 9, 6, 13, 'Y');
      p.outline('E');
    }, 24),
  },
  {
    level: 80,
    title: 'Samurai Helm',
    theme: 'Adventure',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedChainSize: 3, linkedPairs: 3, keys: 2, keyDepth: 0.42, mysteryTray: 3 },
    art: paint(17, 'A', (p) => {
      p.symRect(2, 2, 5, 5, 'Y');
      p.rect(4, 6, 6, 10, 'Y');
      p.ellipse(8, 8, 5.2, 4.2, 'D');
      p.rect(10, 2, 13, 14, 'R');
      p.rect(11, 4, 13, 12, 'K');
      p.rect(12, 5, 12, 11, 'Y');
      p.set(9, 6, 'W').set(9, 10, 'W');
      p.outline('K');
    }, 24),
  },
  {
    level: 81,
    title: 'Magic Potion',
    theme: 'Fantasy',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryBoard: true },
    art: paint(17, 'D', (p) => {
      p.rect(1, 6, 3, 10, 'N');
      p.rect(4, 5, 5, 11, 'W');
      p.rect(5, 6, 7, 10, 'C');
      p.ellipse(11, 8, 5.5, 4.4, 'V');
      p.ellipse(12, 8, 4.4, 3.0, 'P');
      p.set(10, 6, 'W').set(11, 10, 'L').set(12, 7, 'W');
      p.outline('K');
    }, 24),
  },
  {
    level: 82,
    title: 'Bamboo Panda',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 3 },
    art: paint(17, 'M', (p) => {
      p.rect(1, 1, 15, 2, 'E').rect(1, 14, 15, 15, 'E');
      p.symRect(2, 4, 4, 6, 'K');
      p.ellipse(7.5, 8, 4.8, 4.4, 'W');
      p.symRect(6, 5, 8, 6, 'K');
      p.sym(7, 6, 'W');
      p.set(9, 8, 'K');
      p.sym(9, 4, 'L');
      p.ellipse(13, 8, 4.4, 2.8, 'W');
      p.symRect(11, 4, 14, 5, 'K');
      p.outline('K');
    }, 24),
  },
  {
    level: 83,
    title: 'Golden Honey',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, keys: 1, keyDepth: 0.42 },
    art: paint(17, 'C', (p) => {
      p.rect(2, 5, 4, 11, 'R');
      p.rect(3, 4, 4, 12, 'W');
      p.ellipse(10, 8, 5.4, 5.0, 'O');
      p.ellipse(10.5, 8, 4.4, 3.8, 'Y');
      p.rect(5, 5, 7, 11, 'Y');
      p.set(8, 6, 'O').set(9, 10, 'O');
      p.rect(9, 5, 12, 11, 'W');
      p.rect(10, 6, 11, 10, 'N');
      p.outline('K');
    }, 24),
  },
  {
    level: 84,
    title: 'Sunset Sail',
    theme: 'Travel',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 3 },
    art: paint(17, 'O', (p) => {
      p.bgBand(0, 5, 'P');
      p.bgBand(11, 16, 'B');
      p.ellipse(6, 12, 2.4, 2.4, 'Y');
      p.rect(2, 8, 11, 8, 'N');
      p.tri(2, 10, 5, 3, 'W');
      p.tri(4, 10, 10.5, 2.2, 'L');
      p.rect(11, 3, 13, 13, 'A');
      p.rect(12, 5, 13, 11, 'R');
      p.outline('K');
    }, 24),
  },
  {
    level: 85,
    title: 'Sakura Bloom',
    theme: 'Flowers',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryBoard: true, keys: 2, keyDepth: 0.45 },
    art: paint(17, 'C', (p) => {
      p.ellipse(4, 8, 3.0, 2.8, 'L');
      p.ellipse(7, 4, 2.8, 2.8, 'L');
      p.ellipse(7, 12, 2.8, 2.8, 'L');
      p.ellipse(11.5, 5.5, 2.8, 2.8, 'L');
      p.ellipse(11.5, 10.5, 2.8, 2.8, 'L');
      p.ellipse(8, 8, 3.0, 3.0, 'P');
      p.ellipse(8, 8, 1.6, 1.6, 'Y');
      p.set(4, 8, 'P').set(7, 4, 'P').set(7, 12, 'P');
      p.outline('A');
    }, 24),
  },
  {
    level: 86,
    title: 'Vinyl Record',
    theme: 'Music',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 3 },
    art: paint(17, 'T', (p) => {
      p.rect(1, 1, 15, 15, 'N');
      p.ellipse(8, 7.5, 5.8, 5.8, 'K');
      p.ring(8, 7.5, 4.6, 4.6, 4.1, 4.1, 'D');
      p.ellipse(8, 7.5, 2.2, 2.2, 'R');
      p.set(8, 7.5, 'W');
      p.line(3, 14, 11, 12, 'W');
      p.rect(2, 13, 4, 15, 'Y');
      p.outline('K');
    }, 24),
  },
  {
    level: 87,
    title: 'Frog Prince',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, keys: 1, keyDepth: 0.45 },
    art: paint(17, 'C', (p) => {
      p.bgBand(13, 16, 'B');
      p.rect(2, 6, 4, 10, 'Y');
      p.set(2, 7, 'C', false).set(2, 9, 'C', false);
      p.symRect(4, 4, 6, 6, 'G');
      p.sym(5, 5, 'W');
      p.ellipse(9.5, 8, 5.5, 4.0, 'G');
      p.ellipse(11, 8, 3.8, 2.2, 'M');
      p.sym(9, 4, 'P');
      p.rect(10, 6, 10, 10, 'K');
      p.outline('E');
    }, 24),
  },
  {
    level: 88,
    title: 'Berry Waffles',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryBoard: true },
    art: paint(17, 'L', (p) => {
      p.ellipse(12, 8, 6.8, 2.8, 'W');
      p.rect(9, 3, 12, 13, 'O');
      p.rect(6, 3, 9, 13, 'Y');
      p.rect(7, 4, 8, 12, 'O');
      p.rect(4, 5, 6, 11, 'W');
      p.ellipse(3.5, 8, 2.0, 1.6, 'R');
      p.set(5, 5, 'B').set(5, 11, 'B').set(8, 6, 'N').set(8, 10, 'N');
      p.outline('K');
    }, 24),
  },
  {
    level: 89,
    title: 'Aztec Sun',
    theme: 'Art',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 4 },
    art: paint(17, 'D', (p) => {
      p.diamond(8, 8, 7, 'O');
      p.ellipse(8, 8, 5.2, 5.2, 'Y');
      p.diamond(8, 8, 4, 'R');
      p.ellipse(8, 8, 2.6, 2.6, 'Y');
      p.sym(7, 7, 'K');
      p.set(9, 8, 'A');
      p.outline('K');
    }, 24),
  },
  {
    level: 90,
    title: 'Steampunk Gear',
    theme: 'Retro',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedChainSize: 3, linkedPairs: 3, keys: 2, keyDepth: 0.45, mysteryBoard: true },
    art: paint(17, 'D', (p) => {
      p.rect(1, 7, 15, 9, 'O');
      p.rect(7, 1, 9, 15, 'O');
      p.line(2, 2, 14, 14, 'N');
      p.line(2, 14, 14, 2, 'N');
      p.ring(8, 8, 5.5, 5.5, 2.6, 2.6, 'Y');
      p.ring(8, 8, 4.2, 4.2, 3.0, 3.0, 'O');
      p.ellipse(8, 8, 2.0, 2.0, 'C');
      p.outline('K');
    }, 24),
  },
  {
    level: 91,
    title: 'Glow Jellyfish',
    theme: 'Ocean',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 3 },
    art: paint(17, 'D', (p) => {
      p.ellipse(6, 8, 5.2, 4.0, 'P');
      p.rect(7, 3, 9, 13, 'D', false);
      p.ellipse(5.5, 8, 3.8, 2.6, 'L');
      p.set(4, 7, 'W').set(5, 10, 'C');
      p.line(8, 4, 14, 3, 'C');
      p.line(8, 7, 15, 7, 'V');
      p.line(8, 10, 15, 11, 'C');
      p.line(8, 12, 14, 13, 'P');
      p.outline('K');
    }, 24),
  },
  {
    level: 92,
    title: 'Retro Camera',
    theme: 'Tech',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, keys: 1, keyDepth: 0.45 },
    art: paint(17, 'T', (p) => {
      p.rect(3, 5, 5, 11, 'W');
      p.rect(4, 2, 13, 14, 'W');
      p.rect(7, 2, 9, 14, 'R');
      p.rect(8, 2, 8, 14, 'Y');
      p.ellipse(8.5, 8, 3.4, 3.4, 'K');
      p.ellipse(8.5, 8, 2.0, 2.0, 'B');
      p.set(7, 7, 'C');
      p.rect(5, 11, 6, 13, 'Y');
      p.outline('K');
    }, 24),
  },
  {
    level: 93,
    title: 'Matcha Parfait',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryBoard: true },
    art: paint(17, 'L', (p) => {
      p.ellipse(4.5, 8, 3.2, 2.4, 'G');
      p.set(2, 8, 'R').set(3, 10, 'P');
      p.rect(6, 4, 8, 12, 'W');
      p.rect(8, 5, 10, 11, 'M');
      p.rect(10, 6, 12, 10, 'E');
      p.rect(12, 7, 14, 9, 'C');
      p.rect(14, 5, 15, 11, 'C');
      p.outline('K');
    }, 24),
  },
  {
    level: 94,
    title: 'Red Panda',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 4 },
    art: paint(17, 'G', (p) => {
      p.symRect(2, 3, 4, 5, 'W');
      p.sym(3, 4, 'A');
      p.ellipse(7.5, 8, 5.2, 4.2, 'O');
      p.ellipse(9, 8, 3.5, 2.2, 'W');
      p.sym(6, 6, 'W');
      p.sym(7, 6, 'K');
      p.set(9, 8, 'K');
      p.rect(11, 5, 14, 11, 'A');
      p.rect(12, 11, 14, 15, 'O');
      p.set(13, 12, 'A').set(13, 14, 'A');
      p.outline('K');
    }, 24),
  },
  {
    level: 95,
    title: 'Viking Longship',
    theme: 'Travel',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 4, keys: 2, keyDepth: 0.45, mysteryTray: 3 },
    art: paint(17, 'C', (p) => {
      p.bgBand(12, 16, 'D');
      p.rect(2, 8, 11, 8, 'N');
      p.rect(3, 4, 9, 12, 'R');
      p.rect(3, 6, 9, 7, 'W');
      p.rect(3, 10, 9, 11, 'W');
      p.rect(10, 2, 13, 14, 'N');
      p.rect(8, 2, 11, 3, 'Y');
      p.set(11, 5, 'Y').set(11, 8, 'B').set(11, 11, 'Y');
      p.outline('K');
    }, 24),
  },
  {
    level: 96,
    title: 'Desert Cactus',
    theme: 'Nature',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryBoard: true },
    art: paint(17, 'Y', (p) => {
      p.bgBand(0, 4, 'O');
      p.rect(3, 7, 12, 9, 'G');
      p.rect(5, 3, 9, 5, 'G').rect(8, 5, 9, 7, 'G');
      p.rect(4, 11, 8, 13, 'G').rect(7, 9, 8, 11, 'G');
      p.ellipse(2, 8, 1.5, 1.2, 'P');
      p.rect(12, 5, 15, 11, 'A');
      p.rect(12, 4, 13, 12, 'O');
      p.outline('E');
    }, 24),
  },
  {
    level: 97,
    title: 'Knight Sword',
    theme: 'Fantasy',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, keys: 2, keyDepth: 0.45 },
    art: paint(17, 'V', (p) => {
      p.diamond(8, 8, 6, 'D');
      p.line(2, 14, 11, 5, 'W');
      p.line(3, 14, 11, 6, 'C');
      p.line(9, 3, 13, 7, 'Y');
      p.line(11, 5, 14, 2, 'N');
      p.set(11, 5, 'R').set(14, 2, 'Y');
      p.outline('K');
    }, 24),
  },
  {
    level: 98,
    title: 'Rainbow Cloud',
    theme: 'Nature',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryTray: 4 },
    art: paint(17, 'C', (p) => {
      p.ring(11, 8, 7.2, 7.2, 5.8, 5.8, 'R');
      p.ring(11, 8, 5.8, 5.8, 4.6, 4.6, 'O');
      p.ring(11, 8, 4.6, 4.6, 3.4, 3.4, 'Y');
      p.ring(11, 8, 3.4, 3.4, 2.2, 2.2, 'G');
      p.rect(11, 0, 16, 16, 'C', false);
      p.ellipse(12, 4, 3.2, 2.4, 'W');
      p.ellipse(12, 12, 3.2, 2.4, 'W');
      p.ellipse(11, 8, 3.5, 2.2, 'W');
      p.outline('B');
    }, 24),
  },
  {
    level: 99,
    title: 'Espresso Press',
    theme: 'Cozy',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedPairs: 3, mysteryBoard: true, mysteryTray: 3 },
    art: paint(17, 'T', (p) => {
      p.rect(2, 3, 5, 13, 'R');
      p.rect(3, 5, 4, 11, 'W');
      p.rect(5, 3, 13, 5, 'R');
      p.rect(5, 11, 13, 13, 'R');
      p.rect(6, 7, 8, 9, 'K');
      p.line(8, 8, 10, 8, 'N');
      p.rect(10, 6, 13, 10, 'W');
      p.rect(10, 7, 11, 9, 'N');
      p.rect(13, 2, 15, 14, 'K');
      p.outline('K');
    }, 24),
  },
  {
    level: 100,
    title: 'Phoenix Crest',
    theme: 'Fantasy',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 4, linkedChainSize: 3, linkedPairs: 3, keys: 3, keyDepth: 0.45, mysteryBoard: true },
    art: paint(17, 'D', (p) => {
      p.symRect(3, 1, 9, 5, 'R');
      p.symRect(4, 2, 7, 5, 'O');
      p.symRect(5, 3, 6, 5, 'Y');
      p.ellipse(7, 8, 3.0, 3.5, 'O');
      p.tri(1, 4, 8, 2, 'Y');
      p.set(5, 8, 'W');
      p.tri(10, 15, 8, 4, 'R');
      p.tri(11, 15, 8, 2, 'Y');
      p.outline('K');
    }, 24),
  },
];
