import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CHAPTERS } from '../engine/chapters';
import type { BookPhase, EngineCallbacks } from '../engine/types';
import {
  createContactShadowTexture,
  createGlyphAtlasTexture,
  createHaloTexture,
  createStarFlareTexture,
} from './atlas';
import { AnimatedBookRig } from './bookRig';
import { type HaloSpec } from './pointCloud';
import { createAsciiPointMaterial } from './shader';
import { SolidBuilder } from './solidLayer';
import { soundEngine } from './soundFx';
import { buildCastleSiegeScene3 } from './worldCastleSiege3d';
import { buildNeoKyotoScene2 } from './worldNeoKyoto3d';
import { buildWaveTemple3D, type BuiltWorld3D } from './worldsTemple3d';

interface LiveHalo {
  sprite: THREE.Sprite;
  spec: HaloSpec;
}

const CLOSE_DURATION = 1.0;
const OPEN_DURATION = 1.0;

const SCENE_CONFIG: Record<
  1 | 2 | 3,
  {
    title: string;
    duration: number;
    stages: Array<{ at: number; label: string }>;
    backdrop: [number, number, number];
    camPos: [number, number, number];
    camTarget: [number, number, number];
  }
> = {
  1: {
    title: 'Scene 1 — The Wave Temple',
    duration: 8.5,
    stages: [
      { at: 0.0, label: 'book() · Open Living Pages' },
      { at: 1.1, label: 'basin() · Sapphire Wave Pool' },
      { at: 1.8, label: 'moss() · Patina Stone & Blossoms' },
      { at: 2.6, label: 'torii() · Bronze & Vermilion Gate' },
      { at: 3.0, label: 'tower() · Woven Sanctuary & Vines' },
      { at: 4.1, label: 'arch() · Glowing Balcony Window' },
      { at: 4.9, label: 'roof() · Fluted Cobalt & Gold Spire' },
      { at: 6.0, label: 'kage() · Kage & Golden Waterfall Cape' },
      { at: 6.8, label: 'lanterns() · Rising Paper Lanterns' },
    ],
    backdrop: [0x04030c, 0x20103a, 0x04030c],
    camPos: [1.9, 4.35, 11.1],
    camTarget: [0.0, 2.75, 0.0],
  },
  2: {
    title: 'Scene 2 — Neo Kyoto Cyberpunk',
    duration: 3.0,
    stages: [
      { at: 0.0, label: 'book() · Open Living Pages' },
      { at: 0.25, label: 'street() · Neon Puddles & Alley' },
      { at: 0.55, label: 'tower() · Cyber Pagoda & 波 Crest' },
      { at: 1.0, label: 'cart() · Steaming Ramen Noodle Cart' },
      { at: 1.32, label: 'person() · Defined Traveler & Umbrella' },
      { at: 1.68, label: 'skyline() · Hover-Craft & Neon Rain' },
    ],
    backdrop: [0x03030d, 0x150b32, 0x020209],
    camPos: [2.2, 4.5, 10.9],
    camTarget: [0.0, 2.25, 0.0],
  },
  3: {
    title: 'Scene 3 — Castle Siege',
    duration: 3.0,
    stages: [
      { at: 0.0, label: 'book() · Open Living Pages' },
      { at: 0.22, label: 'hill() · Patina Stone Battlement' },
      { at: 0.48, label: 'keep() · Fortress Keep & 炎 Crest' },
      { at: 1.08, label: 'catapult() · Siege Engine & Boulder' },
      { at: 1.35, label: 'defender() · Samurai Kabuto & Spear' },
      { at: 1.65, label: 'volley() · Fire Arc & Rising Embers' },
    ],
    backdrop: [0x0b0308, 0x2f1014, 0x060204],
    camPos: [2.1, 4.45, 11.2],
    camTarget: [0.0, 2.25, 0.0],
  },
};

