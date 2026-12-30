import { H, TAU, W, WATER_CLAMP_Y } from '../config';
import { binding, pages } from '../book';
import type { DrawCtx } from '../types';

// Preserved exact Claude roof() geometry & gold trim
export function roof(ctx: DrawCtx, y: number, half: number, rise: number, top: number): void {
  const { g, line } = ctx;
  g.beginPath();
  g.moveTo(360 - half - 22, y - 24);
  g.quadraticCurveTo(360 - half * 0.7, y + 6, 360 - half * 0.45, y);
  g.lineTo(360 + half * 0.45, y);
  g.quadraticCurveTo(360 + half * 0.7, y + 6, 360 + half + 22, y - 24);
  g.quadraticCurveTo(360 + half * 0.45, y - rise * 0.35, 360 + top, y - rise);
  g.lineTo(360 - top, y - rise);
  g.quadraticCurveTo(360 - half * 0.45, y - rise * 0.35, 360 - half - 22, y - 24);
  g.fillStyle = '#33478f';
  g.fill();
  g.strokeStyle = '#ffc766';
  g.lineWidth = 5;
  g.stroke();
  for (let i = -5; i <= 5; i++) {
    line(360 + (i * top) / 5.5, y - rise + 4, 360 + (i * half) / 6, y - 4, '#6b7fc4', 3);
  }
}

// Preserved exact Claude temple() architecture + soft drop shadow + gentle parallax
export function temple(ctx: DrawCtx, t: number, fullOpen = false): void {
  const { g, shape, line, glow, shadow, ease, rnd } = ctx;
  const up = fullOpen ? 1 : ease(8.5, 14.5, t);
  if (up <= 0) return;
  const parallax = Math.sin(t * 0.25) * 4;

  g.save();
  g.beginPath();
  g.rect(-100, -100, 920, 870);
  g.clip();
  g.translate(parallax, (1 - up) * 580);

  // Soft drop shadow beneath stone plinth
  shadow(360, 766, 155, 24, 0.6 * up);

  // Stone plinth
  shape(
    [
      [235, 765],
      [255, 690],
      [465, 690],
      [485, 765],
    ],
    '#4a4766'
  );
  for (let i = 0; i < 34; i++) {
    g.fillStyle = '#77728c';
    g.fillRect(250 + rnd(i) * 210, 698 + rnd(i + 40) * 55, 20, 7);
  }

  // Lower pagoda tier
  g.fillStyle = '#5a3d4a';
  g.fillRect(272, 540, 176, 152);
  for (const x of [276, 314, 398, 436]) {
    g.fillStyle = '#a98255';
    g.fillRect(x, 545, 8, 147);
  }
  g.fillStyle = '#e0a552';
  g.fillRect(332, 590, 56, 102);
  line(360, 590, 360, 692, '#4a2d22', 5);

  // Upper pagoda tier
  g.fillStyle = '#5a3d4a';
  g.fillRect(262, 345, 196, 165);

  // Warm sanctuary glow (cached sprite, NO gradient in loop)
  glow(360, 430, 158, 'amber', 0.56 * up);
  glow(360, 430, 86, 'core', 0.25 * up);

  // Arched gold window
  g.beginPath();
  g.moveTo(294, 490);
  g.lineTo(294, 426);
  g.arc(360, 426, 66, Math.PI, 0);
  g.lineTo(426, 490);
  g.closePath();
  g.fillStyle = '#ffc766';
  g.fill();
  g.strokeStyle = '#8c5a2c';
  g.lineWidth = 8;
  g.stroke();

  // Middle roof & balcony rail
  roof(ctx, 545, 160, 52, 92);
  line(250, 492, 470, 492, '#ffc766', 6);
  for (let x = 254; x <= 470; x += 18) {
    line(x, 492, x, 510, '#b98a48', 4);
  }

  // Top roof & gold spire finial
  roof(ctx, 350, 130, 112, 8);
  line(360, 238, 360, 190, '#ffc766', 6);
  for (const y of [200, 214, 228]) {
    line(348, y, 372, y, '#ffc766', 4);
  }

  // Torii gate
  for (const x of [300, 420]) {
    line(x, 768, x + (x < 360 ? 5 : -5), 654, '#c4553a', 13);
  }
  line(290, 688, 430, 688, '#c4553a', 9);
  g.beginPath();
  g.moveTo(268, 648);
  g.quadraticCurveTo(360, 672, 452, 648);
  g.strokeStyle = '#d9663f';
  g.lineWidth = 14;
  g.stroke();
  line(268, 640, 290, 646, '#ffc766', 5);
  line(430, 646, 452, 640, '#ffc766', 5);

  // Moss and vines
  const grow = fullOpen ? 1 : ease(12.5, 16, t);
  for (let v = 0; v < 6; v++) {
    const x0 = [268, 284, 436, 452, 266, 455][v];
    const base = v < 4 ? 700 : 505;
    const len = v < 4 ? 170 : 120;
    for (let i = 0; i < 34 * grow; i++) {
      const s = i / 34;
      g.fillStyle = rnd(v * 50 + i) > 0.5 ? '#5f9a68' : '#356b52';
      g.beginPath();
      g.arc(
        x0 + Math.sin(s * 9 + v) * 11 + (rnd(i + v) - 0.5) * 12,
        base - s * len,
        3 + rnd(i * 3 + v) * 5,
        0,
        TAU
      );
      g.fill();
    }
  }
  g.restore();
}

