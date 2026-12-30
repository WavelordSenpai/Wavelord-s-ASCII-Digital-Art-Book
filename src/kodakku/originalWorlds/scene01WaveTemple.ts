import {
  ANIM,
  AsciiBuffer,
  MAT,
  TAU,
  addKodakkuBook,
  mix,
  rnd,
  type KodakkuSceneData,
} from '../bookBuilder';
import {
  MAX_IVORY,
  bronze,
  fluting,
  goldMetal,
  ivory,
  mixRgb,
  oBowlProfile,
  plumeTurn,
  ruby,
  scaleRgb,
  sparkle,
  weatheredStone,
} from '../materials';
import { addAsciiKanji, addFloatingAsciiLantern, addPureAsciiKage } from './kanjiAscii';

// Stage 2: Sacred fluted ocean basin (depth + fluting + ridge + bronze)
function buildOceanBowl(buf: AsciiBuffer, baseY: number): void {
  const basinCount = 860;
  for (let i = 0; i < basinCount; i++) {
    const rad = Math.sqrt(rnd(i * 4.3 + 17));
    const ang = rnd(i * 8.1 + 59) * TAU;
    const x = Math.cos(ang) * 2.15 * rad;
    const z = Math.sin(ang) * 1.32 * rad;

    const { yOffset, fluted, ridge } = oBowlProfile(rad, ang);
    const waveBand = Math.sin(rad * 15.0 - ang * 2.0) * 0.5 + 0.5;
    const y = baseY + 0.15 + yOffset + Math.sin(rad * 12 - ang * 2) * 0.018;
    const seed = rnd(i * 19 + 3);

    if (ridge > 0.5) {
      // Fluted antique bronze bowl rim with sparse highlight glint
      const nx = Math.cos(ang) * 0.55;
      const ny = 0.72;
      const nz = Math.sin(ang) * 0.55;
      const [r, g, b] = goldMetal(ang, nx, ny, nz, i * 11, 20);
      buf.mark(
        x, y, z,
        nx, ny, nz,
        r, g, b,
        MAT.GOLD, ANIM.GROW_RADIAL,
        1.48 + rad * 0.42, 0.85,
        0, baseY + 0.12, 0,
        0.52, 0.94, seed
      );
    } else {
      const isFoamCrest = waveBand > 0.84 && rad > 0.38;
      const deepSea = mixRgb([0.04, 0.14, 0.38], [0.12, 0.42, 0.74], fluted * 0.55 + waveBand * 0.45);
      const [r, g, b] = isFoamCrest ? mixRgb(deepSea, MAX_IVORY, 0.52) : deepSea;
      buf.mark(
        x, y, z,
        Math.cos(ang) * 0.18, 0.96, Math.sin(ang) * 0.18,
        r, g, b,
        isFoamCrest ? MAT.GLASS : MAT.SMOKE,
        ANIM.GROW_RADIAL,
        1.52 + rad * 0.45, 0.88,
        0, baseY + 0.12, 0,
        isFoamCrest ? 0.50 : 0.54, isFoamCrest ? 0.84 : 0.76, seed
      );
    }
  }

  // Curling Great Wave rising from bowl rim in 3 spiral turn stages (turn1 -> turn2 -> turn3)
  for (let col = 0; col < 24; col++) {
    const u = col / 23;
    const baseA = 2.42 + u * 1.62;
    const waveW = 0.82 + Math.sin(u * Math.PI) * 0.62;
    for (let s = 0; s < 16; s++) {
      const v = s / 15;
      const turn1 = Math.sin(v * Math.PI * 0.72) * waveW * 1.15;
      const turn2 = Math.sin(v * 2.2) * 0.46;
      const turn3 = Math.cos(u * 6.0 + v * 3.0) * 0.05;
      const r = 1.66 - turn2;
      const wx = Math.cos(baseA) * r - v * 0.18 + turn3;
      const wz = Math.sin(baseA) * r * 0.68;
      const wy = baseY + 0.18 + turn1;
      const isFoamEdge = v > 0.76 || s % 6 === 5;
      const seaCol = mixRgb([0.07, 0.24, 0.58], [0.16, 0.56, 0.82], v * 0.75);
      const foamCol = mixRgb(seaCol, MAX_IVORY, 0.64);
      const [wr, wg, wb] = isFoamEdge ? foamCol : seaCol;

      buf.mark(
        wx, wy, wz,
        -Math.cos(baseA) * 0.7, 0.6, -Math.sin(baseA) * 0.6,
        wr, wg, wb,
        isFoamEdge ? MAT.GLASS : MAT.SMOKE,
        ANIM.SMOKE,
        1.85 + v * 0.62, 0.92,
        Math.cos(baseA) * 1.72, baseY + 0.18, Math.sin(baseA) * 1.08,
        isFoamEdge ? 0.52 : 0.56, isFoamEdge ? 0.86 : 0.78, rnd(col * 37 + s * 13), u + v
      );
    }
  }
}

