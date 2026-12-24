import * as THREE from 'three';
import { SURFACE } from '../../render/glsl';
import { lambert, U } from '../../render/materials';

/** Light under glass: lamp colour and strength, and the share of daylight that gets in. Everything indoors uses this
 *  one value, whichever lit boxes the renderer happens to follow, so no edge shows where a box ends. */
export const UNDER = { value: new THREE.Vector4(0.1, 0.11, 0.09, 0.62) };
/** The fern room is shaded and green. */
export const SHADE = { value: new THREE.Vector4(0.06, 0.09, 0.06, 0.40) };
const NIGHT = new THREE.Color(0.66, 0.50, 0.32), DAY = new THREE.Color(0.21, 0.225, 0.20);
/** Follow the hour. Called once per frame while the place exists. */
export function lightGlass() {
  const n = U.uNight.value, a = UNDER.value, b = SHADE.value;
  a.set(DAY.r + (NIGHT.r - DAY.r) * n, DAY.g + (NIGHT.g - DAY.g) * n, DAY.b + (NIGHT.b - DAY.b) * n, 0.62);
  b.set(0.10 + 0.21 * n, 0.165 + 0.24 * n, 0.105 + 0.11 * n, 0.44);
}

const VARY = 'attribute vec4 pcol;\nvarying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;';
/** Codes of our own on top of the shared surface patterns. */
export const G = {
  /** Paint on steel, in the open air on one side. */ PAINT: 40, /** Soil with bark. */ SOIL: 41, /** Rock where it is steep, moss and leaf litter where it is not. */ BANK: 43,
  /** Rough stone in thin, uneven courses. */ RUBBLE: 44, /** Tinted paving, cut into odd shapes with a saw. */ CUT: 45, /** Big flat stones with wide joints. */ SLABS: 46,
  /** Porous rock along the beds. */ TUFA: 47, /** Wall of split rock. */ CLIFF: 48, /** Crossed laths one can look through. */ LATTICE: 49, /** Duckweed on a pond, open water towards the bridge. */ WEED: 50,
  /** Bark chips. */ BARK: 51, /** Old concrete with cracks. */ CRACKED: 52, /** Paving bricks, red and grey. */ PAVERS: 53, /** Lit bowl of a hanging lamp. */ GLOBE: 54, /** Dark water. */ WATER: 55, /** Flat stone under a film of water, and the face of a step it runs down. */ WET: 56, FALL: 57,
} as const;
/** How those look. Gives false for a code it does not know. `q` is metres along and up on a wall, or the floor plan. */
const OWN = /* glsl */ `
/** Odd-shaped stones: how far a point is from the nearest joint, and a number for its stone. */
vec2 stones(vec2 q, float loose) { vec2 i = floor(q), f = fract(q); float d1 = 9.0, d2 = 9.0, id = 0.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = 0.5 + loose * (vec2(h21(i + g), h21(i + g + 31.0)) - 0.5); float d = length(g + o - f); if (d < d1) { d2 = d1; d1 = d; id = h21(i + g + 7.0); } else d2 = min(d2, d); } return vec2(d2 - d1, id); }
bool own(inout vec3 c, int k, vec3 p, vec3 m, float px) {
  if (k < 43 || k > 53) return false;
  vec2 t = normalize(vec2(-m.z, m.x) + vec2(1e-5, 0.0)), q = abs(m.y) > 0.7 ? p.xz : vec2(dot(p.xz, t), p.y);
  float near = 1.0 - smoothstep(0.02, 0.10, px), mid = 1.0 - smoothstep(0.06, 0.25, px);
  if (k == ${G.RUBBLE}) {
    // Thin courses, no two of one height, each with stones of its own length.
    float y = q.y / 0.108 + 0.30 * vnoise(vec2(q.x * 0.9, q.y * 1.3)), r = floor(y), l = 0.20 + 0.34 * h11(r * 1.7 + 0.3), u = q.x / l + 9.0 * h11(r + 0.5), f = fract(y), g = fract(u), id = h21(vec2(floor(u), r));
    if (h21(vec2(floor(u * 0.5), r + 3.0)) > 0.72) id = h21(vec2(floor(u * 0.5), 5.0));
    vec3 a = mix(vec3(0.44, 0.275, 0.125), vec3(0.27, 0.165, 0.085), fract(id * 7.3)); a = mix(a, vec3(0.42, 0.335, 0.225), step(0.70, id)); a = mix(a, vec3(0.16, 0.105, 0.07), step(0.93, id));
    c = mix(c, a * (0.78 + 0.45 * id), 0.8 * mid) * (0.86 + 0.24 * vnoise(q * 1.1) + near * 0.24 * (vnoise(q * vec2(17.0, 41.0)) - 0.5));
    c *= 1.0 - 0.58 * mid * max(1.0 - band(f, 0.10, 1.2, px / 0.108 + 0.10), 0.8 * (1.0 - band(g, 0.05, 1.2, px / l + 0.05)));
  } else if (k == ${G.CUT}) {
    vec2 w = mat2(0.94, 0.34, -0.34, 0.94) * q + 0.7 * vec2(vnoise(q * 0.31), vnoise(q * 0.31 + 9.0)), s = stones(w * vec2(0.82, 1.42), 1.0);
    c *= (0.95 + 0.08 * s.y) * (0.90 + 0.16 * vnoise(q * 0.8) + near * 0.12 * (vnoise(q * 31.0) - 0.5));
    c = mix(c, c * 0.42, near * (1.0 - smoothstep(0.004, 0.011 + px * 1.3, s.x)));
  } else if (k == ${G.SLABS}) {
    vec2 s = stones(q * 1.35 + 0.35 * vec2(vnoise(q * 0.9), vnoise(q * 0.9 + 7.0)), 0.8);
    c *= mix(vec3(1.0), mix(vec3(1.12, 0.94, 0.84), vec3(0.88, 0.94, 0.98), step(0.5, fract(s.y * 5.0))), 0.8) * (0.72 + 0.42 * s.y) * (0.92 + near * 0.16 * vnoise(q * 17.0));
    c = mix(vec3(0.075, 0.05, 0.035) * (0.8 + 0.5 * vnoise(q * 9.0)), c, smoothstep(0.05, 0.10 + px * 1.5, s.x));
  } else if (k == ${G.TUFA}) {
    float a = vnoise3(p * 3.3), b = vnoise3(p * 11.0), e = vnoise3(p * 27.0);
    c *= 0.55 + 0.5 * a + near * (0.75 * (b - 0.45) + 0.35 * (e - 0.5)); c = mix(c, c * vec3(1.12, 0.86, 0.58), smoothstep(0.5, 0.75, vnoise3(p * 1.7 + 4.0)) * 0.8);
    c = mix(c, vec3(0.055, 0.10, 0.03), smoothstep(0.62, 0.86, vnoise3(p * 2.3 + 9.0)) * smoothstep(0.2, 0.8, m.y) * 0.55);
  } else if (k == ${G.CLIFF}) {
    vec2 s = stones(vec2(q.x * 1.9, q.y * 2.5) + 0.7 * vec2(vnoise(q * 1.3), vnoise(q * 1.3 + 5.0)), 0.95);
    c *= mix(vec3(1.10, 0.95, 0.80), vec3(0.92, 0.98, 1.02), step(0.6, fract(s.y * 5.0))) * (0.66 + 0.55 * s.y) * (0.78 + 0.40 * vnoise(q * vec2(3.0, 9.0) + s.y * 40.0) + near * 0.20 * (vnoise(q * 25.0) - 0.5));
    c *= 1.0 - 0.74 * (1.0 - smoothstep(0.02, 0.13 + px * 2.0, s.x)); c = mix(c, vec3(0.07, 0.12, 0.035), smoothstep(0.60, 0.82, vnoise(q * 0.9 + 3.0)) * 0.55);
  } else if (k == ${G.LATTICE}) {
    vec2 f = fract(vec2(q.x + q.y, q.x - q.y) / 0.17); bool a = f.x < 0.34, b = f.y < 0.34;
    if (px < 0.05 ? !(a || b) : h21(gl_FragCoord.xy + 0.5) > 0.56) discard;
    c *= (a ? 1.0 : 0.80) * (0.9 + 0.2 * vnoise(q * 7.0));
  } else if (k == ${G.WEED}) {
    float a = vnoise(p.xz * 1.1 + 2.5 * vnoise(p.xz * 0.6)), on = smoothstep(0.30, 0.36, a + 0.46 * smoothstep(-16.1, -12.6, p.x) - 0.10);
    c = mix(vec3(0.018, 0.024, 0.018), c * (0.78 + 0.3 * vnoise(p.xz * 3.0) + near * 0.5 * (h21(floor(p.xz * 55.0)) - 0.5)), on * step(h21(floor(p.xz * 38.0)), 0.25 + on));
  } else if (k == ${G.BARK}) {
    vec2 s = stones(mat2(0.8, 0.6, -0.6, 0.8) * q * vec2(17.0, 9.0) + 2.0 * vnoise(q * 3.0), 1.0);
    c *= 0.74 + 0.36 * vnoise(q * 1.3) + near * (0.95 * s.y - 0.48 - 0.35 * (1.0 - smoothstep(0.0, 0.22, s.x)));
  } else if (k == ${G.CRACKED}) {
    // A crack is a contour of a slow noise, drawn as wide as a finger wherever the noise is steep or flat.
    float u = vnoise(q * 0.27 + 0.30 * vnoise(q * 1.9)), v = vnoise(q.yx * 0.45 + 11.0 + 0.22 * vnoise(q * 2.7)), a = abs(u - 0.5) * px / max(fwidth(u) * 0.6, 1e-5), b = abs(v - 0.42) * px / max(fwidth(v) * 0.6, 1e-5);
    c *= 0.90 + 0.10 * vnoise(q * 0.35) + 0.07 * vnoise(q * 2.1) + near * 0.12 * (h21(floor(q * 45.0)) - 0.5);
    c *= 1.0 - mid * max(0.42 * (1.0 - smoothstep(0.005, 0.012 + px, a)), 0.34 * (1.0 - smoothstep(0.004, 0.010 + px, b)) * step(0.45, vnoise(q * 0.21 + 5.0)));
  } else if (k == ${G.PAVERS}) {
    float r = floor(q.y / 0.125), u = q.x / 0.24 + r * 0.5, h = h21(vec2(floor(u), r));
    c = mix(c, mix(c * vec3(0.72, 0.84, 0.92), c * vec3(1.18, 0.98, 0.90), h), mid) * (0.90 + 0.14 * vnoise(q * 0.7));
    c *= 1.0 - 0.45 * near * max(1.0 - band(fract(q.y / 0.125), 0.07, 1.2, px / 0.125), 1.0 - band(fract(u), 0.04, 1.2, px / 0.24));
  } else return false;
  return true;
}`;

