import * as THREE from 'three';
import { GLYPH_IDX, rampGlyph } from './atlas';
import { addBookWaterBasin, addOpenBookBase, addPaperLantern3D, addStarField } from './dioramaBook';
import { ANIM_KIND, hash, mix, PointBuilder } from './pointCloud';
import { SolidBuilder } from './solidLayer';

const TAU = Math.PI * 2;

export interface BuiltWorld3D {
  pb: PointBuilder;
  sb: SolidBuilder;
}

// Preserved cubic bezier curve point in 3D space (Wave Lord's signature cape waterfall!)
function capeBezier3D(s: number): [number, number, number] {
  const u = 1 - s;
  const b = (p0: number, p1: number, p2: number, p3: number) =>
    u * u * u * p0 + 3 * u * u * s * p1 + 3 * u * s * s * p2 + s * s * s * p3;
  return [b(-0.08, -0.36, 0.28, 2.38), b(3.52, 2.25, 0.56, 0.28), b(0.84, 1.56, 1.72, 0.98)];
}

// Helper: draw Kage purely out of bold '@' and '#' ASCII letters (zero solid black boxes!)
export function addAsciiKage(
  pb: PointBuilder,
  kx: number,
  ky: number,
  kz: number,
  scale: number,
  birth: number,
  bodyColor = 0x16122b,
  rimColor = 0xffe49c
): void {
  // Torso & cloak woven from bold '@' letters
  for (let iy = 0; iy < 9; iy++) {
    const v = iy / 8;
    const w = (v < 0.65 ? 0.26 : 0.18) * scale;
    const cols = Math.max(3, Math.round((w * 2) / (0.095 * scale)));
    for (let ix = 0; ix < cols; ix++) {
      const u = cols === 1 ? 0 : ix / (cols - 1) - 0.5;
      const isEdge = ix === 0 || ix === cols - 1;
      pb.addHex(
        kx + u * w * 2,
        ky + v * 0.62 * scale,
        kz + (isEdge ? 0.0 : 0.025),
        isEdge ? rimColor : bodyColor,
        0.16 * scale,
        isEdge ? GLYPH_IDX.HASH : GLYPH_IDX.AT,
        birth + v * 0.2,
        ANIM_KIND.FLICKER,
        iy + ix,
        0.003,
        0.4,
        isEdge ? 1.15 : 0.95
      );
    }
  }
  // Head & samurai topknot out of bold '@' letters
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    const r = (i < 5 ? 0.065 : 0.14) * scale;
    pb.addHex(
      kx + Math.cos(a) * r,
      ky + 0.72 * scale + Math.sin(a) * r,
      kz + 0.03,
      i % 4 === 0 ? rimColor : bodyColor,
      0.165 * scale,
      GLYPH_IDX.AT,
      birth + 0.18,
      ANIM_KIND.STATIC,
      0,
      0,
      1,
      i % 4 === 0 ? 1.05 : 0.92
    );
  }
  pb.addHex(kx + 0.04 * scale, ky + 0.89 * scale, kz + 0.03, bodyColor, 0.15 * scale, GLYPH_IDX.AT, birth + 0.2, ANIM_KIND.STATIC, 0, 0, 1, 0.92);
  pb.addHex(kx + 0.04 * scale, ky + 0.89 * scale, kz + 0.05, rimColor, 0.11 * scale, GLYPH_IDX.CARET, birth + 0.2, ANIM_KIND.STATIC, 0, 0, 1, 1.05);
}

