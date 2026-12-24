import * as THREE from 'three';
import { PALETTE } from '../world/classes';
import { signs } from './signs';
import { BEAM, GROUND, LIB, SPRAWL, SURFACE } from './glsl';
import { FACADE } from './walls';

const color = (h: number) => new THREE.Color().setHex(h, THREE.SRGBColorSpace);
const v3 = (c: THREE.Color) => new THREE.Vector3(c.r, c.g, c.b);

/** Uniforms shared by every material. Time and weather only ever touch these. */
export const U = {
  uTime: { value: 0 },
  /** 0 by day, 1 when lamps and windows are lit. */
  uNight: { value: 0 },
  /** Share of windows with a light on. */
  uLitP: { value: 0.4 },
  uWet: { value: 0 },
  uSnow: { value: 0 },
  /** What people have put up: 0 nothing, 1 in the days before Halloween, 2 around Christmas. -1 as long as nobody knows what day it is. */
  uFest: { value: -1 },
  /** 1 full summer leaf, 0 bare. */
  uLeaf: { value: 1 },
  uLeafTint: { value: new THREE.Color(1, 1, 1) },
  uGrassTint: { value: new THREE.Color(1, 1, 1) },
  uWind: { value: new THREE.Vector2(2, 0.6) },
  /** Wave height on the lake in feet, or -1 to follow the wind. */
  uWaves: { value: -1 },
  uSunDir: { value: new THREE.Vector3(-0.5, 0.7, 0.5).normalize() },
  uSunCol: { value: new THREE.Color(1, 0.95, 0.85) },
  uSkyTop: { value: color(0x5fa9dc) },
  uSkyMid: { value: color(0xa9d3ea) },
  uSkyLow: { value: color(0xe9efe9) },
  /** Fog start (m) and density (1/m). */
  uFog: { value: new THREE.Vector2(250, 0.00016) },
  /** 4 m raster: r street-lamp light, g distance from shore. */
  uAux: { value: null as THREE.DataTexture | null },
  /** One texel per chunk: 1 where the full-detail chunk is on screen. */
  uMask: { value: null as THREE.DataTexture | null },
  uGrid: { value: new THREE.Vector4() }, // x0, z0, chunk size, columns
  /** Width of far trees, wider when fewer are drawn. */
  uThin: { value: 1 },
  /** Headlight or flashlight: position + brightness, direction + cosine of the edge. */
  uBeamP: { value: new THREE.Vector4(0, 0, 0, 0) },
  uBeamD: { value: new THREE.Vector4(1, 0, 0, 0.9) },
  /** Lit boxes: hand-built interiors. See rooms.ts. */
  uRooms: { value: 0 },
  uRoomP: { value: [0, 1, 2].map(() => new THREE.Vector4()) },
  uRoomS: { value: [0, 1, 2].map(() => new THREE.Vector4()) },
  uRoomL: { value: [0, 1, 2].map(() => new THREE.Vector4()) },
  uPal: { value: PALETTE.map((h) => v3(color(h))) },
  /** Steep waves on the course that is being raced: middle, sine and cosine of the way they roll; half length, half width, height (0 for none) and crests; the time they are at. See game/race/bumps.ts. */
  uSwA: { value: new THREE.Vector4(0, 0, 0, 1) },
  uSwB: { value: new THREE.Vector4(1, 1, 0, 1) },
  uSwT: { value: 0 },
  /** The open boat somebody is driving: from the world into its hull, and 1 while there is one. The lake is left out inside of it, or it would stand in the cockpit whenever the stern goes down. */
  uHull: { value: new THREE.Matrix4() },
  uAfloat: { value: 0 },
};

interface Patch {
  name: string;
  vHead?: string;
  /** Runs after begin_vertex; may move `transformed`. */
  vBegin?: string;
  vNormal?: string;
  fHead?: string;
  /** Edits diffuseColor.rgb; `n` world normal, `w` world xz, `V` to the eye. */
  color?: string;
  /** Adds to totalEmissiveRadiance. */
  glow?: string;
  uniforms?: Record<string, { value: unknown }>;
}

