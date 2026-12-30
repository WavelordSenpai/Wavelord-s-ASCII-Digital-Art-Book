// Pure WebGL2 GLSL shaders for The Living Book:
// - NaN-safe math (`safePow`, `safeNorm`) eliminating Qualcomm Adreno mobile square tile glitches
// - Dark blue-black sky with restrained 50%-calibrated lighting & crisp bronze-to-gold edge glint
// - Pure ASCII character rendering (. , : ; ~ = + * x ^ % # @ & $) with zero square fallback blocks

export const BACKDROP_VERT = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec2 aQuad;
out vec2 vUv;
void main() {
  vUv = aQuad * 0.5 + 0.5;
  gl_Position = vec4(aQuad, 0.999, 1.0);
}
`;

export const BACKDROP_FRAG = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform float uStarIntensity;
uniform vec3 uSkyTint;
uniform mat4 uViewProj;

uniform vec4 uGlowPos[5];
uniform vec4 uGlowCol[5];
uniform vec4 uGlowMeta[5];

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float smooth01(float a, float b, float x) {
  float t = clamp((x - a) / max(0.0001, b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

void main() {
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5);

  // Pure black void with faint deep-indigo center breath (zero grey fog)
  float centerRadial = exp(-dot(p * vec2(0.95, 1.05), p * vec2(0.95, 1.05)) * 4.4);
  vec3 col = vec3(0.0004, 0.0007, 0.0018) + max(uSkyTint, vec3(0.0)) * centerRadial * 0.08;

  // Delicate pinprick stars in upper sky (subtle, never bright white)
  if (uStarIntensity > 0.01) {
    vec2 suv = p * 32.0;
    vec2 sid = floor(suv);
    vec2 sf = fract(suv) - 0.5;
    float rnd = hash21(sid);
    if (rnd > 0.928) {
      vec2 jitter = (vec2(fract(rnd * 37.1), fract(rnd * 91.7)) - 0.5) * 0.65;
      float d = length(sf - jitter);
      float rad = 0.026 + 0.024 * fract(rnd * 17.3);
      float twinkle = 0.5 + 0.45 * sin(uTime * (1.4 + rnd * 2.4) + rnd * 40.0);
      float skyMask = smooth01(0.16, 0.68, vUv.y);
      float star = smooth01(rad, 0.0, d) * twinkle * skyMask * uStarIntensity;
      vec3 starCol = mix(vec3(0.45, 0.62, 0.88), vec3(0.9098, 0.8471, 0.6275), fract(rnd * 53.0));
      col += starCol * star * 0.38;
    }
  }

  // Strictly capped bloom <= 0.15 max (no blown-out haze over ASCII letters)
  vec3 bloomAccum = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    vec4 gp = uGlowPos[i];
    vec4 gc = uGlowCol[i];
    vec4 gm = uGlowMeta[i];
    if (gm.y <= 0.001) continue;

    float grow = smooth01(gc.w, gc.w + max(0.1, gm.x), uTime);
    if (grow <= 0.001) continue;

    vec4 clip = uViewProj * vec4(gp.xyz, 1.0);
    if (clip.w <= 0.1) continue;
    vec2 ndc = clip.xy / clip.w;
    vec2 uvG = ndc * 0.5 + 0.5;
    vec2 diff = vec2((vUv.x - uvG.x) * aspect, vUv.y - uvG.y);

    float dist = length(diff);
    float s = clamp(gp.w * 1.15 / clip.w, 0.015, 0.38);
    float flick = 1.0;
    if (gm.w > 0.01) {
      flick = 0.90 + 0.10 * sin(uTime * gm.w + float(i) * 2.7);
    }

    float halo = exp(-(dist * dist) / max(0.0002, s * s * 0.52)) * 0.42 + exp(-dist / s) * 0.12;
    if (gm.z > 0.5 && gm.z < 1.5) {
      float crossH = exp(-abs(diff.y) / max(0.001, s * 0.04)) * exp(-abs(diff.x) / max(0.002, s * 1.25));
      float crossV = exp(-abs(diff.x) / max(0.001, s * 0.04)) * exp(-abs(diff.y) / max(0.002, s * 1.25));
      halo += (crossH + crossV) * 0.36;
    } else if (gm.z > 1.5) {
      halo = exp(-(dist * dist) / max(0.0004, s * s * 1.1)) * 0.22;
    }

    bloomAccum += max(gc.rgb, vec3(0.0)) * (halo * min(gm.y, 0.45) * 0.28 * grow * flick);
  }

  col += clamp(bloomAccum, vec3(0.0), vec3(0.15, 0.135, 0.095));
  fragColor = vec4(clamp(col, vec3(0.0), vec3(0.155, 0.145, 0.115)), 1.0);
}
`;

