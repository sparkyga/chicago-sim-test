import * as THREE from 'three';
import { C, PALETTE } from '../world/classes';
import { signs } from './signs';
import { G, YEAR } from './leaves';
import { DRIFT_LIFT, DRIFT_V, FAR_SNOW, TURF, TURF_GLSL } from './turf';
import { BEAM, GROUND, LIB, SPRAWL, SURFACE, UNDER } from './glsl';
import { FACADE } from './walls';
import { LIGHTS, PATCH, seasoned, within } from './patch';

const color = (h: number) => new THREE.Color().setHex(h, THREE.SRGBColorSpace);
const v3 = (c: THREE.Color) => new THREE.Vector3(c.r, c.g, c.b);

/** Uniforms shared by every material. Time and weather only ever touch these. */
export const U = {
  uTime: { value: 0 },
  /** The figures in the walk lights: how many there are, and x, z and radius of a corner where the lamp is lit and empty. See landmarks/walk.ts. */
  uWalk: { value: new THREE.Vector4(1, 0, 0, 0) },
  /** 0 by day, 1 when lamps and windows are lit. */
  uNight: { value: 0 },
  /** Share of windows with a light on. */
  uLitP: { value: 0.4 },
  /** The hour of the day in Chicago with its part, 0 to 24: when a shop is open. */
  uHour: { value: 12 },
  /** How far the rooms have their lamps on: before the street does, from the last hour of the sun on. */
  uDusk: { value: 0 },
  uWet: { value: 0 },
  uSnow: { value: 0 },
  /** Whether people have hung up wreaths and lights on their houses. -1 as long as nobody knows what day it is. The lights in the gardens have `uFest`, see leaves.ts. */
  uDeco: { value: -1 },
  /** Ice along the banks and the shore, 0 to 1. */
  uIce: { value: 0 },
  /** 1 full summer leaf, 0 bare. */
  uLeaf: { value: 1 },
  uLeafTint: { value: new THREE.Color(1, 1, 1) },
  /** Leaves on the ground, dandelions and clover, falling snow: each 0 to 1. */
  uFallen: { value: 0 }, uBloom: { value: 0 }, uFall: { value: 0 },
  /** 1 while grass grows, 0 while it sleeps. */
  uGreen: { value: 1 },
  /** Depth of the snow in metres. */
  uDeep: { value: 0 },
  uGrassTint: { value: new THREE.Color(1, 1, 1) },
  uWind: { value: new THREE.Vector2(2, 0.6) },
  /** Wave height on the lake in feet, or -1 to follow the wind. */
  uWaves: { value: -1 },
  uSunDir: { value: new THREE.Vector3(-0.5, 0.7, 0.5).normalize() },
  uSunCol: { value: new THREE.Color(1, 0.95, 0.85) },
  uSkyTop: { value: color(0x5fa9dc) },
  uSkyMid: { value: color(0xa9d3ea) },
  uSkyLow: { value: color(0xe9efe9) },
  /** The horizon on the side of the sun, and which side that is, also when it is below the horizon. */
  uSkyWarm: { value: color(0xf2f0de) },
  uDawn: { value: new THREE.Vector2(1, 0) },
  /** The lake over sand, what stands on the banks of ponds and shows in them, rain that falls on water and in puddles (0 to 1), and mist that lies on the water in the morning. */
  uShoal: { value: color(0x86bcbc) }, uBank: { value: color(0x4a6b3a) }, uRain: { value: 0 }, uMist: { value: 0 },
  /** Last touch on the colours of everything outdoors: added to the middle tones, black and white stay as they are. */
  uTone: { value: new THREE.Vector3() },
  /** Fog start (m) and density (1/m). */
  uFog: { value: new THREE.Vector2(250, 0.00016) },
  /** 4 m raster: r street-lamp light, g distance from shore. */
  uAux: { value: null as THREE.DataTexture | null },
  /** One texel per chunk: 1 where the full-detail chunk is on screen. */
  uMask: { value: null as THREE.DataTexture | null },
  uGrid: { value: new THREE.Vector4() }, // x0, z0, chunk size, columns
  /** 1 once the city around the map is drawn: the far ground then ends where the map does. */
  uAround: { value: 0 },
  /** At 1 the amber lamps that blink are dark: for a moment that belongs to one light. */
  uStill: { value: 0 },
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
  /** Something as large as a block that hangs over the city, a hand (landmarks/table): its middle, x, height and z, and how dark its shadow is; which way it points, cosine and sine. */
  uOver: { value: new THREE.Vector4(0, 0, 0, 0) },
  uOverD: { value: new THREE.Vector2(1, 0) },
  /** A round piece of 1909 (landmarks/postcards): x and z of its middle, radius, 0 for none, and how large the trees in it are. */
  uPast: { value: new THREE.Vector4(0, 0, 0, 1) },
  /** How much of an old photograph the whole picture is, 0 to 1. */
  uAged: { value: 0 },
  /** A flock that covers the sky, going west: how much of the sun it takes, and the metres it has flown. See landmarks/plates/flock.ts. */
  uFlock: { value: new THREE.Vector2(0, 0) },
  /** A patch of another season, see patch.ts. */
  ...PATCH,
  /** What a show does to lamps and windows, see patch.ts. */
  ...LIGHTS,
};

/** How much snow covers the ground here, and how wet it is: for steps, tires and whatever else is no picture. Not `U.uSnow`, which knows nothing of a patch of another season. */
export const snowAt = (x: number, z: number) => { const k = within(x, z); return U.uSnow.value * (1 - k) + PATCH.uIn.value[0].y * k; };
export const wetAt = (x: number, z: number) => { const k = within(x, z); return U.uWet.value * (1 - k) + PATCH.uIn.value[0].x * k; };

interface Patch {
  name: string;
  vHead?: string;
  /** Runs after begin_vertex; may move `transformed`. Whoever reads the season here calls `seasonNow(p)` with the place it is for, or the corner itself decides. */
  vBegin?: string;
  vNormal?: string;
  fHead?: string;
  /** Edits diffuseColor.rgb; `n` world normal, `w` world xz, `V` to the eye. */
  color?: string;
  /** Adds to totalEmissiveRadiance. */
  glow?: string;
  /** Changes `normal`, the one the light uses, in view space. */
  normal?: string;
  uniforms?: Record<string, { value: unknown }>;
}

/** The place where a shadow is looked up moves off the surface along its normal. On the far side of a double-sided sheet that has to be the other way, or a sheet
 *  that is drawn once for each side shades itself in stripes. */
const SHADOWS = THREE.ShaderChunk.shadowmap_pars_fragment.replace('vSunShadowWorldNormal * sunLightShadow', `
#ifdef DOUBLE_SIDED
  (gl_FrontFacing ? 1.0 : -1.0) *
#endif
vSunShadowWorldNormal * sunLightShadow`);

