import * as THREE from 'three';
import type { Sheet } from '../world/build/beyond';
import { C, PALETTE } from '../world/classes';
import { lambert, U, WATER } from './materials';
import { LIGHTS, LIGHTS_AT } from './patch';

/** Materials of the city around the map: its ground, its houses and rows of houses, and the street lamps of the whole city from afar. */

/** The two coloured pictures of the ground, fine around the map and coarse to the horizon. Shared with the far ground of the map itself. */
export const PLAN = { uNear: { value: null as THREE.DataTexture | null }, uWide: { value: null as THREE.DataTexture | null }, uNearBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uWideBox: { value: new THREE.Vector4(0, 0, 1, 1) } };

/** `again` paints one of them once more. They are 13 MB on phones and 50 on computers, so only the graphics chip keeps them; it asks for them again when the browser had taken its memory away. */
export function setPlan(near: Sheet, wide: Sheet, again: (s: Sheet) => Uint8Array) {
  for (const [s, t, b] of [[near, PLAN.uNear, PLAN.uNearBox], [wide, PLAN.uWide, PLAN.uWideBox]] as const) {
    const q = new THREE.DataTexture(s.px, s.w, s.h, THREE.RGBAFormat);
    q.colorSpace = THREE.SRGBColorSpace;
    q.magFilter = THREE.LinearFilter; q.minFilter = THREE.LinearMipmapLinearFilter; q.generateMipmaps = true; q.anisotropy = 8;
    let px: Uint8Array | null = s.px; s.px = new Uint8Array(0);
    Object.defineProperty(q.image, 'data', { get: () => (px ??= again(s)) }); q.onUpdate = () => { px = null; };
    q.needsUpdate = true;
    t.value?.dispose();
    t.value = q; b.value.set(...s.box);
  }
}

const PLANS = /* glsl */ `
uniform sampler2D uNear, uWide;
uniform vec4 uNearBox, uWideBox;
/** Colour of the ground, and in w its kind: 0.39 water, 0.67 a road. */
vec4 planAt(vec2 w) {
  vec2 a = (w - uNearBox.xy) / uNearBox.zw, e = min(a, 1.0 - a) * uNearBox.zw;
  vec4 p = texture(uNear, a), q = texture(uWide, (w - uWideBox.xy) / uWideBox.zw);
  return mix(q, p, smoothstep(0.0, 160.0, min(e.x, e.y)));
}
`;

/** The picture of the ground has grass as on the day the palette was mixed; `uPal` has it as it is today. */
const LAWN = `vec3(${new THREE.Color(PALETTE[C.LAWN]).toArray().map((v) => v.toFixed(4)).join(', ')})`;

/** Land and water around the map. */
export function landMaterial() {
  return lambert({
    name: 'beyond-land',
    uniforms: PLAN,
    vHead: 'attribute float cls;\nflat varying float vCls;',
    vBegin: 'vCls = cls;',
    fHead: `flat varying float vCls;\nuniform vec2 uWind;\nuniform float uWaves;\nuniform vec3 uPal[49];\n${PLANS}\n${WATER}`,
    color: `vec4 q = planAt(w);
      int k = int(vCls + 0.5);
      if (k == 0 && q.a > 0.30 && q.a < 0.50) k = 29;
      if (k == 41) diffuseColor.rgb = weathered(vec3(0.42, 0.40, 0.37) * (0.85 + 0.3 * vnoise(vec2(w.x + w.y, vWP.y) * 0.4)), n, w, 0.8);
      else if (k == 17) diffuseColor.rgb = weathered(uPal[k] * (0.80 + 0.32 * h21(floor(w / 2.3))), n, w, 0.8);
      else if (k > 0) { vec3 c = uPal[k]; water(c, glow, k, w, V, length(cameraPosition - vWP)); diffuseColor.rgb = c; }
      else {
        vec3 c = q.rgb;
        float px = max(fwidth(w.x), fwidth(w.y)), green = smoothstep(0.02, 0.10, c.g - max(c.r, c.b)), road = 1.0 - smoothstep(0.08, 0.26, abs(q.a - 0.667));
        c = mix(c, c * uPal[${C.LAWN}] / ${LAWN}, green) * (0.90 + 0.18 * vnoise(w * 0.03) + 0.08 * vnoise(w * 0.21));
        c *= 1.0 + 0.16 * (vnoise(w * 0.9) - 0.5) * (1.0 - smoothstep(0.3, 1.2, px)); // the picture has one spot for 4 m: up close it needs some grain
        diffuseColor.rgb = weathered(c, vec3(0.0, 1.0, 0.0), w, 0.9);
        glow += LAMP * uNight * (0.010 + road * (0.055 + 0.16 * smoothstep(0.42, 0.85, vnoise(w * 0.045))));
      }`,
    glow: '',
  });
}

