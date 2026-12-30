import { FLOATS_PER_VERTEX, type KodakkuSceneData } from './bookBuilder';
import { createKodakkuGlyphAtlas } from './glyphAtlas';
import { buildOriginalWaveTempleScene } from './originalWorlds/scene01WaveTemple';
import { ASCII_FRAG, ASCII_VERT, BACKDROP_FRAG, BACKDROP_VERT } from './shaders';
import { soundEngine } from '../engine3d/soundFx';

export type KodakkuSceneId = number;

export interface KodakkuCallbacks {
  onFps?: (fps: number) => void;
  onTime?: (timeSec: number, durationSec: number, activeStageIdx: number) => void;
  onSceneLoaded?: (scene: KodakkuSceneData) => void;
  onContextLost?: (lost: boolean) => void;
}

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error('Failed to create shader');
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh) || 'Shader compile error';
    gl.deleteShader(sh);
    throw new Error(log);
  }
  return sh;
}

function linkProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Failed to create program');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) || 'Program link error';
    gl.deleteProgram(prog);
    throw new Error(log);
  }
  return prog;
}

function makePerspective(fovRad: number, aspect: number, near: number, far: number, out: Float32Array): void {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1.0 / (near - far);
  out.fill(0);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
}

function makeLookAt(
  ex: number, ey: number, ez: number,
  tx: number, ty: number, tz: number,
  ux: number, uy: number, uz: number,
  out: Float32Array
): void {
  let zx = ex - tx;
  let zy = ey - ty;
  let zz = ez - tz;
  const zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl; zy /= zl; zz /= zl;

  let xx = uy * zz - uz * zy;
  let xy = uz * zx - ux * zz;
  let xz = ux * zy - uy * zx;
  const xl = Math.hypot(xx, xy, xz) || 1;
  xx /= xl; xy /= xl; xz /= xl;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
  out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
  out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
  out[12] = -(xx * ex + xy * ey + xz * ez);
  out[13] = -(yx * ex + yy * ey + yz * ez);
  out[14] = -(zx * ex + zy * ey + zz * ez);
  out[15] = 1;
}

function multiplyMat4(a: Float32Array, b: Float32Array, out: Float32Array): void {
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
}

export class KodakkuEngine {
  private mount: HTMLElement;
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private callbacks: KodakkuCallbacks;

  private backdropProg: WebGLProgram;
  private asciiProg: WebGLProgram;
  private quadVao: WebGLVertexArrayObject;
  private quadVbo: WebGLBuffer;
  private pointsVao: WebGLVertexArrayObject;
  private pointsVbo: WebGLBuffer;
  private atlasTex: WebGLTexture;

  private sceneData: KodakkuSceneData;
  private sceneId = 1;
  private tapCount = 0;

  // Orbit camera framing compact centered diorama (book bottom 30%, object mid 40%, sky top 30%)
  private yaw = 0.06;
  private pitch = 0.34;
  private dist = 8.4;
  private targetYaw = 0.06;
  private targetPitch = 0.34;
  private targetDist = 8.4;
  private targetY = 0.42;

  private timeSec = 0;
  private paused = false;
  private densityScale = 1.0;
  private actionTime = -10;
  private actionCenter: [number, number, number] = [0, 0.2, 0];

  private dragging = false;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private lastX = 0;
  private lastY = 0;

  private rafId = 0;
  private resizeObs: ResizeObserver | null = null;
  private lastFrameMs = performance.now();
  private fpsFrames = 0;
  private lastFpsMs = performance.now();
  private destroyed = false;
  private audioCtx: AudioContext | null = null;
  public muted = false;

  // Cached GLSL uniform locations (zero string lookups inside render loop)
  private bLocs: {
    res: WebGLUniformLocation | null;
    time: WebGLUniformLocation | null;
    star: WebGLUniformLocation | null;
    sky: WebGLUniformLocation | null;
    vp: WebGLUniformLocation | null;
    gPos: WebGLUniformLocation | null;
    gCol: WebGLUniformLocation | null;
    gMeta: WebGLUniformLocation | null;
  };
  private aLocs: {
    atlas: WebGLUniformLocation | null;
    model: WebGLUniformLocation | null;
    vp: WebGLUniformLocation | null;
    cam: WebGLUniformLocation | null;
    time: WebGLUniformLocation | null;
    pr: WebGLUniformLocation | null;
    scale: WebGLUniformLocation | null;
    actAge: WebGLUniformLocation | null;
    actCenter: WebGLUniformLocation | null;
    keyDir: WebGLUniformLocation | null;
    keyCol: WebGLUniformLocation | null;
    pL1: WebGLUniformLocation | null;
    pC1: WebGLUniformLocation | null;
    pL2: WebGLUniformLocation | null;
    pC2: WebGLUniformLocation | null;
    lBirth: WebGLUniformLocation | null;
  };

