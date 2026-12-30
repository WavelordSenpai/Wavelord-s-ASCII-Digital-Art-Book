import { ANIM, AsciiBuffer, MAT, mix, rnd, TAU } from '../bookBuilder';

// Crisp 7x7 ASCII Kanji bitmaps so focal kanji (波, 影, 炎, 火, 灯, 雪, 泉, 空)
// render purely from tiny glowing ASCII characters — never square sprite blocks!
const KANJI_GRIDS: Record<string, string[]> = {
  // 波 Nami (Wave)
  nami: [
    '.#..#..',
    '#..####',
    '..#.#.#',
    '.#.#..#',
    '..#####',
    '#..#.#.',
    '.#..#.#',
  ],
  // 影 Kage (Shadow)
  kage: [
    '.###..#',
    '.#.#.#.',
    '.###..#',
    '#####.#',
    '..#..#.',
    '.#.#.#.',
    '#..#...',
  ],
  // 炎 Flame (Siege / Forge)
  flame: [
    '...#...',
    '.#.#.#.',
    '..###..',
    '...#...',
    '.#.#.#.',
    '..###..',
    '#.....#',
  ],
  // 火 Fire (Hearth)
  fire: [
    '...#...',
    '#..#..#',
    '.#.#.#.',
    '...#...',
    '..#.#..',
    '.#...#.',
    '#.....#',
  ],
  // 灯 Lantern
  lantern: [
    '.#..###',
    '#.#..#.',
    '###..#.',
    '.#...#.',
    '.#...#.',
    '#.#..#.',
    '...###.',
  ],
  // 雪 Snow
  snow: [
    '.#####.',
    '...#...',
    '.#####.',
    '#..#..#',
    '.#####.',
    '.....#.',
    '.#####.',
  ],
  // 泉 Oasis Spring
  oasis: [
    '...#...',
    '.#####.',
    '.#...#.',
    '.#####.',
    '...#...',
    '.#.#.#.',
    '#..#..#',
  ],
  // 空 Sky
  sky: [
    '...#...',
    '.#####.',
    '#.#.#.#',
    '...#...',
    '.#####.',
    '...#...',
    '.#####.',
  ],
};

export type KanjiKey = keyof typeof KANJI_GRIDS;

export function addAsciiKanji(
  buf: AsciiBuffer,
  key: KanjiKey,
  cx: number,
  cy: number,
  cz: number,
  scale = 0.55,
  colorHex = 0xffe49c,
  birth = 5.2
): void {
  const grid = KANJI_GRIDS[key] ?? KANJI_GRIDS.nami;
  const rows = grid.length;
  const cols = grid[0].length;
  const step = (scale / cols) * 1.15;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== '#') continue;
      const x = cx + (c - (cols - 1) * 0.5) * step;
      const y = cy + ((rows - 1) * 0.5 - r) * step;
      buf.markHex(
        x,
        y,
        cz,
        0, 0.25, 0.96,
        colorHex,
        0.92,
        MAT.FLAME,
        ANIM.FLAME,
        birth + c * 0.04,
        0.65,
        cx, cy, cz,
        0.48,
        0.95,
        rnd(r * 19 + c * 37),
        0.2
      );
    }
  }
}

