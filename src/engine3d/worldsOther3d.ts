import * as THREE from 'three';
import { GLYPH_IDX, rampGlyph } from './atlas';
import { addBookWaterBasin, addOpenBookBase, addPaperLantern3D, addStarField } from './dioramaBook';
import { ANIM_KIND, hash, mix, PointBuilder } from './pointCloud';
import { SolidBuilder } from './solidLayer';
import { addAsciiKage, type BuiltWorld3D } from './worldsTemple3d';

const TAU = Math.PI * 2;

// CH 0 — Prologue: Glowing 3D ASCII Globe of Tiny Worlds hovering above open book + 波 focal kanji
export function buildPrologue3D(shadowTex: THREE.CanvasTexture): BuiltWorld3D {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();
  addStarField(pb, 150, 8.8, 17.5, 0.0, 0xe2e8ff);
  sb.addOpenBookSolid(shadowTex, 0.0);
  addOpenBookBase(pb, 0.0, true);

  const cx = 0;
  const cy = 3.55;
  const cz = 0;
  const R = 1.95;

  // Dark recessed ocean sphere core (prevents rear bleed without showing flat bright polygons!)
  sb.addSphere(R * 0.88, 16, 12, 0x050d24, cx, cy, cz, 0.94, 0.4, false);
  sb.addContactShadow(shadowTex, 0, 0.25, 0, 3.6, 3.0, 0.68);

  // Reduced from 2900 → 1650 overlapping real ASCII letters for silky 60 FPS!
  for (let i = 0; i < 1650; i++) {
    const theta = hash(i * 2.1 + 3) * TAU;
    const phi = Math.acos(2 * hash(i * 3.7 + 19) - 1);
    const x = cx + R * Math.sin(phi) * Math.cos(theta);
    const y = cy + R * Math.cos(phi);
    const z = cz + R * Math.sin(phi) * Math.sin(theta);
    const continent = Math.sin(theta * 3.0 + Math.cos(phi * 2.4)) * Math.sin(phi * 2.5);
    const isLand = continent > 0.24;
    const isCrest = Math.abs(continent - 0.24) < 0.06;
    const glyph = isCrest
      ? GLYPH_IDX.AT
      : isLand
      ? (i % 2 === 0 ? GLYPH_IDX.HASH : GLYPH_IDX.PERCENT)
      : (i % 3 === 0 ? GLYPH_IDX.TILDE : i % 2 === 0 ? GLYPH_IDX.SEMI : GLYPH_IDX.COLON);
    pb.addHex(x, y, z, isCrest ? 0xffd27a : isLand ? 0x52bd78 : 0x2f6cf0, isCrest ? 0.175 : 0.175, glyph, 0.4 + hash(i) * 1.1, ANIM_KIND.ORBIT, theta, Math.sin(phi) * R, 0.16, isCrest ? 1.3 : isLand ? 1.08 : 0.88, cx, 0.0, cz, 0);
  }

  for (let ring = 0; ring < 2; ring++) {
    const rr = R + 0.55 + ring * 0.42;
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * TAU;
      const tilt = ring === 0 ? 0.42 : -0.35;
      pb.addHex(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * Math.sin(tilt), cz + Math.sin(a) * rr, ring === 0 ? 0xffcc5e : 0x6ba8ff, 0.17, ring === 0 ? (i % 3 === 0 ? GLYPH_IDX.AT : GLYPH_IDX.STAR) : GLYPH_IDX.PLUS, 0.9 + (i / 72) * 0.6, ANIM_KIND.ORBIT, a, rr, ring === 0 ? 0.34 : -0.25, 1.28, cx, 0.24, cz, 0);
    }
  }

  pb.addHex(cx, cy, cz + 0.08, 0xfff6d2, 1.75, GLYPH_IDX.NAMI, 1.1, ANIM_KIND.FLICKER, 0, 0.04, 0.5, 1.48);
  pb.addHalo({ x: cx, y: cy, z: cz, scale: 4.5, color: 0x4f82ea, opacity: 0.42, birth: 0.7, kind: 'pulse' });
  pb.addHalo({ x: cx, y: cy, z: cz, scale: 2.4, color: 0xffc766, opacity: 0.48, birth: 1.0, kind: 'pulse', phase: 1.2 });

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const rad = R + 1.18;
    addPaperLantern3D(pb, Math.cos(a) * rad, cy + Math.sin(a * 2) * 0.8, Math.sin(a) * rad, 0.65, 1.3 + i * 0.12, a, 0.2, 1.2, 6.4, i % 2 ? 'nami' : 'kage');
  }
  return { pb, sb };
}