/** Lambert material with world position, weather, lamp light and sky fog. */
export function lambert(p: Patch, params: THREE.MeshLambertMaterialParameters = {}) {
  const m = new THREE.MeshLambertMaterial(params);
  m.name = p.name;
  m.customProgramCacheKey = () => p.name;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, p.uniforms);
    let v = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWP;\nvarying vec3 vWN;\nuniform float uTime;\nuniform vec2 uWind;\nuniform vec4 uGrid;\nuniform sampler2D uMask;\n${p.vHead ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${p.vBegin?.includes('seasonNow') ? '' : '//season//'}\n${p.vBegin ?? ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q = vec4(transformed, 1.0); vec3 m = objectNormal;
        #ifdef USE_INSTANCING
          q = instanceMatrix * q; m = mat3(instanceMatrix) * m;
        #endif
        #ifdef USE_BATCHING
          q = batchingMatrix * q; m = mat3(batchingMatrix) * m;
        #endif
        vWP = (modelMatrix * q).xyz; vWN = normalize(mat3(modelMatrix) * m); }`);
    if (p.vNormal) v = v.replace('#include <beginnormal_vertex>', p.vNormal);
    const own = (k: string) => !!p.uniforms?.[k] && p.uniforms[k] !== (U as Record<string, unknown>)[k] && p.uniforms[k] !== (G as Record<string, unknown>)[k];
    const V = seasoned(v, own);
    s.vertexShader = V.code.replace('//season//', V.names.length ? 'seasonNow((modelMatrix * vec4(transformed, 1.0)).xyz);' : '');
    const f = s.fragmentShader
      .replace('#include <shadowmap_pars_fragment>', SHADOWS)
      .replace('#include <common>', `#include <common>\nvarying vec3 vWP;\nvarying vec3 vWN;\n${LIB}${BEAM}${UNDER}\n${p.fHead ?? ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 n = normalize(vWN), V = normalize(cameraPosition - vWP), glow = vec3(0.0);
        #ifdef DOUBLE_SIDED
          if (!gl_FrontFacing) n = -n;
        #endif
        vec2 w = vWP.xz;
        seasonNow(vWP);
        vec4 rm = roomAt(vWP);
        gDry = 1.0 - rm.a;
        ${p.color ?? ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${p.normal ?? ''}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse *= rm.a;
        if (uOver.w > 0.0) { float o = overhead(vWP); reflectedLight.directDiffuse *= 1.0 - o; reflectedLight.indirectDiffuse *= 1.0 - 0.22 * o; }
        if (uFlock.x > 0.0) { float o = flocked(vWP); reflectedLight.directDiffuse *= 1.0 - o; reflectedLight.indirectDiffuse *= 1.0 - 0.3 * uFlock.x; }
        reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * rm.a + diffuseColor.rgb * rm.rgb * (0.76 + 0.20 * n.y + 0.07 * n.x);
        reflectedLight.indirectDiffuse *= gSky; reflectedLight.directDiffuse *= 0.5 + 0.5 * gSky;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += glow + beam(diffuseColor.rgb, n);\n${p.glow ?? 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, max(vWP.y - 9.0, 0.0));'}`)
      .replace('#include <fog_fragment>', 'gl_FragColor.rgb = fogged(gl_FragColor.rgb, vWP);');
    const F = seasoned(f, own);
    s.fragmentShader = F.code;
    for (const n of new Set([...V.names, ...F.names])) s.uniforms[`w_${n}`] = s.uniforms[n];
  };
  return m;
}

/** While a piece of the city is in 1909 no tower stands behind it: outside of the circle nothing of the map is higher than an old roof. */
const LOWER = `if (uPast.z > 0.0) { vec3 tw = (modelMatrix * vec4(transformed, 1.0)).xyz; if (tw.y > 21.0 && distance(tw.xz, uPast.xy) > uPast.z) transformed.y -= (tw.y - 21.0) * 0.985; }`;
/** Hide geometry whose chunk is present in full detail. */
const HIDE = `{ int c = int(ch + 0.5), n = int(uGrid.w); if (texelFetch(uMask, ivec2(c % n, c / n), 0).r > 0.5) transformed = vec3(0.0, -99999.0, 0.0); }`;

/** What every ground shader looks up first: `px` size of a pixel in metres, `lies` and `wide` from the cover map, noise in four sizes at three scales. */
const LOOK = `float px = max(fwidth(vWP.x), fwidth(vWP.z));
      vec3 bump = vec3(0.0); vec4 lies, wide; coverAt(w, lies, wide);
      vec3 nA = noise4(w * TURN, 290.0).rgb; vec4 nB = noise4(w, 33.0), nF = noise4(w, 4.7);`;

/** `bump` is a slope in world space. */
const TILT = 'normal = normalize(normal + mat3(viewMatrix) * bump);';

/** Ground and decks: colour and pattern come from the class id per vertex. */
export function groundMaterial() {
  return lambert({
    name: 'ground', uniforms: TURF, normal: TILT,
    vHead: 'attribute float cls;\nflat varying float vCls;',
    vBegin: 'vCls = cls;',
    fHead: `flat varying float vCls;\nuniform vec3 uPal[49];\n${GROUND}\n${TURF_GLSL}`,
    color: `int k = int(vCls + 0.5); bool rug = k == ${C.TURF}; if (rug) k = ${C.PITCH}; // artificial turf: a pitch for snow, rain and light, with a green of its own that no season changes
      if (uPast.z > 0.0) k = before(k, w);
      vec3 c = uPal[k];
      float hold = 1.0;
      ${LOOK}
      if (rug && k == ${C.PITCH}) c = vec3(0.072, 0.180, 0.074) * (0.93 + 0.14 * nB.b + 0.26 * (1.0 - smoothstep(0.012, 0.06, px)) * (nF.a - 0.5));
      else if (n.y > 0.5) { if (!soft(k)) groundDetail(c, k, w, px, hold); turf(c, k, w, px, lies, wide, nA, nB, nF); }
      else if (k == 24) { // the bank of a pond: earth and roots, stones, and green that creeps down
        vec4 q = noise4(vec2(w.x + w.y, vWP.y * 1.7), 3.1), r = noise4(vec2((w.x - w.y) * 0.8, vWP.y), 1.3);
        c = SOIL * (0.75 + 0.9 * q.b) * (0.8 + 0.5 * r.b);
        c = mix(c, vec3(0.27, 0.255, 0.23) * (0.75 + 0.5 * r.a), smoothstep(0.58, 0.66, q.g * 0.55 + 0.45 * q.b));
        c = mix(c, uPal[14] * (0.45 + 0.4 * r.b), smoothstep(0.42, 0.62, r.g) * (0.25 + 0.45 * uGreen));
      } else c *= 0.92 + 0.1 * vnoise(vec2(w.x + w.y, vWP.y) * 1.7);
      gSky = skyOver(k, lies, wide);
      bool hard_ = !soft(k) && k != 16 && k != 17; float shop = hard_ ? wide.z : 0.0; vec3 shine = vec3(0.0);
      if (uWet > 0.02 && hard_ && n.y > 0.5 && gDry < 0.2) {
        float low = nB.g * 0.55 + nA.b * 0.27 + nB.b * 0.18, pool = smoothstep(0.640, 0.655, low + (roadway(k) ? 0.06 * (1.0 - smoothstep(0.2, 1.4, lies.x)) : -0.015)) * smoothstep(0.35, 0.9, uWet) * (1.0 - uSnow);
        vec2 tilt = vec2(nF.b - 0.5, nF.g - 0.5) * 0.10 * (1.0 - pool); float rings = 0.0;
        if (uRain > 0.0 && px < 0.06) { vec2 r = rainRings(w, 0.36); rings = r.x * pool; tilt += r.y * 0.05 * pool; }
        shine = mirrored(w, V, mix(0.30, 1.0, pool), shop, 0.35 + 0.65 * smoothstep(1.0, 9.0, lies.w), tilt) * uWet * (1.0 - 0.8 * uSnow) + uSkyLow * rings * 0.30;
        c *= 1.0 - 0.45 * pool * uWet;
      }
      diffuseColor.rgb = groundSnow(c, k, n, w, px, lies, wide, nA, nB, nF, hold, bump);`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, max(vWP.y - 9.0, 0.0)) + shine + diffuseColor.rgb * SHOP * (shop * uNight * clamp(uLitP * 2.0, 0.2, 1.0) * (1.0 - gDry) * 0.98);',
  });
}

