import * as THREE from 'three';
import { SURFACE } from '../../render/glsl';
import { lambert, U } from '../../render/materials';

/** Light under glass: lamp colour and strength, and the share of daylight that gets in. Everything indoors uses this
 *  one value, whichever lit boxes the renderer happens to follow, so no edge shows where a box ends. */
export const UNDER = { value: new THREE.Vector4(0.1, 0.11, 0.09, 0.62) };
/** The fern room is shaded and green. */
export const SHADE = { value: new THREE.Vector4(0.06, 0.09, 0.06, 0.40) };
const NIGHT = new THREE.Color(0.66, 0.50, 0.32), DAY = new THREE.Color(0.13, 0.14, 0.12);
/** Follow the hour. Called once per frame while the place exists. */
export function lightGlass() {
  const n = U.uNight.value, a = UNDER.value, b = SHADE.value;
  a.set(DAY.r + (NIGHT.r - DAY.r) * n, DAY.g + (NIGHT.g - DAY.g) * n, DAY.b + (NIGHT.b - DAY.b) * n, 0.62);
  b.set(0.065 + 0.24 * n, 0.125 + 0.28 * n, 0.07 + 0.14 * n, 0.42);
}

const VARY = 'attribute vec4 pcol;\nvarying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;';
/** Codes of our own on top of the shared surface patterns. */
export const G = { /** White paint on steel, in the open air on one side. */ PAINT: 40, /** Soil with bark. */ SOIL: 41, /** Flat stones in the fern room. */ FLAGS: 42, /** Rock where it is steep, moss and leaf litter where it is not. */ BANK: 43 } as const;

const house = (name: string, light: { value: THREE.Vector4 }) => lambert({
  name, uniforms: { uUnder: light, uLeaf: { value: 1 }, uLeafTint: { value: new THREE.Color(1, 1, 1) } }, vHead: VARY, vBegin: 'vCol = pcol;\nvOP = position;\nvON = normal;',
  fHead: `varying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;\nuniform float uLeaf;\nuniform vec3 uLeafTint;\nuniform vec4 uUnder;\n${SURFACE}`,
  color: `int k = int(vCol.a * 255.0 + 0.5);
    float hold = 0.9, px = max(length(fwidth(vOP)) * 0.6, 1e-4), near = 1.0 - smoothstep(0.02, 0.10, px);
    vec3 c = pow(vCol.rgb, vec3(2.2));
    rm = uUnder; gDry = 1.0;
    if (k == 12) glow = c * 1.5;
    else if (k == 9 || k == 10) { float f = pow(max(0.0, 1.0 - abs(dot(n, V))), 4.0); glow = skyAt(reflect(-V, n)) * (0.03 + 0.4 * f); }
    else if (k == ${G.PAINT}) { rm = vec4(uUnder.rgb * 0.85, 0.94); c *= 0.96 + 0.05 * vnoise(vOP.xz * 2.0 + vOP.y); }
    else if (k == ${G.SOIL}) { float b = vnoise(vOP.xz * vec2(23.0, 31.0)) * 0.6 + vnoise(vOP.zx * 47.0) * 0.4, a = vnoise(vOP.xz * 1.7); c *= 0.62 + 0.5 * a + near * 0.75 * (b - 0.45); c = mix(c, vec3(0.045, 0.10, 0.025) * (0.7 + 0.8 * vnoise(vOP.xz * 5.0)), smoothstep(0.52, 0.72, vnoise(vOP.xz * 0.9 + 3.0)) * 0.8); }
    else if (k == ${G.FLAGS}) { vec2 q = vOP.xz * 1.15 + 0.35 * vec2(vnoise(vOP.xz * 0.9), vnoise(vOP.xz * 0.9 + 7.0)), i = floor(q), f = fract(q); float d1 = 9.0, d2 = 9.0; vec2 id = i; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = 0.2 + 0.6 * vec2(h21(i + g), h21(i + g + 31.0)); float d = length(g + o - f); if (d < d1) { d2 = d1; d1 = d; id = i + g; } else d2 = min(d2, d); } c *= 0.78 + 0.34 * h21(id) + near * 0.1 * vnoise(vOP.xz * 23.0); c = mix(vec3(0.05, 0.085, 0.03), c, smoothstep(0.03, 0.07 + px * 1.5, d2 - d1)); }
    else if (k == ${G.BANK}) {
      float a = vnoise3(vOP * 0.8), b = vnoise3(vOP * 3.1), cr = abs(vnoise3(vOP * 1.5 + 5.0) - 0.5), up = normalize(vON).y;
      vec3 rock = c * (0.50 + 0.45 * a + 0.50 * b) * (1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.05, cr))) + near * 0.02 * vnoise3(vOP * 19.0);
      vec3 moss = vec3(0.075, 0.150, 0.030) * (0.55 + 0.9 * vnoise(vOP.xz * 7.0)), soil = vec3(0.105, 0.072, 0.045) * (0.55 + 0.9 * vnoise(vOP.xz * 11.0));
      c = mix(rock, mix(soil, moss, smoothstep(0.30, 0.52, vnoise(vOP.xz * 0.9 + 2.0))), smoothstep(0.66, 0.86, up + (b - 0.5) * 0.35));
    }
    else if (k >= 20) surface(c, glow, k, vOP, normalize(vON), n, V, px, hold);
    diffuseColor.rgb = c;`,
  glow: '',
});
/** Steel, floors, beds, pots and benches under glass. */
export const HOUSE = house('glasshouse', UNDER);
export const GROTTO = house('glasshouse', SHADE);