// CH 2 — Neo Kyoto Cyberpunk: Pure ASCII skyscrapers, neon cyan/magenta letters, huge 波/影 kanji, ASCII '@' Kage
export function buildNeoKyoto3D(shadowTex: THREE.CanvasTexture): BuiltWorld3D {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();
  addStarField(pb, 80, 9.5, 16.0, 0.0, 0x8beeff);
  sb.addOpenBookSolid(shadowTex, 0.0);
  sb.addDisc(3.15, 1.98, 0x050714, 0, 0.22, 0, 0.94, 0.2);
  addOpenBookBase(pb, 0.0, false);

  // Rain-slicked street plane in '~', '=', ';', ':'
  for (let ix = -18; ix <= 18; ix++) {
    for (let iz = -12; iz <= 12; iz++) {
      const x = ix * 0.18;
      const z = iz * 0.17;
      const puddle = Math.sin(x * 2.2) * Math.cos(z * 2.4) > 0.28;
      pb.addHex(x, 0.25, z, puddle ? (ix < 0 ? 0x00eeff : 0xff3ca0) : 0x1d2654, 0.17, puddle ? GLYPH_IDX.TILDE : ((ix + iz) % 2 === 0 ? GLYPH_IDX.COLON : GLYPH_IDX.SEMI), 0.4, puddle ? ANIM_KIND.WATER : ANIM_KIND.STATIC, x + z, 0.012, 2.2, puddle ? 1.18 : 0.72);
    }
  }

  // Skyscrapers: dark inset occlusion boxes + dense neon ASCII edges ('#', '@') & windows ('%', '+', ':')
  const towers: Array<[number, number, number, number, number, number]> = [
    [-2.1, -0.8, 0.98, 4.4, 0.92, 0x00f0ff],
    [-0.9, -1.2, 1.05, 5.5, 0.98, 0xff2e9a],
    [0.5, -1.1, 1.08, 4.8, 1.02, 0xffcb5c],
    [1.8, -0.7, 0.92, 4.1, 0.88, 0x00f0ff],
    [-1.4, 0.65, 0.76, 2.8, 0.74, 0xff2e9a],
    [1.6, 0.75, 0.74, 2.5, 0.72, 0x00f0ff],
  ];
  for (let ti = 0; ti < towers.length; ti++) {
    const [tx, tz, tw, th, td, neon] = towers[ti];
    sb.addBox(tw * 0.86, th * 0.96, td * 0.86, 0x060816, tx, 0.24 + th * 0.48, tz, 0.96, 0.6 + ti * 0.18, true);
    for (let iy = 0; iy < Math.round(th * 5.2); iy++) {
      const y = 0.32 + iy * 0.19;
      const winBand = iy % 2 === 0;
      for (let side = 0; side < 4; side++) {
        for (let s = 0; s < 6; s++) {
          const u = s / 5 - 0.5;
          const x = side < 2 ? tx + u * tw : tx + (side === 2 ? -0.5 : 0.5) * tw;
          const z = side >= 2 ? tz + u * td : tz + (side === 0 ? 0.5 : -0.5) * td;
          const isEdge = s === 0 || s === 5;
          const lit = winBand && hash(ti * 101 + iy * 19 + s * 7) > 0.28;
          if (!isEdge && !lit && s % 2 !== 0) continue;
          const glyph = isEdge
            ? GLYPH_IDX.HASH
            : lit
            ? (s % 2 ? GLYPH_IDX.PERCENT : GLYPH_IDX.AT)
            : GLYPH_IDX.COLON;
          pb.addHex(x, y, z, isEdge ? neon : lit ? (s % 2 ? neon : 0xffe08a) : 0x263163, isEdge ? 0.18 : 0.165, glyph, 0.7 + ti * 0.18 + (y / th) * 0.8, isEdge ? ANIM_KIND.FLICKER : ANIM_KIND.STATIC, ti + iy, 0, 0.8, isEdge ? 1.4 : lit ? 1.18 : 0.68);
        }
      }
    }
    pb.addHalo({ x: tx, y: th * 0.65, z: tz + 0.55, scale: 2.5, color: neon, opacity: 0.42, birth: 1.2 + ti * 0.15, kind: 'pulse', phase: ti });
  }

  // Huge bold readable neon 波 & 影 billboards (dark backing inset!)
  sb.addBox(0.84, 0.94, 0.08, 0x031118, -1.42, 2.38, 1.14, 0.92, 1.6, true);
  sb.addBox(0.84, 0.94, 0.08, 0x180310, 1.56, 2.18, 1.14, 0.92, 1.6, true);
  pb.addHex(-1.42, 2.38, 1.25, 0x00f6ff, 1.12, GLYPH_IDX.NAMI, 1.7, ANIM_KIND.FLICKER, 1, 0.01, 1.2, 1.48);
  pb.addHex(1.56, 2.18, 1.25, 0xff3ca4, 1.08, GLYPH_IDX.KAGE, 1.8, ANIM_KIND.FLICKER, 2, 0.01, 1.4, 1.48);

  // Orbiting flying cars in '@', '='
  for (let c = 0; c < 6; c++) {
    const rad = 2.6 + (c % 2) * 0.8;
    const cy = 2.4 + c * 0.55;
    const col = c % 2 ? 0x00f0ff : 0xff3ca4;
    for (let t0 = 0; t0 < 6; t0++) {
      pb.addHex(Math.cos(c) * rad, cy, Math.sin(c) * rad, t0 === 0 ? 0xffffff : col, t0 === 0 ? 0.2 : 0.15, t0 === 0 ? GLYPH_IDX.AT : GLYPH_IDX.EQ, 1.5, ANIM_KIND.ORBIT, c * 1.1 - t0 * 0.08, rad, c % 2 ? 0.85 : -0.72, 1.32 - t0 * 0.1, 0, 0.12, 0, 0);
    }
  }

  // ASCII '@' Kage with cyan & magenta '#' neon trim + crossed katanas!
  const kx = 0.05;
  const kz = 1.18;
  sb.addContactShadow(shadowTex, kx, 0.26, kz, 1.25, 0.9, 0.78);
  addAsciiKage(pb, kx, 0.34, kz, 1.45, 1.8, 0x0b0a1f, 0x00f2ff);
  for (let s = -8; s <= 8; s++) {
    pb.addHex(kx + s * 0.068, 1.18 + s * 0.078, kz - 0.04, 0xff3ca4, 0.16, GLYPH_IDX.SLASH, 2.0, ANIM_KIND.STATIC, 0, 0, 1, 1.4);
  }

  // Slanted neon '|' rain
  for (let i = 0; i < 180; i++) {
    pb.addHex((hash(i * 11) - 0.5) * 6.8, 0.5, (hash(i * 17) - 0.5) * 4.5, i % 4 === 0 ? 0x00f0ff : i % 6 === 0 ? 0xff3ca4 : 0x99b8ff, 0.135, GLYPH_IDX.BAR, 1.2, ANIM_KIND.DRIFT, hash(i * 5), 0.05, 4.5 + hash(i) * 1.8, 0.9, 0.25, 6.4, -1, 0);
  }
  return { pb, sb };
}