/** Snow with a thickness, over lawns and along the curbs. See world/build/drift.ts. */
export function driftMaterial() {
  return lambert({
    name: 'drift', uniforms: TURF, normal: TILT,
    vHead: DRIFT_V, vBegin: DRIFT_LIFT,
    fHead: `varying vec2 vSide;\nvarying float vBank;\nuniform vec3 uPal[49];\n${TURF_GLSL}`,
    color: `if (uDeep < 0.012) discard;
      ${LOOK}
      vec3 c;
      if (vBank > 0.5) { // clean on top, grey where the plow and the cars have been
        float grey = (1.0 - vSide.y) * (0.35 + 0.9 * nB.g) * (1.0 - 0.6 * uFall);
        c = mix(SNOW, vec3(0.36, 0.35, 0.35), clamp(grey * 0.75 + 0.25 * smoothstep(0.5, 0.7, nF.r), 0.0, 0.85)) * (0.90 + 0.16 * nF.g);
        bump = vec3(nF.g - 0.5, 0.0, nF.b - 0.5) * 0.5 * (1.0 - smoothstep(0.02, 0.1, px));
      } else if (vSide.x > 0.5) c = SNOW * (0.84 + 0.12 * vSide.y + 0.10 * (nF.b - 0.5)); // where a shovel cut it
      else gSky = skyOver(11, lies, wide), c = groundSnow(uPal[11], 11, n, w, px, lies, wide, nA, nB, nF, 1.0, bump);
      diffuseColor.rgb = c;`,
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
    fHead: `uniform vec3 uPal[49];\nuniform vec2 uWind;\nuniform float uWaves;\n${WATER}\n${ROLLERS}`,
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
    fHead: `flat varying float vCls;\nuniform vec3 uPal[49];\nuniform vec2 uWind;\nuniform float uWaves;\nuniform mat4 uHull;\nuniform float uAfloat;\n${WATER}`,
    // The inside of the motorboat in game/models.ts, seen from above; a little wider toward the rail.
    color: 'if (uAfloat > 0.5) { vec3 h = (uHull * vec4(vWP, 1.0)).xyz; float u = h.x + 0.6; if (h.x > -2.69 && abs(h.z) < min(min(0.98 + u * 0.048, 0.98 - u * 0.065), min(1.22 - h.x * 0.318, 1.895 - h.x * 0.625)) + 0.2 * (h.y - 0.14)) discard; }\nint k = int(vCls + 0.5);\nvec3 c = uPal[k];\nwater(c, glow, k, w, V, length(cameraPosition - vWP));\ndiffuseColor.rgb = c;',
    glow: '',
  });
}

