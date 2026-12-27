import type { ColorKey } from '../types.ts';

/**
 * Crisp integer pixel-art canvas helper for authoring clean, symmetrical,
 * multi-layered 16x16 to 18x18 pixel art boards with guaranteed uniform width.
 */
export class PixelPainter {
  public readonly size: number;
  private grid: string[][];
  private fgMask: boolean[][];

  constructor(size: number, bg: ColorKey | '.' = '.') {
    this.size = size;
    this.grid = Array.from({ length: size }, () => Array.from({ length: size }, () => bg));
    this.fgMask = Array.from({ length: size }, () => Array.from({ length: size }, () => false));
  }

  public set(r: number, c: number, color: ColorKey | '.', markFg = true): this {
    const rr = Math.round(r);
    const cc = Math.round(c);
    if (rr < 0 || rr >= this.size || cc < 0 || cc >= this.size) return this;
    this.grid[rr][cc] = color;
    if (markFg && color !== '.') this.fgMask[rr][cc] = true;
    return this;
  }

  /** Sets both (r, c) and its horizontal mirror (r, size - 1 - c) */
  public sym(r: number, c: number, color: ColorKey | '.', markFg = true): this {
    this.set(r, c, color, markFg);
    this.set(r, this.size - 1 - Math.round(c), color, markFg);
    return this;
  }

  public rect(r0: number, c0: number, r1: number, c1: number, color: ColorKey | '.', markFg = true): this {
    for (let r = Math.round(r0); r <= Math.round(r1); r++) {
      for (let c = Math.round(c0); c <= Math.round(c1); c++) {
        this.set(r, c, color, markFg);
      }
    }
    return this;
  }

  public symRect(r0: number, c0: number, r1: number, c1: number, color: ColorKey | '.', markFg = true): this {
    for (let r = Math.round(r0); r <= Math.round(r1); r++) {
      for (let c = Math.round(c0); c <= Math.round(c1); c++) {
        this.sym(r, c, color, markFg);
      }
    }
    return this;
  }

  public ellipse(cr: number, cc: number, rx: number, ry: number, color: ColorKey | '.', markFg = true): this {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const dx = (c - cc) / rx;
        const dy = (r - cr) / ry;
        if (dx * dx + dy * dy <= 1.0) {
          this.set(r, c, color, markFg);
        }
      }
    }
    return this;
  }

  public ring(cr: number, cc: number, rxOut: number, ryOut: number, rxIn: number, ryIn: number, color: ColorKey | '.', markFg = true): this {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const outD = ((c - cc) / rxOut) ** 2 + ((r - cr) / ryOut) ** 2;
        const inD = ((c - cc) / rxIn) ** 2 + ((r - cr) / ryIn) ** 2;
        if (outD <= 1.0 && inD >= 1.0) {
          this.set(r, c, color, markFg);
        }
      }
    }
    return this;
  }

  public diamond(cr: number, cc: number, radius: number, color: ColorKey | '.', markFg = true): this {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (Math.abs(r - cr) + Math.abs(c - cc) <= radius) {
          this.set(r, c, color, markFg);
        }
      }
    }
    return this;
  }

  public tri(topR: number, botR: number, centerC: number, halfWidthBottom: number, color: ColorKey | '.', markFg = true): this {
    const span = Math.max(1, botR - topR);
    for (let r = Math.round(topR); r <= Math.round(botR); r++) {
      const t = (r - topR) / span;
      const hw = Math.round(t * halfWidthBottom);
      for (let c = Math.round(centerC) - hw; c <= Math.round(centerC) + hw; c++) {
        this.set(r, c, color, markFg);
      }
    }
    return this;
  }

  public invTri(topR: number, botR: number, centerC: number, halfWidthTop: number, color: ColorKey | '.', markFg = true): this {
    const span = Math.max(1, botR - topR);
    for (let r = Math.round(topR); r <= Math.round(botR); r++) {
      const t = 1 - (r - topR) / span;
      const hw = Math.round(t * halfWidthTop);
      for (let c = Math.round(centerC) - hw; c <= Math.round(centerC) + hw; c++) {
        this.set(r, c, color, markFg);
      }
    }
    return this;
  }

  public line(r0: number, c0: number, r1: number, c1: number, color: ColorKey | '.', markFg = true): this {
    const steps = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0), 1) * 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      this.set(r0 + (r1 - r0) * t, c0 + (c1 - c0) * t, color, markFg);
    }
    return this;
  }

  public border(color: ColorKey, thickness = 1): this {
    for (let t = 0; t < thickness; t++) {
      for (let i = t; i < this.size - t; i++) {
        this.set(t, i, color, false);
        this.set(this.size - 1 - t, i, color, false);
        this.set(i, t, color, false);
        this.set(i, this.size - 1 - t, color, false);
      }
    }
    return this;
  }

  /** Horizontal background band (does NOT mark foreground mask) */
  public bgBand(r0: number, r1: number, color: ColorKey): this {
    return this.rect(r0, 0, r1, this.size - 1, color, false);
  }

  /** Wraps every foreground pixel with a 1-pixel orthogonal outline (creates real Colony Flow protective shells!) */
  public outline(color: ColorKey): this {
    const toOutline: [number, number][] = [];
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.fgMask[r][c]) continue;
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size && this.fgMask[nr][nc]) {
            toOutline.push([r, c]);
            break;
          }
        }
      }
    }
    for (const [r, c] of toOutline) {
      this.grid[r][c] = color;
    }
    return this;
  }

  public rows(): string[] {
    return this.grid.map((row) => row.join(''));
  }
}

export function paint(size: number, bg: ColorKey | '.', fn: (p: PixelPainter) => void): string[] {
  const p = new PixelPainter(size, bg);
  fn(p);
  return p.rows();
}
