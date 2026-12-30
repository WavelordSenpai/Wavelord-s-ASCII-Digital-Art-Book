import * as THREE from 'three';

// 24 pre-rendered real ASCII characters + 8 bold serif focal kanji (8x4 grid = 32 slots, ZERO voxel blocks!)
// Brightness ramp requested:
//   Darkest:  '.'
//   Dark:     ':', ';'
//   Medium:   '+', '*', 'x'
//   Bright:   '%', '#', '@'
//   Brightest / Gold: '@' (bold heavy ink glyph, zero solid squares!)
export const ATLAS_COLS = 8;
export const ATLAS_ROWS = 4;

export const GLYPHS = [
  '.', ':', ';', '+', '*', 'x', '%', '#',
  '@', '~', '≈', '^', '|', '/', '=', 'o',
  '波', '影', '炎', '火', '灯', '雪', '泉', '空',
  '\\', '-', '_', '(', ')', 's', 'w', 'm',
] as const;

export const GLYPH_IDX = {
  DOT: 0,       // .  (darkest)
  COLON: 1,     // :  (dark)
  SEMI: 2,      // ;  (dark)
  PLUS: 3,      // +  (medium)
  STAR: 4,      // *  (medium)
  EX: 5,        // x  (medium)
  PERCENT: 6,   // %  (bright)
  HASH: 7,      // #  (bright)
  AT: 8,        // @  (brightest / gold & Kage silhouette)
  TILDE: 9,     // ~  (water / steam)
  WAVE: 10,     // ≈  (wave crest / foam)
  CARET: 11,    // ^  (roofs / pines / birds)
  BAR: 12,      // |  (rain / pillars / waterfalls)
  SLASH: 13,    // /
  EQ: 14,       // =
  OH: 15,       // o  (bubbles / embers)
  NAMI: 16,     // 波 (Prologue, Temple, Neo Kyoto, Underwater)
  KAGE: 17,     // 影 (Neo Kyoto, Void)
  FLAME: 18,    // 炎 (Siege)
  FIRE: 19,     // 火 (Cozy Castle)
  LANTERN: 20,  // 灯 (Lantern Festival)
  SNOW: 21,     // 雪 (Snow Village)
  OASIS: 22,    // 泉 (Desert Oasis)
  SKY: 23,      // 空 (Sky Islands)
  BSLASH: 24,   // \
  DASH: 25,     // -
  UNDER: 26,    // _
  LPAREN: 27,   // (
  RPAREN: 28,   // )
  LOWER_S: 29,  // s
  LOWER_W: 30,  // w
  LOWER_M: 31,  // m

  // Backwards-compatible semantic aliases — all map to REAL LETTERS, never voxel squares!
  SHADE1: 0,    // .
  SHADE2: 2,    // ;
  SHADE3: 6,    // %
  BLOCK: 7,     // #
  DIAMOND: 8,   // @
} as const;

export const PRE_RENDERED_GLYPH_COUNT = GLYPHS.length;

// Helper to pick an authentic ASCII character from the requested brightness ramp
export function rampGlyph(brightness: number, seed = 0): number {
  const b = Math.max(0, Math.min(1, brightness));
  if (b < 0.16) return GLYPH_IDX.DOT;
  if (b < 0.34) return seed % 2 === 0 ? GLYPH_IDX.COLON : GLYPH_IDX.SEMI;
  if (b < 0.56) {
    const r = Math.abs(Math.floor(seed * 7)) % 3;
    return r === 0 ? GLYPH_IDX.PLUS : r === 1 ? GLYPH_IDX.STAR : GLYPH_IDX.EX;
  }
  if (b < 0.80) return seed % 2 === 0 ? GLYPH_IDX.PERCENT : GLYPH_IDX.HASH;
  return GLYPH_IDX.AT;
}