export const WATER = /* glsl */ `
/** Ice at the edge of the water in deep winter: a sheet as wide as the cold makes it, its rim ragged, and pancakes that float before it.
 *  \`sh\` metres to the bank, \`wide\` how far it reaches. x: how much of it covers this spot, y: how white it is. */
vec2 rimIce(vec2 w, float sh, float wide, float dist) {
  wide *= uIce * (0.45 + 1.1 * vnoise(w * 0.040 + 7.0));
  float in_ = wide - sh + 2.2 * (vnoise(w * 0.30) - 0.5) + 0.8 * (vnoise(w * 1.4) - 0.5), px = max(fwidth(w.x), fwidth(w.y)), lie = smoothstep(-px, px + 0.06, in_);
  float snow = smoothstep(0.55 - 0.5 * uSnow, 0.95 - 0.5 * uSnow, vnoise(w * 0.5 + 3.0) * 0.6 + 0.4 * vnoise(w * 2.3) + 0.12 * min(in_, 3.0)), crack = 1.0 - smoothstep(0.004, 0.022 + px, abs(vnoise(w * 0.55 + 20.0) - 0.5) * 0.9);
  float white = max(snow, 0.55 * crack * (1.0 - smoothstep(0.1, 0.5, px)));
  if (lie < 0.99 && in_ > -6.0 && px < 0.5) { // pancakes, fewer the farther out
    vec2 q = (w + 0.10 * vec2(sin(uTime * 0.7 + w.y * 0.5), cos(uTime * 0.6 + w.x * 0.4))) / 1.15, i = floor(q), f = fract(q) - 0.5;
    float r = h21(i + 5.0), size = 0.20 + 0.24 * h21(i + 9.0), d = length(f - (vec2(h21(i + 1.0), h21(i + 2.0)) - 0.5) * 0.4) + 0.07 * (vnoise(w * 4.0) - 0.5), b = px / 1.15;
    float cake = (1.0 - smoothstep(size - b, size + b, d)) * step(r, 0.92 + in_ * 0.16) * (1.0 - smoothstep(0.2, 0.5, px));
    white = mix(mix(0.35 + 0.5 * uSnow, 0.95, smoothstep(size - 0.09, size - 0.03, d)), white, lie); lie = max(lie, cake);
  }
  return vec2(lie, white);
}
uniform vec3 uShoal, uBank; uniform float uMist;
vec2 gSlope = vec2(0.0); float gCrest = 0.0; // more slope and foam than the wind makes: rollers
void water(inout vec3 c, inout vec3 glow, int k, vec2 w, vec3 V, float dist) {
  vec3 ax = k == 27 ? auxAt(w) : vec3(0.0);
  vec2 gu = (w - uGrid.xy) / (uGrid.z * uGrid.w);
  if (gu.x > 0.995 || gu.x < 0.005 || gu.y < 0.005 || gu.y > 0.995) ax.yz = vec2(60.0, 1.0); // past the map edge it is all open lake
  float sp = length(uWind), open = ax.z, amp = k == 27 ? (uWaves < 0.0 ? clamp(0.25 + sp * 0.09, 0.25, 1.1) : clamp(0.28 + uWaves * 0.16, 0.28, 1.15)) * mix(0.42, 1.0, open) : 0.10 + sp * 0.02, t = uTime;
  vec2 wd = uWind / max(sp, 0.01), sd = vec2(-wd.y, wd.x);
  vec2 q = vec2(dot(w, wd), dot(w, sd));
  // Gusts run over the water: ruffled and darker where they are, smooth between them.
  #ifdef LITE
    float ruffle = 0.5 + 0.5 * sin(q.x * 0.024 - t * 0.18 + 1.7 * sin(q.y * 0.037 + 0.9 * sin(q.x * 0.011)));
  #else
    float ruffle = smoothstep(0.35, 0.72, vnoise(vec2(q.x * 0.013 - t * 0.10, q.y * 0.026)));
  #endif
  amp *= mix(0.62, 1.25, ruffle);
  // Three wave trains; each fades out once it is finer than the pixels. The noise that bends one makes the crests of the next short, or they would be stripes from shore to shore.
  vec2 g = vec2(0.0);
  float b1 = vnoise(q * vec2(0.10, 0.06)), b2 = vnoise(q * 0.31 + 9.0), b3 = vnoise(q * 0.9);
  float a1 = q.x * 0.42 + q.y * 0.07 - t * 1.5 + 2.2 * b1, a2 = q.x * 1.15 + q.y * 0.66 - t * 2.6 + 2.4 * b2, a3 = q.x * 2.7 - q.y * 2.3 - t * 4.2 + 2.0 * b3;
  vec3 see = 1.0 - smoothstep(vec3(0.6), vec3(2.2), fwidth(vec3(a1, a2, a3))); // or they would draw rings on the lake
  g += vec2(1.0, 0.18) * cos(a1) * 0.17 * b2 * see.x / (1.0 + dist * dist * 2e-6);
  g += vec2(0.87, 0.5) * cos(a2) * 0.15 * b3 * see.y / (1.0 + dist * dist * 6e-5);
  g += vec2(0.76, -0.65) * cos(a3) * 0.12 * b1 * see.z / (1.0 + dist * dist * 6e-4);
  g = (g.x * wd + g.y * sd) * amp + gSlope;
  float rings = 0.0;
  if (uRain > 0.0 && dist < 26.0) { vec2 r = rainRings(w, 0.62); rings = r.x * (1.0 - smoothstep(8.0, 26.0, dist)); g += r.y * 0.10; }
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
  float fr = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  fr = min(fr, 0.72);
  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + 0.02;
  R = normalize(R);
  vec3 deep = c;
  if (k == 27) {
    float sh = ax.y, bed = gu.x > 0.995 || gu.x < 0.005 || gu.y < 0.005 || gu.y > 0.995 ? 63.0 : 63.75 * texture(uAux, gu).a;
    c *= 1.0 - 0.15 * ruffle * open; deep = mix(c, uShoal, max(1.0 - smoothstep(2.0, 40.0, bed), 0.3 * (1.0 - smoothstep(1.0, 9.0, sh)))); // pale means shallow, and a little the light along a wall
    
    #ifdef LITE
      c = deep * (0.94 + 0.10 * ruffle);
    #else
      c = deep * (0.92 + 0.14 * vnoise(w * 0.011 + 3.0));
    #endif

    float foam = 0.0;
    if (sh < 30.0) { // Lines of foam run up the beach, sharp in front and torn behind; the last one spreads and sinks into the sand. Less along a wall than on sand.
      float lace = vnoise(w * 1.4 + t * 0.2), edge = sh + 2.5 * vnoise(w * 0.12), sand = 1.0 - smoothstep(14.0, 34.0, bed);
      float run = fract(edge / 11.0 + t * 0.075), near = 1.0 - smoothstep(6.0, 26.0, sh), wash = (2.6 + 1.6 * sin(t * 0.47 + (edge - sh) * 3.0)) * mix(0.42, 1.0, sand);
      foam = ((1.0 - smoothstep(wash, wash + 0.5, sh)) * mix(0.55, 1.0, smoothstep(wash - 1.4, wash, sh)) + smoothstep(0.80, 0.97, run) * smoothstep(1.0, 0.98, run) * near * min(1.0, amp * 1.5) * smoothstep(0.62, 1.0, run + 0.5 * lace)) * max(smoothstep(0.2, 0.8, open), 0.8 * sand);
      lace = lace * 0.55 + 0.45 * vnoise(w * 4.3 - t * 0.3); foam = smoothstep(0.0, 0.16, foam * 1.25 - 0.95 * (1.0 - lace) + 0.12) * min(1.0, foam * 2.0) * 0.92; // torn, not see-through
    }
    if (sp > 6.5) foam += open * smoothstep(6.5, 13.0, sp) * smoothstep(0.80, 0.93, vnoise(q * vec2(0.35, 0.1) - vec2(t * 0.5, 0.0))) * smoothstep(0.45, 0.8, vnoise(w * 1.4 + t * 0.2)) * 0.8 / (1.0 + dist * 0.002);
    foam = max(foam, clamp(gCrest, 0.0, 1.0));
    c = mix(c, vec3(0.86, 0.90, 0.90), foam);
    fr *= 1.0 - foam;
  } else c *= 0.9 + 0.2 * vnoise(w * 0.05);
  // What a pond or the river mirrors low down is not the bright horizon but the trees on the far bank.
  vec3 sky = skyAt(R);
  if (k != 27 && R.y < 0.40) {
    vec2 a = normalize(R.xz + 1e-4);
    #ifdef LITE
      float top = 0.15 + 0.16 * vnoise(a * 4.0 + 9.0 + w * 0.004), tone = 0.95;
    #else
      float top = 0.13 + 0.16 * vnoise(a * 4.0 + 9.0 + w * 0.004) + 0.05 * vnoise(a * 17.0 + 40.0), tone = 0.7 + 0.5 * vnoise(a * 25.0 + 60.0 + R.y * 30.0);
    #endif
    sky = mix(sky, uBank * tone, 0.85 * smoothstep(top + 0.03, top - 0.03, R.y));
  }
  float open_ = 1.0;
  if (uIce > 0.0 && k != 28) {
    float sh = k == 27 ? ax.y : texture(uAux, gu).g * 63.75;
    if (sh < 28.0) { vec2 ice = rimIce(w, sh, k == 27 ? mix(3.5, 11.0, open) : 4.2, dist); c = mix(c, mix(vec3(0.27, 0.36, 0.41), vec3(0.88, 0.92, 0.98), ice.y * (k == 27 ? 1.0 : smoothstep(3.4, 0.8, sh) * 0.75 + 0.25)), ice.x); open_ = 1.0 - ice.x; fr *= 1.0 - 0.85 * ice.x; }
  }
  c *= 1.0 - fr;
  glow += sky * fr;
  float s = max(dot(R, uSunDir), 0.0);
  glow += uSunCol * (pow(s, 220.0) * 1.1 + pow(s, 24.0) * 0.10) * open_;
  // Glitter toward the sun: single facets that flash up, as large as a few pixels at any distance.
  if (uSunCol.r > 0.05 && uFog.y < 0.002) {
    vec3 F = normalize(vec3(-V.x, V.y + 0.02, -V.z)); vec2 e = normalize(F.xz + 1e-4), u = uSunDir.xz / max(length(uSunDir.xz), 0.01);
    float way = pow(max(dot(e, u), 0.0), 26.0) * smoothstep(0.75, 0.05, abs(F.y - uSunDir.y)) * open_;
    if (way > 0.02) {
      float px = max(length(fwidth(w)) * 0.7, 0.05), size = exp2(ceil(log2(px * 2.0))); vec2 c2 = vec2(dot(w, u) * 1.3, dot(w, vec2(-u.y, u.x)) * 0.8) / size, i = floor(c2), f = abs(fract(c2) - 0.5);
      float r = h21(i), on = sin(t * (1.6 + 2.0 * r) + r * 90.0);
      glow += uSunCol * 1.5 * smoothstep(0.99 - 0.45 * way * (0.15 + amp), 1.0, on) * way * smoothstep(0.5, 0.25, f.x + f.y);
    }
  }
  glow += uSkyLow * rings * 0.40;
  if (uMist > 0.0) { float m = uMist * smoothstep(0.35, 0.75, vnoise(w * 0.020 + vec2(t * 0.03, 0.0)) * 0.65 + vnoise(w * 0.07 - vec2(0.0, t * 0.05)) * 0.35) * smoothstep(6.0, 70.0, dist) * 0.75; c *= 1.0 - m; glow = mix(glow, mix(uSkyLow, uSkyWarm, 0.5) * 0.92, m); }
  // The city draws strokes of light toward whoever is out on the lake.
  if (uNight > 0.0 && k == 27 && V.y < 0.30) {
    vec2 e = normalize(-V.xz + 1e-4); float town = smoothstep(-0.1, 0.7, dot(e, vec2(-0.87, 0.5)));
    if (town > 0.0) { float a = atan(e.y, e.x) * 70.0 + 1.2 * g.x * 6.0, r = h11(floor(a) + 300.0), x = abs(fract(a) - 0.5); glow += mix(AMBER, vec3(0.95, 0.90, 0.80), fract(r * 7.0)) * uNight * uLitP * town * open_ * (1.0 - hazeTo(900.0)) * step(0.45, r) * r * smoothstep(0.42, 0.08, x) * smoothstep(0.02 + 0.28 * r * r, 0.0, V.y) * (0.35 + 0.65 * smoothstep(-0.3, 0.6, cos(a2 + 2.0 * b3))) * 0.55; }
  }
  // Street lamps along the shore leave streaks in the water.
  if (uNight > 0.0) glow += LAMP * uNight * fr * 1.6 * auxAt(w - V.xz * (5.0 + 14.0 * mix(0.6, abs(sin(a2)), see.y))).x;
  if (blue_ > 0.0) glow += vec3(0.012, 0.045, 0.085) * uNight * blue_ * (0.7 + 0.6 * vnoise(w * 0.05 + uTime * 0.05)); // it glows a little by itself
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
    vHead: 'attribute vec4 wuv;\nattribute vec4 inf;\nattribute vec4 lk;\nattribute vec4 entry;\nuniform vec4 uPast;\nvarying vec2 vF;\nflat varying vec2 vLH;\nflat varying vec4 vInf;\nflat varying vec4 vLk;',
    vBegin: 'vF = wuv.xy * 0.01;\nvLH = wuv.zw * 0.01;\nvInf = inf;\n#ifdef USE_COLOR_ALPHA\nvInf.z += 256.0 * floor(255.5 - color.a * 255.0);\nfloat door_ = floor(entry.w * 127.0 + 0.5);\nif (door_ < 126.5) vInf.z += 65536.0 * (door_ < 0.0 ? door_ + 256.0 : door_);\n#endif\nvLk = lk;\n' + LOWER, // PLAN of look.ts, in what is missing from full cover
    fHead: `varying vec2 vF;\nflat varying vec2 vLH;\nflat varying vec4 vInf;\nflat varying vec4 vLk;\n${FACADE}`,
    color: `vec3 c = pow(diffuseColor.rgb, vec3(2.2));
      facade(c, glow, n, V, vInf, vLk, vec4(vF, vLH), vWP, max(fwidth(vF.x), 1e-4), max(fwidth(vF.y), 1e-4));
      if (abs(n.y) < 0.5 && (int(vInf.y + 0.5) & 64) == 0) gSky = 1.0 - 0.34 * exp(-max(vF.y, 0.0) * 0.8);
      diffuseColor.rgb = weathered(c, n, w, 1.0);`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w + n.xz * 1.5, abs(n.y) > 0.5 ? max(vWP.y - 5.0, 0.0) : max(vF.y, 0.0));',
  }, { vertexColors: true });
  if (big) m.defines = { ...m.defines, BIG: 1 };
  return m;
}

/** A wall of windows that somebody switches one by one, laid over the real one: the same wall to the last brick, but what is lit comes from `cells`, a column for every half
 *  window and a row for every floor; alpha 0 leaves the wall behind it as it is. For towers with double windows, such as landmarks/arcade/wall.ts. `part`: 0 has windows of its own, 1 goes by the
 *  floor, 2 is the top. `out` is how many metres it stands in front, so that the two do not flicker; `high` and `base`: the height of a floor, and of the wall below the first. */
export function switchboardMaterial(cells: { value: THREE.DataTexture }, out: { value: number }, columns: number, floors: number, high: number, base: number) {
  const m = lambert({
    name: 'switchboard', uniforms: { uCells: cells, uOut: out, uSigns: { value: signs() }, uNoise: { value: noise() } },
    vHead: 'attribute vec4 wuv;\nattribute vec4 inf;\nattribute vec4 lk;\nattribute float part;\nuniform float uOut;\nvarying vec2 vF;\nflat varying vec2 vLH;\nflat varying vec4 vInf;\nflat varying vec4 vLk;\nflat varying float vPart;',
    vBegin: 'vF = wuv.xy;\nvLH = wuv.zw;\nvInf = inf;\nvLk = lk;\nvPart = part;\ntransformed += normalize(normal) * uOut;',
    fHead: `uniform sampler2D uCells;\nvarying vec2 vF;\nflat varying vec2 vLH;\nflat varying vec4 vInf;\nflat varying vec4 vLk;\nflat varying float vPart;\n${FACADE}`,
    color: `vec3 c = pow(diffuseColor.rgb, vec3(2.2));
      float pu = max(fwidth(vF.x), 1e-4), pv = max(fwidth(vF.y), 1e-4), cw = vLH.x / ${columns.toFixed(1)}, fh = ${high.toFixed(5)}, iv = clamp(floor((vF.y - ${base.toFixed(2)}) / fh), 0.0, ${(floors - 1).toFixed(1)}), fv = vF.y - ${base.toFixed(2)} - iv * fh;
      float iu = clamp(floor(vF.x / cw), 0.0, ${(columns - 1).toFixed(1)}), fu = vF.x - (iu + 0.5) * cw;
      ivec2 at = vPart < 0.5 ? ivec2(int(iu) * 2 + (fu > 0.0 ? 1 : 0), int(iv)) : ivec2(${columns * 2}, vPart < 1.5 ? int(iv) : ${floors});
      vec4 cell = texelFetch(uCells, at, 0);
      if (cell.a < 0.5) discard;
      facade(c, glow, n, V, vInf, vLk, vec4(vF, vLH), vWP, pu, pv);
      glow = vec3(0.0);
      if (vPart < 0.5) {
        vec2 half_ = vec2(0.64, ${((high - 0.95) / 2).toFixed(4)}), q = vec2(abs(fu) - 0.695, fv - 0.6 - half_.y), e = vec2(pu, pv);
        float box = band(q.x, -half_.x, half_.x, e.x) * band(q.y, -half_.y, half_.y, e.y), d = length(max(abs(q) - half_, 0.0));
        glow = cell.rgb * 2.0 * (box * (0.92 + 0.16 * (q.y / half_.y)) + (1.0 - box) * 0.2 * pow(max(0.0, 1.0 - d / 0.42), 2.0));
      }
      diffuseColor.rgb = weathered(c, n, w, 1.0);`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w + n.xz * 1.5, max(vF.y, 0.0));',
  }, { vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  m.defines = { ...m.defines, BIG: 1, LITE: 1 }; // the program for big buildings; one sees it from far away
  return m;
}

/** Buildings in the distance: a plain window rhythm, lit at night. */
export function farMaterial() {
  return lambert({
    name: 'far',
    vHead: 'attribute float ch;\nattribute vec2 fst;\nuniform vec4 uPast;\nflat varying vec2 vSt;',
    vBegin: `vSt = fst;\n${LOWER}\n${HIDE}`,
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

/** The face of a walk light, drawn stroke by stroke so that it is sharp from any distance: `p` from -0.5 to 0.5, x to the right as one sees it. */
const WALKER = /* glsl */ `
float lineS(vec2 p, vec2 a, vec2 b, float r) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)) - r; }
float walkS(vec2 p, float s) { // s: 1 in full stride, 0 with the legs passing, -1 the other way round
  float d = length(p - vec2(0.015, 0.355)) - 0.085, k = abs(s);
  d = min(d, lineS(p, vec2(0.0, 0.175), vec2(-0.015, -0.03), 0.082));
  d = min(d, lineS(p, vec2(0.02, 0.2), vec2(0.02 + 0.1 * k, 0.05), 0.036)); d = min(d, lineS(p, vec2(0.02 + 0.1 * k, 0.05), vec2(0.09 + 0.14 * k, 0.05 + 0.05 * k), 0.034));
  d = min(d, lineS(p, vec2(-0.02, 0.2), vec2(-0.03 - 0.13 * k, 0.07), 0.036)); d = min(d, lineS(p, vec2(-0.03 - 0.13 * k, 0.07), vec2(0.03 - 0.13 * k, -0.05), 0.034));
  d = min(d, lineS(p, vec2(0.0, -0.05), vec2(0.04 + 0.055 * k, -0.21), 0.05)); d = min(d, lineS(p, vec2(0.04 + 0.055 * k, -0.21), vec2(0.0 + 0.13 * k, -0.4), 0.041)); d = min(d, lineS(p, vec2(0.13 * k, -0.415), vec2(0.07 + 0.13 * k, -0.405), 0.032));
  d = min(d, lineS(p, vec2(-0.01, -0.05), vec2(0.03 - 0.1 * k, -0.22), 0.05)); d = min(d, lineS(p, vec2(0.03 - 0.1 * k, -0.22), vec2(-0.05 - 0.15 * k, -0.38), 0.041)); d = min(d, lineS(p, vec2(-0.05 - 0.15 * k, -0.395), vec2(0.0 - 0.15 * k, -0.42), 0.032));
  return d;
}
float handS(vec2 p) {
  float d = lineS(p, vec2(-0.05, -0.14), vec2(0.05, -0.18), 0.165);
  d = min(d, lineS(p, vec2(-0.155, -0.08), vec2(-0.17, 0.2), 0.042)); d = min(d, lineS(p, vec2(-0.055, -0.05), vec2(-0.06, 0.34), 0.044)); d = min(d, lineS(p, vec2(0.05, -0.05), vec2(0.055, 0.33), 0.044)); d = min(d, lineS(p, vec2(0.15, -0.1), vec2(0.165, 0.24), 0.042));
  return min(d, lineS(p, vec2(0.14, -0.26), vec2(0.3, -0.02), 0.047));
}`;

/** The two edges of a wire (build/alleys.ts) lie on one line until they are drawn apart here, across to the eye: never thinner than part of a pixel, or it would break into dots, and gone where nobody would see it. */
const WIRED = `{ float e = pcol.a * 255.0; if (e > 16.5 && e < 18.5) {
  vec3 q = (modelMatrix * vec4(transformed, 1.0)).xyz - cameraPosition, s = cross(normal, q); float d = length(q), r = max(length(normal) * 0.04, d * uPx * 0.36) * (1.0 - smoothstep(210.0, 330.0, d));
  transformed += s / max(length(s), 1e-5) * (e > 17.5 ? r : -r); } }`;

/** Street furniture, rails and railings: vertex colours, with lights keyed by alpha. Snow settles on it, but not on a figure, which bends: in first person one would look at arms covered in snow. */
export function propMaterial(double = false, bend?: Bending, /** For what stands on the roofs of the map: it comes down with them, see LOWER. */ mapped = false) {
  return lambert({
    name: `${double ? 'prop2' : 'prop'}${bend ? `-${bend.name}` : ''}`,
    ...bent(bend), uniforms: { ...bend?.uniforms, uMapped: { value: mapped ? 1 : 0 }, uPx: G.uPx },
    vHead: `${bend?.head ?? ''}\nattribute vec4 pcol;\nuniform vec4 uPast;\nuniform float uMapped, uPx, uSnow;\nvarying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;`,
    vBegin: `${bend ? 'transformed = pv;\n' : ''}vCol = pcol;\nvOP = position;\nvON = normal;\nif (uMapped > 0.5) { ${LOWER} ${WIRED} if (abs(pcol.a * 255.0 - 19.0) < 0.5 && uSnow > 0.12) transformed *= 0.0; }`,
    fHead: `varying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;\nuniform float uLeaf, uStill;\nuniform vec3 uLeafTint;\nuniform vec4 uWalk;\n${SURFACE}${WALKER}`,
    color: `int k = int(vCol.a * 255.0 + 0.5);
      float hold = ${bend ? '0.0' : '0.9'};
      vec3 c = pow(vCol.rgb, vec3(2.2));
      if (k == 1) glow = LAMP * 3.0 * uNight;
      else if (k == 7) hold = 0.3; // on the roadway, where tires keep the snow off
      else if (k == 14) { // lamps of a traffic light: red is the program of the light, green which lamp. The same rule as light() in landmarks/street/net.ts
        int b = int(vCol.r * 255.0 + 0.5), i = b & 7, l = int(vCol.g * 255.0 + 0.5);
        float g = i < 2 ? 25.0 : i < 5 ? 15.0 : i == 5 ? 33.0 : 17.0, t = mod(uTime - float(b >> 3) * 1.875 - (i == 1 ? 30.0 : i == 3 ? 20.0 : i == 4 ? 40.0 : i == 6 ? 38.0 : 0.0), 60.0);
        float o;
        if (l < 60) {
          o = float(l == (t < g ? 2 : t < g + 3.0 ? 1 : 0));
          c = l == 0 ? vec3(1.0, 0.044, 0.028) : l == 1 ? vec3(1.0, 0.56, 0.03) : vec3(0.038, 0.74, 0.195);
        } else { // the walk light: green from 100 to 200 is how high, blue how far to the right. White while one may start, then a hand that blinks, then the hand
          vec2 p = vec2(vCol.b, (vCol.g * 255.0 - 100.0) * 0.01) - 0.5;
          float e = max(fwidth(p.x), fwidth(p.y)) * 0.7, dark = distance(w, uWalk.yz) < uWalk.w ? 1.0 : 0.0, d = 1.0;
          bool go = dark > 0.5 || t < g - 7.0;
          if (dark < 0.5) {
            if (!go) d = handS(p);
            else if (uWalk.x < 1.5) d = walkS(p, 1.0);
            else { float s = step(0.5, fract(t)); d = min(walkS((p - vec2(-0.215, -0.02)) / 0.86, s), walkS((p - vec2(0.225, -0.02)) / 0.86, 1.0 - s)) * 0.86; d = min(d, lineS(p, vec2(-0.12, 0.04), vec2(0.11, 0.04), 0.03)); }
          }
          float on = go ? 1.0 : t < g ? step(0.5, fract(t)) : 1.0, far = smoothstep(0.05, 0.4, e); // from far off only a spot of light is left of it
          o = on * mix(smoothstep(e, -e, d), 0.3, far);
          c = go ? vec3(0.88, 0.9, 0.82) : vec3(0.56, 0.085, 0.004); // a deep orange; brighter it burns out to yellow
          if (dark > 0.5) { o = 0.0; float q = max(abs(p.x), abs(p.y)); glow = c * (0.1 + 0.16 * step(0.5, fract(p.x * 14.0)) * step(0.5, fract(p.y * 14.0))) * smoothstep(0.5, 0.44, q) * (0.6 + 1.6 * uNight); } // lit, and nobody in it
        }
        glow += c * o * 2.2;
        c *= l < 60 ? 0.25 + 0.75 * o : o;
      } else if (k == 8) glow = c * (0.25 + 1.2 * uNight);
      else if (k == 9 || k == 10 || k == 15) { // glass, gloss paint, gloss paint with lamps on it at night
        float f = pow(1.0 - abs(dot(n, V)), 4.0);
        vec3 R = reflect(-V, n);
        glow = skyAt(R) * (k == 9 ? (0.10 + 0.75 * f) * open_(R, vWP.y) : 0.035 + 0.45 * f) + (k == 15 ? c * uNight * 0.3 : vec3(0.0));
        // Dark panes of hand-built houses, all of one colour: somebody switches on the light when the ring of g.lamps.wake has passed.
        if (k == 9 && uWake.w > 0.52 && uLitP >= uWake.w - 0.001 && abs(n.y) < 0.2 && distance(c, vec3(0.0210, 0.0315, 0.0400)) < 0.012 && h21(floor(vec2(vWP.x + vWP.z, vWP.y) / vec2(13.0, 3.5))) <= (uWake.w - 0.52) / 0.48) glow = mix(glow, vec3(0.62, 0.44, 0.22), uNight);
      } else if (k == 16) { // metal: sky, sun and the darker ground in it, all in its own colour
        vec3 r = reflect(-V, n), q = skyAt(vec3(r.x, abs(r.y), r.z));
        glow = c * (mix(vec3(dot(q, vec3(0.3, 0.5, 0.2))), q, 0.2) * mix(0.12, 1.15, smoothstep(-0.35, 0.45, r.y)) + uSunCol * (pow(max(dot(r, uSunDir), 0.0), 28.0) * 0.9 + pow(max(dot(r, uSunDir), 0.0), 5.0) * 0.16));
        c *= 0.62;
      } else if (k == 11) glow = c * (0.06 + 1.3 * uNight); // tail light
      else if (k == 12) glow = c * 1.5; // always lit
      else if (k == 14) { float f = step(fract(uTime * 0.85 + dot(floor(w * 0.7), vec2(0.37, 0.61))), 0.42) * (1.0 - uStill); glow = c * f * (1.2 + 1.6 * uNight); c *= 0.45 + 0.55 * f; } // amber lamp that blinks
      else if (k == 13) { vec3 R = reflect(-V, n); glow = mix(skyAt(R) * ((0.10 + 0.75 * pow(1.0 - abs(dot(n, V)), 4.0)) * open_(R, vWP.y)), vec3(0.62, 0.44, 0.22), uNight); } // a window, lit at night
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
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCode;').replace('#include <clipping_planes_fragment>', 'if (abs(vCode - 27.0) < 0.5 || abs(vCode - 40.0) < 0.5 || abs(vCode - 41.0) < 0.5 || abs(vCode - 46.0) < 0.5 || abs(vCode - 60.0) < 0.5 || abs(vCode - 62.0) < 0.5) discard;\n#include <clipping_planes_fragment>');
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

