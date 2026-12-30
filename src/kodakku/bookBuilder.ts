import {
  braid,
  bronze,
  fluting,
  flying,
  gem,
  glint,
  goldMetal,
  letters,
  mixRgb,
  ruby,
  scaleRgb,
  seal,
  written,
} from './materials';

export const TAU = Math.PI * 2;

export const MAT = {
  BOOK: 0,
  GOLD: 1,
  GEM: 2,
  SMOKE: 3,
  MOON: 4,
  GENIE: 5,
  GLASS: 6,
  BOTANICAL: 7,
  FLAME: 8,
} as const;

export const ANIM = {
  GROW_RADIAL: 0,
  PAGE_CURL: 1,
  STEM: 2,
  BLADE: 3,
  WHORL: 4,
  DOME_TOP_DOWN: 5,
  SMOKE: 6,
  FALL_OR_FLOAT: 7,
  FLAME: 8,
  ORBIT: 9,
} as const;

export interface GlowSpec {
  x: number;
  y: number;
  z: number;
  scale: number;
  r: number;
  g: number;
  b: number;
  birth: number;
  dur: number;
  intensity: number;
  kind: 0 | 1 | 2; // 0 = soft bloom, 1 = 4-pt flare, 2 = smoky mist aura
  flickerSpeed: number;
}

export interface SceneLighting {
  keyDir: [number, number, number];
  keyColor: [number, number, number];
  skyTint: [number, number, number];
  starIntensity: number;
  pointLight1: [number, number, number, number]; // x, y, z, intensity
  pointColor1: [number, number, number];
  pointLight2: [number, number, number, number];
  pointColor2: [number, number, number];
  lightBirth: [number, number];
}

export interface KodakkuSceneData {
  id: string;
  title: string;
  subtitle: string;
  duration: number;
  stages: Array<{ t: number; label: string; fnName: string }>;
  buffer: Float32Array;
  vertexCount: number;
  opaqueCount: number;
  glows: GlowSpec[];
  lighting: SceneLighting;
}

// 20 floats per vertex matching attributes in ASCII_VERT:
// pos(3), normal(3), color(3), meta(4), anchor(3), extra(4)
export const FLOATS_PER_VERTEX = 20;

