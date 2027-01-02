import type { ColorKey } from '../types.ts';

/**
 * Crisp vector-to-pixel canvas helper for authoring high-precision 20x20 to 26x26
 * pixel artworks. Accepts coordinates in a clean `virtualSize` space and rasterizes
 * every geometric primitive (circles, ellipses, rings, stars, triangles, diagonals,
 * diamonds, and sharp 1px outlines) natively at the full `targetSize` resolution.
 */
export class PixelPainter {
  public readonly size: number;
  private readonly vSize: number;
  private readonly scale: number;
  private grid: string[][];
  private fgMask: boolean[][];

  constructor(virtualSize: number, bg: ColorKey | '.' = '.', targetSize?: number) {
    this.vSize = virtualSize;
    this.size = targetSize ?? virtualSize;
    this.scale = this.size / this.vSize;
    this.grid = Array.from({ length: this.size }, () => Array.from({ length: this.size }, () => bg));
    this.fgMask = Array.from({ length: this.size }, () => Array.from({ length: this.size }, () => false));
  }

  private mapCoord(v: number): number {
    return (v + 0.5) * this.scale - 0.5;
  }

  private setRaw(r: number, c: number, color: ColorKey | '.', markFg = true): void {
    const rr = Math.round(r);
    const cc = Math.round(c);
    if (rr < 0 || rr >= this.size || cc < 0 || cc >= this.size) return;
    this.grid[rr][cc] = color;
    if (markFg && color !== '.') this.fgMask[rr][cc] = true;
  }

  public set(r: number, c: number, color: ColorKey | '.', markFg = true): this {
    if (this.scale <= 1.05) {
      this.setRaw(r, c, color, markFg);
      return this;
    }
    const r0 = Math.floor(r * this.scale);
    const r1 = Math.max(r0, Math.ceil((r + 1) * this.scale) - 1);
    const c0 = Math.floor(c * this.scale);
    const c1 = Math.max(c0, Math.ceil((c + 1) * this.scale) - 1);
    for (let rr = r0; rr <= r1; rr++) {
      for (let cc = c0; cc <= c1; cc++) {
        this.setRaw(rr, cc, color, markFg);
      }
    }
    return this;
  }

  /** Sets a single native high-res pixel directly in targetSize coordinates */
  public dot(r: number, c: number, color: ColorKey | '.', markFg = true): this {
    this.setRaw(r, c, color, markFg);
    return this;
  }

  /** Sets both (r, c) and its horizontal mirror */
  public sym(r: number, c: number, color: ColorKey | '.', markFg = true): this {
    this.set(r, c, color, markFg);
    this.set(r, this.vSize - 1 - c, color, markFg);
    return this;
  }

  public rect(r0: number, c0: number, r1: number, c1: number, color: ColorKey | '.', markFg = true): this {
    const sr0 = Math.round(r0 * this.scale);
    const sr1 = Math.round((r1 + 1) * this.scale) - 1;
    const sc0 = Math.round(c0 * this.scale);
    const sc1 = Math.round((c1 + 1) * this.scale) - 1;
    for (let r = sr0; r <= sr1; r++) {
      for (let c = sc0; c <= sc1; c++) {
        this.setRaw(r, c, color, markFg);
      }
    }
    return this;
  }

  public symRect(r0: number, c0: number, r1: number, c1: number, color: ColorKey | '.', markFg = true): this {
    this.rect(r0, c0, r1, c1, color, markFg);
    this.rect(r0, this.vSize - 1 - c1, r1, this.vSize - 1 - c0, color, markFg);
    return this;
  }

