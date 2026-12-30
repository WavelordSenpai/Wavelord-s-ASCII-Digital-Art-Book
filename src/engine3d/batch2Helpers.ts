import * as THREE from 'three';
import { GLYPH_IDX, rampGlyph } from './atlas';
import { addOpenBookBase, addStarField } from './dioramaBook';
import { ANIM_KIND, hash, mix, PointBuilder } from './pointCloud';
import { SolidBuilder } from './solidLayer';
import type { BuiltWorld3D } from './worldsTemple3d';

export const TAU = Math.PI * 2;

export interface Batch2World extends BuiltWorld3D {
  extraPoints: THREE.Points[];
  extraGroups: THREE.Group[];
  onTick?: (elapsed: number, actionAge: number, tapCount: number) => void;
}

// Create a live movable sub-assembly of real ASCII letters sharing the scene's single ShaderMaterial
export function makeAsciiPart(
  subPb: PointBuilder,
  pointMat: THREE.ShaderMaterial,
  x = 0,
  y = 0,
  z = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const pts = new THREE.Points(subPb.toGeometry(), pointMat);
  pts.frustumCulled = false;
  pts.renderOrder = 1;
  g.add(pts);
  return g;
}

// Shared open pop-up book base + starfield + dark recessed backing
export function startScene(
  shadowTex: THREE.CanvasTexture,
  starColor = 0xdde6ff,
  starCount = 95,
  floorTint = 0x090b1d
): { pb: PointBuilder; sb: SolidBuilder } {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();
  addStarField(pb, starCount, 9.2, 16.5, 0.0, starColor);
  sb.addOpenBookSolid(shadowTex, 0.0);
  sb.addDisc(3.15, 2.02, floorTint, 0, 0.22, 0, 0.9, 0.15);
  addOpenBookBase(pb, 0.0, false);
  return { pb, sb };
}

// Draw an ASCII ring/disc at (cx, cy, cz)
export function asciiRing(
  pb: PointBuilder,
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  rz: number,
  segs: number,
  color: number,
  glyph: number,
  size = 0.18,
  birth = 0.5,
  kind: number = ANIM_KIND.STATIC,
  bright = 1.1
): void {
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * TAU;
    pb.addHex(cx + Math.cos(a) * rx, cy, cz + Math.sin(a) * rz, color, size, glyph, birth, kind, a, 0.02, 1.4, bright);
  }
}

// Draw a vertical ASCII ring facing camera (gears, clocks, portals, wheels, washers)
export function asciiVerticalRing(
  pb: PointBuilder,
  cx: number,
  cy: number,
  cz: number,
  r: number,
  segs: number,
  color: number,
  glyph: number,
  size = 0.18,
  birth = 0.6,
  bright = 1.15
): void {
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * TAU;
    pb.addHex(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz, color, size, glyph, birth, ANIM_KIND.STATIC, 0, 0, 1, bright);
  }
}

// Draw a toothed clockwork gear in the XY plane
export function asciiGear(
  pb: PointBuilder,
  cx: number,
  cy: number,
  cz: number,
  r: number,
  teeth: number,
  color: number,
  birth = 0.6
): void {
  const segs = teeth * 3;
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * TAU;
    const isTooth = i % 3 === 0;
    const rr = isTooth ? r + 0.16 : r;
    pb.addHex(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, cz, isTooth ? 0xffe49c : color, isTooth ? 0.185 : 0.165, isTooth ? GLYPH_IDX.HASH : GLYPH_IDX.PERCENT, birth, ANIM_KIND.STATIC, 0, 0, 1, isTooth ? 1.28 : 1.02);
  }
  for (let sp = 0; sp < 4; sp++) {
    const a = (sp / 4) * TAU;
    for (let s = 1; s < 5; s++) {
      const rr = (s / 5) * r;
      pb.addHex(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, cz, color, 0.155, GLYPH_IDX.PLUS, birth, ANIM_KIND.STATIC, 0, 0, 1, 0.95);
    }
  }
  pb.addHex(cx, cy, cz, 0xfff3c4, 0.2, GLYPH_IDX.AT, birth, ANIM_KIND.STATIC, 0, 0, 1, 1.32);
}