/** Lambert material with world position, weather, lamp light and sky fog. */
export function lambert(p: Patch, params: THREE.MeshLambertMaterialParameters = {}) {
  const m = new THREE.MeshLambertMaterial(params);
  m.name = p.name;
  m.customProgramCacheKey = () => p.name;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, p.uniforms);
    let v = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWP;\nvarying vec3 vWN;\nuniform float uTime;\nuniform vec2 uWind;\nuniform vec4 uGrid;\nuniform sampler2D uMask;\n${p.vHead ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${p.vBegin ?? ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q = vec4(transformed, 1.0); vec3 m = objectNormal;
        #ifdef USE_INSTANCING
          q = instanceMatrix * q; m = mat3(instanceMatrix) * m;
        #endif
        vWP = (modelMatrix * q).xyz; vWN = normalize(mat3(modelMatrix) * m); }`);
    if (p.vNormal) v = v.replace('#include <beginnormal_vertex>', p.vNormal);
    s.vertexShader = v;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWP;\nvarying vec3 vWN;\n${LIB}${BEAM}\n${p.fHead ?? ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 n = normalize(vWN), V = normalize(cameraPosition - vWP), glow = vec3(0.0);
        #ifdef DOUBLE_SIDED
          if (!gl_FrontFacing) n = -n;
        #endif
        vec2 w = vWP.xz;
        vec4 rm = roomAt(vWP);
        gDry = 1.0 - rm.a;
        ${p.color ?? ''}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse *= rm.a;
        reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * rm.a + diffuseColor.rgb * rm.rgb * (0.76 + 0.20 * n.y + 0.07 * n.x);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += glow + beam(diffuseColor.rgb, n);\n${p.glow ?? 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, max(vWP.y - 9.0, 0.0));'}`)
      .replace('#include <fog_fragment>', 'gl_FragColor.rgb = fogged(gl_FragColor.rgb, vWP);');
  };
  return m;
}

/** Hide geometry whose chunk is present in full detail. */
const HIDE = `{ int c = int(ch + 0.5), n = int(uGrid.w); if (texelFetch(uMask, ivec2(c % n, c / n), 0).r > 0.5) transformed = vec3(0.0, -99999.0, 0.0); }`;
const GRASSY = 'if (k >= 11 && k <= 15 || k == 19) c *= uGrassTint;';

/** Ground and decks: colour and pattern come from the class id per vertex. */
export function groundMaterial() {
  return lambert({
    name: 'ground',
    vHead: 'attribute float cls;\nflat varying float vCls;',
    vBegin: 'vCls = cls;',
    fHead: `flat varying float vCls;\nuniform vec3 uPal[48];\nuniform vec3 uGrassTint;\n${GROUND}`,
    color: `int k = int(vCls + 0.5);
      vec3 c = uPal[k];
      ${GRASSY}
      float hold = 1.0, px = max(fwidth(vWP.x), fwidth(vWP.z));
      if (n.y > 0.5) groundDetail(c, k, w, px, hold); else c *= 0.92 + 0.1 * vnoise(vec2(w.x + w.y, vWP.y) * 1.7);
      diffuseColor.rgb = weathered(c, n, w, hold);`,
  });
}