const house = (name: string, light: { value: THREE.Vector4 }) => lambert({
  name, uniforms: { uUnder: light, uLeaf: { value: 1 }, uLeafTint: { value: new THREE.Color(1, 1, 1) } }, vHead: VARY, vBegin: 'vCol = pcol;\nvOP = position;\nvON = normal;',
  fHead: `varying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;\nuniform float uLeaf;\nuniform vec3 uLeafTint;\nuniform vec4 uUnder;\n${SURFACE}${OWN}`,
  color: `int k = int(vCol.a * 255.0 + 0.5);
    float hold = 0.9, px = max(length(fwidth(vOP)) * 0.6, 1e-4), near = 1.0 - smoothstep(0.02, 0.10, px);
    vec3 c = pow(vCol.rgb, vec3(2.2));
    rm = uUnder; gDry = 1.0;
    if (k == 12) glow = c * 1.5;
    else if (k == 9 || k == 10) { float f = pow(max(0.0, 1.0 - abs(dot(n, V))), 4.0); glow = skyAt(reflect(-V, n)) * (0.03 + 0.4 * f); }
    else if (k == ${G.PAINT}) { rm = vec4(uUnder.rgb * 0.85, 0.94); c *= 0.96 + 0.05 * vnoise(vOP.xz * 2.0 + vOP.y); }
    else if (k == ${G.SOIL}) { float b = vnoise(vOP.xz * vec2(23.0, 31.0)) * 0.6 + vnoise(vOP.zx * 47.0) * 0.4, a = vnoise(vOP.xz * 1.7); c *= 0.62 + 0.5 * a + near * 0.75 * (b - 0.45); c = mix(c, vec3(0.045, 0.10, 0.025) * (0.7 + 0.8 * vnoise(vOP.xz * 5.0)), smoothstep(0.52, 0.72, vnoise(vOP.xz * 0.9 + 3.0)) * 0.8); }
    else if (k == ${G.BANK}) {
      float a = vnoise3(vOP * 0.8), b = vnoise3(vOP * 3.1), cr = abs(vnoise3(vOP * 1.5 + 5.0) - 0.5), up = normalize(vON).y;
      vec3 rock = c * (0.50 + 0.45 * a + 0.50 * b) * (1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.05, cr))) * (1.0 + near * (0.7 * vnoise3(vOP * 13.0) + 0.5 * vnoise3(vOP * 37.0) - 0.6));
      vec3 moss = vec3(0.080, 0.165, 0.032) * (0.55 + 0.9 * vnoise(vOP.xz * 7.0)) * (1.0 + near * (0.95 * smoothstep(0.25, 0.80, vnoise(vOP.xz * 31.0)) + 0.7 * vnoise(vOP.zx * 67.0) - 0.78)), soil = vec3(0.105, 0.072, 0.045) * (0.55 + 0.9 * vnoise(vOP.xz * 11.0));
      c = mix(rock, mix(soil, moss, smoothstep(0.30, 0.52, vnoise(vOP.xz * 0.9 + 2.0))), smoothstep(0.66, 0.86, up + (b - 0.5) * 0.35));
    }
    else if (k == ${G.GLOBE}) glow = c * (0.10 + 2.2 * uNight);
    else if (k == ${G.WATER} || k == ${G.WEED}) { if (k == ${G.WEED}) own(c, k, vOP, vec3(0.0, 1.0, 0.0), px); float f = pow(max(0.0, 1.0 - abs(dot(n, V))), 3.0), a = sin(vOP.x * 5.0 + uTime * 1.1 + 3.0 * vnoise(vOP.xz * 2.0)) * 0.03; vec3 R = reflect(-V, normalize(n + vec3(a, 0.0, a))); glow = mix(skyAt(vec3(R.x, abs(R.y), R.z)), vec3(0.30, 0.36, 0.33), 0.4) * (0.05 + 0.5 * f) * (1.0 - 0.8 * uNight) * (k == ${G.WEED} ? 0.35 + 0.65 * step(c.g, 0.03) : 1.0); }
    else if (k == ${G.WET}) { c *= 0.55 + 0.7 * vnoise(vOP.xz * 9.0); vec2 u = vOP.xz * vec2(7.0, 15.0) + vec2(uTime * 1.3, 0.0); float a = vnoise(u) - 0.5; glow = vec3(0.32, 0.38, 0.36) * (0.03 + 0.5 * smoothstep(0.22, 0.42, a)) * (1.0 - 0.7 * uNight); }
    else if (k == ${G.FALL}) { float a = vnoise(vec2(vOP.z * 26.0, vOP.y * 4.0 + uTime * 2.6)); c = mix(c * 0.6, vec3(0.42, 0.48, 0.46), smoothstep(0.52, 0.9, a) * 0.75); }
    else if (own(c, k, vOP, normalize(vON), px)) {}
    else if (k >= 20 && k < 40) surface(c, glow, k, vOP, normalize(vON), n, V, px, hold);
    diffuseColor.rgb = c;`,
  glow: '',
});
/** Steel, floors, beds, pots and benches under glass. */
export const HOUSE = house('glasshouse', UNDER);
export const GROTTO = house('glasshouse', SHADE);

