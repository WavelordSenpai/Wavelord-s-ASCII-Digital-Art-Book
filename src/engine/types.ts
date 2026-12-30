import type { SpriteBank } from './sprites';

export interface LanternMark {
  x: number;
  y: number;
  s: number;
  c: string;
  a: number;
  color?: string;
}

export interface CameraState {
  z: number;
  x: number;
  y: number;
}

export interface DrawCtx {
  g: CanvasRenderingContext2D;
  sprites: SpriteBank;
  marks: LanternMark[];
  cam: CameraState;
  shape: (pts: Array<[number, number]>, fill: string) => void;
  line: (x1: number, y1: number, x2: number, y2: number, c: string, w: number) => void;
  glow: (x: number, y: number, r: number, color: 'amber' | 'core' | 'cyan' | 'magenta' | 'crimson' | 'violet', a: number) => void;
  lanternGlow: (x: number, y: number, r: number, a: number) => void;
  shadow: (x: number, y: number, rx: number, ry: number, a: number) => void;
  stars: (t: number, count: number, maxY?: number, parallaxX?: number, color?: string) => void;
  ease: (a: number, b: number, t: number) => number;
  clamp: (v: number) => number;
  rnd: (n: number) => number;
}

export interface ChapterDef {
  id: number;
  short: string;
  title: string;
  dialogue: string;
  ticker: string[];
  accent: string;
  concept?: string;
  mood?: string;
  interaction?: string;
  sound?: string;
  backdrop?: [number, number, number];
}

export type BookPhase = 'open' | 'closing' | 'closed' | 'opening';

export interface EngineCallbacks {
  onFps?: (fps: number, cols: number) => void;
  onTicker?: (label: string, lineNum: number, progress: number, lines: string[], activeIdx: number, typedChars: number) => void;
  onDialogue?: (text: string, visibleChars: number) => void;
  onStateChange?: (isOpen: boolean, chapterId: number) => void;
  onTime?: (timeSec: number, durationSec: number, stageLabel: string) => void;
  onPhaseChange?: (phase: BookPhase, chapterId: number, title: string) => void;
  onContextLost?: (lost: boolean) => void;
}
