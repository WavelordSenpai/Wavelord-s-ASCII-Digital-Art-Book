import * as THREE from 'three';
import { CHAPTERS } from '../../engine/chapters';
import { GLYPH_IDX } from '../../engine3d/atlas';
import { ANIM_KIND } from '../../engine3d/pointCloud';
import { buildBatch2A } from '../../engine3d/worldsBatch2A';
import { buildBatch2B } from '../../engine3d/worldsBatch2B';
import {
  buildCozyCastle3D,
  buildDesertOasis3D,
  buildLanternFestival3D,
  buildNeoKyoto3D,
  buildPrologue3D,
  buildSiege3D,
  buildSkyIslands3D,
  buildSnowVillage3D,
  buildUnderwater3D,
  buildVoid3D,
} from '../../engine3d/worldsOther3d';
import type { BuiltWorld3D } from '../../engine3d/worldsTemple3d';
import {
  ANIM,
  AsciiBuffer,
  MAT,
  addKodakkuBook,
  clamp01,
  rnd,
  type KodakkuSceneData,
} from '../bookBuilder';
import { addAsciiKanji, type KanjiKey } from './kanjiAscii';
import { buildOriginalWaveTempleScene } from './scene01WaveTemple';

// Lightweight dummy handles so CPU geometry builders for scenes 0 & 2..50 run without any Three.js WebGLRenderer
let dummyTex: THREE.CanvasTexture | null = null;
let dummyMat: THREE.ShaderMaterial | null = null;

function getDummyTex(): THREE.CanvasTexture {
  if (!dummyTex) {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 4;
    dummyTex = new THREE.CanvasTexture(c);
  }
  return dummyTex;
}

function getDummyMat(): THREE.ShaderMaterial {
  if (!dummyMat) {
    dummyMat = new THREE.ShaderMaterial();
  }
  return dummyMat;
}

function hexToRgbTuple(hex: number): [number, number, number] {
  return [
    ((hex >> 16) & 255) / 255,
    ((hex >> 8) & 255) / 255,
    (hex & 255) / 255,
  ];
}

function cssHexToNumber(cssHex: string, fallback = 0xffc766): number {
  const clean = cssHex.replace('#', '');
  const n = Number.parseInt(clean, 16);
  return Number.isFinite(n) ? n : fallback;
}

function kanjiForGlyph(gIdx: number): KanjiKey | null {
  switch (Math.round(gIdx)) {
    case GLYPH_IDX.NAMI:
      return 'nami';
    case GLYPH_IDX.KAGE:
      return 'kage';
    case GLYPH_IDX.FLAME:
      return 'flame';
    case GLYPH_IDX.FIRE:
      return 'fire';
    case GLYPH_IDX.LANTERN:
      return 'lantern';
    case GLYPH_IDX.SNOW:
      return 'snow';
    case GLYPH_IDX.OASIS:
      return 'oasis';
    case GLYPH_IDX.SKY:
      return 'sky';
    default:
      return null;
  }
}

function classifyMaterial(r: number, g: number, b: number, animKind: number, glyphIdx: number): number {
  if (animKind === ANIM_KIND.FLICKER || glyphIdx === GLYPH_IDX.AT) {
    if (r > 0.72 && g > 0.55 && b < 0.62) return MAT.GOLD;
    if (r > 0.85 && g > 0.45) return MAT.FLAME;
  }
  if (animKind === ANIM_KIND.WATER || animKind === ANIM_KIND.DRIFT || animKind === ANIM_KIND.LANTERN) {
    return MAT.SMOKE;
  }
  if (r > 0.75 && g > 0.55 && b < 0.52) return MAT.GOLD;
  if (b > 0.78 && r < 0.55) return MAT.GEM;
  return MAT.BOTANICAL;
}