/** Windows of a building far away: a rhythm of dark glass by day, some lit at night. `on` is 0 where there are none. */
const PANES = /* glsl */ `
void panes(inout vec3 c, inout vec3 glow, vec3 n, vec3 V, vec2 w, float y, float st, float sd, float on) {
  bool glass = st > 11.5 && st < 12.5;
  float u = dot(w, vec2(-n.z, n.x)) / (glass ? 1.6 : 3.1), v = y / 3.25, px = max(fwidth(u), fwidth(v));
  if (st < 0.5 || st > 13.5) on = 0.0;
  float b = band(fract(u), 0.24, 0.76, fwidth(u)) * band(fract(v), 0.25, 0.8, fwidth(v)), k = smoothstep(0.35, 1.0, px), fr = 0.12 + 0.6 * pow(1.0 - max(dot(n, V), 0.0), 3.0);
  c = mix(c, mix(vec3(0.07, 0.085, 0.10), skyAt(reflect(-V, n)), glass ? 0.55 : fr), mix(b, 0.29, k) * on * 0.9);
  // Too small to draw one by one, they turn into fewer, brighter points.
  float sc = max(1.0, exp2(ceil(log2(max(px, 0.02) * 1.4)))), lit = step(1.0 - uLitP, h21(floor(vec2(u, v)) + sd));
  float far = step(1.0 - uLitP * 0.42, h21(floor(vec2(u, v) / sc) + sd * 1.7)) * smoothstep(0.60, 0.15, length(fract(vec2(u, v) / sc) - 0.5)) * 1.7;
  glow += vec3(1.0, 0.74, 0.44) * uNight * on * mix(b * lit, mix(0.16 * uLitP, 0.62 * far, 0.8), k) * 0.8 + c * AMBER * uNight * 0.22; // the last: light of the street on the walls
}
`;

/** Tall and wide buildings around the map. */
export function blockMaterial() {
  return lambert({
    name: 'beyond-blocks',
    vHead: 'attribute vec4 pcol;\nattribute vec2 fst;\nvarying vec3 vCol;\nflat varying vec2 vSt;',
    vBegin: 'vCol = pcol.rgb;\nvSt = fst;',
    fHead: `varying vec3 vCol;\nflat varying vec2 vSt;\n${PANES}`,
    color: `vec3 c = vCol; // taken as it is, like the colours of all other houses
      if (n.y < 0.5) panes(c, glow, n, V, w, vWP.y, vSt.x, vSt.y, 1.0); else c *= 0.92 + 0.13 * vnoise(w * 0.12);
      diffuseColor.rgb = weathered(c, n, w, 1.0);`,
    glow: '',
  });
}

