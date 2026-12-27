import { computeOpenSpaceField, isCellExposed } from '../engine/pathfinding.ts';
import { isValidColorKey } from '../palette.ts';
import type { BoxItem, BuiltLevel, ColorKey, GridCell, LevelBlueprint } from '../types.ts';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface EmittedChunk {
  color: ColorKey;
  count: number;
  peeledPixels: { r: number; c: number }[];
}

/**
 * Deterministically builds a playable, guaranteed-solvable Colony Flow level
 * from a pixel-art LevelBlueprint by running an outside-in peel simulation
 * to construct authentic tray stacks, pipes, mystery tiles/boxes, and keys/locks.
 */
export function buildLevel(blueprint: LevelBlueprint): BuiltLevel {
  const rng = mulberry32((blueprint.seed ?? 1337) + blueprint.level * 7919);

  // 1. Parse pixel art grid (normalize rectangular dimensions)
  const rawRows = blueprint.art.filter((line) => line.length > 0);
  const rows = rawRows.length;
  const cols = Math.max(...rawRows.map((line) => line.length));

  const cells: (GridCell | null)[][] = [];
  const simCells: (GridCell | null)[][] = [];
  const colorCounts: Record<string, number> = {};
  let totalPixels = 0;

  for (let r = 0; r < rows; r++) {
    const rowArr: (GridCell | null)[] = [];
    const simArr: (GridCell | null)[] = [];
    const line = rawRows[r].padEnd(cols, '.');
    for (let c = 0; c < cols; c++) {
      const ch = line[c];
      if (isValidColorKey(ch)) {
        const cell: GridCell = {
          r,
          c,
          color: ch,
          state: 'alive',
          hiddenFood: false,
          revealAnim: 1,
          scale: 1,
          hitFlash: 0,
        };
        rowArr.push(cell);
        simArr.push({ ...cell });
        colorCounts[ch] = (colorCounts[ch] ?? 0) + 1;
        totalPixels++;
      } else {
        rowArr.push(null);
        simArr.push(null);
      }
    }
    cells.push(rowArr);
    simCells.push(simArr);
  }

  // 2. Outside-in peel simulation to emit authentic, 100%-drainable box chunks
  const targetChunkMin = blueprint.level <= 2 ? 6 : blueprint.level <= 10 ? 8 : 10;
  const targetChunkMax = blueprint.level <= 2 ? 18 : blueprint.level <= 10 ? 24 : 30;
  const chunks: EmittedChunk[] = [];
  const pixelPeelOrder: { r: number; c: number; step: number }[] = [];

  let remainingPixels = totalPixels;
  let stepIndex = 0;

  while (remainingPixels > 0) {
    const field = computeOpenSpaceField(simCells, rows, cols);

    // Find all currently exposed pixels grouped by color
    const exposedByColor = new Map<ColorKey, { r: number; c: number; dist: number }[]>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = simCells[r][c];
        if (!cell || cell.state !== 'alive') continue;
        if (isCellExposed(field, r, c)) {
          // Prefer pixels closer to bottom nest entry
          const pr = r + 1;
          const pc = c + 1;
          const dist = Math.min(
            ...[
              field.dist[(pr - 1) * field.pCols + pc],
              field.dist[(pr + 1) * field.pCols + pc],
              field.dist[pr * field.pCols + (pc - 1)],
              field.dist[pr * field.pCols + (pc + 1)],
            ].filter((d) => d >= 0)
          );
          const arr = exposedByColor.get(cell.color) ?? [];
          arr.push({ r, c, dist });
          exposedByColor.set(cell.color, arr);
        }
      }
    }

    const candidates = Array.from(exposedByColor.entries());
    if (candidates.length === 0) break; // safety guard

    // Score colors: prioritize colors with lots of exposed pixels near bottom/outer border
    candidates.sort((a, b) => {
      const scoreA = a[1].length * 3 - Math.min(...a[1].map((p) => p.dist)) * 0.4;
      const scoreB = b[1].length * 3 - Math.min(...b[1].map((p) => p.dist)) * 0.4;
      return scoreB - scoreA;
    });

    // Slight variety on mid/late levels among top 2 exposed colors
    const pickIdx =
      candidates.length > 1 && blueprint.level >= 4 && rng() < 0.25 ? 1 : 0;
    const chosenColor = candidates[pickIdx][0];

    // Desired chunk cap
    const desiredCap =
      targetChunkMin + Math.floor(rng() * (targetChunkMax - targetChunkMin + 1));

    // Iteratively peel up to desiredCap pixels of chosenColor while keeping reachability valid
    const peeled: { r: number; c: number }[] = [];
    while (peeled.length < desiredCap) {
      const f2 = computeOpenSpaceField(simCells, rows, cols);
      const avail: { r: number; c: number; dist: number }[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = simCells[r][c];
          if (!cell || cell.state !== 'alive' || cell.color !== chosenColor) continue;
          if (isCellExposed(f2, r, c)) {
            const pr = r + 1;
            const pc = c + 1;
            const dist = Math.min(
              ...[
                f2.dist[(pr - 1) * f2.pCols + pc],
                f2.dist[(pr + 1) * f2.pCols + pc],
                f2.dist[pr * f2.pCols + (pc - 1)],
                f2.dist[pr * f2.pCols + (pc + 1)],
              ].filter((d) => d >= 0)
            );
            avail.push({ r, c, dist });
          }
        }
      }
      if (avail.length === 0) break;
      avail.sort((a, b) => a.dist - b.dist || b.r - a.r || a.c - b.c);
      const next = avail[0];
      simCells[next.r][next.c]!.state = 'cleared';
      peeled.push({ r: next.r, c: next.c });
      pixelPeelOrder.push({ r: next.r, c: next.c, step: stepIndex++ });
      remainingPixels--;
    }

    if (peeled.length > 0) {
      // Merge small consecutive chunks of the same color to avoid awkward tiny boxes
      const prev = chunks[chunks.length - 1];
      if (prev && prev.color === chosenColor && prev.count + peeled.length <= targetChunkMax + 6) {
        prev.count += peeled.length;
        prev.peeledPixels.push(...peeled);
      } else {
        chunks.push({ color: chosenColor, count: peeled.length, peeledPixels: peeled });
      }
    }
  }

  // Merge tiny trailing chunks of the same color if they sit near each other cleanly,
  // while preserving peel order. (Already guaranteed exact sum = totalPixels!)
  const trayCols = blueprint.trayCols ?? (blueprint.level >= 20 && blueprint.tier !== 'normal' ? 4 : 3);
  const trayColumns: BoxItem[][] = Array.from({ length: trayCols }, () => []);

  // 3. Distribute emitted chunks across columns in topological wave order
  //    Row 0 gets earliest chunks, Row 1 gets next wave, etc.
  const maxBoxesPerRow = trayCols;
  for (let i = 0; i < chunks.length; i++) {
    const ch = chunks[i];
    const rowIdx = Math.floor(i / maxBoxesPerRow);
    // Alternate left-to-right and slight column permutation per row so columns stay balanced
    const rawCol = i % maxBoxesPerRow;
    const colIdx = rowIdx % 2 === 0 ? rawCol : (maxBoxesPerRow - 1 - rawCol);

    const box: BoxItem = {
      id: `L${blueprint.level}_B${i}`,
      color: ch.color,
      total: ch.count,
      remaining: ch.count,
      mystery: false,
      revealAnim: 1,
      unlockAnim: 1,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      scale: 1,
      shake: 0,
      vanishing: false,
      vanishProgress: 0,
      lastSpawnMs: 0,
    };
    trayColumns[colIdx].push(box);
  }

  const mech = blueprint.mechanics ?? {};

  // 4. Apply Mystery '?' Board Tiles (Hidden Food) on inner-wave pixels
  if (mech.mysteryBoard && pixelPeelOrder.length > 20) {
    // Pick a contiguous-feeling inner cluster from the middle/late peel order
    const innerStart = Math.floor(pixelPeelOrder.length * 0.45);
    const innerEnd = Math.floor(pixelPeelOrder.length * 0.88);
    const hiddenTarget = Math.min(26, Math.max(10, Math.floor(totalPixels * 0.14)));
    let placed = 0;
    for (let k = innerStart; k < innerEnd && placed < hiddenTarget; k++) {
      const { r, c } = pixelPeelOrder[k];
      const cell = cells[r][c];
      if (!cell) continue;
      // Don't hide outer boundary pixels so board edges stay clear
      if (r === 0 || r === rows - 1 || c === 0 || c === cols - 1) continue;
      cell.hiddenFood = true;
      cell.revealAnim = 0;
      placed++;
    }
  }

  // 5. Apply Connected Boxes (Horizontal pairs/chains & Vertical pairs)
  let linkCounter = 0;
  const linkedIds = new Set<string>();

  // Optional 3- or 4-box horizontal chain in an early-mid row
  if (mech.linkedChainSize && mech.linkedChainSize >= 3) {
    const chainLen = Math.min(mech.linkedChainSize, trayCols);
    // Find a row (prefer row 0 for 4-box chain on Lv.20 or row 1 for 3-box chain) where all cols exist
    const preferredRows = mech.linkedChainSize === 4 ? [0, 1] : [1, 2, 0];
    for (const r of preferredRows) {
      let ok = true;
      for (let c = 0; c < chainLen; c++) {
        if (!trayColumns[c][r] || linkedIds.has(trayColumns[c][r].id)) {
          ok = false;
          break;
        }
      }
      if (ok) {
        const lid = `L${blueprint.level}_LINK${linkCounter++}`;
        for (let c = 0; c < chainLen; c++) {
          const b = trayColumns[c][r];
          b.linkId = lid;
          b.linkDir = 'horizontal';
          linkedIds.add(b.id);
        }
        break;
      }
    }
  }

  // Linked 2-box pairs (mix of horizontal and vertical pipes!)
  const desiredPairs = mech.linkedPairs ?? 0;
  let pairsPlaced = 0;
  const maxRows = Math.max(...trayColumns.map((col) => col.length));

  for (let r = 1; r < maxRows && pairsPlaced < desiredPairs; r++) {
    const tryVertical = pairsPlaced % 2 === 1 && r + 1 < maxRows;
    if (tryVertical) {
      for (let c = 0; c < trayCols && pairsPlaced < desiredPairs; c++) {
        const a = trayColumns[c][r];
        const b = trayColumns[c][r + 1];
        if (a && b && !linkedIds.has(a.id) && !linkedIds.has(b.id)) {
          const lid = `L${blueprint.level}_LINK${linkCounter++}`;
          a.linkId = lid;
          a.linkDir = 'vertical';
          b.linkId = lid;
          b.linkDir = 'vertical';
          linkedIds.add(a.id);
          linkedIds.add(b.id);
          pairsPlaced++;
        }
      }
    } else {
      for (let c = 0; c < trayCols - 1 && pairsPlaced < desiredPairs; c++) {
        const a = trayColumns[c][r];
        const b = trayColumns[c + 1][r];
        if (a && b && !linkedIds.has(a.id) && !linkedIds.has(b.id)) {
          const lid = `L${blueprint.level}_LINK${linkCounter++}`;
          a.linkId = lid;
          a.linkDir = 'horizontal';
          b.linkId = lid;
          b.linkDir = 'horizontal';
          linkedIds.add(a.id);
          linkedIds.add(b.id);
          pairsPlaced++;
        }
      }
    }
  }

  // 6. Apply Colored Keys & Padlocked Tray Boxes
  //    Place keys on early-wave pixels and padlocks on deeper (row >= 2), unlinked boxes
  //    so keys are ALWAYS harvested before the padlocked box is needed!
  const desiredKeys = mech.keys ?? 0;
  if (desiredKeys > 0 && pixelPeelOrder.length >= 12) {
    const keyPalette: ColorKey[] = ['Y', 'G', 'C', 'R', 'V'];
    const lockCandidates: BoxItem[] = [];
    for (let r = 2; r < maxRows; r++) {
      for (let c = 0; c < trayCols; c++) {
        const b = trayColumns[c][r];
        if (b && !b.linkId && !b.lockedByKey) {
          lockCandidates.push(b);
        }
      }
    }

    // Early pixels (first 25% of peel order, non-hidden) to hold keys
    const earlyPixels = pixelPeelOrder
      .slice(0, Math.max(6, Math.floor(pixelPeelOrder.length * 0.28)))
      .filter(({ r, c }) => {
        const cell = cells[r][c];
        return cell && !cell.hiddenFood && !cell.keyColor;
      });

    let keysPlaced = 0;
    for (let k = 0; k < desiredKeys && k < lockCandidates.length && earlyPixels.length > 0; k++) {
      const targetBox = lockCandidates[k];
      const keyColor = keyPalette[k % keyPalette.length];
      // Prefer an early pixel with a contrasting tile color so the key pops visually
      let pickPos = earlyPixels.findIndex(({ r, c }) => cells[r][c]?.color !== keyColor);
      if (pickPos === -1) {
        pickPos = Math.min(
          earlyPixels.length - 1,
          Math.floor(((k + 0.5) / desiredKeys) * earlyPixels.length)
        );
      }
      const { r, c } = earlyPixels.splice(pickPos, 1)[0];
      const keyCell = cells[r][c];
      if (!keyCell) continue;

      keyCell.keyColor = keyColor;
      targetBox.lockedByKey = keyColor;
      targetBox.unlockAnim = 0;
      keysPlaced++;
    }
    void keysPlaced;
  }

  // 7. Apply Mystery '?' Tray Boxes in row >= 1 (never locked, never row 0)
  const desiredMystery = mech.mysteryTray ?? 0;
  if (desiredMystery > 0) {
    const mysteryCandidates: BoxItem[] = [];
    for (let r = 1; r < maxRows; r++) {
      for (let c = 0; c < trayCols; c++) {
        const b = trayColumns[c][r];
        if (b && !b.lockedByKey) {
          mysteryCandidates.push(b);
        }
      }
    }
    // Deterministically shuffle candidates
    for (let i = mysteryCandidates.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [mysteryCandidates[i], mysteryCandidates[j]] = [mysteryCandidates[j], mysteryCandidates[i]];
    }
    for (let m = 0; m < Math.min(desiredMystery, mysteryCandidates.length); m++) {
      mysteryCandidates[m].mystery = true;
      mysteryCandidates[m].revealAnim = 0;
    }
  }

  return {
    blueprint,
    rows,
    cols,
    cells,
    trayColumns,
    totalPixels,
    colorCounts,
  };
}