// Preserved exact Claude curl() bezier shape & foam claws
export function curl(ctx: DrawCtx, x: number, y: number, s: number, dir: number, t: number): void {
  const { g, rnd } = ctx;
  g.save();
  g.translate(x, y);
  g.scale(dir * s, s);
  const b = Math.sin(t * 1.6 + x) * 9;

  g.beginPath();
  g.moveTo(-150, 110);
  g.bezierCurveTo(-130, -40, -70, -190 - b, 45, -185 - b);
  g.bezierCurveTo(130, -180, 150 + b, -105, 108, -72);
  g.bezierCurveTo(108, -122, 55, -138, 25, -105);
  g.bezierCurveTo(-25, -48, 20, 55, 135, 110);
  g.closePath();
  g.fillStyle = '#2f62d9';
  g.fill();

  for (let k = 0; k < 5; k++) {
    g.beginPath();
    g.moveTo(-135 + k * 24, 108);
    g.bezierCurveTo(
      -112 + k * 22,
      -30 + k * 9,
      -58 + k * 17,
      -165 + k * 16 - b,
      45 + k * 9,
      -170 + k * 13 - b
    );
    g.strokeStyle = k % 2 ? '#e9e4d4' : '#6f9cf0';
    g.lineWidth = 7;
    g.setLineDash([34, 16]);
    g.lineDashOffset = -t * 55 - k * 13;
    g.stroke();
  }
  g.setLineDash([]);

  for (let i = 0; i < 17; i++) {
    const a = i / 16;
    const px = -5 + a * 150 + Math.sin(a * 3.14) * 14;
    const py = -182 - b + a * a * 118;
    g.fillStyle = '#e9e4d4';
    g.beginPath();
    g.arc(px + Math.sin(t * 3 + i) * 3, py, 13 - a * 7, 0, TAU);
    g.fill();
    g.beginPath();
    g.arc(px + 16 + rnd(i) * 16, py + 8 + Math.sin(t * 4 + i * 2) * 7, 3.5, 0, TAU);
    g.fill();
  }
  g.restore();
}