// CH 3 — Castle Siege: Pure readable '#', '@', '%' castle keep, crimson '#' pillars, '@' gold embers, giant 炎 kanji!
export function buildSiege3D(shadowTex: THREE.CanvasTexture): BuiltWorld3D {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();
  addStarField(pb, 110, 9.2, 16.5, 0.0, 0xffd0aa);
  sb.addOpenBookSolid(shadowTex, 0.0);
  addOpenBookBase(pb, 0.0, false);

  // Dark recessed ridge core + woven ASCII rocky ridge (':', ';', '+', '*', '%')
  sb.addCylinder(1.38, 2.25, 0.72, 12, 0x10070b, 0, 0.58, 0, 0.94, 0.4, true);
  for (let i = 0; i < 820; i++) {
    const a = hash(i * 3.1) * TAU;
    const r = Math.sqrt(hash(i * 7.3)) * 2.55;
    const hVal = 1 - r / 2.6;
    pb.addHex(Math.cos(a) * r, 0.24 + hVal * 0.85, Math.sin(a) * r * 0.72, i % 5 === 0 ? 0x8a4838 : 0x472832, 0.18, rampGlyph(hVal * 0.7, i), 0.4 + (r / 2.6) * 0.5, ANIM_KIND.STATIC, 0, 0, 1, 0.9);
  }

  // 3-tier fortress keep: dark inset box cores ONLY — every wall & roof is readable '#', '%', '@', '^'!
  const tiers: Array<[number, number, number, number]> = [
    [0.9, 1.48, 1.15, 0.98],
    [1.85, 1.14, 0.85, 0.9],
    [2.7, 0.84, 0.8, 0.76],
  ];
  for (let ti = 0; ti < tiers.length; ti++) {
    const [baseY, w, h, d] = tiers[ti];
    sb.addBox(w * 1.82, h * 0.92, d * 1.82, 0x11080c, 0, baseY + h * 0.48, 0, 0.96, 0.7 + ti * 0.35, true);
    // Castle wall faces in '#', '%', '@', ';'
    const rows = Math.round(h * 5.6);
    for (let iy = 0; iy < rows; iy++) {
      const y = baseY + iy * 0.18;
      for (let side = 0; side < 4; side++) {
        for (let s = 0; s < 11; s++) {
          const u = s / 10 - 0.5;
          const x = side < 2 ? u * w * 2 : (side === 2 ? -1 : 1) * w;
          const z = side >= 2 ? u * d * 2 : (side === 0 ? 1 : -1) * d;
          const win = iy >= 2 && iy <= 4 && Math.abs(u) < 0.18;
          const isCorner = s === 0 || s === 10;
          const glyph = win
            ? GLYPH_IDX.AT
            : isCorner
            ? GLYPH_IDX.HASH
            : (s + iy) % 2 === 0
            ? GLYPH_IDX.PERCENT
            : (iy % 3 === 0 ? GLYPH_IDX.SEMI : GLYPH_IDX.HASH);
          pb.addHex(x, y, z, win ? 0xffdf7a : isCorner ? 0x99524a : 0x6e424e, win ? 0.19 : 0.185, glyph, 0.8 + ti * 0.35, win ? ANIM_KIND.FLICKER : ANIM_KIND.STATIC, s + iy, 0, 0.8, win ? 1.42 : isCorner ? 1.08 : 0.92);
        }
      }
    }
    // Swept ASCII pagoda castle roof in '^', '#', '@' (ZERO bare triangle cones!)
    const ry = baseY + h;
    for (let layer = 0; layer < 4; layer++) {
      const v = layer / 3;
      const rw = w * mix(1.36, 0.58, v);
      const rd = d * mix(1.32, 0.56, v);
      const segs = 28 - layer * 4;
      for (let is = 0; is < segs; is++) {
        const a = (is / segs) * TAU;
        const isEave = layer === 0;
        pb.addHex(
          Math.cos(a) * rw,
          ry + v * 0.54,
          Math.sin(a) * rd,
          isEave ? 0xff9a3c : 0x5c323c,
          isEave ? 0.185 : 0.175,
          isEave ? GLYPH_IDX.HASH : GLYPH_IDX.CARET,
          0.95 + ti * 0.35 + v * 0.1,
          ANIM_KIND.STATIC,
          0,
          0,
          1,
          isEave ? 1.3 : 0.92
        );
      }
    }
  }

  // Crimson pillars & banners made strictly of red '#' letters + roaring '@' gold/orange braziers!
  for (const bx of [-1.62, 1.62]) {
    for (let py = 0; py < 8; py++) {
      pb.addHex(bx * 0.72, 1.95 + py * 0.16, 1.12, 0xd83228, 0.19, GLYPH_IDX.HASH, 1.35, ANIM_KIND.SWAY, py, 0.02, 2.0, 1.25);
    }
    pb.addHalo({ x: bx, y: 1.55, z: 0.95, scale: 2.3, color: 0xff6b2b, opacity: 0.78, birth: 1.3, kind: 'pulse', phase: bx });
    for (let i = 0; i < 36; i++) {
      const bright = i % 3 === 0;
      pb.addHex(bx + (hash(i * 3) - 0.5) * 0.28, 1.1 + hash(i * 7) * 0.65, 0.95 + (hash(i * 11) - 0.5) * 0.28, bright ? 0xffe49c : 0xff5a22, 0.19, bright ? GLYPH_IDX.AT : GLYPH_IDX.HASH, 1.3, ANIM_KIND.FLICKER, i, 0.06, 1.2, 1.38);
    }
  }

  // Flaming arrows in '/', '@', '*'
  for (let a = 0; a < 12; a++) {
    const startX = -3.1 + hash(a * 7) * 0.8;
    const endX = 0.8 + hash(a * 11) * 1.4;
    const zOff = (hash(a * 19) - 0.5) * 2.4;
    const peak = 3.2 + hash(a * 5) * 1.8;
    for (let s = 0; s < 12; s++) {
      const u = s / 11;
      pb.addHex(mix(startX, endX, u), mix(0.8, 1.8, u) + Math.sin(u * Math.PI) * peak, zOff, s === 11 ? 0xfff3c4 : 0xff7b29, s === 11 ? 0.22 : 0.145, s === 11 ? GLYPH_IDX.AT : GLYPH_IDX.SLASH, 1.5 + a * 0.12 + u * 0.3, ANIM_KIND.FLICKER, a + s, 0.02, 1.5, 1.35);
    }
  }

  // Glowing gold embers in '@' and '*'
  for (let e = 0; e < 140; e++) {
    pb.addHex((hash(e * 13) - 0.5) * 6.2, 0.5, (hash(e * 23) - 0.5) * 4.2, e % 3 === 0 ? 0xffe49c : 0xff6e29, 0.165, e % 2 === 0 ? GLYPH_IDX.AT : GLYPH_IDX.STAR, 1.4, ANIM_KIND.DRIFT, hash(e * 3), 0.18, 0.7 + hash(e) * 0.8, 1.32, 0.3, 6.4, 1, 0);
  }

  // Giant bold focal kanji: 炎 (Flame / Siege!)
  pb.addHex(0, 4.75, 0.15, 0xffd078, 1.35, GLYPH_IDX.FLAME, 1.25, ANIM_KIND.FLICKER, 0, 0.03, 0.6, 1.48);
  pb.addHalo({ x: 0, y: 4.75, z: 0.1, scale: 3.4, color: 0xff6b2b, opacity: 0.45, birth: 1.25, kind: 'pulse' });
  return { pb, sb };
}

