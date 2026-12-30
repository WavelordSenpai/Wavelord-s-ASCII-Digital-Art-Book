import * as THREE from 'three';

// True 3D ASCII letter shader material (8x4 pre-rendered letter atlas, zero voxel blocks!)
// Features:
// - Bold readable ASCII & Kanji letters with bright max-glyph contrast (gamma 0.85 + gold boost)
// - Kodakku-inspired Shade + Specular Edge Glint + Gold/Stone Material contrast via aNormal
// - Smooth 0->1 progressive turn() growth (no abrupt pop) & tap-to-ripple domino wave
export function createAsciiPointMaterial(atlasTex: THREE.CanvasTexture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uAtlas: { value: atlasTex },
      uTime: { value: 0 },
      uBuildTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uPointScale: { value: 1.08 },
      uOpacity: { value: 1.0 },
      uDensityRatio: { value: 1.0 },
      uDominoTime: { value: -10.0 },
      uDominoOrigin: { value: new THREE.Vector3(0, 0, 0) },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aNormal;
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aGlyph;
      attribute float aBirth;
      attribute vec4 aAnim;  // x: kind, y: phase, z: amp, w: speed
      attribute vec4 aExtra;

      uniform float uTime;
      uniform float uBuildTime;
      uniform float uPixelRatio;
      uniform float uPointScale;
      uniform float uDensityRatio;
      uniform float uDominoTime;
      uniform vec3 uDominoOrigin;

      varying vec3 vColor;
      varying float vGlyph;
      varying float vAlpha;

      float hashId(float n) {
        return fract(sin(n * 127.1 + 311.7) * 43758.5453123);
      }

      void main() {
        float idx = floor(aGlyph + 0.5);
        float isKanji = step(15.5, idx) * step(idx, 23.5);
        float isLarge = step(0.28, aSize);

        // GPU-side auto-quality density throttling (keeps ALL kanji & hero letters, NEVER switches to dots!)
        if (uDensityRatio < 0.999 && isKanji < 0.5 && isLarge < 0.5) {
          float keep = hashId(float(gl_VertexID));
          if (keep > uDensityRatio) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            gl_PointSize = 0.0;
            vAlpha = 0.0;
            return;
          }
        }

        vec3 pos = position;
        float kind = aAnim.x;
        float phase = aAnim.y;
        float amp = aAnim.z;
        float speed = aAnim.w;

        // Smooth 0 -> 1 turn() growth progression (no abrupt pop!)
        float age = uBuildTime - aBirth;
        float grow = smoothstep(0.0, 0.78, age);
        float life = smoothstep(0.0, 0.34, age);
        float arrivalGlint = exp(-pow(max(abs(age - 0.32), 0.0005) * 4.2, 2.0)) * step(0.001, aBirth);

        float alpha = life;
        vec3 col = aColor;

        // Smooth vertical/radial paper rise along turn() (0 -> 1)
        if (kind < 0.5 && pos.y > 0.32 && grow < 1.0) {
          pos.y = 0.22 + (pos.y - 0.22) * grow;
        }

        // Interactive domino tap wave: letters lean away & spring back smoothly!
        float domAge = uTime - uDominoTime;
        if (domAge >= 0.0 && domAge < 2.2 && pos.y > 0.35 && kind < 3.5) {
          float distFromTap = length(pos.xz - uDominoOrigin.xz);
          float localT = domAge - distFromTap * 0.16;
          if (localT > 0.0 && localT < 1.5) {
            float tip = exp(-localT * 3.1) * sin(localT * 8.5);
            pos.z -= tip * (pos.y - 0.25) * 0.22;
            pos.y = max(0.25, pos.y - abs(tip) * (pos.y - 0.25) * 0.08);
          }
        }

        // kind 1: Water ripple & crest shimmer
        if (kind > 0.5 && kind < 1.5) {
          float wave = sin(pos.x * 1.9 + uTime * speed + phase) * cos(pos.z * 1.7 - uTime * speed * 0.7);
          pos.y += wave * amp;
          float spark = pow(max(0.0005, sin(pos.x * 3.1 - pos.z * 2.4 + uTime * 2.6 + phase)), 7.0);
          col = mix(col, vec3(1.0, 0.96, 0.85), spark * 0.55);
        }
        // kind 2: Foliage / vine / palm / banner gentle breeze sway
        else if (kind > 1.5 && kind < 2.5) {
          pos.x += sin(uTime * speed + phase + pos.y * 0.8) * amp * grow;
          pos.z += cos(uTime * speed * 0.8 + phase + pos.x * 0.7) * amp * 0.6 * grow;
        }
        // kind 3: Flowing silk cape / waterfall stream with bright traveling sheen
        else if (kind > 2.5 && kind < 3.5) {
          float flow = sin(phase * 14.0 - uTime * speed * 3.2);
          pos.x += flow * amp * phase * grow;
          pos.z += cos(phase * 11.0 - uTime * speed * 2.4) * amp * 0.7 * phase * grow;
          float sheen = pow(max(0.0005, 0.5 + 0.5 * sin(phase * 10.0 - uTime * 2.6 + aExtra.x * 2.0)), 4.0);
          col += vec3(0.42, 0.34, 0.12) * sheen;
        }
        // kind 4: Rising 3D paper lanterns with warm candle flicker
        else if (kind > 3.5 && kind < 4.5) {
          float lAge = max(0.0, uBuildTime - aBirth);
          float span = max(1.0, aExtra.y - aExtra.x);
          float lift = mod(lAge * speed + aExtra.z * span, span);
          float yNow = aExtra.x + lift;
          pos.y = yNow + (pos.y - aExtra.x);
          pos.x += sin(uTime * 0.85 + phase) * amp;
          pos.z += cos(uTime * 0.65 + phase) * amp * 0.6;
          float flick = 0.88 + 0.12 * sin(uTime * 8.5 + phase * 5.0);
          col *= flick * 1.24;
          float edgeFade = smoothstep(0.0, 0.10, lift / span) * (1.0 - smoothstep(0.86, 1.0, lift / span));
          alpha *= edgeFade;
        }
        // kind 5: Falling rain / snow / rising embers / bubbles
        else if (kind > 4.5 && kind < 5.5) {
          float span = max(0.5, aExtra.y - aExtra.x);
          float dir = aExtra.z;
          float traveled = mod(uTime * speed + phase * span, span);
          pos.y = dir > 0.0 ? aExtra.x + traveled : aExtra.y - traveled;
          pos.x += sin(uTime * 1.3 + phase * 6.28) * amp;
        }
        // kind 6: Orbiting birds / fish / cars / rings
        else if (kind > 5.5 && kind < 6.5) {
          float ang = phase + uTime * speed;
          float rad = amp;
          pos.x = aExtra.x + cos(ang) * rad;
          pos.z = aExtra.z + sin(ang) * rad;
          pos.y += sin(ang * 2.0 + uTime * 1.5) * aExtra.y;
        }
        // kind 7: Candle flame / window / hearth fire flicker
        else if (kind > 6.5 && kind < 7.5) {
          float f = 0.84 + 0.16 * sin(uTime * speed * 7.0 + phase * 11.0);
          pos.y += sin(uTime * 10.0 + phase * 9.0) * amp;
          col *= f;
        }
        // kind 8: Fanning book pages opening & settling neatly out of temple path
        else if (kind > 7.5 && kind < 8.5) {
          float fold = smoothstep(aBirth, aBirth + 1.4, uBuildTime);
          float settle = smoothstep(aBirth + 2.0, aBirth + 3.4, uBuildTime);
          float targetAng = aExtra.x;
          float ang = mix(0.08, targetAng, fold * (1.0 - settle * 0.92));
          float r = aExtra.y;
          pos.x = r * cos(ang) + aExtra.z;
          pos.y += sin(ang) * r * 0.88;
          alpha *= (1.0 - settle * 0.9);
        }
        // kind 9: Twinkling background stars
        else if (kind > 8.5 && kind < 9.5) {
          float tw = 0.35 + 0.65 * abs(sin(uTime * speed + phase));
          alpha *= tw;
          col *= 0.88 + 0.38 * tw;
        }

        // Shade + Specular Edge Glint (world-space normal lighting kept bright & vivid!)
        vec3 N = normalize(aNormal + vec3(0.0, 0.0001, 0.0));
        vec3 keyDir = normalize(vec3(0.48, 0.72, 0.82));
        vec3 bounceDir = normalize(vec3(-0.62, 0.35, 0.55));
        float keyDiff = max(dot(N, keyDir), 0.0);
        float bounceDiff = max(dot(N, bounceDir), 0.0);
        // Shadow side darkens richly (0.48..1.08) without hiding glyphs!
        float shade = 0.48 + keyDiff * 0.48 + bounceDiff * 0.14;

        vec3 viewDir = normalize(cameraPosition - pos);
        vec3 halfVec = normalize(keyDir + viewDir);
        float spec = pow(max(dot(N, halfVec), 0.0005), 18.0);
        float rim = pow(max(1.0 - abs(dot(N, viewDir)), 0.0005), 2.8);
        float edgeGlint = spec * 0.52 + rim * 0.24;

        // Material modulation: Gold shifts bronze in shadow -> bright gold-white on edge glint
        float isGold = step(0.45, col.r) * step(0.30, col.g) * step(col.b * 1.40, col.r);
        float isNonStar = step(kind, 8.5);
        if (isNonStar > 0.5) {
          vec3 bronzeShadow = vec3(col.r * 0.56, col.g * 0.36, col.b * 0.18);
          vec3 litBase = col * shade;
          col = mix(litBase, mix(bronzeShadow, col * 1.14, clamp(shade, 0.0, 1.0)), isGold);
          vec3 glintCol = mix(vec3(0.86, 0.92, 1.0), vec3(1.0, 0.95, 0.72), isGold);
          col += glintCol * edgeGlint * (0.55 + 0.55 * isGold);
        }

        // High-contrast punch: gamma 0.85 + 20% warm gold channel boost!
        col = pow(max(vec3(0.0), col), vec3(0.85));
        col *= mix(vec3(1.06), vec3(1.20, 1.14, 0.86), isGold);

        // Luminous turn arrival shimmer
        col = mix(col, vec3(1.0, 0.93, 0.68), arrivalGlint * 0.58);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float dist = max(1.2, -mvPosition.z);
        // Slightly overlapping (~5-8%) ink-like letter sizing so every glyph is crisp & readable at 200% zoom!
        float autoBoost = mix(1.24, 1.0, clamp(uDensityRatio, 0.4, 1.0));
        float pxSize = aSize * (410.0 / dist) * uPixelRatio * uPointScale * autoBoost;
        gl_PointSize = clamp(pxSize * (0.35 + 0.65 * grow), 0.0, 96.0 * uPixelRatio);

        vColor = col;
        vGlyph = idx;
        vAlpha = alpha;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uAtlas;
      uniform float uOpacity;

      varying vec3 vColor;
      varying float vGlyph;
      varying float vAlpha;

      void main() {
        if (vAlpha <= 0.02) discard;

        // Guard against atlas neighbor bleed / square sprite edges
        if (max(abs(gl_PointCoord.x - 0.5), abs(gl_PointCoord.y - 0.5)) > 0.48) discard;
        vec2 cellCoord = mix(vec2(0.03), vec2(0.97), gl_PointCoord);

        float col = mod(vGlyph, 8.0);
        float row = floor(vGlyph / 8.0);
        vec2 uv = vec2((col + cellCoord.x) * 0.125, (row + cellCoord.y) * 0.25);

        float mask = texture2D(uAtlas, uv).a;
        if (mask < 0.24) discard;

        vec3 finalCol = clamp(vColor * (1.02 + 0.26 * mask), 0.0, 1.48);
        gl_FragColor = vec4(finalCol, mask * vAlpha * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: true,
    depthTest: true,
    blending: THREE.NormalBlending,
  });
}