  // Pre-allocated buffers (zero GC in tick)
  private viewProjMat = new Float32Array(16);
  private projMat = new Float32Array(16);
  private viewMat = new Float32Array(16);
  private gPosArr = new Float32Array(5 * 4);
  private gColArr = new Float32Array(5 * 4);
  private gMetaArr = new Float32Array(5 * 4);
  private identityMat = new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ]);

  constructor(mount: HTMLElement, callbacks: KodakkuCallbacks, initialScene: KodakkuSceneId = 1) {
    this.mount = mount;
    this.callbacks = callbacks;
    this.sceneId = initialScene;

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    this.canvas = canvas;
    mount.appendChild(canvas);

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });
    if (!gl) {
      throw new Error('WebGL2 is required for Kodakku ASCII shader renderer.');
    }
    this.gl = gl;

    this.backdropProg = linkProgram(gl, BACKDROP_VERT, BACKDROP_FRAG);
    this.asciiProg = linkProgram(gl, ASCII_VERT, ASCII_FRAG);
    this.atlasTex = createKodakkuGlyphAtlas(gl);

    this.bLocs = {
      res: gl.getUniformLocation(this.backdropProg, 'uResolution'),
      time: gl.getUniformLocation(this.backdropProg, 'uTime'),
      star: gl.getUniformLocation(this.backdropProg, 'uStarIntensity'),
      sky: gl.getUniformLocation(this.backdropProg, 'uSkyTint'),
      vp: gl.getUniformLocation(this.backdropProg, 'uViewProj'),
      gPos: gl.getUniformLocation(this.backdropProg, 'uGlowPos'),
      gCol: gl.getUniformLocation(this.backdropProg, 'uGlowCol'),
      gMeta: gl.getUniformLocation(this.backdropProg, 'uGlowMeta'),
    };
    this.aLocs = {
      atlas: gl.getUniformLocation(this.asciiProg, 'uAtlas'),
      model: gl.getUniformLocation(this.asciiProg, 'uModel'),
      vp: gl.getUniformLocation(this.asciiProg, 'uViewProj'),
      cam: gl.getUniformLocation(this.asciiProg, 'uCamPos'),
      time: gl.getUniformLocation(this.asciiProg, 'uTime'),
      pr: gl.getUniformLocation(this.asciiProg, 'uPixelRatio'),
      scale: gl.getUniformLocation(this.asciiProg, 'uPointScale'),
      actAge: gl.getUniformLocation(this.asciiProg, 'uActionAge'),
      actCenter: gl.getUniformLocation(this.asciiProg, 'uActionCenter'),
      keyDir: gl.getUniformLocation(this.asciiProg, 'uKeyDir'),
      keyCol: gl.getUniformLocation(this.asciiProg, 'uKeyColor'),
      pL1: gl.getUniformLocation(this.asciiProg, 'uPointLight1'),
      pC1: gl.getUniformLocation(this.asciiProg, 'uPointColor1'),
      pL2: gl.getUniformLocation(this.asciiProg, 'uPointLight2'),
      pC2: gl.getUniformLocation(this.asciiProg, 'uPointColor2'),
      lBirth: gl.getUniformLocation(this.asciiProg, 'uLightBirth'),
    };

    // Fullscreen quad VAO
    const qVao = gl.createVertexArray();
    const qVbo = gl.createBuffer();
    if (!qVao || !qVbo) throw new Error('Failed to create fullscreen quad buffers');
    this.quadVao = qVao;
    this.quadVbo = qVbo;
    gl.bindVertexArray(qVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, qVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    // Particle VAO (20 floats stride = 80 bytes)
    const pVao = gl.createVertexArray();
    const pVbo = gl.createBuffer();
    if (!pVao || !pVbo) throw new Error('Failed to create ASCII point buffers');
    this.pointsVao = pVao;
    this.pointsVbo = pVbo;
    const stride = FLOATS_PER_VERTEX * 4;
    gl.bindVertexArray(pVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, pVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, stride, 36);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 3, gl.FLOAT, false, stride, 52);
    gl.enableVertexAttribArray(5);
    gl.vertexAttribPointer(5, 4, gl.FLOAT, false, stride, 64);
    gl.bindVertexArray(null);

    this.sceneData = this.buildScene(initialScene);
    this.uploadSceneBuffer();
    this.callbacks.onSceneLoaded?.(this.sceneData);

    this.handleResize();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObs = new ResizeObserver(() => this.handleResize());
      this.resizeObs.observe(mount);
    }
    window.addEventListener('resize', this.handleResize);
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('wheel', this.handleWheel, { passive: false });
    canvas.addEventListener('webglcontextlost', this.handleContextLost);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.lastFrameMs = performance.now();
    this.tick();
  }

  private buildScene(_id: KodakkuSceneId): KodakkuSceneData {
    return buildOriginalWaveTempleScene();
  }

  private uploadSceneBuffer(): void {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pointsVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.sceneData.buffer, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }

  public selectScene(id: KodakkuSceneId): void {
    this.sceneId = Math.max(0, Math.min(50, id));
    this.tapCount = 0;
    this.sceneData = this.buildScene(this.sceneId);
    this.uploadSceneBuffer();
    this.timeSec = 0;
    this.paused = false;
    this.actionTime = -10;
    this.resetCamera();
    this.callbacks.onSceneLoaded?.(this.sceneData);
  }

  public replay(): void {
    this.timeSec = 0;
    this.paused = false;
    this.actionTime = -10;
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public seekTo(t: number): void {
    this.timeSec = Math.max(0, Math.min(this.sceneData.duration + 2.0, t));
  }

  public setDensityScale(val: number): void {
    this.densityScale = Math.max(0.65, Math.min(1.55, val));
  }

  public setMuted(val: boolean): void {
    this.muted = val;
    soundEngine.muted = val;
  }

  public resetCamera(): void {
    this.targetYaw = 0.06;
    this.targetPitch = 0.34;
    this.targetDist = 8.4;
  }

  public triggerMagicSpark(): void {
    this.actionTime = this.timeSec;
    this.actionCenter = [0, 0.25, 0];
    this.tapCount += 1;
    this.playChime();
  }

  private playChime(): void {
    if (this.muted) return;
    soundEngine.muted = false;
    if (this.sceneId >= 11) {
      soundEngine.playForScene(this.sceneId, this.tapCount);
      return;
    }
    try {
      if (!this.audioCtx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        this.audioCtx = new AC();
      }
      if (this.audioCtx.state === 'suspended') void this.audioCtx.resume();
      const now = this.audioCtx.currentTime;
      const root = [440, 523.25, 587.33, 493.88, 392, 466.16, 349.23, 554.37, 659.25, 440, 587.33][this.sceneId] ?? 523.25;
      const notes = [root, root * 1.25, root * 1.5, root * 2.0];
      notes.forEach((f, idx) => {
        if (!this.audioCtx) return;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.055);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
        gain.gain.linearRampToValueAtTime(0.045, now + idx * 0.055 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.42);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.45);
      });
    } catch {
      // Ignore audio errors
    }
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onContextLost?.(true);
  };

  private handleContextRestored = (): void => {
    this.atlasTex = createKodakkuGlyphAtlas(this.gl);
    this.uploadSceneBuffer();
    this.callbacks.onContextLost?.(false);
  };

  private handleResize = (): void => {
    const w = Math.max(200, this.mount.clientWidth || 640);
    const h = Math.max(200, this.mount.clientHeight || 520);
    const pr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(w * pr);
    this.canvas.height = Math.round(h * pr);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.dragging = true;
    this.pointerDownX = e.clientX;
    this.pointerDownY = e.clientY;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.dragging) return;
    const dx = e.clientX - this.lastX;
    const dy = e.clientY - this.lastY;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    this.targetYaw -= dx * 0.0065;
    this.targetPitch = Math.max(-0.22, Math.min(1.15, this.targetPitch + dy * 0.0055));
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.dragging) return;
    this.dragging = false;
    if (Math.hypot(e.clientX - this.pointerDownX, e.clientY - this.pointerDownY) < 6) {
      this.triggerMagicSpark();
    }
  };

  private handleWheel = (e: WheelEvent): void => {
    e.preventDefault();
    this.targetDist = Math.max(4.4, Math.min(14.5, this.targetDist + e.deltaY * 0.006));
  };

  private tick = (): void => {
    if (this.destroyed) return;

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameMs) / 1000));
    this.lastFrameMs = now;

    if (!this.paused) {
      this.timeSec += dt;
    }

    this.fpsFrames++;
    if (now - this.lastFpsMs > 450) {
      const fps = Math.round((this.fpsFrames * 1000) / (now - this.lastFpsMs));
      this.fpsFrames = 0;
      this.lastFpsMs = now;
      this.callbacks.onFps?.(fps);
    }

    let stageIdx = 0;
    for (let i = 0; i < this.sceneData.stages.length; i++) {
      if (this.timeSec >= this.sceneData.stages[i].t) stageIdx = i;
    }
    this.callbacks.onTime?.(this.timeSec, this.sceneData.duration, stageIdx);

    const damp = 1 - Math.exp(-8.5 * dt);
    this.yaw += (this.targetYaw - this.yaw) * damp;
    this.pitch += (this.targetPitch - this.pitch) * damp;
    this.dist += (this.targetDist - this.dist) * damp;

    const autoYaw = this.timeSec < 0.85 && !this.dragging ? Math.sin(this.timeSec * 0.8) * 0.06 : 0;
    const camYaw = this.yaw + autoYaw;

    const camX = Math.sin(camYaw) * Math.cos(this.pitch) * this.dist;
    const camY = this.targetY + Math.sin(this.pitch) * this.dist;
    const camZ = Math.cos(camYaw) * Math.cos(this.pitch) * this.dist;

    const aspect = this.canvas.width / Math.max(1, this.canvas.height);
    makePerspective((42 * Math.PI) / 180, aspect, 0.2, 45, this.projMat);
    makeLookAt(camX, camY, camZ, 0, this.targetY, 0, 0, 1, 0, this.viewMat);
    multiplyMat4(this.projMat, this.viewMat, this.viewProjMat);

    const gl = this.gl;
    const pr = Math.min(window.devicePixelRatio || 1, 1.5);

    gl.clearColor(0.002, 0.003, 0.008, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // PASS 1: Dark blue-black night sky + SDF dot stars + 5 tight glows
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.disable(gl.BLEND);
    gl.useProgram(this.backdropProg);
    gl.bindVertexArray(this.quadVao);

    gl.uniform2f(this.bLocs.res, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.bLocs.time, this.timeSec);
    gl.uniform1f(this.bLocs.star, this.sceneData.lighting.starIntensity);
    gl.uniform3fv(this.bLocs.sky, this.sceneData.lighting.skyTint);
    gl.uniformMatrix4fv(this.bLocs.vp, false, this.viewProjMat);

    this.gPosArr.fill(0);
    this.gColArr.fill(0);
    this.gMetaArr.fill(0);
    for (let i = 0; i < 5; i++) {
      const g = this.sceneData.glows[i];
      if (!g) continue;
      this.gPosArr.set([g.x, g.y, g.z, g.scale], i * 4);
      this.gColArr.set([g.r, g.g, g.b, g.birth], i * 4);
      this.gMetaArr.set([g.dur, g.intensity, g.kind, g.flickerSpeed], i * 4);
    }
    gl.uniform4fv(this.bLocs.gPos, this.gPosArr);
    gl.uniform4fv(this.bLocs.gCol, this.gColArr);
    gl.uniform4fv(this.bLocs.gMeta, this.gMetaArr);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // PASS 2: Lit 3D ASCII Fabric Points
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.useProgram(this.asciiProg);
    gl.bindVertexArray(this.pointsVao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.uniform1i(this.aLocs.atlas, 0);

    gl.uniformMatrix4fv(this.aLocs.model, false, this.identityMat);
    gl.uniformMatrix4fv(this.aLocs.vp, false, this.viewProjMat);
    gl.uniform3f(this.aLocs.cam, camX, camY, camZ);
    gl.uniform1f(this.aLocs.time, this.timeSec);
    gl.uniform1f(this.aLocs.pr, pr);
    gl.uniform1f(this.aLocs.scale, this.densityScale);

    const actionAge = this.actionTime < 0 ? -1 : this.timeSec - this.actionTime;
    gl.uniform1f(this.aLocs.actAge, actionAge);
    gl.uniform3fv(this.aLocs.actCenter, this.actionCenter);

    const L = this.sceneData.lighting;
    gl.uniform3fv(this.aLocs.keyDir, L.keyDir);
    gl.uniform3fv(this.aLocs.keyCol, L.keyColor);
    gl.uniform4fv(this.aLocs.pL1, L.pointLight1);
    gl.uniform3fv(this.aLocs.pC1, L.pointColor1);
    gl.uniform4fv(this.aLocs.pL2, L.pointLight2);
    gl.uniform3fv(this.aLocs.pC2, L.pointColor2);
    gl.uniform2fv(this.aLocs.lBirth, L.lightBirth);

    gl.depthMask(true);
    if (this.sceneData.opaqueCount > 0) {
      gl.drawArrays(gl.POINTS, 0, this.sceneData.opaqueCount);
    }

    const transCount = this.sceneData.vertexCount - this.sceneData.opaqueCount;
    if (transCount > 0) {
      gl.depthMask(false);
      gl.drawArrays(gl.POINTS, this.sceneData.opaqueCount, transCount);
    }

    gl.depthMask(true);
    gl.bindVertexArray(null);

    this.rafId = requestAnimationFrame(this.tick);
  };

  public destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    this.resizeObs?.disconnect();
    this.resizeObs = null;
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('wheel', this.handleWheel);
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);

    const gl = this.gl;
    gl.deleteProgram(this.backdropProg);
    gl.deleteProgram(this.asciiProg);
    gl.deleteVertexArray(this.quadVao);
    gl.deleteBuffer(this.quadVbo);
    gl.deleteVertexArray(this.pointsVao);
    gl.deleteBuffer(this.pointsVbo);
    gl.deleteTexture(this.atlasTex);

    if (this.canvas.parentNode === this.mount) {
      this.mount.removeChild(this.canvas);
    }
  }
}