function getStageLabel(chapterId: 1 | 2 | 3, t: number): string {
  const stages = SCENE_CONFIG[chapterId].stages;
  let label = stages[0].label;
  for (let i = 0; i < stages.length; i++) {
    if (t >= stages[i].at) {
      label = stages[i].label;
    }
  }
  return label;
}

const isSoftwareGl = ((): boolean => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

// Pre-allocated vectors/raycaster outside animation loop (zero GC)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();
const _dominoPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.5);
const _dominoHit = new THREE.Vector3();

export class SceneEngine3D {
  private mount: HTMLElement;
  private callbacks: EngineCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private resizeObserver: ResizeObserver | null = null;

  private atlasTex: THREE.CanvasTexture;
  private haloTex: THREE.CanvasTexture;
  private flareTex: THREE.CanvasTexture;
  private shadowTex: THREE.CanvasTexture;
  private pointMat: THREE.ShaderMaterial;
  private bookRig: AnimatedBookRig;

  private activeGroup = new THREE.Group();
  private activePoints: THREE.Points | null = null;
  private activeSolid: SolidBuilder | null = null;
  private solidBaseRotX: number[] = [];
  private solidBaseOpacity: number[] = [];
  private activeHalos: LiveHalo[] = [];
  private actionTapCount = 0;
  private backdropMat: THREE.ShaderMaterial;

  private rafId = 0;
  private timerId = 0;
  private destroyed = false;

  private chapterId: 1 | 2 | 3 = 3;
  private bookPhase: BookPhase = 'opening';
  private phaseElapsed = 0;
  private queuedChapterId: 1 | 2 | 3 | null = null;
  private closeSoundPlayed = false;
  private openSoundPlayed = false;

  private density = 135;
  private effectiveDensity = 135;
  private glyphScale = 1.05;
  private buildT = 0;
  private paused = false;
  private elapsedSec = 0;
  private lastTickMs = performance.now();
  private lastEmittedTime = -1;

  private pointerDownX = 0;
  private pointerDownY = 0;
  private dominoTimeSec = -10;
  private dominoOriginX = 0;
  private dominoOriginZ = 0;

  private cameraTransitionActive = false;
  private fpsFrames = 0;
  private lastFpsMs = performance.now();
  private lastQualityAdjustMs = performance.now() + 2000;
  private fps = 60;
  private lastDialogueLen = -1;

