import type { ColonyAudio } from '../audio';
import { createLevel } from '../levels';
import { PALETTE } from '../palette';
import type {
  AntEntity,
  BoosterType,
  BoxItem,
  BuiltLevel,
  ClawAnim,
  ColorKey,
  EngineCallbacks,
  FlyingKey,
  GamePhase,
  GridCell,
  Particle,
  Point,
  SlotState,
  VacuumAnim,
} from '../types';
import {
  computeOpenSpaceField,
  getBestApproachNeighbor,
  isCellExposed,
  tracePathFromRimToNeighbor,
  type OpenSpaceField,
} from './pathfinding';

export interface LayoutMetrics {
  width: number;
  height: number;
  frameX: number;
  frameY: number;
  frameSize: number;
  rimThickness: number;
  boardX: number;
  boardY: number;
  boardSize: number;
  cellSize: number;
  gridOffsetX: number;
  gridOffsetY: number;
  nestX: number;
  nestY: number;
  nestRx: number;
  nestRy: number;
  slotY: number;
  slotSize: number;
  slotGap: number;
  slotStartX: number;
  trayY: number;
  trayBoxSize: number;
  trayGapX: number;
  trayGapY: number;
  trayStartX: number;
  trayCols: number;
}

export class GameEngine {
  public level!: BuiltLevel;
  public slots: SlotState[] = [];
  public maxSlots = 3;
  public ants: AntEntity[] = [];
  public particles: Particle[] = [];
  public flyingKeys: FlyingKey[] = [];
  public clawAnim: ClawAnim | null = null;
  public vacuumAnim: VacuumAnim | null = null;

  public phase: GamePhase = 'playing';
  public speedMultiplier = 1; // 1 or 2
  public activeBooster: 'claw' | 'vacuum' | null = null;
  public extraSlotUsed = false;

  public layout!: LayoutMetrics;
  public elapsed = 0;

  private audio: ColonyAudio;
  private callbacks: EngineCallbacks;
  private nextAntId = 1;
  private jamAccum = 0;
  private jamTriggeredSound = false;
  private winAccum = 0;
  private canvasWidth = 390;
  private canvasHeight = 680;
  private highlightKeyColor: ColorKey | null = null;
  private highlightKeyTimer = 0;

  constructor(audio: ColonyAudio, callbacks: EngineCallbacks) {
    this.audio = audio;
    this.callbacks = callbacks;
    this.loadLevel(1, true);
  }

  public loadLevel(levelNumber: number, silent = false): void {
    this.level = createLevel(levelNumber);
    this.maxSlots = 3;
    this.extraSlotUsed = false;
    this.activeBooster = null;
    this.phase = 'playing';
    this.ants = [];
    this.particles = [];
    this.flyingKeys = [];
    this.clawAnim = null;
    this.vacuumAnim = null;
    this.jamAccum = 0;
    this.jamTriggeredSound = false;
    this.winAccum = 0;
    this.highlightKeyColor = null;
    this.highlightKeyTimer = 0;

    this.slots = Array.from({ length: this.maxSlots }, (_, i) => ({
      index: i,
      box: null,
    }));

    this.recomputeLayout(this.canvasWidth, this.canvasHeight, true);
    this.revealFrontMysteryBoxes(false);
    if (!silent) {
      this.callbacks.onStateChange();
    }
  }

  public setSpeed(mult: 1 | 2): void {
    this.speedMultiplier = mult;
    this.callbacks.onStateChange();
  }

  public toggleSpeed(): void {
    this.setSpeed(this.speedMultiplier === 1 ? 2 : 1);
  }

  public getHighlightedKeyColor(): ColorKey | null {
    return this.highlightKeyTimer > 0 ? this.highlightKeyColor : null;
  }

  /** Returns 0..1 progress during auto-restart jam flash animation */
  public getJamProgress(): number {
    if (this.jamAccum <= 0.14) return 0;
    return Math.min(1, (this.jamAccum - 0.14) / 0.64);
  }

