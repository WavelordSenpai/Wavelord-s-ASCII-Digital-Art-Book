import { TAU, W } from '../config';
import type { DrawCtx } from '../types';
import { drawCozyKage } from './temple';

// CH 0 — Prologue: Globe made of tiny worlds, rotating and slowly zooming in
export function drawPrologueWorld(ctx: DrawCtx, t: number): void {
  const { g, shape, line, glow, lanternGlow, stars, marks } = ctx;
  g.fillStyle = '#07091e';
  g.fillRect(-200, -200, 1120, 1300);

  stars(t, 46, 860, Math.sin(t * 0.15) * 3, '#e9e4d4');

  const zoom = 1 + 0.08 * Math.sin(t * 0.35);
  const cx = 360;
  const cy = 430;
  const R = 215 * zoom;

  glow(cx, cy, R * 1.65, 'violet', 0.45);
  glow(cx, cy, R * 1.25, 'cyan', 0.18);

  // Orbital golden ink rings
  for (let r = 0; r < 2; r++) {
    g.save();
    g.translate(cx, cy);
    g.rotate((r === 0 ? 0.38 : -0.45) + Math.sin(t * 0.25) * 0.08);
    g.scale(1, 0.34);
    g.beginPath();
    g.arc(0, 0, R + 42 + r * 36, 0, TAU);
    g.strokeStyle = r === 0 ? '#ffc766' : '#4f82ea';
    g.lineWidth = r === 0 ? 4 : 2.5;
    g.globalAlpha = 0.7;
    g.stroke();
    g.restore();
  }

  // Deep ocean globe body
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.clip();

  g.fillStyle = '#152d6e';
  g.fillRect(cx - R, cy - R, R * 2, R * 2);

  // Rotating latitude / longitude ink arcs
  const rot = t * 0.24;
  g.strokeStyle = '#3b6fe0';
  g.lineWidth = 2.5;
  for (let lat = -2; lat <= 2; lat++) {
    const ly = cy + lat * (R * 0.32);
    const lw = Math.sqrt(Math.max(0, R * R - (ly - cy) * (ly - cy)));
    g.beginPath();
    g.ellipse(cx, ly, lw, 12 * zoom, 0, 0, TAU);
    g.globalAlpha = 0.45;
    g.stroke();
  }
  for (let lon = 0; lon < 6; lon++) {
    const a = rot + (lon / 6) * Math.PI;
    const rx = Math.abs(Math.cos(a)) * R;
    g.beginPath();
    g.ellipse(cx, cy, Math.max(4, rx), R, 0, 0, TAU);
    g.globalAlpha = 0.36;
    g.stroke();
  }
  g.globalAlpha = 1;

  // Stylized drifting continents in gold-moss tones
  for (let i = 0; i < 6; i++) {
    const lon = ((i * 1.15 + rot) % (TAU)) - Math.PI;
    const vis = Math.cos(lon);
    if (vis < -0.2) continue;
    const px = cx + Math.sin(lon) * R * 0.72;
    const py = cy + Math.sin(i * 2.3) * R * 0.52;
    const sz = (36 + (i % 3) * 18) * zoom;
    g.fillStyle = i % 2 ? '#2f5d6b' : '#4a6b5e';
    g.beginPath();
    g.ellipse(px, py, sz * Math.max(0.35, Math.abs(vis)), sz * 0.55, 0.2 * i, 0, TAU);
    g.fill();

    // Tiny landmark icon sitting on each continent
    if (i % 3 === 0) {
      // Tiny pagoda
      shape(
        [
          [px - 10, py - 2],
          [px + 10, py - 2],
          [px, py - 18],
        ],
        '#ffc766'
      );
      g.fillStyle = '#5a3d4a';
      g.fillRect(px - 6, py - 2, 12, 10);
    } else if (i % 3 === 1) {
      // Tiny mountain / dune peak
      shape(
        [
          [px - 12, py + 6],
          [px, py - 16],
          [px + 12, py + 6],
        ],
        '#e9e4d4'
      );
    } else {
      // Tiny pine tree
      shape(
        [
          [px - 8, py + 4],
          [px, py - 18],
          [px + 8, py + 4],
        ],
        '#5f9a68'
      );
    }
    lanternGlow(px, py - 8, 22, 0.45);
  }
  g.restore();

  // Rim highlight on globe
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.strokeStyle = '#ffc766';
  g.lineWidth = 4.5;
  g.stroke();

  // Orbiting world beacon lanterns
  for (let i = 0; i < 6; i++) {
    const a = t * 0.45 + (i / 6) * TAU;
    const ox = cx + Math.cos(a) * (R + 68);
    const oy = cy + Math.sin(a) * (R * 0.36);
    const behind = Math.sin(a) < 0;
    if (behind) g.globalAlpha = 0.5;
    lanternGlow(ox, oy, 26, 0.72);
    g.fillStyle = '#ffc766';
    g.beginPath();
    g.arc(ox, oy, 6, 0, TAU);
    g.fill();
    g.globalAlpha = 1;
  }

  // Subtle pedestal waves below the floating globe
  for (let row = 0; row < 2; row++) {
    g.beginPath();
    for (let x = 110; x <= 610; x += 12) {
      const y = 745 + row * 28 - Math.sin(x * 0.03 - t * 2 + row) * 14;
      if (x === 110) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.strokeStyle = row === 0 ? '#4f82ea' : '#e9e4d4';
    g.lineWidth = row === 0 ? 12 : 5;
    g.stroke();
  }

  // Floating subtle kanji crest in the center of the globe
  marks.push({
    x: cx,
    y: cy,
    s: 84 * zoom,
    c: '波',
    a: 0.45 + 0.12 * Math.sin(t * 2),
    color: '#ffe8a8',
  });
  line(cx - 80, 815, cx + 80, 815, '#ffc766', 2);
}

// CH 2 — Neo Kyoto Cyberpunk: neon kanji signs, rain, umbrellas, noodle steam, flying cars, neon Kage
export function drawNeoKyotoWorld(ctx: DrawCtx, t: number): void {
  const { g, shape, line, glow, lanternGlow, shadow, rnd, marks } = ctx;
  g.fillStyle = '#070818';
  g.fillRect(-200, -200, 1120, 1300);

  // Ambient neon haze
  glow(180, 260, 280, 'cyan', 0.34);
  glow(540, 320, 290, 'magenta', 0.32);

  // Layered distant skyscrapers
  const towers: Array<[number, number, number, string]> = [
    [15, 220, 110, '#131836'],
    [110, 150, 130, '#182048'],
    [230, 260, 105, '#111632'],
    [400, 170, 125, '#171d40'],
    [515, 115, 135, '#1d2450'],
    [625, 240, 105, '#121633'],
  ];
  for (const [tx, ty, tw, col] of towers) {
    g.fillStyle = col;
    g.fillRect(tx, ty, tw, 760 - ty);
    // Scattered glowing apartment windows
    for (let i = 0; i < 14; i++) {
      const wx = tx + 14 + (i % 3) * (tw * 0.3);
      const wy = ty + 24 + Math.floor(i / 3) * 44;
      const on = Math.sin(i * 4.2 + tx) > -0.2;
      if (!on) continue;
      g.fillStyle = i % 5 === 0 ? '#00e5ff' : i % 4 === 0 ? '#ff3c96' : '#ffc766';
      g.fillRect(wx, wy, 14, 7);
    }
  }

  // Hanging overhead power cables
  for (let c = 0; c < 3; c++) {
    const cy = 190 + c * 68;
    g.beginPath();
    g.moveTo(0, cy);
    g.quadraticCurveTo(360, cy + 48 + Math.sin(t + c) * 4, W, cy + 12);
    g.strokeStyle = '#050610';
    g.lineWidth = 3;
    g.stroke();
  }

  // Flying cars cruising across sky lanes with light trails
  for (let i = 0; i < 4; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const speed = 115 + i * 32;
    const cy = 150 + i * 62;
    const rawX = ((t * speed + i * 240) % 920) - 100;
    const cx = dir > 0 ? rawX : 720 - rawX;
    glow(cx, cy, 42, dir > 0 ? 'cyan' : 'magenta', 0.45);
    line(cx - dir * 75, cy, cx, cy, dir > 0 ? '#00e5ff' : '#ff3c96', 4);
    shape(
      [
        [cx - 22, cy - 5],
        [cx + 22, cy - 5],
        [cx + 16, cy + 6],
        [cx - 16, cy + 6],
      ],
      '#0b1024'
    );
    g.fillStyle = dir > 0 ? '#b8f9ff' : '#ffaad5';
    g.fillRect(dir > 0 ? cx + 10 : cx - 18, cy - 2, 8, 4);
  }

  // Vertical glowing neon signs with Japanese kanji marks
  const signs: Array<[number, number, number, number, string, 'cyan' | 'magenta' | 'amber', string]> = [
    [68, 285, 58, 175, '#00e5ff', 'cyan', '波'],
    [156, 330, 50, 145, '#ff3c96', 'magenta', '麺'],
    [522, 265, 56, 180, '#ffc766', 'amber', '影'],
    [605, 345, 50, 140, '#00e5ff', 'cyan', '夜'],
  ];
  for (let s = 0; s < signs.length; s++) {
    const [sx, sy, sw, sh, col, gc, ch] = signs[s];
    const flicker = 0.8 + 0.2 * Math.sin(t * (7 + s * 2) + s * 3);
    glow(sx + sw / 2, sy + sh / 2, 88, gc, 0.42 * flicker);
    g.fillStyle = '#090c1e';
    g.fillRect(sx, sy, sw, sh);
    g.strokeStyle = col;
    g.lineWidth = 4;
    g.strokeRect(sx, sy, sw, sh);
    marks.push({
      x: sx + sw / 2,
      y: sy + sh * 0.5,
      s: 34,
      c: ch,
      a: 0.92 * flicker,
      color: col,
    });
  }

  // Rain-slicked street ground
  g.fillStyle = '#0c1026';
  g.fillRect(0, 690, W, 210);
  // Wet neon puddles reflecting signs
  for (let i = 0; i < 6; i++) {
    const px = 80 + i * 110;
    const col = i % 3 === 0 ? '#00e5ff' : i % 3 === 1 ? '#ff3c96' : '#ffc766';
    g.globalAlpha = 0.25 + 0.12 * Math.sin(t * 4 + i);
    g.fillStyle = col;
    g.fillRect(px - 28, 712 + (i % 2) * 32, 56 + Math.sin(t * 3 + i) * 10, 7);
  }
  g.globalAlpha = 1;

  // Noodle cart on the left with rising steam & warm amber awning
  const nx = 148;
  const ny = 615;
  lanternGlow(nx, ny - 10, 92, 0.65);
  shape(
    [
      [nx - 76, ny - 22],
      [nx + 76, ny - 22],
      [nx + 66, ny + 8],
      [nx - 66, ny + 8],
    ],
    '#c43b5a'
  );
  g.fillStyle = '#1f2342';
  g.fillRect(nx - 62, ny + 8, 124, 92);
  g.fillStyle = '#ffc766';
  g.fillRect(nx - 48, ny + 18, 96, 30);
  // Rising steam plumes from ramen pot
  for (let p = 0; p < 5; p++) {
    const st = ((t * 0.55 + p * 0.2) % 1);
    const sx = nx - 12 + p * 7 + Math.sin(t * 3 + p) * 12;
    const sy = ny - 26 - st * 85;
    g.globalAlpha = (1 - st) * 0.52;
    g.fillStyle = '#f2eef9';
    g.beginPath();
    g.arc(sx, sy, 6 + st * 9, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;

  // Pedestrians walking with umbrellas
  for (let u = 0; u < 3; u++) {
    const dir = u % 2 === 0 ? 1 : -1;
    const ux = ((t * (26 + u * 8) * dir + u * 240 + 1440) % 760) - 20;
    const uy = 682 + (u % 2) * 18;
    const bob = Math.abs(Math.sin(t * 5 + u)) * 3;
    shadow(ux, uy + 52, 22, 6, 0.5);
    g.fillStyle = '#070812';
    g.fillRect(ux - 8, uy - 12 - bob, 16, 62);
    // Umbrella canopy
    g.beginPath();
    g.arc(ux, uy - 24 - bob, 32, Math.PI, 0);
    g.closePath();
    g.fillStyle = u === 0 ? '#ff3c96' : u === 1 ? '#00e5ff' : '#ffc766';
    g.fill();
    line(ux, uy - 24 - bob, ux, uy + 4 - bob, '#e9e4d4', 2.5);
  }

  // Kage in neon-trimmed cyberpunk coat on right-center foreground
  const kx = 410;
  const ky = 640;
  const br = Math.sin(t * 1.8) * 2;
  shadow(kx, ky + 95, 58, 14, 0.72);
  glow(kx, ky + 20, 96, 'cyan', 0.32);

  // Coat silhouette with billowing hem
  const sway = Math.sin(t * 2.6) * 14;
  shape(
    [
      [kx - 28, ky - 42 + br],
      [kx + 28, ky - 42 + br],
      [kx + 46 + sway, ky + 88],
      [kx - 44 + sway * 0.4, ky + 88],
    ],
    '#050510'
  );
  // Glowing neon cyan coat trim + magenta collar
  line(kx - 28, ky - 42 + br, kx - 44 + sway * 0.4, ky + 88, '#00e5ff', 4);
  line(kx + 28, ky - 42 + br, kx + 46 + sway, ky + 88, '#ff3c96', 4);
  line(kx - 22, ky - 42 + br, kx + 22, ky - 42 + br, '#00e5ff', 5);
  // Katana glowing edge across back
  line(kx - 48, ky - 62, kx + 54, ky + 32, '#00e5ff', 5);
  line(kx - 48, ky - 62, kx + 54, ky + 32, '#e9fcff', 1.8);
  // Head + topknot
  g.fillStyle = '#050510';
  g.beginPath();
  g.ellipse(kx, ky - 68 + br, 20, 23, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.ellipse(kx + 4, ky - 96 + br, 9, 12, 0.45, 0, TAU);
  g.fill();

  // Slanted neon rain (42 crisp streaks)
  g.lineWidth = 1.8;
  for (let i = 0; i < 42; i++) {
    const rx = ((rnd(i * 11) * 820 - t * 90) % 820 + 820) % 820 - 40;
    const ry = ((rnd(i * 23) * 900 + t * 520) % 900);
    g.strokeStyle = i % 3 === 0 ? '#00e5ff' : i % 5 === 0 ? '#ff3c96' : '#8fb8ff';
    g.globalAlpha = 0.55;
    line(rx, ry, rx - 8, ry + 34, g.strokeStyle, 1.8);
  }
  g.globalAlpha = 1;
}

// CH 3 — Castle Siege: keep, ramparts, soldiers, catapults, flaming arrows, banners, fire
export function drawSiegeWorld(ctx: DrawCtx, t: number): void {
  const { g, shape, line, glow, lanternGlow, rnd } = ctx;
  g.fillStyle = '#140912';
  g.fillRect(-200, -200, 1120, 1300);

  // Smoky crimson-amber fire sky glow
  glow(360, 620, 480, 'crimson', 0.62);
  glow(520, 480, 280, 'amber', 0.36);

  // Crescent blood-amber moon peeking through smoke
  g.fillStyle = '#ffc766';
  g.globalAlpha = 0.85;
  g.beginPath();
  g.arc(145, 165, 42, 0, TAU);
  g.fill();
  g.fillStyle = '#140912';
  g.beginPath();
  g.arc(162, 155, 38, 0, TAU);
  g.fill();
  g.globalAlpha = 1;

  // Rocky hillside & fortified castle keep
  shape(
    [
      [150, 740],
      [210, 560],
      [510, 560],
      [590, 740],
    ],
    '#281822'
  );
  // Castle wall base
  g.fillStyle = '#3c2530';
  g.fillRect(215, 510, 290, 190);
  // Battlements
  for (let x = 215; x < 505; x += 36) {
    g.fillRect(x, 494, 22, 18);
  }
  // Tiered keep tower
  g.fillStyle = '#4a2d36';
  g.fillRect(265, 360, 190, 145);
  g.fillRect(295, 255, 130, 105);

  // Sweeping war-keep roofs with amber rim light
  const keepRoof = (y: number, half: number, rise: number) => {
    shape(
      [
        [360 - half, y],
        [360 + half, y],
        [360 + half * 0.55, y - rise],
        [360 - half * 0.55, y - rise],
      ],
      '#241928'
    );
    line(360 - half, y, 360 + half, y, '#ff8c33', 4);
  };
  keepRoof(370, 128, 38);
  keepRoof(265, 96, 42);
  // Burning embers on rooftop
  glow(360, 220, 74, 'crimson', 0.45 + 0.15 * Math.sin(t * 7));

  // Glowing castle windows
  for (const wx of [318, 360, 402]) {
    g.fillStyle = '#ffc766';
    g.fillRect(wx - 9, 412, 18, 34);
  }

  // Fluttering crimson war banners
  for (const bx of [240, 480]) {
    line(bx, 505, bx, 415, '#12080d', 6);
    const wave = Math.sin(t * 4.5 + bx) * 14;
    shape(
      [
        [bx, 418],
        [bx + 48, 426 + wave],
        [bx + 36, 446 + wave * 0.7],
        [bx + 50, 466 + wave],
        [bx, 462],
      ],
      '#c93126'
    );
  }

  // Foreground ground ridge
  shape(
    [
      [-20, 725],
      [200, 695],
      [480, 708],
      [740, 685],
      [740, 920],
      [-20, 920],
    ],
    '#140b12'
  );

  // Catapult on left ridge throwing glowing boulders
  const catX = 115;
  const catY = 702;
  const throwCycle = (t * 0.45) % 1;
  const armAngle = throwCycle < 0.2 ? -0.9 + throwCycle * 10 : Math.max(-0.9, 1.1 - (throwCycle - 0.2) * 3.2);
  line(catX - 28, catY, catX + 28, catY, '#4a2820', 8);
  line(catX, catY, catX + Math.sin(armAngle) * 58, catY - Math.cos(armAngle) * 58, '#6e3d28', 7);
  // Flying boulder arc
  if (throwCycle >= 0.12 && throwCycle < 0.88) {
    const u = (throwCycle - 0.12) / 0.76;
    const bx = catX + u * 285;
    const by = 640 - Math.sin(u * Math.PI) * 320 - u * 180;
    lanternGlow(bx, by, 44, 0.8);
    g.fillStyle = '#ff9c3b';
    g.beginPath();
    g.arc(bx, by, 10, 0, TAU);
    g.fill();
  }

  // Flaming arrow volleys arcing across the night sky
  for (let i = 0; i < 16; i++) {
    const u = ((t * 0.72 + rnd(i * 19)) % 1);
    const sx = 60 + rnd(i + 5) * 140 + u * 440;
    const sy = 670 - Math.sin(u * Math.PI) * (240 + rnd(i) * 160) - u * 140;
    const dx = 18;
    const dy = (u - 0.5) * 28;
    line(sx - dx, sy - dy, sx + dx * 0.5, sy + dy * 0.5, '#ff8c33', 3);
    g.fillStyle = '#ffe59c';
    g.beginPath();
    g.arc(sx + dx * 0.5, sy + dy * 0.5, 3.2, 0, TAU);
    g.fill();
  }

  // Marching silhouette spearmen in foreground
  for (let i = 0; i < 10; i++) {
    const sx = ((i * 68 + t * 18) % 690) + 15;
    const sy = 716 + (i % 2) * 16;
    const bob = Math.abs(Math.sin(t * 5 + i)) * 3;
    g.fillStyle = '#080409';
    g.fillRect(sx - 6, sy - 28 - bob, 12, 34);
    g.beginPath();
    g.arc(sx, sy - 35 - bob, 6, 0, TAU);
    g.fill();
    line(sx + 7, sy + 4, sx + 12, sy - 64 - bob, '#080409', 3);
  }

  // Kage standing commandingly on the castle rampart
  const kx = 360;
  const ky = 492;
  const br = Math.sin(t * 2) * 1.5;
  glow(kx, ky - 24, 62, 'amber', 0.42);
  shape(
    [
      [kx - 14, ky - 42 + br],
      [kx + 14, ky - 42 + br],
      [kx + 20, ky],
      [kx - 20, ky],
    ],
    '#05040f'
  );
  // Flowing war cape
  shape(
    [
      [kx + 8, ky - 38],
      [kx + 58 + Math.sin(t * 4.5) * 12, ky - 18],
      [kx + 46 + Math.sin(t * 5) * 10, ky + 4],
      [kx + 10, ky - 6],
    ],
    '#b83227'
  );
  g.fillStyle = '#05040f';
  g.beginPath();
  g.ellipse(kx, ky - 56 + br, 11, 13, 0, 0, TAU);
  g.fill();
  // Raised katana gleaming in firelight
  line(kx - 12, ky - 30, kx - 42, ky - 82, '#ffc766', 3.5);

  // Rising embers & sparks (34 dots)
  for (let i = 0; i < 34; i++) {
    const ex = (rnd(i * 7) * 720 + Math.sin(t * 2 + i) * 28 + 720) % 720;
    const ey = 860 - ((t * (55 + (i % 5) * 18) + rnd(i * 13) * 860) % 860);
    g.fillStyle = i % 3 === 0 ? '#ffe59c' : '#ff7b29';
    g.globalAlpha = 0.72;
    g.fillRect(ex, ey, i % 4 === 0 ? 4 : 3, i % 4 === 0 ? 4 : 3);
  }
  g.globalAlpha = 1;
}

// CH 4 — Cozy Castle Inside: fireplace, Kage reading (reused!), Kiku ghost, sleeping cat, rain on window
export function drawCozyCastleWorld(ctx: DrawCtx, t: number): void {
  const { g, shape, line, glow, lanternGlow, shadow, rnd } = ctx;
  g.fillStyle = '#140e18';
  g.fillRect(-200, -200, 1120, 1300);

  // Timber paneled walls & ceiling beams
  g.fillStyle = '#261a24';
  g.fillRect(0, 0, W, 690);
  for (let x = 0; x <= W; x += 120) {
    g.fillStyle = '#3a2422';
    g.fillRect(x, 0, 18, 690);
  }
  // Wooden floor planks
  g.fillStyle = '#3d251d';
  g.fillRect(0, 665, W, 240);
  for (let y = 695; y < 900; y += 36) {
    line(0, y, W, y, '#241410', 3);
  }

  // Tall arched rainy window on the left
  const winX = 165;
  const winY = 235;
  g.save();
  g.beginPath();
  g.moveTo(winX - 78, winY + 265);
  g.lineTo(winX - 78, winY + 60);
  g.arc(winX, winY + 60, 78, Math.PI, 0);
  g.lineTo(winX + 78, winY + 265);
  g.closePath();
  g.fillStyle = '#122247';
  g.fill();
  g.clip();
  // Distant moonlit cloud glow
  glow(winX, winY + 60, 95, 'cyan', 0.25);
  // Rain streaks streaming down the glass
  for (let r = 0; r < 24; r++) {
    const rx = winX - 72 + rnd(r * 17) * 144;
    const ry = winY - 20 + ((t * (120 + (r % 4) * 35) + rnd(r * 3) * 300) % 300);
    g.strokeStyle = '#9ec5ff';
    g.globalAlpha = 0.55;
    line(rx, ry, rx - 4, ry + 26, '#9ec5ff', 2);
  }
  g.globalAlpha = 1;
  g.restore();

  // Window mullions & stone frame
  g.strokeStyle = '#5c4138';
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(winX - 78, winY + 265);
  g.lineTo(winX - 78, winY + 60);
  g.arc(winX, winY + 60, 78, Math.PI, 0);
  g.lineTo(winX + 78, winY + 265);
  g.closePath();
  g.stroke();
  line(winX, winY - 18, winX, winY + 265, '#4a3128', 6);
  line(winX - 78, winY + 135, winX + 78, winY + 135, '#4a3128', 6);

  // Stone hearth fireplace on the right
  const fx = 545;
  const fy = 555;
  const flicker = 0.84 + 0.16 * Math.sin(t * 11) * Math.cos(t * 4.7);
  glow(fx, fy + 10, 290, 'amber', 0.52 * flicker);
  glow(360, 560, 260, 'amber', 0.25 * flicker);
  g.fillStyle = '#4c4654';
  g.fillRect(fx - 102, fy - 140, 204, 255);
  // Chimney mantle shelf
  g.fillStyle = '#6e4736';
  g.fillRect(fx - 118, fy - 152, 236, 20);
  // Hearth firebox
  g.beginPath();
  g.moveTo(fx - 66, fy + 115);
  g.lineTo(fx - 66, fy + 25);
  g.arc(fx, fy + 25, 66, Math.PI, 0);
  g.lineTo(fx + 66, fy + 115);
  g.closePath();
  g.fillStyle = '#1b0d0d';
  g.fill();
  // Firewood logs
  line(fx - 40, fy + 105, fx + 34, fy + 82, '#3d2214', 14);
  line(fx - 28, fy + 82, fx + 40, fy + 106, '#2b160c', 12);
  // Animated crackling hearth flames
  lanternGlow(fx, fy + 62, 86, 0.82 * flicker);
  for (let fl = -1; fl <= 1; fl++) {
    const fh = 58 + (fl === 0 ? 22 : 0) + Math.sin(t * 12 + fl * 2) * 11;
    shape(
      [
        [fx + fl * 22 - 22, fy + 94],
        [fx + fl * 22 + Math.sin(t * 9 + fl) * 6, fy + 94 - fh],
        [fx + fl * 22 + 22, fy + 94],
      ],
      fl === 0 ? '#ffc766' : '#ff6f28'
    );
  }
  shape(
    [
      [fx - 14, fy + 92],
      [fx, fy + 48 + Math.sin(t * 14) * 5],
      [fx + 14, fy + 92],
    ],
    '#fff4c9'
  );

  // Cozy rug on floor
  shape(
    [
      [140, 705],
      [580, 705],
      [620, 815],
      [100, 815],
    ],
    '#7a2f32'
  );
  shape(
    [
      [165, 718],
      [555, 718],
      [588, 800],
      [132, 800],
    ],
    '#9e3f3f'
  );

  // Wooden cushion chair + REUSED Cozy Kage reading & sipping tea!
  g.fillStyle = '#4f2c22';
  g.fillRect(285, 622, 130, 88);
  g.fillRect(280, 610, 140, 22);
  drawCozyKage(ctx, t, -10, 180, 1.38, 1);

  // Kiku gentle floating translucent ghost near the window
  const gx = 205 + Math.sin(t * 1.1) * 12;
  const gy = 395 + Math.sin(t * 2.2) * 16;
  glow(gx, gy, 76, 'cyan', 0.34);
  g.save();
  g.globalAlpha = 0.72 + 0.12 * Math.sin(t * 3);
  g.fillStyle = '#d9f2ff';
  g.beginPath();
  g.arc(gx, gy - 20, 24, Math.PI, 0);
  g.lineTo(gx + 24, gy + 36);
  g.quadraticCurveTo(gx + 12, gy + 24, gx, gy + 38);
  g.quadraticCurveTo(gx - 12, gy + 24, gx - 24, gy + 36);
  g.closePath();
  g.fill();
  // Cute quiet eyes & golden hair flower
  g.fillStyle = '#1b3556';
  g.fillRect(gx - 10, gy - 22, 4, 6);
  g.fillRect(gx + 6, gy - 22, 4, 6);
  g.fillStyle = '#ffc766';
  g.beginPath();
  g.arc(gx + 16, gy - 36, 6, 0, TAU);
  g.fill();
  g.restore();

  // Curled sleeping cat breathing softly by the fireplace
  const catX = 485;
  const catY = 746;
  const breathe = Math.sin(t * 2.2) * 2.6;
  shadow(catX, catY + 14, 38, 10, 0.45);
  g.fillStyle = '#241e2e';
  g.beginPath();
  g.ellipse(catX, catY, 32, 18 + breathe * 0.6, 0, 0, TAU);
  g.fill();
  // Head & ears
  g.beginPath();
  g.arc(catX - 24, catY - 8 + breathe * 0.4, 14, 0, TAU);
  g.fill();
  shape(
    [
      [catX - 36, catY - 16],
      [catX - 31, catY - 30],
      [catX - 23, catY - 18],
    ],
    '#241e2e'
  );
  shape(
    [
      [catX - 22, catY - 18],
      [catX - 14, catY - 30],
      [catX - 11, catY - 14],
    ],
    '#241e2e'
  );
  // Warm amber tail curl
  g.strokeStyle = '#3c324a';
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(catX + 12, catY + 8, 22, -0.3, 1.4);
  g.stroke();
  g.lineCap = 'butt';
}