export const ASCII_VERT = /* glsl */ `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec4 aMeta;     // x: matId, y: animMode, z: birth, w: dur
layout(location = 4) in vec3 aAnchor;   // growth anchor / orbit pivot
layout(location = 5) in vec4 aExtra;    // x: size, y: alpha, z: seed, w: aux

uniform mat4 uModel;
uniform mat4 uViewProj;
uniform vec3 uCamPos;
uniform float uTime;
uniform float uPixelRatio;
uniform float uPointScale;
uniform float uActionAge;
uniform vec3 uActionCenter;

uniform vec3 uKeyDir;
uniform vec3 uKeyColor;
uniform vec4 uPointLight1;
uniform vec3 uPointColor1;
uniform vec4 uPointLight2;
uniform vec3 uPointColor2;
uniform vec2 uLightBirth;

out vec3 vColor;
out float vAlpha;
out float vLuma;
out float vSeed;

// Qualcomm Adreno GLSL ES 3.00 NaN guards: NEVER invoke pow(0.0, y) or normalize(0.0)
float safePow(float x, float y) {
  return pow(max(x, 0.0005), y);
}

vec3 safeNorm(vec3 v) {
  float lenSq = dot(v, v);
  return lenSq > 0.000001 ? v * inversesqrt(lenSq) : vec3(0.0, 1.0, 0.0);
}

float smooth01(float a, float b, float x) {
  float t = clamp((x - a) / max(0.0001, b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

void main() {
  float matId = aMeta.x;
  float animMode = aMeta.y;
  float birth = aMeta.z;
  float dur = max(0.08, aMeta.w);
  float seed = clamp(aExtra.z, 0.0, 1.0);
  float aux = aExtra.w;

  float g = smooth01(birth, birth + dur, uTime);
  if (g <= 0.002) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vColor = vec3(0.0);
    vAlpha = 0.0;
    vLuma = 0.0;
    vSeed = 0.0;
    return;
  }

  vec3 pos = aPos;
  vec3 norm = safeNorm(aNormal);
  float fadeAlpha = 1.0;

  if (animMode < 0.5) {
    vec3 delta = aPos - aAnchor;
    pos = aAnchor + vec3(delta.x * mix(0.18, 1.0, g), delta.y * g, delta.z * mix(0.18, 1.0, g));
    fadeAlpha = smooth01(0.0, 0.35, g);
  } else if (animMode < 1.5) {
    float foldAngle = (1.0 - g) * aux * 1.45;
    float c = cos(foldAngle);
    float s = sin(foldAngle);
    vec3 rel = aPos - aAnchor;
    vec3 spun = vec3(rel.x * c - rel.y * s, rel.x * s + rel.y * c, rel.z);
    spun.y += sin(g * 3.14159) * 0.22 * abs(rel.x);
    pos = aAnchor + spun;
    fadeAlpha = smooth01(0.0, 0.25, g);
  } else if (animMode < 2.5) {
    vec3 delta = aPos - aAnchor;
    pos = aAnchor + delta * vec3(mix(0.35, 1.0, g), g, mix(0.35, 1.0, g));
    fadeAlpha = smooth01(0.0, 0.22, g);
  } else if (animMode < 3.5) {
    vec3 delta = aPos - aAnchor;
    pos = aAnchor + delta * g + vec3(0.0, sin(g * 3.14159) * 0.04, 0.0);
    fadeAlpha = smooth01(0.0, 0.3, g);
  } else if (animMode < 4.5) {
    vec3 delta = aPos - aAnchor;
    pos = aAnchor + vec3(delta.x * mix(0.14, 1.0, g), delta.y * mix(0.65, 1.0, g), delta.z * mix(0.14, 1.0, g));
    fadeAlpha = smooth01(0.0, 0.3, g);
  } else if (animMode < 5.5) {
    float swept = 1.0 - smooth01(g * 1.15 - 0.14, g * 1.15, aux);
    if (swept <= 0.01) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vColor = vec3(0.0);
      vAlpha = 0.0;
      vLuma = 0.0;
      vSeed = 0.0;
      return;
    }
    fadeAlpha = swept * 0.65;
  } else if (animMode < 6.5) {
    float drift = uTime * 1.55 + aux * 6.2831;
    float swirl = sin(drift + seed * 11.0) * 0.042;
    float swell = cos(uTime * 1.9 + aux * 9.0 + seed * 7.0) * 0.032;
    pos += vec3(swirl, abs(swell) * 0.55 + 0.025 * sin(uTime * 1.2 + seed * 5.0), swell);
    if (uActionAge >= 0.0 && uActionAge < 2.2) {
      pos.y += exp(-uActionAge * 1.8) * sin(uActionAge * 8.0 - aux * 5.0) * 0.055;
    }
    pos = mix(aAnchor, pos, g);
    fadeAlpha = g * (0.62 + 0.38 * sin(uTime * 2.4 + seed * 19.0));
  } else if (animMode < 7.5) {
    float cycleT = max(0.0, uTime - birth);
    if (aux > 1.5) {
      // Whole multi-letter lantern rising slowly as a cohesive unit
      float cyc = mod(cycleT * 0.085 + seed, 1.0);
      float liftY = mix(-0.18, 1.32, cyc);
      float swayX = sin(uTime * 1.15 + seed * 23.0) * 0.07;
      float swayZ = cos(uTime * 0.95 + seed * 17.0) * 0.05;
      pos = mix(aAnchor, aPos + vec3(swayX, liftY, swayZ), g);
      fadeAlpha = g * smooth01(0.0, 0.14, cyc) * (1.0 - smooth01(0.84, 1.0, cyc));
    } else if (aux > 0.0) {
      float loop = clamp(mod(cycleT * 0.24 + seed * 3.7, 1.0), 0.0, 1.0);
      pos = mix(aAnchor, aPos, safePow(loop, 0.72));
      pos.x += sin(cycleT * 2.1 + seed * 14.0) * 0.12 * (1.0 - loop);
      pos.z += cos(cycleT * 1.7 + seed * 10.0) * 0.09 * (1.0 - loop);
      fadeAlpha = smooth01(0.0, 0.15, loop) * (1.0 - smooth01(0.86, 1.0, loop)) * g;
    } else if (aux < -0.5) {
      // Loose ink letters lifting & fluttering gently above written pages
      float cyc = mod(cycleT * 0.14 + seed * 2.9, 1.0);
      pos = mix(aAnchor, aPos, g);
      pos.x += sin(uTime * 1.6 + seed * 19.0) * 0.14 * cyc;
      pos.y += cyc * 0.48 + sin(uTime * 3.2 + seed * 11.0) * 0.03;
      pos.z += cos(uTime * 1.3 + seed * 13.0) * 0.09 * cyc;
      fadeAlpha = g * smooth01(0.0, 0.18, cyc) * (1.0 - smooth01(0.75, 1.0, cyc));
    } else {
      pos.x += sin(uTime * 0.75 + seed * 17.0) * 0.11;
      pos.y += mod(uTime * 0.15 + seed * 5.3, 1.1) - 0.3;
      pos.z += cos(uTime * 0.65 + seed * 13.0) * 0.11;
      fadeAlpha = g * (0.45 + 0.5 * abs(sin(uTime * 1.7 + seed * 21.0)));
    }
  } else if (animMode < 8.5) {
    pos.x += (sin(uTime * 11.5 + seed * 23.0) * 0.018) * (0.4 + clamp(aux, -1.0, 2.0));
    pos.y = aAnchor.y + (aPos.y - aAnchor.y) * g * (0.94 + 0.09 * sin(uTime * 13.0 + seed * 5.0));
    fadeAlpha = g;
  } else {
    // animMode >= 8.5: ORBIT around aAnchor
    float speed = abs(aux) > 0.001 ? aux : 0.35;
    float spinBoost = (uActionAge >= 0.0 && uActionAge < 2.0) ? exp(-uActionAge * 1.35) * 2.8 * (speed >= 0.0 ? 1.0 : -1.0) : 0.0;
    float rot = uTime * speed + spinBoost;
    float c = cos(rot);
    float s = sin(rot);
    vec3 rel = (aPos - aAnchor) * mix(0.25, 1.0, g);
    pos = aAnchor + vec3(rel.x * c - rel.z * s, rel.y, rel.x * s + rel.z * c);
    norm = vec3(norm.x * c - norm.z * s, norm.y, norm.x * s + norm.z * c);
    fadeAlpha = smooth01(0.0, 0.3, g);
  }

  if (uActionAge >= 0.0 && uActionAge < 2.0) {
    float distToTap = length(pos - uActionCenter);
    float ringT = uActionAge - distToTap * 0.18;
    if (ringT > 0.0 && ringT < 1.3) {
      pos.y += exp(-ringT * 2.9) * sin(ringT * 9.5) * 0.042;
    }
  }

  vec4 worldPos = uModel * vec4(pos, 1.0);
  vec3 N = safeNorm(mat3(uModel) * norm);
  vec3 V = safeNorm(uCamPos - worldPos.xyz);

  float ndv = clamp(dot(N, V), -1.0, 1.0);
  if (ndv < -0.36 && (matId < 2.5 || (matId > 6.5 && matId < 7.5))) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vColor = vec3(0.0);
    vAlpha = 0.0;
    vLuma = 0.0;
    vSeed = 0.0;
    return;
  }

  float l1On = smooth01(uLightBirth.x, uLightBirth.x + 0.6, uTime);
  float l2On = smooth01(uLightBirth.y, uLightBirth.y + 0.6, uTime);

  vec3 Lkey = safeNorm(uKeyDir);
  float diffKey = max(dot(N, Lkey), 0.0);
  vec3 Hkey = safeNorm(Lkey + V);
  float specKey = safePow(max(dot(N, Hkey), 0.0), 48.0);
  float fresnel = safePow(clamp(1.0 - abs(ndv), 0.0, 1.0), 2.8);

  vec3 pLight = vec3(0.0);
  float pSpec = 0.0;
  if (uPointLight1.w > 0.01 && l1On > 0.01) {
    vec3 d1 = (uModel * vec4(uPointLight1.xyz, 1.0)).xyz - worldPos.xyz;
    float dist1 = length(d1);
    vec3 l1 = d1 / max(0.02, dist1);
    float atten1 = (uPointLight1.w * 0.42 * l1On) / (1.0 + dist1 * dist1 * 1.6);
    float ndl1 = max(dot(N, l1), 0.0);
    pLight += uPointColor1 * (0.10 + 0.56 * ndl1) * atten1;
    pSpec += safePow(max(dot(N, safeNorm(l1 + V)), 0.0), 44.0) * atten1;
  }
  if (uPointLight2.w > 0.01 && l2On > 0.01) {
    vec3 d2 = (uModel * vec4(uPointLight2.xyz, 1.0)).xyz - worldPos.xyz;
    float dist2 = length(d2);
    vec3 l2 = d2 / max(0.02, dist2);
    float atten2 = (uPointLight2.w * 0.38 * l2On) / (1.0 + dist2 * dist2 * 1.6);
    float ndl2 = max(dot(N, l2), 0.0);
    pLight += uPointColor2 * (0.08 + 0.52 * ndl2) * atten2;
    pSpec += safePow(max(dot(N, safeNorm(l2 + V)), 0.0), 44.0) * atten2;
  }

  float frontFacing = smooth01(-0.28, 0.28, ndv);
  float occlude = mix(0.24, 1.0, frontFacing);

  // Max highlight ceiling (#E8D8A0 = 0.9098, 0.8471, 0.6275 — never pure white)
  vec3 maxIvory = vec3(0.9098, 0.8471, 0.6275);
  vec3 litColor = aColor;

  if (matId < 0.5) {
    // 0: Indigo cover & parchment pages illuminated gently by sanctuary lampLight
    float shade = 0.24 + 0.44 * diffKey;
    litColor = aColor * (shade * uKeyColor + pLight * 0.34) + maxIvory * (specKey * 0.10 + pSpec * 0.08);
  } else if (matId < 1.5) {
    // 1: Bronze metal shadow -> fluted warm gold -> #E8D8A0 edge glint
    float wrap = clamp(diffKey * 0.76 + max(ndv, 0.0) * 0.24, 0.0, 1.0);
    vec3 bronzeShadow = vec3(aColor.r * 0.16, aColor.g * 0.09, aColor.b * 0.03);
    vec3 richGold = vec3(aColor.r * 0.90, aColor.g * 0.60, aColor.b * 0.18) * (0.34 + wrap * 0.64) + aColor * pLight * 0.18;
    float glint = safePow(clamp(specKey * 0.90 + pSpec * 0.48, 0.0, 1.1), 1.45);
    vec3 highlightEdge = maxIvory * (glint * 0.58) + vec3(0.88, 0.66, 0.22) * (fresnel * 0.22);
    litColor = mix(bronzeShadow, richGold, wrap) + highlightEdge;
    litColor *= occlude;
  } else if (matId < 2.5) {
    // 2: Ruby, sapphire & teal stone accents
    float facetGlint = safePow(max(dot(N, safeNorm(Lkey + V)), 0.0), 48.0);
    litColor = aColor * (0.34 + 0.54 * diffKey + pLight * 0.24) + maxIvory * (facetGlint * 0.58 + pSpec * 0.28);
    litColor *= occlude;
  } else if (matId < 3.5) {
    // 3: Breathing tide plume / wispy indigo mist
    float shimmer = 0.70 + 0.22 * sin(uTime * 3.2 + seed * 29.0);
    float spark = step(0.972, fract(seed * 41.7 + sin(uTime * 1.4) * 0.1)) * 0.34;
    litColor = aColor * (0.68 * shimmer + fresnel * 0.24) + maxIvory * spark;
  } else if (matId < 4.5) {
    // 4: Cratered lunar disc (lichen + maria + stamp + ivory rim)
    float edgeGlow = safePow(clamp(1.0 - abs(ndv), 0.0, 1.0), 2.3) * 0.24;
    litColor = aColor * (0.54 + 0.38 * diffKey) + maxIvory * edgeGlow;
  } else if (matId < 5.5) {
    // 5: Spectral cloak silhouettes with rimmed light
    float incident = max(dot(N, Lkey), 0.0);
    float glint = safePow(max(dot(N, safeNorm(vec3(-0.74, 0.40, 0.54))), 0.0), 2.2);
    vec3 shade = vec3(0.02, 0.05, 0.12) + vec3(0.04, 0.14, 0.32) * (0.35 + 0.40 * N.z);
    vec3 edge = vec3(0.45, 0.72, 0.88) * (fresnel * 0.32 + glint * 0.20);
    litColor = shade + aColor * incident * 0.58 + edge;
  } else if (matId < 6.5) {
    // 6: Glass / seafoam crest / mist sparkle
    float glassRim = safePow(clamp(1.0 - abs(ndv), 0.0, 1.0), 2.6);
    float streak = safePow(max(dot(N, safeNorm(vec3(-0.62, 0.25, 0.74))), 0.0), 20.0);
    litColor = aColor * (0.30 + glassRim * 0.76) + uPointColor1 * (pSpec * 0.35 + streak * 0.28);
    fadeAlpha *= (0.34 + glassRim * 0.50 + streak * 0.24);
  } else if (matId < 7.5) {
    // 7: Patina marble masonry, timber & moss
    float velvet = safePow(clamp(1.0 - abs(ndv), 0.0, 1.0), 1.9);
    litColor = aColor * (0.30 + 0.52 * diffKey + pLight * 0.30) + aColor * velvet * 0.20 + maxIvory * (specKey * 0.10 + pSpec * 0.10);
    litColor *= occlude;
  } else {
    // 8: Lantern flames & warm sanctuary lamps (capped softly <= #E8D8A0)
    litColor = aColor * (0.78 + 0.12 * sin(uTime * 10.0 + seed * 17.0));
  }

  gl_Position = uViewProj * worldPos;
  float distCam = max(1.6, gl_Position.w);
  gl_PointSize = clamp((aExtra.x * uPointScale * uPixelRatio * 46.0) / distCam, 3.2, 12.6);

  vec3 clampedCol = min(max(litColor, vec3(0.0)), maxIvory);
  vColor = clampedCol;
  vAlpha = clamp(aExtra.y * fadeAlpha, 0.0, 1.0);
  vLuma = clamp(dot(clampedCol, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
  vSeed = seed;
}
`;