/** Panes. The thin glazing bars, and the frames where cells meet, are drawn here. `pane` holds metres along and up and how
 *  milky it is, `edge` the distances to the four sides of the cell. */
export const GLASS = lambert({
  name: 'glasshouse-pane', uniforms: { uUnder: UNDER }, vHead: 'attribute vec3 pane;\nattribute vec4 edge;\nvarying vec3 vG;\nvarying vec4 vE;', vBegin: 'vG = pane;\nvE = edge;', fHead: 'varying vec3 vG;\nvarying vec4 vE;\nuniform vec4 uUnder;',
  color: `vec2 g = vG.xy;
    // Not the light of the room boxes: the panes lie in their very sides.
    rm = vec4(uUnder.rgb * 0.85, 0.94);
    float px = max(max(fwidth(g.x), fwidth(g.y)), 1e-4), far = smoothstep(0.12, 0.5, px), f = pow(max(0.0, 1.0 - abs(dot(n, V))), 3.0);
    float bar = max(1.0 - smoothstep(0.017, 0.017 + px, abs(fract(g.x / 0.61 + 0.5) - 0.5) * 0.61), (1.0 - smoothstep(0.008, 0.008 + px, abs(fract(g.y / 1.4 + 0.5) - 0.5) * 1.4)) * 0.6);
    vec2 e = min(vE.xz, vE.yw);
    float frame = 1.0 - smoothstep(0.038, 0.038 + px, min(e.x, e.y));
    bar = max(mix(bar, 0.075, far), frame * mix(1.0, 0.5, far));
    bool outer = gl_FrontFacing;
    vec3 N = outer ? n : -n, r = skyAt(reflect(-V, N));
    float a = 0.09 + 0.55 * f + 0.05 * vnoise(g * 1.3) + 0.50 * vG.z, up = abs(n.y);
    glow = r * (0.12 + 0.70 * f) * (outer ? 1.0 : 0.30);
    // Rain runs down the panes.
    if (uWet > 0.01) { float q = floor(g.x * 11.0), s = vnoise(vec2(q * 7.3, g.y * 1.1 + uTime * (0.8 + 1.4 * h11(q)))), k = smoothstep(0.55, 0.85, s) * uWet * (1.0 - far); a += 0.26 * k; glow += r * 0.20 * k; }
    vec3 c = mix(vec3(0.55, 0.68, 0.66), vec3(0.72, 0.76, 0.70), vG.z);
    // Warm glass keeps little snow: patches on the flatter parts.
    if (uSnow > 0.0) { float k = uSnow * smoothstep(0.62, 0.85, up) * smoothstep(0.42, 0.72, vnoise(w * 0.55) * 0.6 + vnoise(w * 2.1) * 0.4); c = mix(c, vec3(0.80, 0.85, 0.92), k); a += 0.62 * k; }
    // After dark the house glows from inside.
    glow += (outer ? vec3(1.0, 0.76, 0.46) * (0.20 + 0.10 * vG.z) : vec3(0.012, 0.016, 0.03)) * uNight;
    a += outer ? 0.12 * uNight : 0.0;
    diffuseColor.rgb = mix(c, vec3(0.84, 0.85, 0.82), bar);
    diffuseColor.a = clamp(mix(a, 0.97, bar), 0.0, 1.0);`,
  glow: '',
}, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
