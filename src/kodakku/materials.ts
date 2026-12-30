import { clamp01, mix, rnd } from './bookBuilder';

export type RGB = [number, number, number];

// Strict highlight ceiling (#E8D8A0 = [0.9098, 0.8471, 0.6275]) — NEVER pure white
export const MAX_IVORY: RGB = [0.9098, 0.8471, 0.6275];

export function capIvory(r: number, g: number, b: number): RGB {
  return [
    Math.min(MAX_IVORY[0], Math.max(0, r)),
    Math.min(MAX_IVORY[1], Math.max(0, g)),
    Math.min(MAX_IVORY[2], Math.max(0, b)),
  ];
}

export function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const k = clamp01(t);
  return capIvory(mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k));
}

export function scaleRgb(c: RGB, s: number): RGB {
  return capIvory(c[0] * s, c[1] * s, c[2] * s);
}

// =========================================================================
// 1. GOLD METAL: bronze() + fluting() + glint() + ruby() + sparkle()
// =========================================================================
export function bronze(shade = 0.55): RGB {
  // Deep cast bronze to warm burnished antique gold
  const deep: RGB = [0.19, 0.11, 0.03];
  const warm: RGB = [0.76, 0.53, 0.16];
  return mixRgb(deep, warm, clamp01(shade));
}

export function fluting(angle: number, ribs = 16): number {
  // Carved vertical/radial grooves producing crisp light-to-shadow modulation
  return 0.5 + 0.5 * Math.cos(angle * ribs);
}

export function glint(nx: number, ny: number, nz: number): number {
  // Sharp specular grazing highlight oriented toward sanctuary key light
  const lx = 0.55;
  const ly = 0.72;
  const lz = 0.42;
  const dot = Math.max(0, nx * lx + ny * ly + nz * lz);
  return Math.pow(dot, 5.5);
}

export function ruby(seed: number): RGB {
  // Deep pomegranate ruby with delicate facet pulse
  const facet = rnd(seed * 31.7) > 0.78 ? 1.15 : 0.78;
  return capIvory(0.68 * facet, 0.09 * facet, 0.16 * facet);
}

export function sparkle(seed: number, threshold = 0.94): number {
  return rnd(seed * 73.1 + 19.3) > threshold ? 1.0 : 0.0;
}

export function goldMetal(
  angle: number,
  nx: number,
  ny: number,
  nz: number,
  seed: number,
  ribs = 16
): RGB {
  const flute = fluting(angle, ribs);
  const g = glint(nx, ny, nz);
  const base = bronze(0.28 + 0.62 * flute);
  const withGlint = mixRgb(base, MAX_IVORY, g * 0.68);
  const sp = sparkle(seed, 0.96);
  return sp > 0 ? mixRgb(withGlint, MAX_IVORY, 0.55) : withGlint;
}

// =========================================================================
// 2. STONE MASONRY: steel() + marble() + patina() + flute()
// =========================================================================
export function steel(val: number): RGB {
  return mixRgb([0.11, 0.13, 0.18], [0.36, 0.41, 0.52], clamp01(val));
}

export function marble(u: number, v: number): RGB {
  const vein = Math.sin(u * 14.0 + Math.cos(v * 9.0) * 1.8) * 0.5 + 0.5;
  const stoneBase: RGB = [0.38, 0.34, 0.36];
  const stoneVein: RGB = [0.72, 0.67, 0.56];
  return mixRgb(stoneBase, stoneVein, Math.pow(vein, 3.0) * 0.65);
}

export function patina(u: number, v: number, seed: number): number {
  const n = Math.sin(u * 11.0 + v * 7.0) * 0.5 + 0.5;
  return clamp01(n * 0.6 + rnd(seed * 23.1) * 0.4);
}

export function flute(coord: number, bands = 10): number {
  return 0.62 + 0.38 * Math.sin(coord * Math.PI * bands);
}

export function weatheredStone(u: number, v: number, seed: number, isJoint = false): RGB {
  if (isJoint) return [0.16, 0.13, 0.15];
  const m = marble(u, v);
  const s = steel(0.35 + 0.5 * rnd(seed * 17));
  const pat = patina(u, v, seed);
  const f = flute(v, 8);
  const mixed = mixRgb(m, s, 0.28);
  const withMoss = mixRgb(mixed, [0.18, 0.42, 0.29], pat * 0.34);
  return scaleRgb(withMoss, f);
}

// =========================================================================
// 3. PAPER & CALLIGRAPHY: written() + letters() + flying()
// =========================================================================
export function written(u: number, v: number): number {
  const col = Math.floor(Math.abs(u) * 34);
  const row = Math.floor((v + 1) * 20);
  const wordGap = rnd(col * 89 + row * 397);
  return row % 2 === 0 && wordGap > 0.22 ? 1.0 : 0.0;
}