// Stage 3: Patina Marble Mound & Fluted Vermilion-Bronze Torii Gate
function buildMossMoundAndTorii(buf: AsciiBuffer, baseY: number): void {
  for (let i = 0; i < 640; i++) {
    const a = rnd(i * 3.7 + 11) * TAU;
    const radFrac = Math.pow(rnd(i * 5.1 + 29), 0.62);
    const baseR = mix(1.22, 0.48, radFrac) + Math.sin(a * 4) * 0.12;
    const x = -0.04 + Math.cos(a) * baseR * radFrac;
    const z = Math.sin(a) * baseR * 0.82 * radFrac;
    const y = baseY + 0.15 + (1 - radFrac) * 0.46 + Math.sin(a * 5 + radFrac * 8) * 0.04;
    const isBlossom = rnd(i * 11.3) > 0.89;
    const isStone = radFrac > 0.82;
    const [sr, sg, sb] = weatheredStone(radFrac, a / TAU, i * 17, false);
    const [mr, mg, mb] = isBlossom
      ? [0.78, 0.42, 0.56]
      : isStone
      ? [sr, sg, sb]
      : rnd(i * 13.9) > 0.45
      ? [0.22, 0.56, 0.36]
      : [0.11, 0.34, 0.21];

    buf.mark(
      x, y, z,
      Math.cos(a) * 0.45, 0.86, Math.sin(a) * 0.45,
      mr, mg, mb,
      MAT.BOTANICAL, ANIM.GROW_RADIAL,
      2.35 + radFrac * 0.42, 0.85,
      0, baseY + 0.15, 0,
      isBlossom ? 0.46 : 0.52, 0.92, rnd(i * 41)
    );
  }

  // Torii Gate (stem() columns -> bronze-fluted crossbeams)
  const tz = 0.92;
  for (let iy = 0; iy < 10; iy++) {
    const v = iy / 9;
    const y = baseY + 0.25 + iy * 0.068;
    const colTone = 0.72 + 0.22 * fluting(v * 4.0, 6);
    for (const sx of [-0.34, 0.34]) {
      const isBronzeCollar = iy === 1 || iy === 8;
      const [tr, tg, tb] = isBronzeCollar
        ? bronze(0.65)
        : [0.72 * colTone, 0.20 * colTone, 0.12 * colTone];
      buf.mark(
        sx, y, tz,
        0, 0.25, 0.96,
        tr, tg, tb,
        isBronzeCollar ? MAT.GOLD : MAT.BOTANICAL,
        ANIM.STEM,
        2.62 + v * 0.35, 0.65,
        sx, baseY + 0.24, tz,
        0.48, 0.96, rnd(iy * 17 + sx * 10)
      );
    }
  }
  for (let ix = -9; ix <= 9; ix++) {
    const u = ix / 9;
    const lift = u * u * 0.075;
    buf.mark(
      u * 0.44, baseY + 0.82, tz,
      0, 0.3, 0.95,
      0.72, 0.22, 0.14,
      MAT.BOTANICAL, ANIM.GROW_RADIAL,
      2.88, 0.55,
      0, baseY + 0.82, tz,
      0.46, 0.95, rnd(ix + 51)
    );
    const [gr, gg, gb] = goldMetal(u * 4.0, 0, 0.6, 0.8, ix + 89, 12);
    buf.mark(
      u * 0.52, baseY + 0.95 + lift, tz + 0.01,
      0, 0.6, 0.8,
      gr, gg, gb,
      MAT.GOLD, ANIM.GROW_RADIAL,
      2.96, 0.55,
      0, baseY + 0.95, tz,
      0.50, 0.96, rnd(ix + 89)
    );
  }
}

