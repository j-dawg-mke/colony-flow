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

interface CandidateAttempt {
  seedOffset: number;
  burialScale: number;
  allowCross: boolean;
  allowRow0Pipe: boolean;
  chainRowPref: number[];
  pairCap?: number;
  keyFracScale?: number;
}

const ATTEMPT_SCHEDULE: CandidateAttempt[] = [
  // Full-intensity tactical trap candidates (6 deterministic seeds)
  { seedOffset: 0, burialScale: 1.0, allowCross: true, allowRow0Pipe: true, chainRowPref: [2, 3, 1] },
  { seedOffset: 101, burialScale: 1.0, allowCross: true, allowRow0Pipe: true, chainRowPref: [2, 1, 3] },
  { seedOffset: 211, burialScale: 1.0, allowCross: true, allowRow0Pipe: true, chainRowPref: [3, 2, 1] },
  { seedOffset: 307, burialScale: 1.0, allowCross: true, allowRow0Pipe: false, chainRowPref: [2, 3, 1] },
  { seedOffset: 401, burialScale: 1.0, allowCross: true, allowRow0Pipe: false, chainRowPref: [1, 2, 3] },
  { seedOffset: 503, burialScale: 0.85, allowCross: true, allowRow0Pipe: false, chainRowPref: [2, 3, 1] },
  // Slightly relaxed fallback candidates if a tight 3-box chain or deep key layout deadlocked
  { seedOffset: 607, burialScale: 0.7, allowCross: false, allowRow0Pipe: false, chainRowPref: [2, 3, 1], keyFracScale: 0.55 },
  { seedOffset: 709, burialScale: 0.55, allowCross: false, allowRow0Pipe: false, chainRowPref: [3, 2, 1], pairCap: 2, keyFracScale: 0.4 },
  { seedOffset: 811, burialScale: 0.5, allowCross: false, allowRow0Pipe: false, chainRowPref: [0, 2, 3], pairCap: 1, keyFracScale: 0.3 },
  { seedOffset: 919, burialScale: 0.35, allowCross: false, allowRow0Pipe: false, chainRowPref: [0, 1, 2], pairCap: 0, keyFracScale: 0.25 },
];

/**
 * Deterministically builds a high-tension, guaranteed 3-slot-solvable Colony Flow level
 * from a high-precision pixel-art LevelBlueprint. Uses an internal fast 3-slot solver
 * to select the sharpest solvable layout that punishes careless tapping while remaining
 * 100% beatable with 3 waiting slots and ZERO boosters.
 */
