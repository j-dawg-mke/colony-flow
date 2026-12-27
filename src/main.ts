import './styles.css';
import { ColonyAudio } from './audio';
import { GameEngine } from './engine/GameEngine';
import { GameRenderer } from './engine/Renderer';
import { getLevelBlueprint, LEVEL_BLUEPRINTS, LEVEL_CHAPTERS, TOTAL_LEVELS } from './levels';
import { isValidColorKey, PALETTE } from './palette';
import {
  BOOSTER_COSTS,
  BOOSTER_UNLOCK_LEVELS,
  loadSave,
  persistSave,
} from './storage';
import type { BoosterType, LevelBlueprint, SaveData } from './types';

const appEl = document.getElementById('app') as HTMLDivElement;
const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

const hudLevelTitle = document.getElementById('hud-level-title') as HTMLHeadingElement;
const hudTierBadge = document.getElementById('hud-tier-badge') as HTMLSpanElement;
const btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
const btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;

const boosterBanner = document.getElementById('booster-banner') as HTMLDivElement;
const boosterBannerText = document.getElementById('booster-banner-text') as HTMLSpanElement;
const btnCancelBooster = document.getElementById('btn-cancel-booster') as HTMLButtonElement;
const toastEl = document.getElementById('toast') as HTMLDivElement;

const modalPause = document.getElementById('modal-pause') as HTMLDivElement;
const pauseLevelMeta = document.getElementById('pause-level-meta') as HTMLParagraphElement;
const menuCoins = document.getElementById('menu-coins') as HTMLSpanElement;
const toggleSfx = document.getElementById('toggle-sfx') as HTMLButtonElement;
const toggleMusic = document.getElementById('toggle-music') as HTMLButtonElement;
const toggleHaptics = document.getElementById('toggle-haptics') as HTMLButtonElement;
const toggleZen = document.getElementById('toggle-zen') as HTMLButtonElement;
const btnResume = document.getElementById('btn-resume') as HTMLButtonElement;
const btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
const btnOpenGallery = document.getElementById('btn-open-gallery') as HTMLButtonElement;

const modalGallery = document.getElementById('modal-gallery') as HTMLDivElement;
const btnCloseGallery = document.getElementById('btn-close-gallery') as HTMLButtonElement;
const galleryProgress = document.getElementById('gallery-progress') as HTMLParagraphElement;
const galleryTabs = document.getElementById('gallery-tabs') as HTMLDivElement;
const galleryChapterCaption = document.getElementById('gallery-chapter-caption') as HTMLParagraphElement;
const galleryGrid = document.getElementById('gallery-grid') as HTMLDivElement;

const modalWin = document.getElementById('modal-win') as HTMLDivElement;
const winTitle = document.getElementById('win-title') as HTMLHeadingElement;
const winPreviewCanvas = document.getElementById('win-preview-canvas') as HTMLCanvasElement;
const winCoinsEarned = document.getElementById('win-coins-earned') as HTMLSpanElement;
const winUnlockNote = document.getElementById('win-unlock-note') as HTMLParagraphElement;
const btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;
const btnWinReplay = document.getElementById('btn-win-replay') as HTMLButtonElement;

const modalLose = document.getElementById('modal-lose') as HTMLDivElement;
const btnLoseExtraSlot = document.getElementById('btn-lose-extra-slot') as HTMLButtonElement;
const btnLoseClaw = document.getElementById('btn-lose-claw') as HTMLButtonElement;
const btnLoseRestart = document.getElementById('btn-lose-restart') as HTMLButtonElement;

const boosterButtons: Record<BoosterType, HTMLButtonElement> = {
  extraSlot: document.getElementById('booster-extraSlot') as HTMLButtonElement,
  shuffle: document.getElementById('booster-shuffle') as HTMLButtonElement,
  claw: document.getElementById('booster-claw') as HTMLButtonElement,
  vacuum: document.getElementById('booster-vacuum') as HTMLButtonElement,
};

let save: SaveData = loadSave();
const audio = new ColonyAudio();
audio.configure(save.settings.sfx, save.settings.music, save.settings.haptics);

let toastTimer: number | null = null;
function showToast(msg: string, durationMs = 2400): void {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.classList.add('hidden');
    toastTimer = null;
  }, durationMs);
}

const renderer = new GameRenderer(ctx);
const engine = new GameEngine(audio, {
  onStateChange: () => syncHud(),
  onWin: (level, title, coinsEarned) => handleWin(level, title, coinsEarned),
  onLose: () => handleLose(),
  onToast: (msg) => showToast(msg),
});