/** Metres a second the steep waves roll. */
export const PACE = 2.4;
/** The steep waves at a point: height, slope along the way they roll, how near a crest it is, and how much of a wave there is at all. `swell` in game/race/bumps.ts is the same for the hull. */
export const ROLLERS = /* glsl */ `
uniform vec4 uSwA, uSwB; uniform float uSwT;
vec4 rollers(vec2 p) {
  if (uSwB.z <= 0.0) return vec4(0.0);
  vec2 d = p - uSwA.xy; float u = -uSwA.z * d.x - uSwA.w * d.y, v = uSwA.w * d.x - uSwA.z * d.y, f = smoothstep(0.0, 1.0, clamp((1.0 - abs(u) / uSwB.x) / 0.35, 0.0, 1.0)) * smoothstep(0.0, 1.0, clamp((1.0 - abs(v) / uSwB.y) / 0.35, 0.0, 1.0));
  float a = (u - uSwT * ${PACE.toFixed(1)}) * uSwB.w + 0.5 * sin(v * 0.13), b = 0.5 + 0.5 * sin(a), h = pow(b, 1.4);
  return vec4(uSwB.z * f * h, uSwB.z * f * 0.7 * pow(max(b, 0.001), 0.4) * cos(a) * uSwB.w, h * f, f);
}
`;
/** The lake itself, heaped up. Where there is no height left it looks like the water around it. */
export function rollerMaterial() {
  return lambert({
    name: 'rollers',
    vHead: ROLLERS,
    vNormal: 'vec4 rr = rollers((modelMatrix * vec4(position, 1.0)).xz); vec3 objectNormal = normalize(vec3(0.0, 1.0, rr.y));',
    vBegin: 'transformed.y += rr.x + 0.015;',
    fHead: `uniform vec3 uPal[48];\nuniform vec2 uWind;\nuniform float uWaves;\n${WATER}\n${ROLLERS}`,
    color: `vec4 r = rollers(w); gSlope = -uSwA.zw * r.y; vec2 q = vec2(dot(w, vec2(uSwA.w, -uSwA.z)), dot(w, uSwA.zw)); // along a crest, and across it
      float lace = vnoise(q * vec2(1.5, 2.6)) * 0.42 + vnoise(q * vec2(4.6, 7.0) + 5.0) * 0.36 + vnoise(q * vec2(13.0, 17.0)) * 0.22, over = smoothstep(0.66, 1.0, r.z), back = smoothstep(0.15, 0.8, r.z) * step(0.0, -r.y);
      gCrest = 0.88 * smoothstep(0.74, 0.86, lace + 0.25 * over + 0.08 * back) * smoothstep(0.1, 0.4, r.z);
      vec3 c = uPal[27]; water(c, glow, 27, w, V, length(cameraPosition - vWP)); diffuseColor.rgb = c * (1.0 + r.w * (0.30 * r.z - 0.16));`,
    glow: '',
  });
}

export function waterMaterial() {
  return lambert({
    name: 'water',
    vHead: 'attribute float cls;\nflat varying float vCls;',
    vNormal: 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);',
    vBegin: 'vCls = cls;',
    fHead: `flat varying float vCls;\nuniform vec3 uPal[48];\nuniform vec2 uWind;\nuniform float uWaves;\nuniform mat4 uHull;\nuniform float uAfloat;\n${WATER}`,
    // The inside of the motorboat in game/models.ts, seen from above; a little wider toward the rail.
    color: 'if (uAfloat > 0.5) { vec3 h = (uHull * vec4(vWP, 1.0)).xyz; float u = h.x + 0.6; if (h.x > -2.69 && abs(h.z) < min(min(0.98 + u * 0.048, 0.98 - u * 0.065), min(1.22 - h.x * 0.318, 1.895 - h.x * 0.625)) + 0.2 * (h.y - 0.14)) discard; }\nint k = int(vCls + 0.5);\nvec3 c = uPal[k];\nwater(c, glow, k, w, V, length(cameraPosition - vWP));\ndiffuseColor.rgb = c;',
    glow: '',
  });
}