// Draw an ASCII box shell (no flat solid faces showing!)
export function asciiBox(
  pb: PointBuilder,
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  d: number,
  color: number,
  edgeColor: number,
  step = 0.24,
  birth = 0.5,
  bright = 1.0
): void {
  const nx = Math.max(2, Math.round(w / step));
  const ny = Math.max(2, Math.round(h / step));
  const nz = Math.max(2, Math.round(d / step));
  for (let iy = 0; iy <= ny; iy++) {
    const v = iy / ny;
    const y = cy + (v - 0.5) * h;
    for (let ix = 0; ix <= nx; ix++) {
      const u = ix / nx;
      const x = cx + (u - 0.5) * w;
      const isEdge = ix === 0 || ix === nx || iy === 0 || iy === ny;
      const g = isEdge ? GLYPH_IDX.HASH : rampGlyph(0.35 + v * 0.45, ix + iy);
      pb.addHex(x, y, cz + d * 0.5, isEdge ? edgeColor : color, isEdge ? 0.175 : 0.165, g, birth + v * 0.18, ANIM_KIND.STATIC, 0, 0, 1, isEdge ? bright * 1.2 : bright);
      pb.addHex(x, y, cz - d * 0.5, isEdge ? edgeColor : color, isEdge ? 0.175 : 0.165, g, birth + v * 0.18, ANIM_KIND.STATIC, 0, 0, 1, (isEdge ? bright * 1.1 : bright * 0.85));
    }
    for (let iz = 1; iz < nz; iz++) {
      const z = cz + (iz / nz - 0.5) * d;
      const isEdge = iy === 0 || iy === ny;
      const g = isEdge ? GLYPH_IDX.HASH : GLYPH_IDX.SEMI;
      pb.addHex(cx - w * 0.5, y, z, isEdge ? edgeColor : color, 0.165, g, birth + v * 0.18, ANIM_KIND.STATIC, 0, 0, 1, bright * 0.9);
      pb.addHex(cx + w * 0.5, y, z, isEdge ? edgeColor : color, 0.165, g, birth + v * 0.18, ANIM_KIND.STATIC, 0, 0, 1, bright * 0.9);
    }
  }
}

// Draw an ASCII cylinder shell
export function asciiCylinder(
  pb: PointBuilder,
  cx: number,
  y0: number,
  cz: number,
  rBot: number,
  rTop: number,
  h: number,
  segs: number,
  rings: number,
  color: number,
  rimColor: number,
  birth = 0.5,
  bright = 1.0
): void {
  for (let iy = 0; iy < rings; iy++) {
    const v = rings === 1 ? 0 : iy / (rings - 1);
    const y = y0 + v * h;
    const r = mix(rBot, rTop, v);
    const rim = iy === 0 || iy === rings - 1;
    for (let is = 0; is < segs; is++) {
      const a = (is / segs) * TAU;
      const g = rim ? GLYPH_IDX.HASH : rampGlyph(0.28 + Math.sin(a) * 0.3 + v * 0.35, is + iy);
      pb.addHex(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r, rim ? rimColor : color, rim ? 0.18 : 0.17, g, birth + v * 0.25, ANIM_KIND.STATIC, 0, 0, 1, rim ? bright * 1.2 : bright);
    }
  }
}

// Draw an ASCII dome / hemisphere
export function asciiDome(
  pb: PointBuilder,
  cx: number,
  cy: number,
  cz: number,
  r: number,
  rings: number,
  color: number,
  ribColor: number,
  birth = 0.6,
  invert = false
): void {
  for (let ir = 0; ir < rings; ir++) {
    const v = ir / (rings - 1);
    const phi = v * Math.PI * 0.5;
    const rr = Math.cos(phi) * r;
    const y = cy + (invert ? -1 : 1) * Math.sin(phi) * r * 0.9;
    const segs = Math.max(6, Math.round(28 * Math.cos(phi)));
    for (let is = 0; is < segs; is++) {
      const a = (is / segs) * TAU;
      const rib = ir === 0 || is % Math.max(1, Math.floor(segs / 6)) === 0;
      pb.addHex(cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr, rib ? ribColor : color, rib ? 0.18 : 0.165, rib ? GLYPH_IDX.HASH : GLYPH_IDX.PERCENT, birth + v * 0.2, ANIM_KIND.STATIC, 0, 0, 1, rib ? 1.22 : 0.92);
    }
  }
}

// Draw an ASCII line segment
export function asciiLine(
  pb: PointBuilder,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  steps: number,
  color: number,
  glyph: number,
  size = 0.17,
  birth = 0.5,
  bright = 1.1
): void {
  for (let i = 0; i <= steps; i++) {
    const u = i / Math.max(1, steps);
    pb.addHex(mix(x0, x1, u), mix(y0, y1, u), mix(z0, z1, u), color, size, glyph, birth + u * 0.15, ANIM_KIND.STATIC, 0, 0, 1, bright);
  }
}

