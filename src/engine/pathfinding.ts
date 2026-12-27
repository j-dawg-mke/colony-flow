import type { GridCell } from '../types';

/**
 * Computes which empty/cleared cells on a padded (rows+2) x (cols+2) grid
 * are reachable from the perimeter wooden frame rim.
 *
 * Padding convention:
 *   padded row pr = r + 1 (0 is top wooden rim, rows+1 is bottom wooden rim)
 *   padded col pc = c + 1 (0 is left wooden rim, cols+1 is right wooden rim)
 */
export interface OpenSpaceField {
  pRows: number;
  pCols: number;
  /** dist[pr][pc] = shortest BFS step distance from bottom-center nest entry on rim, or -1 if blocked/unreached */
  dist: Int16Array;
  /** parent[pr][pc] = parent padded index along shortest path toward nest entry, or -1 */
  parent: Int32Array;
  /** nestEntryPr, nestEntryPc: bottom-center point on perimeter wooden rim directly above the nest hole */
  entryPr: number;
  entryPc: number;
}

const DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const;

export function computeOpenSpaceField(
  cells: (GridCell | null)[][],
  rows: number,
  cols: number
): OpenSpaceField {
  const pRows = rows + 2;
  const pCols = cols + 2;
  const total = pRows * pCols;
  const dist = new Int16Array(total).fill(-1);
  const parent = new Int32Array(total).fill(-1);

  const entryPr = pRows - 1;
  const entryPc = Math.floor(pCols / 2);
  const startIdx = entryPr * pCols + entryPc;

  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  dist[startIdx] = 0;
  queue[tail++] = startIdx;

  while (head < tail) {
    const idx = queue[head++];
    const pr = (idx / pCols) | 0;
    const pc = idx - pr * pCols;
    const nextDist = dist[idx] + 1;

    for (let d = 0; d < 4; d++) {
      const nr = pr + DIRS[d][0];
      const nc = pc + DIRS[d][1];
      if (nr < 0 || nr >= pRows || nc < 0 || nc >= pCols) continue;
      const nIdx = nr * pCols + nc;
      if (dist[nIdx] !== -1) continue;

      // Perimeter rim is always walkable; interior is walkable if cell is null or cleared
      const isRim = nr === 0 || nr === pRows - 1 || nc === 0 || nc === pCols - 1;
      if (!isRim) {
        const cell = cells[nr - 1][nc - 1];
        if (cell !== null && cell.state !== 'cleared') {
          continue;
        }
      }

      dist[nIdx] = nextDist;
      parent[nIdx] = idx;
      queue[tail++] = nIdx;
    }
  }

  return { pRows, pCols, dist, parent, entryPr, entryPc };
}

/**
 * Returns true if the pixel at (r, c) is orthogonally adjacent to at least one
 * open-space cell reachable from the wooden perimeter rim.
 */
export function isCellExposed(field: OpenSpaceField, r: number, c: number): boolean {
  const pr = r + 1;
  const pc = c + 1;
  const { pCols, dist } = field;
  return (
    dist[(pr - 1) * pCols + pc] >= 0 ||
    dist[(pr + 1) * pCols + pc] >= 0 ||
    dist[pr * pCols + (pc - 1)] >= 0 ||
    dist[pr * pCols + (pc + 1)] >= 0
  );
}

/**
 * Returns the nearest walkable neighbor (pr, pc) adjacent to cell (r, c),
 * plus its distance from the nest entry.
 */
export function getBestApproachNeighbor(
  field: OpenSpaceField,
  r: number,
  c: number
): { pr: number; pc: number; dist: number } | null {
  const pr = r + 1;
  const pc = c + 1;
  const { pCols, dist } = field;
  let best: { pr: number; pc: number; dist: number } | null = null;

  for (let d = 0; d < 4; d++) {
    const nr = pr + DIRS[d][0];
    const nc = pc + DIRS[d][1];
    const dd = dist[nr * pCols + nc];
    if (dd >= 0 && (!best || dd < best.dist)) {
      best = { pr: nr, pc: nc, dist: dd };
    }
  }
  return best;
}

/**
 * Traces the padded grid path from the nest rim entry -> approach neighbor of (r, c).
 * Returns array of { pr, pc } in forward order (from nest entry to approach cell).
 */
export function tracePathFromRimToNeighbor(
  field: OpenSpaceField,
  approachPr: number,
  approachPc: number
): { pr: number; pc: number }[] {
  const { pCols, parent } = field;
  const rev: { pr: number; pc: number }[] = [];
  let cur = approachPr * pCols + approachPc;
  let guard = 0;
  while (cur !== -1 && guard < 1000) {
    const pr = (cur / pCols) | 0;
    const pc = cur - pr * pCols;
    rev.push({ pr, pc });
    cur = parent[cur];
    guard++;
  }
  rev.reverse();
  return rev;
}
