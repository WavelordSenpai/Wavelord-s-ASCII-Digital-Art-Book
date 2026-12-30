import { GLYPH_IDX, rampGlyph } from './atlas';
import { ANIM_KIND, hash, mix, PointBuilder } from './pointCloud';

const TAU = Math.PI * 2;

// Ambient deep-space starfield made of crisp ASCII stars & dots
export function addStarField(
  pb: PointBuilder,
  count = 160,
  minR = 9.2,
  maxR = 17.5,
  birthStart = 0.0,
  color = 0xdbe5ff
): void {
  for (let i = 0; i < count; i++) {
    const theta = hash(i * 1.7 + 11) * TAU;
    const phi = Math.acos(2 * hash(i * 2.3 + 47) - 1);
    const r = mix(minR, maxR, hash(i * 3.1 + 91));
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.cos(phi) * 0.72 + 1.6;
    const z = r * Math.sin(phi) * Math.sin(theta);
    const gIdx =
      i % 9 === 0 ? GLYPH_IDX.STAR : i % 4 === 0 ? GLYPH_IDX.PLUS : GLYPH_IDX.DOT;
    const sz = i % 9 === 0 ? 0.16 : 0.11 + hash(i) * 0.05;
    pb.addHex(
      x,
      y,
      z,
      i % 8 === 0 ? 0xffe4a0 : color,
      sz,
      gIdx,
      birthStart + hash(i * 5.2) * 0.8,
      ANIM_KIND.TWINKLE,
      hash(i * 9.3) * TAU,
      0,
      0.8 + hash(i * 7.1) * 1.3,
      0.48 + hash(i * 4.7) * 0.52
    );
  }
}