// Stage 4: Stone Masonry Sanctuary (steel + marble + patina + flute) & Fluted Pagoda Roof
function buildPagodaSanctuary(buf: AsciiBuffer, baseY: number): number {
  const towerLevels = 20;
  const towerSegs = 38;
  for (let iy = 0; iy < towerLevels; iy++) {
    const v = iy / (towerLevels - 1);
    const y = baseY + 0.52 + v * 1.15;
    const r = mix(0.62, 0.48, Math.sin(v * Math.PI * 0.85)) + (v > 0.85 ? (v - 0.85) * 0.95 : 0);
    const isBronzeBand = v > 0.86 && v < 0.94;
    for (let is = 0; is < towerSegs; is++) {
      const a = (is / towerSegs) * TAU;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const isMortar = iy % 4 === 0 || (is + (iy % 2)) % 6 === 0;
      const nx = Math.cos(a);
      const ny = 0.12;
      const nz = Math.sin(a);
      const [mr, mg, mb] = isBronzeBand
        ? goldMetal(a, nx, ny, nz, iy * 29 + is, 16)
        : weatheredStone(is / towerSegs, v, iy * 29 + is * 13, isMortar);

      buf.mark(
        x, y, z,
        nx, ny, nz,
        mr, mg, mb,
        isBronzeBand ? MAT.GOLD : MAT.BOTANICAL,
        ANIM.STEM,
        3.22 + v * 0.55, 0.8,
        0, baseY + 0.52, 0,
        0.50, 0.94, rnd(iy * 29 + is * 13)
      );
    }
  }

  // Upper Sanctuary Chamber + Warm Shoji Archway + Fluted Bronze Ribs
  const archY0 = baseY + 1.68;
  for (let iy = 0; iy < 14; iy++) {
    const v = iy / 13;
    const y = archY0 + v * 0.68;
    for (let is = 0; is < 34; is++) {
      const a = (is / 34) * TAU;
      const r = 0.56;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const frontAngle = Math.abs(Math.atan2(x, z));
      const inArch = frontAngle < 0.64;
      const archRoof = 0.72 + Math.sqrt(Math.max(0, 1 - Math.pow(frontAngle / 0.64, 2))) * 0.28;
      const isWindow = inArch && v < archRoof;
      const isRim = inArch && Math.abs(v - archRoof) < 0.1;
      const nx = Math.cos(a);
      const nz = Math.sin(a);

      if (isWindow) {
        const lampWarm = mixRgb([0.82, 0.50, 0.14], MAX_IVORY, rnd(iy * 11 + is) * 0.68);
        buf.mark(
          x * 0.9, y, z * 0.9,
          nx, 0.15, nz,
          lampWarm[0], lampWarm[1], lampWarm[2],
          MAT.FLAME, ANIM.FLAME,
          3.85 + v * 0.3, 0.7,
          0, archY0, 0,
          0.50, 0.94, rnd(is * 17 + iy)
        );
      } else {
        const [wr, wg, wb] = isRim
          ? goldMetal(a, nx, 0.18, nz, iy * 41 + is, 14)
          : is % 5 === 0
          ? bronze(0.55)
          : weatheredStone(is / 34, v, iy * 41 + is, false);
        buf.mark(
          x, y, z,
          nx, 0.18, nz,
          wr, wg, wb,
          isRim ? MAT.GOLD : MAT.BOTANICAL,
          ANIM.STEM,
          3.65 + v * 0.4, 0.75,
          0, archY0, 0,
          0.48, 0.94, rnd(iy * 41 + is)
        );
      }
    }
  }

  // Cobalt Ceramic & Bronze-Ribbed Fluted Pagoda Roof + Ruby Jewel Spire
  const roofY0 = baseY + 2.34;
  for (let iy = 0; iy < 16; iy++) {
    const v = iy / 15;
    const y = roofY0 + v * 1.05;
    const r = mix(0.95, 0.05, Math.pow(v, 0.74)) + Math.pow(1 - v, 3.0) * 0.22;
    const segs = Math.max(8, Math.round(40 * (1 - v * 0.65)));
    for (let is = 0; is < segs; is++) {
      const a = (is / segs) * TAU;
      const ridge = Math.pow(Math.abs(Math.cos(a * 4)), 6);
      const rr = r * (1 + ridge * 0.14);
      const isRib = ridge > 0.72 || iy === 0 || iy === 15;
      const nx = Math.cos(a) * 0.75;
      const ny = 0.66;
      const nz = Math.sin(a) * 0.75;
      const tileTone = 0.62 + 0.35 * fluting(a, 16);
      const [rrCol, rgCol, rbCol] = isRib
        ? goldMetal(a, nx, ny, nz, iy * 23 + is, 16)
        : [0.14 * tileTone, 0.32 * tileTone, 0.76 * tileTone];

      buf.mark(
        Math.cos(a) * rr,
        y + (iy === 0 ? ridge * 0.06 : 0),
        Math.sin(a) * rr,
        nx, ny, nz,
        rrCol, rgCol, rbCol,
        isRib ? MAT.GOLD : MAT.GEM,
        ANIM.GROW_RADIAL,
        4.1 + v * 0.45, 0.75,
        0, roofY0, 0,
        0.50, 0.94, rnd(iy * 23 + is)
      );
    }
  }

  for (let s = 0; s < 5; s++) {
    const isRubyCrown = s === 3 || s === 4;
    const [fr, fg, fb] = isRubyCrown ? ruby(s * 17) : goldMetal(s * 0.8, 0, 0.5, 0.86, s + 11, 8);
    buf.mark(
      0, roofY0 + 1.06 + s * 0.075, 0,
      0, 0.5, 0.86,
      fr, fg, fb,
      isRubyCrown ? MAT.GEM : MAT.GOLD,
      ANIM.STEM,
      4.55 + s * 0.05, 0.5,
      0, roofY0 + 1.05, 0,
      isRubyCrown ? 0.52 : 0.48, 0.96, rnd(s + 11)
    );
  }

  return roofY0;
}