export const WATER = /* glsl */ `
vec2 gSlope = vec2(0.0); float gCrest = 0.0; // more slope and foam than the wind makes: rollers
void water(inout vec3 c, inout vec3 glow, int k, vec2 w, vec3 V, float dist) {
  vec3 ax = k == 27 ? auxAt(w) : vec3(0.0);
  vec2 gu = (w - uGrid.xy) / (uGrid.z * uGrid.w);
  if (gu.x > 0.995 || gu.x < 0.005 || gu.y < 0.005 || gu.y > 0.995) ax.yz = vec2(60.0, 1.0); // past the map edge it is all open lake
  float sp = length(uWind), open = ax.z, amp = k == 27 ? (uWaves < 0.0 ? clamp(0.25 + sp * 0.09, 0.25, 1.1) : clamp(0.28 + uWaves * 0.16, 0.28, 1.15)) * mix(0.42, 1.0, open) : 0.16 + sp * 0.02, t = uTime;
  vec2 wd = uWind / max(sp, 0.01), sd = vec2(-wd.y, wd.x);
  vec2 q = vec2(dot(w, wd), dot(w, sd));
  // Three wave trains; each fades out once it is finer than the pixels.
  vec2 g = vec2(0.0);
  float a1 = q.x * 0.42 - t * 1.5 + 1.6 * vnoise(q * 0.09), a2 = q.x * 1.25 + q.y * 0.5 - t * 2.6 + 2.0 * vnoise(q * 0.33 + 9.0), a3 = q.x * 3.1 - q.y * 1.9 - t * 4.2 + 2.0 * vnoise(q * 0.9);
  vec3 see = 1.0 - smoothstep(vec3(0.6), vec3(2.2), fwidth(vec3(a1, a2, a3))); // or they would draw rings on the lake
  g += vec2(1.0, 0.18) * cos(a1) * 0.10 * see.x / (1.0 + dist * dist * 2e-6);
  g += vec2(0.9, 0.4) * cos(a2) * 0.085 * see.y / (1.0 + dist * dist * 6e-5);
  g += vec2(0.8, -0.6) * cos(a3) * 0.07 * see.z / (1.0 + dist * dist * 6e-4);
  g = (g.x * wd + g.y * sd) * amp + gSlope;
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
  float fr = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  fr = min(fr, 0.72);
  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + 0.02;
  R = normalize(R);
  vec3 deep = c;
  if (k == 27) {
    float sh = ax.y;
    deep = mix(c, vec3(0.23, 0.50, 0.50), 1.0 - smoothstep(2.0, 45.0, sh));
    c = deep * (0.92 + 0.14 * vnoise(w * 0.011 + 3.0));
    float lace = vnoise(w * 1.4 + t * 0.2), edge = sh + 2.5 * vnoise(w * 0.12);
    float run = fract(edge / 11.0 + t * 0.075);
    float foam = ((1.0 - smoothstep(0.5, 1.8, sh)) * 0.7 + smoothstep(0.90, 1.0, run) * (1.0 - smoothstep(8.0, 30.0, sh)) * amp) * smoothstep(0.2, 0.8, open);
    foam = clamp(foam * smoothstep(0.25, 0.7, lace + 0.15), 0.0, 1.0);
    foam += open * smoothstep(6.5, 13.0, sp) * smoothstep(0.80, 0.93, vnoise(q * vec2(0.35, 0.1) - vec2(t * 0.5, 0.0))) * smoothstep(0.45, 0.8, lace) * 0.8 / (1.0 + dist * 0.002);
    foam = max(foam, clamp(gCrest, 0.0, 1.0));
    c = mix(c, vec3(0.86, 0.90, 0.90), foam);
    fr *= 1.0 - foam;
  } else c *= 0.9 + 0.2 * vnoise(w * 0.05);
  c *= 1.0 - fr;
  glow += skyAt(R) * fr;
  float s = max(dot(R, uSunDir), 0.0);
  glow += uSunCol * (pow(s, 220.0) * 1.6 + pow(s, 24.0) * 0.10);
  // Street lamps along the shore leave streaks in the water.
  if (uNight > 0.0) glow += LAMP * uNight * fr * 1.6 * auxAt(w - V.xz * (5.0 + 14.0 * mix(0.6, abs(sin(a2)), see.y))).x;
}
`;

let dots: THREE.DataTexture | null = null;
/** Random numbers, 256 by 256, for soft noise. */
function noise() {
  if (dots) return dots;
  const n = 256, a = new Uint8Array(n * n); let s = 20011;
  for (let i = 0; i < a.length; i++) a[i] = (s = (s * 48271) % 2147483647) >> 11;
  dots = new THREE.DataTexture(a, n, n, THREE.RedFormat);
  dots.wrapS = dots.wrapT = THREE.RepeatWrapping; dots.minFilter = dots.magFilter = THREE.LinearFilter; dots.unpackAlignment = 1; dots.needsUpdate = true;
  return dots;
}