// Dense woven-letter indigo leather cover with golden embossed 波 medallion (zero blocks!)
export function addClosedBookCover(pb: PointBuilder, birthOffset = 0): void {
  const bw = 4.56;
  const bh = 5.74;
  const bt = 0.56;

  // Tightly packed woven ASCII leather cover using exact brightness ramp
  const nx = 40;
  const nz = 48;
  for (let ix = 0; ix <= nx; ix++) {
    for (let iz = 0; iz <= nz; iz++) {
      const u = ix / nx;
      const v = iz / nz;
      const x = (u - 0.5) * bw;
      const z = (v - 0.5) * bh;
      const distEdge = Math.min(u, 1 - u, v, 1 - v);
      const centerDist = Math.hypot(x / (bw * 0.46), z / (bh * 0.46));
      const vignette = 1.0 - Math.min(1.0, centerDist * 0.52);

      const isOuterBorder = distEdge < 0.052 && distEdge > 0.022;
      const isInnerBorder = distEdge < 0.092 && distEdge > 0.072;
      const waveTrim =
        distEdge < 0.132 && distEdge > 0.092 && Math.abs(Math.sin((x + z) * 5.8)) < 0.28;

      let hex = 0x2c3896;
      let bright = 0.45 + vignette * 0.55 + hash(ix * 31 + iz * 17) * 0.22;
      let glyph: number = rampGlyph(bright * 0.62, ix * 3 + iz);
      let sz = 0.165;

      if (isOuterBorder || isInnerBorder || waveTrim) {
        hex = 0xffc95e;
        bright = 1.24;
        glyph = isOuterBorder ? GLYPH_IDX.AT : isInnerBorder ? GLYPH_IDX.HASH : GLYPH_IDX.STAR;
        sz = 0.17;
      }

      if (u < 0.105) {
        bright *= 0.62;
        if (Math.abs(u - 0.095) < 0.012) {
          hex = 0xffcb66;
          bright = 1.2;
          glyph = GLYPH_IDX.HASH;
        }
      }

      pb.addHex(x, bt * 0.5, z, hex, sz, glyph, birthOffset + (u + v) * 0.12, ANIM_KIND.STATIC, 0, 0, 1, bright);
    }
  }

  // Spine & gilded page edges in real letters ('#', '=', '%')
  for (let iy = 0; iy < 5; iy++) {
    const y = (iy / 4 - 0.5) * bt;
    for (let iz = 0; iz <= 34; iz++) {
      const z = (iz / 34 - 0.5) * bh;
      const spineAngle = (iy / 4) * Math.PI;
      const sx = -bw * 0.5 - Math.sin(spineAngle) * 0.22;
      pb.addHex(sx, y, z, iy === 0 || iy === 4 ? 0xffcb66 : 0x252f80, 0.165, iy === 0 || iy === 4 ? GLYPH_IDX.HASH : GLYPH_IDX.SEMI, birthOffset, ANIM_KIND.STATIC, 0, 0, 1, iy === 0 || iy === 4 ? 1.18 : 0.78);
      pb.addHex(bw * 0.5 - 0.03, y, z, 0xdfc17c, 0.155, GLYPH_IDX.EQ, birthOffset + 0.05, ANIM_KIND.STATIC, 0, 0, 1, 0.76 + hash(iy * 20 + iz) * 0.24);
    }
  }

  // Glowing golden Wave Crest Medallion woven in '@', '#', '%', '*'
  const cy = bt * 0.5 + 0.05;
  const cx = 0.14;
  const cz = -0.18;
  for (let i = 0; i < 480; i++) {
    const r = Math.sqrt(hash(i * 3.7)) * 1.02;
    const a = hash(i * 7.1) * TAU;
    const sheen = 0.78 + 0.45 * (1 - r);
    const glyph = r < 0.42 ? GLYPH_IDX.AT : r < 0.72 ? GLYPH_IDX.HASH : GLYPH_IDX.PERCENT;
    pb.addHex(
      cx + Math.cos(a) * r,
      cy,
      cz + Math.sin(a) * r,
      r < 0.48 ? 0xfff3c4 : 0xffc75c,
      0.17,
      glyph,
      birthOffset + 0.12 + r * 0.12,
      ANIM_KIND.FLICKER,
      a,
      0.008,
      0.32,
      sheen
    );
  }

  // Radiating undulating gold crest rays
  for (let k = 0; k < 20; k++) {
    const baseA = (k / 20) * TAU;
    const isLong = k % 2 === 0;
    const steps = isLong ? 13 : 8;
    for (let s = 0; s < steps; s++) {
      const u = s / steps;
      const r = 0.96 + u * (isLong ? 0.98 : 0.62);
      const curl = Math.sin(u * Math.PI) * 0.12 * (k % 2 === 0 ? 1 : -1);
      pb.addHex(
        cx + Math.cos(baseA + curl) * r,
        cy + 0.025,
        cz + Math.sin(baseA + curl) * r,
        s % 3 === 0 ? 0xfff4cf : 0xffc85a,
        0.155,
        s < 3 ? GLYPH_IDX.AT : s < 7 ? GLYPH_IDX.HASH : GLYPH_IDX.STAR,
        birthOffset + 0.2 + u * 0.14,
        ANIM_KIND.STATIC,
        0,
        0,
        1,
        1.22 - u * 0.28
      );
    }
  }

  // Two embossed gold astrolabe rings
  for (const ringR of [1.28, 1.62]) {
    for (let i = 0; i < 84; i++) {
      const a = (i / 84) * TAU;
      pb.addHex(cx + Math.cos(a) * ringR, cy + 0.035, cz + Math.sin(a) * ringR, 0xffd982, 0.15, i % 4 === 0 ? GLYPH_IDX.AT : GLYPH_IDX.PLUS, birthOffset + 0.25, ANIM_KIND.STATIC, 0, 0, 1, 1.2);
    }
  }

  // Giant bold readable white-gold 波 embossed cleanly at center
  pb.addHex(cx, cy + 0.14, cz, 0xfff8dc, 1.88, GLYPH_IDX.NAMI, birthOffset + 0.18, ANIM_KIND.FLICKER, 0, 0.005, 0.28, 1.45);

  pb.addHalo({
    x: cx,
    y: cy + 0.32,
    z: cz,
    scale: 4.1,
    color: 0xffc75c,
    opacity: 0.45,
    birth: birthOffset + 0.15,
    kind: 'pulse',
  });

  // Crimson wax seal with crisp white 波
  pb.addHex(cx, cy + 0.09, cz + 2.18, 0xfff5eb, 0.58, GLYPH_IDX.NAMI, birthOffset + 0.3, ANIM_KIND.STATIC, 0, 0, 1, 1.38);
}

