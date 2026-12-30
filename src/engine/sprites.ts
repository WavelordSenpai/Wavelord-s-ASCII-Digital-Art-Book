import { H, W } from './config';

export interface SpriteBank {
  glowSmall: HTMLCanvasElement;
  glowMedium: HTMLCanvasElement;
  glowLarge: HTMLCanvasElement;
  glowCore: HTMLCanvasElement;
  glowCyan: HTMLCanvasElement;
  glowMagenta: HTMLCanvasElement;
  glowCrimson: HTMLCanvasElement;
  glowViolet: HTMLCanvasElement;
  shadowEllipse: HTMLCanvasElement;
  vignette: HTMLCanvasElement;
  leather: HTMLCanvasElement;
  grain: HTMLCanvasElement;
}

function makeRadial(size: number, stops: Array<[number, string]>): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size / 2;
  const gr = ctx.createRadialGradient(half, half, 0, half, half, half);
  for (const [offset, color] of stops) {
    gr.addColorStop(offset, color);
  }
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function makeShadow(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 48;
  const ctx = c.getContext('2d')!;
  ctx.save();
  ctx.scale(1, 0.5);
  const gr = ctx.createRadialGradient(48, 48, 2, 48, 48, 46);
  gr.addColorStop(0, 'rgba(3, 4, 14, 0.72)');
  gr.addColorStop(0.55, 'rgba(3, 4, 14, 0.34)');
  gr.addColorStop(1, 'rgba(3, 4, 14, 0)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 96, 96);
  ctx.restore();
  return c;
}

function makeVignette(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const gr = ctx.createRadialGradient(W / 2, H / 2, W * 0.32, W / 2, H / 2, H * 0.66);
  gr.addColorStop(0, 'rgba(5, 6, 18, 0)');
  gr.addColorStop(0.7, 'rgba(5, 6, 18, 0.16)');
  gr.addColorStop(1, 'rgba(3, 4, 12, 0.62)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, W, H);
  return c;
}

function makeLeatherTexture(): HTMLCanvasElement {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1d235c';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 650; i++) {
    const s = Math.sin(i * 78.233 + 12.9898) * 43758.5453;
    const x = (s - Math.floor(s)) * size;
    const s2 = Math.sin(i * 39.425 + 91.7) * 29481.231;
    const y = (s2 - Math.floor(s2)) * size;
    const light = i % 2 === 0;
    ctx.fillStyle = light ? 'rgba(130, 148, 255, 0.045)' : 'rgba(6, 8, 26, 0.14)';
    ctx.fillRect(x, y, 2 + (i % 3), 1 + (i % 2));
  }
  return c;
}

function makeGrainTexture(): HTMLCanvasElement {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  for (let i = 0; i < 420; i++) {
    const s = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
    const x = (s - Math.floor(s)) * size;
    const s2 = Math.sin(i * 93.9898 + 17.3) * 19283.73;
    const y = (s2 - Math.floor(s2)) * size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 248, 224, 0.07)' : 'rgba(0, 0, 0, 0.09)';
    ctx.fillRect(x, y, 1, 1);
  }
  return c;
}

let cached: SpriteBank | null = null;

export function getSprites(): SpriteBank {
  if (cached) return cached;
  cached = {
    glowSmall: makeRadial(32, [
      [0, 'rgba(255, 200, 100, 0.92)'],
      [0.45, 'rgba(255, 165, 64, 0.36)'],
      [1, 'rgba(255, 140, 40, 0)'],
    ]),
    glowMedium: makeRadial(64, [
      [0, 'rgba(255, 185, 82, 0.88)'],
      [0.4, 'rgba(255, 155, 58, 0.34)'],
      [1, 'rgba(255, 140, 40, 0)'],
    ]),
    glowLarge: makeRadial(128, [
      [0, 'rgba(255, 190, 90, 0.72)'],
      [0.35, 'rgba(255, 150, 56, 0.28)'],
      [0.7, 'rgba(255, 120, 40, 0.09)'],
      [1, 'rgba(255, 110, 30, 0)'],
    ]),
    glowCore: makeRadial(48, [
      [0, 'rgba(255, 252, 232, 0.98)'],
      [0.3, 'rgba(255, 236, 170, 0.65)'],
      [0.7, 'rgba(255, 190, 90, 0.16)'],
      [1, 'rgba(255, 180, 60, 0)'],
    ]),
    glowCyan: makeRadial(64, [
      [0, 'rgba(130, 248, 255, 0.88)'],
      [0.42, 'rgba(0, 210, 245, 0.32)'],
      [1, 'rgba(0, 160, 220, 0)'],
    ]),
    glowMagenta: makeRadial(64, [
      [0, 'rgba(255, 120, 190, 0.86)'],
      [0.42, 'rgba(255, 50, 145, 0.30)'],
      [1, 'rgba(190, 20, 110, 0)'],
    ]),
    glowCrimson: makeRadial(64, [
      [0, 'rgba(255, 175, 92, 0.86)'],
      [0.45, 'rgba(220, 68, 42, 0.36)'],
      [1, 'rgba(160, 24, 24, 0)'],
    ]),
    glowViolet: makeRadial(96, [
      [0, 'rgba(138, 106, 172, 0.72)'],
      [0.45, 'rgba(54, 48, 116, 0.28)'],
      [1, 'rgba(11, 13, 36, 0)'],
    ]),
    shadowEllipse: makeShadow(),
    vignette: makeVignette(),
    leather: makeLeatherTexture(),
    grain: makeGrainTexture(),
  };
  return cached;
}