// CH 1 — THE WAVE TEMPLE (Pure woven 3D ASCII letters + dark recessed occlusion core + 18 x 12-letter lanterns!)
export function buildWaveTemple3D(shadowTex: THREE.CanvasTexture): BuiltWorld3D {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();

  addStarField(pb, 160, 9.2, 17.5, 0.0, 0xcfdcff);

  // 0.0s — Turn 1: Open living book base & turning pages
  sb.addOpenBookSolid(shadowTex, 0.0);
  addOpenBookBase(pb, 0.0, true);

  // 1.1s — Turn 2: Sapphire & foam water basin ripples
  sb.addDisc(2.42, 1.72, 0x06102b, 0.72, 0.22, 0.15, 0.9, 1.1);
  addBookWaterBasin(pb, 0.72, 0.15, 2.52, 1.82, 0.25, 1.1);

  // 1.8s — Turn 3: Recessed dark bluff core + steel-patina stone & moss/blossom mound
  sb.addCylinder(0.95, 1.95, 0.72, 14, 0x08130e, -0.1, 0.5, 0, 0.9, 1.8, true);
  for (let i = 0; i < 1550; i++) {
    const a = hash(i * 3.7 + 11) * TAU;
    const radFrac = Math.pow(hash(i * 5.1 + 29), 0.62);
    const baseR = mix(2.34, 1.04, radFrac) + Math.sin(a * 4.0) * 0.22 + Math.cos(a * 7.0) * 0.11;
    const dx = Math.cos(a) * baseR * radFrac;
    const dz = Math.sin(a) * baseR * 0.84 * radFrac;
    const x = -0.12 + dx;
    const z = dz;
    const y = 0.22 + (1 - radFrac) * 0.96 + Math.sin(a * 5 + radFrac * 8) * 0.08;
    const isBlossom = hash(i * 11.3) > 0.89;
    const isStone = radFrac > 0.85 || hash(i * 7.3) > 0.78;
    // Stone = cool steel shadow + plum patina + moss green edge highlights
    const hex = isBlossom
      ? 0xf2a8cc
      : isStone
      ? (hash(i * 19.1) > 0.52 ? 0x6f748f : 0x7b6a88)
      : hash(i * 13.9) > 0.45
      ? 0x5cb870
      : 0x2b7548;
    const glyph = isBlossom
      ? GLYPH_IDX.STAR
      : isStone
      ? (i % 2 === 0 ? GLYPH_IDX.HASH : GLYPH_IDX.PERCENT)
      : (i % 3 === 0 ? GLYPH_IDX.EX : i % 2 === 0 ? GLYPH_IDX.PLUS : GLYPH_IDX.STAR);
    pb.addHex(
      x,
      y,
      z,
      hex,
      isBlossom ? 0.175 : 0.19,
      glyph,
      1.8 + radFrac * 0.7,
      ANIM_KIND.SWAY,
      a * 2.0,
      0.015,
      1.3,
      isBlossom ? 1.2 : 0.9 + hash(i * 2.9) * 0.32
    );
    pb.setLastNormal(dx * 0.65, 0.85, dz * 0.65);
  }

  // 2.6s — Turn 4: Vermilion & fluted-bronze/gold Torii gate in '|', '#', '@'
  const tz = 1.62;
  for (let iy = 0; iy < 10; iy++) {
    const y = 0.68 + iy * 0.12;
    pb.addHex(-0.58, y, tz, 0xd8462c, 0.18, GLYPH_IDX.BAR, 2.6 + iy * 0.03, ANIM_KIND.STATIC, 0, 0, 1, 1.18);
    pb.setLastNormal(-0.35, 0.25, 0.92);
    pb.addHex(0.58, y, tz, 0xd8462c, 0.18, GLYPH_IDX.BAR, 2.6 + iy * 0.03, ANIM_KIND.STATIC, 0, 0, 1, 1.18);
    pb.setLastNormal(0.35, 0.25, 0.92);
  }
  for (let ix = -11; ix <= 11; ix++) {
    const u = ix / 11;
    const lift = u * u * 0.14;
    pb.addHex(u * 0.76, 1.62, tz, 0xd84e30, 0.175, GLYPH_IDX.HASH, 2.85, ANIM_KIND.STATIC, 0, 0, 1, 1.2);
    pb.setLastNormal(u * 0.25, 0.45, 0.85);
    const isFlute = Math.abs(ix) % 2 === 0;
    pb.addHex(
      u * 0.88,
      1.84 + lift,
      tz + 0.02,
      isFlute ? 0xffd578 : 0xb87628,
      0.18,
      isFlute ? GLYPH_IDX.AT : GLYPH_IDX.HASH,
      2.95,
      ANIM_KIND.STATIC,
      0,
      0,
      1,
      isFlute ? 1.32 : 1.05
    );
    pb.setLastNormal(u * 0.2, 0.82, 0.55);
  }

  // 3.0s — Turn 5: Dark recessed sanctuary tower + steel/patina masonry & vines
  sb.addCylinder(0.76, 0.92, 2.15, 16, 0x0b0816, 0, 1.92, 0, 0.95, 3.0, true);

  const towerLevels = 28;
  const towerSegs = 46;
  for (let iy = 0; iy < towerLevels; iy++) {
    const v = iy / (towerLevels - 1);
    const y = 0.82 + v * 2.22;
    const r = mix(1.07, 0.86, Math.sin(v * Math.PI * 0.85)) + (v > 0.86 ? (v - 0.86) * 1.9 : 0);
    const isMortar = iy % 4 === 0;
    const isBand = v > 0.88 && v < 0.94;
    for (let is = 0; is < towerSegs; is++) {
      const a = (is / towerSegs) * TAU;
      const nx = Math.cos(a);
      const nz = Math.sin(a);
      const x = nx * r;
      const z = nz * r;
      const frontGlow = Math.max(0, nz);
      const patina = Math.sin(a * 6 + y * 2.4) * 0.5 + 0.5;
      const isJoint = isMortar || (is + (iy % 2)) % 6 === 0;
      const isMossStone = !isJoint && patina > 0.72 && v < 0.55;
      // Material mix: gold band (bronze->gold), patina stone (steel->plum/moss)
      const hex = isBand
        ? (is % 2 === 0 ? 0xffd268 : 0xb57a28)
        : isMossStone
        ? 0x527d6b
        : patina > 0.56
        ? 0x866574
        : 0x584c66;
      const bright = isBand ? 1.26 : (isJoint ? 0.58 : 0.9 + hash(iy * 37 + is * 13) * 0.24) + frontGlow * 0.24;
      const glyph = isBand
        ? GLYPH_IDX.AT
        : isJoint
        ? (is % 2 === 0 ? GLYPH_IDX.COLON : GLYPH_IDX.SEMI)
        : rampGlyph(frontGlow * 0.55 + patina * 0.38, iy * 5 + is);
      pb.addHex(x, y, z, hex, 0.175, glyph, 3.0 + v * 1.0, ANIM_KIND.STATIC, 0, 0, 1, bright);
      pb.setLastNormal(nx, 0.22, nz);
    }
  }

  // Lush climbing ASCII vines + blossoms spiraling up tower
  for (let vine = 0; vine < 7; vine++) {
    const startA = (vine / 7) * TAU;
    for (let s = 0; s < 48; s++) {
      const u = s / 47;
      const y = 0.78 + u * 2.6;
      const a = startA + u * 1.45 + Math.sin(u * 11 + vine) * 0.14;
      const nx = Math.cos(a);
      const nz = Math.sin(a);
      const r = mix(1.13, 0.94, Math.sin(u * Math.PI * 0.8)) + 0.09 + (u > 0.78 ? 0.22 : 0);
      const bloom = s % 7 === 0;
      pb.addHex(
        nx * r,
        y,
        nz * r,
        bloom ? (vine % 2 ? 0xf5a8cf : 0xffe4b8) : s % 2 ? 0x5ec274 : 0x2c7848,
        bloom ? 0.18 : 0.165,
        bloom ? GLYPH_IDX.STAR : (s % 2 ? GLYPH_IDX.EX : GLYPH_IDX.PLUS),
        3.45 + u * 1.1,
        ANIM_KIND.SWAY,
        a + vine,
        0.022,
        1.5,
        bloom ? 1.25 : 0.95 + hash(s * 7 + vine) * 0.25
      );
      pb.setLastNormal(nx, 0.35, nz);
    }
  }

  // 4.1s — Turn 6: Balcony + curved sanctuary core + glowing arch window (ZERO rectangular boxes!)
  sb.addCylinder(0.94, 0.94, 1.18, 16, 0x160f20, 0, 3.65, 0, 0.96, 4.1, true);

  const balY = 3.06;
  for (let is = 0; is < 48; is++) {
    const a = (is / 48) * TAU;
    const nx = Math.cos(a);
    const nz = Math.sin(a);
    const r = 1.3;
    pb.addHex(nx * r, balY, nz * r, 0xffca60, 0.175, GLYPH_IDX.HASH, 4.1, ANIM_KIND.STATIC, 0, 0, 1, 1.22);
    pb.setLastNormal(nx, 0.55, nz);
    pb.addHex(nx * r, balY + 0.34, nz * r, 0xe0a84c, 0.155, GLYPH_IDX.PLUS, 4.2, ANIM_KIND.STATIC, 0, 0, 1, 1.1);
    pb.setLastNormal(nx, 0.72, nz);
    if (is % 4 === 0) {
      pb.addHex(nx * r, balY + 0.17, nz * r, 0xb2782e, 0.15, GLYPH_IDX.BAR, 4.2, ANIM_KIND.STATIC, 0, 0, 1, 1.02);
      pb.setLastNormal(nx, 0.15, nz);
    }
  }

  for (let iy = 0; iy < 17; iy++) {
    const v = iy / 16;
    const y = 3.12 + v * 1.2;
    for (let is = 0; is < 44; is++) {
      const a = (is / 44) * TAU;
      const nx = Math.cos(a);
      const nz = Math.sin(a);
      const r = 1.06;
      const x = nx * r;
      const z = nz * r;
      const frontAngle = Math.abs(Math.atan2(x, z));
      const inArchWidth = frontAngle < 0.62;
      const archCeiling = 0.72 + Math.sqrt(Math.max(0, 1 - Math.pow(frontAngle / 0.62, 2))) * 0.34;
      const isArchWindow = inArchWidth && v < archCeiling;
      const isArchRim = (inArchWidth && Math.abs(v - archCeiling) < 0.085) || (Math.abs(frontAngle - 0.62) < 0.06 && v < 0.74);

      if (isArchWindow) {
        const lattice = Math.abs(Math.sin((x + y) * 14) * Math.sin((x - y) * 14)) < 0.16;
        const coreGlow = 1.0 - (frontAngle / 0.62) * 0.35;
        pb.addHex(
          x * 0.94,
          y,
          z * 0.94,
          lattice ? 0x9c5c20 : coreGlow > 0.72 ? 0xfff8d6 : 0xffcb5c,
          0.19,
          lattice ? GLYPH_IDX.PLUS : coreGlow > 0.68 ? GLYPH_IDX.AT : GLYPH_IDX.PERCENT,
          4.35 + v * 0.4,
          ANIM_KIND.FLICKER,
          is + iy,
          0.006,
          0.85,
          lattice ? 0.85 : 1.32 + coreGlow * 0.25
        );
        pb.setLastNormal(nx, 0.12, nz);
      } else if (isArchRim) {
        pb.addHex(x, y, z, 0xffd97a, 0.185, GLYPH_IDX.AT, 4.35, ANIM_KIND.STATIC, 0, 0, 1, 1.32);
        pb.setLastNormal(nx, 0.25, nz);
      } else {
        const isPillar = is % 5 === 0;
        pb.addHex(x, y, z, isPillar ? 0xb5844d : 0x5c3e49, 0.175, isPillar ? GLYPH_IDX.HASH : GLYPH_IDX.SEMI, 4.2 + v * 0.45, ANIM_KIND.STATIC, 0, 0, 1, isPillar ? 1.08 : 0.85);
        pb.setLastNormal(nx, 0.15, nz);
      }
    }
  }

  pb.addHalo({ x: 0, y: 3.72, z: 0.92, scale: 3.4, color: 0xffc75c, opacity: 0.62, birth: 4.5, kind: 'pulse', phase: 0.5 });

  // 4.9s — Turn 7: Fluted cobalt & bronze-gold pagoda roof + spire & 波 crown
  sb.addCone(1.56, 2.02, 10, 0x0a1026, 0, 5.26, 0, 0.94, 4.9, true);
  const roofLevels = 21;
  for (let iy = 0; iy < roofLevels; iy++) {
    const v = iy / (roofLevels - 1);
    const y = 4.24 + v * 2.18;
    const r = mix(1.66, 0.08, Math.pow(v, 0.72)) + Math.pow(1 - v, 3.2) * 0.36;
    const segs = Math.max(8, Math.round(52 * (1 - v * 0.7)));
    for (let is = 0; is < segs; is++) {
      const a = (is / segs) * TAU;
      const nx = Math.cos(a);
      const nz = Math.sin(a);
      const ridge = Math.pow(Math.abs(Math.cos(a * 4)), 6);
      const rr = r * (1 + ridge * 0.14);
      const isGoldRib = ridge > 0.72 || iy === 0 || iy === roofLevels - 1;
      const isFluteHighlight = ridge > 0.85;
      const glyph = isGoldRib
        ? GLYPH_IDX.AT
        : iy % 3 === 0
        ? GLYPH_IDX.CARET
        : (is % 2 === 0 ? GLYPH_IDX.COLON : GLYPH_IDX.SEMI);
      const hex = isGoldRib
        ? (isFluteHighlight ? 0xffe48c : 0xe3a73b)
        : iy % 3 === 0
        ? 0x6c8ef2
        : 0x3452b5;
      pb.addHex(
        nx * rr,
        y + (iy === 0 ? ridge * 0.12 : 0),
        nz * rr,
        hex,
        isGoldRib ? 0.185 : 0.18,
        glyph,
        4.9 + v * 0.9,
        ANIM_KIND.STATIC,
        0,
        0,
        1,
        isGoldRib ? 1.3 : 0.96 + hash(iy * 23 + is) * 0.25
      );
      pb.setLastNormal(nx * 0.82, 0.65, nz * 0.82);
    }
  }

  for (let s = 0; s < 6; s++) {
    pb.addHex(0, 6.45 + s * 0.14, 0, s % 2 === 0 ? 0xffe28a : 0xc68b2e, 0.18, GLYPH_IDX.BAR, 5.7 + s * 0.04, ANIM_KIND.STATIC, 0, 0, 1, 1.35);
    pb.setLastNormal(0.3, 0.7, 0.65);
  }
  pb.addHex(0, 7.38, 0, 0xfff6d2, 0.85, GLYPH_IDX.NAMI, 5.85, ANIM_KIND.FLICKER, 0, 0.015, 0.45, 1.48);
  pb.setLastNormal(0, 0.45, 0.9);
  pb.addHalo({ x: 0, y: 7.3, z: 0, scale: 2.5, color: 0xfff3c4, opacity: 0.9, birth: 5.9, kind: 'flare' });

  // 6.0s — Turn 8: Kage samurai & Golden-Silk Wave-Blue waterfall cape
  const kx = 0.04;
  const ky = 3.24;
  const kz = 1.12;
  addAsciiKage(pb, kx, ky, kz, 1.0, 6.0, 0x0d091c, 0xffe49c);

  for (let s = -8; s <= 8; s++) {
    const d = s * 0.056;
    pb.addHex(kx + d, ky + 0.44 + d * 0.84, kz - 0.02, 0xffe49c, 0.145, GLYPH_IDX.SLASH, 6.1, ANIM_KIND.STATIC, 0, 0, 1, 1.35);
    pb.setLastNormal(0.25, 0.4, 0.9);
    pb.addHex(kx - d, ky + 0.44 + d * 0.84, kz - 0.02, 0xffe49c, 0.145, GLYPH_IDX.BSLASH, 6.1, ANIM_KIND.STATIC, 0, 0, 1, 1.35);
    pb.setLastNormal(-0.25, 0.4, 0.9);
  }
  pb.addHex(kx - 0.22, ky + 0.24, kz + 0.1, 0xfff6d6, 0.16, GLYPH_IDX.EQ, 6.15, ANIM_KIND.STATIC, 0, 0, 1, 1.28);
  pb.addHex(kx + 0.22, ky + 0.2, kz + 0.1, 0xeae2d2, 0.15, GLYPH_IDX.OH, 6.15, ANIM_KIND.STATIC, 0, 0, 1, 1.2);
  for (let st = 0; st < 6; st++) {
    pb.addHex(kx + 0.22, ky + 0.3, kz + 0.12, 0xfff6e8, 0.12, GLYPH_IDX.TILDE, 6.2, ANIM_KIND.DRIFT, st / 6, 0.04, 0.45, 0.85, ky + 0.3, ky + 0.88, 1, 0);
  }

  const strands = 15;
  const steps = 76;
  for (let k = 0; k < strands; k++) {
    const f = k / (strands - 1) - 0.5;
    for (let i = 0; i < steps; i++) {
      const s = i / (steps - 1);
      const [bx, by, bz] = capeBezier3D(s);
      const spread = (0.16 + Math.pow(s, 1.3) * 0.72) * f;
      const twist = Math.sin(s * 9.0 + k * 0.4) * 0.07 * s;
      const isEdge = Math.abs(f) > 0.36;
      const isCore = Math.abs(f) < 0.09;
      const hex = isCore ? 0xfff4c8 : isEdge ? (i % 3 === 0 ? 0xf2f6ff : 0x3b76f0) : s > 0.65 ? 0xffd060 : 0xffb838;
      const glyph = isCore ? GLYPH_IDX.AT : isEdge ? GLYPH_IDX.TILDE : (i % 2 === 0 ? GLYPH_IDX.PERCENT : GLYPH_IDX.HASH);
      pb.addHex(bx + spread, by + twist * 0.4, bz + twist, hex, 0.185 - s * 0.02, glyph, 6.2 + s * 1.15, ANIM_KIND.FLOW, s, 0.14, 1.05, isCore ? 1.38 : 1.14, f, 0, 0, 0);
      pb.setLastNormal(f * 0.6, 0.55, 0.72);
    }
  }

  // 6.8s — Turn 9: Rising glowing lanterns & golden water pools (60 FPS!)
  for (let i = 0; i < 18; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const far = 0.58 + hash(i * 5.7) * 0.65;
    const lx = side * (1.85 + hash(i * 3.9) * 2.75);
    const lz = (hash(i * 11.1) - 0.45) * 4.2;
    const yMin = 0.5;
    const yMax = 7.4;
    addPaperLantern3D(pb, lx, mix(yMin, yMax, hash(i * 17.3)), lz, far, 6.8 + (i % 6) * 0.15, hash(i * 23.1) * TAU, 0.22 + hash(i * 7.1) * 0.24, yMin, yMax, i % 3 === 0 ? 'nami' : 'kage', i % 4 === 0 ? 0xff8c2b : 0xffb040);
  }

  for (let r = 0; r < 18; r++) {
    pb.addHex(0.18 + hash(r * 19.3) * 2.25, 0.29, -0.9 + hash(r * 7.7) * 2.0, r % 2 ? 0xffc95e : 0xffe6a3, 0.19, GLYPH_IDX.WAVE, 7.2 + r * 0.03, ANIM_KIND.WATER, r * 1.4, 0.03, 2.4, 1.12);
    pb.setLastNormal(0, 1, 0.2);
  }

  return { pb, sb };
}