engine.setBoosterConsumeHandler((type) => {
  if (!save.settings.zenUnlimited) {
    if (save.boosters[type] > 0) {
      save.boosters[type]--;
    } else if (save.coins >= BOOSTER_COSTS[type]) {
      save.coins -= BOOSTER_COSTS[type];
    }
    persistSave(save);
  }
  syncHud();
});

// ==================== CANVAS DPR RESIZE ====================

function resizeCanvas(): void {
  const stage = canvas.parentElement!;
  const rect = stage.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  engine.recomputeLayout(rect.width, rect.height, false);
}

const ro = new ResizeObserver(() => resizeCanvas());
ro.observe(canvas.parentElement!);

// ==================== LEVEL LOADING & HINTS ====================

const INTRO_HINTS: Record<number, string> = {
  1: 'Tap the exposed orange box below to send ants marching!',
  3: 'Extra Slot booster unlocked! Use it anytime you need a 6th slot.',
  4: 'Shuffle booster unlocked! Reorders loose tray boxes when tight.',
  5: 'Hard Level! Peel the outer rings first to keep waiting slots free.',
  6: 'Pick Up Claw unlocked! Lift any box back out of a waiting slot.',
  8: 'New: Mystery "?" boxes reveal their color once uncovered!',
  9: 'Color Vacuum unlocked! Clears every tile of one chosen color.',
  15: 'New: Linked boxes move together and take 2 waiting slots!',
  20: 'Super Hard! Watch the 4-box chain — open plenty of space first.',
  31: 'New: Mystery "?" tiles on the board reveal when adjacent tiles clear!',
  41: 'New: Collect the glowing Key on the board to unlock its padlock!',
  51: 'Chapter 2: Clever Tactics! Watch for buried inner colors in the front row!',
  76: 'Chapter 3: Master Colony! Larger 17×17 murals with trickier stack traps.',
  101: 'Chapter 4: Grand Architect! 18×18 puzzles with double-buried columns.',
  126: 'Chapter 5: Legend of the Nest! Plan every slot — zero ads, pure strategy.',
  150: 'Grand Finale: The Golden Ant Queen! Conquer all 4 keys & chains!',
};

function startLevel(levelNumber: number): void {
  const lv = Math.max(1, Math.min(TOTAL_LEVELS, levelNumber));
  save.currentLevel = lv;
  persistSave(save);
  hideAllModals();
  engine.loadLevel(lv);
  resizeCanvas();
  engine.recomputeLayout(canvas.parentElement!.getBoundingClientRect().width, canvas.parentElement!.getBoundingClientRect().height, true);
  syncHud();

  const hint = INTRO_HINTS[lv];
  if (hint) {
    showToast(hint, 3600);
  }
}

// ==================== HUD & MODALS ====================

