/**
 * Automated verifier & solver for all 50 Colony Flow! levels.
 * Proves:
 *  1) Exact color-count parity between pixel grid and tray boxes.
 *  2) Every single level (1..50) is solvable with 5 waiting slots and ZERO boosters
 *     under full rules (BFS perimeter reachability, horizontal/vertical linked pipes,
 *     mystery board tiles, mystery tray boxes, and colored keys/padlocks).
 */

import { LEVEL_BLUEPRINTS } from '../src/levels/art.ts';
import { buildLevel } from '../src/levels/generator.ts';
import { computeOpenSpaceField, isCellExposed } from '../src/engine/pathfinding.ts';

function getExposedBoxes(trayColumns) {
  const seenLinks = new Set();
  const actions = [];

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

    // Find all boxes with this linkId
    const members = [];
    for (let cc = 0; cc < trayColumns.length; cc++) {
      for (let rr = 0; rr < trayColumns[cc].length; rr++) {
        if (trayColumns[cc][rr].linkId === top.linkId) {
          members.push({ box: trayColumns[cc][rr], c: cc, r: rr });
        }
      }
    }

    if (members.some((m) => m.box.lockedByKey)) continue;

    if (top.linkDir === 'vertical') {
      // Must be contiguous starting at row 0 of the same column
      const sameCol = members.every((m) => m.c === c);
      members.sort((a, b) => a.r - b.r);
      const contiguousFromTop = members.every((m, idx) => m.r === idx);
      if (sameCol && contiguousFromTop) {
        actions.push({
          boxes: members.map((m) => m.box),
          cols: [c],
          positions: members.map((m) => ({ c: m.c, r: m.r })),
        });
      }
    } else {
      // Horizontal: every member must be at row 0 of its column
      const allFront = members.every((m) => m.r === 0);
      if (allFront) {
        members.sort((a, b) => a.c - b.c);
        actions.push({
          boxes: members.map((m) => m.box),
          cols: members.map((m) => m.c),
          positions: members.map((m) => ({ c: m.c, r: m.r })),
        });
      }
    }
  }

  return actions;
}

function drainSlots(cells, rows, cols, slots, trayColumns) {
  let progress = true;
  let totalCleared = 0;

  while (progress) {
    progress = false;
    const field = computeOpenSpaceField(cells, rows, cols);

    // Reveal any hiddenFood tiles adjacent to open space
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = cells[r][c];
        if (cell && cell.state === 'alive' && cell.hiddenFood && isCellExposed(field, r, c)) {
          cell.hiddenFood = false;
          progress = true;
        }
      }
    }

    // Try feeding active boxes in slots
    for (let s = 0; s < slots.length; s++) {
      const box = slots[s];
      if (!box || box.remaining <= 0) continue;

      let target = null;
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
        totalCleared++;
        progress = true;

        // Unlock matching padlocked tray box if key present
        if (target.keyColor) {
          const kColor = target.keyColor;
          target.keyColor = undefined;
          for (const col of trayColumns) {
            for (const tb of col) {
              if (tb.lockedByKey === kColor) {
                tb.lockedByKey = undefined;
              }
            }
          }
        }
      }
    }

    // Clear completed boxes (for linked groups, only when ALL partners hit 0)
    const linkRemaining = new Map();
    for (const b of slots) {
      if (b && b.linkId) {
        linkRemaining.set(b.linkId, (linkRemaining.get(b.linkId) ?? 0) + b.remaining);
      }
    }
    for (let s = 0; s < slots.length; s++) {
      const b = slots[s];
      if (!b) continue;
      if (!b.linkId && b.remaining <= 0) {
        slots[s] = null;
        progress = true;
      } else if (b.linkId && (linkRemaining.get(b.linkId) ?? 0) <= 0) {
        slots[s] = null;
        progress = true;
      }
    }
  }

  return totalCleared;
}

