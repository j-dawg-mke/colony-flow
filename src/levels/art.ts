import type { LevelBlueprint } from '../types.ts';
import { paint } from './pixelPainter.ts';

/**
 * Levels 1-50 — High-precision 20x20 to 22x22 pixel artworks with genuine
 * 3-slot tactical difficulty starting right from Level 1!
 */
export const LEVEL_BLUEPRINTS: LevelBlueprint[] = [
  // 1. Golden Star (20x20 crisp 5-pointed star on twilight sky with 5 distinct layers)
  {
    level: 1,
    title: 'Golden Star',
    theme: 'Shapes',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 1, chunkScale: 0.88 },
    art: paint(20, 'D', (p) => {
      p.border('B', 1);
      p.set(2, 2, 'C', false).set(2, 17, 'C', false).set(17, 2, 'C', false).set(17, 17, 'C', false);
      p.star(10.2, 9.5, 8.6, 3.8, 'O');
      p.star(10.2, 9.5, 6.2, 2.7, 'Y');
      p.star(10.2, 9.5, 3.7, 1.6, 'W');
      p.diamond(10.2, 9.5, 1.3, 'R');
      p.outline('K');
    }),
  },

  // 2. Heart & Bowtie (20x20 smooth pixel heart on pastel frame with cyan center & golden bowtie)
  {
    level: 2,
    title: 'Heart & Bowtie',
    theme: 'Shapes',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 1, mysteryTray: 1, chunkScale: 0.88 },
    art: paint(20, 'L', (p) => {
      p.border('P', 1);
      p.heart(9.5, 9.5, 7.2, 'R');
      p.heart(9.6, 9.5, 4.9, 'C');
      p.symRect(7, 5, 11, 7, 'Y');
      p.rect(8, 8, 10, 11, 'O');
      p.outline('A');
    }),
  },

  // 3. Sweet Apple (20x20 glossy red apple on orchard cream frame with green leaf & highlights)
  {
    level: 3,
    title: 'Sweet Apple',
    theme: 'Fruit',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 2, mysteryTray: 2, chunkScale: 0.88 },
    art: paint(20, 'T', (p) => {
      p.border('M', 1);
      p.line(2, 9, 5, 9, 'N');
      p.ellipse(3.5, 12.5, 3.0, 1.7, 'G');
      p.ellipse(3.5, 12.5, 1.5, 0.8, 'M');
      p.ellipse(11.5, 7.5, 4.9, 5.8, 'R');
      p.ellipse(11.5, 11.5, 4.9, 5.8, 'R');
      p.ellipse(12.5, 9.5, 5.1, 4.4, 'A');
      p.ellipse(11.2, 9.5, 4.4, 3.8, 'R');
      p.rect(7, 5, 10, 6, 'W');
      p.set(11, 5, 'L');
      p.outline('K');
    }),
  },

  // 4. Mushroom House (20x20 sky, grass, spotted toadstool cap, yellow walls, wooden door)
  {
    level: 4,
    title: 'Mushroom House',
    theme: 'Nature',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 1, mysteryTray: 2, chunkScale: 0.88 },
    art: paint(20, 'C', (p) => {
      p.bgBand(16, 19, 'G');
      p.rect(2, 13, 6, 15, 'Y');
      p.ellipse(8.5, 9.5, 8.2, 5.2, 'R');
      p.rect(10, 1, 16, 18, 'C', false);
      p.ellipse(6.5, 6, 1.8, 1.6, 'T');
      p.ellipse(6.5, 13, 1.8, 1.6, 'T');
      p.ellipse(8.5, 9.5, 1.6, 1.5, 'W');
      p.rect(10, 5, 16, 14, 'Y');
      p.rect(11, 7, 16, 12, 'W');
      p.rect(12, 8, 16, 11, 'N');
      p.set(14, 10, 'Y');
      p.outline('K');
    }),
  },

  // 5. Citrus Wheel (HARD 20x20 concentric multi-ring citrus target)
  {
    level: 5,
    title: 'Citrus Wheel',
    theme: 'Fruit',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 2, mysteryTray: 2, chunkScale: 0.86 },
    art: paint(20, '.', (p) => {
      p.ellipse(9.5, 9.5, 8.8, 8.8, 'D');
      p.ellipse(9.5, 9.5, 7.3, 7.3, 'C');
      p.ellipse(9.5, 9.5, 5.9, 5.9, 'O');
      p.ellipse(9.5, 9.5, 4.5, 4.5, 'Y');
      p.ellipse(9.5, 9.5, 3.1, 3.1, 'P');
      p.ellipse(9.5, 9.5, 1.8, 1.8, 'G');
      p.set(9, 9, 'M').set(10, 10, 'M');
      p.outline('K');
    }),
  },

  // 6. Moon Scepter (20x20 crescent moon staff with dark-blue gem & floating stars)
  {
    level: 6,
    title: 'Moon Scepter',
    theme: 'Fantasy',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 2, mysteryTray: 2, chunkScale: 0.88 },
    art: paint(20, '.', (p) => {
      p.diamond(3, 3, 1.5, 'Y');
      p.diamond(15, 16, 1.5, 'Y');
      p.ellipse(7, 11.5, 5.8, 5.5, 'O');
      p.ellipse(7, 11.5, 4.6, 4.3, 'Y');
      p.ellipse(6.5, 13.5, 3.4, 3.4, '.', false);
      p.diamond(6.8, 13, 2.2, 'D');
      p.diamond(6.8, 13, 1.0, 'C');
      p.line(11, 8, 17, 2, 'R');
      p.line(12, 8, 17, 3, 'A');
      p.rect(10, 7, 12, 9, 'O');
      p.outline('K');
    }),
  },

  // 7. Cozy Penguin (20x20 detailed blue/white penguin with golden beak & feet)
  {
    level: 7,
    title: 'Cozy Penguin',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 2, mysteryTray: 2, chunkScale: 0.88 },
    art: paint(20, '.', (p) => {
      p.ellipse(10.5, 9.5, 7.2, 7.8, 'V');
      p.ellipse(10, 9.5, 6.2, 6.8, 'C');
      p.ellipse(11.5, 9.5, 4.8, 5.2, 'W');
      p.ellipse(6.2, 9.5, 4.2, 3.2, 'C');
      p.symRect(5, 6, 6, 7, 'W');
      p.sym(5, 7, 'K');
      p.tri(7, 9, 9.5, 1.8, 'Y');
      p.set(7, 9, 'O').set(7, 10, 'O');
      p.symRect(16, 5, 18, 8, 'Y');
      p.outline('D');
    }),
  },

  // 8. Egg Sandwich (20x20 crust, lettuce, ham, cheese, egg & yolk + Mystery tray boxes)
  {
    level: 8,
    title: 'Egg Sandwich',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 2, mysteryTray: 3, chunkScale: 0.86 },
    art: paint(20, 'N', (p) => {
      p.rect(2, 2, 17, 17, 'T');
      p.rect(2, 12, 7, 17, 'P');
      p.rect(12, 2, 17, 8, 'G');
      p.rect(14, 2, 17, 17, 'G');
      p.ellipse(9.5, 9.5, 5.6, 5.2, 'W');
      p.ellipse(9.5, 9.5, 2.8, 2.6, 'Y');
      p.set(8, 8, 'O').set(10, 11, 'O');
      p.outline('K');
    }),
  },

  // 9. Fresh Avocado (20x20 layered avocado with deep pit & white frame)
  {
    level: 9,
    title: 'Fresh Avocado',
    theme: 'Fruit',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 2, mysteryTray: 3, chunkScale: 0.86 },
    art: paint(20, 'W', (p) => {
      p.ellipse(6.5, 9.5, 4.6, 5.2, 'E');
      p.ellipse(12, 9.5, 6.8, 6.4, 'E');
      p.ellipse(6.8, 9.5, 3.6, 4.2, 'G');
      p.ellipse(12, 9.5, 5.6, 5.2, 'G');
      p.ellipse(12, 9.5, 4.3, 4.0, 'M');
      p.ellipse(12.2, 9.5, 2.4, 2.4, 'N');
      p.set(11, 8, 'T');
      p.outline('K');
    }),
  },

  // 10. Fairytale Castle (HARD 20x20 towers, purple roofs, red base, green flanking trees)
  {
    level: 10,
    title: 'Fairytale Castle',
    theme: 'Buildings',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedChainSize: 3, linkedPairs: 2, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, 'C', (p) => {
      p.bgBand(16, 19, 'N');
      p.symRect(8, 1, 15, 3, 'G');
      p.symRect(9, 1, 14, 2, 'E');
      p.tri(1, 5, 4.5, 2.2, 'V');
      p.tri(1, 5, 9.5, 2.5, 'V');
      p.tri(1, 5, 14.5, 2.2, 'V');
      p.rect(5, 3, 12, 16, 'P');
      p.rect(11, 3, 16, 16, 'R');
      p.rect(12, 7, 16, 12, 'W');
      p.rect(13, 8, 16, 11, 'O');
      p.sym(7, 5, 'Y');
      p.set(7, 9, 'Y').set(7, 10, 'Y');
      p.outline('K');
    }),
  },

  // 11. Berry Cupcake (20x20 white bg, brown cup, swirling pink frosting, sprinkles, cherry)
  {
    level: 11,
    title: 'Berry Cupcake',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 2, mysteryTray: 3, chunkScale: 0.86 },
    art: paint(20, 'W', (p) => {
      p.ellipse(3, 9.5, 2.2, 2.2, 'R');
      p.set(2, 8, 'L');
      p.ellipse(8.5, 9.5, 6.8, 4.5, 'P');
      p.ellipse(7, 9.5, 5.2, 3.2, 'L');
      p.set(6, 7, 'W').set(7, 12, 'Y').set(9, 6, 'C').set(9, 10, 'W').set(8, 14, 'Y');
      p.invTri(12, 18, 9.5, 6.2, 'N');
      p.rect(12, 5, 17, 6, 'O').rect(12, 9, 17, 10, 'O').rect(12, 13, 17, 14, 'O');
      p.outline('K');
    }),
  },

  // 12. Mandarin Cat (20x20 Mystery Board tiles debut early at Lv.12!)
  {
    level: 12,
    title: 'Mandarin Cat',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 2, mysteryBoard: true, mysteryTray: 3, chunkScale: 0.86 },
    art: paint(20, 'W', (p) => {
      p.ellipse(2.5, 9.5, 3.2, 1.5, 'G');
      p.symRect(3, 4, 6, 6, 'O');
      p.sym(4, 5, 'P');
      p.ellipse(9, 9.5, 6.2, 5.2, 'O');
      p.sym(8, 6, 'K');
      p.set(10, 9, 'P').set(10, 10, 'P');
      p.ellipse(14.5, 9.5, 5.4, 3.6, 'O');
      p.ellipse(14.5, 9.5, 3.6, 2.5, 'Y');
      p.rect(13, 15, 16, 18, 'O');
      p.outline('V');
    }),
  },

  // 13. Juice Pitcher (20x20 glass pitcher, dark-red grenadine base, orange juice, lemon slice)
  {
    level: 13,
    title: 'Juice Pitcher',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 2, mysteryTray: 3, chunkScale: 0.86 },
    art: paint(20, '.', (p) => {
      p.ellipse(4, 9, 3.2, 2.6, 'Y');
      p.line(1, 13, 10, 10, 'R');
      p.rect(5, 4, 17, 14, 'C');
      p.rect(8, 5, 16, 13, 'O');
      p.rect(13, 5, 16, 13, 'A');
      p.rect(6, 5, 15, 6, 'W');
      p.ring(11, 15.5, 2.4, 3.4, 1.2, 2.0, 'C');
      p.outline('D');
    }),
  },

  // 14. Twin Cherries (20x20 stems, green leaf, twin glossy red cherries)
  {
    level: 14,
    title: 'Twin Cherries',
    theme: 'Fruit',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 2, mysteryBoard: true, chunkScale: 0.86 },
    art: paint(20, '.', (p) => {
      p.ellipse(3.5, 12.5, 4.2, 2.2, 'G');
      p.ellipse(3.5, 12.5, 2.2, 1.0, 'M');
      p.line(3, 9, 10, 5.5, 'E');
      p.line(3, 9, 10, 13.5, 'E');
      p.ellipse(13.5, 5.5, 4.2, 4.2, 'R');
      p.ellipse(13.5, 13.5, 4.2, 4.2, 'R');
      p.ellipse(14.5, 5.5, 2.6, 2.6, 'A');
      p.ellipse(14.5, 13.5, 2.6, 2.6, 'A');
      p.set(11, 4, 'W').set(12, 4, 'W').set(11, 12, 'W').set(12, 12, 'W');
      p.outline('V');
    }),
  },

  // 15. Cozy Raccoon (HARD 20x20 yellow bg, brown log, sky-blue raccoon, mask, striped tail)
  {
    level: 15,
    title: 'Cozy Raccoon',
    theme: 'Animals',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryTray: 3, chunkScale: 0.84 },
    art: paint(20, 'Y', (p) => {
      p.bgBand(17, 19, 'N');
      p.symRect(2, 4, 5, 6, 'K');
      p.sym(3, 5, 'W');
      p.ellipse(7.5, 9.5, 6.0, 4.6, 'C');
      p.symRect(6, 4, 8, 7, 'K');
      p.sym(7, 6, 'W');
      p.ellipse(9.5, 9.5, 3.2, 2.0, 'W');
      p.set(9, 9, 'K').set(9, 10, 'K');
      p.ellipse(14, 9.5, 5.4, 3.6, 'C');
      p.ellipse(14, 9.5, 3.4, 2.5, 'W');
      p.rect(14, 14, 16, 18, 'C');
      p.set(15, 15, 'K').set(15, 17, 'K');
      p.outline('K');
    }),
  },

  // 16. Ribbon Cat (20x20 white cat with twin red bows & cyan eyes)
  {
    level: 16,
    title: 'Ribbon Cat',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 3, mysteryTray: 2, chunkScale: 0.86 },
    art: paint(20, '.', (p) => {
      p.symRect(2, 3, 5, 5, 'W');
      p.sym(3, 4, 'L');
      p.rect(2, 7, 4, 12, 'R');
      p.set(3, 9, 'P').set(3, 10, 'P');
      p.ellipse(8, 9.5, 6.2, 4.8, 'W');
      p.sym(7, 6, 'C');
      p.set(9, 9, 'P').set(9, 10, 'P');
      p.ellipse(14.5, 9.5, 5.6, 4.0, 'W');
      p.rect(13, 15, 16, 18, 'R');
      p.outline('K');
    }),
  },

  // 17. Berry Sundae (20x20 glass bowl, pink scoop, cream, wafer stick, cherry)
  {
    level: 17,
    title: 'Berry Sundae',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 2, mysteryTray: 3, chunkScale: 0.86 },
    art: paint(20, '.', (p) => {
      p.line(2, 16, 9, 12, 'N');
      p.line(3, 16, 9, 13, 'Y');
      p.ellipse(3, 9.5, 1.8, 1.8, 'R');
      p.ellipse(6, 9.5, 4.2, 2.5, 'W');
      p.ellipse(9.5, 9.5, 6.4, 3.8, 'P');
      p.ellipse(9.5, 9.5, 4.2, 2.2, 'L');
      p.invTri(11, 16, 9.5, 6.4, 'W');
      p.rect(15, 8, 17, 11, 'C');
      p.rect(17, 5, 18, 14, 'C');
      p.outline('K');
    }),
  },

  // 18. Pixel Burger (20x20 Keys & Padlocks debut early at Lv.18!)
  {
    level: 18,
    title: 'Pixel Burger',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 2, keys: 1, keyDepth: 0.35, chunkScale: 0.86 },
    art: paint(20, '.', (p) => {
      p.ellipse(6.5, 9.5, 7.6, 4.6, 'O');
      p.rect(8, 1, 18, 18, '.', false);
      p.set(4, 6, 'W').set(4, 12, 'W').set(5, 9, 'W');
      p.rect(8, 2, 9, 17, 'R');
      p.rect(10, 2, 11, 17, 'G');
      p.rect(11, 4, 12, 15, 'Y');
      p.rect(12, 2, 14, 17, 'N');
      p.rect(15, 3, 17, 16, 'O');
      p.outline('K');
    }),
  },

  // 19. Red Songbird (20x20 plump cardinal with white belly & golden beak)
  {
    level: 19,
    title: 'Red Songbird',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 2, linkedPairs: 3, mysteryTray: 3, chunkScale: 0.86 },
    art: paint(20, '.', (p) => {
      p.tri(1, 5, 8, 2.5, 'R');
      p.ellipse(9.5, 8.5, 6.2, 6.0, 'R');
      p.ellipse(12, 9, 4.4, 3.6, 'W');
      p.rect(7, 14, 10, 18, 'Y');
      p.rect(8, 15, 9, 17, 'O');
      p.set(7, 11, 'K');
      p.ellipse(10, 5.5, 2.8, 2.2, 'A');
      p.symRect(15, 6, 18, 7, 'O');
      p.outline('K');
    }),
  },

  // 20. Berry Cake (SUPER HARD 20x20 3-box chain + key + deep burials!)
  {
    level: 20,
    title: 'Berry Cake',
    theme: 'Food',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedChainSize: 3, linkedPairs: 2, keys: 1, keyDepth: 0.38, mysteryTray: 3, chunkScale: 0.84 },
    art: paint(20, 'L', (p) => {
      p.ellipse(3, 7, 2.0, 1.8, 'V');
      p.ellipse(3, 11, 2.0, 1.8, 'P');
      p.rect(2, 13, 4, 15, 'G');
      p.rect(5, 3, 8, 16, 'R');
      p.rect(8, 3, 11, 16, 'Y');
      p.rect(11, 3, 12, 16, 'R');
      p.rect(12, 3, 14, 16, 'Y');
      p.rect(15, 2, 17, 17, 'N');
      p.outline('K');
    }),
  },

  // 21. Soccer Match (20x20 green grass pitch with black & white pentagon soccer ball)
  {
    level: 21,
    title: 'Soccer Match',
    theme: 'Sports',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedChainSize: 3, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, 'G', (p) => {
      p.bgBand(0, 2, 'E');
      p.bgBand(17, 19, 'E');
      p.ellipse(9.5, 9.5, 7.2, 7.2, 'W');
      p.diamond(9.5, 9.5, 2.6, 'K');
      p.symRect(4, 5, 6, 7, 'K');
      p.symRect(13, 5, 15, 7, 'K');
      p.rect(8, 3, 11, 4, 'K').rect(8, 15, 11, 16, 'K');
      p.outline('K');
    }),
  },

  // 22. Hot Cocoa Mug (20x20 purple rim & handle, red mug, snowflake emblem, floating stars)
  {
    level: 22,
    title: 'Hot Cocoa Mug',
    theme: 'Cozy',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryBoard: true, chunkScale: 0.85 },
    art: paint(20, '.', (p) => {
      p.diamond(2, 3, 1.4, 'Y').diamond(2, 16, 1.4, 'Y');
      p.line(1, 8, 4, 8, 'W').line(1, 11, 4, 11, 'W');
      p.rect(5, 3, 7, 14, 'V');
      p.rect(7, 3, 17, 14, 'R');
      p.ring(12, 15.5, 2.6, 3.6, 1.2, 2.0, 'V');
      p.rect(10, 8, 14, 9, 'W').rect(12, 6, 12, 11, 'W');
      p.set(10, 6, 'C').set(14, 11, 'C');
      p.outline('K');
    }),
  },

  // 23. Sushi Roll (20x20 white rice, green nori band, tuna, salmon & tamago)
  {
    level: 23,
    title: 'Sushi Roll',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 2, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, '.', (p) => {
      p.ellipse(9.5, 9.5, 8.0, 6.8, 'W');
      p.rect(3, 3, 7, 10, 'R');
      p.rect(3, 10, 7, 16, 'O');
      p.rect(6, 12, 9, 16, 'Y');
      p.rect(8, 2, 11, 17, 'E');
      p.rect(9, 3, 10, 16, 'G');
      p.outline('K');
    }),
  },

  // 24. Sweet Peach (20x20 sky blue bg, orange peach with red blush & green leaves)
  {
    level: 24,
    title: 'Sweet Peach',
    theme: 'Fruit',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, 'C', (p) => {
      p.ellipse(3, 7, 3.2, 1.8, 'G');
      p.ellipse(3, 12, 3.2, 1.8, 'E');
      p.ellipse(10.5, 7.2, 5.2, 6.0, 'O');
      p.ellipse(10.5, 11.8, 5.2, 6.0, 'O');
      p.ellipse(13.2, 9.5, 5.6, 3.8, 'R');
      p.ellipse(11, 9.5, 4.4, 3.8, 'O');
      p.rect(7, 5, 10, 6, 'T');
      p.outline('K');
    }),
  },

  // 25. Berry Kitten (HARD 20x20 blue sky, red strawberry w/ seeds, black kitten w/ green eyes & blush)
  {
    level: 25,
    title: 'Berry Kitten',
    theme: 'Animals',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, keys: 2, keyDepth: 0.38, mysteryTray: 3, chunkScale: 0.84 },
    art: paint(20, 'B', (p) => {
      p.set(2, 2, 'W', false).set(2, 17, 'W', false).set(17, 2, 'W', false).set(17, 17, 'W', false);
      p.symRect(2, 5, 5, 7, 'K');
      p.ellipse(7.5, 9.5, 5.2, 4.0, 'K');
      p.sym(7, 7, 'G');
      p.sym(8, 5, 'P');
      p.invTri(10, 18, 9.5, 7.0, 'R');
      p.set(11, 6, 'W').set(11, 13, 'W').set(13, 9, 'W').set(15, 8, 'W').set(15, 11, 'W');
      p.outline('D');
    }),
  },

  // 26. Cozy Desk (20x20 yellow desk, dark blue laptop, purple code screen, cyan coffee cup)
  {
    level: 26,
    title: 'Cozy Desk',
    theme: 'Tech',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, 'Y', (p) => {
      p.rect(2, 6, 11, 17, 'D');
      p.rect(3, 7, 10, 16, 'W');
      p.rect(4, 8, 5, 14, 'V').rect(7, 8, 8, 12, 'P');
      p.rect(11, 5, 15, 18, 'D');
      p.rect(12, 7, 14, 16, 'B');
      p.rect(8, 2, 15, 5, 'C');
      p.rect(8, 2, 9, 5, 'N');
      p.rect(15, 1, 17, 18, 'N');
      p.outline('K');
    }),
  },

  // 27. Camper Van (20x20 retro camper van with sparkles, headlights, emblem & roof)
  {
    level: 27,
    title: 'Camper Van',
    theme: 'Travel',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, '.', (p) => {
      p.diamond(2, 2, 1.3, 'P').diamond(2, 17, 1.3, 'P');
      p.rect(2, 4, 5, 15, 'W');
      p.rect(5, 3, 9, 16, 'P');
      p.rect(5, 9, 9, 10, 'W');
      p.rect(9, 2, 15, 17, 'G');
      p.ellipse(12, 9.5, 2.0, 2.0, 'R');
      p.symRect(12, 3, 13, 5, 'Y');
      p.rect(14, 2, 15, 17, 'W');
      p.symRect(16, 3, 18, 6, 'K');
      p.outline('K');
    }),
  },

  // 28. Scarf Shiba (20x20 sky blue bg, yellow Shiba Inu, white cheeks, split red/blue scarf)
  {
    level: 28,
    title: 'Scarf Shiba',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryBoard: true, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, 'C', (p) => {
      p.symRect(2, 3, 5, 6, 'Y');
      p.sym(3, 4, 'P');
      p.ellipse(8.5, 9.5, 6.8, 5.5, 'Y');
      p.ellipse(11, 9.5, 5.2, 3.2, 'W');
      p.sym(7, 6, 'K');
      p.set(10, 9, 'K').set(10, 10, 'K');
      p.rect(11, 9, 12, 10, 'P');
      p.rect(14, 4, 17, 9, 'R');
      p.rect(14, 10, 17, 15, 'D');
      p.outline('K');
    }),
  },

  // 29. Pumpkin Pal (20x20 green frame, round blue critter with pumpkin hat)
  {
    level: 29,
    title: 'Pumpkin Pal',
    theme: 'Seasonal',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, keys: 1, keyDepth: 0.4, chunkScale: 0.85 },
    art: paint(20, 'G', (p) => {
      p.rect(1, 9, 2, 10, 'N');
      p.ellipse(4.5, 9.5, 4.5, 2.8, 'O');
      p.rect(3, 9, 6, 10, 'Y');
      p.ellipse(11.5, 9.5, 6.4, 5.4, 'C');
      p.ellipse(13, 9.5, 4.4, 3.4, 'W');
      p.sym(9, 6, 'K');
      p.symRect(16, 5, 18, 8, 'P');
      p.outline('D');
    }),
  },

  // 30. Beach Coconut (SUPER HARD 20x20 sand, clouds, palm fronds, cracked coconut w/ meat ring)
  {
    level: 30,
    title: 'Beach Coconut',
    theme: 'Nature',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedChainSize: 3, linkedPairs: 3, keys: 2, keyDepth: 0.4, mysteryTray: 3, chunkScale: 0.84 },
    art: paint(20, 'C', (p) => {
      p.bgBand(16, 19, 'Y');
      p.ellipse(2.5, 4, 2.6, 1.5, 'W', false).ellipse(2.5, 15, 2.8, 1.5, 'W', false);
      p.ellipse(6, 5, 4.2, 2.0, 'E');
      p.ellipse(6, 14, 4.2, 2.0, 'G');
      p.ellipse(5, 9.5, 4.5, 2.0, 'M');
      p.ellipse(12, 9.5, 5.8, 5.0, 'N');
      p.ellipse(12, 9.5, 4.2, 3.4, 'W');
      p.ellipse(12, 9.5, 2.4, 1.9, 'T');
      p.set(12, 9, 'K').set(12, 10, 'K');
      p.outline('K');
    }),
  },

  // 31. Mystery Melon (20x20 sky blue bg, watermelon slice with mystery '?' core)
  {
    level: 31,
    title: 'Mystery Melon',
    theme: 'Fruit',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryBoard: true, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, 'C', (p) => {
      p.tri(2, 14, 9.5, 8.2, 'R');
      p.rect(13, 1, 14, 18, 'W');
      p.rect(15, 1, 17, 18, 'E');
      p.set(6, 9, 'K').set(9, 7, 'K').set(9, 12, 'K').set(11, 5, 'K').set(11, 10, 'K').set(11, 14, 'K');
      p.outline('K');
    }),
  },

  // 32. Market Stall (20x20 striped awning, warm lantern interior, wooden counter)
  {
    level: 32,
    title: 'Market Stall',
    theme: 'Buildings',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryBoard: true, chunkScale: 0.85 },
    art: paint(20, '.', (p) => {
      p.rect(2, 2, 6, 17, 'R');
      p.rect(2, 5, 6, 7, 'W').rect(2, 11, 6, 13, 'W');
      p.rect(7, 3, 11, 16, 'Y');
      p.symRect(8, 4, 10, 6, 'O');
      p.rect(12, 2, 17, 17, 'N');
      p.rect(13, 4, 16, 15, 'T');
      p.rect(14, 6, 15, 13, 'N');
      p.outline('K');
    }),
  },

  // 33. Berry Popsicle (20x20 glossy bitten red popsicle on wooden stick)
  {
    level: 33,
    title: 'Berry Popsicle',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryBoard: true, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, 'W', (p) => {
      p.ellipse(5, 9.5, 4.8, 3.6, 'R');
      p.rect(5, 5, 13, 14, 'R');
      p.rect(6, 6, 11, 8, 'L');
      p.ellipse(6.5, 13.5, 2.2, 2.0, 'W', false);
      p.rect(14, 8, 18, 11, 'T');
      p.outline('K');
    }),
  },

  // 34. Gingerbread (20x20 yellow bg, gingerbread house w/ white icing & gumdrops)
  {
    level: 34,
    title: 'Gingerbread',
    theme: 'Seasonal',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, 'Y', (p) => {
      p.tri(2, 9, 9.5, 8.2, 'N');
      p.tri(2, 5, 9.5, 3.5, 'W');
      p.set(4, 9, 'R').set(6, 6, 'G').set(6, 13, 'R').set(8, 9, 'G');
      p.rect(9, 3, 17, 16, 'N');
      p.rect(9, 2, 10, 17, 'W');
      p.symRect(11, 4, 13, 6, 'C');
      p.rect(12, 8, 17, 11, 'W');
      p.rect(13, 9, 17, 10, 'R');
      p.outline('K');
    }),
  },

  // 35. Daisy Bouquet (HARD 20x20 purple bg, cream envelope, bouquet of daisies)
  {
    level: 35,
    title: 'Daisy Bouquet',
    theme: 'Flowers',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryBoard: true, keys: 2, keyDepth: 0.42, chunkScale: 0.84 },
    art: paint(20, 'V', (p) => {
      p.ellipse(5, 5.5, 2.8, 2.8, 'W').ellipse(5, 5.5, 1.2, 1.2, 'Y');
      p.ellipse(4.5, 13.5, 2.8, 2.8, 'W').ellipse(4.5, 13.5, 1.2, 1.2, 'Y');
      p.ellipse(7.5, 9.5, 3.0, 3.0, 'W').ellipse(7.5, 9.5, 1.3, 1.3, 'Y');
      p.symRect(7, 2, 9, 4, 'G');
      p.rect(10, 3, 17, 16, 'T');
      p.line(10, 3, 14, 9.5, 'N').line(10, 16, 14, 9.5, 'N');
      p.outline('K');
    }),
  },

  // 36. Tile Mandala (20x20 intricate concentric geometric diamond mandala)
  {
    level: 36,
    title: 'Tile Mandala',
    theme: 'Art',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryBoard: true, chunkScale: 0.85 },
    art: paint(20, '.', (p) => {
      p.diamond(9.5, 9.5, 9, 'O');
      p.diamond(9.5, 9.5, 7, 'W');
      p.diamond(9.5, 9.5, 5.5, 'K');
      p.diamond(9.5, 9.5, 4, 'O');
      p.diamond(9.5, 9.5, 2.5, 'Y');
      p.set(9, 9, 'K').set(10, 10, 'K');
      p.outline('K');
    }),
  },

  // 37. Meadow Capy (20x20 lime meadow w/ flowers and plump brown capybara)
  {
    level: 37,
    title: 'Meadow Capy',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryBoard: true, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, 'M', (p) => {
      p.set(2, 2, 'W', false).set(3, 17, 'Y', false).set(16, 2, 'Y', false).set(17, 16, 'W', false);
      p.symRect(3, 5, 5, 7, 'N');
      p.ellipse(10, 9.5, 6.2, 6.8, 'N');
      p.ellipse(10, 9.5, 4.4, 4.8, 'T');
      p.sym(7, 6, 'K');
      p.rect(9, 8, 10, 11, 'K');
      p.symRect(16, 5, 18, 7, 'A');
      p.outline('K');
    }),
  },

  // 38. Fish Buddy (20x20 blue water, orange cartoon fish with big purple/white eyes)
  {
    level: 38,
    title: 'Fish Buddy',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, 'B', (p) => {
      p.ellipse(9, 9.5, 7.2, 5.2, 'O');
      p.ellipse(9.5, 9.5, 5.2, 3.2, 'T');
      p.symRect(6, 5, 9, 8, 'W');
      p.symRect(7, 6, 8, 7, 'V');
      p.rect(11, 8, 12, 11, 'A');
      p.symRect(14, 6, 17, 8, 'C');
      p.outline('K');
    }),
  },

  // 39. Mystery Blossom (20x20 yellow bg, green leaves, pink/white blossom with Mystery center)
  {
    level: 39,
    title: 'Mystery Blossom',
    theme: 'Flowers',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedPairs: 3, mysteryBoard: true, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, 'Y', (p) => {
      p.symRect(1, 1, 4, 4, 'G');
      p.symRect(15, 1, 18, 4, 'E');
      p.ellipse(9.5, 9.5, 7.2, 7.2, 'P');
      p.ellipse(9.5, 9.5, 5.2, 5.2, 'W');
      p.ellipse(9.5, 9.5, 3.2, 3.2, 'R');
      p.ellipse(9.5, 9.5, 1.8, 1.8, 'Y');
      p.outline('K');
    }),
  },

  // 40. Orange Capybara (SUPER HARD 20x20 grass, capybara balancing tall orange tangerine stack!)
  {
    level: 40,
    title: 'Orange Capybara',
    theme: 'Animals',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedChainSize: 3, linkedPairs: 3, keys: 2, keyDepth: 0.42, mysteryTray: 3, chunkScale: 0.84 },
    art: paint(20, 'G', (p) => {
      p.symRect(16, 1, 18, 4, 'Y');
      p.ellipse(3, 9.5, 2.2, 2.0, 'O');
      p.set(1, 9, 'E').set(1, 10, 'E');
      p.ellipse(6.5, 9.5, 2.8, 2.2, 'O');
      p.ellipse(13, 9.5, 6.2, 5.0, 'N');
      p.sym(11, 6, 'K');
      p.rect(12, 8, 13, 11, 'K');
      p.ellipse(15, 9.5, 4.2, 2.4, 'T');
      p.outline('K');
    }),
  },

  // 41. Secret Garden (22x22 treasure gate in emerald garden with colored Keys & Locks)
  {
    level: 41,
    title: 'Secret Garden',
    theme: 'Adventure',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, keys: 2, keyDepth: 0.4, linkedPairs: 3, chunkScale: 0.85 },
    art: paint(20, 'G', (p) => {
      p.rect(3, 3, 16, 16, 'N');
      p.rect(4, 4, 9, 15, 'Y');
      p.rect(5, 5, 8, 14, 'R');
      p.rect(10, 3, 11, 16, 'K');
      p.rect(12, 4, 15, 15, 'Y');
      p.rect(13, 8, 15, 11, 'K');
      p.outline('K');
    }, 22),
  },

  // 42. Royal Crown (22x22 velvet purple cushion & golden jeweled crown)
  {
    level: 42,
    title: 'Royal Crown',
    theme: 'Treasure',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, keys: 2, keyDepth: 0.42, linkedPairs: 3, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, 'V', (p) => {
      p.rect(3, 3, 10, 5, 'Y').rect(2, 8, 10, 11, 'Y').rect(3, 14, 10, 16, 'Y');
      p.rect(6, 3, 11, 16, 'Y');
      p.set(7, 5, 'R').set(7, 9, 'G').set(7, 10, 'G').set(7, 14, 'C');
      p.rect(10, 3, 12, 16, 'O');
      p.rect(13, 2, 17, 17, 'R');
      p.outline('K');
    }, 22),
  },

  // 43. Pepperoni Pizza (22x22 cheesy pizza slice with pepperoni, basil & mystery tiles)
  {
    level: 43,
    title: 'Pepperoni Pizza',
    theme: 'Food',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, mysteryBoard: true, linkedPairs: 3, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, '.', (p) => {
      p.rect(2, 2, 4, 17, 'N');
      p.rect(3, 3, 5, 16, 'O');
      p.invTri(5, 18, 9.5, 7.6, 'Y');
      p.ellipse(8, 7, 1.5, 1.5, 'R').ellipse(8, 12.5, 1.5, 1.5, 'R').ellipse(12, 9.5, 1.5, 1.5, 'R');
      p.set(7, 10, 'G').set(10, 7, 'G').set(14, 9, 'G');
      p.outline('K');
    }, 22),
  },

  // 44. Peaceful Swan (HARD 22x22 graceful swan on blue pond w/ reeds & 3 Colored Keys!)
  {
    level: 44,
    title: 'Peaceful Swan',
    theme: 'Animals',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 3, keys: 3, keyDepth: 0.42, linkedPairs: 3, mysteryTray: 3, chunkScale: 0.84 },
    art: paint(20, 'C', (p) => {
      p.bgBand(13, 19, 'B');
      p.rect(10, 1, 16, 2, 'E').rect(9, 17, 16, 18, 'E');
      p.rect(11, 2, 14, 3, 'G').rect(8, 15, 14, 16, 'G');
      p.ellipse(4.5, 6.5, 2.2, 2.0, 'W');
      p.rect(4, 2, 5, 4, 'O');
      p.set(4, 6, 'K');
      p.rect(6, 6, 11, 8, 'W');
      p.ellipse(12, 10.5, 5.5, 3.2, 'W');
      p.outline('D');
    }, 22),
  },

  // 45. Retro Arcade (SUPER HARD 22x22 arcade cabinet w/ CRT screen, buttons, keys & chains!)
  {
    level: 45,
    title: 'Retro Arcade',
    theme: 'Retro',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 3, linkedChainSize: 3, linkedPairs: 3, keys: 2, keyDepth: 0.42, mysteryTray: 3, chunkScale: 0.84 },
    art: paint(20, 'G', (p) => {
      p.bgBand(12, 19, 'D');
      p.rect(1, 3, 11, 16, 'V');
      p.rect(3, 4, 10, 15, 'W');
      p.rect(4, 5, 9, 14, 'C');
      p.rect(5, 7, 8, 12, 'B');
      p.set(6, 9, 'Y').set(6, 10, 'Y');
      p.rect(11, 3, 18, 16, 'R');
      p.set(13, 6, 'Y').set(13, 10, 'B').set(13, 13, 'Y');
      p.rect(15, 6, 17, 13, 'A');
      p.outline('K');
    }, 22),
  },

  // 46. Ocean Octopus (22x22 coral pink octopus on deep ocean w/ Key & Mystery board)
  {
    level: 46,
    title: 'Ocean Octopus',
    theme: 'Animals',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, keys: 2, keyDepth: 0.42, linkedPairs: 3, mysteryBoard: true, chunkScale: 0.85 },
    art: paint(20, 'B', (p) => {
      p.ellipse(7, 9.5, 5.8, 5.0, 'P');
      p.ellipse(6, 9.5, 3.8, 3.0, 'L');
      p.symRect(7, 6, 9, 7, 'W');
      p.sym(8, 7, 'K');
      p.line(11, 6, 17, 2, 'P').line(11, 8, 18, 6, 'P').line(11, 11, 18, 13, 'P').line(11, 13, 17, 17, 'P');
      p.outline('D');
    }, 22),
  },

  // 47. Ice Cream Truck (HARD 22x22 pastel pink truck w/ cone on roof)
  {
    level: 47,
    title: 'Ice Cream Truck',
    theme: 'Travel',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 3, mysteryBoard: true, linkedPairs: 3, mysteryTray: 3, chunkScale: 0.84 },
    art: paint(20, 'C', (p) => {
      p.ellipse(2.5, 9.5, 2.5, 2.0, 'P');
      p.invTri(4, 6, 9.5, 1.8, 'N');
      p.rect(6, 2, 16, 17, 'L');
      p.rect(7, 3, 11, 9, 'C');
      p.rect(7, 11, 11, 16, 'W');
      p.rect(11, 2, 13, 17, 'P');
      p.rect(13, 2, 15, 17, 'W');
      p.symRect(15, 3, 18, 6, 'K');
      p.outline('K');
    }, 22),
  },

  // 48. Pearl Clam (22x22 sea-green ocean, purple shell, gleaming pearl & 2 Keys)
  {
    level: 48,
    title: 'Pearl Clam',
    theme: 'Ocean',
    tier: 'normal',
    trayCols: 4,
    mechanics: { burialLevel: 3, keys: 2, keyDepth: 0.42, linkedPairs: 3, mysteryTray: 3, chunkScale: 0.85 },
    art: paint(20, 'E', (p) => {
      p.ellipse(9.5, 9.5, 7.8, 7.2, 'V');
      p.ellipse(9.5, 9.5, 6.0, 5.4, 'L');
      p.ellipse(9.5, 9.5, 4.2, 3.8, 'V');
      p.ellipse(9.5, 9.5, 2.8, 2.8, 'W');
      p.set(8, 8, 'C').set(9, 8, 'C');
      p.outline('K');
    }, 22),
  },

  // 49. Emerald Dragon (HARD 22x22 green dragon breathing orange fire with golden scales)
  {
    level: 49,
    title: 'Emerald Dragon',
    theme: 'Fantasy',
    tier: 'hard',
    trayCols: 4,
    mechanics: { burialLevel: 3, keys: 2, keyDepth: 0.44, linkedChainSize: 3, linkedPairs: 2, mysteryTray: 3, chunkScale: 0.84 },
    art: paint(20, '.', (p) => {
      p.ellipse(4, 3, 2.5, 2.0, 'O');
      p.ellipse(4, 2.5, 1.4, 1.2, 'R');
      p.ellipse(6.5, 10.5, 5.2, 4.0, 'G');
      p.sym(5, 8, 'W');
      p.set(5, 8, 'K').set(5, 12, 'K');
      p.ellipse(13, 10.5, 5.6, 5.0, 'G');
      p.ellipse(13, 10.5, 3.4, 4.2, 'Y');
      p.rect(11, 5, 15, 7, 'E').rect(11, 14, 15, 16, 'E');
      p.outline('K');
    }, 22),
  },

  // 50. Classic Truck (SUPER HARD 22x22 sunny sky, red pickup truck, road & all gimmicks!)
  {
    level: 50,
    title: 'Classic Truck',
    theme: 'Travel',
    tier: 'super',
    trayCols: 4,
    mechanics: { burialLevel: 3, keys: 2, keyDepth: 0.44, linkedChainSize: 3, linkedPairs: 3, mysteryTray: 3, mysteryBoard: true, chunkScale: 0.84 },
    art: paint(20, 'C', (p) => {
      p.bgBand(15, 19, 'N');
      p.ellipse(2.5, 4, 2.5, 1.4, 'W', false).ellipse(2.5, 15, 2.6, 1.4, 'W', false);
      p.rect(5, 5, 10, 14, 'R');
      p.rect(6, 7, 9, 12, 'C');
      p.rect(10, 2, 15, 17, 'R');
      p.symRect(11, 3, 12, 4, 'Y');
      p.symRect(14, 4, 17, 7, 'K');
      p.sym(15, 5, 'W');
      p.outline('K');
    }, 22),
  },
];