// Woven Open 3D Living Book made of real overlapping ASCII letters!
export function addOpenBookBase(
  pb: PointBuilder,
  birthStart = 0,
  includeFanningPages = true
): void {
  const halfW = 3.55;
  const depth = 4.65;

  // Slightly overlapped gold-edged parchment pages written in ':', ';', '+', '%', '#'
  for (let side = -1; side <= 1; side += 2) {
    for (let ix = 0; ix <= 26; ix++) {
      for (let iz = 0; iz <= 28; iz++) {
        const u = ix / 26;
        const v = iz / 28;
        const x = side * (0.06 + u * (halfW - 0.16));
        const z = (v - 0.5) * (depth - 0.24);
        const arch = Math.sin(u * Math.PI * 0.92) * 0.22;
        const y = 0.04 + arch;

        const written = hash(Math.floor(ix / 1.4) * 41 + iz * 13);
        const isText = v > 0.1 && v < 0.9 && u > 0.08 && u < 0.9 && iz % 2 === 0 && written > 0.22;
        const isFoilBorder =
          Math.abs(u - 0.05) < 0.03 ||
          Math.abs(u - 0.95) < 0.03 ||
          Math.abs(v - 0.05) < 0.03 ||
          Math.abs(v - 0.95) < 0.03;
        const spineShadow = 0.54 + 0.46 * Math.min(1, u * 3.8);

        let hex = isText ? 0x806338 : 0xdbc184;
        let bright = (isText ? 0.8 : 0.95) * spineShadow;
        let glyph: number = isText
          ? ((ix + iz) % 2 === 0 ? GLYPH_IDX.COLON : GLYPH_IDX.SEMI)
          : rampGlyph(0.45 + u * 0.25, ix + iz);
        if (isFoilBorder) {
          hex = 0xffcf6b;
          bright = 1.24 * spineShadow;
          glyph = (ix + iz) % 3 === 0 ? GLYPH_IDX.AT : GLYPH_IDX.HASH;
        }
        pb.addHex(x, y, z, hex, isFoilBorder ? 0.175 : 0.168, glyph, birthStart + u * 0.25, ANIM_KIND.STATIC, 0, 0, 1, bright);
      }
    }

    // Thick gilded front & back page edge trims in '=', '#'
    for (let layer = 0; layer < 3; layer++) {
      const ly = -0.28 + layer * 0.12;
      for (let ix = 0; ix <= 24; ix++) {
        const u = ix / 24;
        const x = side * (0.06 + u * (halfW - 0.16));
        for (const zSign of [-1, 1]) {
          pb.addHex(
            x,
            ly + Math.sin(u * Math.PI * 0.92) * 0.16,
            zSign * (depth - 0.22) * 0.5,
            layer === 2 ? 0xffd578 : 0xb39458,
            0.165,
            layer === 2 ? GLYPH_IDX.HASH : GLYPH_IDX.EQ,
            birthStart + 0.18,
            ANIM_KIND.STATIC,
            0,
            0,
            1,
            0.85 + layer * 0.12
          );
        }
      }
    }
  }

  // Spine crease gold binding bar in '|'
  for (let iz = 0; iz <= 22; iz++) {
    const z = (iz / 22 - 0.5) * (depth + 0.06);
    pb.addHex(0, -0.3, z, 0xffcb66, 0.175, GLYPH_IDX.BAR, birthStart + 0.1, ANIM_KIND.STATIC, 0, 0, 1, 1.08);
  }

  // 5 fanning curved golden parchment pages woven from letters (fast & crisp!)
  if (includeFanningPages) {
    const pageCount = 5;
    for (let k = 0; k < pageCount; k++) {
      const targetAngle = 0.28 + (k / (pageCount - 1)) * (Math.PI - 0.58);
      const fanBirth = birthStart + 0.2 + k * 0.2;
      for (let ir = 1; ir <= 12; ir++) {
        const u = ir / 12;
        const r = u * (halfW - 0.28);
        for (let iz = 0; iz <= 13; iz++) {
          const v = iz / 13;
          const z = (v - 0.5) * (depth - 0.42);
          const isBorder = ir === 12 || iz === 0 || iz === 13;
          const hex = isBorder ? 0xffd272 : 0xdec894;
          pb.addHex(
            r,
            0.08,
            z,
            hex,
            isBorder ? 0.16 : 0.15,
            isBorder ? GLYPH_IDX.HASH : (ir + iz) % 2 === 0 ? GLYPH_IDX.SEMI : GLYPH_IDX.PLUS,
            fanBirth,
            ANIM_KIND.PAGE_FAN,
            k,
            0,
            1,
            (isBorder ? 1.2 : 0.88) * (0.7 + 0.3 * u),
            targetAngle,
            r,
            0,
            0
          );
        }
      }
    }
  }
}

