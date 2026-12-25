import * as THREE from 'three';
import { S, SQUARE, SQUARES, type SprigGeo } from '../world/build/sprigs';
import { renumber } from './grove';
import { G, YEAR, pictures } from './leaves';
import { lambert } from './materials';
import { LEAF_GLSL, NOISE, NOISE_GLSL } from './noise';
import { HERB, KINDS } from './species';

/** Small plants around the player, all in one draw call. Every one is twelve triangles read from a table of shapes, grows in with
 *  distance and lies in a ring sorted by direction, of which only the part in sight is drawn. */
const CORNERS = 36, SHAPES = 20, VARIETIES = 3, W = 1024, BINS = 128;
/** Which year each kind follows. */
const YEARS: Record<number, number> = { [S.TUFT]: HERB.TUFT, [S.GRASS]: HERB.PRAIRIE, [S.BLOOM]: HERB.BLOOM, [S.REED]: HERB.REED, [S.PAD]: HERB.PAD, [S.MARRAM]: HERB.MARRAM, [S.WEED]: HERB.WEED, [S.BRUSH]: HERB.BRUSH, [S.BED]: HERB.BED, [S.CLUMP]: HERB.TUFT, [S.LEAF]: HERB.TUFT, [S.CLOVER]: HERB.CLOVER, [S.HOSTA]: HERB.HOSTA, [S.MOPS]: HERB.HYDRANGEA, [S.ROSES]: HERB.ROSE, [S.POTTED]: HERB.POT, [S.CROP]: HERB.CROP, [S.DAISY]: HERB.DAISY, [S.PLUME]: HERB.PLUME, [S.PILE]: HERB.TUFT };
/** Radius of a flower head in metres. */
const HEADS: Record<number, number> = { [S.CLOVER]: 0.016, [S.WEED]: 0.022, [S.BED]: 0.045, [S.MOPS]: 0.115, [S.ROSES]: 0.055, [S.POTTED]: 0.072, [S.CROP]: 0.034, [S.DAISY]: 0.050 };
/** What a corner belongs to. */
const BLADE = 0, HEAD = 1, FLAT = 2, TWIG = 3, LUMP = 4, SPIKE = 5, BROAD = 6, STALK = 7, STRAW = 8;