// Stage 6: Textured Cratered Lunar Disc (lichen + maria + stamp + ivory)
function buildTexturedMoon(buf: AsciiBuffer, moonX: number, moonY: number, moonZ: number, birth: number): void {
  const radMoon = 0.86;
  const totalPts = 920;
  for (let i = 0; i < totalPts; i++) {
    // Golden-angle disc packing for seamless dot fabric across moon surface
    const frac = (i + 0.5) / totalPts;
    const r = Math.sqrt(frac);
    const theta = i * 2.39996;
    const u = Math.cos(theta) * r;
    const v = Math.sin(theta) * r;
    const domeZ = Math.sqrt(Math.max(0.01, 1.0 - r * r));

    const x = moonX + u * radMoon;
    const y = moonY + v * radMoon;
    const z = moonZ + domeZ * 0.28;
    const [mr, mg, mb] = ivory(u, v, i * 19 + 7);
    const sp = sparkle(i * 17, 0.975);
    const col = sp > 0 ? mixRgb([mr, mg, mb], MAX_IVORY, 0.42) : [mr, mg, mb];

    buf.mark(
      x, y, z,
      u * 0.55, v * 0.55, domeZ,
      col[0], col[1], col[2],
      MAT.MOON, ANIM.GROW_RADIAL,
      birth + r * 0.45, 0.9,
      moonX, moonY, moonZ,
      0.48, 0.92, rnd(i * 23 + 31)
    );
  }
}

