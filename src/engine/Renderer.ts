import { MYSTERY_PALETTE, PALETTE } from '../palette';
import type { AntEntity, BoxItem, ColorKey, GridCell } from '../types';
import type { GameEngine } from './GameEngine';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export class GameRenderer {
  private ctx: CanvasRenderingContext2D;
  private bgPatternCanvas: HTMLCanvasElement | null = null;
  private bgPattern: CanvasPattern | null = null;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    this.buildDiagonalSandPattern();
  }

  /**
   * Builds the signature Colony Flow! warm peach/apricot diagonal diamond
   * checkerboard sand tile pattern.
   */
  private buildDiagonalSandPattern(): void {
    const size = 64;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    if (!octx) return;

    octx.fillStyle = '#F3BE89';
    octx.fillRect(0, 0, size, size);

    octx.fillStyle = '#ECA973';
    octx.beginPath();
    octx.moveTo(size / 2, 0);
    octx.lineTo(size, size / 2);
    octx.lineTo(size / 2, size);
    octx.lineTo(0, size / 2);
    octx.closePath();
    octx.fill();

    this.bgPatternCanvas = off;
    this.bgPattern = this.ctx.createPattern(off, 'repeat');
  }

  public render(engine: GameEngine): void {
    const ctx = this.ctx;
    const L = engine.layout;
    if (!L) return;

    ctx.save();
    // 1. Warm peach diagonal diamond checkerboard sand background + sunlit top glow + bushes
    this.drawBackground(ctx, L.width, L.height, engine.elapsed);

    // 2. Beige wooden perimeter frame + warm cream board interior + subtle cell grid
    this.drawBoardFrame(ctx, engine);

    // 3. 3D bevelled pixel-art food cubes (with mystery '?' tiles & floating colored keys)
    this.drawPixelGrid(ctx, engine);

    // 4. Centered oval dark-brown Ant Nest Hole
    this.drawNestHole(ctx, L.nestX, L.nestY, L.nestRx, L.nestRy);

    // 5. 5 (or 6) White Rounded Waiting Slots
    this.drawWaitingSlots(ctx, engine);

    // 6. Bottom Tray Columns (frosted lower rows, glossy Row 1, connecting pipes, mystery, padlocks)
    this.drawTray(ctx, engine);

    // 7. Occupied Waiting Slot Boxes & their connecting pipes
    this.drawSlotBoxes(ctx, engine);

    // 8. Marching 3D color-matched Cartoon Ants (carrying pixel cubes in front of mandibles!)
    this.drawAnts(ctx, engine);

    // 9. Flying Keys, Claw Booster, Vacuum Vortex, and Particles
    this.drawFlyingKeys(ctx, engine);
    this.drawBoosterVfx(ctx, engine);
    this.drawParticles(ctx, engine);

    ctx.restore();
  }

  private drawBackground(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    elapsed: number
  ): void {
    if (!this.bgPattern && this.bgPatternCanvas) {
      this.bgPattern = ctx.createPattern(this.bgPatternCanvas, 'repeat');
    }
    if (this.bgPattern) {
      ctx.fillStyle = this.bgPattern;
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.fillStyle = '#F3BE89';
      ctx.fillRect(0, 0, w, h);
    }

    // Soft sunlit warmth gradient at the top
    const sunGrad = ctx.createRadialGradient(w * 0.5, 0, 20, w * 0.5, h * 0.25, w * 0.9);
    sunGrad.addColorStop(0, 'rgba(255, 240, 210, 0.34)');
    sunGrad.addColorStop(1, 'rgba(235, 160, 96, 0.08)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);

    // Cute rounded pastel-green bush tufts peeking in on lower edges (matching real screenshot!)
    const sway = Math.sin(elapsed * 1.4) * 1.5;
    this.drawBush(ctx, -6, h * 0.80 + sway, 30, '#B5D275', '#9AB95B');
    this.drawBush(ctx, 18, h * 0.83 - sway * 0.6, 20, '#C7DF8A', '#A8C66B');
    this.drawBush(ctx, w + 8, h * 0.78 - sway, 26, '#B5D275', '#9AB95B');
    this.drawBush(ctx, w - 16, h * 0.82 + sway * 0.7, 17, '#C7DF8A', '#A8C66B');
  }

  private drawBush(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    topCol: string,
    botCol: string
  ): void {
    ctx.save();
    ctx.fillStyle = 'rgba(130, 74, 28, 0.14)';
    ctx.beginPath();
    ctx.ellipse(x + 3, y + r * 0.72, r * 0.95, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();

    const g = ctx.createLinearGradient(x, y - r, x, y + r);
    g.addColorStop(0, topCol);
    g.addColorStop(1, botCol);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.arc(x + r * 0.62, y + r * 0.2, r * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawBoardFrame(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const L = engine.layout;
    const outerRadius = Math.max(18, Math.round(L.frameSize * 0.068));
    const innerRadius = Math.max(12, outerRadius - Math.round(L.rimThickness * 0.45));

    // Soft warm drop shadow under wooden frame
    ctx.save();
    ctx.fillStyle = 'rgba(138, 76, 30, 0.22)';
    roundRectPath(ctx, L.frameX, L.frameY + 6, L.frameSize, L.frameSize, outerRadius);
    ctx.fill();

    // Thick beige/cream wooden border frame (perimeter ant highway!)
    const rimGrad = ctx.createLinearGradient(L.frameX, L.frameY, L.frameX, L.frameY + L.frameSize);
    rimGrad.addColorStop(0, '#EEDAC4');
    rimGrad.addColorStop(0.5, '#E4CCB2');
    rimGrad.addColorStop(1, '#D7BB9D');
    ctx.fillStyle = rimGrad;
    roundRectPath(ctx, L.frameX, L.frameY, L.frameSize, L.frameSize, outerRadius);
    ctx.fill();

    // Crisp light top rim highlight
    ctx.strokeStyle = 'rgba(255, 250, 242, 0.65)';
    ctx.lineWidth = 2;
    roundRectPath(ctx, L.frameX + 1, L.frameY + 1, L.frameSize - 2, L.frameSize - 2, outerRadius - 1);
    ctx.stroke();

    // Recessed warm cream board interior
    ctx.fillStyle = '#F3ECE2';
    roundRectPath(ctx, L.boardX, L.boardY, L.boardSize, L.boardSize, innerRadius);
    ctx.fill();

    // Subtle inner top bevel shadow inside the board frame
    ctx.strokeStyle = 'rgba(155, 118, 84, 0.26)';
    ctx.lineWidth = 2;
    roundRectPath(ctx, L.boardX + 1, L.boardY + 1, L.boardSize - 2, L.boardSize - 2, innerRadius);
    ctx.stroke();

    // Subtle indented rounded-square grid dots beneath pixel art (like higher-level Play Store screenshots)
    const { rows, cols } = engine.level;
    ctx.fillStyle = 'rgba(205, 190, 172, 0.24)';
    const dotInset = Math.max(2, L.cellSize * 0.16);
    const dotSize = L.cellSize - dotInset * 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const dx = L.gridOffsetX + c * L.cellSize + dotInset;
        const dy = L.gridOffsetY + r * L.cellSize + dotInset;
        roundRectPath(ctx, dx, dy, dotSize, dotSize, Math.max(2, dotSize * 0.28));
        ctx.fill();
      }
    }

    // Highlight border if Vacuum booster is waiting for a board tap
    if (engine.activeBooster === 'vacuum') {
      const pulse = 0.5 + 0.5 * Math.sin(engine.elapsed * 7);
      ctx.strokeStyle = `rgba(72, 215, 250, ${0.55 + pulse * 0.45})`;
      ctx.lineWidth = 4;
      roundRectPath(ctx, L.boardX - 2, L.boardY - 2, L.boardSize + 4, L.boardSize + 4, innerRadius + 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawPixelGrid(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const L = engine.layout;
    const { rows, cols, cells } = engine.level;
    const highlightedKey = engine.getHighlightedKeyColor();

    // Draw top-to-bottom so lower 3D front extrusion skirts overlap cleanly
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = cells[r][c];
        if (!cell || cell.state === 'cleared') continue;
        this.drawPixelCube(ctx, cell, L.gridOffsetX + c * L.cellSize, L.gridOffsetY + r * L.cellSize, L.cellSize, engine.elapsed, highlightedKey);
      }
    }
  }

  private drawPixelCube(
    ctx: CanvasRenderingContext2D,
    cell: GridCell,
    x: number,
    y: number,
    size: number,
    elapsed: number,
    highlightedKey: ColorKey | null
  ): void {
    const gap = Math.max(0.45, size * 0.045);
    const w = size - gap * 2;
    const h = size - gap * 2;
    const px = x + gap;
    const py = y + gap;
    const depth = Math.max(1.6, size * 0.16);
    const rad = Math.max(1.6, size * 0.2);

    ctx.save();
    // Flip animation if freshly revealed from Mystery '?'
    const flipScaleX = cell.hiddenFood ? 1 : cell.revealAnim < 1 ? Math.abs(Math.cos((1 - cell.revealAnim) * Math.PI * 0.5)) : 1;
    const cx = px + w / 2;
    const cy = py + h / 2;
    ctx.translate(cx, cy);
    ctx.scale(Math.max(0.15, flipScaleX), 1);
    ctx.translate(-cx, -cy);

    const isMystery = cell.hiddenFood;
    const pal = isMystery ? MYSTERY_PALETTE : PALETTE[cell.color];

    // Soft drop shadow onto cream board
    ctx.fillStyle = 'rgba(72, 48, 28, 0.22)';
    roundRectPath(ctx, px + 0.4, py + depth + 0.9, w, h - depth * 0.25, rad);
    ctx.fill();

    // Shaded 3D front/bottom skirt
    ctx.fillStyle = pal.side;
    roundRectPath(ctx, px, py + depth * 0.45, w, h - depth * 0.15, rad);
    ctx.fill();

    // Bright flat/gradient top face
    const topH = h - depth;
    const tg = ctx.createLinearGradient(px, py, px, py + topH);
    tg.addColorStop(0, pal.topLight);
    tg.addColorStop(0.28, pal.top);
    tg.addColorStop(1, pal.top);
    ctx.fillStyle = tg;
    roundRectPath(ctx, px, py, w, topH + depth * 0.25, rad);
    ctx.fill();

    // Glossy top-edge specular sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    roundRectPath(ctx, px + w * 0.14, py + 0.9, w * 0.72, Math.max(1.2, topH * 0.2), rad * 0.55);
    ctx.fill();

    // Subtle '?' symbol on Mystery board tiles
    if (isMystery) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#2A2D34';
      ctx.lineWidth = Math.max(1.3, size * 0.12);
      ctx.font = `800 ${Math.max(8, Math.round(size * 0.6))}px "Fredoka", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeText('?', cx, py + topH * 0.58);
      ctx.fillText('?', cx, py + topH * 0.58);
    }

    // Gleaming 3D Key resting on top of key-bearing pixel!
    if (cell.keyColor) {
      const bob = Math.sin(elapsed * 4.2 + cell.c) * 1.8;
      const isHighlighted = highlightedKey === cell.keyColor;
      this.drawMiniKey(
        ctx,
        cx,
        py + topH * 0.45 + bob,
        Math.max(12, size * (isHighlighted ? 0.95 : 0.82)),
        cell.keyColor,
        isHighlighted
      );
    }

    ctx.restore();
  }

  private drawMiniKey(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    keyColor: ColorKey,
    glow: boolean
  ): void {
    const pal = PALETTE[keyColor];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.45);

    if (glow) {
      ctx.shadowColor = pal.topLight;
      ctx.shadowBlur = 12;
    }

    // Dark outline halo for high contrast on any tile color
    ctx.strokeStyle = '#2B1B10';
    ctx.lineWidth = Math.max(2.4, scale * 0.2);
    ctx.lineCap = 'round';

    const headR = scale * 0.26;
    const stemLen = scale * 0.62;

    // Outline
    ctx.beginPath();
    ctx.arc(-stemLen * 0.35, 0, headR, 0, Math.PI * 2);
    ctx.moveTo(-stemLen * 0.35 + headR, 0);
    ctx.lineTo(stemLen * 0.52, 0);
    ctx.moveTo(stemLen * 0.25, 0);
    ctx.lineTo(stemLen * 0.25, headR * 0.9);
    ctx.moveTo(stemLen * 0.48, 0);
    ctx.lineTo(stemLen * 0.48, headR * 1.05);
    ctx.stroke();

    // Colored fill stroke
    ctx.strokeStyle = pal.top;
    ctx.lineWidth = Math.max(1.5, scale * 0.12);
    ctx.stroke();

    ctx.fillStyle = pal.topLight;
    ctx.beginPath();
    ctx.arc(-stemLen * 0.35, 0, headR * 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawNestHole(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    rx: number,
    ry: number
  ): void {
    ctx.save();
    // Subtle sunlit sand bevel ring around burrow
    ctx.fillStyle = 'rgba(255, 228, 195, 0.55)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, rx + 2.5, ry + 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark espresso-to-black recessed oval burrow
    const g = ctx.createLinearGradient(x, y - ry, x, y + ry);
    g.addColorStop(0, '#5E3219');
    g.addColorStop(0.38, '#2C1408');
    g.addColorStop(1, '#120703');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Inner rim shadow depth
    ctx.strokeStyle = 'rgba(92, 46, 20, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  private drawWaitingSlots(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const L = engine.layout;
    const occupiedCount = engine.slots.filter((s) => s.box !== null).length;
    const isDanger = occupiedCount >= engine.maxSlots - 1;
    const jamProgress = engine.getJamProgress();
    const rad = Math.max(9, Math.round(L.slotSize * 0.22));

    for (let i = 0; i < engine.slots.length; i++) {
      const sx = L.slotStartX + i * (L.slotSize + L.slotGap);
      const sy = L.slotY;

      ctx.save();
      // Drop shadow
      ctx.fillStyle = 'rgba(130, 74, 30, 0.2)';
      roundRectPath(ctx, sx, sy + 4, L.slotSize, L.slotSize, rad);
      ctx.fill();

      // 3D bottom lip of white slot
      ctx.fillStyle = jamProgress > 0 ? '#E8A2A8' : '#DDD5CC';
      roundRectPath(ctx, sx, sy + 2, L.slotSize, L.slotSize, rad);
      ctx.fill();

      // Clean bright white rounded square face (tints soft crimson during jam auto-restart)
      ctx.fillStyle = jamProgress > 0 ? '#FFE5E8' : '#FFFFFF';
      roundRectPath(ctx, sx, sy, L.slotSize, L.slotSize - 2, rad);
      ctx.fill();

      // Crimson jam border pulse before auto-restart
      if (jamProgress > 0) {
        const pulse = 0.55 + 0.45 * Math.sin(jamProgress * Math.PI * 4);
        ctx.strokeStyle = `rgba(245, 45, 68, ${pulse})`;
        ctx.lineWidth = 3.5;
        roundRectPath(ctx, sx - 1.5, sy - 1.5, L.slotSize + 3, L.slotSize + 1, rad + 1);
        ctx.stroke();
      } else if (isDanger && engine.slots[i].box === null) {
        // Soft warning outline on last empty slot when tight
        const pulse = 0.4 + 0.6 * Math.sin(engine.elapsed * 6);
        ctx.strokeStyle = `rgba(245, 61, 79, ${0.35 + pulse * 0.45})`;
        ctx.lineWidth = 2.5;
        roundRectPath(ctx, sx + 1, sy + 1, L.slotSize - 2, L.slotSize - 4, rad - 1);
        ctx.stroke();
      }

      // Claw targeting halo on occupied slots
      if (engine.activeBooster === 'claw' && engine.slots[i].box !== null) {
        const pulse = 0.5 + 0.5 * Math.sin(engine.elapsed * 8);
        ctx.strokeStyle = `rgba(72, 215, 250, ${0.65 + pulse * 0.35})`;
        ctx.lineWidth = 3.5;
        roundRectPath(ctx, sx - 2, sy - 2, L.slotSize + 4, L.slotSize + 4, rad + 2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  private drawTray(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const L = engine.layout;
    const cols = engine.level.trayColumns;
    const maxVisibleRows = 4;

    // 1. Draw boxes back-to-front (lower rows first, Row 0 on top)
    for (let r = maxVisibleRows - 1; r >= 0; r--) {
      for (let c = 0; c < cols.length; c++) {
        const box = cols[c][r];
        if (!box) continue;
        // Check if this box is accessible (Row 0, or part of a vertical link whose front is Row 0)
        const isDimmed = r > 0 && !(box.linkDir === 'vertical' && r === 1 && cols[c][0]?.linkId === box.linkId);
        this.drawBox3D(ctx, box, L.trayBoxSize, isDimmed, engine.elapsed);
      }
    }

    // 2. Draw two-tone cylindrical pipes connecting linked boxes in the tray!
    this.drawTrayPipes(ctx, engine, maxVisibleRows);
  }

  private drawTrayPipes(ctx: CanvasRenderingContext2D, engine: GameEngine, maxVisibleRows: number): void {
    const L = engine.layout;
    const cols = engine.level.trayColumns;
    const drawnPairs = new Set<string>();

    for (let c = 0; c < cols.length; c++) {
      for (let r = 0; r < Math.min(cols[c].length, maxVisibleRows); r++) {
        const a = cols[c][r];
        if (!a.linkId) continue;

        // Horizontal neighbor (c + 1, r)
        const right = cols[c + 1]?.[r];
        if (right && right.linkId === a.linkId) {
          const key = `${a.id}:${right.id}`;
          if (!drawnPairs.has(key)) {
            drawnPairs.add(key);
            const dimmed = r > 0;
            this.drawConnectingPipe(
              ctx,
              a.x + L.trayBoxSize - 4,
              a.y + L.trayBoxSize * 0.45,
              right.x + 4,
              right.y + L.trayBoxSize * 0.45,
              a.mystery ? MYSTERY_PALETTE.top : PALETTE[a.color].top,
              right.mystery ? MYSTERY_PALETTE.top : PALETTE[right.color].top,
              Math.max(10, L.trayBoxSize * 0.22),
              dimmed
            );
          }
        }

        // Vertical neighbor (c, r + 1)
        const below = cols[c]?.[r + 1];
        if (below && below.linkId === a.linkId && r + 1 < maxVisibleRows) {
          const key = `${a.id}:${below.id}`;
          if (!drawnPairs.has(key)) {
            drawnPairs.add(key);
            const dimmed = r > 0;
            this.drawConnectingPipe(
              ctx,
              a.x + L.trayBoxSize * 0.5,
              a.y + L.trayBoxSize - 6,
              below.x + L.trayBoxSize * 0.5,
              below.y + 6,
              a.mystery ? MYSTERY_PALETTE.top : PALETTE[a.color].top,
              below.mystery ? MYSTERY_PALETTE.top : PALETTE[below.color].top,
              Math.max(10, L.trayBoxSize * 0.22),
              dimmed
            );
          }
        }
      }
    }
  }

  private drawSlotBoxes(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const L = engine.layout;

    // Draw boxes in waiting slots
    for (let s = 0; s < engine.slots.length; s++) {
      const box = engine.slots[s].box;
      if (!box) continue;
      this.drawBox3D(ctx, box, L.slotSize, false, engine.elapsed);
    }

    // Draw connecting pipes between linked boxes inside waiting slots
    for (let s = 0; s < engine.slots.length - 1; s++) {
      const a = engine.slots[s].box;
      const b = engine.slots[s + 1].box;
      if (a && b && a.linkId && a.linkId === b.linkId && !a.vanishing && !b.vanishing) {
        this.drawConnectingPipe(
          ctx,
          a.x + L.slotSize - 4,
          a.y + L.slotSize * 0.46,
          b.x + 4,
          b.y + L.slotSize * 0.46,
          PALETTE[a.color].top,
          PALETTE[b.color].top,
          Math.max(9, L.slotSize * 0.21),
          false
        );
      }
    }
  }

  private drawConnectingPipe(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    colorA: string,
    colorB: string,
    thickness: number,
    dimmed: boolean
  ): void {
    ctx.save();
    if (dimmed) ctx.globalAlpha = 0.65;

    // Subtle dark shadow under pipe
    ctx.strokeStyle = 'rgba(40, 24, 14, 0.35)';
    ctx.lineWidth = thickness + 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1 + 2);
    ctx.lineTo(x2, y2 + 2);
    ctx.stroke();

    // Two-tone gradient matching both connected boxes (just like final_step_36.png!)
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, colorA);
    grad.addColorStop(0.46, colorA);
    grad.addColorStop(0.54, colorB);
    grad.addColorStop(1, colorB);

    ctx.strokeStyle = grad;
    ctx.lineWidth = thickness;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Glossy white highlight stripe down center of pipe
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = Math.max(2.5, thickness * 0.28);
    ctx.beginPath();
    ctx.moveTo(x1, y1 - thickness * 0.16);
    ctx.lineTo(x2, y2 - thickness * 0.16);
    ctx.stroke();

    ctx.restore();
  }

  private drawBox3D(
    ctx: CanvasRenderingContext2D,
    box: BoxItem,
    size: number,
    dimmed: boolean,
    elapsed: number
  ): void {
    ctx.save();

    const shakeOffset = box.shake > 0 ? Math.sin(box.shake * 36) * 5 * box.shake : 0;
    let scale = box.scale;
    let alpha = 1;

    if (box.vanishing) {
      const t = Math.min(1, box.vanishProgress);
      scale = t < 0.35 ? 1 + t * 0.55 : Math.max(0.05, 1.19 * (1 - (t - 0.35) / 0.65));
      alpha = 1 - Math.max(0, (t - 0.3) / 0.7);
    }

    const cx = box.x + size / 2 + shakeOffset;
    const cy = box.y + size / 2;

    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    const flipX = !box.mystery && box.revealAnim < 1 ? Math.max(0.15, Math.abs(Math.cos((1 - box.revealAnim) * Math.PI * 0.5))) : 1;
    ctx.scale(scale * flipX, scale);
    ctx.translate(-size / 2, -size / 2);

    const rad = Math.max(9, Math.round(size * 0.22));
    const depth = Math.max(6, Math.round(size * 0.15));
    const pal = box.mystery ? MYSTERY_PALETTE : PALETTE[box.color];

    // Drop shadow
    ctx.fillStyle = 'rgba(92, 50, 18, 0.24)';
    roundRectPath(ctx, 1, 5, size - 2, size - 1, rad);
    ctx.fill();

    // 3D front/bottom extrusion wall
    ctx.fillStyle = pal.side;
    roundRectPath(ctx, 0, depth * 0.4, size, size - depth * 0.4, rad);
    ctx.fill();

    // Glossy top face
    const faceH = size - depth;
    const grad = ctx.createLinearGradient(0, 0, 0, faceH);
    grad.addColorStop(0, pal.topLight);
    grad.addColorStop(0.25, pal.top);
    grad.addColorStop(1, pal.top);
    ctx.fillStyle = grad;
    roundRectPath(ctx, 0, 0, size, faceH + depth * 0.3, rad);
    ctx.fill();

    // Glossy top shine pill
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    roundRectPath(ctx, size * 0.14, 3, size * 0.72, Math.max(4, size * 0.12), rad * 0.5);
    ctx.fill();

    // Subtle crisp outline rim
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, 1, 1, size - 2, faceH + depth * 0.28, rad - 1);
    ctx.stroke();

    // Center label: Mystery '?' OR Padlock OR Bold White Dark-Outlined Number (blank if linked shell at 0!)
    if (box.mystery) {
      // Faint scattered '?' pattern in background like real Colony Flow
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.font = `700 ${Math.round(size * 0.24)}px "Fredoka", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', size * 0.24, size * 0.28);
      ctx.fillText('?', size * 0.78, size * 0.66);

      this.drawOutlinedText(ctx, '?', size / 2, faceH * 0.56, Math.round(size * 0.54));
    } else if (box.lockedByKey) {
      this.drawPadlock(ctx, size / 2, faceH * 0.54, size * 0.44, box.lockedByKey, elapsed);
    } else if (box.remaining > 0) {
      const text = String(box.remaining);
      const fontSize = text.length >= 3 ? Math.round(size * 0.38) : Math.round(size * 0.46);
      this.drawOutlinedText(ctx, text, size / 2, faceH * 0.56, fontSize);
    }

    // Translucent frosted dimming veil on stacked lower tray rows (Rows 2+)
    if (dimmed) {
      ctx.fillStyle = 'rgba(246, 224, 198, 0.48)';
      roundRectPath(ctx, 0, 0, size, size, rad);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawOutlinedText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    fontSize: number
  ): void {
    ctx.font = `700 ${fontSize}px "Fredoka", "Nunito", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, fontSize * 0.2);
    ctx.strokeStyle = '#231A26';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(text, x, y);
  }

  private drawPadlock(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    keyColor: ColorKey,
    elapsed: number
  ): void {
    const pal = PALETTE[keyColor];
    const pulse = 1 + Math.sin(elapsed * 4) * 0.04;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);

    const bodyW = size * 0.92;
    const bodyH = size * 0.72;
    const shackleR = bodyW * 0.28;

    // Shackle
    ctx.strokeStyle = '#1E1A22';
    ctx.lineWidth = Math.max(3.5, size * 0.16);
    ctx.beginPath();
    ctx.arc(0, -bodyH * 0.36, shackleR, Math.PI, 0);
    ctx.stroke();

    ctx.strokeStyle = pal.topLight;
    ctx.lineWidth = Math.max(1.8, size * 0.08);
    ctx.stroke();

    // Lock body
    ctx.fillStyle = '#241F29';
    roundRectPath(ctx, -bodyW / 2, -bodyH * 0.3, bodyW, bodyH, size * 0.16);
    ctx.fill();

    // Colored keyhole emblem showing which key unlocks this box!
    ctx.fillStyle = pal.topLight;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-size * 0.07, size * 0.04);
    ctx.lineTo(size * 0.07, size * 0.04);
    ctx.lineTo(size * 0.1, size * 0.24);
    ctx.lineTo(-size * 0.1, size * 0.24);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  private drawAnts(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const antRadius = Math.max(4.8, Math.min(7.2, engine.layout.cellSize * 0.31));
    for (const ant of engine.ants) {
      this.drawAnt(ctx, ant, antRadius, engine.layout.cellSize);
    }
  }

  /**
   * Draws an adorable 3-segment color-matched 3D cartoon ant:
   * - Bulbous glossy abdomen (gaster)
   * - Narrow thorax with 6 animated wiggling thin legs
   * - Large rounded head with 2 big white oval eyes + dark pupils + 2 curved antennae
   * - Harvested 3D rounded pixel cube carried directly in front of head/mandibles!
   */
  private drawAnt(
    ctx: CanvasRenderingContext2D,
    ant: AntEntity,
    r: number,
    cellSize: number
  ): void {
    const pal = PALETTE[ant.color];
    ctx.save();
    ctx.translate(ant.x, ant.y);
    ctx.rotate(ant.angle + Math.PI / 2); // local -Y is forward!
    ctx.scale(ant.scale, ant.scale);

    // Subtle ground shadow
    ctx.fillStyle = 'rgba(72, 42, 18, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.4, r * 1.15, r * 1.55, 0, 0, Math.PI * 2);
    ctx.fill();

    // 6 thin animated legs protruding from thorax
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = Math.max(1.3, r * 0.22);
    ctx.lineCap = 'round';
    const wiggle = Math.sin(ant.legPhase) * r * 0.35;
    const legYs = [-r * 0.12, r * 0.25, r * 0.62];
    for (let k = 0; k < 3; k++) {
      const ly = legYs[k];
      const dir = k % 2 === 0 ? wiggle : -wiggle;
      // Left leg
      ctx.beginPath();
      ctx.moveTo(-r * 0.35, ly);
      ctx.lineTo(-r * 1.15, ly + dir - r * 0.08);
      ctx.stroke();
      // Right leg
      ctx.beginPath();
      ctx.moveTo(r * 0.35, ly);
      ctx.lineTo(r * 1.15, ly - dir - r * 0.08);
      ctx.stroke();
    }

    // 1. Bulbous oval abdomen (back)
    ctx.fillStyle = pal.antBody;
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, r * 1.18, r * 0.82, r * 0.94, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glossy highlight on abdomen
    ctx.fillStyle = pal.antLight;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(-r * 0.24, r * 0.95, r * 0.28, r * 0.2, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 2. Narrow thorax (middle)
    ctx.fillStyle = pal.antBody;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.22, r * 0.52, r * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3. Curved antennae extending forward
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = Math.max(1.2, r * 0.2);
    ctx.beginPath();
    ctx.moveTo(-r * 0.32, -r * 0.92);
    ctx.quadraticCurveTo(-r * 0.72, -r * 1.42, -r * 0.95, -r * 1.28);
    ctx.moveTo(r * 0.32, -r * 0.92);
    ctx.quadraticCurveTo(r * 0.72, -r * 1.42, r * 0.95, -r * 1.28);
    ctx.stroke();

    // 4. Large rounded head (front)
    ctx.fillStyle = pal.antBody;
    ctx.beginPath();
    ctx.arc(0, -r * 0.58, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Big cute white oval eyes + dark pupils
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(-r * 0.33, -r * 0.74, r * 0.27, r * 0.33, -0.12, 0, Math.PI * 2);
    ctx.ellipse(r * 0.33, -r * 0.74, r * 0.27, r * 0.33, 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1E1410';
    ctx.beginPath();
    ctx.arc(-r * 0.30, -r * 0.80, r * 0.14, 0, Math.PI * 2);
    ctx.arc(r * 0.30, -r * 0.80, r * 0.14, 0, Math.PI * 2);
    ctx.fill();

    // 5. Carried 3D pixel cube held right in front of mandibles!
    if (ant.carryingCube) {
      const cubePal = PALETTE[ant.carriedColor];
      const cs = Math.max(8, cellSize * 0.68);
      const cx = -cs / 2;
      const cy = -r * 1.42 - cs * 0.72;
      const cr = Math.max(2, cs * 0.24);

      ctx.fillStyle = cubePal.side;
      roundRectPath(ctx, cx, cy + 2, cs, cs, cr);
      ctx.fill();

      ctx.fillStyle = cubePal.top;
      roundRectPath(ctx, cx, cy, cs, cs - 2, cr);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      roundRectPath(ctx, cx + cs * 0.18, cy + 1.2, cs * 0.64, Math.max(1.5, cs * 0.22), cr * 0.5);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawFlyingKeys(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    for (const fk of engine.flyingKeys) {
      const t = Math.min(1, fk.progress);
      // Smooth ease-in-out with graceful parabolic lift arc
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const x = fk.startX + (fk.endX - fk.startX) * ease;
      const y = fk.startY + (fk.endY - fk.startY) * ease - Math.sin(t * Math.PI) * 58;
      this.drawMiniKey(ctx, x, y, 28 + Math.sin(t * Math.PI) * 10, fk.color, true);
    }
  }

  private drawBoosterVfx(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    // 1. Arcade 3-prong Claw descending & lifting a waiting-slot box
    if (engine.clawAnim) {
      const ca = engine.clawAnim;
      const t = ca.progress;
      // 0..0.45 descend, 0.45..1.0 lift up
      const liftY = t < 0.45 ? -180 * (1 - t / 0.45) : -200 * ((t - 0.45) / 0.55);
      const cx = ca.x;
      const cy = ca.y + liftY;

      ctx.save();
      // Cable from top
      ctx.strokeStyle = '#6C5CE7';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, cy - 26);
      ctx.stroke();

      // Purple claw housing
      ctx.fillStyle = '#8E44DB';
      roundRectPath(ctx, cx - 18, cy - 34, 36, 18, 7);
      ctx.fill();

      // 3 metallic cyan prongs
      const openAmt = t < 0.4 ? 14 : 6;
      ctx.strokeStyle = '#48D7FA';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 16);
      ctx.quadraticCurveTo(cx - 22 - openAmt, cy + 4, cx - 8 - openAmt * 0.4, cy + 20);
      ctx.moveTo(cx + 12, cy - 16);
      ctx.quadraticCurveTo(cx + 22 + openAmt, cy + 4, cx + 8 + openAmt * 0.4, cy + 20);
      ctx.moveTo(cx, cy - 16);
      ctx.lineTo(cx, cy + 16);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Vacuum swirling suction vortex
    if (engine.vacuumAnim) {
      const va = engine.vacuumAnim;
      const pal = PALETTE[va.color];
      ctx.save();
      // Swirl rings at nest origin
      const swirlAlpha = Math.sin(Math.min(1, va.progress) * Math.PI);
      ctx.strokeStyle = pal.topLight;
      ctx.globalAlpha = swirlAlpha * 0.7;
      ctx.lineWidth = 3;
      for (let k = 0; k < 3; k++) {
        const rr = 14 + k * 14 + (1 - va.progress) * 28;
        ctx.beginPath();
        ctx.arc(va.originX, va.originY, rr, va.progress * 10 + k * 2, va.progress * 10 + k * 2 + 4.2);
        ctx.stroke();
      }

      // Sucked cubes spiraling into vacuum nozzle
      ctx.globalAlpha = 1;
      for (const cube of va.pulledCubes) {
        const lt = Math.max(0, Math.min(1, (va.progress - cube.delay) / 0.65));
        if (lt <= 0 || lt >= 1) continue;
        const ease = lt * lt;
        const angle = lt * Math.PI * 2.2;
        const spiral = (1 - ease) * 16;
        const x = cube.startX + (va.originX - cube.startX) * ease + Math.cos(angle) * spiral;
        const y = cube.startY + (va.originY - cube.startY) * ease + Math.sin(angle) * spiral;
        const sz = Math.max(3, engine.layout.cellSize * (1 - lt * 0.75));
        ctx.fillStyle = pal.top;
        roundRectPath(ctx, x - sz / 2, y - sz / 2, sz, sz, 3);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    for (const p of engine.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.shape === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'circle') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'square') {
        ctx.fillStyle = p.color;
        roundRectPath(ctx, -p.size / 2, -p.size / 2, p.size, p.size, 1.5);
        ctx.fill();
      } else {
        // 4-point sparkle star
        ctx.fillStyle = p.color;
        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(s * 0.22, -s * 0.22, s, 0);
        ctx.quadraticCurveTo(s * 0.22, s * 0.22, 0, s);
        ctx.quadraticCurveTo(-s * 0.22, s * 0.22, -s, 0);
        ctx.quadraticCurveTo(-s * 0.22, -s * 0.22, 0, -s);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