export const ASCII_FRAG = /* glsl */ `#version 300 es
precision highp float;

uniform sampler2D uAtlas;

in vec3 vColor;
in float vAlpha;
in float vLuma;
in float vSeed;

out vec4 fragColor;

float safePow(float x, float y) {
  return pow(max(x, 0.0005), y);
}

vec3 safePow3(vec3 v, vec3 e) {
  return pow(max(v, vec3(0.0005)), e);
}

void main() {
  if (vAlpha <= 0.025) discard;

  vec2 d = abs(gl_PointCoord - vec2(0.5));
  if (max(d.x, d.y) > 0.45) discard;

  float normB = clamp(safePow(vLuma, 0.88), 0.02, 0.99);
  float slot = clamp(floor(normB * 14.0 + (vSeed - 0.5) * 1.8 + 1.0), 0.0, 15.0);
  float colIdx = mod(slot, 4.0);
  float rowIdx = floor(slot / 4.0);

  vec2 localUv = clamp(gl_PointCoord, vec2(0.08), vec2(0.92));
  vec2 atlasUv = vec2((colIdx + localUv.x) * 0.25, (rowIdx + localUv.y) * 0.25);

  float ink = texture(uAtlas, atlasUv).a;
  if (slot < 0.5) {
    float rDist = length(gl_PointCoord - vec2(0.5));
    ink = smoothstep(0.24, 0.08, rDist);
  }
  if (ink < 0.26) discard;

  // Hard ceiling at #E8D8A0 so no glyph ever blows out to pure white
  vec3 maxIvory = vec3(0.9098, 0.8471, 0.6275);
  vec3 col = min(max(safePow3(vColor, vec3(0.95)), vec3(0.0)), maxIvory);
  float alpha = clamp(ink * vAlpha, 0.0, 1.0);
  fragColor = vec4(col, alpha);
}
`;