// Scene 1: The Wave Temple (Original Flagship Scene — Kodakku Material, Texture & Turn Growth)
export function buildOriginalWaveTempleScene(): KodakkuSceneData {
  const buf = new AsciiBuffer();
  const baseY = -1.16;

  // Stage 0 & 1 (0.0s -> 1.5s): Binding Cover, Lotus Sunburst Seal, Written Pages & Flying Letters
  addKodakkuBook(buf, {
    coverHex: 0x161a4f,
    paperHex: 0xa6834e,
    openStart: 0.65,
    baseY,
  });

  // Stage 2 (1.5s -> 2.6s): Fluted Sacred Ocean Basin + 3-Turn Curling Great Wave
  buildOceanBowl(buf, baseY);

  // Stage 3 (2.35s -> 3.4s): Patina Marble Mound & Vermilion/Bronze Torii Gate
  buildMossMoundAndTorii(buf, baseY);

  // Stage 4 (3.2s -> 4.65s): Weathered Stone Sanctuary & Fluted Pagoda Temple
  const roofY0 = buildPagodaSanctuary(buf, baseY);

  // Stage 5 (4.6s -> 5.95s): Kage in the Arch + 4-Turn Waterfall Silk Plume Cape
  addPureAsciiKage(buf, 0.02, baseY + 1.76, 0.58, 0.95, 4.65, 0x0f0b22, 0xe8d8a0);

  const strands = 12;
  const steps = 48;
  for (let k = 0; k < strands; k++) {
    const f = k / (strands - 1) - 0.5;
    for (let i = 0; i < steps; i++) {
      const s = i / (steps - 1);
      const [bx, by, bz] = plumeTurn(s, f, 0.92);
      const isEdge = Math.abs(f) > 0.36;
      const isCore = Math.abs(f) < 0.1;
      const capeCol = isCore
        ? MAX_IVORY
        : isEdge
        ? (i % 3 === 0 ? mixRgb([0.16, 0.42, 0.84], MAX_IVORY, 0.45) : [0.16, 0.42, 0.84])
        : bronze(0.45 + 0.52 * (1 - s * 0.4));

      buf.mark(
        bx, baseY + 1.65 + (by - 0.48) * 0.96, bz,
        0.2, 0.55, 0.82,
        capeCol[0], capeCol[1], capeCol[2],
        isEdge ? MAT.SMOKE : MAT.GOLD,
        ANIM.SMOKE,
        4.75 + s * 0.95, 0.85,
        bx, baseY + 1.65 + (by - 0.48) * 0.96, bz,
        0.50 - s * 0.05, 0.86, rnd(k * 37 + i), s
      );
    }
  }

  // Stage 6 (5.75s -> 7.2s): Cratered Lunar Disc + Floating Calligraphy Lanterns + 波 Crest
  buildTexturedMoon(buf, -1.58, roofY0 + 1.32, -1.28, 5.75);

  for (let i = 0; i < 8; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const lx = side * (1.15 + rnd(i * 3.9) * 1.25);
    const ly = baseY + 0.45 + rnd(i * 11.7) * 1.35;
    const lz = (rnd(i * 7.3) - 0.45) * 1.75;
    addFloatingAsciiLantern(
      buf,
      lx, ly, lz,
      0.78 + rnd(i * 5.7) * 0.40,
      5.85 + (i % 4) * 0.18,
      rnd(i * 23.1),
      i % 2 === 0 ? 0xd9842b : 0xe5aa44
    );
  }

  addAsciiKanji(buf, 'nami', 0, roofY0 + 1.82, -0.05, 0.62, 0xe8d8a0, 6.2);

  return {
    id: 'scene-1',
    title: 'Scene 1 — The Wave Temple',
    subtitle: 'Between ink and tide, even the Wave Lord pauses for warm tea.',
    duration: 7.5,
    stages: [
      { t: 0.0, label: 'Indigo Cover · braid() + petal() + seal()', fnName: 'binding()' },
      { t: 0.65, label: 'Written Parchment · written() + flying()', fnName: 'pages()' },
      { t: 1.5, label: 'Bronze Bowl & 3-Turn Wave · oBowl()', fnName: 'oBowl()' },
      { t: 2.35, label: 'Marble Patina Rock & Lacquer Torii', fnName: 'toriiGate()' },
      { t: 3.2, label: 'Fluted Sanctuary & Ruby Spire', fnName: 'pagodaTemple()' },
      { t: 4.6, label: 'Kage & 4-Turn Silk Plume · plume()', fnName: 'plume()' },
      { t: 5.75, label: 'Cratered Moon (maria + ivory) & 波 Crest', fnName: 'moon()' },
    ],
    buffer: buf.toFloat32(),
    vertexCount: buf.count,
    opaqueCount: buf.opaqueCount,
    glows: [
      {
        x: 0.0,
        y: baseY + 1.98,
        z: 0.55,
        scale: 0.78,
        r: 0.90,
        g: 0.66,
        b: 0.24,
        birth: 3.85,
        dur: 0.9,
        intensity: 0.26,
        kind: 0,
        flickerSpeed: 2.4,
      },
      {
        x: -1.58,
        y: roofY0 + 1.32,
        z: -1.28,
        scale: 1.05,
        r: 0.85,
        g: 0.77,
        b: 0.56,
        birth: 5.75,
        dur: 1.0,
        intensity: 0.24,
        kind: 1,
        flickerSpeed: 0.8,
      },
      {
        x: -1.05,
        y: baseY + 0.85,
        z: -0.45,
        scale: 1.15,
        r: 0.14,
        g: 0.38,
        b: 0.78,
        birth: 1.85,
        dur: 1.1,
        intensity: 0.22,
        kind: 2,
        flickerSpeed: 0,
      },
    ],
    lighting: {
      keyDir: [0.58, 0.78, 0.55],
      keyColor: [0.58, 0.54, 0.46],
      skyTint: [0.015, 0.032, 0.095],
      starIntensity: 0.42,
      pointLight1: [0.0, baseY + 2.02, 0.72, 1.05],
      pointColor1: [0.90, 0.66, 0.25],
      pointLight2: [-1.1, baseY + 0.85, -0.35, 0.75],
      pointColor2: [0.18, 0.48, 0.85],
      lightBirth: [3.2, 1.6],
    },
  };
}
