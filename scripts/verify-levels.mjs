/**
 * Automated 3-slot verifier & difficulty analyzer for all 150 Colony Flow! levels.
 * Proves:
 *  1) Exact color-count parity between pixel grid and tray boxes.
 *  2) Every single level (1..150) is solvable with ONLY 3 waiting slots and ZERO boosters
 *     under full rules (BFS perimeter reachability, horizontal/vertical linked pipes,
 *     mystery board tiles, mystery tray boxes, and colored keys/padlocks).
 *  3) Measures genuine difficulty by simulating careless tappers (LTR, RTL, and 10 seeded
 *     random tappers per level) to verify high failure rates across ALL 5 chapters!
 */

import { LEVEL_BLUEPRINTS, LEVEL_CHAPTERS } from '../src/levels/index.ts';
import { buildLevel } from '../src/levels/generator.ts';
import { computeOpenSpaceField, isCellExposed } from '../src/engine/pathfinding.ts';

const SLOT_COUNT = 3;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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

function applyAction(action, trayColumns, slots) {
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
  let bIdx = 0;
  for (let s = 0; s < slots.length && bIdx < action.boxes.length; s++) {
    if (slots[s] === null) {
      slots[s] = action.boxes[bIdx++];
    }
  }
}

/** Tests careless tapper (left-to-right, right-to-left, or random) under 3-slot rules */
function runTapper(level, mode, seed = 1) {
  const { rows, cols } = level;
  const cells = level.cells.map((row) => row.map((c) => (c ? { ...c } : null)));
  const trayColumns = level.trayColumns.map((col) => col.map((b) => ({ ...b })));
  const slots = Array(SLOT_COUNT).fill(null);
  const rng = mulberry32(seed);

  for (let step = 0; step < 120; step++) {
    const rem = trayColumns.reduce((a, c) => a + c.length, 0);
    if (rem === 0 && slots.every((s) => s === null)) return true;
    const free = slots.filter((s) => s === null).length;
    const actions = getExposedBoxes(trayColumns).filter((a) => a.boxes.length <= free);
    if (actions.length === 0) return false;
    let chosen;
    if (mode === 'ltr') chosen = actions[0];
    else if (mode === 'rtl') chosen = actions[actions.length - 1];
    else chosen = actions[Math.floor(rng() * actions.length)];
    applyAction(chosen, trayColumns, slots);
    drainSlots(cells, rows, cols, slots, trayColumns);
  }
  return false;
}

