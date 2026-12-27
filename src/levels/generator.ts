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
  waveIndex: number;
}

/**
 * Deterministically builds a playable, guaranteed-solvable Colony Flow level
 * from a pixel-art LevelBlueprint by running an outside-in peel simulation
 * to construct authentic tray stacks, strategic burials (on Lv.51+),
 * connected pipes, mystery tiles/boxes, and colored keys/padlocks.
 */
export function buildLevel(blueprint: LevelBlueprint): BuiltLevel {
  const rng = mulberry32((blueprint.seed ?? 1337) + blueprint.level * 7919);
  const mech = blueprint.mechanics ?? {};
  const burialLevel = mech.burialLevel ?? 0;
  const chunkScale = mech.chunkScale ?? 1.0;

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

  // Record which colors are immediately reachable at move 0 (used for smart tactical burials)
  const initialField = computeOpenSpaceField(simCells, rows, cols);
  const initialExposedColors = new Set<ColorKey>();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = simCells[r][c];
      if (cell && isCellExposed(initialField, r, c)) {
        initialExposedColors.add(cell.color);
      }
    }
  }

  // 2. Outside-in peel simulation to emit authentic, 100%-drainable box chunks
  const baseChunkMin = blueprint.level <= 2 ? 6 : blueprint.level <= 10 ? 8 : 10;
  const baseChunkMax = blueprint.level <= 2 ? 18 : blueprint.level <= 10 ? 24 : 30;
  const targetChunkMin = Math.max(6, Math.round(baseChunkMin * chunkScale));
  const targetChunkMax = Math.max(12, Math.round(baseChunkMax * chunkScale));

  const chunks: EmittedChunk[] = [];
  const pixelPeelOrder: { r: number; c: number; step: number }[] = [];

  let remainingPixels = totalPixels;
  let stepIndex = 0;
  let waveCounter = 0;

  while (remainingPixels > 0) {
    const field = computeOpenSpaceField(simCells, rows, cols);

    // Find all currently exposed pixels grouped by color
    const exposedByColor = new Map<ColorKey, { r: number; c: number; dist: number }[]>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = simCells[r][c];
        if (!cell || cell.state !== 'alive') continue;
        if (isCellExposed(field, r, c)) {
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
    if (candidates.length === 0) break;

    candidates.sort((a, b) => {
      const scoreA = a[1].length * 3 - Math.min(...a[1].map((p) => p.dist)) * 0.4;
      const scoreB = b[1].length * 3 - Math.min(...b[1].map((p) => p.dist)) * 0.4;
      return scoreB - scoreA;
    });

    // Higher burial levels interleave more exposed colors rather than draining one color straight through
    const altChance = burialLevel >= 3 ? 0.45 : burialLevel >= 1 ? 0.35 : 0.25;
    const pickIdx =
      candidates.length > 1 && blueprint.level >= 4 && rng() < altChance ? 1 : 0;
    const chosenColor = candidates[pickIdx][0];

    const desiredCap =
      targetChunkMin + Math.floor(rng() * (targetChunkMax - targetChunkMin + 1));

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
      const prev = chunks[chunks.length - 1];
      // On Lv.51+ (burialLevel > 0), merge less aggressively so tray stacks stay deeper & trickier
      const mergeLimit = burialLevel > 0 ? targetChunkMax - 2 : targetChunkMax + 6;
      if (prev && prev.color === chosenColor && prev.count + peeled.length <= mergeLimit) {
        prev.count += peeled.length;
        prev.peeledPixels.push(...peeled);
      } else {
        chunks.push({
          color: chosenColor,
          count: peeled.length,
          peeledPixels: peeled,
          waveIndex: waveCounter++,
        });
      }
    }
  }

  const trayCols = blueprint.trayCols ?? (blueprint.level >= 20 && blueprint.tier !== 'normal' ? 4 : 3);
  const trayColumns: BoxItem[][] = Array.from({ length: trayCols }, () => []);
  const boxWaveMap = new Map<string, number>();

  // 3. Distribute emitted chunks across columns in topological wave order
  const maxBoxesPerRow = trayCols;
  for (let i = 0; i < chunks.length; i++) {
    const ch = chunks[i];
    const rowIdx = Math.floor(i / maxBoxesPerRow);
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
    boxWaveMap.set(box.id, ch.waveIndex);
    trayColumns[colIdx].push(box);
  }

  // 3b. STRATEGIC TACTICAL BURIALS (Levels 51-150, burialLevel 1..5):
  //     Carefully promote inner-layer "bait" boxes into Row 0 / Row 1 of select columns,
  //     burying needed outer-layer boxes behind them so players MUST read the stack,
  //     avoid trapping all 5 slots, and sequence columns intelligently!
  if (burialLevel > 0) {
    applyStrategicBurials(
      trayColumns,
      boxWaveMap,
      initialExposedColors,
      burialLevel,
      mech.linkedChainSize ?? 0,
      blueprint.level,
      rng
    );
  }

  // 4. Apply Mystery '?' Board Tiles (Hidden Food) on inner-wave pixels
  if (mech.mysteryBoard && pixelPeelOrder.length > 20) {
    const innerStart = Math.floor(pixelPeelOrder.length * (burialLevel >= 3 ? 0.38 : 0.45));
    const innerEnd = Math.floor(pixelPeelOrder.length * 0.88);
    const hiddenFrac = burialLevel >= 4 ? 0.2 : burialLevel >= 2 ? 0.17 : 0.14;
    const hiddenTarget = Math.min(48, Math.max(12, Math.floor(totalPixels * hiddenFrac)));
    let placed = 0;
    for (let k = innerStart; k < innerEnd && placed < hiddenTarget; k++) {
      const { r, c } = pixelPeelOrder[k];
      const cell = cells[r][c];
      if (!cell) continue;
      if (r === 0 || r === rows - 1 || c === 0 || c === cols - 1) continue;
      cell.hiddenFood = true;
      cell.revealAnim = 0;
      placed++;
    }
  }

  // 5. Apply Connected Boxes (Horizontal pairs/chains & Vertical pairs)
  let linkCounter = 0;
  const linkedIds = new Set<string>();
  const maxRows = Math.max(...trayColumns.map((col) => col.length));

  if (mech.linkedChainSize && mech.linkedChainSize >= 3) {
    const chainLen = Math.min(mech.linkedChainSize, trayCols);
    // For 4-box full-width chains on burial levels, place at Row 2 or 3 (or 0) so players can open 4 slots cleanly!
    const preferredRows =
      burialLevel >= 2
        ? chainLen >= 4
          ? [2, 3, 0]
          : [1, 2, 0]
        : mech.linkedChainSize === 4
          ? [0, 1]
          : [1, 2, 0];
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

  const desiredPairs = mech.linkedPairs ?? 0;
  let pairsPlaced = 0;

  // On burialLevel >= 3, allow a tricky Row-0 or Row-1 vertical pipe right near the start!
  const startPipeRow = burialLevel >= 3 ? 0 : 1;
  for (let r = startPipeRow; r < maxRows && pairsPlaced < desiredPairs; r++) {
    const tryVertical = pairsPlaced % 2 === 1 && r + 1 < maxRows;
    if (tryVertical) {
      for (let c = 0; c < trayCols && pairsPlaced < desiredPairs; c++) {
        const a = trayColumns[c][r];
        const b = trayColumns[c][r + 1];
        // Avoid linking Row 0 of ALL safe starter columns vertically
        if (r === 0 && c === 0) continue;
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
        if (r === 0 && c === 0) continue;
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
  const desiredKeys = mech.keys ?? 0;
  if (desiredKeys > 0 && pixelPeelOrder.length >= 12) {
    const keyPalette: ColorKey[] = ['Y', 'G', 'C', 'R', 'V'];
    const lockCandidates: BoxItem[] = [];
    // Put padlocks on deeper rows (row >= 2, preferring highest row / late wave boxes)
    for (let r = maxRows - 1; r >= 2; r--) {
      for (let c = 0; c < trayCols; c++) {
        const b = trayColumns[c][r];
        if (b && !b.linkId && !b.lockedByKey) {
          lockCandidates.push(b);
        }
      }
    }

    // Place keys deeper on higher levels (keyDepth up to ~0.48), still well before bottom-row padlocks!
    const maxKeyFrac = Math.min(0.48, mech.keyDepth ?? 0.28);
    const minKeyFrac = burialLevel >= 2 ? Math.max(0.08, maxKeyFrac * 0.35) : 0;
    const keySliceStart = Math.floor(pixelPeelOrder.length * minKeyFrac);
    const keySliceEnd = Math.max(keySliceStart + 8, Math.floor(pixelPeelOrder.length * maxKeyFrac));

    const earlyPixels = pixelPeelOrder
      .slice(keySliceStart, keySliceEnd)
      .filter(({ r, c }) => {
        const cell = cells[r][c];
        return cell && !cell.hiddenFood && !cell.keyColor;
      });

    for (let k = 0; k < desiredKeys && k < lockCandidates.length && earlyPixels.length > 0; k++) {
      const targetBox = lockCandidates[k];
      const keyColor = keyPalette[k % keyPalette.length];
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
    }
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

/**
 * Introduces real Colony Flow! strategic depth on Levels 51-150 by carefully
 * inverting select columns so inner-layer ("bait") boxes sit in front of
 * outer-layer boxes, creating genuine 5-slot planning tension while keeping
 * at least 1-2 safe opening columns so every level remains fair and solvable.
 */
function applyStrategicBurials(
  trayColumns: BoxItem[][],
  boxWaveMap: Map<string, number>,
  initialExposedColors: Set<ColorKey>,
  burialLevel: number,
  linkedChainSize: number,
  levelNumber: number,
  rng: () => number
): void {
  const numCols = trayColumns.length;
  if (numCols < 3) return;

  // Rotate which column holds the guaranteed safe starter color so players must read the board!
  const safeCol = (levelNumber * 3 + 1) % numCols;
  if (safeCol !== 0 && trayColumns[0][0] && trayColumns[safeCol][0]) {
    const tmp = trayColumns[0][0];
    trayColumns[0][0] = trayColumns[safeCol][0];
    trayColumns[safeCol][0] = tmp;
  }

  // Place inner-layer "bait" boxes into Row 0 of 1..3 non-safe columns
  const baitColsTarget =
    linkedChainSize >= 4
      ? Math.min(2, numCols - 2)
      : burialLevel >= 4
        ? Math.min(3, numCols - 1)
        : burialLevel >= 2
          ? Math.min(2, numCols - 1)
          : 1;

  const candidateCols = Array.from({ length: numCols }, (_, i) => i).filter((c) => c !== safeCol);
  for (let i = candidateCols.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidateCols[i], candidateCols[j]] = [candidateCols[j], candidateCols[i]];
  }

  let baitsPlaced = 0;
  for (const colIdx of candidateCols) {
    if (baitsPlaced >= baitColsTarget) break;
    const col = trayColumns[colIdx];
    if (col.length < 3) continue;

    const maxLookRow = Math.min(col.length - 1, burialLevel >= 3 ? 4 : 2);
    let baitRow = -1;
    for (let r = 1; r <= maxLookRow; r++) {
      if (!initialExposedColors.has(col[r].color)) {
        baitRow = r;
        break;
      }
    }

    if (baitRow > 0) {
      const [baitBox] = col.splice(baitRow, 1);
      col.unshift(baitBox);
      baitsPlaced++;

      // On Chapter 4-5 (burialLevel >= 4), create a 2-deep bait trap on the first bait column
      // so carelessly digging that column clogs 2 waiting slots at once!
      if (burialLevel >= 4 && baitsPlaced === 1 && linkedChainSize < 4 && col.length >= 4) {
        for (let r = 2; r < Math.min(col.length, 5); r++) {
          if (!initialExposedColors.has(col[r].color) && col[r].color !== col[0].color) {
            const [bait2] = col.splice(r, 1);
            col.splice(1, 0, bait2);
            break;
          }
        }
      }
    }
  }

  // Step B: Mid-stack local inversions in rows 1..(len-2) to require reading 2-3 moves ahead
  const midSwaps = linkedChainSize >= 4 ? Math.min(2, burialLevel) : burialLevel + (burialLevel >= 4 ? 1 : 0);
  for (let s = 0; s < midSwaps; s++) {
    const colIdx = Math.floor(rng() * numCols);
    const col = trayColumns[colIdx];
    if (col.length < 4) continue;
    const r = 1 + Math.floor(rng() * (col.length - 2));
    const a = col[r];
    const b = col[r + 1];
    const wA = boxWaveMap.get(a.id) ?? 0;
    const wB = boxWaveMap.get(b.id) ?? 0;
    if (a.color !== b.color && Math.abs(wB - wA) <= 5) {
      col[r] = b;
      col[r + 1] = a;
    }
  }

  // Step C: Cross-column shuffle in Row 1..2 on high burial levels (3..5)
  if (burialLevel >= 3 && linkedChainSize < 4) {
    const crossCount = burialLevel;
    for (let k = 0; k < crossCount; k++) {
      const c1 = Math.floor(rng() * numCols);
      const c2 = (c1 + 1 + Math.floor(rng() * (numCols - 1))) % numCols;
      const r = 1 + Math.floor(rng() * 2);
      if (trayColumns[c1][r] && trayColumns[c2][r]) {
        const tmp = trayColumns[c1][r];
        trayColumns[c1][r] = trayColumns[c2][r];
        trayColumns[c2][r] = tmp;
      }
    }
  }
}