export function letters(seed: number, lampGlow: number): RGB {
  const ink: RGB = [0.22, 0.15, 0.09];
  const parchment: RGB = mixRgb([0.56, 0.44, 0.26], [0.84, 0.72, 0.48], lampGlow);
  return seed > 0.5 ? ink : parchment;
}

export function flying(seed: number): boolean {
  return rnd(seed * 113.7 + 7.1) > 0.968;
}

// =========================================================================
// 4. BOOK COVER & CLASP: braid() + petal() + gem() + seal()
// =========================================================================
export function braid(angle: number, strands = 12): number {
  return 0.5 + 0.5 * Math.cos(angle * strands);
}

export function petal(angle: number, lobes = 8): number {
  return Math.abs(Math.cos(angle * lobes * 0.5));
}

export function gem(distFrac: number): RGB {
  // Deep ocean sapphire transitioning to teal heart
  return mixRgb([0.10, 0.46, 0.84], [0.08, 0.72, 0.65], 1.0 - clamp01(distFrac));
}

export function seal(angle: number, ringIdx: number): number {
  return 0.17 + 0.055 * petal(angle, 8) + 0.032 * braid(angle + ringIdx * 0.52, 12);
}

// =========================================================================
// 5. MOON TEXTURE: lichen() + maria() + stamp() + ivory()
// =========================================================================
export function maria(u: number, v: number): number {
  // Large lunar dark basalt seas
  const m1 = Math.exp(-((u + 0.22) ** 2 + (v - 0.14) ** 2) * 5.2);
  const m2 = Math.exp(-((u - 0.28) ** 2 + (v + 0.18) ** 2) * 6.5);
  return clamp01(m1 * 0.82 + m2 * 0.68);
}

export function stamp(u: number, v: number, seed: number): number {
  // Tiny impact craters dotted across lunar highlands
  const c1 = Math.exp(-((u - 0.1) ** 2 + (v - 0.35) ** 2) * 28.0);
  const c2 = Math.exp(-((u + 0.36) ** 2 + (v + 0.22) ** 2) * 22.0);
  const c3 = rnd(Math.floor(u * 26) * 57 + Math.floor(v * 26) * 91) > 0.88 ? 0.55 : 0.0;
  return clamp01(c1 * 0.75 + c2 * 0.65 + c3 * 0.6 + rnd(seed) * 0.1);
}

export function lichen(seed: number): number {
  return 0.72 + 0.28 * rnd(seed * 41.3);
}

export function ivory(u: number, v: number, seed: number): RGB {
  const m = maria(u, v);
  const cr = stamp(u, v, seed);
  const l = lichen(seed);
  const lunarDark: RGB = [0.24, 0.22, 0.20];
  const lunarLight: RGB = [0.85, 0.77, 0.56];
  const tone = clamp01((1.0 - m * 0.68) * l - cr * 0.28);
  return mixRgb(lunarDark, lunarLight, tone);
}

// =========================================================================
// 6. GROWTH IN TURNS: plume() (turn1 -> turn2 -> turn3 -> turn4) & oBowl()
// =========================================================================
export function plumeTurn(
  s: number,
  spreadF: number,
  turnScale: number
): [number, number, number] {
  // 4 distinct harmonic curl turns so ribbon/smoke/wave unfolds gracefully along its spine
  const t1 = Math.sin(s * Math.PI * 1.15) * 0.38 * turnScale;
  const t2 = Math.cos(s * Math.PI * 2.4 + 0.6) * 0.26 * turnScale * s;
  const t3 = Math.sin(s * Math.PI * 4.2) * 0.14 * turnScale * s * s;
  const t4 = Math.cos(s * Math.PI * 6.5 + spreadF * 2.4) * 0.08 * s;

  const px = -0.04 + s * 1.32 + t1 - t3 * 0.5 + spreadF * (0.08 + s * 0.34);
  const py = 0.52 - Math.pow(s, 0.88) * 1.56 + t2 * 0.22 + t4 * 0.45;
  const pz = 0.46 + Math.sin(s * Math.PI * 0.85) * 0.54 + t3 + spreadF * (0.05 + s * 0.18);
  return [px, py, pz];
}

export function oBowlProfile(rad: number, ang: number): { yOffset: number; fluted: number; ridge: number } {
  const depth = -Math.sin(rad * Math.PI) * 0.055;
  const fluted = fluting(ang, 20);
  const ridge = rad > 0.86 ? 1.0 : 0.0;
  return { yOffset: depth + ridge * 0.032, fluted, ridge };
}