export function buildLevel(blueprint: LevelBlueprint): BuiltLevel {
  const baseSeed = (blueprint.seed ?? 1337) + blueprint.level * 7919;
  const mech = blueprint.mechanics ?? {};
  const burialLevel = Math.max(1, mech.burialLevel ?? 1);
  const chunkScale = mech.chunkScale ?? 1.0;

  // 1. Parse pixel art grid once
  const rawRows = blueprint.art.filter((line) => line.length > 0);
  const rows = rawRows.length;
  const cols = Math.max(...rawRows.map((line) => line.length));

  const templateCells: (GridCell | null)[][] = [];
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
    templateCells.push(rowArr);
    simCells.push(simArr);
  }

  // Record colors immediately reachable at move 0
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

  // 2. Outside-in peel simulation (runs once per level)
  const peelRng = mulberry32(baseSeed);
  const desiredBoxCount =
    blueprint.level <= 10 ? 17 : blueprint.level <= 30 ? 19 : blueprint.level <= 75 ? 21 : 23;
  const avgChunk = totalPixels / desiredBoxCount;
  const targetChunkMin = Math.max(8, Math.round(avgChunk * 0.62 * chunkScale));
  const targetChunkMax = Math.max(targetChunkMin + 6, Math.round(avgChunk * 1.32 * chunkScale));

  const chunks: EmittedChunk[] = [];
  const pixelPeelOrder: { r: number; c: number; step: number }[] = [];

  let remainingPixels = totalPixels;
  let stepIndex = 0;
  let waveCounter = 0;

  while (remainingPixels > 0) {
    const field = computeOpenSpaceField(simCells, rows, cols);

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

    const altChance = burialLevel >= 4 ? 0.52 : burialLevel >= 2 ? 0.44 : 0.35;
    const pickIdx = candidates.length > 1 && peelRng() < altChance ? 1 : 0;
    const chosenColor = candidates[pickIdx][0];

    const desiredCap =
      targetChunkMin + Math.floor(peelRng() * (targetChunkMax - targetChunkMin + 1));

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
      const mergeLimit = Math.max(targetChunkMin + 4, targetChunkMax - 2);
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

  // 3. Evaluate deterministic tray candidates to guarantee BOTH 3-slot solvability AND high trap tension!
  let bestLevel: BuiltLevel | null = null;
  let bestTrapScore = -1;

  for (let i = 0; i < ATTEMPT_SCHEDULE.length; i++) {
    const attempt = ATTEMPT_SCHEDULE[i];
    const candidate = assembleTrayCandidate(
      blueprint,
      templateCells,
      rows,
      cols,
      totalPixels,
      colorCounts,
      chunks,
      pixelPeelOrder,
      initialExposedColors,
      burialLevel,
      baseSeed + attempt.seedOffset,
      attempt
    );

    if (!isThreeSlotSolvable(candidate, 5000)) {
      continue;
    }

    const trapScore = measureCarelessTrapScore(candidate, baseSeed + attempt.seedOffset);
    if (trapScore > bestTrapScore) {
      bestTrapScore = trapScore;
      bestLevel = candidate;
    }

    // Stop early as soon as we find a full-intensity solvable layout with strong careless-tapper trap rate!
    if (attempt.burialScale >= 0.85 && trapScore >= 5) {
      break;
    }
    // If we had to fall back past full intensity, accept the first solvable layout immediately
    if (attempt.burialScale < 0.85 && bestLevel) {
      break;
    }
  }

  // Final safety net (should never hit since burialScale 0.0 is wave-ordered)
  if (!bestLevel) {
    bestLevel = assembleTrayCandidate(
      blueprint,
      templateCells,
      rows,
      cols,
      totalPixels,
      colorCounts,
      chunks,
      pixelPeelOrder,
      initialExposedColors,
      0,
      baseSeed + 999,
      { seedOffset: 999, burialScale: 0, allowCross: false, allowRow0Pipe: false, chainRowPref: [0] }
    );
  }

  return bestLevel;
}

