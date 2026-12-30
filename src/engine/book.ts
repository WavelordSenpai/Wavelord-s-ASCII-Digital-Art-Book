import { H, TAU, W, WATER_CLAMP_Y } from './config';
import type { DrawCtx } from './types';

// Preserved exact Claude leaf() & sheet() perspective math, scaled wide so closed book fills ~85% width
export function leaf(u: number, v: number, angle: number, open: number): [number, number] {
  const top = 590 + 140 * open;
  return [
    360 + Math.cos(angle) * u * (250 + 60 * v),
    top + v * (850 - top) - Math.sin(angle) * u * 190,
  ];
}

export function sheet(ctx: DrawCtx, angle: number, open: number, fill: string): void {
  ctx.shape(
    [
      leaf(0, 0, angle, open),
      leaf(1, 0, angle, open),
      leaf(1, 1, angle, open),
      leaf(0, 1, angle, open),
    ],
    fill
  );
}

// Preserved Claude binding() & pages() for the opening Temple sequence
export function binding(ctx: DrawCtx, t: number): void {
  const { g, line, shape, ease } = ctx;
  const open = ease(0.3, 4.2, t);
  const angle = open * Math.PI;
  sheet(ctx, 0, open, '#242a66');
  shape(
    [
      [360, 850],
      [670, 850],
      [665, 872],
      [360, 880],
    ],
    '#3a3f7a'
  );
  if (open > 0.05) {
    sheet(ctx, 0, open, '#6f685c');
    for (let i = 1; i < 9; i++) {
      const a = leaf(0.08, i / 9, 0, open);
      const b = leaf(0.9, i / 9, 0, open);
      line(a[0], a[1], b[0], b[1], '#b8ad8e', 3);
    }
  }
  sheet(ctx, angle, open, angle < Math.PI / 2 ? '#2b317c' : '#5d584f');
  if (angle < Math.PI / 2) {
    const o = leaf(0, 0, angle, open);
    const x = leaf(1, 0, angle, open);
    const y = leaf(0, 1, angle, open);
    g.save();
    g.transform(
      (x[0] - o[0]) / 100,
      (x[1] - o[1]) / 100,
      (y[0] - o[0]) / 100,
      (y[1] - o[1]) / 100,
      o[0],
      o[1]
    );
    g.strokeStyle = '#ffc766';
    g.lineWidth = 2.5;
    g.strokeRect(7, 6, 86, 88);
    g.fillStyle = '#ffc766';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '900 68px serif';
    g.fillText('波', 52, 52);
    g.restore();
  }
}

export function pages(ctx: DrawCtx, t: number): void {
  const { g, ease } = ctx;
  for (let k = 0; k < 7; k++) {
    const u = ease(3.6 + k * 0.45, 5.8 + k * 0.45, t);
    if (u <= 0 || u >= 1) continue;
    g.globalAlpha = 0.85;
    sheet(ctx, u * Math.PI, 1, `rgb(${206 - 150 * u},${194 - 60 * u},${160 + 60 * u})`);
    g.globalAlpha = 1;
  }
  const sea = ease(5.5, 9.5, t);
  if (sea <= 0) return;

  // WATER CLAMP FIX: strictly clip rising book sea below y=690
  g.save();
  g.beginPath();
  g.rect(-100, WATER_CLAMP_Y, W + 200, H - WATER_CLAMP_Y + 60);
  g.clip();
  for (let row = 0; row < 6; row++) {
    const base = 738 + row * 20;
    const half = 250 + row * 13;
    g.beginPath();
    g.moveTo(360 - half, base + 18);
    for (let x = -half; x <= half; x += 10) {
      const crest = Math.abs(Math.sin(x * 0.028 + row * 1.9 - t * 1.7));
      g.lineTo(360 + x, Math.max(WATER_CLAMP_Y + 2, base - sea * crest * (30 - row * 2)));
    }
    g.lineTo(360 + half, base + 18);
    g.closePath();
    g.globalAlpha = sea;
    g.fillStyle = row % 2 ? '#1d3f93' : '#2f62d9';
    g.fill();
    g.strokeStyle = '#9fb6e8';
    g.lineWidth = 3;
    g.stroke();
    g.globalAlpha = 1;
  }
  g.restore();
}