  constructor(mount: HTMLElement, callbacks: EngineCallbacks, initialScene: 1 | 2 | 3 = 3) {
    this.mount = mount;
    this.callbacks = callbacks;
    this.chapterId = initialScene;

    const width = Math.max(200, mount.clientWidth || window.innerWidth || 640);
    const height = Math.max(200, mount.clientHeight || window.innerHeight || 520);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.setClearColor(0x05040f, 1);
    const pr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.touchAction = 'none';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    mount.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x07061a, 0.028);

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
    const cfg = SCENE_CONFIG[this.chapterId];
    this.camera.position.set(...cfg.camPos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.enableRotate = true;
    this.controls.enableZoom = true;
    this.controls.enablePan = false;
    this.controls.rotateSpeed = 0.88;
    this.controls.zoomSpeed = 0.95;
    this.controls.minDistance = 2.6;
    this.controls.maxDistance = 22.0;
    this.controls.minPolarAngle = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.68;
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    this.controls.target.set(...cfg.camTarget);
    this.controls.update();

    this.controls.addEventListener('start', () => {
      this.cameraTransitionActive = false;
    });

    this.backdropMat = new THREE.ShaderMaterial({
      uniforms: {
        uTop: { value: new THREE.Color(cfg.backdrop[0]) },
        uMid: { value: new THREE.Color(cfg.backdrop[1]) },
        uBottom: { value: new THREE.Color(cfg.backdrop[2]) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBottom;
        varying vec3 vDir;
        void main() {
          float h = vDir.y * 0.5 + 0.5;
          vec3 col = mix(uBottom, uMid, smoothstep(0.22, 0.56, h));
          col = mix(col, uTop, smoothstep(0.56, 0.92, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(32, 24, 16), this.backdropMat);
    this.scene.add(dome);

    this.atlasTex = createGlyphAtlasTexture();
    this.haloTex = createHaloTexture();
    this.flareTex = createStarFlareTexture();
    this.shadowTex = createContactShadowTexture();
    this.pointMat = createAsciiPointMaterial(this.atlasTex);
    this.pointMat.uniforms.uPixelRatio.value = pr;
    this.applyScaleAndDensity();

    this.bookRig = new AnimatedBookRig(this.atlasTex, this.haloTex, this.shadowTex);
    this.scene.add(this.bookRig.root);
    this.scene.add(this.activeGroup);

    // Prepare initial scene behind closed animated cover and immediately open book (1s open -> 2s grow!)
    this.mountScene(this.chapterId);
    this.bookPhase = 'opening';
    this.phaseElapsed = 0;
    this.openSoundPlayed = false;
    this.activeGroup.visible = false;
    this.emitPhase();
    this.emitTime(true);

    if (!isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);
    window.addEventListener('resize', this.handleResize);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(mount);
    }
    this.lastTickMs = performance.now();
    this.tick();
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onContextLost?.(true);
  };

  private handleContextRestored = (): void => {
    this.callbacks.onContextLost?.(false);
    this.handleResize();
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.pointerDownX = e.clientX;
    this.pointerDownY = e.clientY;
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (Math.hypot(e.clientX - this.pointerDownX, e.clientY - this.pointerDownY) > 6) return;
    if (this.bookPhase === 'closed') {
      this.openBook();
      return;
    }
    if (this.bookPhase !== 'open') return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    _pointerNdc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    _raycaster.setFromCamera(_pointerNdc, this.camera);
    const hit = _raycaster.ray.intersectPlane(_dominoPlane, _dominoHit);
    if (!hit) _dominoHit.set(0, 0.5, 0);

    this.dominoOriginX = THREE.MathUtils.clamp(_dominoHit.x, -4.5, 4.5);
    this.dominoOriginZ = THREE.MathUtils.clamp(_dominoHit.z, -4.5, 4.5);
    this.actionTapCount++;
    soundEngine.playForScene(this.chapterId, this.actionTapCount);
    this.dominoTimeSec = this.elapsedSec;
    this.pointMat.uniforms.uDominoOrigin.value.set(this.dominoOriginX, 0.5, this.dominoOriginZ);
    this.pointMat.uniforms.uDominoTime.value = this.elapsedSec;
  };

  public triggerWavePulse(): void {
    if (this.bookPhase !== 'open') return;
    this.actionTapCount++;
    soundEngine.playForScene(this.chapterId, this.actionTapCount);
    this.dominoOriginX = 0;
    this.dominoOriginZ = 0;
    this.dominoTimeSec = this.elapsedSec;
    this.pointMat.uniforms.uDominoOrigin.value.set(0, 0.5, 0);
    this.pointMat.uniforms.uDominoTime.value = this.elapsedSec;
  }

  public setMuted(muted: boolean): void {
    soundEngine.muted = muted;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public seekTo(sec: number): void {
    const dur = SCENE_CONFIG[this.chapterId].duration;
    this.buildT = THREE.MathUtils.clamp(sec, 0, dur);
    if (this.bookPhase !== 'open') {
      this.bookPhase = 'open';
      this.activeGroup.visible = true;
      this.activeGroup.scale.set(1, 1, 1);
      this.activeGroup.position.set(0, 0, 0);
      this.setSceneOpacity(1.0);
      this.bookRig.update(0, 0, 0, 0, 0, this.elapsedSec);
      this.emitPhase();
    }
    this.lastEmittedTime = -1;
    this.emitTime(true);
  }

  public setGlyphScale(scale: number): void {
    this.glyphScale = THREE.MathUtils.clamp(scale, 0.65, 1.6);
    this.density = Math.round(70 + ((this.glyphScale - 0.65) / 0.95) * 140);
    this.effectiveDensity = this.density;
    this.lastQualityAdjustMs = performance.now() + 1500;
    this.applyScaleAndDensity();
  }

  public setDensity(val: number): void {
    this.density = Math.max(60, Math.min(220, val));
    this.effectiveDensity = this.density;
    this.glyphScale = 0.65 + ((this.density - 60) / 160) * 0.95;
    this.lastQualityAdjustMs = performance.now() + 1500;
    this.applyScaleAndDensity();
  }

  private applyScaleAndDensity(): void {
    this.pointMat.uniforms.uPointScale.value = 0.72 + this.glyphScale * 0.42;
    this.pointMat.uniforms.uDensityRatio.value = Math.min(1.0, this.effectiveDensity / 120);
  }

  private setSceneOpacity(alpha: number): void {
    this.pointMat.uniforms.uOpacity.value = alpha;
    if (this.activeSolid) {
      for (let i = 0; i < this.activeSolid.parts.length; i++) {
        const mat = this.activeSolid.parts[i].mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = (this.solidBaseOpacity[i] ?? 0.9) * alpha;
      }
    }
  }

  public closeBook(): void {
    if (this.bookPhase === 'closed' || this.bookPhase === 'closing') return;
    this.queuedChapterId = null;
    this.bookPhase = 'closing';
    this.phaseElapsed = 0;
    this.closeSoundPlayed = false;
    this.paused = false;
    // Gently pull camera to slightly elevated 3/4 view to admire closing cover & gold seal
    _camGoalPos.set(0.5, 6.2, 7.6);
    _camGoalTarget.set(0.0, 0.25, 0.0);
    this.cameraTransitionActive = true;
    this.emitPhase();
  }

  public openBook(targetScene?: 1 | 2 | 3): void {
    const nextId = targetScene ?? this.chapterId;
    if (this.bookPhase === 'open' && nextId === this.chapterId) {
      this.replay();
      return;
    }
    if (this.bookPhase === 'closed') {
      if (nextId !== this.chapterId) {
        this.chapterId = nextId;
        this.mountScene(nextId);
      } else {
        this.buildT = 0;
      }
      this.bookPhase = 'opening';
      this.phaseElapsed = 0;
      this.openSoundPlayed = false;
      this.paused = false;
      this.activeGroup.visible = false;
      this.setCameraGoalForChapter(this.chapterId);
      this.emitPhase();
      this.emitTime(true);
      return;
    }
    // Currently open/opening/closing: close first (1s), then open into target scene (1s), then grow (2s)!
    this.queuedChapterId = nextId;
    if (this.bookPhase !== 'closing') {
      this.bookPhase = 'closing';
      this.phaseElapsed = 0;
      this.closeSoundPlayed = false;
      this.paused = false;
      this.emitPhase();
    }
  }

  public goToNextScene(): void {
    const nextId: 1 | 2 | 3 = this.chapterId === 1 ? 2 : this.chapterId === 2 ? 3 : 1;
    this.openBook(nextId);
  }

  public goToPrevScene(): void {
    const prevId: 1 | 2 | 3 = this.chapterId === 1 ? 3 : this.chapterId === 2 ? 1 : 2;
    this.openBook(prevId);
  }

  public replay(): void {
    this.paused = false;
    this.buildT = 0;
    this.dominoTimeSec = -10;
    this.pointMat.uniforms.uDominoTime.value = -10;
    this.lastDialogueLen = -1;
    if (this.bookPhase !== 'open') {
      this.openBook(this.chapterId);
    } else {
      this.emitTime(true);
    }
  }

  public resetView(): void {
    if (this.bookPhase === 'closed') {
      _camGoalPos.set(0.5, 6.2, 7.6);
      _camGoalTarget.set(0.0, 0.25, 0.0);
      this.cameraTransitionActive = true;
    } else {
      this.setCameraGoalForChapter(this.chapterId);
    }
  }

  private setCameraGoalForChapter(id: 1 | 2 | 3): void {
    const cfg = SCENE_CONFIG[id];
    _camGoalPos.set(...cfg.camPos);
    _camGoalTarget.set(...cfg.camTarget);
    this.cameraTransitionActive = true;
  }

  private handleResize = (): void => {
    const w = Math.max(200, this.mount.clientWidth || window.innerWidth || 640);
    const h = Math.max(200, this.mount.clientHeight || window.innerHeight || 520);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    const pr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(pr);
    this.pointMat.uniforms.uPixelRatio.value = pr;
  };

  private clearActiveGroup(): void {
    if (this.activeSolid) {
      this.activeSolid.dispose();
      this.activeGroup.remove(this.activeSolid.group);
      this.activeSolid = null;
      this.solidBaseRotX = [];
      this.solidBaseOpacity = [];
    }
    if (this.activePoints) {
      this.activePoints.geometry.dispose();
      this.activeGroup.remove(this.activePoints);
      this.activePoints = null;
    }
    for (const h of this.activeHalos) {
      h.sprite.material.dispose();
      this.activeGroup.remove(h.sprite);
    }
    this.activeHalos = [];
  }

  private mountScene(id: 1 | 2 | 3): void {
    const world: BuiltWorld3D =
      id === 1
        ? buildWaveTemple3D(this.shadowTex)
        : id === 2
        ? buildNeoKyotoScene2(this.shadowTex)
        : buildCastleSiegeScene3(this.shadowTex);
    this.clearActiveGroup();

    this.activeSolid = world.sb;
    this.solidBaseRotX = world.sb.parts.map((p) => p.mesh.rotation.x);
    this.solidBaseOpacity = world.sb.parts.map((p) => (p.mesh.material as THREE.MeshBasicMaterial).opacity);
    world.sb.group.renderOrder = 0;
    world.sb.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.renderOrder = 0;
        const mat = obj.material;
        if (mat instanceof THREE.MeshBasicMaterial) {
          mat.polygonOffset = true;
          mat.polygonOffsetFactor = 1;
          mat.polygonOffsetUnits = 1;
        }
      }
    });
    this.activeGroup.add(world.sb.group);

    const geo = world.pb.toGeometry();
    const pts = new THREE.Points(geo, this.pointMat);
    pts.frustumCulled = false;
    pts.renderOrder = 1;
    this.activePoints = pts;
    this.activeGroup.add(pts);

    for (const spec of world.pb.halos) {
      const mat = new THREE.SpriteMaterial({
        map: spec.kind === 'flare' ? this.flareTex : this.haloTex,
        color: spec.color,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(spec.x, spec.y, spec.z);
      sprite.scale.set(spec.scale, spec.scale, 1);
      sprite.renderOrder = 2;
      this.activeGroup.add(sprite);
      this.activeHalos.push({ sprite, spec });
    }

    const [top, mid, bot] = SCENE_CONFIG[id].backdrop;
    this.backdropMat.uniforms.uTop.value.setHex(top);
    this.backdropMat.uniforms.uMid.value.setHex(mid);
    this.backdropMat.uniforms.uBottom.value.setHex(bot);

    this.buildT = 0;
    this.dominoTimeSec = -10;
    this.actionTapCount = 0;
    this.pointMat.uniforms.uDominoTime.value = -10;
    this.lastDialogueLen = -1;
    this.activeGroup.scale.set(1, 1, 1);
    this.activeGroup.position.set(0, 0, 0);
  }

  private emitPhase(): void {
    this.callbacks.onStateChange?.(this.bookPhase === 'open', this.chapterId);
    this.callbacks.onPhaseChange?.(this.bookPhase, this.chapterId, SCENE_CONFIG[this.chapterId].title);
  }

  private emitDialogue(buildT: number): void {
    const ch = CHAPTERS[this.chapterId];
    if (!ch) return;
    const text = ch.dialogue;
    const visible = Math.min(text.length, Math.floor(buildT * 28));
    if (visible === this.lastDialogueLen) return;
    this.lastDialogueLen = visible;
    this.callbacks.onDialogue?.(text, visible);
  }

  private emitTime(force = false): void {
    const dur = SCENE_CONFIG[this.chapterId].duration;
    const shownT = Math.min(this.buildT, dur);
    if (!force && Math.abs(shownT - this.lastEmittedTime) < 0.04) return;
    this.lastEmittedTime = shownT;
    this.callbacks.onTime?.(shownT, dur, getStageLabel(this.chapterId, shownT));
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      this.timerId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (this.destroyed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.timerId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.timerId = window.setTimeout(cb, 80);
      }
    };
    this.timerId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.destroyed) return;
    const now = performance.now();
    const delta = Math.min(0.05, Math.max(0.001, (now - this.lastTickMs) / 1000));
    this.lastTickMs = now;
    this.elapsedSec += delta;

    const dur = SCENE_CONFIG[this.chapterId].duration;

    // 1. Update book close / open / world grow phase machine
    if (this.bookPhase === 'closing') {
      this.phaseElapsed += delta;
      const p = THREE.MathUtils.clamp(this.phaseElapsed / CLOSE_DURATION, 0, 1);

      // Fold active diorama smoothly down into book spine during 0.0..0.44s
      const collapse = THREE.MathUtils.smoothstep(p, 0.0, 0.44);
      const sceneFade = 1.0 - THREE.MathUtils.smoothstep(p, 0.16, 0.42);
      this.activeGroup.visible = sceneFade > 0.01;
      this.activeGroup.scale.set(1, Math.max(0.04, 1 - collapse * 0.96), 1);
      this.activeGroup.position.set(0, collapse * 0.14, 0);
      this.setSceneOpacity(sceneFade);

      // Crossfade hinged AnimatedBookRig IN during 0.04..0.24s, then swing shut 0.32..0.90s
      const rigFade = THREE.MathUtils.smoothstep(p, 0.04, 0.24);
      const fold = THREE.MathUtils.smoothstep(p, 0.32, 0.9);
      const liftY = Math.sin(THREE.MathUtils.smoothstep(p, 0.3, 1.0) * Math.PI) * 0.55;
      const spinY = THREE.MathUtils.smoothstep(p, 0.45, 1.0) * 0.28;
      const sealClick = Math.exp(-Math.pow((p - 0.88) / 0.07, 2));
      this.bookRig.update(fold, rigFade, liftY, spinY, sealClick, this.elapsedSec);

      if (!this.closeSoundPlayed && p >= 0.82) {
        this.closeSoundPlayed = true;
        soundEngine.playBookClose();
      }

      if (p >= 1.0) {
        if (this.queuedChapterId !== null) {
          this.chapterId = this.queuedChapterId;
          this.queuedChapterId = null;
          this.mountScene(this.chapterId);
          this.bookPhase = 'opening';
          this.phaseElapsed = 0;
          this.openSoundPlayed = false;
          this.activeGroup.visible = false;
          this.setCameraGoalForChapter(this.chapterId);
          this.emitPhase();
          this.emitTime(true);
        } else {
          this.bookPhase = 'closed';
          this.phaseElapsed = 0;
          this.activeGroup.visible = false;
          this.emitPhase();
        }
      }
    } else if (this.bookPhase === 'closed') {
      this.activeGroup.visible = false;
      const breath = Math.sin(this.elapsedSec * 1.35) * 0.08;
      const gentleSpin = 0.28 + Math.sin(this.elapsedSec * 0.6) * 0.14;
      const sealShimmer = 0.18 * (0.5 + 0.5 * Math.sin(this.elapsedSec * 2.4));
      this.bookRig.update(1.0, 1.0, breath, gentleSpin, sealShimmer, this.elapsedSec);
    } else if (this.bookPhase === 'opening') {
      this.phaseElapsed += delta;
      const p = THREE.MathUtils.clamp(this.phaseElapsed / OPEN_DURATION, 0, 1);

      if (!this.openSoundPlayed && p >= 0.02) {
        this.openSoundPlayed = true;
        soundEngine.playBookOpen();
      }

      // Swing cover open 180° cleanly (0.04..0.72s) while fanning curled pages
      const fold = 1.0 - THREE.MathUtils.smoothstep(p, 0.04, 0.72);
      const liftY = Math.sin(THREE.MathUtils.smoothstep(p, 0.0, 0.72) * Math.PI) * 0.45;
      const spinY = (1.0 - THREE.MathUtils.smoothstep(p, 0.0, 0.65)) * 0.28;
      const sealClick = Math.exp(-Math.pow((p - 0.08) / 0.07, 2));
      const rigFade = 1.0 - THREE.MathUtils.smoothstep(p, 0.8, 1.0);
      this.bookRig.update(fold, rigFade, liftY, spinY, sealClick, this.elapsedSec);

      // Reveal open scene seamlessly as cover lands flat (0.68..0.92s)
      const sceneFade = THREE.MathUtils.smoothstep(p, 0.68, 0.92);
      this.activeGroup.visible = sceneFade > 0.01;
      this.activeGroup.scale.set(1, 1, 1);
      this.activeGroup.position.set(0, 0, 0);
      this.setSceneOpacity(sceneFade);

      if (p >= 1.0) {
        this.bookPhase = 'open';
        this.phaseElapsed = 0;
        this.activeGroup.visible = true;
        this.setSceneOpacity(1.0);
        this.bookRig.update(0, 0, 0, 0, 0, this.elapsedSec);
        this.emitPhase();
      }
    } else {
      // bookPhase === 'open': grow scene smoothly along 0 -> duration
      this.bookRig.update(0, 0, 0, 0, 0, this.elapsedSec);
      this.activeGroup.visible = true;
      this.activeGroup.scale.set(1, 1, 1);
      this.activeGroup.position.set(0, 0, 0);
      this.setSceneOpacity(1.0);

      if (!this.paused && this.buildT < dur) {
        this.buildT = Math.min(dur, this.buildT + delta);
      }
    }

    const buildT = this.buildT;

    // FPS counter + auto-quality (NEVER switches to dots!)
    this.fpsFrames++;
    if (now - this.lastFpsMs > 500) {
      this.fps = Math.round((this.fpsFrames * 1000) / (now - this.lastFpsMs));
      this.fpsFrames = 0;
      this.lastFpsMs = now;

      if (!isSoftwareGl && now - this.lastQualityAdjustMs > 1200) {
        if (this.fps < 55 && this.effectiveDensity > 65) {
          this.effectiveDensity = Math.max(65, this.effectiveDensity - 18);
          this.pointMat.uniforms.uDensityRatio.value = Math.min(1.0, this.effectiveDensity / 120);
          this.lastQualityAdjustMs = now;
        } else if (this.fps >= 59 && this.effectiveDensity < this.density && now - this.lastQualityAdjustMs > 4000) {
          this.effectiveDensity = Math.min(this.density, this.effectiveDensity + 10);
          this.pointMat.uniforms.uDensityRatio.value = Math.min(1.0, this.effectiveDensity / 120);
          this.lastQualityAdjustMs = now;
        }
      }

      this.callbacks.onFps?.(this.fps, this.effectiveDensity);
    }

    this.pointMat.uniforms.uTime.value = this.elapsedSec;
    this.pointMat.uniforms.uBuildTime.value = buildT;

    // Sync solid occlusion cores with smooth 0->1 growth & domino wave
    if (this.activeSolid && this.activeGroup.visible) {
      const domAge = this.elapsedSec - this.dominoTimeSec;
      const domActive = domAge >= 0 && domAge < 2.2;
      const parts = this.activeSolid.parts;
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!part.popUp) continue;
        const age = buildT - part.birth;
        if (age <= 0) {
          part.mesh.visible = false;
          continue;
        }
        part.mesh.visible = true;
        const s = THREE.MathUtils.clamp(THREE.MathUtils.smoothstep(buildT, part.birth, part.birth + 0.78), 0.02, 1.0);
        let yPos = 0.22 + (part.baseY - 0.22) * s;
        let rx = this.solidBaseRotX[i] ?? 0;
        if (domActive && part.baseY > 0.35) {
          const distFromTap = Math.hypot(
            part.mesh.position.x - this.dominoOriginX,
            part.mesh.position.z - this.dominoOriginZ
          );
          const localT = domAge - distFromTap * 0.16;
          if (localT > 0 && localT < 1.5) {
            const tip = Math.exp(-localT * 3.1) * Math.sin(localT * 8.5);
            rx -= tip * 0.22;
            yPos = Math.max(0.25, yPos - Math.abs(tip) * (part.baseY - 0.25) * 0.08);
          }
        }
        part.mesh.scale.y = part.baseScaleY * s;
        part.mesh.position.y = yPos;
        part.mesh.rotation.x = rx;
      }
    }

    // Animate additive halos
    const haloMaster = this.pointMat.uniforms.uOpacity.value;
    for (let i = 0; i < this.activeHalos.length; i++) {
      const h = this.activeHalos[i];
      const s = h.spec;
      const life = THREE.MathUtils.smoothstep(buildT, s.birth, s.birth + 0.65);
      const mat = h.sprite.material as THREE.SpriteMaterial;
      if (s.kind === 'lantern' && s.riseMin !== undefined && s.riseMax !== undefined) {
        const span = Math.max(1.0, s.riseMax - s.riseMin);
        const startFrac = (Math.sin((s.phase ?? 0) * 13.7 + s.x * 5.3) * 43758.5453) % 1;
        const frac = ((startFrac % 1) + 1) % 1;
        const age = Math.max(0, buildT - s.birth);
        const lift = (age * (s.riseSpeed ?? 0.25) + frac * span) % span;
        const yNow = s.riseMin + lift;
        const xOff = Math.sin(this.elapsedSec * 0.85 + (s.phase ?? 0)) * 0.14 * (s.scale / 1.55);
        h.sprite.position.set(s.x + xOff, yNow, s.z);
        const edgeFade =
          THREE.MathUtils.smoothstep(lift / span, 0, 0.12) *
          (1 - THREE.MathUtils.smoothstep(lift / span, 0.84, 1.0));
        const flick = 0.86 + 0.14 * Math.sin(this.elapsedSec * 8.5 + (s.phase ?? 0) * 5.0);
        mat.opacity = s.opacity * life * edgeFade * flick * haloMaster;
      } else if (s.kind === 'flare') {
        const shimmer = 0.8 + 0.25 * Math.sin(this.elapsedSec * 3.1 + (s.phase ?? 0));
        mat.opacity = s.opacity * life * shimmer * haloMaster;
        h.sprite.scale.setScalar(s.scale * (0.94 + 0.12 * shimmer));
      } else if (s.kind === 'pulse') {
        const pulse = 0.86 + 0.14 * Math.sin(this.elapsedSec * 2.2 + (s.phase ?? 0));
        mat.opacity = s.opacity * life * pulse * haloMaster;
      } else {
        mat.opacity = s.opacity * life * haloMaster;
      }
    }

    // Smooth damped camera transition (yields instantly when user grabs/rotates)
    if (this.cameraTransitionActive) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camGoalPos.x, 4.2, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camGoalPos.y, 4.2, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camGoalPos.z, 4.2, delta);
      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, _camGoalTarget.x, 4.2, delta);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, _camGoalTarget.y, 4.2, delta);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, _camGoalTarget.z, 4.2, delta);
      if (this.camera.position.distanceTo(_camGoalPos) < 0.03) {
        this.cameraTransitionActive = false;
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    this.emitTime(false);
    this.emitDialogue(buildT);

    if (isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };

  public destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    window.clearTimeout(this.timerId);
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.clearActiveGroup();
    this.bookRig.dispose();
    this.atlasTex.dispose();
    this.haloTex.dispose();
    this.flareTex.dispose();
    this.shadowTex.dispose();
    this.pointMat.dispose();
    this.backdropMat.dispose();
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.mount) {
      this.mount.removeChild(this.renderer.domElement);
    }
  }
}