// CH 4 — Cozy Castle Inside: ASCII timber walls, stone fireplace, glowing rainy window, '@' Kage, Kiku, cat & 火 kanji!
export function buildCozyCastle3D(shadowTex: THREE.CanvasTexture): BuiltWorld3D {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();
  addStarField(pb, 70, 9.5, 16.0, 0.0, 0xa8c8ff);
  sb.addOpenBookSolid(shadowTex, 0.0);
  addOpenBookBase(pb, 0.0, false);

  // Dark recessed back wall occlusion only
  sb.addBox(5.8, 3.05, 0.18, 0x0b060a, 0, 1.82, -1.78, 0.95, 0.4, true);

  // ASCII woven timber back wall in ':', ';', '='
  for (let ix = -15; ix <= 15; ix++) {
    for (let iy = 0; iy < 12; iy++) {
      const x = ix * 0.2;
      const y = 0.42 + iy * 0.25;
      const inWin = Math.abs(x + 1.45) < 0.72 && y > 0.95 && y < 2.85;
      const inHearth = Math.abs(x - 1.45) < 0.85 && y < 2.45;
      if (inWin || inHearth) continue;
      pb.addHex(x, y, -1.62, 0x4f3038, 0.19, iy % 2 === 0 ? GLYPH_IDX.EQ : GLYPH_IDX.SEMI, 0.45, ANIM_KIND.STATIC, 0, 0, 1, 0.88);
    }
  }

  // ASCII stone hearth surround in '#', '%', '+'
  for (let ix = -4; ix <= 4; ix++) {
    for (let iy = 0; iy < 10; iy++) {
      const x = 1.45 + ix * 0.21;
      const y = 0.36 + iy * 0.23;
      const opening = Math.abs(ix) <= 1 && iy <= 4;
      if (opening) continue;
      pb.addHex(x, y, -1.08, 0x6b5d7a, 0.195, (ix + iy) % 2 === 0 ? GLYPH_IDX.HASH : GLYPH_IDX.PERCENT, 0.8, ANIM_KIND.STATIC, 0, 0, 1, 0.95);
    }
  }

  // ASCII crimson woven rug in '#', '%', '+'
  for (let ix = -12; ix <= 12; ix++) {
    for (let iz = -7; iz <= 9; iz++) {
      const border = Math.abs(ix) === 12 || iz === -7 || iz === 9;
      pb.addHex(ix * 0.19, 0.28, iz * 0.18, border ? 0xffcb5c : 0xa63a40, 0.185, border ? GLYPH_IDX.AT : ((ix + iz) % 2 === 0 ? GLYPH_IDX.PERCENT : GLYPH_IDX.PLUS), 0.4, ANIM_KIND.STATIC, 0, 0, 1, border ? 1.2 : 0.9);
    }
  }

  // Rainy blue window frame + '|' rain streaks
  for (let rx = -4; rx <= 4; rx++) {
    pb.addHex(-1.45 + rx * 0.18, 1.2, -1.48, 0x94c2ff, 0.16, GLYPH_IDX.BAR, 0.8, ANIM_KIND.DRIFT, hash(rx * 11), 0.01, 2.6, 0.95, 0.95, 2.85, -1, 0);
  }
  for (let ix = -4; ix <= 4; ix++) {
    pb.addHex(-1.45 + ix * 0.18, 0.95, -1.5, 0x72a0e0, 0.17, GLYPH_IDX.EQ, 0.75, ANIM_KIND.STATIC, 0, 0, 1, 1.0);
    pb.addHex(-1.45 + ix * 0.18, 2.85, -1.5, 0x72a0e0, 0.17, GLYPH_IDX.EQ, 0.75, ANIM_KIND.STATIC, 0, 0, 1, 1.0);
  }

  // Roaring hearth flames in '@', '#', '%' + warm golden halo
  pb.addHalo({ x: 1.45, y: 0.98, z: -1.0, scale: 3.6, color: 0xff9a36, opacity: 0.78, birth: 1.0, kind: 'pulse' });
  for (let i = 0; i < 65; i++) {
    const h = hash(i * 3) * 0.95;
    pb.addHex(1.45 + (hash(i * 11) - 0.5) * 0.65, 0.38 + h, -0.92 + (hash(i * 17) - 0.5) * 0.25, h > 0.55 ? 0xff6e20 : h < 0.25 ? 0xfff5cc : 0xffcb5c, 0.195, h < 0.35 ? GLYPH_IDX.AT : GLYPH_IDX.HASH, 1.1, ANIM_KIND.FLICKER, i, 0.08, 1.4, 1.42);
  }

  // ASCII '@' Kage reading & sipping tea
  sb.addContactShadow(shadowTex, -0.08, 0.29, 0.15, 1.25, 1.05, 0.72);
  addAsciiKage(pb, -0.08, 0.36, 0.15, 1.25, 1.3, 0x100c1e, 0xffd272);
  pb.addHex(0.28, 0.88, 0.42, 0xfff4d4, 0.22, GLYPH_IDX.EQ, 1.4, ANIM_KIND.STATIC, 0, 0, 1, 1.35);
  for (let s = 0; s < 10; s++) {
    pb.addHex(0.32, 1.0, 0.38, 0xfff6e6, 0.145, GLYPH_IDX.TILDE, 1.5, ANIM_KIND.DRIFT, s / 10, 0.06, 0.55, 0.88, 1.0, 1.9, 1, 0);
  }

  // Luminous ASCII Kiku spirit hovering by window ('*', '%', '+')
  pb.addHalo({ x: -1.15, y: 1.95, z: -0.58, scale: 2.2, color: 0xa8e8ff, opacity: 0.52, birth: 1.5, kind: 'pulse', phase: 1.2 });
  for (let i = 0; i < 82; i++) {
    const a = hash(i * 3.9) * TAU;
    const h = hash(i * 8.1) * 0.98;
    const rad = h > 0.65 ? (1 - h) * 0.75 : 0.26;
    pb.addHex(-1.15 + Math.cos(a) * rad, 1.48 + h, -0.58 + Math.sin(a) * rad, i % 8 === 0 ? 0xffcb5c : 0xe0f6ff, 0.175, i % 3 === 0 ? GLYPH_IDX.STAR : GLYPH_IDX.PERCENT, 1.6, ANIM_KIND.SWAY, h * 3.0, 0.05, 1.6, 1.2);
  }

  // Curled sleeping cat beside fireplace in '@', 's'
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    pb.addHex(0.95 + Math.cos(a) * 0.2, 0.42 + Math.sin(a) * 0.08, 0.35 + Math.sin(a) * 0.14, 0x624d78, 0.17, i % 2 === 0 ? GLYPH_IDX.AT : GLYPH_IDX.LOWER_S, 1.6, ANIM_KIND.STATIC, 0, 0, 1, 1.0);
  }

  // Giant bold focal kanji: 火 (Hearth Fire!)
  pb.addHex(1.45, 3.05, -0.95, 0xffd578, 1.15, GLYPH_IDX.FIRE, 1.15, ANIM_KIND.FLICKER, 0, 0.02, 0.6, 1.45);
  return { pb, sb };
}