// Ornate full-width (85% of viewport) closed Living Book cover overlay
// Drawn crisp on the main canvas when closed or during the opening cover pull-away
export function drawOrnateCover(
  out: CanvasRenderingContext2D,
  w: number,
  h: number,
  sprites: DrawCtx['sprites'],
  timeSec: number,
  openProgress: number,
  hovered: boolean
): void {
  if (openProgress >= 1) return;
  const k = w / W;
  const alpha = 1 - Math.pow(openProgress, 1.8);
  const scaleX = 1 - openProgress * 0.25;
  const slideX = -openProgress * w * 0.45;
  const tiltY = -openProgress * h * 0.04;

  out.save();
  out.globalAlpha = alpha;

  // Soft ambient backdrop so cover stands out
  out.fillStyle = 'rgba(8, 10, 28, 0.78)';
  out.fillRect(0, 0, w, h);

  // Subtle twinkling corner stars behind the closed book
  for (let i = 0; i < 36; i++) {
    const sx = ((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1;
    const sy = ((Math.sin(i * 269.5 + 183.3) * 19283.73) % 1 + 1) % 1;
    const tw = 0.28 + 0.55 * Math.abs(Math.sin(timeSec * (0.9 + (i % 5) * 0.3) + i));
    out.fillStyle = `rgba(233, 228, 212, ${tw})`;
    const sz = i % 7 === 0 ? 3 : 2;
    out.fillRect(sx * w, sy * h, sz * k, sz * k);
  }

  // Book dimensions: ~85% width!
  const bw = W * 0.85 * k;
  const bh = H * 0.82 * k;
  const bx = (w - bw) / 2 + slideX;
  const by = (h - bh) / 2 + tiltY;

  out.translate(bx + bw / 2, by + bh / 2);
  out.scale(scaleX, 1);
  out.translate(-(bx + bw / 2), -(by + bh / 2));

  // Drop shadow under book
  out.globalAlpha = alpha * 0.8;
  out.drawImage(sprites.shadowEllipse, bx - 22 * k, by + bh - 26 * k, bw + 44 * k, 70 * k);
  out.globalAlpha = alpha;

  // Page edges on right and bottom
  const thick = 18 * k;
  out.fillStyle = '#cfc29e';
  out.beginPath();
  out.roundRect(bx + thick * 0.65, by + thick * 0.45, bw, bh, 12 * k);
  out.fill();
  out.strokeStyle = '#8b7e5b';
  out.lineWidth = 1.5 * k;
  for (let i = 1; i <= 4; i++) {
    const off = (i / 5) * thick * 0.65;
    out.beginPath();
    out.moveTo(bx + bw + off, by + 16 * k);
    out.lineTo(bx + bw + off, by + bh - 6 * k);
    out.stroke();
  }

  // Deep indigo leather cover
  out.save();
  out.beginPath();
  out.roundRect(bx, by, bw, bh, 12 * k);
  out.clip();

  out.fillStyle = '#171d4e';
  out.fillRect(bx, by, bw, bh);

  // Tile pre-rendered leather grain texture
  const pat = out.createPattern(sprites.leather, 'repeat');
  if (pat) {
    out.globalAlpha = alpha * 0.85;
    out.fillStyle = pat;
    out.fillRect(bx, by, bw, bh);
    out.globalAlpha = alpha;
  }

  // Spine ridge shading (subtle band on left)
  out.fillStyle = 'rgba(7, 9, 28, 0.55)';
  out.fillRect(bx, by, 34 * k, bh);
  out.fillStyle = 'rgba(255, 199, 102, 0.25)';
  out.fillRect(bx + 34 * k, by, 2.5 * k, bh);
  out.fillStyle = 'rgba(6, 8, 24, 0.35)';
  out.fillRect(bx + 37 * k, by, 5 * k, bh);

  // Ambient glow behind center 波 (cached sprite, NO gradient in loop)
  const glowPulse = 0.58 + 0.16 * Math.sin(timeSec * 1.8) + (hovered ? 0.16 : 0);
  out.globalAlpha = alpha * glowPulse;
  const gr = 270 * k;
  out.drawImage(sprites.glowLarge, bx + bw / 2 + 12 * k - gr, by + bh * 0.43 - gr, gr * 2, gr * 2);
  out.globalAlpha = alpha;

  // Gold double border
  const pad1 = 22 * k;
  const pad2 = 34 * k;
  out.strokeStyle = '#ffc766';
  out.lineWidth = 3.2 * k;
  out.strokeRect(bx + 24 * k + pad1, by + pad1, bw - 24 * k - pad1 * 2, bh - pad1 * 2);

  out.strokeStyle = 'rgba(255, 199, 102, 0.78)';
  out.lineWidth = 1.6 * k;
  out.strokeRect(bx + 24 * k + pad2, by + pad2, bw - 24 * k - pad2 * 2, bh - pad2 * 2);

  // Gold corner ornaments
  const corners: Array<[number, number, number, number]> = [
    [bx + 24 * k + pad2, by + pad2, 1, 1],
    [bx + bw - pad2, by + pad2, -1, 1],
    [bx + 24 * k + pad2, by + bh - pad2, 1, -1],
    [bx + bw - pad2, by + bh - pad2, -1, -1],
  ];
  out.strokeStyle = '#ffc766';
  out.lineWidth = 2.4 * k;
  for (const [cx, cy, dx, dy] of corners) {
    out.beginPath();
    out.moveTo(cx, cy + dy * 28 * k);
    out.arcTo(cx + dx * 28 * k, cy + dy * 28 * k, cx + dx * 28 * k, cy, 10 * k);
    out.stroke();
    out.fillStyle = '#ffc766';
    out.beginPath();
    out.arc(cx + dx * 12 * k, cy + dy * 12 * k, 3.2 * k, 0, TAU);
    out.fill();
  }

  // Gold wave pattern around top & bottom edges inside the border
  out.strokeStyle = 'rgba(255, 199, 102, 0.65)';
  out.lineWidth = 2 * k;
  const waveLeft = bx + 24 * k + pad2 + 26 * k;
  const waveRight = bx + bw - pad2 - 26 * k;
  for (const wy of [by + pad2 + 22 * k, by + bh - pad2 - 22 * k]) {
    out.beginPath();
    for (let x = waveLeft; x <= waveRight; x += 6 * k) {
      const yOff = Math.sin((x - waveLeft) / (13 * k)) * 5.5 * k;
      if (x === waveLeft) out.moveTo(x, wy + yOff);
      else out.lineTo(x, wy + yOff);
    }
    out.stroke();
  }

  // Vertical gold wave scallops on sides
  for (const wx of [bx + 24 * k + pad2 + 16 * k, bx + bw - pad2 - 16 * k]) {
    out.beginPath();
    for (let y = by + pad2 + 42 * k; y <= by + bh - pad2 - 42 * k; y += 8 * k) {
      const xOff = Math.sin(y / (15 * k)) * 4.5 * k;
      if (y === by + pad2 + 42 * k) out.moveTo(wx + xOff, y);
      else out.lineTo(wx + xOff, y);
    }
    out.stroke();
  }

  const centerX = bx + bw / 2 + 12 * k;

  // Huge gold 波 in center with shimmer
  const shimmer = 0.5 + 0.5 * Math.sin(timeSec * (hovered ? 4.2 : 1.7));
  out.save();
  out.textAlign = 'center';
  out.textBaseline = 'middle';
  out.font = `900 ${215 * k}px serif`;

  // Dark carved shadow
  out.fillStyle = 'rgba(8, 10, 30, 0.72)';
  out.fillText('波', centerX + 4 * k, by + bh * 0.43 + 5 * k);

  // Shimmering gold foil fill
  out.fillStyle = shimmer > 0.65 && hovered ? '#ffe59c' : shimmer > 0.78 ? '#ffd985' : '#ffc766';
  out.fillText('波', centerX, by + bh * 0.43);

  // Specular foil sweep glint across kanji
  out.strokeStyle = `rgba(255, 248, 214, ${hovered ? 0.55 : 0.25 + 0.2 * shimmer})`;
  out.lineWidth = 2.2 * k;
  out.strokeText('波', centerX, by + bh * 0.43);
  out.restore();

  // Meaning label underneath 波 (explicitly "NAMI - WAVE")
  out.textAlign = 'center';
  out.textBaseline = 'middle';
  out.fillStyle = '#ffe2a3';
  out.font = `700 ${19 * k}px ui-monospace, Menlo, Consolas, monospace`;
  out.fillText('N A M I  ·  W A V E', centerX, by + bh * 0.595);

  // Decorative hairline rule
  out.strokeStyle = 'rgba(255, 199, 102, 0.55)';
  out.lineWidth = 1.5 * k;
  out.beginPath();
  out.moveTo(centerX - 110 * k, by + bh * 0.635);
  out.lineTo(centerX + 110 * k, by + bh * 0.635);
  out.stroke();

  // Title: WAVE LORD'S WORLDS
  out.fillStyle = '#ffc766';
  out.font = `900 ${34 * k}px Georgia, "Times New Roman", serif`;
  out.fillText("WAVE LORD'S WORLDS", centerX, by + bh * 0.705);

  // Subtitle: The Living Book
  out.fillStyle = '#e9e4d4';
  out.font = `italic 500 ${21 * k}px Georgia, "Times New Roman", serif`;
  out.fillText('The Living Book', centerX, by + bh * 0.76);

  // Crimson wax seal with white 波
  const sealX = centerX;
  const sealY = by + bh * 0.845;
  const sealR = 28 * k;
  out.fillStyle = 'rgba(8, 6, 18, 0.55)';
  out.beginPath();
  out.arc(sealX + 2 * k, sealY + 3 * k, sealR + 2 * k, 0, TAU);
  out.fill();

  out.fillStyle = '#9e1f24';
  out.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const rad = sealR * (i % 2 === 0 ? 1.02 : 0.94);
    const px = sealX + Math.cos(a) * rad;
    const py = sealY + Math.sin(a) * rad;
    if (i === 0) out.moveTo(px, py);
    else out.lineTo(px, py);
  }
  out.closePath();
  out.fill();

  out.strokeStyle = '#6c1216';
  out.lineWidth = 2 * k;
  out.beginPath();
  out.arc(sealX, sealY, sealR * 0.76, 0, TAU);
  out.stroke();

  out.fillStyle = '#fff3e6';
  out.font = `900 ${26 * k}px serif`;
  out.fillText('波', sealX, sealY + 1 * k);

  out.restore(); // end clip

  // Gold cover outer stroke
  out.strokeStyle = 'rgba(255, 199, 102, 0.65)';
  out.lineWidth = 2 * k;
  out.beginPath();
  out.roundRect(bx, by, bw, bh, 12 * k);
  out.stroke();

  // Gold bookmark ribbon swaying gracefully from bottom center-right
  const ribX = bx + bw * 0.72;
  const ribTop = by + bh - 4 * k;
  const sway1 = Math.sin(timeSec * 2.1) * 9 * k;
  const sway2 = Math.sin(timeSec * 2.1 - 0.8) * 16 * k;
  out.fillStyle = '#d99e32';
  out.beginPath();
  out.moveTo(ribX - 9 * k, ribTop);
  out.lineTo(ribX + 9 * k, ribTop);
  out.quadraticCurveTo(ribX + 9 * k + sway1, ribTop + 34 * k, ribX + 10 * k + sway2, ribTop + 68 * k);
  out.lineTo(ribX + sway2, ribTop + 56 * k);
  out.lineTo(ribX - 10 * k + sway2, ribTop + 68 * k);
  out.quadraticCurveTo(ribX - 9 * k + sway1, ribTop + 34 * k, ribX - 9 * k, ribTop);
  out.closePath();
  out.fill();
  out.strokeStyle = '#ffe59c';
  out.lineWidth = 1.2 * k;
  out.stroke();

  out.restore();
}
