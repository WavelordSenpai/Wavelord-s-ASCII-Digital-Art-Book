import { H, TAU, W, WATER_CLAMP_Y } from '../config';
import type { DrawCtx } from '../types';

// CH 5 — Underwater: fish schools, whale, bubbles, jellyfish, sunken temple, diver with lantern
export function drawUnderwaterWorld(ctx: DrawCtx, t: number): void {
  const { g, shape, line, glow, lanternGlow, rnd } = ctx;
  g.fillStyle = '#041628';
  g.fillRect(-200, -200, 1120, 1300);

  // Subtle surface light caustics
  glow(360, 40, 460, 'cyan', 0.48);
  for (let r = 0; r < 5; r++) {
    const rx = 140 + r * 115 + Math.sin(t * 0.5 + r) * 28;
    g.globalAlpha = 0.08 + 0.04 * Math.sin(t + r);
    shape(
      [
        [rx - 30, -40],
        [rx + 30, -40],
        [rx + 95, 680],
        [rx - 65, 680],
      ],
      '#7ef2ff'
    );
  }
  g.globalAlpha = 1;

  // Massive gentle whale gliding slowly across background
  const wx = ((t * 22 + 120) % 980) - 130;
  const wy = 245 + Math.sin(t * 0.8) * 18;
  g.fillStyle = '#0d3659';
  g.beginPath();
  g.ellipse(wx, wy, 132, 46, -0.05, 0, TAU);
  g.fill();
  // Whale belly & sweeping tail fluke
  g.fillStyle = '#1b5f85';
  g.beginPath();
  g.ellipse(wx + 8, wy + 16, 105, 22, -0.05, 0, TAU);
  g.fill();
  const tailWag = Math.sin(t * 2.4) * 16;
  shape(
    [
      [wx - 118, wy + 4],
      [wx - 178, wy - 28 + tailWag],
      [wx - 154, wy + 4],
      [wx - 178, wy + 36 + tailWag],
    ],
    '#0d3659'
  );
  // Subtle eye glint
  g.fillStyle = '#9ef4ff';
  g.beginPath();
  g.arc(wx + 88, wy - 4, 3.5, 0, TAU);
  g.fill();

  // Sandy sea floor & swaying kelp
  shape(
    [
      [-20, 720],
      [210, 696],
      [490, 712],
      [740, 686],
      [740, 920],
      [-20, 920],
    ],
    '#0a2740'
  );
  for (let k = 0; k < 6; k++) {
    const kx = 75 + k * 115;
    g.beginPath();
    g.moveTo(kx, 740);
    for (let s = 1; s <= 5; s++) {
      g.lineTo(kx + Math.sin(t * 1.8 + k + s * 0.8) * (10 + s * 4), 740 - s * 42);
    }
    g.strokeStyle = k % 2 ? '#145e63' : '#0f4c5c';
    g.lineWidth = 8;
    g.lineCap = 'round';
    g.stroke();
  }
  g.lineCap = 'butt';

  // Sunken mini wave temple ruins on ocean floor
  const sx = 395;
  const sy = 560;
  g.fillStyle = '#183f59';
  g.fillRect(sx - 92, sy, 184, 152);
  g.fillRect(sx - 72, sy - 68, 144, 68);
  shape(
    [
      [sx - 125, sy + 6],
      [sx + 125, sy + 6],
      [sx + 82, sy - 32],
      [sx - 82, sy - 32],
    ],
    '#1f5470'
  );
  shape(
    [
      [sx - 105, sy - 62],
      [sx + 105, sy - 62],
      [sx, sy - 118],
    ],
    '#286985'
  );
  // Subtle mossy rim on sunken temple
  line(sx - 105, sy - 62, sx + 105, sy - 62, '#53c8d4', 3);
  g.fillStyle = '#0a2238';
  g.fillRect(sx - 24, sy + 52, 48, 98);

  // Pulsing translucent jellyfish
  for (let j = 0; j < 3; j++) {
    const jx = 135 + j * 225 + Math.sin(t * 0.7 + j * 2) * 26;
    const jy = 360 + (j % 2) * 70 + Math.sin(t * 1.4 + j) * 24;
    const pulse = 1 + 0.14 * Math.sin(t * 3 + j);
    glow(jx, jy, 52, 'cyan', 0.36);
    g.save();
    g.globalAlpha = 0.75;
    g.fillStyle = j % 2 ? '#78e8ff' : '#9cc8ff';
    g.beginPath();
    g.arc(jx, jy, 24 * pulse, Math.PI, 0);
    g.closePath();
    g.fill();
    for (let tent = -2; tent <= 2; tent++) {
      g.beginPath();
      g.moveTo(jx + tent * 8, jy);
      g.quadraticCurveTo(
        jx + tent * 10 + Math.sin(t * 4 + tent + j) * 8,
        jy + 24,
        jx + tent * 6,
        jy + 52
      );
      g.strokeStyle = '#9cf5ff';
      g.lineWidth = 2;
      g.stroke();
    }
    g.restore();
  }

  // Synchronized shimmering fish school
  const schoolX = ((t * 58) % 860) - 70;
  const schoolY = 470 + Math.sin(t * 1.2) * 24;
  for (let f = 0; f < 10; f++) {
    const fx = schoolX + (f % 5) * 24 - 48 + Math.sin(t * 4 + f) * 4;
    const fy = schoolY + Math.floor(f / 5) * 22 + Math.cos(t * 3 + f) * 5;
    g.fillStyle = f % 3 === 0 ? '#7ff6ff' : '#cfefff';
    g.beginPath();
    g.ellipse(fx, fy, 10, 4.5, 0, 0, TAU);
    g.fill();
    shape(
      [
        [fx - 8, fy],
        [fx - 15, fy - 5],
        [fx - 15, fy + 5],
      ],
      '#7ff6ff'
    );
  }

  // Diver Kage drifting with warm amber lantern
  const dx = 235 + Math.sin(t * 0.9) * 14;
  const dy = 520 + Math.sin(t * 1.5) * 18;
  lanternGlow(dx + 46, dy - 10, 120, 0.72);
  // Diver body
  shape(
    [
      [dx - 16, dy - 18],
      [dx + 14, dy - 18],
      [dx + 18, dy + 42],
      [dx - 20, dy + 42],
    ],
    '#050a14'
  );
  // Helmet with cyan visor reflection
  g.fillStyle = '#18334f';
  g.beginPath();
  g.arc(dx, dy - 34, 19, 0, TAU);
  g.fill();
  g.fillStyle = '#ffc766';
  g.fillRect(dx + 2, dy - 42, 12, 14);
  // Outstretched arm holding lantern
  line(dx + 12, dy - 6, dx + 44, dy - 18, '#050a14', 8);
  g.fillStyle = '#ffc766';
  g.fillRect(dx + 38, dy - 20, 16, 22);
  // Flowing underwater scarf
  line(dx - 14, dy - 16, dx - 68 + Math.sin(t * 3) * 12, dy - 4, '#2f62d9', 8);

  // Rising bubble streams
  for (let b = 0; b < 32; b++) {
    const bx = rnd(b * 13) * 720 + Math.sin(t * 2 + b) * 10;
    const by = 860 - ((t * (42 + (b % 4) * 16) + rnd(b * 7) * 860) % 860);
    const br = 2.5 + (b % 4) * 1.8;
    g.strokeStyle = '#b8f4ff';
    g.lineWidth = 1.6;
    g.globalAlpha = 0.65;
    g.beginPath();
    g.arc(bx, by, br, 0, TAU);
    g.stroke();
  }
  g.globalAlpha = 1;
}