/** Buildings close up: homes, roofs and trim, or, when `big`, shops and big buildings. */
export function facadeMaterial(big = false) {
  const m = lambert({
    name: big ? 'facade-big' : 'facade',
    uniforms: { uSigns: { value: signs() }, uNoise: { value: noise() } },
    vHead: 'attribute vec4 wuv;\nattribute vec4 inf;\nattribute vec4 lk;\nvarying vec2 vF;\nflat varying vec2 vLH;\nflat varying vec4 vInf;\nflat varying vec4 vLk;',
    vBegin: 'vF = wuv.xy * 0.01;\nvLH = wuv.zw * 0.01;\nvInf = inf;\nvLk = lk;',
    fHead: `varying vec2 vF;\nflat varying vec2 vLH;\nflat varying vec4 vInf;\nflat varying vec4 vLk;\n${FACADE}`,
    color: `vec3 c = pow(diffuseColor.rgb, vec3(2.2));
      facade(c, glow, n, V, vInf, vLk, vec4(vF, vLH), vWP, max(fwidth(vF.x), 1e-4), max(fwidth(vF.y), 1e-4));
      diffuseColor.rgb = weathered(c, n, w, 1.0);`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w + n.xz * 1.5, abs(n.y) > 0.5 ? max(vWP.y - 5.0, 0.0) : max(vF.y, 0.0));',
  }, { vertexColors: true });
  if (big) m.defines = { ...m.defines, BIG: 1 };
  return m;
}

/** Buildings in the distance: a plain window rhythm, lit at night. */
export function farMaterial() {
  return lambert({
    name: 'far',
    vHead: 'attribute float ch;\nattribute vec2 fst;\nflat varying vec2 vSt;',
    vBegin: `vSt = fst;\n${HIDE}`,
    fHead: 'flat varying vec2 vSt;',
    color: `vec3 c = pow(diffuseColor.rgb, vec3(2.2));
      if (n.y < 0.5) {
        float st = vSt.x, cw = st > 11.5 && st < 12.5 ? 1.6 : 3.1, u = dot(w, vec2(-n.z, n.x)) / cw, v = vWP.y / 3.25;
        float px = max(fwidth(u), fwidth(v)), on = st < 0.5 || st > 13.5 ? 0.0 : 1.0;
        vec2 id = floor(vec2(u, v));
        float b = band(fract(u), 0.24, 0.76, fwidth(u)) * band(fract(v), 0.25, 0.8, fwidth(v)), k = smoothstep(0.35, 1.0, px);
        float fr = 0.12 + 0.6 * pow(1.0 - max(dot(n, V), 0.0), 3.0);
        vec3 gl = mix(vec3(0.045, 0.055, 0.065), skyAt(reflect(-V, n)), st > 11.5 && st < 12.5 ? 0.55 : fr);
        c = mix(c, gl, mix(b, 0.29, k) * on * 0.9);
        float lit = step(1.0 - uLitP, h21(id + vSt.y));
        float sc = exp2(ceil(log2(max(px, 0.02) * 1.4))), lit2 = step(1.0 - uLitP * 0.42, h21(floor(vec2(u, v) / max(sc, 1.0)) + vSt.y * 1.7)); // coarser sparkle far away
        glow = vec3(1.0, 0.74, 0.44) * uNight * on * mix(b * lit, mix(0.16 * uLitP, 0.62 * lit2, 0.8), k) * 0.8;
      }
      diffuseColor.rgb = weathered(c, n, w, 1.0);`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, max(vWP.y - 5.0, 0.0));',
  }, { vertexColors: true });
}

/** A material for something that bends: shader code that fills pv and nv with the place and the normal of a corner. See anim/skin.ts. */
export interface Bending { name: string; head: string; call: string; uniforms: Record<string, { value: unknown }> }
const bent = (b?: Bending) => (b ? { uniforms: b.uniforms, vNormal: `${b.call}\nvec3 objectNormal = nv;` } : {});