function mapAnimationMode(
  animKind: number,
  worldY: number,
  sceneId: number,
  isExtraGroup: boolean,
  groupIdx: number
): { anim: number; aux: number } {
  if (animKind === ANIM_KIND.ORBIT || (isExtraGroup && sceneId !== 41 && sceneId !== 43 && sceneId !== 47 && sceneId !== 50)) {
    // Smooth GPU orbit around diorama stage (planets, gears, whales, cars, confetti, butterflies)
    const dir = groupIdx % 2 === 0 ? 1 : -1;
    const speed = sceneId === 0 ? 0.28 * dir : sceneId === 11 ? 0.65 * dir : 0.45 * dir;
    return { anim: ANIM.ORBIT, aux: speed };
  }
  if (animKind === ANIM_KIND.WATER || animKind === ANIM_KIND.FLOW) {
    return { anim: ANIM.SMOKE, aux: worldY * 1.4 };
  }
  if (animKind === ANIM_KIND.LANTERN) {
    return { anim: ANIM.FALL_OR_FLOAT, aux: 2.0 };
  }
  if (animKind === ANIM_KIND.DRIFT) {
    return { anim: ANIM.FALL_OR_FLOAT, aux: 0.4 };
  }
  if (animKind === ANIM_KIND.FLICKER) {
    return { anim: ANIM.FLAME, aux: 0.35 };
  }
  if (worldY < 0.1) {
    return { anim: ANIM.GROW_RADIAL, aux: 0.0 };
  }
  return { anim: ANIM.STEM, aux: 0.0 };
}

function emitGeometryPoints(
  buf: AsciiBuffer,
  geo: THREE.BufferGeometry,
  offsetX: number,
  offsetY: number,
  offsetZ: number,
  pivotX: number,
  pivotY: number,
  pivotZ: number,
  sceneId: number,
  baseY: number,
  isExtraGroup: boolean,
  groupIdx: number
): number {
  const posAttr = geo.getAttribute('position');
  const colAttr = geo.getAttribute('aColor');
  const sizeAttr = geo.getAttribute('aSize');
  const glyphAttr = geo.getAttribute('aGlyph');
  const animAttr = geo.getAttribute('aAnim');
  if (!posAttr || !colAttr || !sizeAttr || !glyphAttr || !animAttr) return 0;

  const scaleX = 0.56;
  const scaleY = 0.50;
  const scaleZ = 0.56;

  let addedKanji = 0;

  for (let i = 0; i < posAttr.count; i++) {
    const rawX = posAttr.getX(i) + offsetX;
    const rawY = posAttr.getY(i) + offsetY;
    const rawZ = posAttr.getZ(i) + offsetZ;
    const animKind = animAttr.getX(i);
    const glyphIdx = glyphAttr.getX(i);

    // Skip duplicate old flat book cover / page tiles & far background stars (Backdrop shader renders stars!)
    if (animKind === ANIM_KIND.TWINKLE) continue;
    if (!isExtraGroup && rawY <= 0.215 && animKind === ANIM_KIND.STATIC && Math.abs(rawX) < 3.65 && Math.abs(rawZ) < 2.45) {
      continue;
    }
    if (Math.hypot(rawX, rawZ) > 5.8 || rawY > 8.6 || rawY < -0.15) continue;

    const sx = rawX * scaleX;
    const sy = baseY + 0.14 + Math.max(0, rawY - 0.2) * scaleY;
    const sz = rawZ * scaleZ;

    const r = clamp01(colAttr.getX(i));
    const g = clamp01(colAttr.getY(i));
    const b = clamp01(colAttr.getZ(i));

    // Convert any giant Unicode focal Kanji into pure tiny ASCII pixel-art matrices!
    const kanji = kanjiForGlyph(glyphIdx);
    const rawSize = sizeAttr.getX(i);
    if (kanji && rawSize >= 0.48 && addedKanji < 2) {
      addedKanji++;
      const hex =
        ((Math.round(r * 255) & 255) << 16) |
        ((Math.round(g * 255) & 255) << 8) |
        (Math.round(b * 255) & 255);
      addAsciiKanji(buf, kanji, sx, sy, sz, Math.min(0.85, rawSize * 0.56), hex || 0xffe49c, 4.7);
      continue;
    }

    // Progressive 0 -> 1 growth order based on elevation & object layer
    const normH = clamp01((rawY - 0.2) / 5.2);
    let birth = 1.35 + normH * 2.9;
    if (animKind === ANIM_KIND.WATER || rawY < 0.36) birth = 1.32 + Math.min(0.5, Math.hypot(sx, sz) * 0.18);
    else if (animKind === ANIM_KIND.DRIFT || animKind === ANIM_KIND.LANTERN || isExtraGroup) {
      birth = 3.8 + normH * 1.1;
    }

    const rLen = Math.hypot(sx, sz) || 1;
    const nx = (sx / rLen) * 0.82;
    const ny = 0.44 + normH * 0.3;
    const nz = (sz / rLen) * 0.82;

    const matId = classifyMaterial(r, g, b, animKind, glyphIdx);
    const { anim, aux } = mapAnimationMode(animKind, rawY, sceneId, isExtraGroup, groupIdx);

    const anchorX = anim === ANIM.ORBIT ? pivotX * scaleX : 0;
    const anchorY = anim === ANIM.ORBIT ? baseY + 0.14 + Math.max(0, pivotY - 0.2) * scaleY : baseY + 0.14;
    const anchorZ = anim === ANIM.ORBIT ? pivotZ * scaleZ : 0;

    // Normalize point size cleanly for readable tiny ASCII glyphs
    const ptSize = Math.max(0.42, Math.min(0.68, rawSize * 2.75));
    const lanternSeed = anim === ANIM.FALL_OR_FLOAT && aux > 1.5
      ? rnd(Math.round(offsetX * 13 + rawX * 5))
      : rnd(i * 19 + groupIdx * 53 + sceneId * 7);

    buf.mark(
      sx, sy, sz,
      nx, ny, nz,
      r * 0.92, g * 0.92, b * 0.92,
      matId,
      anim,
      birth,
      0.85,
      anchorX, anchorY, anchorZ,
      ptSize,
      animKind === ANIM_KIND.DRIFT ? 0.78 : 0.92,
      lanternSeed,
      aux
    );
  }
  return addedKanji;
}

