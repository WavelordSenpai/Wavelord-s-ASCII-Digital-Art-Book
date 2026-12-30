import * as THREE from 'three';

// Deterministic seeded pseudo-random helper (zero allocations)
export function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(v: number, lo = 0, hi = 1): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function smoothstep(a: number, b: number, t: number): number {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}

export interface HaloSpec {
  x: number;
  y: number;
  z: number;
  scale: number;
  color: number;
  opacity: number;
  birth: number;
  kind: 'lantern' | 'static' | 'flare' | 'pulse';
  phase?: number;
  riseSpeed?: number;
  riseMin?: number;
  riseMax?: number;
}

// Animation kinds consumed by the GLSL vertex shader
export const ANIM_KIND = {
  STATIC: 0,
  WATER: 1,
  SWAY: 2,
  FLOW: 3,
  LANTERN: 4,
  DRIFT: 5,
  ORBIT: 6,
  FLICKER: 7,
  PAGE_FAN: 8,
  TWINKLE: 9,
} as const;

export class PointBuilder {
  private pos: number[] = [];
  private norm: number[] = [];
  private col: number[] = [];
  private size: number[] = [];
  private glyph: number[] = [];
  private birth: number[] = [];
  private anim: number[] = [];
  private extra: number[] = []; // extra shader params (e.g. lantern minY/maxY/baseX/angle)
  public halos: HaloSpec[] = [];

  public get count(): number {
    return this.size.length;
  }

  public add(
    x: number,
    y: number,
    z: number,
    r: number,
    g: number,
    b: number,
    size: number,
    glyph: number,
    birth = 0,
    kind = 0,
    phase = 0,
    amp = 0,
    speed = 1,
    ex0 = 0,
    ex1 = 0,
    ex2 = 0,
    ex3 = 0,
    nx?: number,
    ny?: number,
    nz?: number
  ): void {
    this.pos.push(x, y, z);
    if (nx !== undefined && ny !== undefined && nz !== undefined) {
      const len = Math.hypot(nx, ny, nz) || 1;
      this.norm.push(nx / len, ny / len, nz / len);
    } else {
      const gx = x;
      const gy = Math.max(0.32, y * 0.25);
      const gz = z + 0.12;
      const len = Math.hypot(gx, gy, gz) || 1;
      this.norm.push(gx / len, gy / len, gz / len);
    }
    this.col.push(r, g, b);
    this.size.push(size);
    this.glyph.push(glyph);
    this.birth.push(birth);
    this.anim.push(kind, phase, amp, speed);
    this.extra.push(ex0, ex1, ex2, ex3);
  }

  public setLastNormal(nx: number, ny: number, nz: number): void {
    const idx = this.norm.length - 3;
    if (idx < 0) return;
    const len = Math.hypot(nx, ny, nz) || 1;
    this.norm[idx] = nx / len;
    this.norm[idx + 1] = ny / len;
    this.norm[idx + 2] = nz / len;
  }

  public addHex(
    x: number,
    y: number,
    z: number,
    hex: number,
    size: number,
    glyph: number,
    birth = 0,
    kind = 0,
    phase = 0,
    amp = 0,
    speed = 1,
    brightness = 1,
    ex0 = 0,
    ex1 = 0,
    ex2 = 0,
    ex3 = 0
  ): void {
    const r = (((hex >> 16) & 255) / 255) * brightness;
    const g = (((hex >> 8) & 255) / 255) * brightness;
    const b = ((hex & 255) / 255) * brightness;
    this.add(x, y, z, r, g, b, size, glyph, birth, kind, phase, amp, speed, ex0, ex1, ex2, ex3);
  }

  public addHalo(spec: HaloSpec): void {
    this.halos.push(spec);
  }

  public toGeometry(): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('aNormal', new THREE.Float32BufferAttribute(this.norm, 3));
    geo.setAttribute('aColor', new THREE.Float32BufferAttribute(this.col, 3));
    geo.setAttribute('aSize', new THREE.Float32BufferAttribute(this.size, 1));
    geo.setAttribute('aGlyph', new THREE.Float32BufferAttribute(this.glyph, 1));
    geo.setAttribute('aBirth', new THREE.Float32BufferAttribute(this.birth, 1));
    geo.setAttribute('aAnim', new THREE.Float32BufferAttribute(this.anim, 4));
    geo.setAttribute('aExtra', new THREE.Float32BufferAttribute(this.extra, 4));
    geo.computeBoundingSphere();
    return geo;
  }
}