// Cohesive 10-letter floating paper lantern rising slowly as one intact lantern
export function addFloatingAsciiLantern(
  buf: AsciiBuffer,
  cx: number,
  cy: number,
  cz: number,
  scale: number,
  birth: number,
  seedPhase: number,
  bodyHex = 0xff9b38
): void {
  const r = 0.09 * scale;
  const h = 0.16 * scale;
  const sSeed = seedPhase - Math.floor(seedPhase);

  // Lower & upper lantern rings (8 letters)
  for (let row = 0; row < 2; row++) {
    const py = cy + (row === 0 ? -0.4 : 0.4) * h;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + row * 0.4;
      buf.markHex(
        cx + Math.cos(a) * r,
        py,
        cz + Math.sin(a) * r,
        Math.cos(a), 0.15, Math.sin(a),
        row === 0 ? bodyHex : 0xffdf7a,
        0.88,
        MAT.FLAME,
        ANIM.FALL_OR_FLOAT,
        birth,
        0.8,
        cx, cy, cz,
        0.46 * Math.max(0.85, scale),
        0.92,
        sSeed,
        2.0 // whole-unit float
      );
    }
  }
  // Top cap & warm glowing core
  buf.markHex(
    cx, cy + 0.72 * h, cz,
    0, 1, 0,
    0xd89b44, 0.86,
    MAT.GOLD, ANIM.FALL_OR_FLOAT,
    birth, 0.8, cx, cy, cz,
    0.42 * Math.max(0.85, scale), 0.9, sSeed, 2.0
  );
  buf.markHex(
    cx, cy, cz,
    0, 0.3, 0.95,
    0xfff3c2, 1.0,
    MAT.FLAME, ANIM.FALL_OR_FLOAT,
    birth, 0.8, cx, cy, cz,
    0.58 * Math.max(0.85, scale), 0.98, sSeed, 2.0
  );
}

// Crisp ASCII Kage silhouette standing/sitting with glowing rim & topknot
export function addPureAsciiKage(
  buf: AsciiBuffer,
  kx: number,
  ky: number,
  kz: number,
  scale: number,
  birth: number,
  robeHex = 0x16122e,
  rimHex = 0xffe090
): void {
  // Cloak / torso
  for (let iy = 0; iy < 7; iy++) {
    const v = iy / 6;
    const w = (v < 0.65 ? 0.13 : 0.085) * scale;
    const cols = 4;
    for (let ix = 0; ix < cols; ix++) {
      const u = ix / (cols - 1) - 0.5;
      const isRim = ix === 0 || ix === cols - 1;
      buf.markHex(
        kx + u * w * 2,
        ky + v * 0.34 * scale,
        kz + (isRim ? 0 : 0.02),
        u * 0.8, 0.25, 0.9,
        isRim ? rimHex : robeHex,
        isRim ? 0.92 : 0.68,
        isRim ? MAT.GOLD : MAT.BOTANICAL,
        ANIM.GROW_RADIAL,
        birth + v * 0.25,
        0.75,
        kx, ky, kz,
        0.44 * scale,
        0.96,
        rnd(iy * 23 + ix * 11)
      );
    }
  }
  // Head & topknot
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const r = 0.068 * scale;
    buf.markHex(
      kx + Math.cos(a) * r,
      ky + 0.4 * scale + Math.sin(a) * r,
      kz + 0.02,
      Math.cos(a), 0.3, 0.9,
      i % 4 === 0 ? rimHex : robeHex,
      0.88,
      i % 4 === 0 ? MAT.GOLD : MAT.BOTANICAL,
      ANIM.GROW_RADIAL,
      birth + 0.25,
      0.65,
      kx, ky, kz,
      0.44 * scale,
      0.96,
      rnd(i * 31)
    );
  }
  buf.markHex(
    kx + 0.02 * scale, ky + 0.5 * scale, kz + 0.02,
    0, 0.5, 0.86,
    rimHex, 0.92,
    MAT.GOLD, ANIM.GROW_RADIAL,
    birth + 0.3, 0.6, kx, ky, kz,
    0.42 * scale, 0.96, 0.42
  );
  // Crossed Katanas
  for (let s = -4; s <= 4; s++) {
    if (s === 0) continue;
    const d = s * 0.036 * scale;
    buf.markHex(
      kx + d, ky + (0.24 + s * 0.032) * scale, kz - 0.02,
      0.2, 0.4, 0.9,
      rimHex, 0.95,
      MAT.GOLD, ANIM.GROW_RADIAL,
      birth + 0.35, 0.6, kx, ky, kz,
      0.40 * scale, 0.94, rnd(s + 99)
    );
    buf.markHex(
      kx - d, ky + (0.24 + s * 0.032) * scale, kz - 0.02,
      -0.2, 0.4, 0.9,
      rimHex, 0.95,
      MAT.GOLD, ANIM.GROW_RADIAL,
      birth + 0.35, 0.6, kx, ky, kz,
      0.40 * scale, 0.94, rnd(s + 149)
    );
  }
}