function solveLevel(level) {
  const { rows, cols } = level;
  const cells = level.cells.map((row) => row.map((c) => (c ? { ...c } : null)));
  const trayColumns = level.trayColumns.map((col) => col.map((b) => ({ ...b })));
  const slots = [null, null, null, null, null];

  // Try greedy lookahead with bounded backtracking
  function search(depth, budget) {
    if (budget.steps++ > 8000) return false;

    const remainingBoxes = trayColumns.reduce((acc, col) => acc + col.length, 0);
    const activeSlots = slots.filter(Boolean).length;
    if (remainingBoxes === 0 && activeSlots === 0) {
      return true;
    }

    const freeSlots = slots.filter((s) => s === null).length;
    const actions = getExposedBoxes(trayColumns).filter((a) => a.boxes.length <= freeSlots);
    if (actions.length === 0) return false;

    const field = computeOpenSpaceField(cells, rows, cols);
    const exposedCounts = new Map();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = cells[r][c];
        if (cell && cell.state === 'alive' && !cell.hiddenFood && isCellExposed(field, r, c)) {
          exposedCounts.set(cell.color, (exposedCounts.get(cell.color) ?? 0) + 1);
        }
      }
    }

    // Score actions: prefer actions whose boxes match currently exposed colors
    const scored = actions.map((a) => {
      let score = 0;
      for (const b of a.boxes) {
        const exp = exposedCounts.get(b.color) ?? 0;
        score += exp > 0 ? 100 + Math.min(exp, b.remaining) * 5 : -40;
      }
      // Slight bonus for freeing deeper columns
      score += Math.max(...a.cols.map((c) => trayColumns[c].length)) * 2;
      return { action: a, score };
    });
    scored.sort((a, b) => b.score - a.score);

    for (const { action } of scored.slice(0, 4)) {
      // Snapshot state
      const snapCells = cells.map((row) => row.map((c) => (c ? { ...c } : null)));
      const snapTray = trayColumns.map((col) => col.map((b) => ({ ...b })));
      const snapSlots = slots.map((b) => (b ? { ...b } : null));

      // Remove pulled boxes from trayColumns (highest row index first per col)
      const byCol = new Map();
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

      // Place into empty slots
      let bIdx = 0;
      for (let s = 0; s < slots.length && bIdx < action.boxes.length; s++) {
        if (slots[s] === null) {
          slots[s] = action.boxes[bIdx++];
        }
      }

      drainSlots(cells, rows, cols, slots, trayColumns);

      if (search(depth + 1, budget)) {
        return true;
      }

      // Restore snapshot
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          cells[r][c] = snapCells[r][c];
        }
      }
      for (let c = 0; c < trayColumns.length; c++) {
        trayColumns[c] = snapTray[c];
      }
      for (let s = 0; s < slots.length; s++) {
        slots[s] = snapSlots[s];
      }
    }

    return false;
  }

  return search(0, { steps: 0 });
}

let allPass = true;
for (const bp of LEVEL_BLUEPRINTS) {
  const built = buildLevel(bp);

  // 1. Verify color parity
  const trayCounts = {};
  let trayTotal = 0;
  for (const col of built.trayColumns) {
    for (const b of col) {
      trayCounts[b.color] = (trayCounts[b.color] ?? 0) + b.total;
      trayTotal += b.total;
    }
  }

  let parityOk = trayTotal === built.totalPixels;
  for (const [color, count] of Object.entries(built.colorCounts)) {
    if (trayCounts[color] !== count) parityOk = false;
  }

  // 2. Verify solvability with 5 slots and zero boosters
  const solvable = solveLevel(built);
  const status = parityOk && solvable ? 'PASS' : 'FAIL';
  if (status === 'FAIL') allPass = false;

  console.log(
    `Lv.${String(bp.level).padStart(2, ' ')} [${bp.tier.padEnd(6, ' ')}] ${bp.title.padEnd(18, ' ')} | pixels=${String(built.totalPixels).padStart(3, ' ')} | boxes=${String(built.trayColumns.reduce((a, c) => a + c.length, 0)).padStart(2, ' ')} | parity=${parityOk} | solvable=${solvable} -> ${status}`
  );
}

if (!allPass) {
  console.error('\nSome levels failed verification!');
  process.exit(1);
}
console.log(`\nALL ${LEVEL_BLUEPRINTS.length} LEVELS VERIFIED 100% PARITY-CLEAN & SOLVABLE WITHOUT BOOSTERS!`);