// Clamped sapphire & foam wave basin rendered strictly in '~', '≈', ':', ';' letters
export function addBookWaterBasin(
  pb: PointBuilder,
  cx: number,
  cz: number,
  rx: number,
  rz: number,
  yLevel: number,
  birthStart: number,
  palette: { deep: number; mid: number; foam: number } = {
    deep: 0x1644a8,
    mid: 0x2c6ce0,
    foam: 0xeef5ff,
  }
): void {
  const count = 920;
  for (let i = 0; i < count; i++) {
    const rad = Math.sqrt(hash(i * 4.3 + 17));
    const ang = hash(i * 8.1 + 59) * TAU;
    const x = cx + Math.cos(ang) * rx * rad;
    const z = cz + Math.sin(ang) * rz * rad;

    const ring = rad > 0.86;
    const waveBand = Math.sin(rad * 16 - ang * 2) * 0.5 + 0.5;
    const isFoam = ring || (waveBand > 0.83 && rad > 0.32);

    const hex = isFoam ? palette.foam : rad < 0.45 ? palette.deep : palette.mid;
    const glyph = isFoam
      ? GLYPH_IDX.WAVE
      : rad < 0.42
      ? (i % 2 === 0 ? GLYPH_IDX.COLON : GLYPH_IDX.SEMI)
      : GLYPH_IDX.TILDE;

    pb.addHex(
      x,
      yLevel,
      z,
      hex,
      isFoam ? 0.175 : 0.18,
      glyph,
      birthStart + rad * 0.45,
      ANIM_KIND.WATER,
      ang * 2.0 + rad * 6.0,
      0.038,
      2.1,
      isFoam ? 1.18 : 0.82 + waveBand * 0.34
    );
  }
}

// Fast, crisp 12-LETTER glowing 3D paper lantern (down from 73 blocks → massive FPS boost!)
export function addPaperLantern3D(
  pb: PointBuilder,
  x: number,
  yBase: number,
  z: number,
  scale: number,
  birth: number,
  phase: number,
  riseSpeed: number,
  yMin: number,
  yMax: number,
  kanji: 'nami' | 'kage' | 'lantern' = 'nami',
  colorTint = 0xffa033
): void {
  const r = 0.24 * scale;
  const h = 0.46 * scale;
  const startFrac = hash(phase * 13.7 + x * 5.3);

  // Exactly 12 letters per lantern:
  //   5 lower ring ('#', '%') + 5 upper ring ('#', '%') + 1 top cap ('^') + 1 center glowing kanji/'@'
  const segs = 5;
  for (let row = 0; row < 2; row++) {
    const py = yMin + (row === 0 ? -0.18 : 0.18) * h;
    for (let s = 0; s < segs; s++) {
      const a = (s / segs) * TAU + row * 0.35;
      pb.addHex(
        x + Math.cos(a) * r,
        py,
        z + Math.sin(a) * r,
        row === 0 ? colorTint : 0xffdf85,
        0.19 * Math.max(0.8, scale),
        s % 2 === 0 ? GLYPH_IDX.HASH : GLYPH_IDX.PERCENT,
        birth,
        ANIM_KIND.LANTERN,
        phase,
        0.14 * scale,
        riseSpeed,
        row === 0 ? 1.18 : 1.32,
        yMin,
        yMax,
        startFrac,
        0
      );
    }
  }

  // Top cap ('^')
  pb.addHex(
    x,
    yMin + 0.48 * h,
    z,
    0xffcb5c,
    0.17 * Math.max(0.8, scale),
    GLYPH_IDX.CARET,
    birth,
    ANIM_KIND.LANTERN,
    phase,
    0.14 * scale,
    riseSpeed,
    1.22,
    yMin,
    yMax,
    startFrac,
    0
  );

  // Center glowing kanji / '@' heart (preserved across auto-quality!)
  const heartGlyph =
    kanji === 'nami' ? GLYPH_IDX.NAMI : kanji === 'kage' ? GLYPH_IDX.KAGE : GLYPH_IDX.LANTERN;
  pb.addHex(
    x,
    yMin,
    z,
    0xfff6d2,
    0.34 * Math.max(0.85, scale),
    heartGlyph,
    birth,
    ANIM_KIND.LANTERN,
    phase,
    0.14 * scale,
    riseSpeed,
    1.48,
    yMin,
    yMax,
    startFrac,
    0
  );

  pb.addHalo({
    x,
    y: yBase,
    z,
    scale: 1.75 * scale,
    color: colorTint,
    opacity: 0.62,
    birth,
    kind: 'lantern',
    phase,
    riseSpeed,
    riseMin: yMin,
    riseMax: yMax,
  });
}