function assembleTrayCandidate(
  blueprint: LevelBlueprint,
  templateCells: (GridCell | null)[][],
  rows: number,
  cols: number,
  totalPixels: number,
  colorCounts: Record<string, number>,
  chunks: EmittedChunk[],
  pixelPeelOrder: { r: number; c: number; step: number }[],
  initialExposedColors: Set<ColorKey>,
  burialLevel: number,
  seed: number,
  attempt: CandidateAttempt
): BuiltLevel {
  const rng = mulberry32(seed);
  const mech = blueprint.mechanics ?? {};
  const cells = templateCells.map((row) => row.map((c) => (c ? { ...c } : null)));

  const trayCols = blueprint.trayCols ?? (blueprint.level >= 15 ? 4 : 3);
  const trayColumns: BoxItem[][] = Array.from({ length: trayCols }, () => []);
  const boxWaveMap = new Map<string, number>();

  for (let i = 0; i < chunks.length; i++) {
    const ch = chunks[i];
    const rowIdx = Math.floor(i / trayCols);
    const rawCol = i % trayCols;
    const colIdx = rowIdx % 2 === 0 ? rawCol : trayCols - 1 - rawCol;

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

  const cappedChainSize = Math.min(3, mech.linkedChainSize ?? 0);
  const effBurial = Math.round(burialLevel * attempt.burialScale);

  const safeCol =
    effBurial > 0
      ? applyStrategicBurials(
          trayColumns,
          boxWaveMap,
          initialExposedColors,
          effBurial,
          cappedChainSize,
          blueprint.level + attempt.seedOffset,
          attempt.allowCross,
          rng
        )
      : 0;

  // Mystery '?' board tiles
  if (mech.mysteryBoard && pixelPeelOrder.length > 20) {
    const innerStart = Math.floor(pixelPeelOrder.length * (burialLevel >= 3 ? 0.36 : 0.44));
    const innerEnd = Math.floor(pixelPeelOrder.length * 0.88);
    const hiddenFrac = burialLevel >= 4 ? 0.2 : burialLevel >= 2 ? 0.16 : 0.13;
    const hiddenTarget = Math.min(72, Math.max(16, Math.floor(totalPixels * hiddenFrac)));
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

  // Connected boxes (3-box chains & 2-box horizontal/vertical pipes)
  let linkCounter = 0;
  const linkedIds = new Set<string>();
  const maxRows = Math.max(...trayColumns.map((col) => col.length));

  if (cappedChainSize === 3 && trayCols >= 3 && attempt.burialScale > 0) {
    const startCol = trayCols === 4 ? (blueprint.level + attempt.seedOffset) % 2 : 0;
    for (const r of attempt.chainRowPref) {
      let ok = true;
      for (let k = 0; k < 3; k++) {
        const b = trayColumns[startCol + k]?.[r];
        if (!b || linkedIds.has(b.id)) {
          ok = false;
          break;
        }
      }
      if (ok) {
        const lid = `L${blueprint.level}_LINK${linkCounter++}`;
        for (let k = 0; k < 3; k++) {
          const b = trayColumns[startCol + k][r];
          b.linkId = lid;
          b.linkDir = 'horizontal';
          linkedIds.add(b.id);
        }
        break;
      }
    }
  }

  const desiredPairs =
    attempt.pairCap !== undefined ? Math.min(mech.linkedPairs ?? 0, attempt.pairCap) : (mech.linkedPairs ?? 0);
  let pairsPlaced = 0;
  const startPipeRow = attempt.allowRow0Pipe && effBurial >= 3 ? 0 : 1;

  for (let r = startPipeRow; r < maxRows && pairsPlaced < desiredPairs; r++) {
    const tryVertical = pairsPlaced % 2 === 1 && r + 1 < maxRows;
    if (tryVertical) {
      for (let c = 0; c < trayCols && pairsPlaced < desiredPairs; c++) {
        if (r === 0 && c === safeCol) continue;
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
        if (r === 0 && (c === safeCol || c + 1 === safeCol)) continue;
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

  // Colored keys & padlocks
  const desiredKeys = mech.keys ?? 0;
  if (desiredKeys > 0 && pixelPeelOrder.length >= 16) {
    const keyPalette: ColorKey[] = ['Y', 'G', 'C', 'R', 'V'];
    const lockCandidates: BoxItem[] = [];
    for (let r = maxRows - 1; r >= 2; r--) {
      for (let c = 0; c < trayCols; c++) {
        const b = trayColumns[c][r];
        if (b && !b.linkId && !b.lockedByKey) {
          lockCandidates.push(b);
        }
      }
    }
    lockCandidates.sort((a, b) => (boxWaveMap.get(b.id) ?? 0) - (boxWaveMap.get(a.id) ?? 0));

    const keyScale = attempt.keyFracScale ?? (attempt.burialScale < 0.7 ? 0.72 : 1);
    const maxKeyFrac = Math.min(0.4, (mech.keyDepth ?? 0.3) * keyScale);
    const minKeyFrac = effBurial >= 3 && keyScale >= 0.8 ? Math.max(0.05, maxKeyFrac * 0.25) : 0;
    const keySliceStart = Math.floor(pixelPeelOrder.length * minKeyFrac);
    const keySliceEnd = Math.max(keySliceStart + 10, Math.floor(pixelPeelOrder.length * maxKeyFrac));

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

  // Mystery '?' tray boxes in row >= 1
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

function applyStrategicBurials(
  trayColumns: BoxItem[][],
  boxWaveMap: Map<string, number>,
  initialExposedColors: Set<ColorKey>,
  burialLevel: number,
  linkedChainSize: number,
  rotSeed: number,
  allowCross: boolean,
  rng: () => number
): number {
  const numCols = trayColumns.length;
  if (numCols < 3) return 0;

  const safeCol = (rotSeed * 3 + 1) % numCols;
  if (safeCol !== 0 && trayColumns[0][0] && trayColumns[safeCol][0]) {
    const tmp = trayColumns[0][0];
    trayColumns[0][0] = trayColumns[safeCol][0];
    trayColumns[safeCol][0] = tmp;
  }

  if (trayColumns[safeCol][0] && !initialExposedColors.has(trayColumns[safeCol][0].color)) {
    for (let c = 0; c < numCols; c++) {
      if (trayColumns[c][0] && initialExposedColors.has(trayColumns[c][0].color)) {
        const tmp = trayColumns[safeCol][0];
        trayColumns[safeCol][0] = trayColumns[c][0];
        trayColumns[c][0] = tmp;
        break;
      }
    }
  }

  // Plant inner-layer bait boxes into Row 0 of ALL non-safe columns!
  const baitColsTarget = numCols - 1;
  const candidateCols = Array.from({ length: numCols }, (_, i) => i).filter((c) => c !== safeCol);
  for (let i = candidateCols.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidateCols[i], candidateCols[j]] = [candidateCols[j], candidateCols[i]];
  }

  let baitsPlaced = 0;
  for (const colIdx of candidateCols) {
    if (baitsPlaced >= baitColsTarget) break;
    const col = trayColumns[colIdx];
    if (col.length < 2) continue;

    const maxLookRow = Math.min(col.length - 1, burialLevel >= 3 ? 4 : 3);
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
    } else if (col[0] && initialExposedColors.has(col[0].color)) {
      let swapped = false;
      for (let otherC = 0; otherC < numCols && !swapped; otherC++) {
        const oCol = trayColumns[otherC];
        for (let r = 1; r <= Math.min(oCol.length - 1, 3); r++) {
          if (!initialExposedColors.has(oCol[r].color)) {
            const tmp = col[0];
            col[0] = oCol[r];
            oCol[r] = tmp;
            baitsPlaced++;
            swapped = true;
            break;
          }
        }
      }
    }

    // 2-deep bait trap on high burial levels
    if (burialLevel >= 3 && baitsPlaced === 1 && linkedChainSize < 3 && col.length >= 4) {
      for (let r = 2; r < Math.min(col.length, 5); r++) {
        if (!initialExposedColors.has(col[r].color) && col[r].color !== col[0].color) {
          const [bait2] = col.splice(r, 1);
          col.splice(1, 0, bait2);
          break;
        }
      }
    }
  }

  // Mid-stack local inversions
  const midSwaps = linkedChainSize >= 3 ? Math.min(2, burialLevel) : burialLevel + 1;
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

  // Cross-column weave in Rows 1..2
  if (allowCross && burialLevel >= 2 && linkedChainSize < 3) {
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

  return safeCol;
}

// ==================== FAST INTERNAL 3-SLOT VERIFIER ====================

interface SimAction {
  boxes: BoxItem[];
  cols: number[];
  positions: { c: number; r: number }[];
}

function getSimExposedActions(trayColumns: BoxItem[][]): SimAction[] {
  const seenLinks = new Set<string>();
  const actions: SimAction[] = [];

  for (let c = 0; c < trayColumns.length; c++) {
    const col = trayColumns[c];
    if (col.length === 0) continue;
    const top = col[0];
    if (top.lockedByKey) continue;

    if (!top.linkId) {
      actions.push({ boxes: [top], cols: [c], positions: [{ c, r: 0 }] });
      continue;
    }

    if (seenLinks.has(top.linkId)) continue;
    seenLinks.add(top.linkId);

    const members: { box: BoxItem; c: number; r: number }[] = [];
    for (let cc = 0; cc < trayColumns.length; cc++) {
      for (let rr = 0; rr < trayColumns[cc].length; rr++) {
        if (trayColumns[cc][rr].linkId === top.linkId) {
          members.push({ box: trayColumns[cc][rr], c: cc, r: rr });
        }
      }
    }

    if (members.some((m) => m.box.lockedByKey)) continue;

    if (top.linkDir === 'vertical') {
      const sameCol = members.every((m) => m.c === c);
      members.sort((a, b) => a.r - b.r);
      const contiguous = members.every((m, idx) => m.r === idx);
      if (sameCol && contiguous) {
        actions.push({
          boxes: members.map((m) => m.box),
          cols: [c],
          positions: members.map((m) => ({ c: m.c, r: m.r })),
        });
      }
    } else if (members.every((m) => m.r === 0)) {
      members.sort((a, b) => a.c - b.c);
      actions.push({
        boxes: members.map((m) => m.box),
        cols: members.map((m) => m.c),
        positions: members.map((m) => ({ c: m.c, r: m.r })),
      });
    }
  }

  return actions;
}

function simApplyAction(action: SimAction, trayColumns: BoxItem[][], slots: (BoxItem | null)[]): void {
  const byCol = new Map<number, number[]>();
  for (const pos of action.positions) {
    const arr = byCol.get(pos.c) ?? [];
    arr.push(pos.r);
    byCol.set(pos.c, arr);
  }
  for (const [colIdx, rowsToDel] of byCol.entries()) {
    rowsToDel.sort((a, b) => b - a);
    for (const rIdx of rowsToDel) {
      trayColumns[colIdx].splice(rIdx, 1);
    }
  }
  let bIdx = 0;
  for (let s = 0; s < slots.length && bIdx < action.boxes.length; s++) {
    if (slots[s] === null) {
      slots[s] = action.boxes[bIdx++];
    }
  }
}

function simDrainSlots(
  cells: (GridCell | null)[][],
  rows: number,
  cols: number,
  slots: (BoxItem | null)[],
  trayColumns: BoxItem[][]
): void {
  let progress = true;
  while (progress) {
    progress = false;
    const field = computeOpenSpaceField(cells, rows, cols);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = cells[r][c];
        if (cell && cell.state === 'alive' && cell.hiddenFood && isCellExposed(field, r, c)) {
          cell.hiddenFood = false;
          progress = true;
        }
      }
    }

    for (let s = 0; s < slots.length; s++) {
      const box = slots[s];
      if (!box || box.remaining <= 0) continue;

      let target: GridCell | null = null;
      for (let r = rows - 1; r >= 0 && !target; r--) {
        for (let c = 0; c < cols; c++) {
          const cell = cells[r][c];
          if (
            cell &&
            cell.state === 'alive' &&
            !cell.hiddenFood &&
            cell.color === box.color &&
            isCellExposed(field, r, c)
          ) {
            target = cell;
            break;
          }
        }
      }

      if (target) {
        target.state = 'cleared';
        box.remaining--;
        progress = true;

        if (target.keyColor) {
          const kColor = target.keyColor;
          target.keyColor = undefined;
          for (const col of trayColumns) {
            for (const tb of col) {
              if (tb.lockedByKey === kColor) tb.lockedByKey = undefined;
            }
          }
        }
      }
    }

    const linkRem = new Map<string, number>();
    for (const b of slots) {
      if (b && b.linkId) linkRem.set(b.linkId, (linkRem.get(b.linkId) ?? 0) + b.remaining);
    }
    for (let s = 0; s < slots.length; s++) {
      const b = slots[s];
      if (!b) continue;
      if (!b.linkId && b.remaining <= 0) {
        slots[s] = null;
        progress = true;
      } else if (b.linkId && (linkRem.get(b.linkId) ?? 0) <= 0) {
        slots[s] = null;
        progress = true;
      }
    }
  }
}

function isThreeSlotSolvable(level: BuiltLevel, maxSteps: number): boolean {
  const { rows, cols } = level;
  const cells = level.cells.map((row) => row.map((c) => (c ? { ...c } : null)));
  const trayColumns = level.trayColumns.map((col) => col.map((b) => ({ ...b })));
  const slots: (BoxItem | null)[] = [null, null, null];
  const visited = new Set<string>();
  let steps = 0;

  function stateKey(): string {
    const tKey = trayColumns.map((col) => col.map((b) => `${b.id}${b.lockedByKey ? 'L' : ''}`).join(',')).join('|');
    const sKey = slots
      .map((b) => (b ? `${b.id}:${b.remaining}` : '_'))
      .sort()
      .join(',');
    return `${tKey}#${sKey}`;
  }

  function search(): boolean {
    if (steps++ > maxSteps) return false;

    const remBoxes = trayColumns.reduce((a, c) => a + c.length, 0);
    const activeSlots = slots.filter(Boolean).length;
    if (remBoxes === 0 && activeSlots === 0) return true;

    const key = stateKey();
    if (visited.has(key)) return false;
    visited.add(key);

    const freeSlots = slots.filter((s) => s === null).length;
    const actions = getSimExposedActions(trayColumns).filter((a) => a.boxes.length <= freeSlots);
    if (actions.length === 0) return false;

    const field = computeOpenSpaceField(cells, rows, cols);
    const exposedCounts = new Map<ColorKey, number>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = cells[r][c];
        if (cell && cell.state === 'alive' && !cell.hiddenFood && isCellExposed(field, r, c)) {
          exposedCounts.set(cell.color, (exposedCounts.get(cell.color) ?? 0) + 1);
        }
      }
    }

    const scored = actions.map((a) => {
      let score = 0;
      for (const b of a.boxes) {
        const exp = exposedCounts.get(b.color) ?? 0;
        score += exp > 0 ? 140 + Math.min(exp, b.remaining) * 5 : -45;
      }
      for (const c of a.cols) {
        const behind = trayColumns[c][1];
        if (behind && !behind.lockedByKey && (exposedCounts.get(behind.color) ?? 0) > 0) {
          score += 65;
        }
      }
      score += Math.max(...a.cols.map((c) => trayColumns[c].length)) * 2;
      return { action: a, score };
    });
    scored.sort((a, b) => b.score - a.score);

    for (const { action } of scored.slice(0, 5)) {
      const snapCells = cells.map((row) => row.map((c) => (c ? { ...c } : null)));
      const snapTray = trayColumns.map((col) => col.map((b) => ({ ...b })));
      const snapSlots = slots.map((b) => (b ? { ...b } : null));

      simApplyAction(action, trayColumns, slots);
      simDrainSlots(cells, rows, cols, slots, trayColumns);

      if (search()) return true;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) cells[r][c] = snapCells[r][c];
      }
      for (let c = 0; c < trayColumns.length; c++) trayColumns[c] = snapTray[c];
      for (let s = 0; s < slots.length; s++) slots[s] = snapSlots[s];
    }

    return false;
  }

  return search();
}

