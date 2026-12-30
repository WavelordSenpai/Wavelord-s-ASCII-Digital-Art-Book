import * as THREE from 'three';
import { GLYPH_IDX } from './atlas';
import { addDefinedPerson3D } from './definedPerson';
import { addOpenBookBase, addStarField } from './dioramaBook';
import { ANIM_KIND, hash, mix, PointBuilder } from './pointCloud';
import { SolidBuilder } from './solidLayer';
import type { BuiltWorld3D } from './worldsTemple3d';

const TAU = Math.PI * 2;

// SCENE 2 — NEO KYOTO CYBERPUNK (Clean, bright, defined, ZERO jumble!)
// 1 Focal Object: Neon Cyber Pagoda Tower (left-back)
// 2 Supporting Objects: Steaming Ramen Noodle Cart (right) + Defined Standing Person w/ Umbrella (front-center)
// Ordered 2.0s growth: book -> street & puddles -> pagoda tower -> ramen cart -> defined person -> sky-craft & rain
export function buildNeoKyotoScene2(shadowTex: THREE.CanvasTexture): BuiltWorld3D {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();

  addStarField(pb, 95, 9.5, 16.5, 0.0, 0x99e8ff);

  // 0.00s — Stage 1: Open living 3D book base
  sb.addOpenBookSolid(shadowTex, 0.0);
  addOpenBookBase(pb, 0.0, false);

  // 0.25s — Stage 2: Wet asphalt street base & glowing cyan/magenta puddles
  sb.addDisc(3.05, 1.92, 0x050817, 0, 0.22, 0, 0.94, 0.22);
  for (let ix = -15; ix <= 15; ix++) {
    for (let iz = -10; iz <= 10; iz++) {
      const x = ix * 0.2;
      const z = iz * 0.19;
      if ((x * x) / 9.2 + (z * z) / 3.7 > 1.0) continue;
      const leftPuddle = Math.hypot(x + 1.05, z - 0.55) < 0.78;
      const rightPuddle = Math.hypot(x - 1.15, z - 0.45) < 0.74;
      const isPuddle = leftPuddle || rightPuddle;
      const hex = leftPuddle ? 0x00eeff : rightPuddle ? 0xff42a6 : 0x263262;
      const glyph = isPuddle ? GLYPH_IDX.WAVE : (ix + iz) % 2 === 0 ? GLYPH_IDX.COLON : GLYPH_IDX.SEMI;
      pb.addHex(
        x,
        0.245,
        z,
        hex,
        isPuddle ? 0.18 : 0.155,
        glyph,
        0.25 + (Math.abs(ix) + Math.abs(iz)) * 0.01,
        isPuddle ? ANIM_KIND.WATER : ANIM_KIND.STATIC,
        x + z,
        0.018,
        2.1,
        isPuddle ? 1.24 : 0.78
      );
      pb.setLastNormal(0, 1, 0.18);
    }
  }

  // 0.55s — Stage 3 (FOCAL OBJECT): Single Defined Neon Cyber Pagoda Tower (left-rear, plenty of dark space around)
  const tx = -1.55;
  const tz = -0.82;
  const tw = 1.26;
  const td = 1.14;
  const th = 3.55;
  sb.addCylinder(0.56, 0.64, th, 12, 0x080b1c, tx, 0.26 + th * 0.5, tz, 0.96, 0.55, true);

  const floors = 17;
  for (let iy = 0; iy < floors; iy++) {
    const v = iy / (floors - 1);
    const y = 0.36 + v * th;
    const bandNeon = iy % 4 === 0 ? (iy % 8 === 0 ? 0x00f2ff : 0xff3ca4) : 0;
    for (let side = 0; side < 4; side++) {
      for (let s = 0; s < 7; s++) {
        const u = s / 6 - 0.5;
        const x = side < 2 ? tx + u * tw : tx + (side === 2 ? -0.5 : 0.5) * tw;
        const z = side >= 2 ? tz + u * td : tz + (side === 0 ? 0.5 : -0.5) * td;
        const isEdge = s === 0 || s === 6;
        const isWin = !isEdge && iy > 1 && s % 2 === 1 && hash(iy * 29 + s * 11 + side) > 0.22;
        if (!isEdge && !isWin && !bandNeon) continue;

        const nx = side === 2 ? -1 : side === 3 ? 1 : u * 0.4;
        const nz = side === 0 ? 1 : side === 1 ? -1 : u * 0.4;
        const hex = isEdge
          ? (iy % 2 === 0 ? 0x00f0ff : 0x5288ff)
          : bandNeon
          ? bandNeon
          : isWin
          ? (s % 3 === 0 ? 0xffd272 : 0x00e5ff)
          : 0x354880;
        const glyph = isEdge ? GLYPH_IDX.HASH : bandNeon ? GLYPH_IDX.EQ : GLYPH_IDX.PERCENT;
        pb.addHex(
          x,
          y,
          z,
          hex,
          isEdge ? 0.185 : 0.17,
          glyph,
          0.55 + v * 0.38,
          isEdge ? ANIM_KIND.FLICKER : ANIM_KIND.STATIC,
          iy + s,
          0,
          0.8,
          isEdge ? 1.38 : 1.18
        );
        pb.setLastNormal(nx, 0.18, nz);
      }
    }
  }

  // Swept cyber-pagoda roof atop tower (`^`, `@`) + glowing giant `波` holographic crest (NO box behind it!)
  const roofBase = 0.36 + th + 0.08;
  for (let layer = 0; layer < 5; layer++) {
    const u = layer / 4;
    const rw = tw * mix(0.84, 0.24, u);
    const rd = td * mix(0.82, 0.24, u);
    const segs = 24 - layer * 3;
    for (let is = 0; is < segs; is++) {
      const a = (is / segs) * TAU;
      const isEave = layer === 0;
      pb.addHex(
        tx + Math.cos(a) * rw,
        roofBase + u * 0.68,
        tz + Math.sin(a) * rd,
        isEave ? 0xff3ca4 : u > 0.6 ? 0x00f2ff : 0x4b74eb,
        isEave ? 0.185 : 0.17,
        isEave ? GLYPH_IDX.AT : GLYPH_IDX.CARET,
        0.85 + u * 0.15,
        ANIM_KIND.STATIC,
        0,
        0,
        1,
        isEave ? 1.36 : 1.1
      );
      pb.setLastNormal(Math.cos(a) * 0.7, 0.7, Math.sin(a) * 0.7);
    }
  }
  pb.addHex(tx, roofBase + 1.18, tz + 0.08, 0x00f6ff, 0.96, GLYPH_IDX.NAMI, 0.98, ANIM_KIND.FLICKER, 0, 0.01, 0.8, 1.48);
  pb.addHalo({ x: tx, y: roofBase + 0.9, z: tz + 0.2, scale: 3.1, color: 0x00f0ff, opacity: 0.52, birth: 0.95, kind: 'pulse' });

  // 1.00s — Stage 4 (SUPPORTING OBJECT 1): Unmistakable Steaming Ramen Cart (right side `x = +1.72, z = +0.18`)
  const cx = 1.72;
  const cz = 0.18;
  sb.addCylinder(0.45, 0.45, 0.62, 10, 0x160c09, cx, 0.78, cz, 0.94, 1.0, true);

  // Two distinct spoked cart wheels (`o`, `+`)
  for (const side of [-1, 1]) {
    const wx = cx + side * 0.52;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      pb.addHex(wx, 0.46 + Math.sin(a) * 0.21, cz + Math.cos(a) * 0.21, 0xd88836, 0.145, GLYPH_IDX.OH, 1.0, ANIM_KIND.STATIC, 0, 0, 1, 1.24);
      pb.setLastNormal(side, 0.25, 0.4);
    }
    pb.addHex(wx, 0.46, cz, 0xffd578, 0.14, GLYPH_IDX.PLUS, 1.02, ANIM_KIND.STATIC, 0, 0, 1, 1.28);
  }

  // Cart timber counter + warm glowing broth counter + roof awning
  for (let iy = 0; iy < 5; iy++) {
    const y = 0.54 + iy * 0.15;
    for (let ix = -4; ix <= 4; ix++) {
      const isTop = iy === 4;
      pb.addHex(
        cx + ix * 0.15,
        y,
        cz + 0.34,
        isTop ? 0xffc95e : iy % 2 === 0 ? 0xa34e26 : 0x6e3116,
        isTop ? 0.165 : 0.155,
        isTop ? GLYPH_IDX.EQ : GLYPH_IDX.HASH,
        1.04 + iy * 0.03,
        ANIM_KIND.STATIC,
        0,
        0,
        1,
        isTop ? 1.28 : 1.06
      );
      pb.setLastNormal(0, isTop ? 0.8 : 0.2, 0.9);
    }
  }
  // Support posts + sloped striped canopy
  for (const px of [-0.56, 0.56]) {
    for (let py = 0; py < 6; py++) {
      pb.addHex(cx + px, 1.18 + py * 0.15, cz + 0.32, 0xffc45e, 0.145, GLYPH_IDX.BAR, 1.12, ANIM_KIND.STATIC, 0, 0, 1, 1.25);
    }
  }
  for (let ix = -5; ix <= 5; ix++) {
    for (let iz = -2; iz <= 2; iz++) {
      const isStripe = Math.abs(ix) % 2 === 0;
      pb.addHex(
        cx + ix * 0.14,
        2.06 - Math.abs(iz) * 0.06,
        cz + iz * 0.16,
        isStripe ? 0xff4238 : 0xffe4a0,
        0.16,
        GLYPH_IDX.CARET,
        1.18,
        ANIM_KIND.STATIC,
        0,
        0,
        1,
        isStripe ? 1.28 : 1.22
      );
      pb.setLastNormal(0, 0.88, iz * 0.25);
    }
  }
  // Glowing stall lantern (`灯`) & rising warm broth steam (`~`)
  pb.addHex(cx - 0.66, 1.72, cz + 0.42, 0xffb845, 0.32, GLYPH_IDX.LANTERN, 1.22, ANIM_KIND.FLICKER, 1, 0.015, 0.8, 1.48);
  pb.addHalo({ x: cx - 0.66, y: 1.72, z: cz + 0.42, scale: 2.1, color: 0xffa030, opacity: 0.72, birth: 1.22, kind: 'pulse' });
  for (let st = 0; st < 8; st++) {
    pb.addHex(
      cx + (hash(st * 7) - 0.5) * 0.42,
      1.26,
      cz + 0.18 + (hash(st * 13) - 0.5) * 0.2,
      0xffe8c2,
      0.135,
      GLYPH_IDX.TILDE,
      1.24,
      ANIM_KIND.DRIFT,
      st / 8,
      0.06,
      0.48,
      0.92,
      1.26,
      2.35,
      1,
      0
    );
  }

  // 1.32s — Stage 5 (SUPPORTING OBJECT 2): DEFINED STANDING PERSON w/ Neon Umbrella in Foreground (`x = -0.06, z = +1.18`)
  addDefinedPerson3D(pb, sb, shadowTex, {
    x: -0.06,
    y: 0.24,
    z: 1.18,
    scale: 1.16,
    birth: 1.32,
    coatColor: 0x1c254d,
    trimColor: 0x00f2ff,
    skinColor: 0xf6d3b2,
    eyeColor: 0xffffff,
    bootColor: 0x141a34,
    hat: 'umbrella',
    umbrellaColor: 0xff329e,
    umbrellaTrim: 0x00f2ff,
  });

  // 1.68s — Stage 6: Two Clean Hovering Sky-Lane Craft high above + crisp neon rain drops
  for (let c = 0; c < 2; c++) {
    const rad = 2.6 + c * 0.55;
    const cy = 4.0 + c * 0.75;
    const col = c === 0 ? 0x00f2ff : 0xff3ca4;
    for (let t0 = 0; t0 < 5; t0++) {
      pb.addHex(
        Math.cos(c * 2.2) * rad,
        cy,
        Math.sin(c * 2.2) * rad,
        t0 === 0 ? 0xffffff : col,
        t0 === 0 ? 0.21 : 0.15,
        t0 === 0 ? GLYPH_IDX.AT : GLYPH_IDX.EQ,
        1.68 + t0 * 0.03,
        ANIM_KIND.ORBIT,
        c * 2.4 - t0 * 0.09,
        rad,
        c === 0 ? 0.85 : -0.72,
        1.36 - t0 * 0.12,
        0,
        0.1,
        0,
        0
      );
    }
  }

  // Sparse sparkling neon rain (no clutter!)
  for (let i = 0; i < 95; i++) {
    pb.addHex(
      (hash(i * 11) - 0.5) * 6.2,
      0.5,
      (hash(i * 17) - 0.5) * 4.2,
      i % 4 === 0 ? 0x00f0ff : i % 7 === 0 ? 0xff3ca4 : 0x9fc2ff,
      0.13,
      GLYPH_IDX.BAR,
      1.72 + (i % 10) * 0.025,
      ANIM_KIND.DRIFT,
      hash(i * 5),
      0.04,
      4.4 + hash(i) * 1.4,
      0.86,
      0.28,
      6.0,
      -1,
      0
    );
  }

  return { pb, sb };
}