/** Rows of houses: one box for each, on which every lot gets its own colour, a gap to its neighbour, and a flat or a pitched roof. */
export function rowMaterial() {
  return lambert({
    name: 'beyond-rows',
    vHead: 'attribute vec4 at, size, wall, roof;\nattribute float kind;\nvarying vec3 vCol;\nvarying vec2 vLot;\nflat varying vec4 vRow;\nflat varying vec2 vWay;',
    vNormal: 'vec2 way = vec2(cos(at.w), -sin(at.w));\nvec3 objectNormal = vec3(normal.x * way.x - normal.z * way.y, normal.y, normal.x * way.y + normal.z * way.x);',
    vBegin: `transformed = vec3(at.x + position.x * size.x * way.x - position.z * size.y * way.y, at.y + position.y * size.z, at.z + position.x * size.x * way.y + position.z * size.y * way.x);
      vCol = normal.y > 0.5 ? roof.rgb : wall.rgb;
      vLot = vec2((position.x * 0.5 + 0.5) * size.w, normal.x);
      vRow = vec4(kind, wall.a * 255.0, roof.a, size.w); vWay = way;`,
    fHead: `varying vec3 vCol;\nvarying vec2 vLot;\nflat varying vec4 vRow;\nflat varying vec2 vWay;\n${PANES}`,
    color: `vec3 c = vCol;
      float a = vLot.x, e = fwidth(a), k = min(floor(a), vRow.w - 1.0), sd = vRow.y, h = h21(vec2(k, sd)), h2 = h21(vec2(k + 31.0, sd)), in_ = fract(a), near = 1.0 - smoothstep(0.45, 1.5, e), gap = 0.0;
      bool top = n.y > 0.5, side = abs(vLot.y) < 0.5; // side: a wall along the row, not one of its two ends
      if (top || side) {
        vec3 own = h < 0.40 ? c : h < 0.56 ? min(c * 1.14, vec3(0.93, 0.91, 0.86)) : h < 0.70 ? c * 0.84 : h < 0.84 ? vec3(0.76, 0.73, 0.67) : top ? vec3(0.47, 0.46, 0.45) : vec3(0.62, 0.36, 0.28);
        if (top && h2 < vRow.z) own = (h < 0.5 ? vec3(0.43, 0.385, 0.355) : h < 0.8 ? vec3(0.36, 0.355, 0.37) : vec3(0.41, 0.31, 0.28)) * (1.0 + 0.30 * dot(vWay * (in_ < 0.5 ? -1.0 : 1.0), uSunDir.xz) * smoothstep(0.0, 0.3, uSunDir.y)); // two slopes, one towards the sun
        c = mix(top ? mix(c, vec3(0.41, 0.365, 0.345), vRow.z) : c, own, near);
        gap = band(in_, -0.5, 0.07, e) + band(in_, 0.93, 1.5, e);
        c *= 1.0 - 0.45 * min(gap, 1.0) * (vRow.w > 1.5 ? 1.0 : 0.0);
      }
      if (!top) panes(c, glow, n, V, w, vWP.y, vRow.x, sd, 1.0 - min(gap, 1.0)); else c *= 0.92 + 0.13 * vnoise(w * 0.12);
      diffuseColor.rgb = weathered(c, n, w, 1.0);`,
    glow: '',
  });
}

/** Bridges and raised tracks around the map. */
export function spanMaterial() {
  return lambert({
    name: 'beyond-spans',
    vHead: 'attribute float cls;\nflat varying float vCls;',
    vBegin: 'vCls = cls;',
    fHead: 'flat varying float vCls;\nuniform vec3 uPal[49];',
    // 44: the steel sides of the river bridges and of the L.
    color: 'int k = int(vCls + 0.5);\nvec3 c = k == 44 ? vec3(0.13, 0.055, 0.045) : uPal[k];\ndiffuseColor.rgb = weathered(c * (0.93 + 0.12 * vnoise(w * 0.2)), n, w, 0.8);\nglow += LAMP * uNight * (k == 1 || k == 2 ? 0.05 : 0.0);',
    glow: '',
  }, { side: THREE.DoubleSide });
}

/** What lights far away share: how big a point is, and how much of it haze and distance leave. Down a straight street many lamps fall into
 *  one spot of the picture. From the air they may add up to a bright line, but seen from the street they would end in a white blot. */
