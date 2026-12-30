import * as THREE from 'three';
import { GLYPH_IDX } from './atlas';
import {
  asciiBox,
  asciiCylinder,
  asciiDome,
  asciiDuck,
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

// Batch 2A: Scenes 11–30 (20 completely unique 3D ASCII pop-up dioramas + per-scene interactions!)
export function buildBatch2A(
  id: number,
  shadowTex: THREE.CanvasTexture,
  pointMat: THREE.ShaderMaterial
): Batch2World {
  const extraGroups: THREE.Group[] = [];
  const extraPoints: THREE.Points[] = [];

  switch (id) {
    // 11 — Clockwork Observatory (Tap: rewind / turbo-spin interlocking brass gears!)
    case 11: {
      const { pb, sb } = startScene(shadowTex, 0xffe4a8, 130, 0x0a0b1f);
      asciiGround(pb, 0x2a2f5c, 0xffc75c, GLYPH_IDX.COLON, GLYPH_IDX.STAR, 0.26, 360);
      sb.addCylinder(0.88, 1.05, 1.8, 12, 0x0a0b1a, 0, 1.15, 0, 0.9, 0.3, true);
      asciiCylinder(pb, 0, 0.26, 0, 1.12, 0.92, 1.85, 22, 9, 0xb8863c, 0xffd578, 0.4, 1.05);
      asciiDome(pb, 0, 2.1, 0, 1.15, 7, 0x3b589c, 0xffcf60, 0.65);
      asciiLine(pb, 0.2, 2.6, 0.4, 1.55, 3.8, 0.95, 10, 0xffdf88, GLYPH_IDX.EQ, 0.2, 0.8, 1.3);

      const g1Pb = new PointBuilder();
      asciiGear(g1Pb, 0, 0, 0, 0.82, 10, 0xffbe4a, 0.5);
      const g1 = makeAsciiPart(g1Pb, pointMat, -1.5, 1.7, 0.6);
      const g2Pb = new PointBuilder();
      asciiGear(g2Pb, 0, 0, 0, 0.56, 8, 0xe8a838, 0.5);
      const g2 = makeAsciiPart(g2Pb, pointMat, -0.58, 2.38, 0.68);
      const ringPb = new PointBuilder();
      asciiRing(ringPb, 0, 0, 0, 2.15, 2.15, 42, 0xffe49c, GLYPH_IDX.STAR, 0.17, 0.7);
      const astrolabe = makeAsciiPart(ringPb, pointMat, 0, 3.05, 0);
      astrolabe.rotation.x = 0.45;
      extraGroups.push(g1, g2, astrolabe);

      asciiFocal(pb, 0, 4.45, -0.4, GLYPH_IDX.SKY, 0xffde88, 0xffb840, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge, taps) => {
          const dir = taps % 2 === 0 ? 1 : -1;
          const burst = actionAge < 1.6 ? (1.6 - actionAge) * 3.8 : 0;
          g1.rotation.z = dir * (elapsed * 0.55 + burst);
          g2.rotation.z = -dir * (elapsed * 0.8 + burst * 1.4);
          astrolabe.rotation.y = dir * (elapsed * 0.4 + burst * 0.7);
        },
      };
    }

    // 12 — Midnight Candy Bakery (Tap: pop frosted cupcake puff into confetti sprinkles!)
    case 12: {
      const { pb, sb } = startScene(shadowTex, 0xffc4e8, 95, 0x1c0818);
      asciiGround(pb, 0x5c244d, 0xff8ac8, GLYPH_IDX.PLUS, GLYPH_IDX.STAR, 0.26, 380);
      // Crooked gingerbread bakery
      sb.addBox(2.2, 1.8, 1.6, 0x241016, -0.4, 1.2, -0.3, 0.92, 0.4, true);
      asciiBox(pb, -0.4, 1.2, -0.3, 2.35, 1.9, 1.75, 0xb86a3a, 0xfff0d4, 0.26, 0.5, 1.08);
      asciiDome(pb, -0.4, 2.18, -0.3, 1.35, 6, 0xff78b8, 0xffffff, 0.65);

      const cupPb = new PointBuilder();
      asciiCylinder(cupPb, 0, 0, 0, 0.42, 0.56, 0.55, 14, 4, 0xd88855, 0xffe4b8, 0.6);
      asciiDome(cupPb, 0, 0.55, 0, 0.58, 5, 0xff94cc, 0xfff8dc, 0.65);
      cupPb.addHex(0, 1.15, 0, 0xff2e55, 0.24, GLYPH_IDX.AT, 0.7, ANIM_KIND.FLICKER, 0, 0.01, 1.2, 1.45);
      const cupcake = makeAsciiPart(cupPb, pointMat, 1.35, 0.3, 0.65);

      const confPb = new PointBuilder();
      const colors = [0xff5eb8, 0x62f2ff, 0xffe45c, 0x8dff8a];
      for (let i = 0; i < 42; i++) {
        const a = hash(i * 3.7) * TAU;
        const r = 0.25 + hash(i * 7.1) * 1.15;
        confPb.addHex(Math.cos(a) * r, hash(i * 11.3) * 1.4, Math.sin(a) * r, colors[i % 4], 0.19, i % 2 === 0 ? GLYPH_IDX.STAR : GLYPH_IDX.AT, 0.6);
      }
      const confetti = makeAsciiPart(confPb, pointMat, 1.35, 1.0, 0.65);
      extraGroups.push(cupcake, confetti);

      asciiParticles(pb, 65, 0xffd0ec, 0xffe88c, GLYPH_IDX.STAR, GLYPH_IDX.OH, 0.6, 5.2, 1, 0.45, 0.14);
      asciiFocal(pb, -0.4, 3.85, -0.3, GLYPH_IDX.FIRE, 0xffa8da, 0xff5eb8, 1.05, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const hop = actionAge < 0.8 ? Math.sin((actionAge / 0.8) * Math.PI) * 0.95 : Math.abs(Math.sin(elapsed * 2.2)) * 0.14;
          cupcake.position.y = 0.3 + hop;
          const sc = actionAge < 1.2 ? 0.5 + actionAge * 1.35 : 0.35 + 0.15 * Math.sin(elapsed * 1.5);
          confetti.scale.setScalar(sc);
          confetti.position.y = 1.0 + (actionAge < 1.2 ? Math.sin(actionAge * 2.6) * 1.1 : 0.1);
          confetti.rotation.y = elapsed * 0.9;
        },
      };
    }

    // 13 — Infinite Spiral Library (Tap: launch fluttering flock of origami books!)
    case 13: {
      const { pb, sb } = startScene(shadowTex, 0xffe0a6, 95, 0x120a06);
      asciiGround(pb, 0x3b2214, 0xd8a85c, GLYPH_IDX.EQ, GLYPH_IDX.COLON, 0.26, 360);
      // Towering spiral bookshelf ribbon
      for (let i = 0; i < 110; i++) {
        const u = i / 109;
        const a = u * TAU * 3.1;
        const r = mix(1.95, 1.15, u * 0.55);
        const y = 0.38 + u * 4.2;
        pb.addHex(Math.cos(a) * r, y, Math.sin(a) * r, i % 3 === 0 ? 0xffcb66 : i % 2 === 0 ? 0xb84a36 : 0x5c3a24, 0.21, i % 2 === 0 ? GLYPH_IDX.EQ : GLYPH_IDX.HASH, 0.4 + u * 0.5, ANIM_KIND.STATIC, 0, 0, 1, 1.12);
      }
      // Floating central warm reading lamp
      pb.addHex(0, 2.55, 0, 0xfff3c4, 0.42, GLYPH_IDX.AT, 0.7, ANIM_KIND.FLICKER, 0, 0.02, 0.9, 1.48);
      pb.addHalo({ x: 0, y: 2.55, z: 0, scale: 3.2, color: 0xffba49, opacity: 0.6, birth: 0.7, kind: 'pulse' });

      const booksPb = new PointBuilder();
      for (let b = 0; b < 14; b++) {
        const a = (b / 14) * TAU;
        const rr = 0.7 + (b % 3) * 0.32;
        booksPb.addHex(Math.cos(a) * rr, (b % 4) * 0.38, Math.sin(a) * rr, b % 2 ? 0xffe4b8 : 0xe0b468, 0.24, GLYPH_IDX.LOWER_W, 0.6);
      }
      const books = makeAsciiPart(booksPb, pointMat, 0, 1.8, 0);
      extraGroups.push(books);

      asciiFocal(pb, 0, 4.95, 0, GLYPH_IDX.KAGE, 0xffd580, 0xe09638, 0.95, 0.95);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const boost = actionAge < 2.2 ? (2.2 - actionAge) * 1.8 : 0;
          books.rotation.y = elapsed * 0.55 + boost;
          books.position.y = 1.8 + Math.sin(elapsed * 1.2) * 0.25 + (actionAge < 1.6 ? Math.sin((actionAge / 1.6) * Math.PI) * 1.4 : 0);
        },
      };
    }

    // 14 — Steam-Ghost Express (Tap: blow train whistle & send glowing steam ring!)
    case 14: {
      const { pb, sb } = startScene(shadowTex, 0xb8dcff, 120, 0x060b1c);
      asciiGround(pb, 0x162442, 0x5c82b8, GLYPH_IDX.SEMI, GLYPH_IDX.TILDE, 0.26, 360);
      // Curved brass viaduct arches
      for (let i = -14; i <= 14; i++) {
        const u = i / 14;
        const x = u * 2.9;
        const z = Math.sin(u * 1.5) * 0.6;
        pb.addHex(x, 1.25, z, 0xd8a852, 0.19, GLYPH_IDX.EQ, 0.45, ANIM_KIND.STATIC, 0, 0, 1, 1.15);
        if (i % 5 === 0) {
          asciiLine(pb, x, 0.28, z, x, 1.25, z, 4, 0x8a6a3c, GLYPH_IDX.BAR, 0.18, 0.45, 0.95);
        }
      }
      // Train carriages in '#', '=', '@'
      const trainPb = new PointBuilder();
      for (let c = 0; c < 4; c++) {
        const ox = -c * 0.72;
        asciiBox(trainPb, ox, 0.26, 0, 0.58, 0.48, 0.36, c === 0 ? 0xd8462e : 0x2f5c96, 0xffd578, 0.18, 0.5, 1.15);
      }
      trainPb.addHex(0.22, 0.68, 0, 0xffd578, 0.22, GLYPH_IDX.BAR, 0.5);
      const train = makeAsciiPart(trainPb, pointMat, 0, 1.32, 0);

      const ringPb = new PointBuilder();
      asciiVerticalRing(ringPb, 0, 0, 0, 0.52, 16, 0xe8f6ff, GLYPH_IDX.OH, 0.2, 0.5, 1.3);
      const steamRing = makeAsciiPart(ringPb, pointMat, 0.22, 2.25, 0);
      extraGroups.push(train, steamRing);

      asciiFocal(pb, 0, 3.9, -0.5, GLYPH_IDX.LANTERN, 0x9cd8ff, 0x4f92e0, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const tx = Math.sin(elapsed * 0.55) * 1.45;
          train.position.set(tx, 1.32, Math.sin((tx / 2.9) * 1.5) * 0.6);
          if (actionAge < 1.8) {
            steamRing.visible = true;
            steamRing.position.set(tx + 0.22, 2.1 + actionAge * 1.8, train.position.z);
            steamRing.scale.setScalar(0.5 + actionAge * 1.8);
          } else {
            steamRing.visible = false;
          }
        },
      };
    }

    // 15 — Shattered Mirror Ballroom (Tap: flip mirrored shards & chandelier 180°!)
    case 15: {
      const { pb, sb } = startScene(shadowTex, 0xd8f0ff, 120, 0x090f24);
      asciiGround(pb, 0x3b4d78, 0xcce8ff, GLYPH_IDX.SLASH, GLYPH_IDX.BSLASH, 0.26, 360);
      const chanPb = new PointBuilder();
      for (let tier = 0; tier < 3; tier++) {
        const r = 1.05 - tier * 0.3;
        asciiRing(chanPb, 0, -0.5 + tier * 0.42, 0, r, r, 18 - tier * 4, 0xffe8a6, GLYPH_IDX.AT, 0.19, 0.6);
      }
      asciiLine(chanPb, 0, -0.5, 0, 0, 1.2, 0, 5, 0xe8f4ff, GLYPH_IDX.BAR, 0.18, 0.6, 1.3);
      const chandelier = makeAsciiPart(chanPb, pointMat, 0, 2.85, 0);

      const shardsPb = new PointBuilder();
      for (let s = 0; s < 10; s++) {
        const a = (s / 10) * TAU;
        const rr = 2.05;
        shardsPb.addHex(Math.cos(a) * rr, Math.sin(a * 2) * 0.7, Math.sin(a) * rr, s % 2 ? 0xc4e8ff : 0xffffff, 0.34, s % 2 ? GLYPH_IDX.SLASH : GLYPH_IDX.BSLASH, 0.7);
      }
      const shards = makeAsciiPart(shardsPb, pointMat, 0, 2.45, 0);
      extraGroups.push(chandelier, shards);

      asciiFocal(pb, 0, 4.7, 0, GLYPH_IDX.SNOW, 0xdcf4ff, 0x8ad0ff, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge, taps) => {
          const targetFlip = (taps % 2) * Math.PI;
          chandelier.rotation.x += (targetFlip - chandelier.rotation.x) * 0.08;
          chandelier.rotation.y = elapsed * 0.3;
          shards.rotation.y = -elapsed * 0.45 + (actionAge < 1.2 ? (1.2 - actionAge) * 1.4 : 0);
        },
      };
    }

    // 16 — Giant's Teacup Island (Tap: stir whirlpool + rising jasmine steam!)
    case 16: {
      const { pb, sb } = startScene(shadowTex, 0xffe4b8, 90, 0x0b1024);
      asciiGround(pb, 0x1e2c54, 0xd8e4ff, GLYPH_IDX.DOT, GLYPH_IDX.PLUS, 0.26, 260);
      // Giant saucer & porcelain teacup
      asciiRing(pb, 0, 0.35, 0, 2.25, 2.25, 36, 0xe8f0ff, GLYPH_IDX.EQ, 0.2, 0.4);
      sb.addCylinder(1.22, 0.92, 1.4, 16, 0x0e1424, 0, 1.08, 0, 0.92, 0.4, true);
      asciiCylinder(pb, 0, 0.4, 0, 1.05, 1.38, 1.45, 24, 7, 0xe8f4ff, 0x70b8ff, 0.5, 1.12);
      // Tiny handle
      asciiVerticalRing(pb, 1.52, 1.12, 0, 0.42, 12, 0xe8f4ff, GLYPH_IDX.RPAREN, 0.18, 0.6);
      // Sugar cube floating beside cup
      asciiBox(pb, -1.95, 0.72, 0.65, 0.65, 0.65, 0.65, 0xffffff, 0xffe8c4, 0.22, 0.65, 1.25);

      // Swirling tea whirlpool inside cup
      const teaPb = new PointBuilder();
      for (let i = 0; i < 64; i++) {
        const u = i / 63;
        const a = u * TAU * 3.0;
        const r = u * 1.18;
        teaPb.addHex(Math.cos(a) * r, 0, Math.sin(a) * r, u < 0.35 ? 0xffe49c : 0xc27828, 0.19, u < 0.4 ? GLYPH_IDX.WAVE : GLYPH_IDX.TILDE, 0.6);
      }
      const whirl = makeAsciiPart(teaPb, pointMat, 0, 1.88, 0);
      extraGroups.push(whirl);
      asciiParticles(pb, 48, 0xfff8e6, 0xffe4b8, GLYPH_IDX.TILDE, GLYPH_IDX.OH, 1.9, 5.2, 1, 0.75, 0.17);
      asciiFocal(pb, 0, 3.85, 0, GLYPH_IDX.OASIS, 0xffdf9c, 0xffb84a, 1.05, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const boost = actionAge < 2.0 ? (2.0 - actionAge) * 5.0 : 0;
          whirl.rotation.y = elapsed * 1.2 + boost;
        },
      };
    }

    // 17 — Volcanic Glass Forge (Tap: strike anvil → golden spark fountain!)
    case 17: {
      const { pb, sb } = startScene(shadowTex, 0xff9466, 95, 0x1a0605);
      asciiGround(pb, 0x3b120c, 0xff5a22, GLYPH_IDX.SEMI, GLYPH_IDX.TILDE, 0.26, 380);
      // Twin obsidian vents
      for (const sx of [-1.85, 1.85]) {
        sb.addCylinder(0.45, 0.85, 2.2, 10, 0x120505, sx, 1.35, -0.45, 0.94, 0.4, true);
        asciiCylinder(pb, sx, 0.3, -0.45, 0.95, 0.52, 2.2, 14, 7, 0x421a1a, 0xff5a22, 0.5, 1.05);
        pb.addHalo({ x: sx, y: 2.55, z: -0.45, scale: 2.4, color: 0xff4a1c, opacity: 0.65, birth: 0.6, kind: 'pulse' });
      }
      // Glowing anvil in center
      asciiBox(pb, 0, 0.85, 0.25, 1.25, 0.65, 0.62, 0x5c4a54, 0xffaa3b, 0.2, 0.6, 1.15);

      const sparksPb = new PointBuilder();
      for (let i = 0; i < 65; i++) {
        const a = hash(i * 3.1) * TAU;
        const r = 0.2 + hash(i * 7.7) * 1.5;
        sparksPb.addHex(Math.cos(a) * r, hash(i * 11.3) * 2.2, Math.sin(a) * r * 0.7, i % 3 === 0 ? 0xfff5c4 : 0xff7029, 0.2, i % 2 ? GLYPH_IDX.AT : GLYPH_IDX.STAR, 0.6);
      }
      const sparks = makeAsciiPart(sparksPb, pointMat, 0, 1.2, 0.25);
      extraGroups.push(sparks);
      asciiFocal(pb, 0, 4.15, -0.25, GLYPH_IDX.FLAME, 0xffc866, 0xff441c, 1.15, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          if (actionAge < 1.3) {
            const p = actionAge / 1.3;
            sparks.position.y = 1.2 + Math.sin(p * Math.PI) * 2.1;
            sparks.scale.setScalar(0.5 + p * 1.6);
          } else {
            sparks.position.y = 1.2 + Math.sin(elapsed * 2.5) * 0.12;
            sparks.scale.setScalar(0.45);
          }
          sparks.rotation.y = elapsed * 0.8;
        },
      };
    }

    // 18 — Origami Crane Sanctuary (Tap: launch new paper crane spiral!)
    case 18: {
      const { pb, sb } = startScene(shadowTex, 0xffd0e6, 110, 0x0d0b1f);
      asciiGround(pb, 0x264d3b, 0xf2a8cc, GLYPH_IDX.PLUS, GLYPH_IDX.STAR, 0.26, 380);
      // Archway gate in '#', '|'
      asciiLine(pb, -1.0, 0.28, 0, -1.0, 2.5, 0, 8, 0xd8462c, GLYPH_IDX.BAR, 0.2, 0.4, 1.18);
      asciiLine(pb, 1.0, 0.28, 0, 1.0, 2.5, 0, 8, 0xd8462c, GLYPH_IDX.BAR, 0.2, 0.4, 1.18);
      asciiLine(pb, -1.35, 2.55, 0, 1.35, 2.55, 0, 10, 0xffcf60, GLYPH_IDX.HASH, 0.2, 0.5, 1.28);

      const flockPb = new PointBuilder();
      for (let i = 0; i < 20; i++) {
        const u = i / 19;
        const a = u * TAU * 2.4;
        const r = 1.1 + Math.sin(u * Math.PI) * 0.9;
        flockPb.addHex(Math.cos(a) * r, u * 3.2, Math.sin(a) * r, i % 3 === 0 ? 0xffdf80 : i % 2 ? 0xffb8d4 : 0xffffff, 0.24, GLYPH_IDX.CARET, 0.6);
      }
      const flock = makeAsciiPart(flockPb, pointMat, 0, 0.9, 0);
      extraGroups.push(flock);
      asciiFocal(pb, 0, 4.45, 0, GLYPH_IDX.SKY, 0xffe4f0, 0xff9ec4, 1.05, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const boost = actionAge < 2.0 ? (2.0 - actionAge) * 2.2 : 0;
          flock.rotation.y = elapsed * 0.5 + boost;
          flock.position.y = 0.9 + Math.sin(elapsed * 1.1) * 0.25 + (actionAge < 1.6 ? actionAge * 0.85 : 0);
        },
      };
    }

    // 19 — Subway Mushroom Station (Tap: bounce glowing caps & neon spores!)
    case 19: {
      const { pb, sb } = startScene(shadowTex, 0x70ffdf, 70, 0x051417);
      asciiGround(pb, 0x16383e, 0x5effd0, GLYPH_IDX.EQ, GLYPH_IDX.COLON, 0.26, 360);
      const mushGroups: THREE.Group[] = [];
      const specs: Array<[number, number, number, number]> = [
        [-1.35, 0.2, 0.82, 0x42ffe0],
        [0, -0.35, 1.15, 0xff5eb8],
        [1.4, 0.25, 0.78, 0xffdf66],
      ];
      specs.forEach(([mx, mz, sc, col], idx) => {
        const mPb = new PointBuilder();
        asciiCylinder(mPb, 0, 0, 0, 0.2 * sc, 0.16 * sc, 1.65 * sc, 8, 5, 0xd8d0c4, 0xfff5e6, 0.45);
        asciiDome(mPb, 0, 1.6 * sc, 0, 0.92 * sc, 5, col, 0xffffff, 0.6);
        const g = makeAsciiPart(mPb, pointMat, mx, 0.28, mz);
        mushGroups.push(g);
        extraGroups.push(g);
        pb.addHalo({ x: mx, y: 1.75 * sc, z: mz, scale: 2.3 * sc, color: col, opacity: 0.45, birth: 0.6 + idx * 0.1, kind: 'pulse' });
      });
      asciiParticles(pb, 75, 0x5effd0, 0xff8ad8, GLYPH_IDX.DOT, GLYPH_IDX.STAR, 0.5, 4.8, 1, 0.5, 0.15);
      asciiFocal(pb, 0, 4.35, -0.35, GLYPH_IDX.OASIS, 0x8effe2, 0x42ffd0, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          mushGroups.forEach((g, i) => {
            const b = actionAge < 1.1 ? Math.sin((actionAge / 1.1) * Math.PI + i * 0.5) * 0.35 : Math.sin(elapsed * 2 + i) * 0.04;
            g.scale.y = Math.max(0.75, 1 + b);
          });
        },
      };
    }

    // 20 — Inverted Thunderstorm (Tap: fire upward golden lightning bolt!)
    case 20: {
      const { pb, sb } = startScene(shadowTex, 0xffe49c, 130, 0x060718);
      // Heavy cloud floor resting ON the book!
      for (let i = 0; i < 180; i++) {
        const a = hash(i * 3.3) * TAU;
        const r = Math.sqrt(hash(i * 7.9)) * 2.85;
        pb.addHex(Math.cos(a) * r, 0.42 + hash(i * 11) * 0.42, Math.sin(a) * r * 0.68, i % 3 ? 0x3b4875 : 0x7082b5, 0.25, i % 2 ? GLYPH_IDX.PERCENT : GLYPH_IDX.HASH, 0.35, ANIM_KIND.SWAY, a, 0.08, 0.6, 0.95);
      }
      const boltPb = new PointBuilder();
      const pts: Array<[number, number, number]> = [[0, 0.5, 0], [0.4, 1.6, 0.1], [-0.35, 2.7, -0.1], [0.28, 3.8, 0], [-0.15, 5.1, 0]];
      for (let i = 0; i < pts.length - 1; i++) {
        asciiLine(boltPb, pts[i][0], pts[i][1], pts[i][2], pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], 6, 0xfff3b8, GLYPH_IDX.AT, 0.24, 0.5, 1.48);
      }
      const bolt = makeAsciiPart(boltPb, pointMat, 0, 0, 0);
      extraGroups.push(bolt);
      pb.addHalo({ x: 0, y: 2.8, z: 0, scale: 3.6, color: 0xffd566, opacity: 0.42, birth: 0.6, kind: 'pulse' });
      asciiFocal(pb, 0, 4.95, -0.4, GLYPH_IDX.SKY, 0xffe488, 0xffaa22, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const flash = actionAge < 0.7 || Math.sin(elapsed * 4.5) > 0.96;
          bolt.visible = flash;
          bolt.rotation.y = Math.floor(elapsed * 6) * 0.6;
        },
      };
    }

    // 21 — Rubber Duck Armada (Tap: squeak Admiral Duck so whole fleet bobs & salutes!)
    case 21: {
      const { pb, sb } = startScene(shadowTex, 0x9ceeff, 90, 0x051f38);
      asciiGround(pb, 0x1668a8, 0xe8f6ff, GLYPH_IDX.TILDE, GLYPH_IDX.WAVE, 0.26, 420, ANIM_KIND.WATER);
      const admPb = new PointBuilder();
      asciiDuck(admPb, 0, 0, 0, 1.65, true, 0.5);
      const admiral = makeAsciiPart(admPb, pointMat, 0, 0.28, 0.1);
      extraGroups.push(admiral);

      const fleet: THREE.Group[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        const dPb = new PointBuilder();
        asciiDuck(dPb, 0, 0, 0, 0.78, false, 0.7);
        const g = makeAsciiPart(dPb, pointMat, Math.cos(a) * 1.95, 0.28, Math.sin(a) * 1.35);
        g.rotation.y = -a;
        fleet.push(g);
        extraGroups.push(g);
      }
      asciiFocal(pb, 0, 3.35, -0.3, GLYPH_IDX.NAMI, 0xffe44d, 0xffaa22, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const squeak = actionAge < 1.1 ? Math.sin((actionAge / 1.1) * Math.PI * 3) * 0.22 : 0;
          admiral.position.y = 0.28 + Math.sin(elapsed * 2.1) * 0.08 + Math.abs(squeak) * 1.1;
          admiral.scale.set(1 + squeak * 0.4, 1 - squeak * 0.3, 1 + squeak * 0.4);
          fleet.forEach((g, i) => {
            g.position.y = 0.28 + Math.sin(elapsed * 2.4 + i) * 0.07 + (actionAge < 1.1 ? Math.abs(squeak) * 0.9 : 0);
            g.rotation.z = actionAge < 1.1 ? squeak * 0.4 : 0;
          });
        },
      };
    }

    // 22 — Glasshouse of Singing Cacti (Tap: pluck pentatonic marimba wave!)
    case 22: {
      const { pb, sb } = startScene(shadowTex, 0xa8ffca, 95, 0x061a12);
      asciiGround(pb, 0x1b4d34, 0x76f2a6, GLYPH_IDX.DOT, GLYPH_IDX.PLUS, 0.26, 360);
      asciiDome(pb, 0, 0.3, 0, 2.55, 6, 0x4ca68a, 0xc4ffde, 0.45);
      const cacti: THREE.Group[] = [];
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.86;
        const h = 0.95 + (i % 3) * 0.42;
        const cPb = new PointBuilder();
        asciiCylinder(cPb, 0, 0, 0, 0.16, 0.16, h, 8, 5, 0x3ec272, 0xffe488, 0.6);
        asciiLine(cPb, 0.16, h * 0.55, 0, 0.38, h * 0.85, 0, 3, 0x3ec272, GLYPH_IDX.PLUS, 0.18, 0.65);
        const g = makeAsciiPart(cPb, pointMat, x, 0.28, (i % 2) * 0.32 - 0.16);
        cacti.push(g);
        extraGroups.push(g);
      }
      asciiFocal(pb, 0, 3.85, 0, GLYPH_IDX.OASIS, 0x9effc0, 0x3ed886, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          cacti.forEach((g, i) => {
            const localT = actionAge - i * 0.1;
            const vib = localT > 0 && localT < 1.1 ? Math.sin(localT * 24) * (1.1 - localT) * 0.14 : Math.sin(elapsed * 2 + i) * 0.02;
            g.rotation.z = vib;
            g.scale.y = 1 + Math.abs(vib) * 0.8;
          });
        },
      };
    }

    // 23 — Upside-Down Moon Well (Tap: lower bucket & haul up glowing crescent moon!)
    case 23: {
      const { pb, sb } = startScene(shadowTex, 0xdce8ff, 150, 0x050514);
      asciiGround(pb, 0x26294a, 0x9cb4e8, GLYPH_IDX.COLON, GLYPH_IDX.STAR, 0.26, 340);
      sb.addCylinder(0.9, 0.95, 0.9, 14, 0x090a18, 0, 0.68, 0, 0.92, 0.35, true);
      asciiCylinder(pb, 0, 0.26, 0, 1.05, 1.05, 0.92, 20, 4, 0x5c668a, 0xd8e4ff, 0.45);
      asciiLine(pb, -1.0, 1.1, 0, -1.0, 2.7, 0, 7, 0x805a3c, GLYPH_IDX.BAR, 0.18, 0.5);
      asciiLine(pb, 1.0, 1.1, 0, 1.0, 2.7, 0, 7, 0x805a3c, GLYPH_IDX.BAR, 0.18, 0.5);
      asciiLine(pb, -1.2, 2.75, 0, 1.2, 2.75, 0, 9, 0x9c6e44, GLYPH_IDX.EQ, 0.18, 0.55);

      const moonPb = new PointBuilder();
      moonPb.addHex(0, 0, 0, 0xfff8d6, 0.58, GLYPH_IDX.LPAREN, 0.6, ANIM_KIND.FLICKER, 0, 0.02, 0.6, 1.48);
      asciiBox(moonPb, 0, -0.35, 0, 0.38, 0.3, 0.38, 0x6b4d38, 0xffd578, 0.18, 0.6);
      const bucket = makeAsciiPart(moonPb, pointMat, 0, 1.95, 0);
      extraGroups.push(bucket);
      asciiFocal(pb, 0, 3.85, -0.3, GLYPH_IDX.KAGE, 0xdce8ff, 0x8caeff, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge, taps) => {
          const targetY = taps % 2 === 1 ? 2.45 : 1.05;
          bucket.position.y += (targetY - bucket.position.y) * 0.08 + Math.sin(elapsed * 2) * 0.004;
          if (actionAge < 0.8) bucket.rotation.y += 0.12;
        },
      };
    }

    // 24 — Cloud-Whale Lighthouse (Tap: spin beacon beam over drifting sky whales!)
    case 24: {
      const { pb, sb } = startScene(shadowTex, 0xd8ecff, 110, 0x081838);
      asciiGround(pb, 0xd8e8ff, 0xffffff, GLYPH_IDX.PERCENT, GLYPH_IDX.STAR, 0.3, 300, ANIM_KIND.SWAY);
      sb.addCylinder(0.45, 0.72, 2.7, 12, 0x0c1428, 0, 1.65, 0, 0.92, 0.4, true);
      for (let iy = 0; iy < 12; iy++) {
        const y = 0.35 + iy * 0.24;
        const r = mix(0.8, 0.48, iy / 11);
        asciiRing(pb, 0, y, 0, r, r, 14, iy % 2 === 0 ? 0xff5a42 : 0xffffff, GLYPH_IDX.HASH, 0.19, 0.5);
      }
      const beamPb = new PointBuilder();
      asciiLine(beamPb, 0, 0, 0, 2.8, 0.2, 0, 10, 0xffe488, GLYPH_IDX.AT, 0.22, 0.6, 1.4);
      asciiLine(beamPb, 0, 0, 0, -2.8, 0.2, 0, 10, 0xffe488, GLYPH_IDX.AT, 0.22, 0.6, 1.4);
      const beam = makeAsciiPart(beamPb, pointMat, 0, 3.35, 0);

      const whalePb = new PointBuilder();
      for (let s = 0; s < 14; s++) {
        const u = s / 13;
        whalePb.addHex(Math.cos(u * 0.6) * 2.25, Math.sin(u * Math.PI) * 0.32, Math.sin(u * 0.6) * 2.25, 0x8ef2ff, 0.24, GLYPH_IDX.PERCENT, 0.7);
      }
      const whale = makeAsciiPart(whalePb, pointMat, 0, 3.8, 0);
      extraGroups.push(beam, whale);
      asciiFocal(pb, 0, 4.75, 0, GLYPH_IDX.LANTERN, 0xffea9c, 0xffba49, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const boost = actionAge < 2.0 ? (2.0 - actionAge) * 3.2 : 0;
          beam.rotation.y = elapsed * 0.9 + boost;
          whale.rotation.y = -elapsed * 0.35;
        },
      };
    }

    // 25 — Miniature Bonsai Planet (Tap: shake pink blossom breeze!)
    case 25: {
      const { pb, sb } = startScene(shadowTex, 0xffd0e6, 110, 0x160b21);
      asciiGround(pb, 0x3b2848, 0xff9ec4, GLYPH_IDX.DOT, GLYPH_IDX.STAR, 0.26, 260);
      // Spinning pebble moon base
      sb.addSphere(0.92, 14, 10, 0x120b1f, 0, 1.25, 0, 0.94, 0.4, false);
      asciiDome(pb, 0, 1.25, 0, 1.0, 5, 0x6b6078, 0xd8c8e8, 0.5);
      // Curved bonsai trunk & pink blossom canopy
      for (let i = 0; i < 12; i++) {
        const u = i / 11;
        pb.addHex(Math.sin(u * 2.4) * 0.45, 2.0 + u * 1.45, 0, 0x8a523c, 0.22, GLYPH_IDX.HASH, 0.6);
      }
      const canopyPb = new PointBuilder();
      for (let i = 0; i < 95; i++) {
        const a = hash(i * 3.1) * TAU;
        const r = Math.sqrt(hash(i * 7.7)) * 1.35;
        canopyPb.addHex(Math.cos(a) * r, hash(i * 11) * 0.72, Math.sin(a) * r * 0.85, i % 3 === 0 ? 0xffffff : 0xff94c2, 0.21, i % 2 ? GLYPH_IDX.STAR : GLYPH_IDX.AT, 0.7);
      }
      const canopy = makeAsciiPart(canopyPb, pointMat, 0.15, 3.35, 0);
      extraGroups.push(canopy);
      asciiParticles(pb, 75, 0xffb8d4, 0xffffff, GLYPH_IDX.STAR, GLYPH_IDX.DOT, 0.4, 5.2, -1, 0.55, 0.15);
      asciiFocal(pb, 0, 4.75, 0, GLYPH_IDX.SNOW, 0xffd0e6, 0xff7eb8, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const shake = actionAge < 1.2 ? Math.sin(actionAge * 18) * (1.2 - actionAge) * 0.16 : 0;
          canopy.rotation.z = Math.sin(elapsed * 1.2) * 0.04 + shake;
          canopy.rotation.y = elapsed * 0.25;
        },
      };
    }

    // 26 — Haunted Arcade Cabinet (Tap: insert coin → burst ghosts into score sparks!)
    case 26: {
      const { pb, sb } = startScene(shadowTex, 0xff70e8, 90, 0x100421);
      asciiGround(pb, 0x260c42, 0x00f0ff, GLYPH_IDX.PLUS, GLYPH_IDX.COLON, 0.26, 360);
      sb.addBox(1.85, 2.85, 1.35, 0x0b0317, 0, 1.72, -0.25, 0.94, 0.4, true);
      asciiBox(pb, 0, 1.72, -0.25, 2.0, 2.95, 1.48, 0x7024a8, 0xff4ad8, 0.26, 0.5, 1.15);
      // Glowing arcade screen
      asciiBox(pb, 0, 2.15, 0.48, 1.42, 1.08, 0.08, 0x00f0ff, 0xfff59c, 0.22, 0.65, 1.32);

      const ghostsPb = new PointBuilder();
      const gCols = [0xff4a6e, 0x4af0ff, 0xff944a, 0xff8ae8];
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU;
        ghostsPb.addHex(Math.cos(a) * 1.45, Math.sin(a * 2) * 0.35, Math.sin(a) * 1.15, gCols[i], 0.42, GLYPH_IDX.AT, 0.7);
      }
      const ghosts = makeAsciiPart(ghostsPb, pointMat, 0, 2.1, 0.55);
      extraGroups.push(ghosts);
      asciiFocal(pb, 0, 4.15, -0.2, GLYPH_IDX.KAGE, 0xff70e8, 0x00f0ff, 1.05, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const pop = actionAge < 1.0 ? 1 + Math.sin((actionAge / 1.0) * Math.PI) * 0.75 : 1;
          ghosts.scale.setScalar(pop);
          ghosts.rotation.y = elapsed * (actionAge < 1.0 ? 4.5 : 0.85);
        },
      };
    }

    // 27 — Honeycomb Sky Hive (Tap: ring queen cell → golden figure-eight bee dance!)
    case 27: {
      const { pb, sb } = startScene(shadowTex, 0xffe488, 95, 0x1a0d04);
      asciiGround(pb, 0x5c360c, 0xffc742, GLYPH_IDX.HASH, GLYPH_IDX.DOT, 0.26, 300);
      // Stacked hex rings
      for (let layer = 0; layer < 5; layer++) {
        const y = 0.75 + layer * 0.58;
        const r = layer === 2 ? 1.55 : layer === 1 || layer === 3 ? 1.25 : 0.85;
        asciiRing(pb, 0, y, 0, r, r * 0.85, 6 * (layer === 2 ? 3 : 2), layer === 2 ? 0xffdf66 : 0xd8881e, GLYPH_IDX.HASH, 0.23, 0.4 + layer * 0.1);
      }
      const beesPb = new PointBuilder();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        beesPb.addHex(Math.cos(a) * 1.9, Math.sin(a * 2) * 0.65, Math.sin(a) * 1.4, 0xffea66, 0.21, GLYPH_IDX.STAR, 0.65);
      }
      const bees = makeAsciiPart(beesPb, pointMat, 0, 2.2, 0);
      extraGroups.push(bees);
      asciiFocal(pb, 0, 4.35, 0, GLYPH_IDX.FIRE, 0xffdf66, 0xff9d1a, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const boost = actionAge < 2.0 ? (2.0 - actionAge) * 3.0 : 0;
          bees.rotation.y = elapsed * 1.1 + boost;
          bees.position.y = 2.2 + Math.sin(elapsed * 2.5) * 0.28;
        },
      };
    }

    // 28 — Subterranean Crystal Organ (Tap: ascending cyan-violet chord rings!)
    case 28: {
      const { pb, sb } = startScene(shadowTex, 0xc8a6ff, 110, 0x0d061f);
      asciiGround(pb, 0x26124d, 0x9c66ff, GLYPH_IDX.COLON, GLYPH_IDX.PLUS, 0.26, 360);
      for (let i = -4; i <= 4; i++) {
        const h = 3.6 - Math.abs(i) * 0.48;
        asciiLine(pb, i * 0.42, 0.3, -0.35, i * 0.42, 0.3 + h, -0.35, Math.round(h * 4), i % 2 === 0 ? 0xc280ff : 0x70f0ff, GLYPH_IDX.BAR, 0.24, 0.45 + Math.abs(i) * 0.08, 1.28);
      }
      const wavePb = new PointBuilder();
      asciiRing(wavePb, 0, 0, 0, 1.35, 1.35, 28, 0x9ef8ff, GLYPH_IDX.AT, 0.2, 0.6);
      const chordRing = makeAsciiPart(wavePb, pointMat, 0, 1.2, 0);
      extraGroups.push(chordRing);
      asciiFocal(pb, 0, 4.55, -0.35, GLYPH_IDX.SKY, 0xe8d0ff, 0x9a5eff, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const p = actionAge < 1.6 ? actionAge / 1.6 : (elapsed * 0.45) % 1;
          chordRing.position.y = 0.6 + p * 3.8;
          chordRing.scale.setScalar(0.55 + p * 1.45);
        },
      };
    }

    // 29 — Paper Boat Regatta (Tap: puff crosswind gust!)
    case 29: {
      const { pb, sb } = startScene(shadowTex, 0x9cecff, 90, 0x04182a);
      asciiGround(pb, 0x0f4d78, 0x8ef2ff, GLYPH_IDX.TILDE, GLYPH_IDX.WAVE, 0.26, 420, ANIM_KIND.WATER);
      const boats: THREE.Group[] = [];
      for (let i = 0; i < 4; i++) {
        const bPb = new PointBuilder();
        asciiLine(bPb, -0.45, 0, 0, 0.45, 0, 0, 5, 0xf5f5e8, GLYPH_IDX.EQ, 0.22, 0.5);
        bPb.addHex(0, 0.28, 0, i === 0 ? 0xffdf66 : 0xffffff, 0.28, GLYPH_IDX.CARET, 0.55);
        const g = makeAsciiPart(bPb, pointMat, -1.6 + i * 0.9, 0.34, (i - 1.5) * 0.68);
        boats.push(g);
        extraGroups.push(g);
      }
      asciiFocal(pb, 0, 3.65, -0.4, GLYPH_IDX.NAMI, 0x9ef2ff, 0x3eb8ff, 1.0, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const gust = actionAge < 1.5 ? Math.sin((actionAge / 1.5) * Math.PI) * 1.65 : 0;
          boats.forEach((g, i) => {
            g.position.x = -1.6 + i * 0.9 + Math.sin(elapsed * 0.9 + i) * 0.35 + (i === 0 ? gust : gust * 0.45);
            g.position.y = 0.34 + Math.sin(elapsed * 3 + i) * 0.05;
          });
        },
      };
    }

    // 30 — Sleepy Giant's Pocket Watch (Tap: nudge swinging pendulum!)
    case 30:
    default: {
      const { pb, sb } = startScene(shadowTex, 0xffe4a0, 120, 0x160f08);
      asciiGround(pb, 0x472d14, 0xffd578, GLYPH_IDX.COLON, GLYPH_IDX.STAR, 0.26, 300);
      // Giant open watch bezel lying angled
      asciiVerticalRing(pb, 0, 2.35, -0.2, 1.75, 36, 0xffcb5c, GLYPH_IDX.AT, 0.21, 0.45);
      asciiVerticalRing(pb, 0, 2.35, -0.15, 1.48, 12, 0xfff5d4, GLYPH_IDX.HASH, 0.19, 0.5);

      const pendPb = new PointBuilder();
      asciiLine(pendPb, 0, 0, 0, 0, -1.65, 0, 7, 0xffdf88, GLYPH_IDX.BAR, 0.18, 0.6);
      pendPb.addHex(0, -1.7, 0, 0xffc742, 0.38, GLYPH_IDX.AT, 0.65);
      const pend = makeAsciiPart(pendPb, pointMat, 0, 3.2, 0.2);
      extraGroups.push(pend);
      asciiFocal(pb, 0, 4.45, -0.2, GLYPH_IDX.LANTERN, 0xffe6a0, 0xffb840, 0.95, 0.9);
      return {
        pb,
        sb,
        extraGroups,
        extraPoints,
        onTick: (elapsed, actionAge) => {
          const swingAmp = actionAge < 2.5 ? 0.85 : 0.35;
          pend.rotation.z = Math.sin(elapsed * 2.8) * swingAmp;
        },
      };
    }
  }
}