// CH 5 — Underwater: Dark blue ':'/';' sunken tower, cyan '#'/'@' edges, whale, jellyfish, bubbles, '@' diver Kage, 波 kanji!
export function buildUnderwater3D(shadowTex: THREE.CanvasTexture): BuiltWorld3D {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();
  addStarField(pb, 110, 8.8, 16.5, 0.0, 0x8ef5ff);
  sb.addOpenBookSolid(shadowTex, 0.0);
  sb.addDisc(3.15, 2.05, 0x031126, 0, 0.22, 0, 0.94, 0.2);
  addOpenBookBase(pb, 0.0, false);
  addBookWaterBasin(pb, 0, 0, 3.25, 2.15, 0.25, 0.4, { deep: 0x0b3a70, mid: 0x1678a8, foam: 0x88f5ff });

  // Sunken tower: dark recessed core + exact requested dark-blue ':'/';' & cyan '#','@' edges!
  sb.addCylinder(0.56, 0.86, 2.15, 10, 0x041224, 0, 1.32, 0, 0.94, 0.6, true);
  for (let iy = 0; iy < 15; iy++) {
    const y = 0.32 + iy * 0.16;
    const r = mix(1.02, 0.64, iy / 15);
    const isCyanTrim = iy % 4 === 0;
    for (let is = 0; is < 26; is++) {
      const a = (is / 26) * TAU;
      const isEdge = is % 6 === 0;
      const glyph = isCyanTrim || isEdge
        ? (is % 2 === 0 ? GLYPH_IDX.AT : GLYPH_IDX.HASH)
        : ((is + iy) % 2 === 0 ? GLYPH_IDX.COLON : GLYPH_IDX.SEMI);
      pb.addHex(Math.cos(a) * r, y, Math.sin(a) * r, isCyanTrim || isEdge ? 0x70f2ff : 0x266c96, 0.185, glyph, 0.8 + iy * 0.05, ANIM_KIND.STATIC, 0, 0, 1, isCyanTrim || isEdge ? 1.28 : 0.92);
    }
  }
  // Pagoda roof in '^', '#', '@', ':' (zero bare cone!)
  for (let iy = 0; iy < 8; iy++) {
    const v = iy / 7;
    const r = mix(1.42, 0.12, v);
    const segs = Math.max(6, Math.round(28 * (1 - v * 0.68)));
    for (let is = 0; is < segs; is++) {
      const a = (is / segs) * TAU;
      const isRim = iy === 0 || iy === 7;
      pb.addHex(Math.cos(a) * r, 2.58 + v * 1.02, Math.sin(a) * r, isRim ? 0x8ef8ff : 0x2a82ab, 0.185, isRim ? GLYPH_IDX.AT : GLYPH_IDX.CARET, 1.4 + v * 0.4, ANIM_KIND.STATIC, 0, 0, 1, isRim ? 1.3 : 0.98);
    }
  }

  // Bioluminescent whale overhead in '%', '#', '~'
  for (let s = 0; s < 26; s++) {
    const u = s / 25;
    const bodyR = Math.sin(u * Math.PI) * 0.42;
    const angBase = u * 0.72;
    for (let ring = 0; ring < 6; ring++) {
      const ra = (ring / 6) * TAU;
      pb.addHex(Math.cos(angBase) * 2.7, 3.9 + Math.sin(ra) * bodyR, Math.sin(angBase) * 2.7 + Math.cos(ra) * bodyR * 0.5, ring < 2 ? 0x8af8ff : 0x1d7aa8, 0.19, ring < 2 ? GLYPH_IDX.HASH : GLYPH_IDX.PERCENT, 1.2, ANIM_KIND.ORBIT, angBase, 2.7, 0.24, ring < 2 ? 1.22 : 0.95, 0, 0.25, 0, 0);
    }
  }

  // Jellyfish in '^', '~', '*'
  for (let j = 0; j < 4; j++) {
    const jx = (j % 2 === 0 ? -1 : 1) * (1.8 + (j > 1 ? 0.8 : 0));
    const jy = 2.4 + (j % 2) * 1.3;
    const jz = (j - 1.5) * 1.1;
    pb.addHalo({ x: jx, y: jy, z: jz, scale: 1.8, color: 0x52ebff, opacity: 0.45, birth: 1.6, kind: 'pulse', phase: j });
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU;
      pb.addHex(jx + Math.cos(a) * 0.26, jy + 0.12, jz + Math.sin(a) * 0.26, 0x8ef8ff, 0.18, GLYPH_IDX.CARET, 1.6, ANIM_KIND.SWAY, a, 0.04, 1.8, 1.22);
    }
    for (let t0 = 0; t0 < 3; t0++) {
      for (let d = 0; d < 5; d++) {
        pb.addHex(jx + (t0 - 1) * 0.14, jy - d * 0.16, jz, 0x8ef8ff, 0.15, GLYPH_IDX.TILDE, 1.7, ANIM_KIND.SWAY, d + t0, 0.08, 2.2, 1.05);
      }
    }
  }

  // ASCII '@' Diver Kage + bright golden 波 lantern!
  addAsciiKage(pb, -1.35, 1.1, 1.22, 1.1, 1.8, 0x0c1b36, 0x72f2ff);
  pb.addHalo({ x: -1.02, y: 1.75, z: 1.28, scale: 2.4, color: 0xffc75c, opacity: 0.8, birth: 1.9, kind: 'pulse' });
  pb.addHex(-1.02, 1.75, 1.28, 0xfff6d2, 0.42, GLYPH_IDX.NAMI, 1.9, ANIM_KIND.FLICKER, 0, 0.02, 0.9, 1.45);

  // Giant bold focal kanji: 波
  pb.addHex(0, 4.35, 0.1, 0x9ef8ff, 1.42, GLYPH_IDX.NAMI, 1.1, ANIM_KIND.FLICKER, 0, 0.02, 0.5, 1.45);

  // Rising 'o' bubbles
  for (let b = 0; b < 110; b++) {
    pb.addHex((hash(b * 7) - 0.5) * 6.0, 0.3, (hash(b * 11) - 0.5) * 4.0, 0xd4fbff, 0.145 + hash(b) * 0.05, GLYPH_IDX.OH, 1.1, ANIM_KIND.DRIFT, hash(b * 19), 0.14, 0.65 + hash(b) * 0.6, 1.05, 0.3, 6.2, 1, 0);
  }
  return { pb, sb };
}

// CH 6 — The Void: Giant layered 影 kanji monolith, orbiting ink letters, ASCII '@' Shadow Kage, immortal 12-letter lantern
export function buildVoid3D(shadowTex: THREE.CanvasTexture): BuiltWorld3D {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();
  sb.addOpenBookSolid(shadowTex, 0.0);
  addOpenBookBase(pb, 0.0, false);
  addStarField(pb, 90, 5.0, 13.5, 0.2, 0x8a7bb8);

  for (let layer = 0; layer < 4; layer++) {
    pb.addHex(0, 3.85, -1.2 - layer * 0.45, layer === 0 ? 0xe6e0fa : 0x564687, 3.0 - layer * 0.25, GLYPH_IDX.KAGE, 0.5 + layer * 0.18, ANIM_KIND.FLICKER, layer, 0.03, 0.28, 0.65 - layer * 0.1);
  }

  for (let r = 0; r < 4; r++) {
    const rad = 1.65 + r * 0.55;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * 3.9;
      pb.addHex(Math.cos(a) * rad, 2.1 + r * 0.72 + Math.sin(a * 2) * 0.35, Math.sin(a) * rad, r % 2 === 0 ? 0xc2b2ed : 0x624e99, 0.175, r % 2 === 0 ? GLYPH_IDX.PERCENT : GLYPH_IDX.SEMI, 0.7 + r * 0.18, ANIM_KIND.ORBIT, a + r * 1.3, rad, r % 2 ? 0.32 : -0.26, 0.98, 0, 0.22, 0, 0);
    }
  }

  // ASCII '@' Shadow Kage + flowing silk ribbons in '~', '%'
  addAsciiKage(pb, 0, 1.85, 0, 1.45, 1.0, 0x110b26, 0xc2b2ed);
  for (let k = -2; k <= 2; k++) {
    for (let s = 0; s < 24; s++) {
      const u = s / 23;
      pb.addHex(k * 0.16, 2.85 - u * 2.15, Math.sin(u * 6 + k) * 0.22, k === 0 ? 0xf2eeff : 0x544488, 0.175, k === 0 ? GLYPH_IDX.AT : GLYPH_IDX.TILDE, 1.1 + u * 0.5, ANIM_KIND.FLOW, u, 0.14, 0.85, k === 0 ? 1.28 : 0.9, k * 0.3, 0, 0, 0);
    }
  }

  addPaperLantern3D(pb, 0.95, 2.95, 0.65, 1.35, 1.3, 0, 0.01, 2.85, 3.08, 'nami', 0xffc75c);
  pb.addHalo({ x: 0.95, y: 2.95, z: 0.65, scale: 3.6, color: 0xffc75c, opacity: 0.88, birth: 1.3, kind: 'pulse' });
  return { pb, sb };
}

