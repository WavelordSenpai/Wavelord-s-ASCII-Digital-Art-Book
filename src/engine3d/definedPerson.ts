import type * as THREE from 'three';
import { GLYPH_IDX } from './atlas';
import { ANIM_KIND, mix, PointBuilder } from './pointCloud';
import { SolidBuilder } from './solidLayer';

const TAU = Math.PI * 2;

export interface DefinedPersonOptions {
  x: number;
  y: number;
  z: number;
  scale?: number;
  birth: number;
  coatColor?: number;
  trimColor?: number;
  skinColor?: number;
  eyeColor?: number;
  bootColor?: number;
  hat?: 'none' | 'samurai' | 'umbrella';
  umbrellaColor?: number;
  umbrellaTrim?: number;
}

// Fully defined 3D ASCII person: unmistakable head, 2 eyes, outlined torso, 2 distinct arms, 2 separated legs & boots.
export function addDefinedPerson3D(
  pb: PointBuilder,
  sb: SolidBuilder,
  shadowTex: THREE.CanvasTexture | null,
  opts: DefinedPersonOptions
): void {
  const {
    x,
    y,
    z,
    scale = 1.0,
    birth,
    coatColor = 0x1e2544,
    trimColor = 0x00e8ff,
    skinColor = 0xf4cfb0,
    eyeColor = 0xfff8dc,
    bootColor = 0x101428,
    hat = 'umbrella',
    umbrellaColor = 0xff2e9a,
    umbrellaTrim = 0x00f2ff,
  } = opts;

  // Ground contact shadow + dark contrast rim behind torso so person NEVER melts into background
  if (shadowTex) {
    sb.addContactShadow(shadowTex, x, y + 0.015, z, 1.05 * scale, 0.78 * scale, 0.85);
  }
  sb.addCylinder(0.16 * scale, 0.2 * scale, 0.68 * scale, 10, 0x060814, x, y + 0.88 * scale, z - 0.02, 0.94, birth, true);

  // 1. TWO DISTINCT LEGS + BOOTS (left leg & right leg clearly separated with gap!)
  const legSep = 0.14 * scale;
  const legH = 0.56 * scale;
  for (const side of [-1, 1]) {
    const lx = x + side * legSep;
    // Boot
    for (let bx = -1; bx <= 1; bx++) {
      pb.addHex(
        lx + bx * 0.045 * scale,
        y + 0.05 * scale,
        z + 0.05 * scale,
        trimColor,
        0.135 * scale,
        GLYPH_IDX.EQ,
        birth,
        ANIM_KIND.STATIC,
        0,
        0,
        1,
        1.15
      );
      pb.setLastNormal(side * 0.25, 0.65, 0.8);
    }
    // Shin & thigh column
    for (let i = 0; i < 6; i++) {
      const py = y + 0.1 * scale + (i / 5) * (legH - 0.1 * scale);
      pb.addHex(
        lx,
        py,
        z + 0.02,
        i % 2 === 0 ? coatColor : bootColor,
        0.155 * scale,
        GLYPH_IDX.BAR,
        birth + 0.03,
        ANIM_KIND.STATIC,
        0,
        0,
        1,
        1.18
      );
      pb.setLastNormal(side * 0.35, 0.2, 0.92);
      // Bright side seam outline on legs
      pb.addHex(
        lx + side * 0.065 * scale,
        py,
        z + 0.01,
        trimColor,
        0.115 * scale,
        GLYPH_IDX.COLON,
        birth + 0.04,
        ANIM_KIND.STATIC,
        0,
        0,
        1,
        1.25
      );
      pb.setLastNormal(side * 0.8, 0.2, 0.6);
    }
  }

  // 2. DEFINED TORSO (clear shoulders, waist, bright rim outline + chest stripe)
  const torsoBot = y + legH;
  const torsoTop = torsoBot + 0.62 * scale;
  const rows = 7;
  for (let iy = 0; iy < rows; iy++) {
    const v = iy / (rows - 1);
    const py = mix(torsoBot, torsoTop, v);
    const halfW = mix(0.2, 0.27, v) * scale;
    const cols = 5;
    for (let ix = 0; ix < cols; ix++) {
      const u = (ix / (cols - 1)) * 2 - 1;
      const isEdge = Math.abs(u) > 0.75;
      const isLapel = Math.abs(u) < 0.2;
      pb.addHex(
        x + u * halfW,
        py,
        z + (isEdge ? 0.0 : 0.04 * scale),
        isEdge || isLapel ? trimColor : coatColor,
        isEdge ? 0.145 * scale : 0.165 * scale,
        isEdge ? GLYPH_IDX.HASH : isLapel ? GLYPH_IDX.BAR : GLYPH_IDX.AT,
        birth + 0.08 + v * 0.08,
        ANIM_KIND.STATIC,
        0,
        0,
        1,
        isEdge ? 1.38 : isLapel ? 1.24 : 1.12
      );
      pb.setLastNormal(u * 0.55, 0.25, 0.84);
    }
  }

  // 3. TWO DISTINCT ARMS (left arm angled clearly down at side; right arm holding umbrella aloft!)
  const shoulderY = torsoTop - 0.06 * scale;
  // Left arm extending outward-downward
  for (let s = 0; s <= 5; s++) {
    const u = s / 5;
    const ax = x - (0.28 + u * 0.17) * scale;
    const ay = shoulderY - u * 0.48 * scale;
    const az = z + u * 0.06 * scale;
    const isHand = s === 5;
    pb.addHex(
      ax,
      ay,
      az,
      isHand ? skinColor : s % 2 === 0 ? trimColor : coatColor,
      isHand ? 0.145 * scale : 0.135 * scale,
      isHand ? GLYPH_IDX.OH : GLYPH_IDX.SLASH,
      birth + 0.14 + u * 0.06,
      ANIM_KIND.STATIC,
      0,
      0,
      1,
      isHand ? 1.3 : 1.22
    );
    pb.setLastNormal(-0.72, 0.25, 0.65);
  }

  // Right arm extending outward-upward to hold umbrella shaft
  const shaftX = x + 0.42 * scale;
  const handY = shoulderY - 0.04 * scale;
  for (let s = 0; s <= 5; s++) {
    const u = s / 5;
    const ax = mix(x + 0.26 * scale, shaftX, u);
    const ay = mix(shoulderY - 0.08 * scale, handY + 0.14 * scale, u);
    const az = z + u * 0.12 * scale;
    const isHand = s === 5;
    pb.addHex(
      ax,
      ay,
      az,
      isHand ? skinColor : s % 2 === 0 ? trimColor : coatColor,
      isHand ? 0.145 * scale : 0.135 * scale,
      isHand ? GLYPH_IDX.OH : GLYPH_IDX.BSLASH,
      birth + 0.14 + u * 0.06,
      ANIM_KIND.STATIC,
      0,
      0,
      1,
      isHand ? 1.32 : 1.24
    );
    pb.setLastNormal(0.7, 0.35, 0.65);
  }

  // 4. CLEAR ROUND HEAD + DISTINCT FACE + 2 EYES!
  const headY = torsoTop + 0.24 * scale;
  const headR = 0.185 * scale;
  // Back head silhouette shell
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    pb.addHex(
      x + Math.cos(a) * headR,
      headY + Math.sin(a) * headR,
      z + 0.01,
      i % 3 === 0 ? trimColor : skinColor,
      0.145 * scale,
      GLYPH_IDX.AT,
      birth + 0.18,
      ANIM_KIND.STATIC,
      0,
      0,
      1,
      1.26
    );
    pb.setLastNormal(Math.cos(a) * 0.7, Math.sin(a) * 0.4, 0.7);
  }
  // Solid warm face center + top hair cap
  pb.addHex(x, headY - 0.01 * scale, z + 0.06 * scale, skinColor, 0.21 * scale, GLYPH_IDX.OH, birth + 0.19, ANIM_KIND.STATIC, 0, 0, 1, 1.32);
  pb.setLastNormal(0, 0.2, 0.98);
  pb.addHex(x, headY + headR * 0.72, z + 0.05 * scale, coatColor, 0.16 * scale, GLYPH_IDX.CARET, birth + 0.2, ANIM_KIND.STATIC, 0, 0, 1, 1.15);

  // TWO UNMISTAKABLE EYES looking forward
  for (const eyeSide of [-1, 1]) {
    pb.addHex(
      x + eyeSide * 0.072 * scale,
      headY + 0.02 * scale,
      z + 0.15 * scale,
      eyeColor,
      0.105 * scale,
      GLYPH_IDX.STAR,
      birth + 0.22,
      ANIM_KIND.FLICKER,
      eyeSide,
      0.002,
      0.4,
      1.48
    );
    pb.setLastNormal(0, 0.1, 1.0);
  }

  // 5. OPTIONAL UNMISTAKABLE NEON UMBRELLA HELD HIGH ABOVE HEAD
  if (hat === 'umbrella') {
    const canopyY = headY + 0.52 * scale;
    // Tall slender shaft from hand to canopy peak
    for (let s = 0; s < 7; s++) {
      const sy = mix(handY + 0.1 * scale, canopyY + 0.18 * scale, s / 6);
      pb.addHex(shaftX, sy, z + 0.12 * scale, 0xffe49c, 0.115 * scale, GLYPH_IDX.BAR, birth + 0.24, ANIM_KIND.STATIC, 0, 0, 1, 1.32);
    }
    // Wide curved dome canopy ('^', '#') cleanly hovering over shoulders
    const uCx = mix(x, shaftX, 0.55);
    const uR = 0.68 * scale;
    for (let ring = 0; ring < 3; ring++) {
      const rf = (ring + 1) / 3;
      const segs = 8 + ring * 6;
      const ry = canopyY + (1 - rf * rf) * 0.26 * scale;
      for (let is = 0; is < segs; is++) {
        const a = (is / segs) * TAU;
        const isRim = ring === 2;
        pb.addHex(
          uCx + Math.cos(a) * uR * rf,
          ry,
          z + 0.1 * scale + Math.sin(a) * uR * rf,
          isRim ? umbrellaTrim : umbrellaColor,
          isRim ? 0.155 * scale : 0.15 * scale,
          isRim ? GLYPH_IDX.HASH : GLYPH_IDX.CARET,
          birth + 0.26 + rf * 0.08,
          ANIM_KIND.STATIC,
          0,
          0,
          1,
          isRim ? 1.38 : 1.24
        );
        pb.setLastNormal(Math.cos(a) * 0.5, 0.85, Math.sin(a) * 0.5);
      }
    }
  } else if (hat === 'samurai') {
    // Unmistakable samurai kabuto helmet rim & golden crescent crest above head
    for (let hx = -2; hx <= 2; hx++) {
      pb.addHex(
        x + hx * 0.11 * scale,
        headY + headR * 0.65,
        z + 0.04 * scale,
        0x8c2a24,
        0.13 * scale,
        GLYPH_IDX.CARET,
        birth + 0.22,
        ANIM_KIND.STATIC,
        0,
        0,
        1,
        1.25
      );
      pb.setLastNormal(hx * 0.3, 0.8, 0.6);
    }
    // Golden twin kabuto horns ('\' and '/') on forehead
    pb.addHex(x - 0.12 * scale, headY + headR * 1.25, z + 0.08 * scale, 0xffe48c, 0.135 * scale, GLYPH_IDX.BSLASH, birth + 0.24, ANIM_KIND.STATIC, 0, 0, 1, 1.38);
    pb.addHex(x + 0.12 * scale, headY + headR * 1.25, z + 0.08 * scale, 0xffe48c, 0.135 * scale, GLYPH_IDX.SLASH, birth + 0.24, ANIM_KIND.STATIC, 0, 0, 1, 1.38);

    // Tall castle spear held clearly in right hand
    for (let s = 0; s < 10; s++) {
      const sy = y + (0.28 + (s / 9) * 1.72) * scale;
      const isTip = s >= 8;
      pb.addHex(
        shaftX,
        sy,
        z + 0.12 * scale,
        isTip ? 0xfff3c4 : 0xd88836,
        isTip ? 0.15 * scale : 0.12 * scale,
        s === 9 ? GLYPH_IDX.CARET : GLYPH_IDX.BAR,
        birth + 0.24 + s * 0.015,
        ANIM_KIND.STATIC,
        0,
        0,
        1,
        isTip ? 1.44 : 1.22
      );
      pb.setLastNormal(0.35, 0.4, 0.85);
    }
  }
}