// CH 6 — The Void: Shadow Kage, floating ink, kanji 影, single lantern that never goes out
export function drawVoidWorld(ctx: DrawCtx, t: number): void {
  const { g, shape, line, glow, lanternGlow, rnd, marks } = ctx;
  g.fillStyle = '#030308';
  g.fillRect(-200, -200, 1120, 1300);

  // Subtle breathing violet-obsidian mist
  const breathe = 0.5 + 0.5 * Math.sin(t * 0.9);
  glow(360, 420, 390, 'violet', 0.24 + 0.16 * breathe);

  // Giant breathing calligraphic kanji 影 behind Shadow Kage
  marks.push({
    x: 360,
    y: 355,
    s: 260 + breathe * 16,
    c: '影',
    a: 0.16 + 0.08 * breathe,
    color: '#c9bff0',
  });

  // Sweeping floating ink brushstroke arcs orbiting center
  for (let a = 0; a < 4; a++) {
    g.save();
    g.translate(360, 440);
    g.rotate(t * (0.28 + a * 0.07) * (a % 2 ? -1 : 1));
    g.beginPath();
    g.arc(0, 0, 165 + a * 44, 0.2, 2.2);
    g.strokeStyle = a % 2 ? '#4d3f75' : '#9c92ba';
    g.lineWidth = 6 - a;
    g.globalAlpha = 0.45;
    g.stroke();
    g.restore();
  }

  // Floating ink droplets rising slowly in zero-gravity
  for (let i = 0; i < 36; i++) {
    const ix = 60 + rnd(i * 19) * 600 + Math.sin(t * 0.8 + i) * 18;
    const iy = 860 - ((t * (16 + (i % 5) * 7) + rnd(i * 7) * 860) % 860);
    const sz = 2 + (i % 4) * 1.8;
    g.fillStyle = i % 5 === 0 ? '#ffc766' : '#8578ab';
    g.globalAlpha = 0.55;
    g.beginPath();
    g.arc(ix, iy, sz, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;

  // Shadow Kage floating silently in center void
  const kx = 360;
  const ky = 470 + Math.sin(t * 1.3) * 14;
  // Trailing weightless ink cape ribbons
  for (let k = -3; k <= 3; k++) {
    g.beginPath();
    g.moveTo(kx + k * 8, ky + 18);
    g.bezierCurveTo(
      kx + k * 24 + Math.sin(t * 1.6 + k) * 28,
      ky + 120,
      kx + k * 42 + Math.cos(t * 1.3 + k) * 32,
      ky + 220,
      kx + k * 34,
      ky + 295
    );
    g.strokeStyle = k === 0 ? '#e9e4d4' : '#352b54';
    g.lineWidth = k === 0 ? 2 : 9 - Math.abs(k);
    g.stroke();
  }

  // Crossed shadow katanas
  line(kx - 42, ky + 28, kx + 46, ky - 62, '#2d2445', 6);
  line(kx + 42, ky + 28, kx - 46, ky - 62, '#2d2445', 6);

  // Silhouette figure
  shape(
    [
      [kx - 18, ky - 18],
      [kx + 18, ky - 18],
      [kx + 28, ky + 48],
      [kx - 28, ky + 48],
    ],
    '#05040d'
  );
  g.fillStyle = '#05040d';
  g.beginPath();
  g.ellipse(kx, ky - 40, 17, 20, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.ellipse(kx + 3, ky - 66, 8, 10, 0.4, 0, TAU);
  g.fill();
  // Subtle crisp rim outline so Shadow Kage reads unmistakably against void
  g.strokeStyle = '#b4a7d9';
  g.lineWidth = 1.6;
  g.beginPath();
  g.ellipse(kx, ky - 40, 17, 20, 0, 0, TAU);
  g.stroke();

  // The single eternal amber lantern that NEVER goes out
  const lx = 445;
  const ly = 455 + Math.sin(t * 1.8) * 10;
  const flame = 0.92 + 0.08 * Math.sin(t * 9.5);
  lanternGlow(lx, ly, 165, 0.85 * flame);
  line(kx + 14, ky - 4, lx - 14, ly - 16, '#8f82b3', 2);
  shape(
    [
      [lx - 13, ly - 22],
      [lx + 13, ly - 22],
      [lx + 18, ly],
      [lx + 12, ly + 22],
      [lx - 12, ly + 22],
      [lx - 18, ly],
    ],
    '#ffc766'
  );
  glow(lx, ly, 24, 'core', flame);
  marks.push({ x: lx, y: ly, s: 22, c: '波', a: 0.95 });
}

// CH 7 — The Lantern Festival: rising sky lanterns, Kage & Kiku in boat, fireworks, river reflections (clamped y>=690)
export function drawLanternFestivalWorld(ctx: DrawCtx, t: number): void {
  const { g, shape, line, glow, lanternGlow, stars, rnd, marks } = ctx;
  g.fillStyle = '#130b24';
  g.fillRect(-200, -200, 1120, 1300);

  glow(360, 560, 500, 'crimson', 0.34);
  glow(360, 290, 440, 'violet', 0.32);
  stars(t, 28, 420, Math.sin(t * 0.2) * 1.5, '#ffe8be');

  // Blooming ASCII fireworks in the dusk sky
  for (let f = 0; f < 3; f++) {
    const cycle = (t * 0.55 + f * 0.37) % 1;
    const fx = 160 + f * 200;
    const fy = 170 + (f % 2) * 65;
    if (cycle < 0.78) {
      const r = cycle * 115;
      const alpha = 1 - cycle / 0.78;
      glow(fx, fy, 75 + r * 0.4, f === 1 ? 'amber' : 'crimson', 0.36 * alpha);
      g.globalAlpha = alpha;
      for (let p = 0; p < 16; p++) {
        const a = (p / 16) * TAU;
        const px = fx + Math.cos(a) * r;
        const py = fy + Math.sin(a) * r + cycle * cycle * 24;
        g.fillStyle = p % 2 ? '#fff2c2' : f === 2 ? '#ff824a' : '#ffc766';
        g.fillRect(px - 2.5, py - 2.5, 5, 5);
      }
      g.globalAlpha = 1;
    }
  }

  // Rising sea of warm festival sky lanterns (within 120 particle budget!)
  for (let i = 0; i < 32; i++) {
    const far = 0.35 + rnd(i + 2) * 0.65;
    const lx = rnd(i * 17) * 720 + Math.sin(t * 0.45 + i) * 20 * far;
    const ly = 685 - ((t * (14 + far * 22) + rnd(i * 5) * 680) % 690);
    const sz = 14 * far;
    lanternGlow(lx, ly, sz * 2.8, 0.55 * far);
    g.fillStyle = i % 3 === 0 ? '#ffe082' : '#ffad42';
    g.fillRect(lx - sz * 0.45, ly - sz * 0.6, sz * 0.9, sz * 1.15);
    if (far > 0.85 && i % 4 === 0) {
      marks.push({ x: lx, y: ly, s: 14, c: i % 2 ? '波' : '影', a: 0.75 });
    }
  }

  // Calm river strictly clamped below y = 690
  g.save();
  g.beginPath();
  g.rect(-60, WATER_CLAMP_Y, W + 120, H - WATER_CLAMP_Y + 60);
  g.clip();
  g.fillStyle = '#18102e';
  g.fillRect(-20, WATER_CLAMP_Y, W + 40, H - WATER_CLAMP_Y + 40);

  // Shimmering gold lantern reflections on water
  for (let r = 0; r < 14; r++) {
    const rx = 50 + r * 48;
    const rw = 16 + Math.sin(t * 2.6 + r * 1.7) * 8;
    g.fillStyle = r % 2 ? '#ffc766' : '#ff8c33';
    g.globalAlpha = 0.25 + 0.14 * Math.sin(t * 3 + r);
    g.fillRect(rx - rw / 2, WATER_CLAMP_Y + 18 + (r % 4) * 32, rw, 6);
  }
  g.globalAlpha = 1;

  // Wooden river boat carrying Kage and Kiku gently across the water
  const bx = 360 + Math.sin(t * 0.45) * 48;
  const by = 762 + Math.sin(t * 1.8) * 5;
  shape(
    [
      [bx - 108, by - 14],
      [bx + 108, by - 14],
      [bx + 76, by + 26],
      [bx - 76, by + 26],
    ],
    '#2a161c'
  );
  line(bx - 114, by - 16, bx + 114, by - 16, '#ffc766', 4);
  // Bow lantern on the boat
  lanternGlow(bx + 104, by - 46, 54, 0.78);
  g.fillStyle = '#ffc766';
  g.fillRect(bx + 96, by - 54, 16, 20);
  line(bx + 104, by - 34, bx + 104, by - 14, '#120a0d', 3);

  // Kage silhouette in boat
  g.fillStyle = '#070512';
  g.fillRect(bx - 42, by - 58, 28, 44);
  g.beginPath();
  g.ellipse(bx - 28, by - 72, 13, 15, 0, 0, TAU);
  g.fill();
  line(bx - 52, by - 36, bx - 4, by - 80, '#070512', 4);

  // Kiku sitting beside Kage with soft glowing aura
  glow(bx + 26, by - 56, 48, 'cyan', 0.3);
  g.fillStyle = '#d9f2ff';
  g.beginPath();
  g.arc(bx + 26, by - 64, 13, Math.PI, 0);
  g.lineTo(bx + 39, by - 14);
  g.lineTo(bx + 13, by - 14);
  g.closePath();
  g.fill();

  g.restore();
}

// CH 8 — Snow Village: cottages with warm windows, snowfall, Kage walking with lantern, footprints, snow wolf
export function drawSnowVillageWorld(ctx: DrawCtx, t: number): void {
  const { g, shape, line, glow, lanternGlow, shadow, stars, rnd } = ctx;
  g.fillStyle = '#0b162c';
  g.fillRect(-200, -200, 1120, 1300);

  stars(t, 36, 440, Math.sin(t * 0.2) * 1.5, '#eaf2ff');
  glow(580, 150, 210, 'cyan', 0.26);
  // Crisp winter moon
  g.fillStyle = '#f0f5ff';
  g.beginPath();
  g.arc(580, 150, 38, 0, TAU);
  g.fill();

  // Distant snowy mountain ridges
  shape(
    [
      [-20, 580],
      [150, 380],
      [340, 520],
      [520, 340],
      [740, 540],
      [740, 740],
      [-20, 740],
    ],
    '#182e4d'
  );

  // Snow-blanketed ground hills
  shape(
    [
      [-20, 620],
      [250, 585],
      [510, 610],
      [740, 575],
      [740, 920],
      [-20, 920],
    ],
    '#c6d8ec'
  );
  shape(
    [
      [-20, 710],
      [360, 680],
      [740, 715],
      [740, 920],
      [-20, 920],
    ],
    '#eef5ff'
  );

  // Cozy village cottages with warm glowing amber windows & chimney smoke
  const houses: Array<[number, number, number]> = [
    [145, 585, 0.92],
    [315, 560, 1.05],
    [515, 592, 0.85],
  ];
  for (let h = 0; h < houses.length; h++) {
    const [hx, hy, sc] = houses[h];
    // Chimney smoke curl
    for (let s = 0; s < 3; s++) {
      const st = ((t * 0.4 + s * 0.33 + h * 0.2) % 1);
      g.globalAlpha = (1 - st) * 0.42;
      g.fillStyle = '#dce8f7';
      g.beginPath();
      g.arc(hx + 34 * sc + st * 28, hy - 86 * sc - st * 55, 6 + st * 8, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
    // Cottage wall
    g.fillStyle = '#2d3a54';
    g.fillRect(hx - 48 * sc, hy - 40 * sc, 96 * sc, 60 * sc);
    // Warm glowing window
    lanternGlow(hx, hy - 12 * sc, 62 * sc, 0.58);
    g.fillStyle = '#ffc766';
    g.fillRect(hx - 14 * sc, hy - 24 * sc, 28 * sc, 24 * sc);
    line(hx, hy - 24 * sc, hx, hy, '#6b4728', 2);
    // Snow-covered pitched roof
    shape(
      [
        [hx - 64 * sc, hy - 36 * sc],
        [hx + 64 * sc, hy - 36 * sc],
        [hx, hy - 86 * sc],
      ],
      '#f2f7ff'
    );
  }

  // Frosted pine trees
  for (const [px, py, sc] of [
    [58, 665, 1.15],
    [618, 650, 1.28],
    [438, 615, 0.72],
  ] as Array<[number, number, number]>) {
    g.fillStyle = '#2b222c';
    g.fillRect(px - 6 * sc, py, 12 * sc, 24 * sc);
    for (let t0 = 0; t0 < 3; t0++) {
      const ty = py - t0 * 28 * sc;
      const tw = (36 - t0 * 8) * sc;
      shape(
        [
          [px - tw, ty],
          [px + tw, ty],
          [px, ty - 44 * sc],
        ],
        '#1f4059'
      );
      shape(
        [
          [px - tw * 0.7, ty - 20 * sc],
          [px + tw * 0.7, ty - 20 * sc],
          [px, ty - 44 * sc],
        ],
        '#e8f2ff'
      );
    }
  }

  // Quiet snow wolf sitting peacefully by the right pine tree
  const wfx = 582;
  const wfy = 696;
  shadow(wfx, wfy + 16, 26, 7, 0.35);
  shape(
    [
      [wfx - 18, wfy + 14],
      [wfx + 14, wfy + 14],
      [wfx + 8, wfy - 22],
      [wfx - 12, wfy - 16],
    ],
    '#eef5ff'
  );
  // Wolf head & ears
  g.fillStyle = '#dce8f7';
  g.beginPath();
  g.arc(wfx - 8, wfy - 26, 12, 0, TAU);
  g.fill();
  shape(
    [
      [wfx - 18, wfy - 34],
      [wfx - 14, wfy - 48],
      [wfx - 6, wfy - 35],
    ],
    '#cfe0f2'
  );
  shape(
    [
      [wfx - 4, wfy - 35],
      [wfx + 4, wfy - 47],
      [wfx + 6, wfy - 31],
    ],
    '#cfe0f2'
  );
  // Gentle wolf tail wag
  line(wfx + 12, wfy + 10, wfx + 32 + Math.sin(t * 1.4) * 5, wfy - 4, '#dce8f7', 6);

  // Kage walking across the snow carrying a lantern + fading footprints
  const walkX = ((t * 32 + 120) % 760) - 20;
  const walkY = 748 + Math.sin(t * 4) * 3;
  // Footprints trailing behind
  for (let fp = 1; fp <= 7; fp++) {
    const fpx = walkX - fp * 32;
    if (fpx < 0) continue;
    g.fillStyle = '#7ea1c4';
    g.globalAlpha = Math.max(0.08, 0.65 - fp * 0.08);
    g.beginPath();
    g.ellipse(fpx, 782 + (fp % 2) * 8, 8, 3.5, 0, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
  shadow(walkX, 786, 26, 8, 0.4);
  shape(
    [
      [walkX - 14, walkY - 40],
      [walkX + 14, walkY - 40],
      [walkX + 20, walkY + 34],
      [walkX - 20, walkY + 34],
    ],
    '#0a1020'
  );
  g.fillStyle = '#0a1020';
  g.beginPath();
  g.ellipse(walkX, walkY - 56, 13, 15, 0, 0, TAU);
  g.fill();
  // Handheld warm amber lantern
  lanternGlow(walkX + 34, walkY - 10, 96, 0.78);
  line(walkX + 14, walkY - 26, walkX + 34, walkY - 22, '#0a1020', 4);
  g.fillStyle = '#ffc766';
  g.fillRect(walkX + 26, walkY - 18, 16, 20);

  // Soft parallax snowfall (44 flakes)
  for (let i = 0; i < 44; i++) {
    const layer = 0.45 + (i % 3) * 0.35;
    const fx = (rnd(i * 29) * 720 + Math.sin(t * (0.9 + layer) + i) * 24 + 720) % 720;
    const fy = (rnd(i * 11) * 900 + t * (28 + layer * 42)) % 900;
    g.fillStyle = '#ffffff';
    g.globalAlpha = 0.4 + layer * 0.45;
    const sz = 2 + Math.floor(layer * 2.5);
    g.fillRect(fx, fy, sz, sz);
  }
  g.globalAlpha = 1;
}

// CH 9 — Desert Oasis: dunes, palm oasis, sunset, meditating Kage, camel caravan, heat shimmer
export function drawDesertOasisWorld(ctx: DrawCtx, t: number): void {
  const { g, shape, line, glow, lanternGlow, shadow } = ctx;
  // Rich sunset palette: plum, dusty pink, sunset orange, gold
  g.fillStyle = '#2d1228';
  g.fillRect(-200, -200, 1120, 1300);
  g.fillStyle = '#733146';
  g.fillRect(0, 190, W, 240);
  g.fillStyle = '#bf5b37';
  g.fillRect(0, 355, W, 220);

  // Giant golden setting sun with warm halo
  lanternGlow(360, 365, 290, 0.72);
  g.fillStyle = '#ffc766';
  g.beginPath();
  g.arc(360, 365, 86, 0, TAU);
  g.fill();

  // Sweeping background dunes
  shape(
    [
      [-20, 520],
      [180, 440],
      [420, 515],
      [620, 430],
      [740, 485],
      [740, 920],
      [-20, 920],
    ],
    '#c76532'
  );

  // Distant caravan of camels trekking slowly across the dune ridge
  const carX = ((t * 16 + 80) % 860) - 90;
  for (let c = 0; c < 4; c++) {
    const cx = carX + c * 42;
    const cy = 468 + Math.sin(cx * 0.014) * 14;
    g.fillStyle = '#381520';
    // Camel body + humps + neck
    g.fillRect(cx - 12, cy - 10, 24, 12);
    g.beginPath();
    g.arc(cx - 3, cy - 12, 7, Math.PI, 0);
    g.arc(cx + 6, cy - 10, 6, Math.PI, 0);
    g.fill();
    line(cx + 10, cy - 6, cx + 18, cy - 22, '#381520', 4);
    line(cx - 8, cy + 2, cx - 10, cy + 16, '#381520', 3);
    line(cx + 8, cy + 2, cx + 10, cy + 16, '#381520', 3);
  }

  // Midground dunes
  shape(
    [
      [-20, 610],
      [250, 540],
      [540, 635],
      [740, 575],
      [740, 920],
      [-20, 920],
    ],
    '#a1432d'
  );

  // Emerald oasis pool nestled below
  shape(
    [
      [295, 690],
      [585, 680],
      [625, 760],
      [260, 770],
    ],
    '#1f7a8c'
  );
  // Subtle water shimmer ripples on oasis
  for (let r = 0; r < 5; r++) {
    g.fillStyle = '#ffc766';
    g.globalAlpha = 0.4;
    g.fillRect(340 + r * 42 + Math.sin(t * 2.5 + r) * 10, 706 + (r % 3) * 16, 26, 4);
  }
  g.globalAlpha = 1;

  // Single curving oasis palm tree with swaying fronds
  const px = 505;
  const py = 695;
  g.strokeStyle = '#3b1f1e';
  g.lineWidth = 14;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(px, py);
  g.quadraticCurveTo(px + 28, py - 105, px - 12, py - 195);
  g.stroke();
  g.lineCap = 'butt';
  const topX = px - 12;
  const topY = py - 195;
  for (let fr = 0; fr < 6; fr++) {
    const a = -0.8 + fr * 0.55 + Math.sin(t * 1.9 + fr) * 0.08;
    const fx = topX + Math.cos(a) * 68;
    const fy = topY + Math.sin(a) * 34 + 18;
    g.strokeStyle = fr % 2 ? '#29574a' : '#3a7a63';
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(topX, topY);
    g.quadraticCurveTo((topX + fx) / 2, topY - 22, fx, fy);
    g.stroke();
  }

  // Foreground dark dune ridge
  shape(
    [
      [-20, 680],
      [215, 622],
      [420, 748],
      [740, 795],
      [740, 920],
      [-20, 920],
    ],
    '#4d1d24'
  );

  // Kage meditating cross-legged atop the foreground sand dune
  const kx = 212;
  const ky = 626;
  const br = Math.sin(t * 1.2) * 1.5;
  shadow(kx, ky + 12, 42, 10, 0.5);
  glow(kx, ky - 22, 68, 'amber', 0.35);
  // Cross-legged base
  shape(
    [
      [kx - 36, ky + 8],
      [kx + 36, ky + 8],
      [kx + 18, ky - 26 + br],
      [kx - 18, ky - 26 + br],
    ],
    '#0b050a'
  );
  // Head + topknot
  g.fillStyle = '#0b050a';
  g.beginPath();
  g.ellipse(kx, ky - 46 + br, 13, 15, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.ellipse(kx + 3, ky - 64 + br, 6, 8, 0.4, 0, TAU);
  g.fill();
  // Resting katana across knees
  line(kx - 42, ky - 6, kx + 48, ky - 2, '#ffc766', 3.5);

  // Subtle horizontal golden heat shimmer lines along horizon
  for (let i = 0; i < 6; i++) {
    const sy = 435 + i * 24;
    const sx = ((t * 42 + i * 140) % 780) - 60;
    g.fillStyle = '#ffe59c';
    g.globalAlpha = 0.14;
    g.fillRect(sx, sy + Math.sin(t * 5 + i) * 3, 95, 3);
  }
  g.globalAlpha = 1;
}

// CH 10 — Sky Islands: floating islands, waterfalls spilling off edges, birds, Kage on cliff, wind-blown cape
export function drawSkyIslandsWorld(ctx: DrawCtx, t: number): void {
  const { g, shape, line, glow, lanternGlow, shadow } = ctx;
  // Bright dreamy sky-blue & alabaster palette
  g.fillStyle = '#153b73';
  g.fillRect(-200, -200, 1120, 1300);
  g.fillStyle = '#2663a8';
  g.fillRect(0, 230, W, 380);
  g.fillStyle = '#5fa4db';
  g.fillRect(0, 520, W, 380);

  // Airy sun halo
  lanternGlow(560, 180, 260, 0.65);
  glow(560, 180, 120, 'core', 0.72);
  g.fillStyle = '#fff9e6';
  g.beginPath();
  g.arc(560, 180, 48, 0, TAU);
  g.fill();

  // Layered drifting cloud banks
  for (let c = 0; c < 6; c++) {
    const cx = ((t * (12 + c * 4) + c * 150) % 940) - 110;
    const cy = 620 + (c % 3) * 78;
    g.fillStyle = c % 2 ? '#e6f2ff' : '#c2e0fa';
    g.beginPath();
    g.ellipse(cx, cy, 110, 32, 0, 0, TAU);
    g.ellipse(cx - 50, cy + 8, 65, 22, 0, 0, TAU);
    g.ellipse(cx + 55, cy + 8, 70, 24, 0, 0, TAU);
    g.fill();
  }

  // Background distant floating island
  const bobFar = Math.sin(t * 0.9) * 10;
  shape(
    [
      [455, 350 + bobFar],
      [625, 350 + bobFar],
      [575, 455 + bobFar],
      [510, 430 + bobFar],
    ],
    '#2a466e'
  );
  shape(
    [
      [448, 350 + bobFar],
      [632, 350 + bobFar],
      [618, 332 + bobFar],
      [462, 332 + bobFar],
    ],
    '#52946d'
  );
  // Distant sky waterfall pouring off edge
  g.fillStyle = '#c8f0ff';
  g.fillRect(585, 348 + bobFar, 12, 230);

  // Soaring birds banking past
  for (let b = 0; b < 5; b++) {
    const bx = ((t * (48 + b * 7) + b * 145) % 820) - 50;
    const by = 225 + (b % 3) * 42 + Math.sin(t * 2 + b) * 12;
    const wing = Math.sin(t * 7 + b * 1.5) * 8;
    g.strokeStyle = '#f5f9ff';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(bx - 16, by - wing);
    g.quadraticCurveTo(bx - 6, by - 8, bx, by);
    g.quadraticCurveTo(bx + 6, by - 8, bx + 16, by - wing);
    g.stroke();
  }

  // Main hero floating island on left-center
  const bob = Math.sin(t * 1.15) * 8;
  shape(
    [
      [85, 515 + bob],
      [395, 515 + bob],
      [345, 650 + bob],
      [255, 725 + bob],
      [175, 660 + bob],
      [115, 610 + bob],
    ],
    '#24385c'
  );
  // Grassy moss top cap
  shape(
    [
      [75, 515 + bob],
      [405, 515 + bob],
      [388, 492 + bob],
      [96, 492 + bob],
    ],
    '#4f9a71'
  );
  line(75, 515 + bob, 405, 515 + bob, '#ffe2a3', 3);

  // Cascading sky waterfall spilling off main island edge into clouds
  g.fillStyle = '#a8e4ff';
  g.fillRect(365, 510 + bob, 22, 340);
  for (let s = 0; s < 5; s++) {
    const sy = 515 + bob + ((t * 165 + s * 70) % 320);
    g.fillStyle = '#f5fbff';
    g.fillRect(369 + (s % 3) * 5, sy, 4, 24);
  }

  // Ancient wind-swept tree on left side of island
  line(155, 496 + bob, 165, 412 + bob, '#2e2124', 12);
  g.fillStyle = '#3c7a5c';
  g.beginPath();
  g.ellipse(175, 398 + bob, 54, 26, -0.1, 0, TAU);
  g.fill();
  g.fillStyle = '#6db582';
  g.beginPath();
  g.ellipse(185, 392 + bob, 42, 18, -0.1, 0, TAU);
  g.fill();

  // Kage standing bravely on cliff edge gazing out, cape whipping sideways in wind
  const kx = 325;
  const ky = 492 + bob;
  shadow(kx, ky + 4, 28, 7, 0.4);
  // Wind-whipped cape streaming sideways
  for (let k = -2; k <= 2; k++) {
    g.beginPath();
    g.moveTo(kx - 4, ky - 56);
    g.bezierCurveTo(
      kx - 68,
      ky - 68 + k * 8 + Math.sin(t * 5 + k) * 10,
      kx - 135,
      ky - 54 + k * 14 + Math.cos(t * 4.5 + k) * 14,
      kx - 178,
      ky - 42 + k * 16
    );
    g.strokeStyle = k === 0 ? '#f5f9ff' : '#2f62d9';
    g.lineWidth = k === 0 ? 2 : 8 - Math.abs(k);
    g.stroke();
  }
  shape(
    [
      [kx - 12, ky - 58],
      [kx + 12, ky - 58],
      [kx + 16, ky],
      [kx - 16, ky],
    ],
    '#070b1a'
  );
  g.fillStyle = '#070b1a';
  g.beginPath();
  g.ellipse(kx + 2, ky - 74, 12, 14, 0, 0, TAU);
  g.fill();
  line(kx - 18, ky - 22, kx + 24, ky - 76, '#ffc766', 3.5);

  // High-altitude horizontal wind streaks
  for (let w = 0; w < 8; w++) {
    const wy = 140 + w * 78;
    const wx = ((t * (140 + w * 24) + w * 180) % 900) - 90;
    g.strokeStyle = '#ffffff';
    g.globalAlpha = 0.28;
    line(wx, wy, wx + 85, wy, '#ffffff', 2);
  }
  g.globalAlpha = 1;
}