const LIGHT = /* glsl */ `
uniform float uNight, uScale, uFrom, uTime, uUp; uniform vec2 uFog; uniform vec4 uGrid; varying vec3 vC; varying float vSoft; // 1: a small light with a wide glow
${LIGHTS_AT}
void light(vec3 at, vec3 c, float size) {
  vec4 p = viewMatrix * vec4(at, 1.0);
  float r = length(p.xyz), f = 1.0 - exp(-pow(max(r - uFog.x, 0.0) * uFog.y, 1.2)) * (1.0 - smoothstep(9000.0, 16000.0, r)), px = uScale * size / r, least = 1.7 * pow(max(uScale / 370.0, 0.6), 0.8);
  float high = smoothstep(12.0, 90.0, uUp), many = least / uScale * r * r / (40.0 * max(8.0, abs(cameraPosition.y - at.y)));
  vC = c * uNight * (1.0 - f) * smoothstep(uFrom, uFrom * 1.6, r) * mix(1.0, 1.25, high) / ((1.0 + r / 2600.0) * pow(1.0 + many, mix(0.95, 0.35, high)));
  gl_Position = projectionMatrix * p; vSoft = 0.0;
  vec4 q = projectionMatrix * vec4(p.xyz * (1.0 - min(0.04, mix(16.0, 34.0, high) / r)), 1.0); // it shines through the crown next to it, but not through houses farther in front
  gl_Position.z = q.z / q.w * gl_Position.w;
  gl_PointSize = uNight < 0.02 || r < uFrom ? 0.0 : clamp(px, least, max(9.0, uPaintS.w * uScale / r));
}
`;
const DOT = 'varying vec3 vC; varying float vSoft; void main() { float d = length(gl_PointCoord - 0.5) * 2.0, g = max(1.0 - d, 0.0); gl_FragColor = vec4(vC * mix(smoothstep(1.0, 0.3, d), g * g * 0.8 + pow(g, 5.0) * 1.3, vSoft), 1.0); }';
const points = (name: string, vertexShader: string) => new THREE.ShaderMaterial({
  name, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: LIGHT + vertexShader, fragmentShader: DOT,
  uniforms: { ...LIGHTS, uGrid: U.uGrid, uNight: U.uNight, uFog: U.uFog, uTime: U.uTime, uScale: { value: 370 }, uFrom: { value: 70 }, uUp: { value: 0 } },
});

/** The street lamps of the whole city as points of light, and red lamps on tall roofs. On the map they sit in the heads of the real ones, which are too small to see from afar. */
export const lampPoints = () => points('beyond-lamps', `attribute float kind;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    float h = fract(sin(dot(w.xz, vec2(12.9898, 78.233))) * 43758.5);
    vec3 c = h < 0.72 ? vec3(1.0, 0.62, 0.30) : vec3(1.0, 0.84, 0.62);
    float wide = 1.5, soft = 0.0;
    if (uTouched > 0.0 && kind < 0.5) { vec3 k = paintAt(w.xz); c = lampAt(c, k) * (1.0 - darkAt(w.xz)); wide += uPaintS.w * (k.z + 0.7 * k.y + 1.1 * k.x); soft = min(1.0, (k.x + k.y + k.z) * uPaintS.w * 0.1); if (kind > 0.1) c *= kind > 0.3 ? k.y : kind > 0.2 ? k.z : k.x * min(1.0, uPaintS.w * 0.02); } // 0.15, 0.25 and 0.35: lamps that are only there while they are white, red or blue
    else if (kind > 0.1 && kind < 0.5) c = vec3(0.0);
    light(w.xyz, kind > 0.5 ? vec3(1.0, 0.06, 0.03) * (h < 0.5 ? 1.3 : 0.25 + 1.6 * pow(max(0.0, sin(uTime * 2.1 + h * 40.0)), 3.0)) : c, kind > 0.5 ? 2.6 : wide); vSoft = soft;
  }`);

/** Cars on the expressways and main streets at night: white where they come towards the eye, red where they go away. They move along their stretch of road by themselves. */
export const carPoints = () => points('beyond-cars', `attribute vec2 way; attribute vec3 run;
  void main() {
    float s = mod(run.z + uTime * run.y, run.x);
    vec4 w = modelMatrix * vec4(position + vec3(way.x * s, 0.0, way.y * s), 1.0);
    float to = dot(way, normalize(cameraPosition.xz - w.xz));
    light(w.xyz, to > 0.0 ? vec3(1.0, 0.93, 0.78) * (0.35 + 0.75 * to) : vec3(1.0, 0.09, 0.05) * (0.25 - 0.55 * to), 1.3); vC *= 1.0 - uPaintE.w;
  }`);