// WATER BUG FIX: Clamped strictly to bottom y >= 690 (bottom 25% of scene)
// Enhanced with white foam crest, twinkling water sparkles, and faint lantern reflections
export function wave(ctx: DrawCtx, t: number, front: boolean, fullOpen = false): void {
  const { g, ease, rnd } = ctx;
  const w = fullOpen ? 1 : ease(14, 19, t);
  if (w <= 0) return;

  g.save();
  g.beginPath();
  g.rect(-120, WATER_CLAMP_Y, W + 240, H - WATER_CLAMP_Y + 80);
  g.clip();

  if (!front) {
    // Deep water base below y=690 so the clamped region reads as rich water
    g.fillStyle = '#0e2359';
    g.globalAlpha = 0.72 * w;
    g.fillRect(-40, WATER_CLAMP_Y + 12, W + 80, H - WATER_CLAMP_Y + 40);
    g.globalAlpha = 1;

    // Exact Claude curls anchored safely below y=690 (scaled smoothly to stay in bottom band)
    curl(ctx, 175, 835 - 12 * w, w * 0.78, 1, t);
    curl(ctx, 575, 842 - 10 * w, w * 0.62, -1, t);

    // Faint vertical amber lantern reflections on the water surface (cheap streaks)
    for (const rx of [125, 360, 595]) {
      const shimmer = 0.14 + 0.1 * Math.sin(t * 3.1 + rx);
      g.fillStyle = `rgba(255, 192, 88, ${shimmer * w})`;
      for (let s = 0; s < 4; s++) {
        const sw = 18 - s * 3 + Math.sin(t * 2.5 + s + rx) * 4;
        g.fillRect(rx - sw / 2 + Math.sin(t * 4 + s) * 3, WATER_CLAMP_Y + 26 + s * 28, sw, 8);
      }
    }
    g.restore();
    return;
  }

  // Front wave bands with crisp white foam top edge
  for (let row = 0; row < 3; row++) {
    g.beginPath();
    for (let x = 35; x <= 685; x += 9) {
      const rawY = 768 + row * 28 - w * 18 * Math.sin(x * 0.033 - t * 2.4 + row * 2);
      const y = Math.max(WATER_CLAMP_Y + 4, rawY);
      if (x === 35) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.globalAlpha = w;
    g.strokeStyle = ['#2f62d9', '#e9e4d4', '#1d3f93'][row];
    g.lineWidth = [18, 7, 16][row];
    g.stroke();

    // Extra crisp 2px foam crest highlight on front wave
    if (row === 0) {
      g.strokeStyle = '#f5f2e8';
      g.lineWidth = 2.5;
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  // Subtle twinkling sparkle dots on water surface
  for (let i = 0; i < 20; i++) {
    const sx = 60 + rnd(i + 501) * 600;
    const sy = WATER_CLAMP_Y + 18 + rnd(i + 601) * 140;
    const tw = Math.sin(t * (2.5 + (i % 4) * 0.7) + i * 2.1);
    if (tw > 0.35) {
      g.fillStyle = '#fff8dc';
      g.globalAlpha = (tw - 0.35) * 1.15 * w;
      g.fillRect(sx, sy, 4, 2);
    }
  }
  g.globalAlpha = 1;
  g.restore();
}

// Cozy Kage silhouette — exact Claude silhouette, topknot, and crossed katanas!
// Reusable for Chapter 1 (Wave Temple window) and Chapter 4 (Cozy Castle Inside)
export function drawCozyKage(
  ctx: DrawCtx,
  t: number,
  xOffset = 0,
  yOffset = 0,
  scale = 1,
  alpha = 1
): void {
  const { g, shape, line, shadow } = ctx;
  if (alpha <= 0) return;

  g.save();
  g.translate(360 + xOffset, 450 + yOffset);
  g.scale(scale, scale);
  g.translate(-360, -450);
  g.globalAlpha = alpha;

  const ink = '#05040f';
  const br = Math.sin(t * 1.5) * 1.5;

  // Soft shadow beneath seated Kage
  shadow(360, 492, 46, 12, 0.55);

  g.lineCap = 'round';
  // Exact crossed katanas behind Kage
  line(322, 480, 402, 386, ink, 7);
  line(398, 480, 318, 386, ink, 7);
  line(319, 388, 307, 374, ink, 11);
  line(401, 388, 413, 374, ink, 11);
  line(314, 396, 328, 383, ink, 5);
  line(392, 383, 406, 396, ink, 5);

  // Body & flowing seated robe
  shape(
    [
      [344, 424 + br],
      [318, 440],
      [330, 492],
      [390, 492],
      [402, 440],
      [376, 424 + br],
    ],
    ink
  );
  shape(
    [
      [376, 430],
      [414 + Math.sin(t * 2) * 6, 462],
      [424 + Math.sin(t * 2.6) * 8, 492],
      [380, 492],
    ],
    ink
  );

  // Head + tilted topknot + ribbon
  g.fillStyle = ink;
  g.beginPath();
  g.ellipse(360, 407 + br, 17, 20, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.ellipse(362, 381 + br, 8, 11, 0.4, 0, TAU);
  g.fill();
  line(366, 377 + br, 382, 384 + br + Math.sin(t * 3) * 3, ink, 6);

  // Cozy book in Kage's hands (page turns every 8s)
  const bookPhase = (t % 8) / 8;
  const pageTurn = bookPhase > 0.84 ? (bookPhase - 0.84) / 0.16 : 0;
  const bx = 338;
  const by = 456 + br;
  shape(
    [
      [bx - 22, by + 1],
      [bx, by - 5],
      [bx, by + 15],
      [bx - 22, by + 20],
    ],
    '#e9e4d4'
  );
  shape(
    [
      [bx, by - 5],
      [bx + 22, by + 1],
      [bx + 22, by + 20],
      [bx, by + 15],
    ],
    '#dfd5b8'
  );
  line(bx, by - 5, bx, by + 15, '#8c5a2c', 2.5);
  // Subtle page flip arc every 8 seconds
  if (pageTurn > 0) {
    const px = bx + Math.cos(pageTurn * Math.PI) * 20;
    const py = by - 5 - Math.sin(pageTurn * Math.PI) * 14;
    shape(
      [
        [bx, by - 5],
        [px, py],
        [px, py + 19],
        [bx, by + 15],
      ],
      '#fff7e0'
    );
  } else {
    line(bx - 16, by + 5, bx - 4, by + 2, '#94866b', 1.5);
    line(bx - 16, by + 10, bx - 4, by + 7, '#94866b', 1.5);
    line(bx + 4, by + 2, bx + 16, by + 5, '#94866b', 1.5);
    line(bx + 4, by + 7, bx + 16, by + 10, '#94866b', 1.5);
  }

  // Tea cup beside Kage — rises to sip every 15s
  const sipCycle = (t % 15) / 15;
  let sipLift = 0;
  if (sipCycle > 0.78 && sipCycle < 0.94) {
    const u = (sipCycle - 0.78) / 0.16;
    sipLift = Math.sin(u * Math.PI);
  }
  const cupX = 398 - sipLift * 24;
  const cupY = 478 - sipLift * 54 + br;
  // Tiny saucer when resting
  if (sipLift < 0.25) {
    g.fillStyle = '#c4553a';
    g.fillRect(390, 487, 17, 3);
  }
  // Ceramic cup body
  shape(
    [
      [cupX - 6, cupY - 4],
      [cupX + 6, cupY - 4],
      [cupX + 4, cupY + 8],
      [cupX - 4, cupY + 8],
    ],
    '#e9e4d4'
  );
  line(cupX - 6, cupY - 4, cupX + 6, cupY - 4, '#b98a48', 2);

  // Wispy tea steam curls rising gently from the cup
  for (let s = 0; s < 3; s++) {
    const st = ((t * 0.7 + s * 0.33) % 1);
    const sx = cupX + Math.sin(t * 3 + s * 2.2) * (3 + st * 6);
    const sy = cupY - 8 - st * 26;
    g.globalAlpha = alpha * (1 - st) * 0.65;
    g.fillStyle = '#fff5e6';
    g.beginPath();
    g.arc(sx, sy, 2 + st * 2.2, 0, TAU);
    g.fill();
  }

  g.restore();
  g.lineCap = 'butt';
}

export function figure(ctx: DrawCtx, t: number, fullOpen = false): void {
  const a = fullOpen ? 1 : ctx.ease(19, 22.5, t);
  if (a <= 0) return;
  const parallax = Math.sin(t * 0.25) * 4;
  drawCozyKage(ctx, t, parallax, 0, 1, a);
}

// Preserved exact Claude capePoint() bezier math
export function capePoint(s: number, t: number): [number, number] {
  const u = 1 - s;
  const B = (a: number, b: number, c: number, d: number) =>
    u * u * u * a + 3 * u * u * s * b + 3 * u * s * s * c + s * s * s * d;
  const sway = Math.sin(s * 7 - t * 2.2) * 20 * s;
  return [B(384, 520, 415, 560) + sway, B(456, 455, 700, 808)];
}

// Enhanced cape: tapered line widths toward tip + 1px white silk shine highlight down center
export function cape(ctx: DrawCtx, t: number, fullOpen = false): void {
  const { g, ease, rnd } = ctx;
  const f = fullOpen ? 1 : ease(22, 27.5, t);
  if (f <= 0) return;
  const parallax = Math.sin(t * 0.25) * 4;

  g.save();
  g.translate(parallax, 0);
  const segs = 10;
  for (let k = -6; k <= 6; k++) {
    const color = ['#2f62d9', '#4f82ea', '#e9e4d4'][Math.abs(k) % 3];
    for (let seg = 0; seg < segs; seg++) {
      const s0 = (seg / segs) * f;
      const s1 = ((seg + 1) / segs) * f;
      g.beginPath();
      for (let j = 0; j <= 4; j++) {
        const s = s0 + (j / 4) * (s1 - s0);
        const p = capePoint(s, t);
        const spread = ((7 + s * s * 62) * k) / 6 + Math.sin(s * 13 - t * 3 + k) * 4 * s;
        if (j === 0) g.moveTo(p[0] + spread, p[1]);
        else g.lineTo(p[0] + spread, p[1]);
      }
      g.strokeStyle = color;
      // Taper line width thinner toward the bottom tip
      const taper = 1 - (seg / segs) * 0.58;
      g.lineWidth = (5.5 + f * 5) * taper;
      g.stroke();
    }
  }

  // 1px white silk shine highlight down the center of the cape
  g.beginPath();
  for (let i = 0; i <= 36; i++) {
    const s = (i / 36) * f;
    const p = capePoint(s, t);
    if (i === 0) g.moveTo(p[0], p[1]);
    else g.lineTo(p[0], p[1]);
  }
  g.strokeStyle = 'rgba(255, 252, 240, 0.85)';
  g.lineWidth = 1.4;
  g.stroke();

  // Mist flecks falling along the silk stream
  for (let i = 0; i < 40; i++) {
    const s = (rnd(i) + t * 0.16) % 1;
    if (s > f) continue;
    const p = capePoint(s, t);
    g.fillStyle = '#e9e4d4';
    g.fillRect(p[0] + (rnd(i + 9) - 0.5) * (20 + s * 130), p[1], 5, 7);
  }
  g.restore();
}

// Preserved exact Claude lantern shape & 影 / 波 marks + double-layered sprite glow + parallax
export function lantern(ctx: DrawCtx, t: number, i: number, fullOpen = false): void {
  const { g, shape, line, lanternGlow, shadow, ease, rnd, marks } = ctx;
  const birth = fullOpen ? -2 + rnd(i) * 4 : 27 + rnd(i) * 5;
  if (t < birth) return;

  const age = t - birth;
  const speed = 15 + rnd(i + 1) * 22;
  const far = 0.6 + rnd(i + 2) * 0.7;
  const y = 820 - ((age * speed + rnd(i + 3) * 640) % 780);
  const side = i % 2 ? 55 + rnd(i + 4) * 130 : 535 + rnd(i + 4) * 130;
  // Lanterns move fastest in parallax for rich 3D depth
  const parallax = Math.sin(t * 0.25) * 14 * far;
  const x = side + Math.sin(age * 0.6 + i) * 18 + parallax;
  const fire = 0.82 + 0.12 * Math.sin(t * 9 + i * 5) + 0.08 * Math.sin(t * 23 + i);
  const a = (fullOpen ? 1 : ease(0, 1.5, age)) * ease(40, 120, y);
  const w = 30 * far;
  const h = 38 * far;

  // Soft shadow subtly beneath lantern
  shadow(x, y + h * 0.65, w * 0.52, 6 * far, 0.22 * a);

  // Double-layered glow: large amber halo + small hot white-yellow core
  lanternGlow(x, y, 66 * far, 0.58 * a * fire);

  g.globalAlpha = a;
  shape(
    [
      [x - w * 0.36, y - h / 2],
      [x + w * 0.36, y - h / 2],
      [x + w / 2, y],
      [x + w * 0.34, y + h / 2],
      [x - w * 0.34, y + h / 2],
      [x - w / 2, y],
    ],
    '#ffc766'
  );
  // Hot core inner glow
  ctx.glow(x, y + h * 0.08, w * 0.62, 'core', fire * 0.92);
  line(x - w * 0.34, y + h / 2, x + w * 0.34, y + h / 2, '#a85b24', 4);
  g.globalAlpha = 1;

  marks.push({
    x,
    y,
    s: 23 * far,
    c: i % 3 ? '影' : '波',
    a: a * (0.55 + 0.45 * fire),
  });
}

export function drawTempleWorld(ctx: DrawCtx, t: number, introMode: boolean): void {
  const { g, glow, ease, stars } = ctx;

  // Night sky backdrop (zero gradients in loop — cached glow sprites only)
  g.fillStyle = '#0b0d24';
  g.fillRect(-200, -200, 1120, 1300);
  const lit = introMode ? ease(1, 16, t) : 1;
  glow(360, 400, 430, 'violet', 0.16 + 0.48 * lit);
  glow(360, 300, 520, 'violet', 0.25);

  // 40 twinkling night stars in mixed 1px/2px/3px with cross sparkle (slow parallax)
  stars(t, 40, 560, Math.sin(t * 0.25) * 1.5, '#e9e4d4');

  if (introMode) {
    binding(ctx, t);
    pages(ctx, t);
    wave(ctx, t, false, false);
    temple(ctx, t, false);
    figure(ctx, t, false);
    cape(ctx, t, false);
    wave(ctx, t, true, false);
    for (let i = 0; i < 24; i++) lantern(ctx, t, i, false);
  } else {
    // Direct chapter-turn view: open book frame stays subtly anchored at bottom
    pages(ctx, 12);
    wave(ctx, t, false, true);
    temple(ctx, t, true);
    figure(ctx, t, true);
    cape(ctx, t, true);
    wave(ctx, t, true, true);
    for (let i = 0; i < 24; i++) lantern(ctx, t, i, true);
  }
}