function syncHud(): void {
  const bp = engine.level.blueprint;

  // Dynamic tier theme matching authentic Royal Blue / Purple / Crimson Red
  appEl.classList.remove('tier-normal', 'tier-hard', 'tier-super');
  appEl.classList.add(`tier-${bp.tier}`);

  hudLevelTitle.textContent = `Level ${bp.level}`;
  if (bp.tier === 'hard') {
    hudTierBadge.textContent = 'HARD';
    hudTierBadge.classList.remove('hidden');
  } else if (bp.tier === 'super') {
    hudTierBadge.textContent = 'SUPER HARD';
    hudTierBadge.classList.remove('hidden');
  } else {
    hudTierBadge.classList.add('hidden');
  }

  // Speed toggle state
  const is2x = engine.speedMultiplier === 2;
  btnSpeed.classList.toggle('active', is2x);
  btnSpeed.setAttribute('aria-pressed', String(is2x));

  // Active targeted booster prompt
  if (engine.activeBooster === 'claw') {
    boosterBannerText.textContent = 'Tap a box in your waiting slots to pick it up';
    boosterBanner.classList.remove('hidden');
  } else if (engine.activeBooster === 'vacuum') {
    boosterBannerText.textContent = 'Tap any color on the board or tray to vacuum it';
    boosterBanner.classList.remove('hidden');
  } else {
    boosterBanner.classList.add('hidden');
  }

  // Sync 4 booster buttons (unlock state, quantity badge, coin top-up badge)
  const effectiveLevel = Math.max(save.highestLevel, bp.level);
  (Object.keys(boosterButtons) as BoosterType[]).forEach((type) => {
    const btn = boosterButtons[type];
    const unlockLv = BOOSTER_UNLOCK_LEVELS[type];
    const unlocked = save.settings.zenUnlimited || effectiveLevel >= unlockLv;
    const badge = btn.querySelector('.booster-badge') as HTMLSpanElement;

    btn.classList.toggle('locked', !unlocked);
    btn.classList.toggle('selected', engine.activeBooster === type);
    btn.disabled = !unlocked;

    if (unlocked) {
      if (save.settings.zenUnlimited) {
        badge.textContent = '∞';
        badge.classList.remove('buy-mode');
      } else if (save.boosters[type] > 0) {
        badge.textContent = String(save.boosters[type]);
        badge.classList.remove('buy-mode');
      } else {
        badge.textContent = `${BOOSTER_COSTS[type]}`;
        badge.classList.add('buy-mode');
      }
    }
  });

  // Pause modal toggles & coins
  menuCoins.textContent = String(save.coins);
  pauseLevelMeta.textContent = `Level ${bp.level} — ${bp.title}`;
  toggleSfx.textContent = `Sound FX: ${save.settings.sfx ? 'ON' : 'OFF'}`;
  toggleSfx.classList.toggle('active', save.settings.sfx);
  toggleMusic.textContent = `Music: ${save.settings.music ? 'ON' : 'OFF'}`;
  toggleMusic.classList.toggle('active', save.settings.music);
  toggleHaptics.textContent = `Haptics: ${save.settings.haptics ? 'ON' : 'OFF'}`;
  toggleHaptics.classList.toggle('active', save.settings.haptics);
  toggleZen.textContent = `Zen Boosters: ${save.settings.zenUnlimited ? 'ON' : 'OFF'}`;
  toggleZen.classList.toggle('active', save.settings.zenUnlimited);
}

function hideAllModals(): void {
  modalPause.classList.add('hidden');
  modalGallery.classList.add('hidden');
  modalWin.classList.add('hidden');
  modalLose.classList.add('hidden');
}

function handleWin(levelNum: number, title: string, coinsEarned: number): void {
  if (!save.completedLevels.includes(levelNum)) {
    save.completedLevels.push(levelNum);
  }
  const prevHighest = save.highestLevel;
  save.highestLevel = Math.min(TOTAL_LEVELS, Math.max(save.highestLevel, levelNum + 1));
  save.coins += coinsEarned;
  persistSave(save);
  syncHud();

  winTitle.textContent = title;
  winCoinsEarned.textContent = `+${coinsEarned} Coins`;
  drawArtworkPreview(winPreviewCanvas, getLevelBlueprint(levelNum));

  // Check if next level newly unlocks a booster!
  const nextLv = levelNum + 1;
  let unlockMsg = '';
  if (nextLv > prevHighest) {
    if (nextLv === 3) unlockMsg = 'Unlocked Booster: +1 Extra Slot!';
    else if (nextLv === 4) unlockMsg = 'Unlocked Booster: Tray Shuffle!';
    else if (nextLv === 6) unlockMsg = 'Unlocked Booster: Pick Up Claw!';
    else if (nextLv === 9) unlockMsg = 'Unlocked Booster: Color Vacuum!';
  }
  if (unlockMsg) {
    winUnlockNote.textContent = unlockMsg;
    winUnlockNote.classList.remove('hidden');
  } else {
    winUnlockNote.classList.add('hidden');
  }

  btnNextLevel.textContent = levelNum < TOTAL_LEVELS ? `Play Level ${levelNum + 1}` : 'Replay from Level 1';
  modalWin.classList.remove('hidden');
}

function handleLose(): void {
  const canExtraSlot = !engine.extraSlotUsed && (save.settings.zenUnlimited || save.boosters.extraSlot > 0 || save.coins >= BOOSTER_COSTS.extraSlot);
  const canClaw = save.settings.zenUnlimited || save.boosters.claw > 0 || save.coins >= BOOSTER_COSTS.claw;

  btnLoseExtraSlot.classList.toggle('hidden', !canExtraSlot);
  btnLoseClaw.classList.toggle('hidden', !canClaw);
  modalLose.classList.remove('hidden');
}