export function rnd(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export class AsciiBuffer {
  private opaque: number[] = [];
  private translucent: number[] = [];
  public opaqueCount = 0;
  public count = 0;

  // Kodakku mark(): push a 3D ASCII lit particle with surface normal, material, birth & growth anchor
  public mark(
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    r: number,
    g: number,
    b: number,
    matId: number,
    animMode: number,
    birth: number,
    dur: number,
    ax: number,
    ay: number,
    az: number,
    size: number,
    alpha: number,
    seed: number,
    aux = 0
  ): void {
    const isTranslucent =
      matId === MAT.GLASS ||
      matId === MAT.SMOKE ||
      matId === MAT.GENIE ||
      animMode === ANIM.FALL_OR_FLOAT;
    const dst = isTranslucent ? this.translucent : this.opaque;
    dst.push(
      x, y, z,
      nx, ny, nz,
      r, g, b,
      matId, animMode, birth, dur,
      ax, ay, az,
      size, alpha, seed, aux
    );
    if (!isTranslucent) this.opaqueCount++;
    this.count++;
  }

  public markHex(
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    hex: number,
    shade: number,
    matId: number,
    animMode: number,
    birth: number,
    dur: number,
    ax: number,
    ay: number,
    az: number,
    size: number,
    alpha: number,
    seed: number,
    aux = 0
  ): void {
    const r = (((hex >> 16) & 255) / 255) * shade;
    const g = (((hex >> 8) & 255) / 255) * shade;
    const b = ((hex & 255) / 255) * shade;
    this.mark(x, y, z, nx, ny, nz, r, g, b, matId, animMode, birth, dur, ax, ay, az, size, alpha, seed, aux);
  }

  public toFloat32(): Float32Array {
    const out = new Float32Array(this.opaque.length + this.translucent.length);
    out.set(this.opaque, 0);
    out.set(this.translucent, this.opaque.length);
    return out;
  }
}

export interface BookOptions {
  coverHex?: number;
  foilHex?: number;
  paperHex?: number;
  gemHex?: number;
  openStart?: number;
  baseY?: number;
}

// Builds Kodakku's signature open tome: binding(), seal(), braid(), pages() with written() + flying()
export function addKodakkuBook(buf: AsciiBuffer, opts: BookOptions = {}): void {
  const coverHex = opts.coverHex ?? 0x161a4f;
  const paperHex = opts.paperHex ?? 0xa6834e;
  const openStart = opts.openStart ?? 0.65;
  const baseY = opts.baseY ?? -1.2;

  const halfW = 2.45;
  const halfD = 1.55;

  const coverR = ((coverHex >> 16) & 255) / 255;
  const coverG = ((coverHex >> 8) & 255) / 255;
  const coverB = (coverHex & 255) / 255;
  const paperR = ((paperHex >> 16) & 255) / 255;
  const paperG = ((paperHex >> 8) & 255) / 255;
  const paperB = (paperHex & 255) / 255;

  // 1. Woven indigo velvet binding board + braided gilt foil corner trim (0.0 -> 0.65s)
  const boardNX = 54;
  const boardNZ = 32;
  for (let ix = 0; ix <= boardNX; ix++) {
    const u = (ix / boardNX) * 2 - 1;
    const x = u * (halfW + 0.14);
    for (let iz = 0; iz <= boardNZ; iz++) {
      const v = (iz / boardNZ) * 2 - 1;
      const z = v * (halfD + 0.12);
      const edgeTrim = Math.abs(u) > 0.92 || Math.abs(v) > 0.90;
      if (!edgeTrim && iz > 2 && iz < boardNZ - 2 && Math.abs(u) < 0.89) continue;

      const weave = 0.72 + 0.28 * braid(u * 6.0 + v * 4.0, 4);
      const isLace = edgeTrim && ((ix + iz) % 2 === 0);
      if (isLace) {
        const [gr, gg, gb] = goldMetal(u * 3.14 + v * 1.5, 0, 0.94, 0.34, ix * 17 + iz, 14);
        buf.mark(
          x,
          baseY - 0.18 + Math.abs(u) * 0.04,
          z,
          0, 0.94, 0.34,
          gr, gg, gb,
          MAT.GOLD,
          ANIM.GROW_RADIAL,
          Math.abs(u) * 0.2,
          0.65,
          0, baseY - 0.18, 0,
          0.54,
          0.95,
          rnd(ix * 13 + iz * 71)
        );
      } else {
        buf.mark(
          x,
          baseY - 0.18 + Math.abs(u) * 0.04,
          z,
          0, 0.94, 0.34,
          coverR * weave, coverG * weave, coverB * weave,
          MAT.BOOK,
          ANIM.GROW_RADIAL,
          Math.abs(u) * 0.2,
          0.65,
          0, baseY - 0.18, 0,
          0.60,
          0.95,
          rnd(ix * 13 + iz * 71)
        );
      }
    }
  }

  // Fluted leather fore-edge wall & carved spine clasp ribs
  for (let ix = 0; ix <= 64; ix++) {
    const u = (ix / 64) * 2 - 1;
    const x = u * (halfW + 0.13);
    for (let iy = 0; iy < 4; iy++) {
      const y = baseY - 0.25 + iy * 0.055;
      const isGilt = iy === 3 || (iy === 1 && ix % 3 === 0);
      if (isGilt) {
        const [gr, gg, gb] = goldMetal(u * 6.28, 0, 0.25, 0.96, ix * 23 + iy, 20);
        buf.mark(
          x, y, halfD + 0.12,
          0, 0.25, 0.96,
          gr, gg, gb,
          MAT.GOLD, ANIM.GROW_RADIAL,
          0.05 + Math.abs(u) * 0.2, 0.6,
          0, baseY - 0.2, halfD + 0.1,
          0.58, 0.96, rnd(ix * 31 + iy)
        );
      } else {
        buf.mark(
          x, y, halfD + 0.12,
          0, 0.25, 0.96,
          coverR * 0.85, coverG * 0.85, coverB * 0.85,
          MAT.BOOK, ANIM.GROW_RADIAL,
          0.05 + Math.abs(u) * 0.2, 0.6,
          0, baseY - 0.2, halfD + 0.1,
          0.58, 0.96, rnd(ix * 31 + iy)
        );
      }
    }
  }

  // 2. Clasp seal(): braid + petal + bronze metal + ruby/sapphire gem centerpiece (0.15s -> 0.85s)
  for (let k = 0; k < 5; k++) {
    const segs = 76;
    for (let i = 0; i < segs; i++) {
      const f = (TAU * i) / segs;
      const r = seal(f, k);
      const sx = Math.cos(f) * r * 1.05;
      const sy = baseY - 0.16 + Math.sin(f) * r * 0.72;
      const sz = halfD + 0.145 + r * 0.04;
      const nx = Math.cos(f) * 0.4;
      const ny = 0.2;
      const nz = 0.9;
      const fluteShade = 0.45 + 0.55 * fluting(f, 16);
      const gHighlight = glint(nx, ny, nz);
      const c = mixRgb(bronze(fluteShade), [0.9098, 0.8471, 0.6275], gHighlight * 0.6);

      buf.mark(
        sx, sy, sz,
        nx, ny, nz,
        c[0], c[1], c[2],
        MAT.GOLD, ANIM.GROW_RADIAL,
        0.15 + k * 0.05, 0.55,
        0, baseY - 0.16, halfD + 0.14,
        0.46, 0.95, rnd(i * 19 + k * 89)
      );
    }
  }

  // Dual sapphire + ruby center gem rosette inside the clasp
  for (let i = 0; i < 28; i++) {
    const ang = i * 2.39996;
    const frac = i / 28;
    const rad = Math.sqrt(frac) * 0.095;
    const gCol = i % 5 === 0 ? ruby(i * 13) : gem(frac);
    buf.mark(
      Math.cos(ang) * rad,
      baseY - 0.16 + Math.sin(ang) * rad * 0.75,
      halfD + 0.17,
      0, 0.3, 0.95,
      gCol[0], gCol[1], gCol[2],
      MAT.GEM, ANIM.GROW_RADIAL,
      0.35, 0.45,
      0, baseY - 0.16, halfD + 0.15,
      0.44, 0.98, rnd(i * 97)
    );
  }

  // 3. Stacked gilt fore-edge leaves (0.3s -> 0.85s)
  const layers = 5;
  for (let l = 0; l < layers; l++) {
    const frac = l / (layers - 1);
    const pyBase = baseY - 0.13 + frac * 0.15;
    const nxP = 68;
    for (let ix = 0; ix <= nxP; ix++) {
      const u = (ix / nxP) * 2 - 1;
      const arch = 0.065 * Math.sin(Math.abs(u) * Math.PI) * (0.4 + 0.6 * frac);
      const x = u * (halfW - 0.04 * (1 - frac));
      const y = pyBase + arch;
      const seed = rnd(ix * 67 + l * 131);
      const c = l % 2 === 0 ? bronze(0.45 + 0.35 * seed) : scaleRgb([paperR, paperG, paperB], 0.72 + 0.25 * seed);
      buf.mark(
        x, y, halfD - 0.02 + frac * 0.03,
        0, 0.25, 0.96,
        c[0], c[1], c[2],
        MAT.BOOK, ANIM.GROW_RADIAL,
        0.3 + frac * 0.35, 0.55,
        0, baseY - 0.1, halfD,
        0.52, 0.95, seed
      );
    }
    for (let iz = 0; iz <= 30; iz++) {
      const v = (iz / 30) * 2 - 1;
      const z = v * halfD;
      for (const side of [-1, 1]) {
        const seed = rnd(iz * 43 + l * 97 + side * 7);
        const c = l % 2 === 0 ? bronze(0.42 + 0.32 * seed) : scaleRgb([paperR, paperG, paperB], 0.68 + 0.25 * seed);
        buf.mark(
          side * (halfW - 0.02 * (1 - frac)),
          pyBase + 0.02 * frac,
          z,
          side * 0.95, 0.25, 0.1,
          c[0], c[1], c[2],
          MAT.BOOK, ANIM.GROW_RADIAL,
          0.35 + frac * 0.3, 0.55,
          side * halfW, baseY - 0.1, 0,
          0.50, 0.92, seed
        );
      }
    }
  }

  // 4. Open Spread pages(): written() + letters() + lampLight + flying() ink flecks
  const pageCols = 88;
  const pageRows = 44;
  for (let ix = 0; ix <= pageCols; ix++) {
    const rawU = (ix / pageCols) * 2 - 1;
    const absU = Math.abs(rawU);
    const side = rawU < 0 ? -1 : 1;
    const spineDip = Math.sin(absU * Math.PI * 0.88) * 0.14 - Math.exp(-absU * 7.5) * 0.09;
    const x = rawU * halfW;
    const y = baseY + 0.04 + spineDip;
    const tiltDx = -side * Math.cos(absU * Math.PI * 0.88) * 0.28;

    for (let iz = 0; iz <= pageRows; iz++) {
      const v = (iz / pageRows) * 2 - 1;
      const z = v * halfD;
      const isMargin = absU < 0.07 || absU > 0.94 || Math.abs(v) > 0.90;
      const isBorder = Math.abs(absU - 0.92) < 0.028 || Math.abs(Math.abs(v) - 0.88) < 0.032;
      const isInk = !isMargin && written(rawU, v) > 0.5;
      const distCenter = Math.hypot(x * 0.65, z * 0.8);
      const lampLight = Math.exp(-distCenter * distCenter * 0.55);
      const ptSeed = rnd(ix * 101 + iz * 37);

      if (isBorder) {
        const [gr, gg, gb] = goldMetal(rawU * 6.0 + v * 4.0, tiltDx, 0.94, 0.12, ix * 17 + iz, 18);
        buf.mark(
          x, y, z,
          tiltDx, 0.94, 0.12,
          gr, gg, gb,
          MAT.GOLD, ANIM.PAGE_CURL,
          openStart + absU * 0.18, 0.95,
          0, baseY + 0.02, z,
          0.48, 0.94, ptSeed, side * 0.85
        );
      } else {
        const [pr, pg, pb] = letters(isInk ? 0.8 : 0.2, lampLight);
        buf.mark(
          x, y, z,
          tiltDx, 0.94, 0.12,
          pr, pg, pb,
          MAT.BOOK, ANIM.PAGE_CURL,
          openStart + absU * 0.18, 0.95,
          0, baseY + 0.02, z,
          isInk ? 0.44 : 0.50, isInk ? 0.92 : 0.86, ptSeed, side * 0.85
        );

        // Occasional flying() ink characters rising from written lines
        if (isInk && flying(ix * 43 + iz * 97)) {
          buf.mark(
            x, y + 0.04, z,
            0, 0.95, 0.3,
            0.84, 0.72, 0.46,
            MAT.BOOK, ANIM.FALL_OR_FLOAT,
            openStart + 0.95 + ptSeed * 1.4, 0.8,
            x, y, z,
            0.40, 0.85, ptSeed, -1.0
          );
        }
      }
    }
  }

  // Two curled parchment fan leaves turning above the open binding
  for (let leafIdx = 0; leafIdx < 2; leafIdx++) {
    const sign = leafIdx === 0 ? -1 : 1;
    const stepsU = 22;
    const stepsZ = 16;
    for (let iu = 1; iu <= stepsU; iu++) {
      const u = iu / stepsU;
      const r = u * halfW * 0.96;
      const angle = 0.14 + leafIdx * 0.12 + 0.12 * (1 - u);
      const lx = sign * Math.cos(angle) * r;
      const ly = baseY + 0.05 + Math.sin(angle) * r * 0.55;
      for (let iz = 0; iz <= stepsZ; iz++) {
        const v = (iz / stepsZ) * 2 - 1;
        const z = v * halfD * 0.96;
        const border = u > 0.93 || Math.abs(v) > 0.92;
        const [lr, lg, lb] = border
          ? bronze(0.75)
          : letters(written(u, v) > 0.5 ? 0.8 : 0.2, 0.45);
        buf.mark(
          lx, ly, z,
          -sign * 0.25, 0.95, 0.08,
          lr, lg, lb,
          MAT.BOOK, ANIM.PAGE_CURL,
          openStart + 0.15 + leafIdx * 0.16, 0.95,
          0, baseY + 0.02, z,
          0.44, 0.58, rnd(iu * 29 + iz * 41 + leafIdx * 7),
          sign * (1.1 + leafIdx * 0.35)
        );
      }
    }
  }
}

