# Colony Flow! (Ad-Free PWA)

An authentic, **100% ad-free**, offline-capable mobile-first Progressive Web App recreation of the relaxing ant-colony pixel-art puzzle game **Colony Flow!**.

## Features

- **150 Handcrafted Pixel-Art Levels (Levels 1–150 across 5 Chapters)** — Starting with the classic 50 stages (Golden Star, Heart & Bowtie, Mushroom House, Cozy Raccoon, Beach Coconut, Peaceful Swan, Retro Arcade, etc.) and escalating across 100 increasingly strategic 16×16–18×18 puzzles with tray burials, double-buried columns, deep keys, and 3–4 box chains up to **Level 150: Golden Ant Queen**.
- **100% Verified Solvable Without Boosters** — Every single one of all 150 levels is verified by an automated outside-in BFS solver (`npm run verify`) to guarantee exact pixel-to-box parity and zero paywall traps.
- **Authentic Mechanics & Gimmicks**:
  - **Outside-in BFS ant pathing** along the raised wooden perimeter highway and cleared floor cells.
  - **Color-matched 3D cartoon ants** marching out of active waiting-slot boxes, carrying harvested 3D bevelled pixel cubes in front of their mandibles, and diving back into the centered burrow nest hole.
  - **5 Waiting Slots** (expandable to 6 with the **Slot+** booster).
  - **Mystery `?` Tray Boxes** (Lv.8+) and **Mystery `?` Board Tiles** (Lv.31+).
  - **Horizontal & Vertical Connected Boxes** with two-tone pipes & 3–4 box chains (Lv.15+).
  - **Colored Keys & Padlocked Tray Boxes** (Lv.41+).
  - **Dynamic Difficulty Tiers**: Royal Blue (Normal), Purple (Hard), Crimson Red (Super Hard).
  - **All 4 Boosters**: Extra Slot (Lv.3), Shuffle (Lv.4), Pick Up Claw (Lv.6), and Color Vacuum (Lv.9) — powered by earned level coins or optional **Zen Unlimited Boosters** mode.
- **Cozy Procedural Audio**: Synthesized Web Audio API ASMR marimba-bubble harvest pops, wooden box taps, mystery chimes, key-unlock sparkles, and a gentle F-major pentatonic kalimba background soundtrack.
- **Installable Offline PWA**: Add to your Android/iOS home screen and play completely offline with zero ads, zero trackers, and zero paywalls.

## Development

```bash
npm install
npm run dev      # Start local dev server
npm run verify   # Verify exact parity & zero-booster solvability across all 50 levels
npm run build    # Type-check & build production bundle
```