function drawArtworkPreview(targetCanvas: HTMLCanvasElement, bp: LevelBlueprint): void {
  const pctx = targetCanvas.getContext('2d');
  if (!pctx) return;
  const w = targetCanvas.width;
  const h = targetCanvas.height;
  pctx.clearRect(0, 0, w, h);
  pctx.fillStyle = '#F3ECE2';
  pctx.fillRect(0, 0, w, h);

  const rows = bp.art.length;
  const cols = Math.max(...bp.art.map((l) => l.length));
  const pad = Math.max(4, Math.round(w * 0.08));
  const cell = Math.floor((Math.min(w, h) - pad * 2) / Math.max(rows, cols));
  const ox = Math.round((w - cell * cols) / 2);
  const oy = Math.round((h - cell * rows) / 2);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = bp.art[r][c];
      if (!ch || !isValidColorKey(ch)) continue;
      const pal = PALETTE[ch];
      const x = ox + c * cell;
      const y = oy + r * cell;
      const g = Math.max(0.5, cell * 0.08);
      pctx.fillStyle = pal.side;
      pctx.fillRect(x + g, y + g + 1, cell - g * 2, cell - g * 2);
      pctx.fillStyle = pal.top;
      pctx.fillRect(x + g, y + g, cell - g * 2, Math.max(1, cell - g * 2 - 1.5));
    }
  }
}

let activeGalleryChapterId = 'ch1';

function renderGalleryChapter(chapterId: string): void {
  activeGalleryChapterId = chapterId;
  const chapter = LEVEL_CHAPTERS.find((c) => c.id === chapterId) ?? LEVEL_CHAPTERS[0];

  galleryTabs.innerHTML = '';
  for (const ch of LEVEL_CHAPTERS) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.role = 'tab';
    tab.className = 'gallery-tab';
    if (ch.id === chapter.id) tab.classList.add('active');
    tab.textContent = ch.label;
    tab.setAttribute('aria-selected', String(ch.id === chapter.id));
    tab.addEventListener('click', () => renderGalleryChapter(ch.id));
    galleryTabs.appendChild(tab);
  }

  const chapterCompleted = save.completedLevels.filter(
    (lv) => lv >= chapter.start && lv <= chapter.end
  ).length;
  const chapterCount = chapter.end - chapter.start + 1;
  galleryChapterCaption.textContent = `${chapter.subtitle} (${chapterCompleted}/${chapterCount})`;

  galleryGrid.innerHTML = '';
  const slice = LEVEL_BLUEPRINTS.filter((bp) => bp.level >= chapter.start && bp.level <= chapter.end);

  for (const bp of slice) {
    const completed = save.completedLevels.includes(bp.level);
    const isCurrent = bp.level === engine.level.blueprint.level;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gallery-tile';
    if (completed) btn.classList.add('completed');
    if (isCurrent) btn.classList.add('current');
    if (bp.tier === 'hard') btn.classList.add('tier-hard-card');
    if (bp.tier === 'super') btn.classList.add('tier-super-card');

    const thumb = document.createElement('canvas');
    thumb.width = 96;
    thumb.height = 96;
    thumb.className = 'gallery-thumb';
    drawArtworkPreview(thumb, bp);

    const lvSpan = document.createElement('span');
    lvSpan.className = 'gallery-lv';
    lvSpan.textContent = `Lv.${bp.level}${bp.tier === 'hard' ? ' ★' : bp.tier === 'super' ? ' ★★' : ''}`;

    const nameSpan = document.createElement('span');
    nameSpan.className = 'gallery-name';
    nameSpan.textContent = bp.title;

    btn.appendChild(thumb);
    btn.appendChild(lvSpan);
    btn.appendChild(nameSpan);

    if (completed) {
      const check = document.createElement('span');
      check.className = 'gallery-badge';
      check.textContent = '✓';
      btn.appendChild(check);
    }

    btn.addEventListener('click', () => {
      audio.unlock();
      startLevel(bp.level);
    });

    galleryGrid.appendChild(btn);
  }
  galleryGrid.scrollTop = 0;
}

function openGallery(): void {
  hideAllModals();
  galleryProgress.textContent = `Completed ${save.completedLevels.length} / ${TOTAL_LEVELS} pixel artworks`;
  const curLv = engine.level.blueprint.level;
  const curChapter = LEVEL_CHAPTERS.find((c) => curLv >= c.start && curLv <= c.end);
  renderGalleryChapter(curChapter?.id ?? activeGalleryChapterId);
  modalGallery.classList.remove('hidden');
}

// ==================== INPUT EVENTS ====================

canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  engine.handleTap(x, y);
});

