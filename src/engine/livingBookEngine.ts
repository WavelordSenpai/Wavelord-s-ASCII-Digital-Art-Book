import { drawOrnateCover } from './book';
import { CHAPTERS } from './chapters';
import { ASCII_GAMMA, CONFIG, H, RAMP, STORAGE_CHAPTER_KEY, W } from './config';
import { getSprites } from './sprites';
import type { CameraState, DrawCtx, EngineCallbacks, LanternMark } from './types';
import { drawCozyCastleWorld, drawNeoKyotoWorld, drawPrologueWorld, drawSiegeWorld } from './worlds/earlyWorlds';
import {
  drawDesertOasisWorld,
  drawLanternFestivalWorld,
  drawSkyIslandsWorld,
  drawSnowVillageWorld,
  drawUnderwaterWorld,
  drawVoidWorld,
} from './worlds/lateWorlds';
import { drawTempleWorld } from './worlds/temple';

const clamp = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (a: number, b: number, t: number): number => {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const rnd = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export class LivingBookEngine {
  private view: HTMLCanvasElement;
  private out: CanvasRenderingContext2D;
  private stage: HTMLElement;
  private src: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  private sprites = getSprites();
  private callbacks: EngineCallbacks;

  private rafId = 0;
  private destroyed = false;

  private cols = CONFIG.asciiCols;
  private rows = Math.round(CONFIG.asciiCols * (H / W));
  private cw = 6;
  private ch = 6;
  private atlas = new Map<string, HTMLCanvasElement>();

  private marks: LanternMark[] = [];
  private cam: CameraState = { z: 1, x: 360, y: 450 };

  private chapterId = 1;
  private isOpen = false;
  private coverHovered = false;
  private introMode = true;
  private startMs: number | null = null;
  private openAnimMs: number | null = null;

  // Book TURN transition (0.5s ink fade + smooth top-to-bottom reveal)
  private transitionMs: number | null = null;
  private revealMs: number | null = null;

  private lastFrameMs = 0;
  private frameIndex = 0;
  private fpsFrameCount = 0;
  private fps = 60;
  private lastFpsCheck = performance.now();
  private grainX = 0;
  private grainY = 0;

  private lastTickerKey = '';
  private lastDialogueLen = -1;

  constructor(view: HTMLCanvasElement, stage: HTMLElement, callbacks: EngineCallbacks) {
    this.view = view;
    this.out = view.getContext('2d')!;
    this.stage = stage;
    this.callbacks = callbacks;

    this.src = document.createElement('canvas');
    this.g = this.src.getContext('2d', { willReadFrequently: true })!;

    try {
      const saved = Number(localStorage.getItem(STORAGE_CHAPTER_KEY));
      if (!Number.isNaN(saved) && saved >= 0 && saved < CHAPTERS.length) {
        this.chapterId = saved;
      }
    } catch {
      // Ignore storage restrictions
    }

    this.resize();
    this.callbacks.onStateChange?.(this.isOpen, this.chapterId);
    this.emitDialogue(0);
    this.emitTicker(0);

    this.view.addEventListener('pointerenter', this.handlePointerEnter);
    this.view.addEventListener('pointerleave', this.handlePointerLeave);
    this.view.addEventListener('click', this.handleCanvasClick);
    window.addEventListener('resize', this.handleResize);

    this.rafId = requestAnimationFrame(this.loop);
  }

  private handlePointerEnter = (): void => {
    this.coverHovered = true;
  };

  private handlePointerLeave = (): void => {
    this.coverHovered = false;
  };

  private handleCanvasClick = (): void => {
    if (!this.isOpen) {
      this.openBook();
    }
  };

  private handleResize = (): void => {
    this.resize();
  };

  public destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    this.view.removeEventListener('pointerenter', this.handlePointerEnter);
    this.view.removeEventListener('pointerleave', this.handlePointerLeave);
    this.view.removeEventListener('click', this.handleCanvasClick);
    window.removeEventListener('resize', this.handleResize);
  }

  public setDensity(cols: number): void {
    CONFIG.asciiCols = Math.max(70, Math.min(220, Math.round(cols)));
    this.cols = CONFIG.asciiCols;
    this.resize();
  }

  public openBook(): void {
    const now = performance.now();
    this.isOpen = true;
    this.openAnimMs = now;
    this.startMs = now;
    this.introMode = this.chapterId === 1;
    this.revealMs = this.chapterId === 1 ? null : now;
    this.lastTickerKey = '';
    this.lastDialogueLen = -1;
    this.callbacks.onStateChange?.(true, this.chapterId);
  }

  public replay(): void {
    const now = performance.now();
    this.isOpen = true;
    this.openAnimMs = now - 1600;
    this.startMs = now;
    this.introMode = this.chapterId === 1;
    this.transitionMs = this.chapterId === 1 ? null : now;
    this.revealMs = this.chapterId === 1 ? null : now;
    this.lastTickerKey = '';
    this.lastDialogueLen = -1;
    this.callbacks.onStateChange?.(true, this.chapterId);
  }

  public selectChapter(id: number): void {
    const safeId = ((id % CHAPTERS.length) + CHAPTERS.length) % CHAPTERS.length;
    const now = performance.now();
    this.chapterId = safeId;
    try {
      localStorage.setItem(STORAGE_CHAPTER_KEY, String(safeId));
    } catch {
      // Ignore storage restrictions
    }

    if (!this.isOpen) {
      this.isOpen = true;
      this.openAnimMs = now;
    }

    // Smooth book turn + 0.5s ink fade + top-to-bottom progressive world reveal
    this.introMode = false;
    this.startMs = now;
    this.transitionMs = now;
    this.revealMs = now;
    this.lastTickerKey = '';
    this.lastDialogueLen = -1;
    this.callbacks.onStateChange?.(true, this.chapterId);
  }

  public nextChapter(): void {
    this.selectChapter(this.chapterId + 1);
  }

  public prevChapter(): void {
    this.selectChapter(this.chapterId - 1);
  }

  public resize(): void {
    const w = Math.min(this.stage.clientWidth || 540, (this.stage.clientHeight || 680) * (W / H));
    const safeW = Math.max(120, w);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.view.style.width = `${safeW}px`;
    this.view.style.height = `${safeW * (H / W)}px`;
    this.view.width = Math.max(1, Math.round(safeW * dpr));
    this.view.height = Math.max(1, Math.round(safeW * (H / W) * dpr));

    this.cols = CONFIG.asciiCols;
    this.rows = Math.round(this.cols * (H / W));
    this.src.width = this.cols;
    this.src.height = this.rows;
    this.cw = this.view.width / this.cols;
    this.ch = this.view.height / this.rows;
    this.atlas.clear();
  }

  private createDrawCtx(): DrawCtx {
    const g = this.g;
    const sprites = this.sprites;

    const shape = (pts: Array<[number, number]>, fill: string): void => {
      g.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
        else g.lineTo(pts[i][0], pts[i][1]);
      }
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    };

    const line = (x1: number, y1: number, x2: number, y2: number, c: string, w: number): void => {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke();
    };

    const glow = (
      x: number,
      y: number,
      r: number,
      color: 'amber' | 'core' | 'cyan' | 'magenta' | 'crimson' | 'violet',
      a: number
    ): void => {
      if (a <= 0.005) return;
      let sprite: HTMLCanvasElement;
      if (color === 'core') sprite = sprites.glowCore;
      else if (color === 'cyan') sprite = sprites.glowCyan;
      else if (color === 'magenta') sprite = sprites.glowMagenta;
      else if (color === 'crimson') sprite = sprites.glowCrimson;
      else if (color === 'violet') sprite = sprites.glowViolet;
      else sprite = r < 40 ? sprites.glowSmall : r < 95 ? sprites.glowMedium : sprites.glowLarge;

      g.globalAlpha = a;
      g.drawImage(sprite, x - r, y - r, r * 2, r * 2);
      g.globalAlpha = 1;
    };

    // Double-layered glow: large soft amber halo + small hot white-yellow core
    const lanternGlow = (x: number, y: number, r: number, a: number): void => {
      glow(x, y, r, 'amber', a);
      glow(x, y, r * 0.42, 'core', a * 0.72);
    };

    const shadow = (x: number, y: number, rx: number, ry: number, a: number): void => {
      if (a <= 0.005) return;
      g.globalAlpha = a;
      g.drawImage(sprites.shadowEllipse, x - rx, y - ry, rx * 2, ry * 2);
      g.globalAlpha = 1;
    };

    // Mixed-size twinkling stars: 1px, 2px, and a few 3px with cross sparkle (cheap fillRect + 2 lines)
    const stars = (t: number, count: number, maxY = 560, parallaxX = 0, color = '#e9e4d4'): void => {
      for (let i = 0; i < count; i++) {
        const sx = (rnd(i + 200) * 720 + parallaxX + 720) % 720;
        const sy = rnd(i + 300) * maxY;
        const tw = 0.25 + 0.7 * Math.abs(Math.sin(t * (0.7 + (i % 5) * 0.35) + i * 1.9));
        g.globalAlpha = tw;
        g.fillStyle = color;
        if (i % 9 === 0) {
          g.fillRect(sx - 1.5, sy - 1.5, 3, 3);
          g.strokeStyle = color;
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(sx - 7, sy);
          g.lineTo(sx + 7, sy);
          g.moveTo(sx, sy - 7);
          g.lineTo(sx, sy + 7);
          g.stroke();
        } else if (i % 3 === 0) {
          g.fillRect(sx, sy, 2.5, 2.5);
        } else {
          g.fillRect(sx, sy, 1.5, 1.5);
        }
      }
      g.globalAlpha = 1;
    };

    return {
      g,
      sprites,
      marks: this.marks,
      cam: this.cam,
      shape,
      line,
      glow,
      lanternGlow,
      shadow,
      stars,
      ease,
      clamp,
      rnd,
    };
  }

  private renderWorld(t: number): void {
    this.marks.length = 0;

    if (this.chapterId === 1 && this.introMode) {
      const open = ease(0.3, 4.2, t);
      const push = ease(0, 36, t);
      this.cam = { z: 0.9 + 0.2 * push, x: 500 - 140 * open, y: 505 - 35 * push };
    } else {
      this.cam = { z: 1, x: 360, y: 450 };
    }

    const g = this.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.scale(this.cols / W, this.rows / H);
    g.translate(W / 2, H / 2);
    g.scale(this.cam.z, this.cam.z);
    g.translate(-this.cam.x, -this.cam.y);

    const ctx = this.createDrawCtx();
    switch (this.chapterId) {
      case 0:
        drawPrologueWorld(ctx, t);
        break;
      case 1:
        drawTempleWorld(ctx, t, this.introMode);
        break;
      case 2:
        drawNeoKyotoWorld(ctx, t);
        break;
      case 3:
        drawSiegeWorld(ctx, t);
        break;
      case 4:
        drawCozyCastleWorld(ctx, t);
        break;
      case 5:
        drawUnderwaterWorld(ctx, t);
        break;
      case 6:
        drawVoidWorld(ctx, t);
        break;
      case 7:
        drawLanternFestivalWorld(ctx, t);
        break;
      case 8:
        drawSnowVillageWorld(ctx, t);
        break;
      case 9:
        drawDesertOasisWorld(ctx, t);
        break;
      case 10:
        drawSkyIslandsWorld(ctx, t);
        break;
      default:
        drawTempleWorld(ctx, t, false);
    }
  }

  private getGlyph(c: string, color: string): HTMLCanvasElement {
    const key = c + color;
    let s = this.atlas.get(key);
    if (!s) {
      s = document.createElement('canvas');
      s.width = Math.max(2, Math.ceil(this.cw * 1.32));
      s.height = Math.max(2, Math.ceil(this.ch * 1.32));
      const x = s.getContext('2d')!;
      x.font = `700 ${Math.max(this.cw, this.ch) * 1.32}px monospace`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillStyle = color;
      x.fillText(c, s.width / 2, s.height / 2);
      this.atlas.set(key, s);
      if (this.atlas.size > 6000) this.atlas.clear();
    }
    return s;
  }

  private asciiPass(now: number): void {
    const out = this.out;
    const w = this.view.width;
    const h = this.view.height;
    const d = this.g.getImageData(0, 0, this.cols, this.rows).data;

    out.fillStyle = '#0b0d24';
    out.fillRect(0, 0, w, h);
    out.globalAlpha = 0.44;
    out.drawImage(this.src, 0, 0, w, h);
    out.globalAlpha = 1;

    // Top-to-bottom living render sweep after switching chapters
    const revealRows =
      this.revealMs === null
        ? this.rows
        : Math.min(this.rows, Math.floor(ease(0, 0.9, (now - this.revealMs) / 1000) * this.rows));

    // Skip every 2nd row if FPS drops below 40
    const step = this.fps < 40 ? 2 : 1;
    const rampLen = RAMP.length;

    for (let y = 0; y < revealRows; y += step) {
      for (let x = 0; x < this.cols; x++) {
        const i = (y * this.cols + x) * 4;
        const r = d[i];
        const gr = d[i + 1];
        const b = d[i + 2];
        const lum = (0.3 * r + 0.55 * gr + 0.15 * b) / 255;
        if (lum < 0.065) continue;

        let c = RAMP[Math.min(rampLen - 1, Math.floor(Math.pow(lum, ASCII_GAMMA) * rampLen))];
        const water = (b > 135 && b > r * 1.55) || (r > 190 && gr > 190 && b > 180 && b <= r + 5);
        if (water) c = (x + y) % 3 ? '~' : '≈';

        // Keep gold luminous gold (boost warm gold channel slightly for lantern/trim pixels)
        const isGold = r > 145 && gr > 100 && b < 140 && r > b * 1.4;
        const rr = isGold ? Math.min(255, Math.round((r * 1.32 + 22) / 24) * 24) : Math.min(255, Math.round((r * 1.24 + 16) / 24) * 24);
        const gg = isGold ? Math.min(255, Math.round((gr * 1.28 + 18) / 24) * 24) : Math.min(255, Math.round((gr * 1.24 + 16) / 24) * 24);
        const bb = isGold ? Math.min(255, Math.round((b * 0.96 + 8) / 24) * 24) : Math.min(255, Math.round((b * 1.24 + 16) / 24) * 24);

        out.drawImage(this.getGlyph(c, `rgb(${rr},${gg},${bb})`), x * this.cw - this.cw * 0.15, y * this.ch - this.ch * 0.15);
      }
    }

    // Glowing gold scan bar during top-to-bottom chapter reveal
    if (revealRows < this.rows) {
      const scanY = revealRows * this.ch;
      out.fillStyle = 'rgba(255, 199, 102, 0.85)';
      out.fillRect(0, scanY - 2, w, 4);
      out.fillStyle = 'rgba(11, 13, 36, 0.88)';
      out.fillRect(0, scanY + 2, w, h - scanY);
    }

    // Crisp kanji overlay marks (lantern 影 / 波, neon kanji, void 影)
    const k = w / W;
    out.textAlign = 'center';
    out.textBaseline = 'middle';
    for (const m of this.marks) {
      const screenY = ((m.y - this.cam.y) * this.cam.z + H / 2) * k;
      if (revealRows < this.rows && screenY > revealRows * this.ch) continue;
      out.globalAlpha = clamp(m.a);
      out.font = `900 ${m.s * this.cam.z * k}px serif`;
      out.fillStyle = m.color || '#4a1606';
      out.fillText(m.c, ((m.x - this.cam.x) * this.cam.z + W / 2) * k, screenY);
    }
    out.globalAlpha = 1;

    // Subtle film grain shifted every 4 frames
    if (this.frameIndex % 4 === 0) {
      this.grainX = Math.floor(Math.random() * 128);
      this.grainY = Math.floor(Math.random() * 128);
    }
    out.globalAlpha = 0.2;
    for (let gy = -this.grainY; gy < h; gy += 128) {
      for (let gx = -this.grainX; gx < w; gx += 128) {
        out.drawImage(this.sprites.grain, gx, gy);
      }
    }
    out.globalAlpha = 1;

    // Subtle pre-rendered vignette for rich film depth
    out.drawImage(this.sprites.vignette, 0, 0, w, h);

    // Book TURN ink fade transition (0.5s) when changing chapters
    if (this.transitionMs !== null) {
      const dt = (now - this.transitionMs) / 1000;
      if (dt < 0.55) {
        const u = dt / 0.55;
        const fade = Math.sin(u * Math.PI);
        out.fillStyle = `rgba(9, 11, 29, ${fade * 0.72})`;
        out.fillRect(0, 0, w, h);
        // Sweeping gold page-turn seam line moving right to left
        const seamX = w * (1 - u);
        out.fillStyle = `rgba(255, 199, 102, ${fade * 0.65})`;
        out.fillRect(seamX - 2, 0, 4, h);
      } else {
        this.transitionMs = null;
      }
    }
  }

  private emitTicker(t: number): void {
    const ch = CHAPTERS[this.chapterId];
    const lines = ch.ticker;
    const cycleSec = 18;
    const p = (t % cycleSec) / cycleSec;
    const at = p * lines.length;
    const activeIdx = Math.min(lines.length - 1, Math.floor(at));
    const frac = at - activeIdx;
    const typed = Math.max(1, Math.floor(lines[activeIdx].length * Math.min(1, frac * 1.45)));
    const key = `${this.chapterId}:${activeIdx}:${typed}`;
    if (key === this.lastTickerKey) return;
    this.lastTickerKey = key;

    const progress = this.introMode && this.chapterId === 1 ? clamp(t / 36) : p;
    this.callbacks.onTicker?.(
      `world_${String(this.chapterId).padStart(2, '0')}.render`,
      activeIdx + 1,
      progress,
      lines,
      activeIdx,
      typed
    );
  }

  private emitDialogue(t: number): void {
    const text = CHAPTERS[this.chapterId].dialogue;
    const visible = this.isOpen ? Math.min(text.length, Math.floor(t * 28)) : text.length;
    if (visible === this.lastDialogueLen) return;
    this.lastDialogueLen = visible;
    this.callbacks.onDialogue?.(text, visible);
  }

  private loop = (now: number): void => {
    if (this.destroyed) return;
    this.rafId = requestAnimationFrame(this.loop);

    // 60 FPS cap (16.6ms) — fixed from old 32ms lag cap!
    if (now - this.lastFrameMs < 1000 / CONFIG.targetFPS) return;
    this.lastFrameMs = now;
    this.frameIndex++;

    // FPS counter + auto-quality scaler
    this.fpsFrameCount++;
    if (now - this.lastFpsCheck > 500) {
      this.fps = Math.round((this.fpsFrameCount * 1000) / (now - this.lastFpsCheck));
      this.fpsFrameCount = 0;
      this.lastFpsCheck = now;
      if (CONFIG.autoQuality && this.fps < 40 && this.cols > 80) {
        this.cols = Math.max(80, this.cols - 20);
        CONFIG.asciiCols = this.cols;
        this.resize();
      }
      this.callbacks.onFps?.(this.fps, this.cols);
    }

    const t = this.startMs === null ? 0 : Math.max(0, (now - this.startMs) / 1000);
    const ambientSec = now / 1000;

    if (this.isOpen) {
      this.renderWorld(t);
      this.asciiPass(now);
      // Draw pulling-away ornate cover during the first 1.2s of opening
      if (this.openAnimMs !== null) {
        const openU = ease(0, 1.15, (now - this.openAnimMs) / 1000);
        if (openU < 1) {
          drawOrnateCover(this.out, this.view.width, this.view.height, this.sprites, ambientSec, openU, this.coverHovered);
        } else {
          this.openAnimMs = null;
        }
      }
      this.emitTicker(t);
      this.emitDialogue(t);
    } else {
      // Render serene night preview behind the 85%-width ornate closed cover
      this.out.fillStyle = '#0b0d24';
      this.out.fillRect(0, 0, this.view.width, this.view.height);
      drawOrnateCover(this.out, this.view.width, this.view.height, this.sprites, ambientSec, 0, this.coverHovered);
      this.emitTicker(ambientSec * 0.4);
    }
  };
}