// Build any Original Scene (0..50) directly inside the pure WebGL2 GLSL shader engine!
export function buildOriginalScene(sceneId: number): KodakkuSceneData {
  if (sceneId === 1) {
    return buildOriginalWaveTempleScene();
  }

  const chapter = CHAPTERS.find((c) => c.id === sceneId) ?? CHAPTERS[1];
  const accentHex = cssHexToNumber(chapter.accent, 0xffc766);
  const [ar, ag, ab] = hexToRgbTuple(accentHex);

  const tex = getDummyTex();
  const mat = getDummyMat();

  let built: BuiltWorld3D & { extraGroups?: THREE.Group[]; extraPoints?: THREE.Points[] };
  if (sceneId === 0) built = buildPrologue3D(tex);
  else if (sceneId === 2) built = buildNeoKyoto3D(tex);
  else if (sceneId === 3) built = buildSiege3D(tex);
  else if (sceneId === 4) built = buildCozyCastle3D(tex);
  else if (sceneId === 5) built = buildUnderwater3D(tex);
  else if (sceneId === 6) built = buildVoid3D(tex);
  else if (sceneId === 7) built = buildLanternFestival3D(tex);
  else if (sceneId === 8) built = buildSnowVillage3D(tex);
  else if (sceneId === 9) built = buildDesertOasis3D(tex);
  else if (sceneId === 10) built = buildSkyIslands3D(tex);
  else if (sceneId <= 30) built = buildBatch2A(sceneId, tex, mat);
  else built = buildBatch2B(sceneId, tex, mat);

  const buf = new AsciiBuffer();
  const baseY = -1.16;

  // Stage 0 & 1 (0.0s -> 1.4s): Shared Living Book Stage tinted softly with chapter accent gem
  addKodakkuBook(buf, {
    coverHex: 0x202664,
    foilHex: 0xd9a24b,
    paperHex: 0xb79660,
    gemHex: accentHex,
    openStart: 0.65,
    baseY,
  });

  // Main point cloud geometry
  const mainGeo = built.pb.toGeometry();
  emitGeometryPoints(buf, mainGeo, 0, 0, 0, 0, 0.2, 0, sceneId, baseY, false, 0);
  mainGeo.dispose();

  // Animated sub-assemblies (gears, whales, arcade ghosts, kites, chess rook, butterflies, etc.)
  if (built.extraGroups) {
    built.extraGroups.forEach((grp, gIdx) => {
      const px = grp.position.x;
      const py = grp.position.y;
      const pz = grp.position.z;
      grp.traverse((child) => {
        if (child instanceof THREE.Points && child.geometry) {
          emitGeometryPoints(buf, child.geometry, px, py, pz, px, py, pz, sceneId, baseY, true, gIdx + 1);
          child.geometry.dispose();
        }
      });
    });
  }
  built.sb.dispose();

  // Convert up to 3 focal scene halos into 50%-calibrated WebGL2 backdrop glows
  const glows = built.pb.halos.slice(0, 3).map((h) => {
    const [hr, hg, hb] = hexToRgbTuple(h.color);
    return {
      x: h.x * 0.56,
      y: baseY + 0.14 + Math.max(0, h.y - 0.2) * 0.50,
      z: h.z * 0.56,
      scale: Math.min(1.35, h.scale * 0.36),
      r: hr,
      g: hg,
      b: hb,
      birth: Math.max(1.5, Math.min(5.2, h.birth + 1.4)),
      dur: 0.9,
      intensity: Math.min(0.55, h.opacity * 0.65),
      kind: (h.kind === 'flare' ? 1 : 0) as 0 | 1 | 2,
      flickerSpeed: h.kind === 'pulse' ? 2.2 : 0,
    };
  });

  const bdCol = chapter.backdrop?.[1] ?? 0x16224a;
  const [sr, sg, sb] = hexToRgbTuple(bdCol);

  return {
    id: `scene-${sceneId}`,
    title: chapter.title,
    subtitle: chapter.concept || chapter.dialogue,
    duration: 6.8,
    stages: [
      { t: 0.0, label: 'Indigo Cover & Sunburst Seal', fnName: 'binding()' },
      { t: 0.65, label: 'Ink Pages Unfurl', fnName: 'pages()' },
      { t: 1.35, label: 'World Floor & Horizon', fnName: 'ground()' },
      { t: 2.35, label: 'Landmarks Grow Upward', fnName: 'architecture()' },
      { t: 3.55, label: 'Characters, Orbits & Details', fnName: 'focal()' },
      { t: 4.7, label: 'Atmosphere & Calligraphy Crown', fnName: 'atmosphere()' },
    ],
    buffer: buf.toFloat32(),
    vertexCount: buf.count,
    opaqueCount: buf.opaqueCount,
    glows,
    lighting: {
      keyDir: [0.55, 0.8, 0.55],
      keyColor: [0.68, 0.65, 0.58],
      skyTint: [sr * 0.28, sg * 0.28, sb * 0.35],
      starIntensity: sceneId === 4 || sceneId === 10 || sceneId === 19 ? 0.55 : 0.88,
      pointLight1: [0, 0.35, 0.55, 1.25],
      pointColor1: [ar * 0.9 + 0.1, ag * 0.85 + 0.1, ab * 0.85 + 0.05],
      pointLight2: [-1.2, 0.6, -0.5, 0.85],
      pointColor2: [0.25, 0.55, 0.95],
      lightBirth: [2.2, 1.5],
    },
  };
}