function solveLevel(level) {
  const { rows, cols } = level;
  const cells = level.cells.map((row) => row.map((c) => (c ? { ...c } : null)));
  const trayColumns = level.trayColumns.map((col) => col.map((b) => ({ ...b })));
  const slots = Array(SLOT_COUNT).fill(null);
  const visited = new Set();

  function stateKey() {
    const tKey = trayColumns.map((col) => col.map((b) => `${b.id}${b.lockedByKey ? 'L' : ''}`).join(',')).join('|');
    const sKey = slots
      .map((b) => (b ? `${b.id}:${b.remaining}` : '_'))
      .sort()
      .join(',');
    return `${tKey}#${sKey}`;
  }

  function search(depth, budget) {
    if (budget.steps++ > 25000) return false;

    const remainingBoxes = trayColumns.reduce((acc, col) => acc + col.length, 0);
    const activeSlots = slots.filter(Boolean).length;
    if (remainingBoxes === 0 && activeSlots === 0) {
      return true;
    }

    const key = stateKey();
    if (visited.has(key)) return false;
    visited.add(key);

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

    const scored = actions.map((a) => {
      let score = 0;
      for (const b of a.boxes) {
        const exp = exposedCounts.get(b.color) ?? 0;
        score += exp > 0 ? 140 + Math.min(exp, b.remaining) * 5 : -45;
      }
      // Bonus if pulling this box uncovers a Row-1 box whose color IS currently exposed!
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

    for (const { action } of scored.slice(0, 6)) {
      const snapCells = cells.map((row) => row.map((c) => (c ? { ...c } : null)));
      const snapTray = trayColumns.map((col) => col.map((b) => ({ ...b })));
      const snapSlots = slots.map((b) => (b ? { ...b } : null));

      applyAction(action, trayColumns, slots);
      drainSlots(cells, rows, cols, slots, trayColumns);

      if (search(depth + 1, budget)) {
        return true;
      }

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
const failures = [];
const chapterStats = new Map();
for (const ch of LEVEL_CHAPTERS) {
  chapterStats.set(ch.id, {
    label: `${ch.label} ${ch.subtitle}`,
    total: 0,
    passed: 0,
    carelessFail: 0,
    randFails: 0,
    randRuns: 0,
    avgBoxes: 0,
    avgPixels: 0,
    avgDim: 0,
  });
}

for (const bp of LEVEL_BLUEPRINTS) {
  const built = buildLevel(bp);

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

  const solvable = solveLevel(built);
  const carelessLTR = runTapper(built, 'ltr');
  const carelessRTL = runTapper(built, 'rtl');
  const carelessFailed = !carelessLTR || !carelessRTL;

  let randFailedCount = 0;
  const RAND_TRIALS = 10;
  for (let t = 0; t < RAND_TRIALS; t++) {
    if (!runTapper(built, 'rand', bp.level * 101 + t * 37)) {
      randFailedCount++;
    }
  }

  const status = parityOk && solvable ? 'PASS' : 'FAIL';
  if (status === 'FAIL') {
    allPass = false;
    failures.push(`Lv.${bp.level} (${bp.title}): parity=${parityOk}, solvable=${solvable}`);
  }

  const ch = LEVEL_CHAPTERS.find((c) => bp.level >= c.start && bp.level <= c.end);
  if (ch) {
    const st = chapterStats.get(ch.id);
    st.total++;
    if (status === 'PASS') st.passed++;
    if (carelessFailed) st.carelessFail++;
    st.randFails += randFailedCount;
    st.randRuns += RAND_TRIALS;
    st.avgBoxes += built.trayColumns.reduce((a, col) => a + col.length, 0);
    st.avgPixels += built.totalPixels;
    st.avgDim += built.rows;
  }

  if (status === 'FAIL' || bp.level % 10 === 0 || bp.level <= 5 || bp.level === 51) {
    console.log(
      `Lv.${String(bp.level).padStart(3, ' ')} [${bp.tier.padEnd(6, ' ')}] ${bp.title.padEnd(18, ' ')} | ${built.rows}x${built.cols} | px=${String(built.totalPixels).padStart(3, ' ')} | bx=${String(built.trayColumns.reduce((a, c) => a + c.length, 0)).padStart(2, ' ')} | randFail=${String(randFailedCount).padStart(2, ' ')}/10 | ${status}`
    );
  }
}

console.log('\n--- 3-SLOT CHAPTER SUMMARY ---');
for (const st of chapterStats.values()) {
  const avgPx = Math.round(st.avgPixels / st.total);
  const avgBx = (st.avgBoxes / st.total).toFixed(1);
  const avgD = Math.round(st.avgDim / st.total);
  const carelessPct = Math.round((st.carelessFail / st.total) * 100);
  const randPct = Math.round((st.randFails / st.randRuns) * 100);
  console.log(
    `${st.label.padEnd(28, ' ')} | ${st.passed}/${st.total} PASS | ${avgD}x${avgD} | px=${avgPx} | bx=${avgBx} | carelessFail=${carelessPct}% | randomFail=${randPct}%`
  );
}

if (!allPass) {
  console.error(`\nFAILED LEVELS (${failures.length}):\n` + failures.join('\n'));
  process.exit(1);
}
console.log(`\nALL ${LEVEL_BLUEPRINTS.length} LEVELS VERIFIED 100% PARITY-CLEAN & SOLVABLE WITH 3 SLOTS AND ZERO BOOSTERS!`);