btnSpeed.addEventListener('click', () => {
  audio.unlock();
  engine.toggleSpeed();
  audio.playBoxTap(false);
});

btnPause.addEventListener('click', () => {
  audio.unlock();
  syncHud();
  modalPause.classList.remove('hidden');
});

btnResume.addEventListener('click', () => {
  hideAllModals();
});

btnRestart.addEventListener('click', () => {
  startLevel(engine.level.blueprint.level);
});

btnOpenGallery.addEventListener('click', () => {
  openGallery();
});

btnCloseGallery.addEventListener('click', () => {
  hideAllModals();
});

btnCancelBooster.addEventListener('click', () => {
  engine.cancelBoosterMode();
});

toggleSfx.addEventListener('click', () => {
  save.settings.sfx = !save.settings.sfx;
  audio.configure(save.settings.sfx, save.settings.music, save.settings.haptics);
  audio.unlock();
  persistSave(save);
  syncHud();
});

toggleMusic.addEventListener('click', () => {
  save.settings.music = !save.settings.music;
  audio.configure(save.settings.sfx, save.settings.music, save.settings.haptics);
  audio.unlock();
  persistSave(save);
  syncHud();
});

toggleHaptics.addEventListener('click', () => {
  save.settings.haptics = !save.settings.haptics;
  audio.configure(save.settings.sfx, save.settings.music, save.settings.haptics);
  persistSave(save);
  syncHud();
});

toggleZen.addEventListener('click', () => {
  save.settings.zenUnlimited = !save.settings.zenUnlimited;
  persistSave(save);
  syncHud();
  showToast(save.settings.zenUnlimited ? 'Zen Mode ON: All boosters unlocked & unlimited!' : 'Zen Mode OFF');
});

btnNextLevel.addEventListener('click', () => {
  const next = engine.level.blueprint.level < TOTAL_LEVELS ? engine.level.blueprint.level + 1 : 1;
  startLevel(next);
});

btnWinReplay.addEventListener('click', () => {
  startLevel(engine.level.blueprint.level);
});

btnLoseExtraSlot.addEventListener('click', () => {
  hideAllModals();
  engine.phase = 'playing';
  tryUseBooster('extraSlot');
});

btnLoseClaw.addEventListener('click', () => {
  hideAllModals();
  engine.phase = 'playing';
  tryUseBooster('claw');
});

btnLoseRestart.addEventListener('click', () => {
  startLevel(engine.level.blueprint.level);
});

function tryUseBooster(type: BoosterType): void {
  audio.unlock();
  const effectiveLevel = Math.max(save.highestLevel, engine.level.blueprint.level);
  if (!save.settings.zenUnlimited && effectiveLevel < BOOSTER_UNLOCK_LEVELS[type]) {
    showToast(`Unlocks at Level ${BOOSTER_UNLOCK_LEVELS[type]}!`);
    audio.playBump();
    return;
  }

  // Check stock or coin purchase
  if (!save.settings.zenUnlimited && save.boosters[type] <= 0) {
    if (save.coins < BOOSTER_COSTS[type]) {
      showToast(`Need ${BOOSTER_COSTS[type]} coins (or enable Zen Boosters in Pause menu)!`);
      audio.playBump();
      return;
    }
  }

  const consumedImmediately = engine.activateBooster(type);
  if (consumedImmediately && !save.settings.zenUnlimited) {
    if (save.boosters[type] > 0) {
      save.boosters[type]--;
    } else {
      save.coins -= BOOSTER_COSTS[type];
    }
    persistSave(save);
    syncHud();
  }
}

(Object.keys(boosterButtons) as BoosterType[]).forEach((type) => {
  boosterButtons[type].addEventListener('click', () => tryUseBooster(type));
});

// Close modals on backdrop click (Pause & Gallery only)
modalPause.addEventListener('click', (e) => {
  if (e.target === modalPause) hideAllModals();
});
modalGallery.addEventListener('click', (e) => {
  if (e.target === modalGallery) hideAllModals();
});

document.addEventListener('visibilitychange', () => {
  audio.setDocumentVisible(!document.hidden);
});

// ==================== MAIN 60FPS LOOP ====================

let lastTime = performance.now();
function loop(now: number): void {
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  engine.update(dt);
  renderer.render(engine);
  requestAnimationFrame(loop);
}

// Register offline PWA service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Boot into saved level!
startLevel(save.currentLevel);
requestAnimationFrame(loop);