// CH 7 — Lantern Festival: OPTIMIZED TO 18 x 12-LETTER LANTERNS (60 FPS!), ASCII boat, fireworks & giant 灯 kanji!
export function buildLanternFestival3D(shadowTex: THREE.CanvasTexture): BuiltWorld3D {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();
  addStarField(pb, 110, 9.0, 17.5, 0.0, 0xffe4b8);
  sb.addOpenBookSolid(shadowTex, 0.0);
  sb.addDisc(3.22, 2.08, 0x0b071a, 0, 0.22, 0, 0.94, 0.2);
  addOpenBookBase(pb, 0.0, false);
  addBookWaterBasin(pb, 0, 0, 3.3, 2.15, 0.25, 0.4, { deep: 0x24164c, mid: 0x4b2870, foam: 0xffbe66 });

  // ASCII wooden boat in '=', '#'
  for (let bx = -10; bx <= 10; bx++) {
    const u = bx / 10;
    const curve = u * u * 0.16;
    pb.addHex(bx * 0.11, 0.38 + curve, 0.22, 0x804036, 0.18, GLYPH_IDX.EQ, 0.7, ANIM_KIND.STATIC, 0, 0, 1, 1.08);
    pb.addHex(bx * 0.11, 0.38 + curve, -0.22, 0x804036, 0.18, GLYPH_IDX.EQ, 0.7, ANIM_KIND.STATIC, 0, 0, 1, 1.08);
  }
  addAsciiKage(pb, -0.32, 0.48, 0, 0.92, 0.8, 0x160f2b, 0xffd272);
  for (let s = 0; s < 14; s++) {
    pb.addHex(0.32 + (hash(s * 3) - 0.5) * 0.25, 0.52 + hash(s * 7) * 0.65, (hash(s * 5) - 0.5) * 0.2, 0xdcf4ff, 0.17, GLYPH_IDX.STAR, 0.85, ANIM_KIND.SWAY, s, 0.03, 1.4, 1.2);
  }
  pb.addHalo({ x: 1.12, y: 0.9, z: 0, scale: 1.8, color: 0xffc75c, opacity: 0.8, birth: 0.9, kind: 'pulse' });

  // Spherical ASCII fireworks in '*', '@', '+'
  const bursts: Array<[number, number, number, number]> = [
    [-1.8, 4.9, -0.8, 0xffd272],
    [1.6, 5.4, -1.1, 0xff7b3c],
    [0.0, 5.9, -1.4, 0xfff0c2],
  ];
  for (let b = 0; b < bursts.length; b++) {
    const [bx, by, bz, col] = bursts[b];
    pb.addHalo({ x: bx, y: by, z: bz, scale: 2.9, color: col, opacity: 0.55, birth: 1.4 + b * 0.35, kind: 'pulse', phase: b * 2 });
    for (let i = 0; i < 68; i++) {
      const th = hash(i * 3.1 + b * 50) * TAU;
      const ph = Math.acos(2 * hash(i * 7.3 + b * 19) - 1);
      const rr = 0.4 + hash(i * 11.7) * 0.98;
      pb.addHex(bx + Math.sin(ph) * Math.cos(th) * rr, by + Math.cos(ph) * rr, bz + Math.sin(ph) * Math.sin(th) * rr, i % 3 === 0 ? 0xffffff : col, 0.18, i % 2 === 0 ? GLYPH_IDX.STAR : GLYPH_IDX.AT, 1.4 + b * 0.35 + rr * 0.25, ANIM_KIND.FLICKER, i + b, 0.04, 1.2, 1.42);
    }
  }

  // MAX 18 LANTERNS, EACH 12 LETTERS (dropped from 36 × 73 = 2,628 → 216 points!)
  for (let i = 0; i < 18; i++) {
    const lx = (hash(i * 13.7) - 0.5) * 6.4;
    const lz = (hash(i * 19.3) - 0.5) * 4.4;
    const sc = 0.58 + hash(i * 5.9) * 0.62;
    addPaperLantern3D(pb, lx, 1.0 + hash(i * 3.1) * 5.2, lz, sc, 0.7 + (i % 9) * 0.18, i * 1.4, 0.22 + hash(i) * 0.22, 0.45, 7.1, i % 3 === 0 ? 'lantern' : i % 2 ? 'nami' : 'kage', i % 3 === 0 ? 0xff8c2b : 0xffbe55);
  }

  // Giant bold focal kanji: 灯 (Lantern!)
  pb.addHex(0, 3.65, -0.35, 0xffe49c, 1.45, GLYPH_IDX.LANTERN, 1.0, ANIM_KIND.FLICKER, 0, 0.02, 0.45, 1.48);
  return { pb, sb };
}