/** Stone, paving and paint of the same house out in the weather. */
export const FRONT = lambert({
  name: 'glasshouse-front', vHead: VARY, vBegin: 'vCol = pcol;\nvOP = position;\nvON = normal;', fHead: `varying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;\nuniform float uLeaf;\nuniform vec3 uLeafTint;\n${SURFACE}${OWN}`,
  color: `int k = int(vCol.a * 255.0 + 0.5);
    float hold = 0.9, px = max(length(fwidth(vOP)) * 0.6, 1e-4);
    vec3 c = pow(vCol.rgb, vec3(2.2));
    if (k == 1) glow = LAMP * 3.0 * uNight;
    else if (k == 9 || k == 10) glow = skyAt(reflect(-V, n)) * (0.05 + 0.5 * pow(1.0 - abs(dot(n, V)), 4.0));
    else if (k == 13) glow = mix(skyAt(reflect(-V, n)) * (0.06 + 0.5 * pow(1.0 - abs(dot(n, V)), 4.0)), vec3(0.62, 0.44, 0.22), uNight);
    else if (own(c, k, vOP, normalize(vON), px)) {}
    else if (k >= 20 && k < 40) surface(c, glow, k, vOP, normalize(vON), n, V, px, hold);
    diffuseColor.rgb = weathered(c, n, w, k == 9 ? 0.3 : hold);`,
  glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, max(vWP.y - 9.0, 0.0)) * 0.8;',
});