  public getRemainingPixelCount(): number {
    let count = 0;
    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const cell = this.level.cells[r][c];
        if (cell && cell.state !== 'cleared') count++;
      }
    }
    return count;
  }

  public getProgressRatio(): number {
    if (this.level.totalPixels === 0) return 1;
    const rem = this.getRemainingPixelCount();
    return Math.max(0, Math.min(1, 1 - rem / this.level.totalPixels));
  }

  public recomputeLayout(width: number, height: number, snapPositions = false): void {
    this.canvasWidth = Math.max(280, width);
    this.canvasHeight = Math.max(420, height);

    const W = this.canvasWidth;
    const H = this.canvasHeight;

    // Larger, sharper pixel-art board frame (~56% height, tight margins)
    // followed by Nest Hole -> 3 (or 4) Waiting Slots -> Bottom Tray
    const padX = Math.max(8, Math.min(18, W * 0.03));
    const maxFrameW = W - padX * 2;
    const maxFrameH = H * 0.565;
    const frameSize = Math.floor(Math.min(maxFrameW, maxFrameH));
    const frameX = Math.round((W - frameSize) / 2);
    const frameY = Math.round(Math.max(4, H * 0.008));

    const rimThickness = Math.max(10, Math.round(frameSize * 0.044));
    const boardX = frameX + rimThickness;
    const boardY = frameY + rimThickness;
    const boardSize = frameSize - rimThickness * 2;

    const innerPad = Math.max(4, Math.round(boardSize * 0.02));
    const usable = boardSize - innerPad * 2;
    const maxDim = Math.max(this.level.rows, this.level.cols);
    const cellSize = Math.floor(usable / maxDim);
    const gridW = cellSize * this.level.cols;
    const gridH = cellSize * this.level.rows;
    const gridOffsetX = Math.round(boardX + (boardSize - gridW) / 2);
    const gridOffsetY = Math.round(boardY + (boardSize - gridH) / 2);

    // Ant nest hole centered directly beneath the board frame
    const nestRx = Math.round(Math.max(16, Math.min(25, frameSize * 0.064)));
    const nestRy = Math.round(nestRx * 0.42);
    const nestX = Math.round(W / 2);
    const nestY = Math.round(frameY + frameSize + Math.max(14, H * 0.028));

    // Waiting slots row (3 default, 4 with Extra Slot booster)
    const slotGap = Math.max(10, Math.min(16, Math.round(W * 0.032)));
    const maxSlotRowW = Math.min(W - padX * 2, frameSize * 0.94);
    const rawSlotSize = Math.floor((maxSlotRowW - slotGap * (this.maxSlots - 1)) / this.maxSlots);
    const slotSize = Math.max(44, Math.min(58, rawSlotSize, Math.floor(H * 0.088)));
    const totalSlotRowW = slotSize * this.maxSlots + slotGap * (this.maxSlots - 1);
    const slotStartX = Math.round((W - totalSlotRowW) / 2);
    const slotY = Math.round(nestY + nestRy + Math.max(12, H * 0.024));

    // Bottom Tray (3 or 4 columns of stacked boxes)
    const trayCols = this.level.trayColumns.length;
    const trayGapX = Math.max(10, Math.min(16, Math.round(W * 0.03)));
    const trayGapY = Math.max(7, Math.min(12, Math.round(H * 0.012)));
    const trayY = Math.round(slotY + slotSize + Math.max(12, H * 0.02));
    const availTrayH = Math.max(90, H - trayY - 6);
    const maxTrayW = Math.min(W - padX * 2, frameSize * 0.94);
    const boxWFromCols = Math.floor((maxTrayW - trayGapX * (trayCols - 1)) / trayCols);
    const boxWFromH = Math.floor((availTrayH - trayGapY * 2) / 2.55);
    const trayBoxSize = Math.max(42, Math.min(60, slotSize + 2, boxWFromCols, boxWFromH));

    const totalTrayW = trayBoxSize * trayCols + trayGapX * (trayCols - 1);
    const trayStartX = Math.round((W - totalTrayW) / 2);

    this.layout = {
      width: W,
      height: H,
      frameX,
      frameY,
      frameSize,
      rimThickness,
      boardX,
      boardY,
      boardSize,
      cellSize,
      gridOffsetX,
      gridOffsetY,
      nestX,
      nestY,
      nestRx,
      nestRy,
      slotY,
      slotSize,
      slotGap,
      slotStartX,
      trayY,
      trayBoxSize,
      trayGapX,
      trayGapY,
      trayStartX,
      trayCols,
    };

    this.syncBoxTargets(snapPositions);
  }

  public syncBoxTargets(snap = false): void {
    if (!this.layout) return;
    const L = this.layout;

    // Waiting slot boxes
    for (let s = 0; s < this.slots.length; s++) {
      const b = this.slots[s].box;
      if (!b) continue;
      b.targetX = L.slotStartX + s * (L.slotSize + L.slotGap);
      b.targetY = L.slotY;
      if (snap || (b.x === 0 && b.y === 0)) {
        b.x = b.targetX;
        b.y = b.targetY;
      }
    }

    // Tray column boxes
    for (let c = 0; c < this.level.trayColumns.length; c++) {
      const col = this.level.trayColumns[c];
      for (let r = 0; r < col.length; r++) {
        const b = col[r];
        b.targetX = L.trayStartX + c * (L.trayBoxSize + L.trayGapX);
        b.targetY = L.trayY + r * (L.trayBoxSize + L.trayGapY);
        if (snap || (b.x === 0 && b.y === 0)) {
          b.x = b.targetX;
          b.y = b.targetY;
        }
      }
    }
  }

  public getCellCenter(r: number, c: number): Point {
    const L = this.layout;
    return {
      x: L.gridOffsetX + (c + 0.5) * L.cellSize,
      y: L.gridOffsetY + (r + 0.5) * L.cellSize,
    };
  }

  /** Converts a padded grid coordinate (pr, pc) into canvas coordinates (rim highway or floor cell) */
  private paddedToPoint(pr: number, pc: number): Point {
    const L = this.layout;
    const { rows, cols } = this.level;

    let x: number;
    if (pc === 0) {
      x = L.frameX + L.rimThickness * 0.5;
    } else if (pc === cols + 1) {
      x = L.frameX + L.frameSize - L.rimThickness * 0.5;
    } else {
      x = L.gridOffsetX + (pc - 0.5) * L.cellSize;
    }

    let y: number;
    if (pr === 0) {
      y = L.frameY + L.rimThickness * 0.5;
    } else if (pr === rows + 1) {
      y = L.frameY + L.frameSize - L.rimThickness * 0.5;
    } else {
      y = L.gridOffsetY + (pr - 0.5) * L.cellSize;
    }

    return { x, y };
  }

  private getLinkedTrayGroup(linkId: string): { box: BoxItem; c: number; r: number }[] {
    const members: { box: BoxItem; c: number; r: number }[] = [];
    for (let c = 0; c < this.level.trayColumns.length; c++) {
      const col = this.level.trayColumns[c];
      for (let r = 0; r < col.length; r++) {
        if (col[r].linkId === linkId) {
          members.push({ box: col[r], c, r });
        }
      }
    }
    return members;
  }

  public canPullTrayBox(colIdx: number, rowIdx: number): {
    ok: boolean;
    reason?: 'blocked' | 'locked' | 'noSlots';
    members?: { box: BoxItem; c: number; r: number }[];
    lockedKey?: ColorKey;
  } {
    const col = this.level.trayColumns[colIdx];
    if (!col || !col[rowIdx]) return { ok: false, reason: 'blocked' };
    const tapped = col[rowIdx];

    let members: { box: BoxItem; c: number; r: number }[];
    if (!tapped.linkId) {
      if (rowIdx !== 0) return { ok: false, reason: 'blocked' };
      members = [{ box: tapped, c: colIdx, r: 0 }];
    } else {
      members = this.getLinkedTrayGroup(tapped.linkId);
      if (tapped.linkDir === 'vertical') {
        const sameCol = members.every((m) => m.c === colIdx);
        members.sort((a, b) => a.r - b.r);
        const contiguousFromFront = members.every((m, i) => m.r === i);
        if (!sameCol || !contiguousFromFront) return { ok: false, reason: 'blocked' };
      } else {
        const allFront = members.every((m) => m.r === 0);
        if (!allFront) return { ok: false, reason: 'blocked' };
        members.sort((a, b) => a.c - b.c);
      }
    }

    const lockedMember = members.find((m) => m.box.lockedByKey);
    if (lockedMember) {
      return { ok: false, reason: 'locked', lockedKey: lockedMember.box.lockedByKey, members };
    }

    const freeSlots = this.slots.filter((s) => s.box === null).length;
    if (freeSlots < members.length) {
      return { ok: false, reason: 'noSlots', members };
    }

    return { ok: true, members };
  }

  public handleTap(canvasX: number, canvasY: number): void {
    this.audio.unlock();
    if (this.phase !== 'playing') return;

    // Handle active targeted booster modes first
    if (this.activeBooster === 'claw') {
      this.handleClawTap(canvasX, canvasY);
      return;
    }
    if (this.activeBooster === 'vacuum') {
      this.handleVacuumTap(canvasX, canvasY);
      return;
    }

    // Check tray hits
    const L = this.layout;
    for (let c = 0; c < this.level.trayColumns.length; c++) {
      const col = this.level.trayColumns[c];
      for (let r = 0; r < Math.min(col.length, 4); r++) {
        const b = col[r];
        const pad = 4;
        if (
          canvasX >= b.x - pad &&
          canvasX <= b.x + L.trayBoxSize + pad &&
          canvasY >= b.y - pad &&
          canvasY <= b.y + L.trayBoxSize + pad
        ) {
          this.tryPullTrayBox(c, r);
          return;
        }
      }
    }
  }

  private tryPullTrayBox(colIdx: number, rowIdx: number): void {
    const check = this.canPullTrayBox(colIdx, rowIdx);
    const tapped = this.level.trayColumns[colIdx]?.[rowIdx];
    if (!check.ok || !check.members) {
      if (tapped) tapped.shake = 1;
      this.audio.playBump();
      if (check.reason === 'locked' && check.lockedKey) {
        this.highlightKeyColor = check.lockedKey;
        this.highlightKeyTimer = 2.0;
      }
      return;
    }

    const members = check.members;
    const isLinked = members.length > 1;

    // Choose slot indices: try to keep linked pairs contiguous if possible!
    const chosenSlotIndices = this.findSlotsForGroup(members.length);
    if (!chosenSlotIndices) {
      if (tapped) tapped.shake = 1;
      this.audio.playBump();
      return;
    }

    // Remove pulled boxes from tray columns (highest row index first per column)
    const byCol = new Map<number, number[]>();
    for (const m of members) {
      const arr = byCol.get(m.c) ?? [];
      arr.push(m.r);
      byCol.set(m.c, arr);
    }
    for (const [c, rowsToDel] of byCol.entries()) {
      rowsToDel.sort((a, b) => b - a);
      for (const r of rowsToDel) {
        this.level.trayColumns[c].splice(r, 1);
      }
    }

    // Place into chosen waiting slots
    members.forEach((m, idx) => {
      const slotIdx = chosenSlotIndices[idx];
      const box = m.box;
      if (box.mystery) {
        box.mystery = false;
        box.revealAnim = 0;
        this.audio.playMysteryReveal();
      }
      // Once in waiting slots, linked pairs display horizontally side-by-side
      if (box.linkId) {
        box.linkDir = 'horizontal';
      }
      box.scale = 1.14;
      box.lastSpawnMs = 0;
      this.slots[slotIdx].box = box;
    });

    this.audio.playBoxTap(isLinked);
    this.syncBoxTargets(false);
    this.revealFrontMysteryBoxes(true);
    this.jamAccum = 0;
    this.jamTriggeredSound = false;
    this.callbacks.onStateChange();
  }

  private findSlotsForGroup(count: number): number[] | null {
    // Prefer a contiguous block of `count` empty slots
    if (count > 1) {
      for (let i = 0; i <= this.slots.length - count; i++) {
        let ok = true;
        for (let k = 0; k < count; k++) {
          if (this.slots[i + k].box !== null) {
            ok = false;
            break;
          }
        }
        if (ok) {
          return Array.from({ length: count }, (_, k) => i + k);
        }
      }
    }
    // Otherwise take any `count` empty slots left-to-right
    const free: number[] = [];
    for (let i = 0; i < this.slots.length && free.length < count; i++) {
      if (this.slots[i].box === null) free.push(i);
    }
    return free.length === count ? free : null;
  }

  private revealFrontMysteryBoxes(playSound: boolean): void {
    let revealedAny = false;
    for (let c = 0; c < this.level.trayColumns.length; c++) {
      const top = this.level.trayColumns[c][0];
      if (top && top.mystery) {
        top.mystery = false;
        top.revealAnim = 0;
        revealedAny = true;
        this.spawnBurst(
          top.targetX + this.layout.trayBoxSize / 2,
          top.targetY + this.layout.trayBoxSize / 2,
          PALETTE[top.color].top,
          10
        );
      }
    }
    if (revealedAny && playSound) {
      this.audio.playMysteryReveal();
    }
  }

  // ==================== BOOSTERS ====================

  public activateBooster(type: BoosterType): boolean {
    this.audio.unlock();
    if (this.phase !== 'playing') return false;

    if (type === 'extraSlot') {
      if (this.extraSlotUsed || this.maxSlots >= 4) {
        this.audio.playBump();
        return false;
      }
      this.extraSlotUsed = true;
      this.maxSlots = 4;
      this.slots.push({ index: 3, box: null });
      this.recomputeLayout(this.canvasWidth, this.canvasHeight, false);
      this.audio.playBooster('extraSlot');
      const sNew = this.slots[3];
      this.spawnBurst(
        this.layout.slotStartX + sNew.index * (this.layout.slotSize + this.layout.slotGap) + this.layout.slotSize / 2,
        this.layout.slotY + this.layout.slotSize / 2,
        '#46D156',
        18
      );
      this.jamAccum = 0;
      this.jamTriggeredSound = false;
      this.callbacks.onStateChange();
      return true;
    }

    if (type === 'shuffle') {
      return this.performShuffle();
    }

    if (type === 'claw') {
      const hasOccupied = this.slots.some((s) => s.box !== null && !s.box.vanishing);
      if (!hasOccupied) {
        this.audio.playBump();
        return false;
      }
      this.activeBooster = this.activeBooster === 'claw' ? null : 'claw';
      this.callbacks.onStateChange();
      return false; // Consumed upon actual slot selection
    }

    if (type === 'vacuum') {
      this.activeBooster = this.activeBooster === 'vacuum' ? null : 'vacuum';
      this.callbacks.onStateChange();
      return false; // Consumed upon actual color selection
    }

    return false;
  }

  public cancelBoosterMode(): void {
    if (this.activeBooster !== null) {
      this.activeBooster = null;
      this.callbacks.onStateChange();
    }
  }

  private performShuffle(): boolean {
    // Gather all unlinked, unlocked tray boxes and prioritize colors matching currently exposed pixels
    const field = computeOpenSpaceField(this.level.cells, this.level.rows, this.level.cols);
    const exposedColors = new Set<ColorKey>();
    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const cell = this.level.cells[r][c];
        if (cell && cell.state === 'alive' && !cell.hiddenFood && isCellExposed(field, r, c)) {
          exposedColors.add(cell.color);
        }
      }
    }

    const movablePositions: { c: number; r: number }[] = [];
    const movableBoxes: BoxItem[] = [];

    for (let c = 0; c < this.level.trayColumns.length; c++) {
      for (let r = 0; r < this.level.trayColumns[c].length; r++) {
        const b = this.level.trayColumns[c][r];
        if (!b.linkId && !b.lockedByKey) {
          movablePositions.push({ c, r });
          movableBoxes.push(b);
        }
      }
    }

    if (movableBoxes.length < 2) {
      this.audio.playBump();
      return false;
    }

    // Sort so boxes matching exposed colors float to front rows, with light randomization
    movableBoxes.sort((a, b) => {
      const aMatch = exposedColors.has(a.color) ? 1 : 0;
      const bMatch = exposedColors.has(b.color) ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return Math.random() - 0.5;
    });

    // Sort positions row-first so front rows get the best matches
    movablePositions.sort((a, b) => a.r - b.r || a.c - b.c);

    for (let i = 0; i < movablePositions.length; i++) {
      const { c, r } = movablePositions[i];
      const box = movableBoxes[i];
      box.scale = 1.15;
      this.level.trayColumns[c][r] = box;
    }

    this.syncBoxTargets(false);
    this.revealFrontMysteryBoxes(true);
    this.audio.playBooster('shuffle');
    this.spawnBurst(this.layout.width / 2, this.layout.trayY + this.layout.trayBoxSize, '#48D7FA', 22);
    this.jamAccum = 0;
    this.jamTriggeredSound = false;
    this.callbacks.onStateChange();
    return true;
  }

  private pendingBoosterConsumeCb: ((type: BoosterType) => void) | null = null;

  public setBoosterConsumeHandler(cb: (type: BoosterType) => void): void {
    this.pendingBoosterConsumeCb = cb;
  }

  private handleClawTap(canvasX: number, canvasY: number): void {
    const L = this.layout;
    for (let s = 0; s < this.slots.length; s++) {
      const b = this.slots[s].box;
      if (!b || b.vanishing) continue;
      if (
        canvasX >= b.x - 6 &&
        canvasX <= b.x + L.slotSize + 6 &&
        canvasY >= b.y - 6 &&
        canvasY <= b.y + L.slotSize + 6
      ) {
        // Lift this box (and any linked partners in slots) back to the front of tray
        const toLift: { slotIndex: number; box: BoxItem }[] = [];
        if (b.linkId) {
          for (let i = 0; i < this.slots.length; i++) {
            if (this.slots[i].box?.linkId === b.linkId) {
              toLift.push({ slotIndex: i, box: this.slots[i].box! });
            }
          }
        } else {
          toLift.push({ slotIndex: s, box: b });
        }

        // Remove from slots and place back at the top of columns
        toLift.forEach((item, idx) => {
          this.slots[item.slotIndex].box = null;
          item.box.linkId = undefined;
          item.box.linkDir = undefined;
          item.box.scale = 1.12;
          const targetCol = idx % this.level.trayColumns.length;
          this.level.trayColumns[targetCol].unshift(item.box);
        });

        this.clawAnim = {
          slotIndex: s,
          x: b.x + L.slotSize / 2,
          y: b.y + L.slotSize / 2,
          progress: 0,
          boxColor: b.color,
          boxRemaining: b.remaining,
        };

        this.activeBooster = null;
        this.audio.playBooster('claw');
        this.pendingBoosterConsumeCb?.('claw');
        this.syncBoxTargets(false);
        this.jamAccum = 0;
        this.jamTriggeredSound = false;
        this.callbacks.onStateChange();
        return;
      }
    }
    // Tapped outside slots cancels claw mode
    this.cancelBoosterMode();
  }

  private handleVacuumTap(canvasX: number, canvasY: number): void {
    const L = this.layout;
    let chosenColor: ColorKey | null = null;

    // 1. Check board pixel hit
    for (let r = 0; r < this.level.rows && !chosenColor; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const cell = this.level.cells[r][c];
        if (!cell || cell.state === 'cleared') continue;
        const x = L.gridOffsetX + c * L.cellSize;
        const y = L.gridOffsetY + r * L.cellSize;
        if (canvasX >= x && canvasX <= x + L.cellSize && canvasY >= y && canvasY <= y + L.cellSize) {
          chosenColor = cell.color;
          break;
        }
      }
    }

    // 2. Check slot box hit
    if (!chosenColor) {
      for (const s of this.slots) {
        const b = s.box;
        if (!b || b.vanishing) continue;
        if (canvasX >= b.x && canvasX <= b.x + L.slotSize && canvasY >= b.y && canvasY <= b.y + L.slotSize) {
          chosenColor = b.color;
          break;
        }
      }
    }

    // 3. Check tray box hit
    if (!chosenColor) {
      for (const col of this.level.trayColumns) {
        for (const b of col) {
          if (b.mystery) continue;
          if (canvasX >= b.x && canvasX <= b.x + L.trayBoxSize && canvasY >= b.y && canvasY <= b.y + L.trayBoxSize) {
            chosenColor = b.color;
            break;
          }
        }
        if (chosenColor) break;
      }
    }

    if (!chosenColor) {
      this.cancelBoosterMode();
      return;
    }

    this.executeVacuum(chosenColor);
  }

  private executeVacuum(color: ColorKey): void {
    const pulledCubes: VacuumAnim['pulledCubes'] = [];
    let delay = 0;

    // Clear all alive/claimed cells of `color`
    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const cell = this.level.cells[r][c];
        if (cell && cell.state !== 'cleared' && cell.color === color) {
          const center = this.getCellCenter(r, c);
          pulledCubes.push({
            startX: center.x,
            startY: center.y,
            delay: Math.min(0.28, delay),
            color,
          });
          delay += 0.008;
          cell.state = 'cleared';
          cell.hiddenFood = false;

          if (cell.keyColor) {
            this.triggerKeyCollect(cell.keyColor, center.x, center.y);
            cell.keyColor = undefined;
          }
        }
      }
    }

    // Remove in-flight ants targeting that color
    this.ants = this.ants.filter((a) => a.color !== color);

    // Zero out matching boxes in slots
    for (const s of this.slots) {
      if (s.box && s.box.color === color) {
        s.box.remaining = 0;
      }
    }

    // Remove matching boxes from tray columns (unlink any partner so partner remains playable!)
    for (let c = 0; c < this.level.trayColumns.length; c++) {
      const col = this.level.trayColumns[c];
      for (let r = col.length - 1; r >= 0; r--) {
        if (col[r].color === color) {
          const removed = col.splice(r, 1)[0];
          if (removed.linkId) {
            this.breakLinkEverywhere(removed.linkId);
          }
        }
      }
    }

    this.vacuumAnim = {
      color,
      originX: this.layout.nestX,
      originY: this.layout.nestY,
      progress: 0,
      pulledCubes,
    };

    this.activeBooster = null;
    this.audio.playBooster('vacuum');
    this.pendingBoosterConsumeCb?.('vacuum');
    this.syncBoxTargets(false);
    this.revealFrontMysteryBoxes(true);
    this.jamAccum = 0;
    this.jamTriggeredSound = false;
    this.callbacks.onStateChange();
  }

  private breakLinkEverywhere(linkId: string): void {
    for (const s of this.slots) {
      if (s.box && s.box.linkId === linkId) {
        s.box.linkId = undefined;
        s.box.linkDir = undefined;
      }
    }
    for (const col of this.level.trayColumns) {
      for (const b of col) {
        if (b.linkId === linkId) {
          b.linkId = undefined;
          b.linkDir = undefined;
        }
      }
    }
  }

  // ==================== UPDATE LOOP ====================

  public update(rawDt: number): void {
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    const simDt = dt * this.speedMultiplier;
    this.elapsed += dt;

    if (this.highlightKeyTimer > 0) {
      this.highlightKeyTimer = Math.max(0, this.highlightKeyTimer - dt);
    }

    // 1. Tween box positions, scales, shakes, reveal/unlock/vanish animations
    this.updateBoxes(dt);

    // 2. Update board cell animations (hit flash, mystery flip)
    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const cell = this.level.cells[r][c];
        if (!cell) continue;
        if (cell.revealAnim < 1 && !cell.hiddenFood) {
          cell.revealAnim = Math.min(1, cell.revealAnim + dt * 4.5);
        }
        if (cell.hitFlash > 0) {
          cell.hitFlash = Math.max(0, cell.hitFlash - dt * 5);
        }
      }
    }

    // 3. Update flying keys
    this.updateFlyingKeys(dt);

    // 4. Update booster animations (claw, vacuum)
    if (this.clawAnim) {
      this.clawAnim.progress += dt * 2.1;
      if (this.clawAnim.progress >= 1) this.clawAnim = null;
    }
    if (this.vacuumAnim) {
      this.vacuumAnim.progress += dt * 1.65;
      if (this.vacuumAnim.progress >= 1) this.vacuumAnim = null;
    }

    // 5. Update particles
    this.updateParticles(dt);

    if (this.phase !== 'playing') return;

    // 6. Compute current BFS open-space field
    const field = computeOpenSpaceField(this.level.cells, this.level.rows, this.level.cols);

    // 7. Reveal any exposed Mystery '?' board tiles
    this.checkMysteryBoardReveals(field);

    // 8. Dispatch ants from active waiting-slot boxes
    this.dispatchAnts(field);

    // 9. Advance marching ants
    this.updateAnts(simDt);

    // 10. Check completed boxes in waiting slots
    this.checkCompletedSlots();

    // 11. Check win / loss conditions
    this.checkEndConditions(dt, field);
  }

  private updateBoxes(dt: number): void {
    const spring = 1 - Math.exp(-15 * dt);
    const allBoxes: BoxItem[] = [];
    for (const s of this.slots) {
      if (s.box) allBoxes.push(s.box);
    }
    for (const col of this.level.trayColumns) {
      for (const b of col) allBoxes.push(b);
    }

    for (const b of allBoxes) {
      b.x += (b.targetX - b.x) * spring;
      b.y += (b.targetY - b.y) * spring;
      b.scale += (1 - b.scale) * spring;
      if (b.shake > 0) {
        b.shake = Math.max(0, b.shake - dt * 3.8);
      }
      if (!b.mystery && b.revealAnim < 1) {
        b.revealAnim = Math.min(1, b.revealAnim + dt * 4.5);
      }
      if (!b.lockedByKey && b.unlockAnim < 1) {
        b.unlockAnim = Math.min(1, b.unlockAnim + dt * 4.5);
      }
      if (b.vanishing) {
        b.vanishProgress += dt * 4.4;
      }
    }

    // Remove fully vanished slot boxes
    let clearedSlot = false;
    for (let s = 0; s < this.slots.length; s++) {
      const b = this.slots[s].box;
      if (b && b.vanishing && b.vanishProgress >= 1) {
        this.slots[s].box = null;
        clearedSlot = true;
      }
    }
    if (clearedSlot) {
      this.callbacks.onStateChange();
    }
  }

  private checkMysteryBoardReveals(field: OpenSpaceField): void {
    let revealed = false;
    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const cell = this.level.cells[r][c];
        if (cell && cell.state === 'alive' && cell.hiddenFood && isCellExposed(field, r, c)) {
          cell.hiddenFood = false;
          cell.revealAnim = 0;
          revealed = true;
          const pt = this.getCellCenter(r, c);
          this.spawnBurst(pt.x, pt.y, PALETTE[cell.color].top, 6);
        }
      }
    }
    if (revealed) {
      this.audio.playMysteryReveal();
    }
  }

  private dispatchAnts(field: OpenSpaceField): void {
    const now = performance.now();
    const spawnIntervalMs = this.speedMultiplier === 2 ? 42 : 84;
    const L = this.layout;

    for (let s = 0; s < this.slots.length; s++) {
      const box = this.slots[s].box;
      if (!box || box.vanishing || box.remaining <= 0) continue;
      // Wait until box has mostly arrived in its waiting slot
      if (Math.hypot(box.x - box.targetX, box.y - box.targetY) > 26) continue;
      if (now - box.lastSpawnMs < spawnIntervalMs) continue;

      const target = this.pickBestExposedCell(field, box.color, s);
      if (!target) continue;

      // Claim target pixel immediately and decrement box count
      target.cell.state = 'claimed';
      box.remaining--;
      box.scale = 1.1;
      box.lastSpawnMs = now;

      // Build smooth waypoint route:
      // Top edge of active waiting-slot box -> straight up onto wooden bottom rim -> BFS highway -> pixel!
      const startX = box.x + L.slotSize * 0.5;
      const startY = box.y + 4;
      const rimEntryY = L.frameY + L.frameSize - L.rimThickness * 0.5;

      const paddedPath = tracePathFromRimToNeighbor(field, target.approachPr, target.approachPc);
      const waypoints: Point[] = [];

      // Step 1: Emerge straight upward from top of slot box to the bottom rim
      const clampedEntryX = Math.max(
        L.frameX + L.rimThickness,
        Math.min(L.frameX + L.frameSize - L.rimThickness, startX)
      );
      waypoints.push({ x: startX, y: L.nestY + L.nestRy + 6 });
      waypoints.push({ x: clampedEntryX, y: rimEntryY });

      // Step 2: Follow rim / cleared cells via BFS
      // Skip initial rim points if ant already entered closer along bottom rim
      const simplified: Point[] = [];
      for (let i = 0; i < paddedPath.length; i++) {
        const pt = this.paddedToPoint(paddedPath[i].pr, paddedPath[i].pc);
        if (i === 0 && Math.abs(pt.y - rimEntryY) < 4) continue;
        simplified.push(pt);
      }

      // Remove redundant collinear intermediate points for silky-smooth steering
      for (const pt of simplified) {
        if (waypoints.length >= 2) {
          const prev = waypoints[waypoints.length - 1];
          const prev2 = waypoints[waypoints.length - 2];
          const sameX = Math.abs(prev.x - prev2.x) < 1 && Math.abs(pt.x - prev.x) < 1;
          const sameY = Math.abs(prev.y - prev2.y) < 1 && Math.abs(pt.y - prev.y) < 1;
          if (sameX || sameY) {
            waypoints[waypoints.length - 1] = pt;
            continue;
          }
        }
        waypoints.push(pt);
      }

      // Step 3: Final nudge directly to target pixel center
      waypoints.push(this.getCellCenter(target.cell.r, target.cell.c));

      this.ants.push({
        id: this.nextAntId++,
        color: box.color,
        boxId: box.id,
        targetR: target.cell.r,
        targetC: target.cell.c,
        phase: 'toTarget',
        waypoints,
        waypointIndex: 0,
        x: startX,
        y: startY,
        angle: -Math.PI / 2,
        legPhase: Math.random() * Math.PI * 2,
        carryingCube: false,
        carriedColor: box.color,
        scale: 1,
      });
    }
  }

  private pickBestExposedCell(
    field: OpenSpaceField,
    color: ColorKey,
    slotIndex: number
  ): { cell: GridCell; approachPr: number; approachPc: number; dist: number } | null {
    let best: { cell: GridCell; approachPr: number; approachPc: number; dist: number; score: number } | null = null;
    const preferRight = slotIndex >= Math.floor(this.maxSlots / 2);

    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const cell = this.level.cells[r][c];
        if (!cell || cell.state !== 'alive' || cell.hiddenFood || cell.color !== color) continue;
        const approach = getBestApproachNeighbor(field, r, c);
        if (!approach) continue;

        // Prefer bottom-most / nearest to nest with slight left/right lane preference by slot
        const sideBias = preferRight ? -c * 0.15 : c * 0.15;
        const keyBonus = cell.keyColor ? -4 : 0; // Ants eagerly grab keys once exposed!
        const score = approach.dist + sideBias + keyBonus - r * 0.25;
        if (!best || score < best.score) {
          best = { cell, approachPr: approach.pr, approachPc: approach.pc, dist: approach.dist, score };
        }
      }
    }

    return best;
  }

  private updateAnts(simDt: number): void {
    const baseSpeed = Math.max(255, this.layout.frameSize * 1.02);
    const L = this.layout;

    for (let i = this.ants.length - 1; i >= 0; i--) {
      const ant = this.ants[i];
      const speed = ant.phase === 'toNest' ? baseSpeed * 0.96 : baseSpeed * 1.08;
      let moveLeft = speed * simDt;
      ant.legPhase += simDt * 26;

      while (moveLeft > 0 && ant.waypointIndex < ant.waypoints.length) {
        const wp = ant.waypoints[ant.waypointIndex];
        const dx = wp.x - ant.x;
        const dy = wp.y - ant.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= moveLeft || dist < 0.5) {
          ant.x = wp.x;
          ant.y = wp.y;
          moveLeft -= dist;
          ant.waypointIndex++;
        } else {
          ant.x += (dx / dist) * moveLeft;
          ant.y += (dy / dist) * moveLeft;
          ant.angle = Math.atan2(dy, dx);
          moveLeft = 0;
        }
      }

      // Shrink slightly as ant dives into the nest hole on the final approach
      if (ant.phase === 'toNest' && ant.waypointIndex >= ant.waypoints.length - 1) {
        const dNest = Math.hypot(ant.x - L.nestX, ant.y - L.nestY);
        if (dNest < 22) {
          ant.scale = Math.max(0.25, dNest / 22);
        }
      }

      if (ant.waypointIndex >= ant.waypoints.length) {
        if (ant.phase === 'toTarget') {
          // Harvest pixel cube!
          const cell = this.level.cells[ant.targetR]?.[ant.targetC];
          if (cell && cell.state !== 'cleared') {
            cell.state = 'cleared';
            const pt = this.getCellCenter(cell.r, cell.c);
            this.audio.playHarvestPop();
            this.spawnCubeCrumbs(pt.x, pt.y, PALETTE[cell.color].top, PALETTE[cell.color].topLight);

            if (cell.keyColor) {
              this.triggerKeyCollect(cell.keyColor, pt.x, pt.y);
              cell.keyColor = undefined;
            }
          }

          // Switch to return leg carrying pixel cube straight along perimeter back to nest hole!
          ant.phase = 'toNest';
          ant.carryingCube = true;

          const field = computeOpenSpaceField(this.level.cells, this.level.rows, this.level.cols);
          const approach = getBestApproachNeighbor(field, ant.targetR, ant.targetC);
          const returnWaypoints: Point[] = [];
          if (approach) {
            const pathFromRim = tracePathFromRimToNeighbor(field, approach.pr, approach.pc);
            pathFromRim.reverse();
            for (const p of pathFromRim) {
              returnWaypoints.push(this.paddedToPoint(p.pr, p.pc));
            }
          } else {
            // Direct fallback via bottom rim
            returnWaypoints.push({ x: L.nestX, y: L.frameY + L.frameSize - L.rimThickness * 0.5 });
          }
          // Final dive into dark brown oval nest hole!
          returnWaypoints.push({ x: L.nestX, y: L.nestY });

          ant.waypoints = returnWaypoints;
          ant.waypointIndex = 0;
        } else {
          // Arrived inside nest hole!
          this.audio.playNestDrop();
          this.spawnNestPuff(L.nestX, L.nestY, PALETTE[ant.carriedColor].top);
          this.ants.splice(i, 1);
        }
      }
    }
  }

  private triggerKeyCollect(keyColor: ColorKey, startX: number, startY: number): void {
    // Find matching locked tray box
    let targetBox: BoxItem | null = null;
    for (const col of this.level.trayColumns) {
      for (const b of col) {
        if (b.lockedByKey === keyColor) {
          targetBox = b;
          break;
        }
      }
      if (targetBox) break;
    }

    this.audio.playKeyUnlock();
    this.spawnBurst(startX, startY, PALETTE[keyColor].topLight, 14);

    if (targetBox) {
      const L = this.layout;
      this.flyingKeys.push({
        color: keyColor,
        startX,
        startY,
        endX: targetBox.targetX + L.trayBoxSize / 2,
        endY: targetBox.targetY + L.trayBoxSize / 2,
        targetBoxId: targetBox.id,
        progress: 0,
      });
    }
  }

  private updateFlyingKeys(dt: number): void {
    for (let i = this.flyingKeys.length - 1; i >= 0; i--) {
      const fk = this.flyingKeys[i];
      fk.progress += dt * 1.55;

      if (fk.progress >= 1) {
        // Unlock target box!
        for (const col of this.level.trayColumns) {
          for (const b of col) {
            if (b.id === fk.targetBoxId) {
              b.lockedByKey = undefined;
              b.unlockAnim = 0;
              b.scale = 1.2;
              this.spawnBurst(
                b.x + this.layout.trayBoxSize / 2,
                b.y + this.layout.trayBoxSize / 2,
                PALETTE[fk.color].topLight,
                18
              );
            }
          }
        }
        this.flyingKeys.splice(i, 1);
      }
    }
  }

  private checkCompletedSlots(): void {
    // Group linked boxes in waiting slots
    const linkRemaining = new Map<string, number>();
    for (const s of this.slots) {
      const b = s.box;
      if (b && b.linkId) {
        linkRemaining.set(b.linkId, (linkRemaining.get(b.linkId) ?? 0) + b.remaining);
      }
    }

    let completedAny = false;
    for (const s of this.slots) {
      const b = s.box;
      if (!b || b.vanishing) continue;

      const isDone = !b.linkId
        ? b.remaining <= 0
        : (linkRemaining.get(b.linkId) ?? 0) <= 0;

      if (isDone) {
        b.vanishing = true;
        b.vanishProgress = 0;
        completedAny = true;
        this.spawnBurst(
          b.x + this.layout.slotSize / 2,
          b.y + this.layout.slotSize / 2,
          PALETTE[b.color].top,
          14
        );
      }
    }

    if (completedAny) {
      this.audio.playBoxComplete();
      this.jamAccum = 0;
      this.jamTriggeredSound = false;
    }
  }

  private hasAnyLegalTrayMove(): boolean {
    for (let c = 0; c < this.level.trayColumns.length; c++) {
      if (this.level.trayColumns[c].length === 0) continue;
      if (this.canPullTrayBox(c, 0).ok) {
        return true;
      }
    }
    return false;
  }

  private checkEndConditions(dt: number, field: OpenSpaceField): void {
    const remainingPixels = this.getRemainingPixelCount();
    const remainingTrayBoxes = this.level.trayColumns.reduce((acc, col) => acc + col.length, 0);

    // Win check: all pixels cleared and all ants returned to nest (or vacuum finished)
    if (remainingPixels === 0 && this.ants.length === 0 && this.flyingKeys.length === 0 && !this.vacuumAnim) {
      // Force vanish any lingering zero boxes
      for (const s of this.slots) {
        if (s.box && s.box.remaining <= 0) s.box = null;
      }
      this.winAccum += dt;
      if (this.winAccum >= 0.25) {
        this.phase = 'won';
        this.audio.playWin();
        this.spawnConfetti();
        const tier = this.level.blueprint.tier;
        const coinsEarned = tier === 'super' ? 120 : tier === 'hard' ? 80 : 50;
        this.callbacks.onWin(this.level.blueprint.level, this.level.blueprint.title, coinsEarned);
      }
      return;
    }

    // Deadlock check: covers BOTH all-slots-full jams AND partial-slot deadlocks
    // where every exposed tray action requires more slots than open or is padlocked!
    const anyVanishing = this.slots.some((s) => s.box?.vanishing);
    const anyBoxMovingToSlot = this.slots.some(
      (s) => s.box && Math.hypot(s.box.x - s.box.targetX, s.box.y - s.box.targetY) > 12
    );

    if (
      this.activeBooster === null &&
      !anyVanishing &&
      !anyBoxMovingToSlot &&
      this.ants.length === 0 &&
      this.flyingKeys.length === 0 &&
      !this.clawAnim &&
      !this.vacuumAnim &&
      (remainingPixels > 0 || remainingTrayBoxes > 0)
    ) {
      let anyReachable = false;
      for (const s of this.slots) {
        const b = s.box;
        if (!b || b.remaining <= 0) continue;
        if (this.pickBestExposedCell(field, b.color, s.index) !== null) {
          anyReachable = true;
          break;
        }
      }

      if (!anyReachable && !this.hasAnyLegalTrayMove()) {
        this.jamAccum += dt;
        if (this.jamAccum >= 0.16 && !this.jamTriggeredSound) {
          this.jamTriggeredSound = true;
          this.audio.playLose();
          for (const s of this.slots) {
            if (s.box) s.box.shake = 1;
          }
        }
        if (this.jamAccum >= 0.78) {
          // Auto-start over immediately — zero blocking loss modal!
          this.loadLevel(this.level.blueprint.level);
        }
      } else {
        this.jamAccum = 0;
        this.jamTriggeredSound = false;
      }
    } else {
      this.jamAccum = 0;
      this.jamTriggeredSound = false;
    }
  }

  // ==================== PARTICLES ====================

  private spawnCubeCrumbs(x: number, y: number, color: string, light: string): void {
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 28 + Math.random() * 58;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 18,
        size: 3 + Math.random() * 3.5,
        color: i % 2 === 0 ? color : light,
        alpha: 1,
        life: 0,
        maxLife: 0.34 + Math.random() * 0.16,
        shape: 'square',
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 10,
      });
    }
  }

  private spawnNestPuff(x: number, y: number, color: string): void {
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI * 0.25 - Math.random() * Math.PI * 0.5;
      const sp = 18 + Math.random() * 28;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y - 2,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: 2.5 + Math.random() * 2.5,
        color,
        alpha: 0.85,
        life: 0,
        maxLife: 0.28,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
      });
    }
  }

  public spawnBurst(x: number, y: number, color: string, count: number): void {
    // Expanding sparkle ring
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 12,
      color,
      alpha: 0.85,
      life: 0,
      maxLife: 0.36,
      shape: 'ring',
      rotation: 0,
      vRot: 0,
    });
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.35;
      const sp = 55 + Math.random() * 95;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 20,
        size: 3.5 + Math.random() * 4,
        color: i % 3 === 0 ? '#FFFFFF' : color,
        alpha: 1,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.22,
        shape: i % 2 === 0 ? 'star' : 'circle',
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 8,
      });
    }
  }

  private spawnConfetti(): void {
    const confettiColors = ['#FF922B', '#FFD429', '#48D7FA', '#FF5FA2', '#46D156', '#9B51E0', '#F53D4F'];
    const cx = this.layout.width / 2;
    const cy = this.layout.boardY + this.layout.boardSize * 0.45;
    for (let i = 0; i < 64; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 90 + Math.random() * 240;
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 30,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 110,
        size: 5 + Math.random() * 5,
        color: confettiColors[i % confettiColors.length],
        alpha: 1,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.7,
        shape: i % 3 === 0 ? 'star' : 'square',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 12,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      const t = p.life / p.maxLife;
      if (p.shape === 'ring') {
        p.size += dt * 110;
        p.alpha = 1 - t;
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt; // gentle gravity
        p.rotation += p.vRot * dt;
        p.alpha = 1 - t * t;
      }
    }
  }
}
