import * as THREE from 'three';
import { GLYPH_IDX } from './atlas';
import {
  asciiBox,
  asciiCylinder,
  asciiDome,
  asciiFocal,
  asciiGear,
  asciiGround,
  asciiLine,
  asciiParticles,
  asciiRing,
  asciiVerticalRing,
  type Batch2World,
  makeAsciiPart,
  startScene,
  TAU,
} from './batch2Helpers';
import { ANIM_KIND, hash, mix, PointBuilder } from './pointCloud';

// Batch 2B: Scenes 31–50 (20 completely unique 3D ASCII pop-up dioramas + per-scene interactions!)
export function buildBatch2B(
  id: number,
  shadowTex: THREE.CanvasTexture,
  pointMat: THREE.ShaderMaterial
): Batch2World {
  const extraGroups: THREE.Group[] = [];
  const extraPoints: THREE.Points[] = [];

  switch (id) {
    // 31 — Floating Tea-Shop Alley (Tap: clack bamboo shutters → warm spice steam puffs!)
    case 31: {
      const { pb, sb } = startScene(shadowTex, 0xffd0a0, 95, 0x160a0d);
      asciiGround(pb, 0x422026, 0xffa652, GLYPH_IDX.TILDE, GLYPH_IDX.COLON, 0.26, 320, ANIM_KIND.WATER);
      const shutters: THREE.Group[] = [];
      for (let i = -1; i <= 1; i++) {
        const sx = i * 1.55;
        const sy = 1.0 + (i === 0 ? 0.55 : 0);
        asciiLine(pb, sx - 0.45, 0.28, 0, sx - 0.45, sy, 0, 5, 0x8a5e3b, GLYPH_IDX.BAR, 0.17, 0.4);
        asciiLine(pb, sx + 0.45, 0.28, 0, sx + 0.45, sy, 0, 5, 0x8a5e3b, GLYPH_IDX.BAR, 0.17, 0.4);
        asciiBox(pb, sx, sy + 0.55, 0, 1.05, 0.92, 0.85, 0x6b2824, 0xffcb66, 0.24, 0.55);
        const sPb = new PointBuilder();
        asciiLine(sPb, -0.45, 0, 0.46, 0.45, 0, 0.46, 5, 0xffb852, GLYPH_IDX.EQ, 0.2, 0.6);
        const g = makeAsciiPart(sPb, pointMat, sx, sy + 0.72, 0);
        shutters.push(g);
        extraGroups.push(g);
        pb.addHalo({ x: sx, y: sy + 0.48, z: 0.5, scale: 1.8, color: 0xffa642, opacity: 0.48, birth: 0.7, kind: 'pulse' });
      }
      asciiParticles(pb, 50, 0xfff0d4, 0xffb86c, GLYPH_IDX.TILDE, GLYPH_IDX.OH, 1.6, 4.9, 1, 0.55, 0.16);
      asciiFocal(pb, 0, 4.05, -0.2, GLYPH_IDX.LANTERN, 0xffdfa0, 0xff9438, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (_e, actionAge, taps) => {
          const open = taps % 2 === 1 ? 0.35 : -0.35;
          shutters.forEach((g) => {
            g.position.y += (1.7 + open * 0.6 - g.position.y) * 0.08 + (actionAge < 0.3 ? 0.04 : 0);
          });
        },
      };
    }

    // 32 — Gravity-Free Laundromat (Tap: turbo spin-cycle vortexing clothes & bubbles!)
    case 32: {
      const { pb, sb } = startScene(shadowTex, 0x9ef8ff, 95, 0x071428);
      asciiGround(pb, 0x1a385c, 0x7cf7ff, GLYPH_IDX.EQ, GLYPH_IDX.PLUS, 0.26, 320);
      // 3 spinning washer portals
      const drums: THREE.Group[] = [];
      for (let i = -1; i <= 1; i++) {
        asciiBox(pb, i * 1.55, 1.15, -0.95, 1.15, 1.25, 0.85, 0x3b6896, 0xd8f6ff, 0.24, 0.45);
        const dPb = new PointBuilder();
        asciiVerticalRing(dPb, 0, 0, 0, 0.42, 12, 0x7cf7ff, GLYPH_IDX.TILDE, 0.19, 0.55);
        const g = makeAsciiPart(dPb, pointMat, i * 1.55, 1.15, -0.45);
        drums.push(g);
        extraGroups.push(g);
      }
      const vortexPb = new PointBuilder();
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU;
        const r = 0.85 + (i % 3) * 0.45;
        vortexPb.addHex(Math.cos(a) * r, (i % 4) * 0.55, Math.sin(a) * r, i % 3 === 0 ? 0xff7fb8 : i % 2 ? 0xffffff : 0x7cf7ff, 0.24, i % 2 ? GLYPH_IDX.OH : GLYPH_IDX.LOWER_S, 0.65);
      }
      const vortex = makeAsciiPart(vortexPb, pointMat, 0, 2.0, 0.5);
      extraGroups.push(vortex);
      asciiFocal(pb, 0, 4.35, -0.4, GLYPH_IDX.NAMI, 0x9cf8ff, 0x42e2ff, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const turbo = actionAge < 2.0 ? (2.0 - actionAge) * 6.0 : 0;
          drums.forEach((g, i) => {
            g.rotation.z = elapsed * (1.8 + i * 0.4) + turbo;
          });
          vortex.rotation.y = elapsed * 1.2 + turbo * 0.8;
          vortex.position.y = 2.0 + Math.sin(elapsed * 2) * 0.25;
        },
      };
    }

    // 33 — Ancient Amber Archive (Tap: ignite fossil cores in golden amber wave!)
    case 33: {
      const { pb, sb } = startScene(shadowTex, 0xffd578, 95, 0x160a03);
      asciiGround(pb, 0x4a240a, 0xffb838, GLYPH_IDX.COLON, GLYPH_IDX.STAR, 0.26, 320);
      const cores: THREE.Group[] = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU;
        const px = Math.cos(a) * 1.65;
        const pz = Math.sin(a) * 1.15;
        asciiCylinder(pb, px, 0.28, pz, 0.34, 0.34, 2.55, 10, 7, 0xd8781e, 0xffdf7a, 0.45 + i * 0.08);
        const fPb = new PointBuilder();
        fPb.addHex(0, 0, 0, 0xfff5c4, 0.34, GLYPH_IDX.AT, 0.65);
        const g = makeAsciiPart(fPb, pointMat, px, 1.55, pz);
        cores.push(g);
        extraGroups.push(g);
      }
      asciiFocal(pb, 0, 4.15, 0, GLYPH_IDX.OASIS, 0xffdf80, 0xff9d1a, 1.1, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          cores.forEach((g, i) => {
            const localT = actionAge - i * 0.14;
            const glow = localT > 0 && localT < 1.2 ? 1 + Math.sin((localT / 1.2) * Math.PI) * 0.85 : 1;
            g.scale.setScalar(glow);
            g.position.y = 1.55 + Math.sin(elapsed * 2 + i) * 0.14;
          });
        },
      };
    }

    // 34 — Kite-Surfer Canyon (Tap: snap thermal updraft lifting kites skyward!)
    case 34: {
      const { pb, sb } = startScene(shadowTex, 0xffd0a8, 95, 0x1c0a09);
      asciiGround(pb, 0x6b281c, 0xff8042, GLYPH_IDX.SLASH, GLYPH_IDX.SEMI, 0.26, 360);
      // Twin red sandstone canyon walls
      sb.addBox(1.1, 2.6, 2.4, 0x1a0808, -2.15, 1.55, 0, 0.92, 0.35, true);
      sb.addBox(1.1, 2.9, 2.4, 0x1a0808, 2.15, 1.7, 0, 0.92, 0.35, true);
      asciiBox(pb, -2.15, 1.55, 0, 1.25, 2.7, 2.5, 0xb8482e, 0xffa862, 0.28, 0.45);
      asciiBox(pb, 2.15, 1.7, 0, 1.25, 3.0, 2.5, 0xa83e26, 0xffa862, 0.28, 0.45);

      const kites: THREE.Group[] = [];
      const kCols = [0xff5252, 0xffdf42, 0x42e8ff];
      for (let i = 0; i < 3; i++) {
        const kPb = new PointBuilder();
        kPb.addHex(0, 0, 0, kCols[i], 0.42, GLYPH_IDX.CARET, 0.6);
        asciiLine(kPb, 0, -0.2, 0, -0.45, -1.1, 0, 5, 0xfff0d4, GLYPH_IDX.TILDE, 0.16, 0.65);
        const g = makeAsciiPart(kPb, pointMat, (i - 1) * 1.15, 2.8 + (i % 2) * 0.55, (i - 1) * 0.3);
        kites.push(g);
        extraGroups.push(g);
      }
      asciiFocal(pb, 0, 4.75, -0.3, GLYPH_IDX.SKY, 0xffb888, 0xff6230, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const lift = actionAge < 1.5 ? Math.sin((actionAge / 1.5) * Math.PI) * 1.5 : 0;
          kites.forEach((g, i) => {
            g.position.y = 2.8 + (i % 2) * 0.55 + Math.sin(elapsed * 2 + i) * 0.18 + lift;
            g.rotation.z = Math.sin(elapsed * 2.5 + i) * 0.2;
          });
        },
      };
    }

    // 35 — Sunken Vinyl Lounge (Tap: drop needle → reverse spin & bounce EQ bars!)
    case 35: {
      const { pb, sb } = startScene(shadowTex, 0xffa6e8, 95, 0x12061c);
      asciiGround(pb, 0x2c1138, 0xff8a5c, GLYPH_IDX.COLON, GLYPH_IDX.PLUS, 0.26, 320);
      // Giant turntable deck
      asciiBox(pb, 0, 0.52, 0, 4.2, 0.48, 3.4, 0x2b1838, 0xffa666, 0.28, 0.4);
      const discPb = new PointBuilder();
      for (let r = 0.45; r <= 1.5; r += 0.26) {
        asciiRing(discPb, 0, 0, 0, r, r, 24, r < 0.7 ? 0xff7042 : 0x5c4a78, GLYPH_IDX.EQ, 0.18, 0.55);
      }
      discPb.addHex(1.1, 0.05, 0, 0xfff5d4, 0.22, GLYPH_IDX.AT, 0.6);
      const disc = makeAsciiPart(discPb, pointMat, -0.25, 0.85, 0);

      const eqBars: THREE.Group[] = [];
      for (let i = 0; i < 6; i++) {
        const bPb = new PointBuilder();
        asciiLine(bPb, 0, 0, 0, 0, 1.35, 0, 6, i % 2 ? 0x52f2ff : 0xff5eb8, GLYPH_IDX.HASH, 0.22, 0.6);
        const g = makeAsciiPart(bPb, pointMat, -1.6 + i * 0.64, 1.0, -1.55);
        eqBars.push(g);
        extraGroups.push(g);
      }
      extraGroups.push(disc);
      asciiFocal(pb, 0, 4.15, -1.2, GLYPH_IDX.LANTERN, 0xffa888, 0xff5eb8, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge, taps) => {
          const dir = taps % 2 === 0 ? 1 : -1;
          disc.rotation.y = dir * elapsed * 1.4;
          eqBars.forEach((g, i) => {
            const kick = actionAge < 0.8 ? 0.65 * (0.8 - actionAge) : 0;
            g.scale.y = Math.max(0.2, 0.55 + Math.abs(Math.sin(elapsed * (3.5 + i * 0.6) + i)) * 0.95 + kick);
          });
        },
      };
    }

    // 36 — Clock-Tower Pigeon Court (Tap: bang gavel → scatter flapping pigeon jury!)
    case 36: {
      const { pb, sb } = startScene(shadowTex, 0xdce0ff, 110, 0x0e0e22);
      asciiGround(pb, 0x26294a, 0xe0d2ff, GLYPH_IDX.COLON, GLYPH_IDX.HASH, 0.26, 320);
      // Giant clock face on floor
      asciiRing(pb, 0, 0.34, 0, 2.2, 2.2, 24, 0xffd578, GLYPH_IDX.HASH, 0.21, 0.45);
      const gavelPb = new PointBuilder();
      asciiLine(gavelPb, 0, 0, 0, 1.75, 0, 0, 7, 0xffe49c, GLYPH_IDX.EQ, 0.21, 0.55);
      const hand = makeAsciiPart(gavelPb, pointMat, 0, 0.42, 0);

      const pigeons: THREE.Group[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        const pPb = new PointBuilder();
        pPb.addHex(0, 0, 0, 0xd8e0ff, 0.26, GLYPH_IDX.AT, 0.6);
        pPb.addHex(0, 0.26, 0, 0xffdf66, 0.16, GLYPH_IDX.LOWER_W, 0.65);
        const g = makeAsciiPart(pPb, pointMat, Math.cos(a) * 1.45, 0.58, Math.sin(a) * 1.15);
        pigeons.push(g);
        extraGroups.push(g);
      }
      extraGroups.push(hand);
      asciiFocal(pb, 0, 3.85, -0.3, GLYPH_IDX.KAGE, 0xe8e0ff, 0xb8a0ff, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          hand.rotation.y = elapsed * 0.4 + (actionAge < 0.6 ? Math.sin(actionAge * 18) * 0.6 : 0);
          pigeons.forEach((g, i) => {
            const scatter = actionAge < 1.5 ? Math.sin((actionAge / 1.5) * Math.PI) * 1.9 : 0;
            g.position.y = 0.58 + scatter + Math.abs(Math.sin(elapsed * 3 + i)) * 0.12;
          });
        },
      };
    }

    // 37 — Prism Waterfall Cavern (Tap: rotate crystal prism → sweep rainbow arcs!)
    case 37: {
      const { pb, sb } = startScene(shadowTex, 0xa8f5ff, 110, 0x060614);
      asciiGround(pb, 0x161636, 0x90f2ff, GLYPH_IDX.SEMI, GLYPH_IDX.TILDE, 0.26, 360, ANIM_KIND.WATER);
      // Basalt cavern arch
      asciiDome(pb, 0, 0.35, -0.45, 2.75, 6, 0x2b2442, 0x6b5c8a, 0.45);
      // Central rainbow waterfall cascade
      const rainbow = [0xff4a5c, 0xff9438, 0xffe44a, 0x4aff88, 0x42e8ff, 0x5c7eff, 0xc266ff];
      for (let r = 0; r < rainbow.length; r++) {
        asciiLine(pb, (r - 3) * 0.24, 0.35, -0.1, (r - 3) * 0.24, 3.6, -0.1, 10, rainbow[r], GLYPH_IDX.BAR, 0.21, 0.55 + r * 0.05, 1.32);
      }
      const prismPb = new PointBuilder();
      for (let i = 0; i < rainbow.length; i++) {
        const a = (i / rainbow.length) * TAU;
        asciiLine(prismPb, 0, 0, 0, Math.cos(a) * 2.4, Math.sin(a) * 0.5, Math.sin(a) * 1.4, 8, rainbow[i], GLYPH_IDX.STAR, 0.2, 0.65);
      }
      const prism = makeAsciiPart(prismPb, pointMat, 0, 2.4, 0);
      extraGroups.push(prism);
      asciiFocal(pb, 0, 4.45, -0.2, GLYPH_IDX.NAMI, 0xffffff, 0x80f0ff, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          prism.rotation.y = elapsed * 0.7 + (actionAge < 2.0 ? (2.0 - actionAge) * 2.5 : 0);
        },
      };
    }

    // 38 — Moon-Cheese Excavation (Tap: crane pops giant bouncing cheese wedge!)
    case 38: {
      const { pb, sb } = startScene(shadowTex, 0xffe894, 130, 0x0a0b1e);
      asciiGround(pb, 0x26294a, 0xffdf66, GLYPH_IDX.DOT, GLYPH_IDX.COLON, 0.26, 260);
      // Swiss-cheese cratered moon base
      sb.addSphere(1.48, 16, 12, 0x1c1709, 0, 1.4, 0, 0.94, 0.35, false);
      asciiDome(pb, 0, 1.4, 0, 1.6, 6, 0xffcf42, 0xfff09c, 0.45);
      // Rover crane arm
      asciiLine(pb, -1.6, 0.3, 0.8, -1.6, 3.2, 0.8, 9, 0xd8e0ff, GLYPH_IDX.BAR, 0.19, 0.55);
      asciiLine(pb, -1.6, 3.2, 0.8, 0, 3.2, 0, 7, 0xd8e0ff, GLYPH_IDX.EQ, 0.19, 0.6);

      const wedgePb = new PointBuilder();
      asciiBox(wedgePb, 0, 0, 0, 0.72, 0.58, 0.72, 0xffdf42, 0xfff8c4, 0.2, 0.65, 1.35);
      const wedge = makeAsciiPart(wedgePb, pointMat, 0, 2.75, 0);
      extraGroups.push(wedge);
      asciiFocal(pb, 0, 4.45, -0.3, GLYPH_IDX.OASIS, 0xffea88, 0xffb824, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const bounce = actionAge < 1.3 ? Math.abs(Math.sin(actionAge * 6.5)) * (1.3 - actionAge) * 1.35 : Math.sin(elapsed * 2) * 0.1;
          wedge.position.y = 2.65 + bounce;
          wedge.rotation.y = elapsed * 0.8;
        },
      };
    }

    // 39 — Stained-Glass Beetle Dome (Tap: kaleidoscope rotate wing facets!)
    case 39: {
      const { pb, sb } = startScene(shadowTex, 0x80ffdc, 100, 0x051418);
      asciiGround(pb, 0x10383b, 0x42f5c5, GLYPH_IDX.PLUS, GLYPH_IDX.EX, 0.26, 320);
      const domePb = new PointBuilder();
      const jCols = [0x42f5c5, 0x429eff, 0xffd24a, 0xff5eb8];
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU;
        asciiDome(domePb, Math.cos(a) * 0.45, 0.35, Math.sin(a) * 0.45, 1.95, 5, jCols[i], 0xfff5d4, 0.55 + i * 0.08);
      }
      const dome = makeAsciiPart(domePb, pointMat, 0, 0.1, 0);
      extraGroups.push(dome);
      asciiFocal(pb, 0, 3.85, 0, GLYPH_IDX.SKY, 0x9effe0, 0x42f5c5, 1.05, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const spin = actionAge < 2.2 ? (2.2 - actionAge) * 1.8 : 0;
          dome.rotation.y = elapsed * 0.3 + spin;
        },
      };
    }

    // 40 — Night-Market Noodle Dragon (Tap: toss glowing pearl → dragon chases!)
    case 40: {
      const { pb, sb } = startScene(shadowTex, 0xffa89c, 95, 0x1a060a);
      asciiGround(pb, 0x42101a, 0xffcb66, GLYPH_IDX.COLON, GLYPH_IDX.HASH, 0.26, 340);
      const pearlPb = new PointBuilder();
      pearlPb.addHex(0, 0, 0, 0xfff8d6, 0.45, GLYPH_IDX.AT, 0.6);
      const pearl = makeAsciiPart(pearlPb, pointMat, 1.6, 2.45, 0.5);

      const dragonPb = new PointBuilder();
      for (let i = 0; i < 24; i++) {
        const u = i / 23;
        const a = u * TAU * 1.4;
        dragonPb.addHex(Math.cos(a) * 1.55, Math.sin(u * Math.PI * 3) * 0.55, Math.sin(a) * 1.15, i % 3 === 0 ? 0xffdf66 : 0xff4038, i === 0 ? 0.42 : 0.27, i === 0 ? GLYPH_IDX.FLAME : GLYPH_IDX.PERCENT, 0.6);
      }
      const dragon = makeAsciiPart(dragonPb, pointMat, 0, 2.15, 0);
      extraGroups.push(pearl, dragon);
      asciiFocal(pb, 0, 4.35, -0.3, GLYPH_IDX.FLAME, 0xffdf70, 0xff3b30, 1.1, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge, taps) => {
          const boost = actionAge < 2.0 ? (2.0 - actionAge) * 2.8 : 0;
          dragon.rotation.y = elapsed * 0.9 + boost;
          dragon.position.y = 2.15 + Math.sin(elapsed * 2.4) * 0.3;
          const pa = taps * 1.7 + elapsed * 1.3;
          pearl.position.set(Math.cos(pa) * 1.85, 2.5 + Math.sin(pa * 2) * 0.45, Math.sin(pa) * 1.35);
        },
      };
    }

    // 41 — Magnetic Sand Dunes (Tap: flip polarity → invert spikes into craters!)
    case 41: {
      const { pb, sb } = startScene(shadowTex, 0xb8d4ff, 110, 0x060a18);
      asciiGround(pb, 0x1a223b, 0xa6c8ff, GLYPH_IDX.COLON, GLYPH_IDX.DOT, 0.26, 320);
      const spikes: THREE.Group[] = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        const r = i % 2 === 0 ? 1.15 : 1.9;
        const sPb = new PointBuilder();
        for (let h = 0; h < 6; h++) {
          sPb.addHex(0, h * 0.22, 0, h > 3 ? 0xa6c8ff : 0x3b486b, 0.21 - h * 0.02, GLYPH_IDX.CARET, 0.5);
        }
        const g = makeAsciiPart(sPb, pointMat, Math.cos(a) * r, 0.3, Math.sin(a) * r * 0.72);
        spikes.push(g);
        extraGroups.push(g);
      }
      pb.addHex(0, 3.15, 0, 0xff5a5a, 0.38, GLYPH_IDX.EQ, 0.65);
      pb.addHex(0, 3.55, 0, 0x5aa6ff, 0.38, GLYPH_IDX.EQ, 0.65);
      asciiFocal(pb, 0, 4.55, 0, GLYPH_IDX.KAGE, 0xc8deff, 0x709cff, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge, taps) => {
          const inverted = taps % 2 === 1;
          spikes.forEach((g, i) => {
            const target = inverted ? 0.32 : 1.0 + Math.sin(elapsed * 2 + i) * 0.22;
            g.scale.y += (target - g.scale.y) * 0.1 + (actionAge < 0.4 ? 0.06 : 0);
          });
        },
      };
    }

    // 42 — Tiny Treehouse Symphony (Tap: pluck rope bridge → xylophone wave!)
    case 42: {
      const { pb, sb } = startScene(shadowTex, 0x9cf26e, 95, 0x09160a);
      asciiGround(pb, 0x244d28, 0x80e062, GLYPH_IDX.PLUS, GLYPH_IDX.STAR, 0.26, 360);
      for (const sx of [-1.65, 1.65]) {
        asciiCylinder(pb, sx, 0.28, 0, 0.35, 0.28, 2.2, 8, 6, 0x7a4e32, 0xb87e52, 0.45);
        asciiBox(pb, sx, 2.55, 0, 1.05, 0.82, 0.92, 0x9c6e42, 0xffe49c, 0.26, 0.55);
      }
      const planks: THREE.Group[] = [];
      for (let i = 0; i < 7; i++) {
        const pPb = new PointBuilder();
        pPb.addHex(0, 0, 0, i % 2 ? 0xffdf66 : 0x9cf26e, 0.25, GLYPH_IDX.EQ, 0.6);
        const g = makeAsciiPart(pPb, pointMat, -1.05 + i * 0.35, 2.15 - Math.sin((i / 6) * Math.PI) * 0.35, 0);
        planks.push(g);
        extraGroups.push(g);
      }
      asciiFocal(pb, 0, 4.15, -0.3, GLYPH_IDX.FIRE, 0xb8ff8a, 0x62d84a, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          planks.forEach((g, i) => {
            const localT = actionAge - i * 0.08;
            const bounce = localT > 0 && localT < 0.9 ? Math.sin(localT * 18) * (0.9 - localT) * 0.45 : Math.sin(elapsed * 2 + i) * 0.04;
            g.position.y = 2.15 - Math.sin((i / 6) * Math.PI) * 0.35 + bounce;
          });
        },
      };
    }

    // 43 — Crumbling Chessboard Cliff (Tap: slide rook → ripple floating tiles!)
    case 43: {
      const { pb, sb } = startScene(shadowTex, 0xd8e0ff, 110, 0x0b0b18);
      const tiles: THREE.Group[] = [];
      for (let ix = -2; ix <= 2; ix++) {
        for (let iz = -2; iz <= 2; iz++) {
          const white = (ix + iz) % 2 === 0;
          const tPb = new PointBuilder();
          asciiBox(tPb, 0, 0, 0, 0.78, 0.16, 0.78, white ? 0xdce4f5 : 0x26293d, white ? 0xffffff : 0x7882ad, 0.35, 0.45);
          const g = makeAsciiPart(tPb, pointMat, ix * 0.85, 0.85, iz * 0.85);
          tiles.push(g);
          extraGroups.push(g);
        }
      }
      const rookPb = new PointBuilder();
      asciiCylinder(rookPb, 0, 0, 0, 0.32, 0.24, 1.45, 10, 6, 0xe8eeff, 0xffdf7a, 0.65);
      const rook = makeAsciiPart(rookPb, pointMat, -0.85, 0.95, 0);
      extraGroups.push(rook);
      asciiFocal(pb, 0, 3.85, -0.4, GLYPH_IDX.KAGE, 0xf0f4ff, 0x9aa6d8, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge, taps) => {
          const targetX = taps % 2 === 0 ? -0.85 : 0.85;
          rook.position.x += (targetX - rook.position.x) * 0.08;
          tiles.forEach((g, idx) => {
            const dist = Math.hypot(g.position.x - rook.position.x, g.position.z);
            const rip = actionAge < 1.4 ? Math.sin(actionAge * 9 - dist * 2) * (1.4 - actionAge) * 0.22 : Math.sin(elapsed * 1.4 + idx) * 0.04;
            g.position.y = 0.85 + rip;
          });
        },
      };
    }

    // 44 — Glowworm Bamboo Raft (Tap: dip oar → cyan bioluminescent wave across arches!)
    case 44: {
      const { pb, sb } = startScene(shadowTex, 0x42efff, 95, 0x03111a);
      asciiGround(pb, 0x08384f, 0x42efff, GLYPH_IDX.TILDE, GLYPH_IDX.WAVE, 0.26, 380, ANIM_KIND.WATER);
      const arches: THREE.Group[] = [];
      for (let i = -2; i <= 2; i++) {
        const aPb = new PointBuilder();
        for (let s = 0; s <= 12; s++) {
          const a = (s / 12) * Math.PI;
          aPb.addHex(Math.cos(a) * 1.85, 0.35 + Math.sin(a) * 2.45, 0, 0x42efff, 0.2, s % 2 ? GLYPH_IDX.STAR : GLYPH_IDX.BAR, 0.5);
          if (s % 2 === 0 && s > 1 && s < 11) {
            aPb.addHex(Math.cos(a) * 1.85, Math.sin(a) * 1.85, 0, 0x9cf8ff, 0.14, GLYPH_IDX.DOT, 0.65);
          }
        }
        const g = makeAsciiPart(aPb, pointMat, 0, 0, i * 0.72);
        arches.push(g);
        extraGroups.push(g);
      }
      asciiBox(pb, 0, 0.35, 0.3, 0.75, 0.1, 1.55, 0x8a6438, 0xffe49c, 0.25, 0.55);
      asciiFocal(pb, 0, 3.85, 0, GLYPH_IDX.NAMI, 0x9ef8ff, 0x42efff, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          arches.forEach((g, i) => {
            const localT = actionAge - i * 0.14;
            const pulse = localT > 0 && localT < 0.9 ? Math.sin((localT / 0.9) * Math.PI) * 0.12 : Math.sin(elapsed * 2 + i) * 0.02;
            g.scale.setScalar(1 + pulse);
          });
        },
      };
    }

    // 45 — Mechanical Butterfly Foundry (Tap: release fluttering brass butterfly flock!)
    case 45: {
      const { pb, sb } = startScene(shadowTex, 0xffd578, 95, 0x160d06);
      asciiGround(pb, 0x3b2410, 0xffcf66, GLYPH_IDX.COLON, GLYPH_IDX.PLUS, 0.26, 300);
      const gearPb = new PointBuilder();
      asciiGear(gearPb, 0, 0, 0, 1.2, 12, 0xe8a838, 0.45);
      const gear = makeAsciiPart(gearPb, pointMat, 0, 1.5, -0.45);
      const flockPb = new PointBuilder();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        const r = 0.85 + (i % 3) * 0.42;
        flockPb.addHex(Math.cos(a) * r, (i % 4) * 0.35, Math.sin(a) * r, i % 2 ? 0xffe488 : 0xff9d38, 0.24, GLYPH_IDX.LOWER_W, 0.65);
      }
      const flock = makeAsciiPart(flockPb, pointMat, 0, 2.1, 0.25);
      extraGroups.push(gear, flock);
      asciiFocal(pb, 0, 4.35, -0.2, GLYPH_IDX.LANTERN, 0xffe49c, 0xffb840, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          gear.rotation.z = elapsed * 0.7;
          const burst = actionAge < 2.0 ? (2.0 - actionAge) * 2.5 : 0;
          flock.rotation.y = elapsed * 0.85 + burst;
          flock.position.y = 2.1 + Math.sin(elapsed * 2.5) * 0.22 + (actionAge < 1.4 ? Math.sin((actionAge / 1.4) * Math.PI) * 1.45 : 0);
        },
      };
    }

    // 46 — Ice-Skating Ping-Pong Lake (Tap: smash serve ricocheting neon ball!)
    case 46: {
      const { pb, sb } = startScene(shadowTex, 0xa8f6ff, 110, 0x06162a);
      asciiGround(pb, 0x76b8e0, 0xffffff, GLYPH_IDX.DOT, GLYPH_IDX.PLUS, 0.26, 360);
      asciiRing(pb, 0, 0.3, 0, 2.5, 1.65, 32, 0xffffff, GLYPH_IDX.EQ, 0.19, 0.45);
      // Net line in center
      asciiLine(pb, 0, 0.32, -1.2, 0, 0.32, 1.2, 8, 0x66f7ff, GLYPH_IDX.BAR, 0.2, 0.55);
      // Two penguins
      for (const px of [-1.75, 1.75]) {
        asciiCylinder(pb, px, 0.3, 0, 0.26, 0.18, 0.95, 8, 4, 0x16203b, 0xffffff, 0.6);
      }
      const ballPb = new PointBuilder();
      ballPb.addHex(0, 0, 0, 0xffea42, 0.34, GLYPH_IDX.OH, 0.6);
      const ball = makeAsciiPart(ballPb, pointMat, 0, 0.9, 0);
      extraGroups.push(ball);
      asciiFocal(pb, 0, 3.65, -0.4, GLYPH_IDX.SNOW, 0xa8f6ff, 0x42e2ff, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const speed = actionAge < 2.2 ? 9.5 : 3.2;
          const x = Math.sin(elapsed * speed) * 1.55;
          ball.position.set(x, 0.72 + Math.abs(Math.cos(elapsed * speed)) * 0.65, Math.sin(elapsed * 2.1) * 0.35);
        },
      };
    }

    // 47 — Whispering Cactus Labyrinth (Tap: rotate inner maze ring to align compass!)
    case 47: {
      const { pb, sb } = startScene(shadowTex, 0x9ef5be, 95, 0x09160f);
      asciiGround(pb, 0x1e402d, 0x66e09e, GLYPH_IDX.COLON, GLYPH_IDX.PLUS, 0.26, 300);
      asciiRing(pb, 0, 0.65, 0, 2.25, 2.25, 26, 0x3ec272, GLYPH_IDX.HASH, 0.22, 0.45);
      const innerPb = new PointBuilder();
      for (let i = 0; i < 16; i++) {
        if (i === 0 || i === 8) continue; // glowing compass doorway gap!
        const a = (i / 16) * TAU;
        innerPb.addHex(Math.cos(a) * 1.35, 0.65, Math.sin(a) * 1.35, 0x66f0a2, 0.25, GLYPH_IDX.HASH, 0.6);
      }
      const innerRing = makeAsciiPart(innerPb, pointMat, 0, 0, 0);
      extraGroups.push(innerRing);
      // Central golden sundial
      asciiLine(pb, 0, 0.3, 0, 0, 1.85, 0, 6, 0xffdf66, GLYPH_IDX.BAR, 0.22, 0.65);
      asciiFocal(pb, 0, 3.65, 0, GLYPH_IDX.OASIS, 0xa8ffca, 0x3ed886, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (_e, _a, taps) => {
          const goal = (taps * Math.PI) / 4;
          innerRing.rotation.y += (goal - innerRing.rotation.y) * 0.1;
        },
      };
    }

    // 48 — Firefly Mail Delivery (Tap: drop glowing letter → firefly courier spiral!)
    case 48: {
      const { pb, sb } = startScene(shadowTex, 0xffe888, 120, 0x0c0a22);
      asciiGround(pb, 0x26224d, 0xffe26a, GLYPH_IDX.DOT, GLYPH_IDX.STAR, 0.26, 300);
      // Hovering hollow mailbox
      asciiBox(pb, 0, 1.75, 0, 1.15, 0.92, 1.35, 0x4268a8, 0xffdf66, 0.24, 0.5);
      asciiLine(pb, 0.65, 2.0, 0.2, 0.65, 2.65, 0.2, 3, 0xff5a42, GLYPH_IDX.HASH, 0.2, 0.6);

      const lettersPb = new PointBuilder();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        const r = 0.95 + (i % 3) * 0.38;
        lettersPb.addHex(Math.cos(a) * r, (i % 4) * 0.45, Math.sin(a) * r, i % 2 ? 0xffe866 : 0xfff8e6, 0.23, i % 2 ? GLYPH_IDX.EQ : GLYPH_IDX.STAR, 0.65);
      }
      const letters = makeAsciiPart(lettersPb, pointMat, 0, 2.2, 0);
      extraGroups.push(letters);
      asciiFocal(pb, 0, 4.45, 0, GLYPH_IDX.LANTERN, 0xfff09c, 0xffcf42, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const burst = actionAge < 1.8 ? (1.8 - actionAge) * 2.4 : 0;
          letters.rotation.y = elapsed * 0.65 + burst;
          letters.position.y = 2.2 + (actionAge < 1.5 ? Math.sin((actionAge / 1.5) * Math.PI) * 1.45 : Math.sin(elapsed * 1.5) * 0.2);
        },
      };
    }

    // 49 — Meteor-Shower Drive-In (Tap: launch shooting-star reel across screen!)
    case 49: {
      const { pb, sb } = startScene(shadowTex, 0xffa8e8, 150, 0x09051c);
      asciiGround(pb, 0x26143d, 0xff8cd8, GLYPH_IDX.COLON, GLYPH_IDX.DOT, 0.26, 320);
      // Giant outdoor movie screen
      asciiBox(pb, 0, 2.35, -1.55, 4.2, 2.35, 0.16, 0x1b1236, 0xffa8e8, 0.3, 0.45);
      // Row of vintage cars facing screen
      for (let i = -2; i <= 2; i++) {
        asciiBox(pb, i * 1.05, 0.55, 0.85, 0.68, 0.38, 0.92, i % 2 ? 0xff5a88 : 0x52c8ff, 0xffe8a6, 0.24, 0.55);
      }
      const meteorPb = new PointBuilder();
      asciiLine(meteorPb, -1.8, 0.6, 0, 1.8, -0.5, 0, 10, 0xfff8dc, GLYPH_IDX.AT, 0.22, 0.6, 1.48);
      const meteor = makeAsciiPart(meteorPb, pointMat, 0, 2.45, -1.35);
      extraGroups.push(meteor);
      asciiFocal(pb, 0, 4.25, -1.45, GLYPH_IDX.SKY, 0xffd0f0, 0xff62c8, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const t = actionAge < 1.2 ? actionAge / 1.2 : (elapsed * 0.25) % 1;
          meteor.position.set(mix(-2.4, 2.4, t), mix(3.2, 1.8, t), -1.35);
          meteor.visible = actionAge < 1.2 || t < 0.35;
        },
      };
    }

    // 50 — Accordion Bridge City (Tap: stretch/squeeze folding bellows skyline!)
    case 50:
    default: {
      const { pb, sb } = startScene(shadowTex, 0xffcf94, 110, 0x100b1d);
      asciiGround(pb, 0x261d40, 0xffb866, GLYPH_IDX.TILDE, GLYPH_IDX.COLON, 0.26, 320, ANIM_KIND.WATER);
      const bridgePb = new PointBuilder();
      for (let i = -3; i <= 3; i++) {
        const bx = i * 0.72;
        const h = 1.0 + (3 - Math.abs(i)) * 0.52;
        asciiLine(bridgePb, bx - 0.35, 0.35, 0, bx, 1.05, 0, 4, 0xffcb66, GLYPH_IDX.SLASH, 0.2, 0.45);
        asciiLine(bridgePb, bx, 1.05, 0, bx + 0.35, 0.35, 0, 4, 0xffcb66, GLYPH_IDX.BSLASH, 0.2, 0.45);
        asciiBox(bridgePb, bx, 1.05 + h * 0.5, 0, 0.56, h, 0.62, i % 2 ? 0x4a70b8 : 0xb85242, 0xffdf88, 0.26, 0.55);
      }
      const bridge = makeAsciiPart(bridgePb, pointMat, 0, 0.1, 0);
      extraGroups.push(bridge);
      asciiFocal(pb, 0, 4.35, 0, GLYPH_IDX.NAMI, 0xffe4a0, 0xff9a38, 1.05, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge, taps) => {
          const baseStretch = taps % 2 === 1 ? 1.24 : 0.78;
          const wiggle = actionAge < 1.2 ? Math.sin(actionAge * 14) * (1.2 - actionAge) * 0.2 : Math.sin(elapsed * 1.6) * 0.04;
          bridge.scale.x = baseStretch + wiggle;
        },
      };
    }
  }
}