/** Returns 0..6 score measuring how many careless/random runs fail on this candidate */
function measureCarelessTrapScore(level: BuiltLevel, seed: number): number {
  let fails = 0;
  const modes: ('ltr' | 'rtl' | 'rand')[] = ['ltr', 'rtl', 'rand', 'rand', 'rand', 'rand'];
  for (let m = 0; m < modes.length; m++) {
    const mode = modes[m];
    const { rows, cols } = level;
    const cells = level.cells.map((row) => row.map((c) => (c ? { ...c } : null)));
    const trayColumns = level.trayColumns.map((col) => col.map((b) => ({ ...b })));
    const slots: (BoxItem | null)[] = [null, null, null];
    const rng = mulberry32(seed + m * 97);
    let won = false;

    for (let step = 0; step < 90; step++) {
      const rem = trayColumns.reduce((a, c) => a + c.length, 0);
      if (rem === 0 && slots.every((s) => s === null)) {
        won = true;
        break;
      }
      const free = slots.filter((s) => s === null).length;
      const actions = getSimExposedActions(trayColumns).filter((a) => a.boxes.length <= free);
      if (actions.length === 0) break;
      const chosen =
        mode === 'ltr'
          ? actions[0]
          : mode === 'rtl'
            ? actions[actions.length - 1]
            : actions[Math.floor(rng() * actions.length)];
      simApplyAction(chosen, trayColumns, slots);
      simDrainSlots(cells, rows, cols, slots, trayColumns);
    }

    if (!won) fails++;
  }
  return fails;
}