// CH 8 — Snow Village: ASCII snow hills, cottages, '^' frosted pines, wolf, '@' Kage, snowfall & giant 雪 kanji!
export function buildSnowVillage3D(shadowTex: THREE.CanvasTexture): BuiltWorld3D {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();
  addStarField(pb, 120, 8.8, 17.0, 0.0, 0xebf4ff);
  sb.addOpenBookSolid(shadowTex, 0.0);
  sb.addBox(6.2, 0.16, 4.0, 0x0b1224, 0, 0.18, 0, 0.94, 0.2, false);
  addOpenBookBase(pb, 0.0, false);

  // Rolling ASCII snow hills ('.', ':', '+', '%', '*')
  for (let ix = -18; ix <= 18; ix++) {
    for (let iz = -12; iz <= 12; iz++) {
      const x = ix * 0.18;
      const z = iz * 0.17;
      const drift = Math.sin(x * 0.9) * 0.2 + Math.cos(z * 1.1) * 0.14;
      const mound = Math.max(0, 1.4 - Math.hypot(x, z + 0.9)) * 0.68;
      const g = mound > 0.45 ? GLYPH_IDX.STAR : mound > 0.18 ? GLYPH_IDX.PERCENT : ((ix + iz) % 2 === 0 ? GLYPH_IDX.PLUS : GLYPH_IDX.COLON);
      pb.addHex(x, 0.26 + drift + mound, z, 0xeef5ff, 0.175, g, 0.35 + Math.abs(x) * 0.06, ANIM_KIND.STATIC, 0, 0, 1, 0.88 + mound * 0.25);
    }
  }

  // ASCII Cottages: dark inset box cores + '#'/'%' walls, '@' glowing window, '^'/'*' snow roof!
  const cottages: Array<[number, number, number]> = [
    [-1.45, -0.35, 0.92],
    [0.05, -0.55, 1.08],
    [1.45, -0.25, 0.88],
  ];
  for (let c = 0; c < cottages.length; c++) {
    const [hx, hz, sc] = cottages[c];
    sb.addBox(0.82 * sc, 0.68 * sc, 0.66 * sc, 0x0b1020, hx, 0.66 * sc, hz, 0.94, 0.8 + c * 0.18, true);
    for (let iy = 0; iy < 5; iy++) {
      for (let ix = -2; ix <= 2; ix++) {
        const isWin = Math.abs(ix) <= 0 && iy === 2;
        pb.addHex(hx + ix * 0.22 * sc, (0.38 + iy * 0.17) * sc, hz + 0.4 * sc, isWin ? 0xffdf7a : 0x526996, 0.19, isWin ? GLYPH_IDX.AT : GLYPH_IDX.HASH, 0.85 + c * 0.18, isWin ? ANIM_KIND.FLICKER : ANIM_KIND.STATIC, c, 0, 0.7, isWin ? 1.42 : 0.95);
      }
    }
    for (let ry = 0; ry < 4; ry++) {
      const rw = (0.72 - ry * 0.17) * sc;
      for (let is = 0; is < 10 - ry * 2; is++) {
        const a = (is / Math.max(4, 10 - ry * 2)) * TAU;
        pb.addHex(hx + Math.cos(a) * rw, (1.16 + ry * 0.19) * sc, hz + Math.sin(a) * rw, 0xf2f7ff, 0.185, ry % 2 === 0 ? GLYPH_IDX.CARET : GLYPH_IDX.STAR, 1.0 + c * 0.18, ANIM_KIND.STATIC, 0, 0, 1, 1.15);
      }
    }
    pb.addHalo({ x: hx, y: 0.78, z: hz + 0.55, scale: 1.9 * sc, color: 0xffc75c, opacity: 0.62, birth: 1.1 + c * 0.18, kind: 'pulse', phase: c });
  }

  // ASCII Frosted Pines in '^', '+', '*' (zero bare cones!)
  for (const [px, pz, sc] of [[-2.35, 0.4, 1.25], [2.25, 0.35, 1.28], [-0.7, 0.65, 0.88]] as Array<[number, number, number]>) {
    for (let iy = 0; iy < 7; iy++) {
      const v = iy / 6;
      const r = mix(0.48, 0.06, v) * sc;
      const count = Math.max(1, 8 - iy);
      for (let is = 0; is < count; is++) {
        const a = (is / count) * TAU;
        pb.addHex(px + Math.cos(a) * r, (0.55 + iy * 0.24) * sc, pz + Math.sin(a) * r, v > 0.62 || is % 3 === 0 ? 0xeef5ff : 0x38789e, 0.19, v > 0.55 ? GLYPH_IDX.CARET : GLYPH_IDX.STAR, 1.2 + v * 0.2, ANIM_KIND.SWAY, is, 0.02, 1.2, v > 0.6 ? 1.2 : 0.95);
      }
    }
  }

  // ASCII wolf & '@' Kage with golden 波 lantern
  for (let i = 0; i < 8; i++) {
    pb.addHex(1.65 + (i % 4) * 0.14, 0.52 + Math.floor(i / 4) * 0.18, 0.95, 0xe8f2ff, 0.18, i === 7 ? GLYPH_IDX.AT : GLYPH_IDX.HASH, 1.5, ANIM_KIND.STATIC, 0, 0, 1, 1.15);
  }
  addAsciiKage(pb, -0.45, 0.42, 1.15, 1.0, 1.5, 0x16203b, 0xffe49c);
  pb.addHalo({ x: -0.22, y: 0.95, z: 1.2, scale: 2.0, color: 0xffc75c, opacity: 0.78, birth: 1.6, kind: 'pulse' });
  pb.addHex(-0.22, 0.95, 1.2, 0xfff6d2, 0.34, GLYPH_IDX.NAMI, 1.6, ANIM_KIND.FLICKER, 0, 0.02, 0.9, 1.42);

  // Giant bold focal kanji: 雪 (Snow!)
  pb.addHex(0, 3.85, -0.75, 0xebf6ff, 1.42, GLYPH_IDX.SNOW, 1.0, ANIM_KIND.FLICKER, 0, 0.02, 0.4, 1.45);

  for (let i = 0; i < 180; i++) {
    pb.addHex((hash(i * 7) - 0.5) * 7.2, 0.4, (hash(i * 17) - 0.5) * 4.8, 0xffffff, 0.14 + hash(i) * 0.05, i % 3 === 0 ? GLYPH_IDX.STAR : GLYPH_IDX.DOT, 0.5, ANIM_KIND.DRIFT, hash(i * 3), 0.22, 0.65 + hash(i) * 0.65, 1.05, 0.25, 6.4, -1, 0);
  }
  return { pb, sb };
}

// CH 9 — Desert Oasis: ASCII sunset dunes, emerald oasis '~'/'≈', curved palm '#','*','x', '@' Kage, ASCII camels, giant 泉 kanji!
export function buildDesertOasis3D(shadowTex: THREE.CanvasTexture): BuiltWorld3D {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();
  sb.addOpenBookSolid(shadowTex, 0.0);
  sb.addBox(6.2, 0.18, 4.0, 0x1a080d, 0, 0.2, 0, 0.94, 0.2, false);
  sb.addDisc(0.92, 0.82, 0x052830, 0.75, 0.38, 0.35, 0.94, 0.4);
  addOpenBookBase(pb, 0.0, false);

  // Woven ASCII sunset dunes (':', ';', '+', '*', '%', '#')
  for (let ix = -18; ix <= 18; ix++) {
    for (let iz = -12; iz <= 12; iz++) {
      const x = ix * 0.18;
      const z = iz * 0.17;
      const dune = Math.sin(x * 0.85 + z * 0.4) * 0.42 + Math.cos(x * 0.5 - z * 0.7) * 0.28 + 0.35;
      const inPool = Math.hypot(x - 0.75, z - 0.35) < 0.92;
      if (inPool) {
        pb.addHex(x, 0.39, z, 0x2ec4dc, 0.18, (ix + iz) % 2 === 0 ? GLYPH_IDX.WAVE : GLYPH_IDX.TILDE, 0.6, ANIM_KIND.WATER, x * 2, 0.02, 2.0, 1.2);
      } else {
        const hex = dune > 0.65 ? 0xf7a84a : dune > 0.38 ? 0xcc6033 : 0x8a3446;
        pb.addHex(x, 0.24 + dune, z, hex, 0.18, rampGlyph(dune * 0.9, ix + iz), 0.35 + Math.abs(x) * 0.06, ANIM_KIND.STATIC, 0, 0, 1, 0.94 + dune * 0.24);
      }
    }
  }

  // Blazing golden sunset sun in '@', '%', '*'
  for (let i = 0; i < 190; i++) {
    const r = Math.sqrt(hash(i * 3.7)) * 1.48;
    const a = hash(i * 9.1) * TAU;
    pb.addHex(Math.cos(a) * r, 3.65 + Math.sin(a) * r, -2.05, r < 0.68 ? 0xfff6cf : 0xffaa3b, 0.2, r < 0.55 ? GLYPH_IDX.AT : r < 1.0 ? GLYPH_IDX.PERCENT : GLYPH_IDX.STAR, 0.8, ANIM_KIND.FLICKER, a, 0.01, 0.4, 1.28);
  }
  pb.addHalo({ x: 0, y: 3.65, z: -1.9, scale: 5.4, color: 0xffa83d, opacity: 0.58, birth: 0.7, kind: 'pulse' });

  // Curved ASCII Palm Tree: '#' / '|' trunk & '*','x','+' fronds (ZERO squares!)
  const px = 1.05;
  const pz = -0.15;
  for (let s = 0; s < 14; s++) {
    const u = s / 13;
    pb.addHex(px + Math.sin(u * 2.1) * 0.25, 0.4 + u * 2.2, pz, 0x8c5236, 0.2, s % 2 === 0 ? GLYPH_IDX.HASH : GLYPH_IDX.BAR, 0.9, ANIM_KIND.STATIC, 0, 0, 1, 1.05);
  }
  for (let fr = 0; fr < 7; fr++) {
    const a = (fr / 7) * TAU;
    for (let s = 0; s < 8; s++) {
      const u = s / 7;
      pb.addHex(px + 0.1 + Math.cos(a) * u * 1.15, 2.58 + Math.sin(u * 2.4) * 0.28 - u * 0.42, pz + Math.sin(a) * u * 1.15, s % 2 ? 0x54c484 : 0x2f8258, 0.19, s % 3 === 0 ? GLYPH_IDX.STAR : s % 2 ? GLYPH_IDX.EX : GLYPH_IDX.PLUS, 1.1, ANIM_KIND.SWAY, fr + u, 0.08, 1.9, 1.15);
    }
  }

  // ASCII '@' meditating Kage + ASCII camel caravan in '#', '@' (zero bare boxes!)
  addAsciiKage(pb, -1.25, 0.88, 0.45, 0.95, 1.3, 0x1a0b16, 0xffd272);
  pb.addHalo({ x: -1.25, y: 1.35, z: 0.45, scale: 1.9, color: 0xffc75c, opacity: 0.46, birth: 1.4, kind: 'pulse' });
  for (let c = 0; c < 4; c++) {
    const cx = -1.8 + c * 0.56;
    pb.addHex(cx, 1.44, -1.25, 0x42182b, 0.2, GLYPH_IDX.LOWER_M, 1.2, ANIM_KIND.STATIC, 0, 0, 1, 1.0);
    pb.addHex(cx + 0.12, 1.56, -1.25, 0x5c243c, 0.15, GLYPH_IDX.PLUS, 1.2, ANIM_KIND.STATIC, 0, 0, 1, 1.05);
  }

  // Giant bold focal kanji: 泉 (Oasis Spring!)
  pb.addHex(0.75, 3.65, -0.35, 0xffe69c, 1.35, GLYPH_IDX.OASIS, 1.0, ANIM_KIND.FLICKER, 0, 0.02, 0.45, 1.45);
  return { pb, sb };
}