/** Street furniture, rails and railings: vertex colours, with lights keyed by alpha. */
export function propMaterial(double = false, bend?: Bending) {
  return lambert({
    name: `${double ? 'prop2' : 'prop'}${bend ? `-${bend.name}` : ''}`,
    ...bent(bend),
    vHead: `${bend?.head ?? ''}\nattribute vec4 pcol;\nvarying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;`,
    vBegin: `${bend ? 'transformed = pv;\n' : ''}vCol = pcol;\nvOP = position;\nvON = normal;`,
    fHead: `varying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;\nuniform float uLeaf;\nuniform vec3 uLeafTint;\n${SURFACE}`,
    color: `int k = int(vCol.a * 255.0 + 0.5);
      float hold = 0.9;
      vec3 c = pow(vCol.rgb, vec3(2.2));
      if (k == 1) glow = LAMP * 3.0 * uNight;
      else if (k >= 2 && k <= 7) { // signals: 2-4 north-south, 5-7 east-west (red, yellow, green)
        float t = mod(uTime + (k > 4 ? 30.0 : 0.0), 60.0);
        int s = t < 25.0 ? 2 : t < 28.0 ? 1 : 0;
        float o = float((k - 2) % 3 == s);
        glow = c * o * 2.2;
        c *= 0.25 + 0.75 * o;
      } else if (k == 8) glow = c * (0.25 + 1.2 * uNight);
      else if (k == 9 || k == 10 || k == 15) { // glass, gloss paint, gloss paint with lamps on it at night
        float f = pow(1.0 - abs(dot(n, V)), 4.0);
        glow = skyAt(reflect(-V, n)) * (k == 9 ? 0.10 + 0.75 * f : 0.035 + 0.45 * f) + (k == 15 ? c * uNight * 0.3 : vec3(0.0));
      } else if (k == 11) glow = c * (0.06 + 1.3 * uNight); // tail light
      else if (k == 12) glow = c * 1.5; // always lit
      else if (k == 14) { float f = step(fract(uTime * 0.85 + dot(floor(w * 0.7), vec2(0.37, 0.61))), 0.42); glow = c * f * (1.2 + 1.6 * uNight); c *= 0.45 + 0.55 * f; } // amber lamp that blinks
      else if (k == 13) glow = mix(skyAt(reflect(-V, n)) * (0.10 + 0.75 * pow(1.0 - abs(dot(n, V)), 4.0)), vec3(0.62, 0.44, 0.22), uNight); // a window, lit at night
      else if (k >= 20) surface(c, glow, k, vOP, normalize(vON), n, V, max(length(fwidth(vOP)) * 0.6, 1e-4), hold);
      diffuseColor.rgb = weathered(c, n, w, k == 9 ? 0.3 : hold);`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, max(vWP.y - 9.0, 0.0)) * 0.8;',
  }, double ? { side: THREE.DoubleSide } : {});
}

/** Shadows of thin sheets. A chain-link fence lets nearly all light through, so it throws none. */
export function thinDepth() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  m.customProgramCacheKey = () => 'thin-depth';
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 pcol;\nvarying float vCode;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCode = pcol.a * 255.0;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCode;').replace('#include <clipping_planes_fragment>', 'if (abs(vCode - 27.0) < 0.5 || abs(vCode - 40.0) < 0.5 || abs(vCode - 60.0) < 0.5) discard;\n#include <clipping_planes_fragment>');
  };
  return m;
}

/** Shadows of something that bends. */
export function bentDepth(b: Bending) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.customProgramCacheKey = () => `depth-${b.name}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, b.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${b.head}`).replace('#include <begin_vertex>', `${b.call}\nvec3 transformed = pv;`);
  };
  return m;
}