// Draw an ASCII rubber duck!
export function asciiDuck(
  pb: PointBuilder,
  x: number,
  y: number,
  z: number,
  scale = 1.0,
  crowned = false,
  birth = 0.6
): void {
  const s = scale;
  // Body oval in '@', '%'
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    pb.addHex(x + Math.cos(a) * 0.34 * s, y + 0.18 * s, z + Math.sin(a) * 0.24 * s, 0xffe042, 0.2 * s, i % 2 === 0 ? GLYPH_IDX.AT : GLYPH_IDX.PERCENT, birth, ANIM_KIND.STATIC, 0, 0, 1, 1.24);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    pb.addHex(x + Math.cos(a) * 0.2 * s, y + 0.36 * s, z + Math.sin(a) * 0.16 * s, 0xfff078, 0.18 * s, GLYPH_IDX.AT, birth, ANIM_KIND.STATIC, 0, 0, 1, 1.3);
  }
  // Head & orange beak
  pb.addHex(x + 0.22 * s, y + 0.56 * s, z, 0xffe64d, 0.24 * s, GLYPH_IDX.AT, birth, ANIM_KIND.STATIC, 0, 0, 1, 1.35);
  pb.addHex(x + 0.42 * s, y + 0.53 * s, z, 0xff7b29, 0.18 * s, GLYPH_IDX.CARET, birth, ANIM_KIND.STATIC, 0, 0, 1, 1.32);
  if (crowned) {
    pb.addHex(x + 0.22 * s, y + 0.82 * s, z, 0xffc742, 0.2 * s, GLYPH_IDX.LOWER_W, birth, ANIM_KIND.FLICKER, 0, 0.01, 0.6, 1.48);
  }
}

// Scatter soft ASCII floor terrain / mist / water
export function asciiGround(
  pb: PointBuilder,
  colorA: number,
  colorB: number,
  glyphA: number,
  glyphB: number,
  yBase = 0.26,
  count = 420,
  kind: number = ANIM_KIND.STATIC,
  birth = 0.2
): void {
  for (let i = 0; i < count; i++) {
    const a = hash(i * 3.7 + 1) * TAU;
    const rad = Math.sqrt(hash(i * 7.1 + 19));
    const x = Math.cos(a) * 2.95 * rad;
    const z = Math.sin(a) * 1.9 * rad;
    pb.addHex(x, yBase + (hash(i * 11) - 0.5) * 0.03, z, i % 3 === 0 ? colorB : colorA, 0.175, i % 2 === 0 ? glyphA : glyphB, birth + rad * 0.2, kind, a, 0.02, 1.8, i % 3 === 0 ? 1.12 : 0.82);
  }
}

// Focal Kanji medallion badge cleanly hovering above or inside a scene
export function asciiFocal(
  pb: PointBuilder,
  x: number,
  y: number,
  z: number,
  kanjiIdx: number,
  color: number,
  haloColor: number,
  size = 1.15,
  birth = 0.9
): void {
  pb.addHex(x, y, z, color, size, kanjiIdx, birth, ANIM_KIND.FLICKER, 0, 0.02, 0.45, 1.42);
  pb.addHalo({ x, y, z: z - 0.08, scale: size * 2.8, color: haloColor, opacity: 0.4, birth, kind: 'pulse' });
}

// Helper for random floating ASCII particles
export function asciiParticles(
  pb: PointBuilder,
  count: number,
  colorA: number,
  colorB: number,
  glyphA: number,
  glyphB: number,
  yMin: number,
  yMax: number,
  dir: number,
  speed: number,
  size = 0.15,
  birth = 0.6
): void {
  for (let i = 0; i < count; i++) {
    pb.addHex(
      (hash(i * 13.3 + 5) - 0.5) * 5.8,
      mix(yMin, yMax, hash(i * 7.7)),
      (hash(i * 17.9 + 11) - 0.5) * 3.8,
      i % 2 === 0 ? colorA : colorB,
      size,
      i % 2 === 0 ? glyphA : glyphB,
      birth,
      ANIM_KIND.DRIFT,
      hash(i * 3.1),
      0.14,
      speed * (0.75 + hash(i) * 0.5),
      1.2,
      yMin,
      yMax,
      dir,
      0
    );
  }
}