/** Flat artwork: signs, flags, shirts. `lit` makes it glow at night; as an object it can change later. */
export function decalMaterial(map: THREE.Texture, lit: number | { value: number } = 0, double = false, bend?: Bending) {
  map.colorSpace = THREE.SRGBColorSpace;
  return lambert({
    name: `decal${typeof lit !== 'number' || lit > 0 ? 1 : 0}${bend ? `-${bend.name}` : ''}`,
    ...bent(bend),
    vHead: bend?.head,
    vBegin: bend && 'transformed = pv;',
    uniforms: { uLit: typeof lit === 'number' ? { value: lit } : lit, ...bend?.uniforms },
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

/** Trees beyond the detailed chunks: ten triangles each, in the colours of their species. */
export function farTreeMaterial() {
  return lambert({
    name: 'fartree',
    uniforms: G,
    vHead: `attribute vec4 tpos;\nattribute vec3 tdat;\nuniform float uThin;\nvarying vec4 vT;\nflat varying vec4 vWear;\n${YEAR}`,
    vBegin: `float many = step(15.5, tdat.z), sort = floor(tdat.z - 16.0 * many), sd = fract(tdat.z) / 0.9; // 16 more for a clump of trees
         float away = distance(cameraPosition.xz, tpos.xz + modelMatrix[3].xz), wide = tdat.y * uThin * (1.0 + mix(0.5 * smoothstep(900.0, 2300.0, away), 0.55 * smoothstep(1800.0, 6000.0, away), many));
         float fir = step(9.5, sort), hi = step(0.5, position.y);
         wide *= mix(sort < 0.5 ? mix(0.72, 1.18, hi) : sort > 3.5 && sort < 5.5 ? mix(1.0, 0.7, hi) : 1.0, mix(1.0, sort > 10.5 ? 0.6 : 0.12, hi), fir);
         transformed = vec3(tpos.x + position.x * wide, tpos.y + (position.y - (sort > 9.5 && sort < 10.5 ? 0.24 * (1.0 - hi) : 0.0)) * tdat.x, tpos.z + position.z * wide);
         seasonNow(tpos.xyz + modelMatrix[3].xyz); vWear = wear(sort, sd, 0); { vec4 b = wear(sort, sd, 1); vWear.rgb = mix(mix(vec3(0.105, 0.088, 0.075), b.rgb, b.a * 0.5), vWear.rgb, vWear.a); }
         vT = vec4(fir, sd, position.y, many);
         { int c = int(tpos.w + 0.5), n = int(uGrid.w); if (texelFetch(uMask, ivec2(c % n, c / n), 0).r > 0.5) transformed = vec3(0.0, -99999.0, 0.0); }`,
    fHead: 'varying vec4 vT;\nflat varying vec4 vWear;',
    // Bare trees far away are a see-through haze of twigs (alpha to coverage).
    color: `float g = vnoise(vWP.xz * 0.6);
      vec3 c = mix(vec3(dot(vWear.rgb, vec3(0.3, 0.6, 0.1))), vWear.rgb, 0.84) * mix(1.0, 0.50 + 0.52 * g, vWear.a) * mix(vec3(0.94, 0.96, 1.05), vec3(1.10, 1.05, 0.86), vT.y) * (0.55 + 0.5 * smoothstep(0.25, 1.0, vT.z));
      diffuseColor.a = mix(mix(0.62, 0.44, vT.w), 1.0, vWear.a); // a clump has more air in it than one crown
      diffuseColor.rgb = weathered(c, n + vec3(0.0, 0.2 * vT.x, 0.0), w, mix(0.45, 0.8, vWear.a));`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, 5.0) * 0.55;',
  // Alpha only decides how many samples a far tree covers. It must not reach the canvas, or the page would show through.
  }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
}

/** Distant decks and tracks. */
export function farDeckMaterial() {
  return lambert({
    name: 'fardeck',
    vHead: 'attribute float ch;\nattribute float cls;\nflat varying float vCls;',
    vBegin: `vCls = cls;\n${HIDE}`,
    vNormal: 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);',
    fHead: 'flat varying float vCls;\nuniform vec3 uPal[49];',
    color: 'diffuseColor.rgb = weathered(uPal[int(vCls + 0.5)], n, w, 0.8);',
  }, { side: THREE.DoubleSide });
}

/** Distant ground: coloured from the 2 m class map, and past its edge from the
 *  coarse lake / land map that carries the shoreline to the horizon. */
export function farGroundMaterial(classes: THREE.DataTexture, res: number, outer: THREE.DataTexture, half: number) {
  return lambert({
    name: 'farground',
    uniforms: { uCls: { value: classes }, uOuter: { value: outer }, uRes: { value: new THREE.Vector2(res, half) } },
    fHead: `uniform sampler2D uCls;\nuniform sampler2D uOuter;\nuniform vec2 uRes;\nuniform vec3 uPal[49];\nuniform vec2 uWind;\nuniform float uWaves, uAround;\nuniform sampler2D uMask;\n${SPRAWL}\n${WATER}\n${FAR_SNOW}\nbool loaded(vec2 g) { return g.x >= 0.0 && g.y >= 0.0 && g.x < uGrid.w && g.y < uGrid.w && texelFetch(uMask, ivec2(g), 0).r > 0.5; }`,
    color: `
      vec2 g = (w - uGrid.xy) / uGrid.z;
      ivec2 q = ivec2(floor((w - uGrid.xy) / uRes.x)), sz = textureSize(uCls, 0);
      int k = 0;
      if (q.x >= 0 && q.y >= 0 && q.x < sz.x && q.y < sz.y) k = int(texelFetch(uCls, q, 0).r * 255.0 + 0.5);
      // Make way for the detailed ground, but only where there is some: chunks on the edge of the map are partly empty.
      // It goes on for a step and a half under the edge of what is loaded, or the sky would shine through between the two.
      if (k > 0 && loaded(g + vec2(1.5, 1.5) / uGrid.z) && loaded(g + vec2(1.5, -1.5) / uGrid.z) && loaded(g + vec2(-1.5, 1.5) / uGrid.z) && loaded(g - vec2(1.5, 1.5) / uGrid.z)
        && min(min(texelFetch(uCls, max(q - ivec2(1, 0), 0), 0).r, texelFetch(uCls, min(q + ivec2(1, 0), sz - 1), 0).r), min(texelFetch(uCls, max(q - ivec2(0, 1), 0), 0).r, texelFetch(uCls, min(q + ivec2(0, 1), sz - 1), 0).r)) > 0.0) discard;
      if (k == 0 && uAround > 0.5) discard;
      if (k == 0) k = int(texture(uOuter, w / (2.0 * uRes.y) + 0.5).r * 255.0 + 0.5);
      bool rug = k == ${C.TURF}; if (rug) k = ${C.PITCH};
      vec3 c = rug ? vec3(0.072, 0.180, 0.074) : uPal[k];
      if (k >= 27 && k <= 29) water(c, glow, k, w, V, length(cameraPosition - vWP));
      else {
        if (k == 36) c = sprawl(w, max(fwidth(w.x), fwidth(w.y)));
        c = farSnow(c * (0.93 + 0.12 * vnoise(w * 0.03)), k, w);
        if (k == 36) glow += LAMP * uNight * (0.03 + 0.5 * step(0.985, h21(floor(w / 14.0))) * smoothstep(9.0, 2.0, fwidth(w.x)));
      }
      diffuseColor.rgb = c;`,
  });
}