/** Panes. The thin glazing bars, and the frames where cells meet, are drawn here. `pane` holds metres along and up and how
 *  milky it is, `edge` the distances to the four sides of the cell. */
export const GLASS = lambert({
  name: 'glasshouse-pane', uniforms: { uUnder: UNDER }, vHead: 'attribute vec3 pane;\nattribute vec4 edge;\nvarying vec3 vG;\nvarying vec4 vE;', vBegin: 'vG = pane;\nvE = edge;', fHead: 'varying vec3 vG;\nvarying vec4 vE;\nuniform vec4 uUnder;',
  color: `vec2 g = vG.xy;
    // Not the light of the room boxes: the panes lie in their very sides.
    rm = vec4(uUnder.rgb * 0.85, 0.94);
    // \`pane.z\`: 0 aged glass, 1 whitewashed, 2 the white tent over the door, whose bars are its cells, -1 a clean partition between two rooms.
    float milk = clamp(vG.z, 0.0, 1.0), inside = step(vG.z, -0.5), tent = step(1.5, vG.z), px = max(max(fwidth(g.x), fwidth(g.y)), 1e-4), far = smoothstep(0.12, 0.5, px), f = pow(max(0.0, 1.0 - abs(dot(n, V))), 3.0);
    float bar = max(1.0 - smoothstep(0.017, 0.017 + px, abs(fract(g.x / 0.61 + 0.5) - 0.5) * 0.61), (1.0 - smoothstep(0.007, 0.007 + px, abs(fract(g.y / 0.72 + 0.5) - 0.5) * 0.72)) * 0.45) * (1.0 - tent);
    vec2 e = min(vE.xz, vE.yw);
    float frame = 1.0 - smoothstep(0.034, 0.034 + px, min(e.x, e.y));
    bar = max(mix(bar, 0.10, far), frame * mix(1.0, 0.5, far));
    // Both sides are drawn in passes of their own, and gl_FrontFacing is true in both: the normal tells which side this is.
    vec3 N = normalize(vWN); bool outer = dot(N, V) > 0.0; if (!outer) N = -N;
    vec3 r = skyAt(reflect(-V, N));
    // Every pane has aged in its own way: some nearly clear, some clouded, some painted over.
    vec2 cell = floor(g / vec2(0.61, 0.72));
    float tone = mix(h21(cell + 3.0), 0.5, smoothstep(0.30, 1.1, px)), old = 0.75 * tone + 0.25 * vnoise(cell * 0.21), white = max(milk, smoothstep(0.93, 0.95, h21(cell + 19.0)) * 0.7 * (1.0 - far));
    float a = mix(outer ? 0.56 + 0.26 * old : 0.40 + 0.38 * old, outer ? 0.86 : 0.84, white) + 0.34 * f;
    // Dusty glass throws back a grey sky.
    r = mix(r, vec3(dot(r, vec3(0.3, 0.6, 0.1))) * vec3(0.94, 1.02, 0.97), 0.6); glow = r * (0.05 + 0.50 * f) * (outer ? 1.0 : 0.22);
    if (inside > 0.5) { a = 0.10 + 0.08 * old + 0.30 * f; glow *= 0.5; }
    // Rain runs down the panes.
    if (uWet > 0.01 && inside < 0.5) { float q = floor(g.x * 11.0), s = vnoise(vec2(q * 7.3, g.y * 1.1 + uTime * (0.8 + 1.4 * h11(q)))), k = smoothstep(0.55, 0.85, s) * uWet * (1.0 - far); a += 0.20 * k; glow += r * 0.20 * k; }
    vec3 c = mix(mix(vec3(0.095, 0.130, 0.112), vec3(0.30, 0.355, 0.315), old * old), vec3(0.70, 0.74, 0.71), white), rib = mix(vec3(0.33, 0.49, 0.41), vec3(0.74, 0.80, 0.77), tent);
    // From inside, clouded glass is bright with the sky behind it.
    if (inside < 0.5 && !outer) { vec3 sky = mix(uSkyMid, vec3(dot(uSkyMid, vec3(0.3, 0.6, 0.1))), 0.55); glow += sky * vec3(1.0, 1.02, 0.97) * (0.50 + 0.36 * old + 0.30 * white) * (1.0 - 0.9 * uNight); c *= 0.6; rib *= 0.42; }
    // Warm glass keeps little snow: patches on the flatter parts.
    if (uSnow > 0.0) { float up = abs(n.y), k = uSnow * smoothstep(0.62, 0.85, up) * smoothstep(0.42, 0.72, vnoise(w * 0.55) * 0.6 + vnoise(w * 2.1) * 0.4); c = mix(c, vec3(0.80, 0.85, 0.92), k); a += 0.45 * k; }
    // After dark the house glows from inside.
    glow += (outer && inside < 0.5 ? vec3(1.0, 0.76, 0.46) * (0.16 + 0.24 * old + 0.16 * white) : vec3(0.012, 0.016, 0.03)) * uNight;
    diffuseColor.rgb = mix(c, rib, bar);
    diffuseColor.a = clamp(mix(a, 0.97, bar), 0.0, 1.0);`,
  glow: '',
}, { transparent: true, side: THREE.DoubleSide }); // They write depth: panes further off that come later in the mesh must not be painted over the near ones.