export function createGlyphAtlasTexture(): THREE.CanvasTexture {
  const cell = 128;
  const width = cell * ATLAS_COLS;  // 1024
  const height = cell * ATLAS_ROWS; // 512
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Pre-render every single letter once via fillText (zero fillRect voxel blocks!)
  for (let i = 0; i < GLYPHS.length; i++) {
    const col = i % ATLAS_COLS;
    const row = Math.floor(i / ATLAS_COLS);
    const cx = col * cell + cell / 2;
    const cy = row * cell + cell / 2;
    const ch = GLYPHS[i];
    const isKanji = i >= 16 && i <= 23;

    if (isKanji) {
      ctx.font = `900 ${Math.round(cell * 0.82)}px "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", Georgia, serif`;
      ctx.fillText(ch, cx, cy + 3);
    } else if (ch === '.') {
      ctx.font = `900 ${Math.round(cell * 0.92)}px ui-monospace, "Cascadia Mono", Menlo, Consolas, monospace`;
      ctx.fillText(ch, cx, cy - 10);
    } else if (ch === ':' || ch === ';') {
      ctx.font = `900 ${Math.round(cell * 0.92)}px ui-monospace, "Cascadia Mono", Menlo, Consolas, monospace`;
      ctx.fillText(ch, cx, cy - 2);
    } else if (ch === '@') {
      // Extra bold ink weight so '@' reads crisply as gold highlights & Kage silhouette
      ctx.font = `900 ${Math.round(cell * 0.86)}px ui-monospace, "Cascadia Mono", Menlo, Consolas, monospace`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(ch, cx, cy + 1);
      ctx.fillText(ch, cx, cy + 1);
    } else if (ch === '#' || ch === '%') {
      ctx.font = `900 ${Math.round(cell * 0.88)}px ui-monospace, "Cascadia Mono", Menlo, Consolas, monospace`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(ch, cx, cy + 2);
      ctx.fillText(ch, cx, cy + 2);
    } else {
      ctx.font = `900 ${Math.round(cell * 0.88)}px ui-monospace, "Cascadia Mono", Menlo, Consolas, monospace`;
      ctx.fillText(ch, cx, cy + 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createHaloTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  const gr = ctx.createRadialGradient(half, half, 0, half, half, half);
  gr.addColorStop(0, 'rgba(255, 252, 228, 1.0)');
  gr.addColorStop(0.24, 'rgba(255, 198, 96, 0.72)');
  gr.addColorStop(0.56, 'rgba(255, 134, 34, 0.22)');
  gr.addColorStop(1, 'rgba(255, 92, 16, 0.0)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createStarFlareTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  const gr = ctx.createRadialGradient(half, half, 0, half, half, half * 0.62);
  gr.addColorStop(0, 'rgba(255, 255, 244, 1.0)');
  gr.addColorStop(0.22, 'rgba(255, 214, 118, 0.74)');
  gr.addColorStop(0.6, 'rgba(255, 162, 50, 0.16)');
  gr.addColorStop(1, 'rgba(255, 140, 32, 0.0)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, size, size);

  const drawSpike = (angle: number, len: number, width: number) => {
    ctx.save();
    ctx.translate(half, half);
    ctx.rotate(angle);
    const sg = ctx.createLinearGradient(-len, 0, len, 0);
    sg.addColorStop(0, 'rgba(255, 224, 132, 0)');
    sg.addColorStop(0.5, 'rgba(255, 252, 236, 1.0)');
    sg.addColorStop(1, 'rgba(255, 224, 132, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(-len, -width / 2, len * 2, width);
    ctx.restore();
  };
  drawSpike(0, 62, 5.2);
  drawSpike(Math.PI / 2, 62, 5.2);
  drawSpike(Math.PI / 4, 30, 2.4);
  drawSpike(-Math.PI / 4, 30, 2.4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  const gr = ctx.createRadialGradient(half, half, 12, half, half, half);
  gr.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
  gr.addColorStop(0.55, 'rgba(2, 2, 10, 0.62)');
  gr.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
