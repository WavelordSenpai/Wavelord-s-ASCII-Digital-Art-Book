import * as THREE from 'three';
import { GLYPH_IDX, rampGlyph } from './atlas';
import { addDefinedPerson3D } from './definedPerson';
import { addOpenBookBase, addStarField } from './dioramaBook';
import { ANIM_KIND, hash, mix, PointBuilder } from './pointCloud';
import { SolidBuilder } from './solidLayer';
import type { BuiltWorld3D } from './worldsTemple3d';

const TAU = Math.PI * 2;

// SCENE 3 — CASTLE SIEGE (Defined, bright, compact diorama, ZERO jumble!)
// 1 Focal Object: Two-Tier Japanese Fortress Keep w/ Crimson Banners, Braziers & 炎 Crest (center-rear)
// 2 Supporting Objects: Wooden Siege Catapult w/ Molten Volley (left-front) + Defined Samurai Defender w/ Spear (right-front)
// Ordered 2.0s growth: book -> stone ridge -> fortress keep & banners -> catapult -> samurai defender -> embers & volley
export function buildCastleSiegeScene3(shadowTex: THREE.CanvasTexture): BuiltWorld3D {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();

  addStarField(pb, 95, 9.5, 16.5, 0.0, 0xffd2ad);

  // 0.00s — Stage 1: Open living 3D book base
  sb.addOpenBookSolid(shadowTex, 0.0);
  addOpenBookBase(pb, 0.0, false);

  // 0.22s — Stage 2: Stepped rocky fortress bluff (steel/rust stone with normal shade + glint)
  sb.addDisc(3.05, 1.92, 0x12090d, 0, 0.22, 0, 0.94, 0.22);
  sb.addCylinder(1.42, 2.05, 0.56, 12, 0x140a0e, 0, 0.48, -0.35, 0.95, 0.26, true);
  for (let i = 0; i < 640; i++) {
    const a = hash(i * 3.1 + 5) * TAU;
    const r = Math.sqrt(hash(i * 7.3 + 11)) * 2.75;
    const dx = Math.cos(a) * r;
    const dz = Math.sin(a) * r * 0.68;
    const hill = Math.max(0, 1 - Math.hypot(dx, dz + 0.3) / 2.25);
    const y = 0.24 + hill * 0.62;
    const isRustStone = i % 4 === 0;
    pb.addHex(
      dx,
      y,
      dz,
      isRustStone ? 0x8f4e3c : 0x564656,
      0.175,
      rampGlyph(0.32 + hill * 0.55, i),
      0.22 + (r / 2.75) * 0.22,
      ANIM_KIND.STATIC,
      0,
      0,
      1,
      0.92 + hill * 0.25
    );
    pb.setLastNormal(dx * 0.35, 0.9, dz * 0.35);
  }

  // 0.48s — Stage 3 (FOCAL OBJECT): Defined 2-Tier Japanese Fortress Keep (center-rear `x = 0, z = -0.45`)
  const kz = -0.45;
  const tiers: Array<[number, number, number, number]> = [
    [0.72, 1.38, 1.25, 0.96],
    [2.05, 0.96, 1.05, 0.78],
  ];

  for (let ti = 0; ti < tiers.length; ti++) {
    const [baseY, w, h, d] = tiers[ti];
    const birthT = 0.48 + ti * 0.22;
    sb.addBox(w * 1.82, h * 0.94, d * 1.82, 0x14090e, 0, baseY + h * 0.48, kz, 0.96, birthT, true);

    const rows = Math.round(h * 5.2);
    for (let iy = 0; iy < rows; iy++) {
      const y = baseY + iy * 0.19;
      for (let side = 0; side < 4; side++) {
        for (let s = 0; s < 9; s++) {
          const u = s / 8 - 0.5;
          const x = side < 2 ? u * w * 2 : (side === 2 ? -1 : 1) * w;
          const z = kz + (side >= 2 ? u * d * 2 : (side === 0 ? 1 : -1) * d);
          const nx = side === 2 ? -1 : side === 3 ? 1 : u * 0.3;
          const nz = side === 0 ? 1 : side === 1 ? -1 : u * 0.3;

          const isGate = ti === 0 && side === 0 && Math.abs(u) < 0.2 && iy < 4;
          const isWindow = ti === 1 && Math.abs(u) < 0.18 && iy >= 2 && iy <= 3;
          const isCorner = s === 0 || s === 8;
          const isTopGold = iy === rows - 1;
          const glyph = isGate || isWindow
            ? GLYPH_IDX.AT
            : isCorner || isTopGold
            ? GLYPH_IDX.HASH
            : (s + iy) % 2 === 0
            ? GLYPH_IDX.PERCENT
            : GLYPH_IDX.SEMI;
          const hex = isGate || isWindow
            ? 0xffe48c
            : isTopGold
            ? 0xffbd52
            : isCorner
            ? 0xa85e50
            : 0x6f4a56;
          pb.addHex(
            x,
            y,
            z,
            hex,
            isGate || isWindow || isTopGold ? 0.19 : 0.18,
            glyph,
            birthT + (iy / rows) * 0.18,
            isGate || isWindow ? ANIM_KIND.FLICKER : ANIM_KIND.STATIC,
            s + iy,
            0,
            0.85,
            isGate || isWindow ? 1.44 : isTopGold ? 1.3 : isCorner ? 1.12 : 0.94
          );
          pb.setLastNormal(nx, 0.2, nz);
        }
      }
    }

    // Swept bronze-trimmed pagoda castle eaves (`^`, `@`)
    const ry = baseY + h;
    for (let layer = 0; layer < 4; layer++) {
      const v = layer / 3;
      const rw = w * mix(1.34, 0.56, v);
      const rd = d * mix(1.3, 0.54, v);
      const segs = 26 - layer * 4;
      for (let is = 0; is < segs; is++) {
        const a = (is / segs) * TAU;
        const isEave = layer === 0;
        pb.addHex(
          Math.cos(a) * rw,
          ry + v * 0.54,
          kz + Math.sin(a) * rd,
          isEave ? 0xffa042 : 0x5c3642,
          isEave ? 0.185 : 0.175,
          isEave ? GLYPH_IDX.AT : GLYPH_IDX.CARET,
          birthT + 0.18 + v * 0.1,
          ANIM_KIND.STATIC,
          0,
          0,
          1,
          isEave ? 1.34 : 0.98
        );
        pb.setLastNormal(Math.cos(a) * 0.72, 0.68, Math.sin(a) * 0.72);
      }
    }
  }

  // Two crisp flanking Crimson Banners & Flaming Iron Braziers (`x = ±1.48, z = 0.52`)
  for (const bx of [-1.48, 1.48]) {
    // Tall crimson banner on castle edge
    for (let py = 0; py < 8; py++) {
      pb.addHex(bx * 0.85, 1.85 + py * 0.16, kz + 0.95, 0xe03428, 0.18, GLYPH_IDX.HASH, 0.88, ANIM_KIND.SWAY, py, 0.025, 2.0, 1.28);
      pb.setLastNormal(0, 0.2, 1);
    }
    // Iron brazier bowl + crackling flames (`@`, `#`)
    pb.addHex(bx, 0.78, 0.52, 0x564656, 0.22, GLYPH_IDX.EQ, 0.85, ANIM_KIND.STATIC, 0, 0, 1, 1.05);
    pb.addHalo({ x: bx, y: 1.15, z: 0.52, scale: 2.1, color: 0xff6e2b, opacity: 0.76, birth: 0.9, kind: 'pulse', phase: bx });
    for (let f = 0; f < 16; f++) {
      const bright = f % 3 === 0;
      pb.addHex(
        bx + (hash(f * 3) - 0.5) * 0.24,
        0.92 + hash(f * 7) * 0.52,
        0.52 + (hash(f * 11) - 0.5) * 0.22,
        bright ? 0xffe69c : 0xff5a22,
        0.185,
        bright ? GLYPH_IDX.AT : GLYPH_IDX.HASH,
        0.9 + f * 0.01,
        ANIM_KIND.FLICKER,
        f,
        0.05,
        1.25,
        1.38
      );
    }
  }

  // Towering glowing `炎` (Flame/Siege) crest high above keep roof
  pb.addHex(0, 4.42, kz + 0.1, 0xffd880, 1.18, GLYPH_IDX.FLAME, 0.96, ANIM_KIND.FLICKER, 0, 0.02, 0.65, 1.48);
  pb.addHalo({ x: 0, y: 4.42, z: kz + 0.1, scale: 3.1, color: 0xff6b2b, opacity: 0.48, birth: 0.96, kind: 'pulse' });

  // 1.08s — Stage 4 (SUPPORTING OBJECT 1): Defined Wooden Siege Catapult (`x = -1.92, z = +1.05`)
  const cx = -1.92;
  const cz = 1.05;
  const cy = 0.34;
  // 4 bronze-rimmed wooden wheels (`o`)
  for (const wx of [-0.38, 0.38]) {
    for (const wz of [-0.28, 0.28]) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        pb.addHex(cx + wx + Math.cos(a) * 0.14, cy + 0.14 + Math.sin(a) * 0.14, cz + wz, 0xd88838, 0.125, GLYPH_IDX.OH, 1.08, ANIM_KIND.STATIC, 0, 0, 1, 1.24);
        pb.setLastNormal(0, 0.35, Math.sign(wz));
      }
    }
  }
  // Wooden chassis rails (`=`) + A-frame uprights (`|`)
  for (let ix = -3; ix <= 3; ix++) {
    pb.addHex(cx + ix * 0.14, cy + 0.22, cz - 0.18, 0x8f4e28, 0.15, GLYPH_IDX.EQ, 1.1, ANIM_KIND.STATIC, 0, 0, 1, 1.14);
    pb.addHex(cx + ix * 0.14, cy + 0.22, cz + 0.18, 0x8f4e28, 0.15, GLYPH_IDX.EQ, 1.1, ANIM_KIND.STATIC, 0, 0, 1, 1.14);
  }
  for (let iy = 0; iy < 5; iy++) {
    pb.addHex(cx + 0.1, cy + 0.28 + iy * 0.14, cz, 0xb87032, 0.145, GLYPH_IDX.BAR, 1.15, ANIM_KIND.STATIC, 0, 0, 1, 1.2);
  }
  // Angled throwing arm (`/`) + glowing molten boulder (`@`) ready to launch!
  for (let s = 0; s < 8; s++) {
    const u = s / 7;
    pb.addHex(mix(cx + 0.22, cx - 0.48, u), mix(cy + 0.35, cy + 1.08, u), cz, 0xffc660, 0.145, GLYPH_IDX.SLASH, 1.2, ANIM_KIND.STATIC, 0, 0, 1, 1.26);
  }
  pb.addHex(cx - 0.5, cy + 1.15, cz, 0xff7b29, 0.32, GLYPH_IDX.AT, 1.24, ANIM_KIND.FLICKER, 3, 0.015, 1.1, 1.44);
  pb.addHalo({ x: cx - 0.5, y: cy + 1.15, z: cz, scale: 1.5, color: 0xff7b29, opacity: 0.72, birth: 1.24, kind: 'pulse' });

  // 1.35s — Stage 5 (SUPPORTING OBJECT 2): DEFINED CASTLE SAMURAI DEFENDER (`x = +1.76, z = +1.08`)
  addDefinedPerson3D(pb, sb, shadowTex, {
    x: 1.76,
    y: 0.26,
    z: 1.08,
    scale: 1.18,
    birth: 1.35,
    coatColor: 0x7c2020,
    trimColor: 0xffd268,
    skinColor: 0xf6d3b2,
    eyeColor: 0xffffff,
    bootColor: 0x24161e,
    hat: 'samurai',
  });

  // 1.65s — Stage 6: Two crisp flaming catapult volley arcs + rising siege embers
  for (let arc = 0; arc < 2; arc++) {
    const startX = -1.9 + arc * 0.35;
    const endX = 0.2 + arc * 0.55;
    const startZ = 0.85 - arc * 0.4;
    const endZ = kz + 0.5;
    const peak = 2.9 + arc * 0.65;
    for (let s = 0; s < 14; s++) {
      const u = s / 13;
      const isHead = s === 13;
      pb.addHex(
        mix(startX, endX, u),
        mix(1.45, 2.2, u) + Math.sin(u * Math.PI) * peak,
        mix(startZ, endZ, u),
        isHead ? 0xfff4c8 : 0xff7828,
        isHead ? 0.24 : 0.145,
        isHead ? GLYPH_IDX.AT : GLYPH_IDX.SLASH,
        1.65 + arc * 0.08 + u * 0.22,
        ANIM_KIND.FLICKER,
        arc + s,
        0.02,
        1.4,
        isHead ? 1.44 : 1.24
      );
    }
  }

  for (let e = 0; e < 64; e++) {
    pb.addHex(
      (hash(e * 13) - 0.5) * 5.8,
      0.5,
      (hash(e * 23) - 0.5) * 3.8,
      e % 3 === 0 ? 0xffe49c : 0xff6e29,
      0.155,
      e % 2 === 0 ? GLYPH_IDX.AT : GLYPH_IDX.STAR,
      1.72 + (e % 8) * 0.03,
      ANIM_KIND.DRIFT,
      hash(e * 3),
      0.16,
      0.65 + hash(e) * 0.75,
      1.3,
      0.35,
      5.8,
      1,
      0
    );
  }

  return { pb, sb };
}