  public ellipse(cr: number, cc: number, rx: number, ry: number, color: ColorKey | '.', markFg = true): this {
    const scr = this.mapCoord(cr);
    const scc = this.mapCoord(cc);
    const srx = rx * this.scale;
    const sry = ry * this.scale;
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const dx = (c - scc) / srx;
        const dy = (r - scr) / sry;
        if (dx * dx + dy * dy <= 1.0) {
          this.setRaw(r, c, color, markFg);
        }
      }
    }
    return this;
  }

  public ring(
    cr: number,
    cc: number,
    rxOut: number,
    ryOut: number,
    rxIn: number,
    ryIn: number,
    color: ColorKey | '.',
    markFg = true
  ): this {
    const scr = this.mapCoord(cr);
    const scc = this.mapCoord(cc);
    const sxo = rxOut * this.scale;
    const syo = ryOut * this.scale;
    const sxi = rxIn * this.scale;
    const syi = ryIn * this.scale;
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const outD = ((c - scc) / sxo) ** 2 + ((r - scr) / syo) ** 2;
        const inD = ((c - scc) / sxi) ** 2 + ((r - scr) / syi) ** 2;
        if (outD <= 1.0 && inD >= 1.0) {
          this.setRaw(r, c, color, markFg);
        }
      }
    }
    return this;
  }

  public diamond(cr: number, cc: number, radius: number, color: ColorKey | '.', markFg = true): this {
    const scr = this.mapCoord(cr);
    const scc = this.mapCoord(cc);
    const srad = radius * this.scale;
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (Math.abs(r - scr) + Math.abs(c - scc) <= srad) {
          this.setRaw(r, c, color, markFg);
        }
      }
    }
    return this;
  }

  /** Draws a crisp 5-pointed star polygon natively at target resolution */
  public star(
    cr: number,
    cc: number,
    outerR: number,
    innerR: number,
    color: ColorKey | '.',
    points = 5,
    markFg = true
  ): this {
    const scr = this.mapCoord(cr);
    const scc = this.mapCoord(cc);
    const sOut = outerR * this.scale;
    const sIn = innerR * this.scale;
    const verts: [number, number][] = [];
    for (let i = 0; i < points * 2; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / points;
      const rad = i % 2 === 0 ? sOut : sIn;
      verts.push([scc + Math.cos(ang) * rad, scr + Math.sin(ang) * rad]);
    }
    return this.polygonRaw(verts, color, markFg);
  }

  /** Draws a crisp smooth heart natively at target resolution */
  public heart(cr: number, cc: number, scaleR: number, color: ColorKey | '.', markFg = true): this {
    const scr = this.mapCoord(cr);
    const scc = this.mapCoord(cc);
    const s = scaleR * this.scale;
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const x = (c - scc) / s;
        const y = -(r - scr) / s;
        const eq = Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y;
        if (eq <= 0) {
          this.setRaw(r, c, color, markFg);
        }
      }
    }
    return this;
  }

  private polygonRaw(verts: [number, number][], color: ColorKey | '.', markFg: boolean): this {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        let inside = false;
        for (let i = 0, j = verts.length - 1; i < verts.length; j = i++) {
          const [xi, yi] = verts[i];
          const [xj, yj] = verts[j];
          const intersect = yi > r !== yj > r && c < ((xj - xi) * (r - yi)) / (yj - yi + 1e-9) + xi;
          if (intersect) inside = !inside;
        }
        if (inside) this.setRaw(r, c, color, markFg);
      }
    }
    return this;
  }

  public tri(
    topR: number,
    botR: number,
    centerC: number,
    halfWidthBottom: number,
    color: ColorKey | '.',
    markFg = true
  ): this {
    const sTop = Math.round(this.mapCoord(topR));
    const sBot = Math.round(this.mapCoord(botR));
    const sCenter = this.mapCoord(centerC);
    const sHalf = halfWidthBottom * this.scale;
    const span = Math.max(1, sBot - sTop);
    for (let r = sTop; r <= sBot; r++) {
      const t = (r - sTop) / span;
      const hw = Math.round(t * sHalf);
      for (let c = Math.round(sCenter) - hw; c <= Math.round(sCenter) + hw; c++) {
        this.setRaw(r, c, color, markFg);
      }
    }
    return this;
  }

  public invTri(
    topR: number,
    botR: number,
    centerC: number,
    halfWidthTop: number,
    color: ColorKey | '.',
    markFg = true
  ): this {
    const sTop = Math.round(this.mapCoord(topR));
    const sBot = Math.round(this.mapCoord(botR));
    const sCenter = this.mapCoord(centerC);
    const sHalf = halfWidthTop * this.scale;
    const span = Math.max(1, sBot - sTop);
    for (let r = sTop; r <= sBot; r++) {
      const t = 1 - (r - sTop) / span;
      const hw = Math.round(t * sHalf);
      for (let c = Math.round(sCenter) - hw; c <= Math.round(sCenter) + hw; c++) {
        this.setRaw(r, c, color, markFg);
      }
    }
    return this;
  }

  public line(r0: number, c0: number, r1: number, c1: number, color: ColorKey | '.', markFg = true): this {
    const sr0 = this.mapCoord(r0);
    const sc0 = this.mapCoord(c0);
    const sr1 = this.mapCoord(r1);
    const sc1 = this.mapCoord(c1);
    const steps = Math.max(Math.abs(sr1 - sr0), Math.abs(sc1 - sc0), 1) * 2;
    const brush = this.scale >= 1.35 ? 1 : 0;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const rr = Math.round(sr0 + (sr1 - sr0) * t);
      const cc = Math.round(sc0 + (sc1 - sc0) * t);
      this.setRaw(rr, cc, color, markFg);
      if (brush > 0) {
        this.setRaw(rr + 1, cc, color, markFg);
        this.setRaw(rr, cc + 1, color, markFg);
      }
    }
    return this;
  }

  public border(color: ColorKey, thickness = 1): this {
    const sThick = Math.max(1, Math.round(thickness * this.scale));
    for (let t = 0; t < sThick; t++) {
      for (let i = t; i < this.size - t; i++) {
        this.setRaw(t, i, color, false);
        this.setRaw(this.size - 1 - t, i, color, false);
        this.setRaw(i, t, color, false);
        this.setRaw(i, this.size - 1 - t, color, false);
      }
    }
    return this;
  }

  /** Horizontal background band (does NOT mark foreground mask) */
  public bgBand(r0: number, r1: number, color: ColorKey): this {
    const sr0 = Math.round(r0 * this.scale);
    const sr1 = Math.min(this.size - 1, Math.round((r1 + 1) * this.scale) - 1);
    for (let r = sr0; r <= sr1; r++) {
      for (let c = 0; c < this.size; c++) {
        this.setRaw(r, c, color, false);
      }
    }
    return this;
  }

  /** Wraps every foreground pixel with a crisp 1-pixel native orthogonal outline */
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

export function paint(
  virtualSize: number,
  bg: ColorKey | '.',
  fn: (p: PixelPainter) => void,
  targetSize?: number
): string[] {
  const p = new PixelPainter(virtualSize, bg, targetSize);
  fn(p);
  return p.rows();
}