/** Flat artwork: signs, flags, shirts. `lit` makes it glow at night. */
export function decalMaterial(map: THREE.Texture, lit = 0, double = false, bend?: Bending) {
  map.colorSpace = THREE.SRGBColorSpace;
  return lambert({
    name: `decal${lit > 0 ? 1 : 0}${bend ? `-${bend.name}` : ''}`,
    ...bent(bend),
    vHead: bend?.head,
    vBegin: bend && 'transformed = pv;',
    uniforms: { uLit: { value: lit }, ...bend?.uniforms },
    fHead: 'uniform float uLit;',
    color: 'if (diffuseColor.a < 0.5) discard;\nglow = diffuseColor.rgb * uLit * (0.25 + 1.1 * uNight);',
  }, { map, side: double ? THREE.DoubleSide : THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}

/** See-through glass: shopfronts, glasshouses, train windows. */
export function glassMaterial(tint = 0xbfd8d8, opacity = 0.16) {
  return lambert({
    name: 'glass',
    color: `float f = pow(1.0 - abs(dot(n, V)), 3.0);
      glow = mix(skyAt(reflect(-V, n)), vec3(0.10, 0.09, 0.08), gDry * 0.85) * (0.12 + 0.75 * f);
      diffuseColor.a = clamp(diffuseColor.a + 0.6 * f, 0.0, 1.0);`,
    glow: '',
  }, { color: tint, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
}

/** Trees: leaf density and colour follow the season. With THIN defined, crowns have holes for the weeks in between. */
export function treeMaterial(far = false) {
  return lambert({
    name: far ? 'fartree' : 'tree',
    vHead: far
      ? 'attribute vec4 tpos;\nattribute vec3 tdat;\nattribute float ch;\nuniform float uThin;\nvarying vec4 vT;'
      : 'attribute float crown;\nattribute vec3 hub;\nuniform float uLeaf;\nvarying vec4 vT;',
    vBegin: far
      ? `float sd = fract(tpos.x * 0.37 + tpos.z * 0.71);
         float away = distance(cameraPosition.xz, tpos.xz + modelMatrix[3].xz), wide = tdat.y * uThin * (1.0 + 0.5 * smoothstep(900.0, 2300.0, away));
         transformed = vec3(tpos.x + position.x * wide, tpos.y + position.y * tdat.x, tpos.z + position.z * wide);
         vT = vec4(1.0, sd, position.y, 0.0);
         { int c = int(tpos.w + 0.5), n = int(uGrid.w); if (texelFetch(uMask, ivec2(c % n, c / n), 0).r > 0.5) transformed = vec3(0.0, -99999.0, 0.0); }`
      : `float sd = fract(dot(instanceMatrix[3].xz, vec2(0.37, 0.71)));
         if (crown > 0.5) transformed = mix(hub, transformed, 0.84 + 0.16 * uLeaf);
         { float s = crown * position.y * position.y, a = uTime * (1.1 + sd) + instanceMatrix[3].x * 0.2; transformed.xz += (uWind * 0.006 + vec2(sin(a), cos(a * 0.8)) * 0.012 * (0.4 + length(uWind) * 0.12)) * s; }
         vT = vec4(crown, sd, position.y, 0.0);`,
    fHead: 'varying vec4 vT;\nuniform float uLeaf;\nuniform vec3 uLeafTint;',
    color: `vec3 c = vec3(0.17, 0.125, 0.09);
      if (vT.x > 0.5) {
        #ifdef THIN
        // Half in leaf: what is there of the crown, in clumps, and some trees later than others.
        { float k = clamp(uLeaf + 1.1 * (vT.y - 0.5) * uLeaf * (1.0 - uLeaf), 0.0, 1.0); if (0.62 * vnoise3(vWP * 2.3) + 0.38 * vnoise3(vWP * 6.1) > mix(0.24, 0.82, k)) discard; }
        #endif
        ${far ? 'float g = vnoise(vWP.xz * 0.6);' : 'float g = vnoise3(vWP * vec3(1.1, 1.5, 1.1)) * 0.65 + 0.35 * vnoise3(vWP * 3.4);'}
        vec3 leaf = mix(vec3(0.115, 0.255, 0.07), vec3(0.29, 0.40, 0.10), vT.y * 0.55 + 0.35 * g) * uLeafTint;
        c = leaf * (0.50 + 0.85 * g);
        ${far ? `// Bare trees far away are a see-through haze of twigs (alpha to coverage).
        float full = smoothstep(0.1, 0.8, uLeaf);
        diffuseColor.a = mix(0.42, 1.0, full);
        c = mix(vec3(0.105, 0.088, 0.075), c, full);` : ''}
        c *= 0.62 + 0.5 * smoothstep(0.25, 1.0, vT.z);
      }
      diffuseColor.rgb = weathered(c, n, w, ${far ? '0.8 * uLeaf' : '0.8'});`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, 5.0) * 0.55;',
  // Alpha only decides how many samples a far tree covers. It must not reach the canvas, or the page would show through.
  }, far ? { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } : { side: THREE.FrontSide });
}

/** Cars and other instanced props with per-instance paint. */
export function carMaterial() {
  return lambert({
    name: 'car',
    vHead: 'attribute vec4 pcol;\nvarying vec4 vCol;',
    vBegin: 'vCol = pcol;',
    fHead: 'varying vec4 vCol;',
    color: `vec3 c = pow(vCol.rgb, vec3(2.2)) * mix(vec3(1.0), diffuseColor.rgb, step(0.5, vCol.a));
      float fr = 0.05 + 0.7 * pow(1.0 - max(dot(n, V), 0.0), 4.0);
      glow = skyAt(reflect(-V, n)) * fr * 0.55;
      diffuseColor.rgb = weathered(c, n, w, 0.95);`,
  });
}

/** Distant decks and tracks. */
export function farDeckMaterial() {
  return lambert({
    name: 'fardeck',
    vHead: 'attribute float ch;\nattribute float cls;\nflat varying float vCls;',
    vBegin: `vCls = cls;\n${HIDE}`,
    vNormal: 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);',
    fHead: 'flat varying float vCls;\nuniform vec3 uPal[48];',
    color: 'diffuseColor.rgb = weathered(uPal[int(vCls + 0.5)], n, w, 0.8);',
  }, { side: THREE.DoubleSide });
}

/** Distant ground: coloured from the 2 m class map, and past its edge from the
 *  coarse lake / land map that carries the shoreline to the horizon. */
export function farGroundMaterial(classes: THREE.DataTexture, res: number, outer: THREE.DataTexture, half: number) {
  return lambert({
    name: 'farground',
    uniforms: { uCls: { value: classes }, uOuter: { value: outer }, uRes: { value: new THREE.Vector2(res, half) } },
    fHead: `uniform sampler2D uCls;\nuniform sampler2D uOuter;\nuniform vec2 uRes;\nuniform vec3 uPal[48];\nuniform vec3 uGrassTint;\nuniform vec2 uWind;\nuniform float uWaves;\nuniform sampler2D uMask;\n${SPRAWL}\n${WATER}\nbool loaded(vec2 g) { return g.x >= 0.0 && g.y >= 0.0 && g.x < uGrid.w && g.y < uGrid.w && texelFetch(uMask, ivec2(g), 0).r > 0.5; }`,
    color: `
      vec2 g = (w - uGrid.xy) / uGrid.z;
      ivec2 q = ivec2(floor((w - uGrid.xy) / uRes.x)), sz = textureSize(uCls, 0);
      int k = 0;
      if (q.x >= 0 && q.y >= 0 && q.x < sz.x && q.y < sz.y) k = int(texelFetch(uCls, q, 0).r * 255.0 + 0.5);
      // Make way for the detailed ground, but only where there is some: chunks on the edge of the map are partly empty.
      // It goes on for a step and a half under the edge of what is loaded, or the sky would shine through between the two.
      if (k > 0 && loaded(g + vec2(1.5, 1.5) / uGrid.z) && loaded(g + vec2(1.5, -1.5) / uGrid.z) && loaded(g + vec2(-1.5, 1.5) / uGrid.z) && loaded(g - vec2(1.5, 1.5) / uGrid.z)
        && min(min(texelFetch(uCls, max(q - ivec2(1, 0), 0), 0).r, texelFetch(uCls, min(q + ivec2(1, 0), sz - 1), 0).r), min(texelFetch(uCls, max(q - ivec2(0, 1), 0), 0).r, texelFetch(uCls, min(q + ivec2(0, 1), sz - 1), 0).r)) > 0.0) discard;
      if (k == 0) k = int(texture(uOuter, w / (2.0 * uRes.y) + 0.5).r * 255.0 + 0.5);
      vec3 c = uPal[k];
      ${GRASSY}
      if (k >= 27 && k <= 29) water(c, glow, k, w, V, length(cameraPosition - vWP));
      else {
        if (k == 36) c = sprawl(w, max(fwidth(w.x), fwidth(w.y)));
        c = weathered(c * (0.93 + 0.12 * vnoise(w * 0.03)), vec3(0.0, 1.0, 0.0), w, 0.9);
        if (k == 36) glow += LAMP * uNight * (0.03 + 0.5 * step(0.985, h21(floor(w / 14.0))) * smoothstep(9.0, 2.0, fwidth(w.x)));
      }
      diffuseColor.rgb = c;`,
  });
}