const dice = (seed: number) => () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
/** Shapes of height 1. For each corner: place and shade, then how far it bends, which part it is, and where in its little picture. */
function shapes() {
  const d = new Float32Array(Math.ceil((SHAPES * VARIETIES * CORNERS * 2) / W) * W * 4);
  for (let k = 0; k < SHAPES; k++) for (let v = 0; v < VARIETIES; v++) {
    const rnd = dice(k * 131 + v * 17 + 7), out: number[][] = [];
    const put = (x: number, y: number, z: number, shade: number, bend: number, part: number, a = 0, b = 0) => out.push([x, y, z, shade, bend, part, a, b]);
    const blade = (i: number, root: number, lean: number, h: number, w: number) => { const a = i * 2.39996 + v, f = 0.15 + 0.85 * ((i * 0.618) % 1), c = Math.cos(a), s = Math.sin(a), hh = h * (0.72 + 0.28 * rnd()) * (1.1 - 0.3 * f); put(c * root * f - s * w, 0, s * root * f + c * w, 0.42, 0, BLADE); put(c * root * f + s * w, 0, s * root * f - c * w, 0.42, 0, BLADE); put(c * (root + lean) * f, hh, s * (root + lean) * f, 1, 1, BLADE); };
    const quad = (x: number, y: number, z: number, part: number, shade: number, bend: number) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) put(x, y, z, shade, bend, part, a, b); };
    const ring = (i: number, n: number, r: number): [number, number] => [Math.cos(i * 2.39996 + v * 2) * r * Math.sqrt((i + 0.5) / n), Math.sin(i * 2.39996 + v * 2) * r * Math.sqrt((i + 0.5) / n)];
    if (k === S.TUFT) for (let i = 0; i < 12; i++) blade(i, 0.35, 0.55, 1, 0.055);
    else if (k === S.GRASS) for (let i = 0; i < 12; i++) blade(i, 0.16, 0.26, 1, 0.016);
    else if (k === S.MARRAM) for (let i = 0; i < 12; i++) blade(i, 0.14, 0.55, 1, 0.014);
    else if (k === S.BLOOM) { for (let i = 0; i < 4; i++) { const [x, z] = ring(i, 4, 0.26), h = 0.70 + 0.30 * rnd(); put(x * 0.4 - 0.012, 0, z * 0.4, 0.45, 0, BLADE); put(x * 0.4 + 0.012, 0, z * 0.4, 0.45, 0, BLADE); put(x, h, z, 0.9, 1, BLADE); quad(x, h, z, HEAD, 1, 1); } }
    else if (k === S.REED) { for (let i = 0; i < 8; i++) blade(i, 0.14, 0.10, 1, 0.012); for (let i = 0; i < 2; i++) { const [x, z] = ring(i, 2, 0.10); quad(x, 0.80 + 0.12 * i, z, SPIKE, 1, 0.8); } }
    else if (k === S.PAD) for (let i = 0; i < 6; i++) { const [x, z] = ring(i, 6, 0.85); quad(x, 0.004 * i, z, FLAT, 0.8 + 0.2 * rnd(), 0); }
    else if (k === S.WEED) { for (let i = 0; i < 8; i++) blade(i, 0.10, 0.55, 0.62, 0.06); for (let i = 0; i < 2; i++) { const [x, z] = ring(i, 2, 0.16); quad(x, 0.88 + 0.12 * rnd(), z, HEAD, 1, 1); } }
    else if (k === S.CLOVER) { for (let i = 0; i < 4; i++) { const [x, z] = ring(i, 4, 1.1); quad(x, 0.5, z, FLAT, 0.75 + 0.25 * rnd(), 0); } for (let i = 0; i < 2; i++) { const [x, z] = ring(i, 2, 0.9); quad(x, 1.1, z, HEAD, 1, 0.3); } }
    else if (k === S.BRUSH) for (let i = 0; i < 6; i++) { const a = i * 1.047 + v, c = Math.cos(a), s = Math.sin(a); for (const [p, q] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) put(c * (0.05 + 0.38 * q) - s * p * 0.55, q * (0.75 + 0.25 * ((i * 0.37) % 1)), s * (0.05 + 0.38 * q) + c * p * 0.55, 0.45 + 0.55 * q, q * 0.4, TWIG, p, q * 2 - 1); }
    else if (k === S.CLUMP) for (let i = 0; i < 2; i++) { const [x, z] = ring(i, 2, 1.0), r = 1.0 - 0.35 * i, h = 0.42 + 0.22 * rnd(), a0 = rnd() * 6; for (let q = 0; q < 6; q++) { const a = a0 + q * 1.0472, b = a + 1.0472, ra = r * (0.8 + 0.3 * Math.sin(q * 2.6 + v)), rb = r * (0.8 + 0.3 * Math.sin(((q + 1) % 6) * 2.6 + v)); put(x + Math.cos(b) * rb, -0.7, z + Math.sin(b) * rb, 0.75, 0, LUMP, Math.cos(b), Math.sin(b)); put(x + Math.cos(a) * ra, -0.7, z + Math.sin(a) * ra, 0.75, 0, LUMP, Math.cos(a), Math.sin(a)); put(x, h, z, 1, 0, LUMP); } }
    else if (k === S.LEAF) for (let i = 0; i < 6; i++) { const [x, z] = ring(i, 6, 4.5), a = rnd() * 6, t = 0.25 + 0.5 * rnd(), c = Math.cos(a), s = Math.sin(a); for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) put(x + c * q - s * p * 0.62, 0.25 + t * (q > 0 ? 0.8 : 0) + 0.25 * Math.abs(p), z + s * q + c * p * 0.62, 0.7 + 0.3 * rnd(), 0, FLAT, p, q); }
    if (k === S.PILE) { // a heap: six corners below, three above
      const at = (i: number, up: boolean): [number, number, number, number, number, number, number, number] => { const a = i * 1.0472 + v, r = up ? 0.42 : 0.86 + 0.22 * Math.sin(i * 2.3 + v * 2), c = Math.cos(a), s = Math.sin(a); return [c * r, up ? 0.42 + 0.05 * Math.sin(i + v) : -0.05, s * r, up ? 1 : 0.62, 0, LUMP, c * (up ? 0.35 : 1), s * (up ? 0.35 : 1)]; };
      for (let j = 0; j < 3; j++) { const m = j * 2, n = ((j + 1) % 3) * 2; for (const [a, b, c] of [[at(m + 5, false), at(m, true), at(m, false)], [at(m, false), at(m, true), at(m + 1, false)], [at(m + 1, false), at(m, true), at(n, true)]]) { put(...a); put(...b); put(...c); } }
      put(...at(0, true)); put(...at(4, true)); put(...at(2, true));
    }
    // A stalk to a head, which outlasts the leaves.
    const stalk = (x: number, y: number, z: number, w = 0.011) => { const a = Math.atan2(z, x), c = Math.sin(a) * w, q = -Math.cos(a) * w; put(x * 0.35 - c, 0, z * 0.35 - q, 0.5, 0, STALK); put(x * 0.35 + c, 0, z * 0.35 + q, 0.5, 0, STALK); put(x, y, z, 0.9, 0.8, STALK); };
    // A broad leaf: from its foot at (x, y, z) outward along a, \`l\` long, rising to h.
    const broad = (a: number, x: number, y: number, z: number, l: number, h: number, w: number, bend = 0.15) => { const c = Math.cos(a), s = Math.sin(a), t = 0.72 + 0.28 * rnd(); for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) put(x + c * l * (q + 1) * 0.5 - s * p * w, y + h * (q + 1) * 0.5, z + s * l * (q + 1) * 0.5 + c * p * w, t * (0.80 + 0.20 * q), bend * (q + 1), BROAD, p, q); };
    if (k === S.BED) { for (let i = 0; i < 3; i++) blade(i, 0.20, 0.45, 0.70, 0.13); for (let i = 0; i < 3; i++) { const [x, z] = ring(i, 3, 0.36), y = 0.86 + 0.14 * rnd(); stalk(x, y, z); quad(x, y, z, HEAD, 1, 0.8); } }
    else if (k === S.HOSTA) for (let i = 0; i < 6; i++) { const a = i * 2.39996 + v, up = i / 5; broad(a, Math.cos(a) * 0.12, 0.10 + 0.22 * up, Math.sin(a) * 0.12, 1.25 - 0.45 * up, 0.22 + 0.55 * up, 0.42 - 0.08 * up, 0.08); }
    else if (k === S.CROP) { for (let i = 0; i < 5; i++) { const a = i * 2.39996 + v, up = i / 4; broad(a, 0, 0.02 + 0.50 * up, 0, 0.46 - 0.10 * up, 0.30 + 0.12 * up, 0.19, 0.2); } quad(0.12, 0.52, 0.08, HEAD, 1, 0.2); }
    else if (k === S.MOPS || k === S.ROSES) for (let i = 0; i < 6; i++) { const R = k === S.MOPS ? 0.60 : 0.55, [x, z] = ring(i, 6, R * 0.93), y = 0.44 + 0.60 * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / (R * R))); quad(x * 1.06, y, z * 1.06, HEAD, 0.75 + 0.25 * y, 0.1); }
    else if (k === S.POTTED) for (let i = 0; i < 6; i++) { const [x, z] = ring(i, 6, 0.50); quad(x, 0.20 + 0.75 * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / 0.36)), z, HEAD, 1, 0.1); }
    else if (k === S.DAISY) { for (let i = 0; i < 5; i++) blade(i, 0.24, 0.30, 0.66, 0.07); for (let i = 0; i < 2; i++) { const [x, z] = ring(i, 2, 0.34), y = 0.84 + 0.16 * rnd(); stalk(x, y, z); quad(x, y, z, HEAD, 1, 0.8); } stalk(-0.22, 0.72, 0.10); }
    else if (k === S.PLUME) for (let i = 0; i < 6; i++) { const a = i * 0.5236 + v, c = Math.cos(a), s = Math.sin(a); for (const [p, q] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) put(c * p * 0.50 + s * 0.05 * (i - 2.5), q, s * p * 0.50 - c * 0.05 * (i - 2.5), 0.70 + 0.05 * i, q * 0.9, STRAW, p, q * 2 - 1); }
    while (out.length < CORNERS) put(0, 0, 0, 0, 0, BLADE);
    out.slice(0, CORNERS).forEach((c, i) => d.set(c, ((k * VARIETIES + v) * CORNERS + i) * 8));
  }
  return d;
}
const table = (d: Float32Array) => { const t = new THREE.DataTexture(d as Float32Array<ArrayBuffer>, W, d.length / 4 / W, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };

const GROW = /* glsl */ `
int slot = int(uRing.x + mod(uRing.z + ii, uRing.y) + 0.5) * 2;
vec4 A = texelFetch(uSprigs, cellOf(slot), 0), B = texelFetch(uSprigs, cellOf(slot + 1), 0);
int kind = int(B.x + 0.5), at_ = ((kind * ${VARIETIES} + int(B.z * 255.0) % ${VARIETIES}) * ${CORNERS} + int(vi + 0.5)) * 2;
vec4 a = texelFetch(uForms, cellOf(at_), 0), b = texelFetch(uForms, cellOf(at_ + 1), 0);`;

function material(uniforms: Record<string, { value: unknown }>) {
  return lambert({
    name: 'sprigs', uniforms: { ...G, ...NOISE, ...uniforms },
    vHead: `attribute float vi, ii;\nuniform highp sampler2D uForms, uSprigs;\nuniform vec4 uRing;\nuniform float uSnow, uDeep, uFallen, uGreen, uYears[${SHAPES}];\nuniform vec3 uPal[49];\n${YEAR}\nivec2 cellOf(int i) { return ivec2(i & ${W - 1}, i >> 10); }\nflat varying float vKind, vTone, vPart;\nflat varying vec4 vLeaf, vBit;\nvarying float vShade;\nvarying vec2 vSpot;\nconst float HEADS[${SHAPES}] = float[${SHAPES}](${Array.from({ length: SHAPES }, (_, k) => (HEADS[k] ?? 0.04).toFixed(3)).join(', ')});`,
    vNormal: 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);',
    vBegin: `${GROW}
      seasonNow(A.xyz);
      float tone = B.z, size = B.y, dist = distance(cameraPosition, A.xyz), grow = 1.0 - smoothstep(B.w * 0.70, B.w, dist), herb = uYears[kind] + ${KINDS.toFixed(1)};
      int part = int(b.y + 0.5);
      vLeaf = wear(herb, tone, 0); vBit = wear(herb, tone, 1);
      if (kind == ${S.TUFT}) vLeaf.rgb = mix(uPal[11], vLeaf.rgb, 0.45); // of the color of the lawn it stands in
      vec3 p = a.xyz; float f = kind == ${S.CLUMP} || kind == ${S.LEAF} || kind == ${S.PILE} || kind == ${S.MOPS} || kind == ${S.ROSES} ? 1.0 : vLeaf.a, cs = cos(tone * 40.0), sn = sin(tone * 40.0);
      bool gone = grow < 0.02 || f < 0.04 && part != ${TWIG} && part != ${STALK} || kind == ${S.CLUMP} && uDeep < 0.02 || kind == ${S.WEED} && uGreen < 0.12 && tone > 0.4 || kind == ${S.LEAF} && uFallen < 0.12 + tone * 0.6 || kind == ${S.PILE} && (uFallen < 0.35 + tone * 0.35 || uDay < 280.0 || uDay > 336.0) || part == ${HEAD} && fract(tone * 7.7 + b.z * 0.0 + a.x * 3.1) > vBit.a || (part == ${SPIKE} || part == ${STALK}) && vBit.a < 0.2;
      if (kind == ${S.CLUMP}) size *= 0.5 + 7.0 * uDeep;
      if (kind == ${S.DAISY} && part != ${BLADE}) f = max(f, uGreen > 0.4 ? 0.0 : 0.94); // dry heads stay up
      p = vec3(p.x * cs + p.z * sn, p.y * f, p.z * cs - p.x * sn) * size * grow;
      if (kind == ${S.CLUMP}) p.y = p.y * 0.42 + uDeep * 0.6; // lumps from a shovel, not tents
      if (kind == ${S.BRUSH}) p.y /= max(f, 0.01);
      float sp = length(uWind), ph = uTime * (1.2 + tone) + A.x * 0.7 + A.z * 0.5;
      p.xz += (uWind * 0.014 + vec2(sin(ph), cos(ph * 0.83)) * (0.012 + sp * 0.007)) * b.x * min(size, 1.5) * f * (kind == ${S.TUFT} ? 0.3 : 1.0);
      if (part == ${HEAD} || part == ${SPIKE}) { // turned to the eye
        vec3 eye = normalize(cameraPosition - A.xyz + vec3(0.0, 0.01, 0.0)); if (part == ${HEAD}) eye = normalize(eye + vec3(0.0, 0.8, 0.0));
        vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), eye)), up = part == ${SPIKE} ? vec3(0.0, 1.0, 0.0) : cross(eye, rt);
        float r = HEADS[kind] * grow * (0.8 + 0.4 * fract(tone * 13.0 + a.x)) * (kind == ${S.ROSES} && uGreen < 0.5 ? 0.34 : 1.0); // hips are small
        p += part == ${SPIKE} ? (rt * b.z * 0.0125 + up * b.w * 0.085) * grow : (rt * b.z + up * b.w) * r;
      } else if (part == ${FLAT} && kind != ${S.LEAF}) { float r = kind == ${S.PAD} ? 0.15 : 0.032; p.xz += b.zw * r * grow * (0.8 + 0.4 * a.w); if (kind == ${S.PAD}) p.y = a.y * size + 0.002; }
      transformed = gone ? vec3(0.0, -99999.0, 0.0) : A.xyz + p;
      vKind = float(kind); vTone = tone; vPart = float(part); vShade = a.w; vSpot = b.zw;`,
    normal: 'normal = normalize(mat3(viewMatrix) * n);',
    fHead: `flat varying float vKind, vTone, vPart;\nflat varying vec4 vLeaf, vBit;\nvarying float vShade;\nvarying vec2 vSpot;\nuniform sampler2D uFan;\nuniform float uDay, uGreen;\n${NOISE_GLSL}\n${LEAF_GLSL}`,
    color: `int kind = int(vKind + 0.5), part = int(vPart + 0.5);
      n = vec3(0.0, 1.0, 0.0);
      vec3 c = vLeaf.rgb * (0.36 + 0.68 * vShade) * (0.86 + 0.30 * vTone);
      float a = 1.0, hold = 0.0, r = length(vSpot), e = max(fwidth(r), 1e-4);
      c = mix(c, vec3(0.94, 0.97, 1.015), 0.22 * uSnow * vShade * vShade * (1.0 - gDry)); // a little stays on the tips
      if (part == ${HEAD}) {
        a = 1.0 - smoothstep(1.0 - e, 1.0 + e, r + 0.3 * vnoise(vSpot * 4.0 + vTone * 50.0)); if (a < 0.05) discard;
        float kin = h21(floor(w * (kind == ${S.BLOOM} || kind == ${S.BED} ? 0.35 : 0.8))), bits = vnoise(vSpot * 4.5 + vTone * 60.0); c = vBit.rgb; // neighbors are of one sort
        if (kind == ${S.BLOOM} && uDay > 150.0 && uDay < 285.0) c = kin < 0.4 ? c : kin < 0.62 ? vec3(0.80, 0.52, 0.04) : kin < 0.80 ? vec3(0.44, 0.20, 0.52) : vec3(0.78, 0.76, 0.70);
        else if ((kind == ${S.BED} || kind == ${S.POTTED}) && uDay > 90.0 && uDay < 150.0) c = kin < 0.3 ? c : kin < 0.55 ? vec3(0.86, 0.62, 0.05) : kin < 0.78 ? vec3(0.84, 0.60, 0.62) : vec3(0.34, 0.08, 0.30);
        else if ((kind == ${S.BED} || kind == ${S.POTTED}) && uDay > 90.0 && uDay < 262.0) c = kin < 0.3 ? c : kin < 0.55 ? vec3(0.72, 0.10, 0.08) : kin < 0.78 ? vec3(0.82, 0.58, 0.05) : vec3(0.40, 0.16, 0.52);
        else if (kind == ${S.BED} && uDay > 90.0 && uDay < 318.0) c = kin < 0.4 ? c : kin < 0.7 ? vec3(0.36, 0.06, 0.08) : vec3(0.78, 0.50, 0.06);
        else if (kind == ${S.DAISY} && uGreen > 0.5 && uDay < 292.0) c = kin < 0.4 ? c : kin < 0.7 ? vec3(0.42, 0.13, 0.33) : kin < 0.85 ? vec3(0.72, 0.70, 0.62) : vec3(0.62, 0.20, 0.05);
        else if (kind == ${S.ROSES} && uGreen > 0.5 && uDay < 292.0) c = kin < 0.45 ? c : kin < 0.7 ? vec3(0.78, 0.36, 0.42) : kin < 0.85 ? vec3(0.80, 0.76, 0.68) : vec3(0.76, 0.48, 0.12);
        else if (kind == ${S.MOPS} && uGreen > 0.5 && uDay < 292.0 && kin > 0.72) c = mix(c, vec3(0.26, 0.34, 0.62), 0.6);
        if (kind == ${S.MOPS} || kind == ${S.ROSES} || kind == ${S.POTTED}) { a *= 1.0 - smoothstep(1.0 - e, 1.0 + e, r + 0.45 * bits); if (a < 0.05) discard; c *= (0.62 + 0.40 * bits + 0.22 * vSpot.y - 0.10 * r) * (0.55 + 0.45 * vShade); } // round heads are lit from above
        else c *= 0.80 + 0.28 * (1.0 - r);
        if (kind == ${S.BLOOM} || kind == ${S.DAISY}) c = mix(vec3(0.10, 0.06, 0.03), c, smoothstep(0.26, 0.40, r));
        hold = 0.4;
      } else if (part == ${SPIKE}) { float k = length(vec2(vSpot.x, max(0.0, abs(vSpot.y) - 0.78) / 0.22)), g = max(fwidth(vSpot.x), 1e-4); a = 1.0 - smoothstep(1.0 - g, 1.0 + g, k); if (a < 0.05) discard; c = vBit.rgb * (0.95 - 0.45 * vSpot.x * vSpot.x); }
      else if (part == ${STALK}) c = mix(vLeaf.rgb * 0.8, vec3(0.20, 0.13, 0.08), clamp(1.4 - uGreen * 1.6, 0.0, 1.0));
      else if (part == ${STRAW}) { // a sheaf of grass: leaves that arch, and stalks with a plume on top
        float y = vSpot.y * 0.5 + 0.5, px = max(fwidth(vSpot.x), 1e-4), blades = 0.0, plumes = 0.0; a = 0.0;
        for (int i = 0; i < 9; i++) {
          float u = float(i) - 4.0, h = h11(u * 1.7 + vTone * 63.0 + floor(vShade * 40.0)), stalk = step(0.45, h), top = mix(0.42 + 0.35 * fract(h * 9.0), 0.80 + 0.20 * fract(h * 7.0), stalk), t = y / top; if (t > 1.0) continue;
          float d = abs(vSpot.x - u * 0.035 - u * (0.045 + 0.13 * fract(h * 5.0) * (1.6 - stalk)) * t * t), thin = 0.020 * mix(1.0 - t * t, 0.45, stalk), full = stalk * vBit.a * smoothstep(0.60, 0.72, t) * (0.060 * sqrt(max(0.0, 1.0 - t)) + 0.010) * (0.6 + 0.8 * vnoise(vec2(vSpot.x * 40.0, y * 60.0)));
          blades = max(blades, clamp((thin - d) / px + 0.5, 0.0, 1.0) * min(1.0, 3.0 * thin / px)); plumes = max(plumes, clamp((full - d) / px + 0.5, 0.0, 1.0) * min(1.0, 3.0 * full / px));
        }
        a = max(blades, plumes); if (a < 0.08) discard;
        c = mix(vLeaf.rgb * (0.40 + 0.62 * y), vBit.rgb * 0.95, plumes / max(a, 0.01)); c = mix(c, vec3(0.94, 0.97, 1.015), 0.25 * uSnow * plumes * (1.0 - gDry)); hold = 0.0;
      }
      else if (part == ${BROAD}) { float q = abs(vSpot.x) - 0.97 * pow(max(0.0, 1.0 - vSpot.y * vSpot.y), 0.62), g = max(fwidth(q), 1e-4); a = 1.0 - smoothstep(-g, g, q); if (a < 0.05) discard; c *= 0.86 + 0.20 * abs(sin(vSpot.x * 7.0 / (1.25 - vSpot.y * vSpot.y))) * (1.0 - smoothstep(0.1, 0.4, g)); if (kind == ${S.HOSTA} && h21(floor(w * 0.8)) < 0.3) c = mix(c, vec3(0.62, 0.64, 0.40), smoothstep(-0.26, -0.16, q)); hold = 0.3; } // some hostas have pale rims
      else if (part == ${FLAT}) {
        if (kind == ${S.LEAF}) { float k = abs(vSpot.x) - 0.95 * (1.0 - vSpot.y * vSpot.y); a = 1.0 - smoothstep(-e, e, k); if (a < 0.05) discard; float t = fract(vTone * 9.7); c = (t < 0.45 ? vec3(0.52, 0.31, 0.06) : t < 0.72 ? vec3(0.46, 0.17, 0.05) : t < 0.86 ? vec3(0.40, 0.08, 0.03) : vec3(0.26, 0.15, 0.07)) * (0.7 + 0.5 * vShade) * (1.0 - 0.3 * smoothstep(0.12, 0.0, abs(vSpot.x))); c = mix(vec3(0.19, 0.12, 0.065), c, uDay > 270.0 && uDay < 325.0 ? 1.0 : 0.0); hold = 0.8; }
        else {
          float g = atan(vSpot.y, vSpot.x), cut = kind == ${S.PAD} ? 1.0 - 0.95 * smoothstep(0.24, 0.10, abs(g - 1.0)) : 0.70 + 0.30 * abs(cos(g * 1.5));
          a = 1.0 - smoothstep(cut - e, cut + e, r); if (a < 0.05) discard;
          if (kind == ${S.PAD}) { c = vLeaf.rgb * (0.62 + 0.30 * vShade + 0.12 * r) ; float fl = step(fract(vTone * 5.3 + vShade * 3.0), vBit.a * 0.5); c = mix(c, vBit.rgb * (0.75 + 0.25 * cos(g * 9.0)), fl * (1.0 - smoothstep(0.34, 0.40, r))); c = mix(c, vec3(0.75, 0.55, 0.05), fl * (1.0 - smoothstep(0.08, 0.12, r))); }
          else c *= 1.0 + 0.25 * smoothstep(0.3, 0.5, r);
          hold = 0.2;
        }
      } else if (part == ${TWIG}) {
        vec4 q = texture(uFan, vSpot * 0.5 + 0.5); float px = fwidth(vSpot.y) * 128.0, f = vLeaf.a, much = f * 0.96 + vBit.a * 0.3, lf = max(q.g, q.b * 0.8) * step(h21(floor((vSpot * 0.5 + 0.5) * 17.0) + vTone * 91.0), much * 1.2), body = f * smoothstep(0.52, 0.40, vnoise(vSpot * 5.0 + vTone * 40.0) + 0.35 * r - 0.12);
        a = max(mix(smoothstep(0.28, 0.6, q.r), min(1.0, q.r * 1.5), smoothstep(0.7, 2.0, px)), max(lf, body)); if (a < 0.06) discard;
        c = mix(vec3(0.150, 0.108, 0.082) * (0.7 + 0.5 * vShade), mix(vBit.rgb, vLeaf.rgb, f) * (0.40 + 0.55 * vShade) * (0.8 + 0.4 * vnoise(vSpot * 9.0 + vTone * 30.0)), clamp(max(lf, body) * 1.5, 0.0, 1.0));
        c = mix(c, vec3(0.94, 0.97, 1.015), clamp(uSnow - 0.2, 0.0, 1.0) * q.a * 0.7 * (1.0 - gDry)); hold = 0.0;
      } else if (kind == ${S.PILE}) { // raked leaves
        n = normalize(vec3(vSpot.x * 0.9, 0.8, vSpot.y * 0.9)); vec3 tilt; vec4 l = leafage(vWP, vec3(0.0, 1.0, 0.0), 1.55, tilt); float low = smoothstep(0.9, 0.62, vShade); if (l.g < 0.5 && low > 0.35 || low > 0.45 + 0.9 * l.r) discard;
        float t = fract(l.b * 3.1 + vTone * 0.4); c = (t < 0.40 ? vec3(0.56, 0.34, 0.06) : t < 0.66 ? vec3(0.50, 0.19, 0.05) : t < 0.84 ? vec3(0.42, 0.09, 0.03) : vec3(0.28, 0.16, 0.07)) * (0.25 + 0.95 * l.r) * (l.g < 0.5 ? 0.4 : 1.0) * (0.55 + 0.45 * vShade); n = normalize(n + tilt * 0.7); hold = 0.9;
      } else if (part == ${LUMP}) { c = vec3(0.94, 0.97, 1.015) * (0.90 + 0.08 * vShade); n = normalize(vec3(vSpot.x * 0.25, 1.0, vSpot.y * 0.25)); hold = 0.0; }
      diffuseColor = vec4(weathered(c, n, w, hold), a);`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, 0.0);',
  }, { side: THREE.DoubleSide, alphaToCoverage: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
}

interface Lot { g: SprigGeo; x: number; z: number; /** 1 where a floor somebody built covers the spot. */ under: Uint8Array | null }
export class Sprigs {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.Material>;
  private lots = new Map<number, Lot>();
  private data = new Float32Array(W * 4 * 8);
  private tex = { value: table(this.data) };
  private ring = new THREE.Vector4(0, 1, 0, 0);
  private start = new Uint32Array(BINS + 1);
  private n = 0; private cap = 512;
  private at = new THREE.Vector3(1e9, 0, 0); private lite = false;
  /** Plants in the last picture. */
  drawn = 0;

  /** `floor`: is there a hand-built floor right over a point? */
  constructor(private size: number, private floor: (x: number, y: number, z: number) => boolean) {
    pictures();
    const g = new THREE.InstancedBufferGeometry(), years = Array.from({ length: SHAPES }, (_, k) => YEARS[k]);
    g.setAttribute('vi', new THREE.BufferAttribute(Float32Array.from({ length: CORNERS }, (_, i) => i), 1)); g.setAttribute('ii', this.numbers()); g.instanceCount = 0; g.setDrawRange(0, CORNERS); // there is no position to count
    this.mesh = new THREE.Mesh(g, material({ uForms: { value: table(shapes()) }, uSprigs: this.tex, uRing: { value: this.ring }, uYears: { value: years } }));
    this.mesh.name = 'sprigs'; this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.visible = false; this.mesh.matrixAutoUpdate = false;
  }
  private numbers() { return new THREE.InstancedBufferAttribute(Float32Array.from({ length: this.cap }, (_, i) => i), 1); }
  add(k: number, g: SprigGeo, x: number, z: number) { this.lots.set(k, { g, x, z, under: null }); this.at.x = 1e9; }
  remove(k: number) { if (this.lots.delete(k)) this.at.x = 1e9; }
  /** Places have been built or taken down: look again what lies under a floor. */
  recheck() { for (const l of this.lots.values()) l.under = null; this.at.x = 1e9; }

  private gather(eye: THREE.Vector3) {
    const reach = this.lite ? 34 : 96, share = this.lite ? 128 : 256, near: number[] = [], lots: Lot[] = [], count = new Uint32Array(BINS), C = SQUARE / 2;
    for (const l of this.lots.values()) {
      if (Math.max(l.x - eye.x, eye.x - l.x - this.size) > reach || Math.max(l.z - eye.z, eye.z - l.z - this.size) > reach) continue;
      const { pos: P, dat: D, cell } = l.g, me = lots.push(l) - 1; l.under ??= new Uint8Array(D.length / 4);
      for (let j = 0; j < SQUARES; j++) for (let i = 0; i < SQUARES; i++) {
        if (Math.hypot(l.x + i * SQUARE + C - eye.x, l.z + j * SQUARE + C - eye.z) > reach + 12) continue;
        for (let q = cell[j * SQUARES + i], end = cell[j * SQUARES + i + 1]; q < end; q++) {
          const far = D[q * 4 + 3] * (this.lite ? 0.2 : 0.5), x = P[q * 3] - eye.x, y = P[q * 3 + 1] - eye.y, z = P[q * 3 + 2] - eye.z;
          if (x * x + y * y + z * z > (far + 3) * (far + 3) || D[q * 4 + 2] >= share) continue;
          if (!l.under[q]) l.under[q] = this.floor(P[q * 3], P[q * 3 + 1], P[q * 3 + 2]) ? 2 : 1;
          if (l.under[q] === 2) continue;
          const b = Math.floor((Math.atan2(z, x) / 6.283186 + 0.5) * BINS) & (BINS - 1); near.push(me, q, b); count[b]++;
        }
      }
    }
    const n = (this.n = near.length / 3), next = new Uint32Array(BINS), rows = Math.ceil((n * 2) / W + 0.01);
    for (let b = 0, s = 0; b < BINS; b++) { this.start[b] = next[b] = s; s += count[b]; this.start[b + 1] = s; }
    if (this.data.length < rows * W * 4) { this.tex.value.dispose(); this.data = new Float32Array(Math.ceil(rows * 1.4) * W * 4); this.tex.value = table(this.data); }
    if (n > this.cap) { this.cap = Math.ceil(n * 1.4); renumber(this.mesh.geometry, this.numbers()); }
    const T = this.data;
    for (let i = 0; i < near.length; i += 3) { const { pos: P, dat: D } = lots[near[i]].g, q = near[i + 1], o = next[near[i + 2]]++ * 8; T[o] = P[q * 3]; T[o + 1] = P[q * 3 + 1]; T[o + 2] = P[q * 3 + 2]; T[o + 4] = D[q * 4]; T[o + 5] = D[q * 4 + 1] * 0.01; T[o + 6] = D[q * 4 + 2] / 256; T[o + 7] = D[q * 4 + 3] * (this.lite ? 0.2 : 0.5); }
    this.tex.value.needsUpdate = true; this.ring.y = Math.max(1, n);
  }

  /** Once a frame: `az` is where the camera looks, `half` how far it sees to each side. */
  update(eye: THREE.Vector3, az: number, half: number, lite: boolean) {
    if (lite !== this.lite || eye.distanceTo(this.at) > 2.5) { this.lite = lite; this.at.copy(eye); this.gather(eye); }
    const h = half + 0.32, n = this.n; let first = 0, many = n;
    if (n && h < Math.PI * 0.98) { const lo = Math.floor(((az - h) / 6.283186 + 0.5) * BINS), hi = Math.floor(((az + h) / 6.283186 + 0.5) * BINS) + 1, s = (q: number) => this.start[((q % BINS) + BINS) % BINS] + Math.floor(q / BINS) * n; first = ((s(lo) % n) + n) % n; many = Math.min(n, s(hi) - s(lo)); }
    this.ring.z = first; this.mesh.geometry.instanceCount = this.drawn = many; this.mesh.visible = many > 0;
  }
}