// CH 10 — Sky Islands: ASCII floating islands (zero bare cones/squares!), waterfalls '|','~', cloud puffs, '@' Kage, giant 空 kanji!
export function buildSkyIslands3D(shadowTex: THREE.CanvasTexture): BuiltWorld3D {
  const pb = new PointBuilder();
  const sb = new SolidBuilder();
  addStarField(pb, 110, 8.8, 17.5, 0.0, 0xe8f6ff);
  sb.addOpenBookSolid(shadowTex, 0.0);
  addOpenBookBase(pb, 0.0, false);

  // Soft ASCII cloud puffs in '%', '*', '+'
  for (let c = 0; c < 95; c++) {
    const a = hash(c * 3.1) * TAU;
    const rad = Math.sqrt(hash(c * 5.7)) * 3.4;
    pb.addHex(Math.cos(a) * rad, 0.65 + hash(c * 9.3) * 0.65, Math.sin(a) * rad * 0.72, c % 2 ? 0xf5faff : 0xc4e4ff, 0.25, c % 3 === 0 ? GLYPH_IDX.PERCENT : c % 2 === 0 ? GLYPH_IDX.STAR : GLYPH_IDX.PLUS, 0.4, ANIM_KIND.SWAY, a, 0.14, 0.55, 0.96);
  }

  const islands: Array<[number, number, number, number]> = [
    [-0.55, 2.75, 0.1, 1.48],
    [1.65, 3.85, -0.65, 0.95],
  ];
  for (let ii = 0; ii < islands.length; ii++) {
    const [ix, iy, iz, ir] = islands[ii];
    // Dark recessed underside rock cone only (no bright triangle silhouette!)
    const rock = sb.addCone(ir * 0.84, ir * 0.95, 10, 0x0d1b30, ix, iy - ir * 0.54, iz, 0.92, 0.7 + ii * 0.4, true);
    rock.rotation.x = Math.PI;

    for (let i = 0; i < Math.round(420 * (ir / 1.4)); i++) {
      const a = hash(i * 3.7 + ii * 99) * TAU;
      const r = Math.sqrt(hash(i * 7.1 + ii * 33)) * ir;
      const isTop = i % 2 === 0;
      const glyph = isTop
        ? (i % 4 === 0 ? GLYPH_IDX.HASH : i % 3 === 0 ? GLYPH_IDX.EX : GLYPH_IDX.PERCENT)
        : (r / ir < 0.45 ? GLYPH_IDX.COLON : GLYPH_IDX.SEMI);
      pb.addHex(ix + Math.cos(a) * r, isTop ? iy + 0.16 : iy - Math.pow(1 - r / ir, 0.85) * ir * 1.02, iz + Math.sin(a) * r * 0.82, isTop ? 0x62cc88 : 0x4570a6, 0.185, glyph, 0.8 + ii * 0.4, ANIM_KIND.SWAY, ii * 2, 0.025, 0.8, isTop ? 1.15 : 0.9);
    }

    // Shimmering sky waterfall in '|', '~', '≈' (no bare box!)
    for (let s = 0; s < 42; s++) {
      pb.addHex(ix + ir * 0.88 + (hash(s) - 0.5) * 0.24, iy - (s / 41) * (iy - 0.5), iz + 0.28, s % 2 ? 0xf2fbff : 0x72c8ff, 0.18, s % 3 === 0 ? GLYPH_IDX.BAR : s % 2 ? GLYPH_IDX.WAVE : GLYPH_IDX.TILDE, 1.1 + ii * 0.3, ANIM_KIND.DRIFT, hash(s * 7), 0.04, 2.2, 1.2, 0.4, iy, -1, 0);
    }
  }

  // ASCII '@' cliff-edge Kage + whipping silk cape in '@', '%', '~'
  const kx = 0.28;
  const ky = 2.94;
  const kz = 0.25;
  addAsciiKage(pb, kx, ky, kz, 1.1, 1.4, 0x0b162e, 0xf2faff);
  for (let k = -2; k <= 2; k++) {
    for (let s = 0; s < 22; s++) {
      const u = s / 21;
      pb.addHex(kx - u * 1.75, ky + 0.68 + k * 0.065 + Math.sin(u * 6 + k) * 0.1, kz + k * 0.05, k === 0 ? 0xf5fbff : 0x3b76f0, 0.18, k === 0 ? GLYPH_IDX.AT : GLYPH_IDX.TILDE, 1.5 + u * 0.35, ANIM_KIND.FLOW, u, 0.15, 2.1, k === 0 ? 1.32 : 1.08, k * 0.2, 0, 0, 0);
    }
  }

  // Giant bold focal kanji: 空 (Sky!)
  pb.addHex(1.65, 5.15, -0.45, 0xfff8dc, 1.42, GLYPH_IDX.SKY, 1.0, ANIM_KIND.FLICKER, 0, 0.02, 0.4, 1.48);

  pb.addHalo({ x: 2.2, y: 5.4, z: -2.2, scale: 4.5, color: 0xfff3c8, opacity: 0.72, birth: 0.7, kind: 'flare' });
  for (let b = 0; b < 8; b++) {
    pb.addHex(0, 4.4 + (b % 3) * 0.45, 0, 0xffffff, 0.24, GLYPH_IDX.CARET, 1.2, ANIM_KIND.ORBIT, (b / 8) * TAU, 2.5 + (b % 2) * 0.6, 0.55, 1.25, 0, 0.35, 0, 0);
  }
  return { pb, sb };
}
