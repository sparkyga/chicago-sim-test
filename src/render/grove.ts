import * as THREE from 'three';
import { BROAD, FAN, KINDS, SPREAD, VARIANTS, broadIndex, broadleaf, conifer, coniferIndex, wears, type Shape } from './species';
import { G, YEAR, pictures } from './leaves';
import { U, lambert } from './materials';

/** Texels in a row of the two tables. */
const W = 1024;
const BINS = 256;

const table = (d: Float32Array | Uint16Array, type: THREE.TextureDataType) => { const t = new THREE.DataTexture(d as Float32Array<ArrayBuffer>, W, d.length / 4 / W, THREE.RGBAFormat, type); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };

/** Reads one vertex of one tree. The trees of a band lie in a ring by direction, of which a part is drawn. */
const READ = /* glsl */ `
attribute float vi, ii;
uniform highp sampler2D uShape, uTrees;
uniform vec4 uRing; // where the band begins, trees in it, first one drawn, vertices per shape
uniform vec2 uNear; // between these distances the shape turns into the next, simpler one
uniform vec3 uEye;
uniform float uPx, uFirst;
ivec2 cellAt(int i) { return ivec2(i & ${W - 1}, i >> 10); }
void grow(out vec3 p, out vec3 n, out vec4 more, out vec4 who, out float shade, out vec3 foot, out float dist, out vec3 way) {
  int t = int(uRing.x + mod(uRing.z + ii, uRing.y) + 0.5) * 2;
  vec4 A = texelFetch(uTrees, cellAt(t), 0), B = texelFetch(uTrees, cellAt(t + 1), 0);
  int o = int(B.z + 0.5) * int(uRing.w + 0.5) * 4 + int(vi + 0.5) * 4;
  vec4 a = texelFetch(uShape, cellAt(o), 0), b = texelFetch(uShape, cellAt(o + 1), 0), c = texelFetch(uShape, cellAt(o + 2), 0);
  more = texelFetch(uShape, cellAt(o + 3), 0);
  foot = A.xyz;
  dist = distance(uEye, A.xyz + vec3(0.0, B.y * 0.5, 0.0));
  float m = smoothstep(uNear.x, uNear.y, dist), cs = cos(A.w), sn = sin(A.w), trunk = clamp(0.1 + B.y * 0.018, 0.1, 0.42) * step(0.01, B.x);
  p = mix(a.xyz, c.xyz, m) * B.xyx;
  bool leaf = more.z > 0.5 && more.z < 1.5;
  way = vec3(a.w, c.w, more.x); way = vec3(way.x * cs + way.z * sn, way.y, way.z * cs - way.x * sn);
  float thick = leaf ? 0.0 : mix(a.w, c.w, m) * trunk;
  if (thick > 0.0) thick = max(thick, dist * uPx * 0.42); // never thinner than a pixel, or it would flicker
  n = b.xyz; shade = b.w;
  p += n * thick * vec3(1.0, 0.45, 1.0);
  p = vec3(p.x * cs + p.z * sn, p.y, p.z * cs - p.x * sn); n = vec3(n.x * cs + n.z * sn, n.y, n.z * cs - n.x * sn);
  who = vec4(floor(B.z / ${VARIANTS}.0 + 0.01) + uFirst, B.w, B.xy);
  float w = length(uWind), s = more.w * (0.35 + 0.65 * smoothstep(0.0, 14.0, B.y)), ph = uTime * (1.1 + B.w) + A.x * 0.2 + A.z * 0.13;
  vec2 sway = uWind * 0.006 * B.y / 10.0 + vec2(sin(ph), cos(ph * 0.8)) * (0.004 + w * 0.0018) * B.y * 0.12;
  if (more.z > 0.5) sway += vec2(sin(ph * 2.3 + more.y * 9.0 + p.x), cos(ph * 2.7 + p.z)) * (0.006 + w * 0.004) * (1.0 - m);
  p.xz += sway * s;
  p += A.xyz;
}`;

const bark = [0x5b5248, 0x57514b, 0x54493d, 0x4d443c, 0x59483c, 0x6a6157, 0x6d675c, 0x6a5c40, 0x584a44, 0x5d5146, 0x55463b, 0x7a5a44].map((h) => { const c = new THREE.Color().setHex(h, THREE.SRGBColorSpace); return new THREE.Vector3(c.r, c.g, c.b); });
/** Holes in a crown that is not full, the same in the picture and in its shadow. */
const HOLES = 'if (vKind > 0.5 && vKind < 1.5) { float k = vFull; if (k < 0.985 && 0.62 * vnoise3(vWP * 1.9) + 0.38 * vnoise3(vWP * 5.3) > mix(0.20, 0.86, k)) discard; }';
const FANS = `vec4 fan = vec4(0.0); float leafy = 0.0;
  if (vKind > 1.5 && vKind < 2.5) {
    fan = texture(uFan, vP);
    vec2 cell = floor(vP * 15.0);
    leafy = max(fan.g * step(h21(cell + floor(vTone * 91.0)), vMuch * 1.15), fan.b * step(0.04, vMuch) * min(1.0, vMuch * 2.5));
  }`;

function material(uniforms: Record<string, { value: unknown }>) {
  const m = lambert({
    name: 'grove', uniforms: { ...G, ...uniforms, uBark: { value: bark } },
    vHead: `${READ}\n${YEAR}\nvarying vec2 vP;\nflat varying float vKind, vTone, vFull, vMuch, vSort;\nflat varying vec3 vLeaf, vBit;\nvarying float vShade, vAway;\nvarying vec3 vOut;`,
    vNormal: 'vec3 gp, gn, gf; vec4 gm, gw; float gs, gd; vec3 go; grow(gp, gn, gm, gw, gs, gf, gd, go); vec3 objectNormal = gn;',
    vBegin: `transformed = gp; vP = gm.xy; vKind = gm.z; vTone = gw.y; vSort = gw.x; vShade = gs; vAway = gd; vOut = go;
      { vec4 l = wear(gw.x, gw.y, 0), b = wear(gw.x, gw.y, 1); vLeaf = l.rgb; vFull = l.a; vBit = b.rgb; vMuch = b.a; }
      if (gm.z > 0.5 && gm.z < 1.5 && vFull < 0.02 || gm.z > 1.5 && gm.z < 2.5 && vFull > 0.93) transformed = vec3(0.0, -99999.0, 0.0);`,
    fHead: `uniform sampler2D uFan;\nuniform vec3 uBark[${KINDS}];\nuniform float uFest;\nvarying vec2 vP;\nflat varying float vKind, vTone, vFull, vMuch, vSort;\nflat varying vec3 vLeaf, vBit;\nvarying float vShade, vAway;\nvarying vec3 vOut;`,
    color: `vec3 c = uBark[int(vSort + 0.5)] * (1.05 + 0.5 * vTone);
      float hold = 0.8, a = 1.0;
      ${FANS}
      if (vKind < 0.5) c *= 0.78 + 0.45 * vnoise(vec2(vP.x * 9.0, vWP.y * 1.3));
      else if (vKind > 1.5 && vKind < 2.5) {
        // Twigs: sharp close up, a haze once they are finer than the pixels.
        float px = fwidth(vP.y) * ${FAN}.0, cover = max(fan.r, leafy);
        a = mix(smoothstep(0.30, 0.62, cover), min(1.0, cover * 1.5), smoothstep(0.7, 2.0, px));
        if (a < 0.06) discard;
        if (vSort > 6.5 && vSort < 7.5) c = vec3(0.34, 0.26, 0.07); // yellow twigs
        c = mix(c * (0.75 + 0.5 * vShade), vBit * (0.7 + 0.5 * vShade), clamp(leafy * 1.6 - 0.2, 0.0, 1.0));
        c = mix(c, vec3(0.80, 0.85, 0.92), clamp(uSnow * 1.1 - 0.15, 0.0, 1.0) * mix(fan.a * 0.8, 0.26, smoothstep(0.7, 2.0, px)) * smoothstep(0.25, 0.6, vnoise(w * 0.7) + 0.25) * (1.0 - gDry));
        hold = 0.0;
      } else {
        // The facets show a little, each in its own tone.
        vec3 facet = normalize(cross(dFdx(vWP), dFdy(vWP)));
        if (dot(facet, V) < 0.0) facet = -facet;
        float g = vnoise3(vWP * vec3(1.1, 1.5, 1.1)) * 0.6 + 0.4 * vnoise3(vWP * 3.7);
        #ifdef RAG
        // Leaves break up the outline.
        if (vKind < 1.5) { float edge = abs(dot(normalize(vOut), V)), near = 1.0 - smoothstep(30.0, 62.0, vAway), l = vnoise3(vWP * 7.0) * 0.6 + 0.4 * vnoise3(vWP * 15.0); if (edge < (0.08 + 0.85 * l * l) * near) discard; g = mix(g, smoothstep(0.25, 0.75, l), 0.6 * near); }
        #endif
        #ifdef HALF
        ${HOLES}
        #endif
        n = normalize(mix(n, facet, vKind > 2.5 ? 0.25 : 0.38));
        vec3 lf = mix(vec3(dot(vLeaf, vec3(0.3, 0.6, 0.1))), vLeaf, 0.84);
        c = lf * mix(vec3(0.94, 0.96, 1.05), vec3(1.10, 1.05, 0.86), vTone) * (0.58 + 0.50 * g) * (0.90 + 0.22 * h31(floor(facet * 5.0) + floor(vTone * 50.0))) * (0.42 + 0.72 * vShade);
        // Sun through the leaves, seen from below.
        if (vKind < 1.5) glow += vLeaf * uSunCol * (0.16 * pow(max(dot(-V, uSunDir), 0.0), 3.0) + 0.05) * (0.4 + g) * vShade * (1.0 - uSnow * 0.5);
        if (vKind > 2.5) {
          c *= 0.80 + 0.34 * vnoise(vec2(vP.x * 60.0, vWP.y * 2.0));
          n.y += 0.22 * step(0.0, n.y); // the boughs carry snow although they slope
          hold = vP.y > 1.5 ? 0.0 : 0.50 + 0.34 * smoothstep(0.05, 0.6, vP.y) - 0.35 * vnoise(vec2(vP.x * 40.0, vWP.y * 1.5));
          if (uFest > 0.0 && fract(vTone * 7.31) < 0.42 && vP.y < 1.5) {
            vec3 q = vWP * 2.6, i = floor(q), f = fract(q) - 0.5; float r = h31(i);
            float away = smoothstep(90.0, 25.0, vAway), dot_ = smoothstep(0.20, 0.05, length(f - (vec3(r, h31(i + 7.0), h31(i + 13.0)) - 0.5) * 0.5)) * step(0.45, r);
            vec3 col = fract(vTone * 17.7) < 0.6 ? vec3(1.0, 0.72, 0.38) : fract(r * 37.0) < 0.25 ? vec3(1.0, 0.16, 0.10) : fract(r * 37.0) < 0.5 ? vec3(0.15, 0.85, 0.25) : fract(r * 37.0) < 0.75 ? vec3(0.2, 0.4, 1.0) : vec3(1.0, 0.7, 0.2);
            glow += col * uFest * mix(0.05, dot_ * 2.6, away);
          }
        }
      }
      n = normalize(n);
      diffuseColor = vec4(weathered(c, n, w, hold), a);`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, 5.0) * 0.55;',
  }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); // alpha counts samples and stays out of the canvas
  return m;
}

function depth(uniforms: Record<string, { value: unknown }>) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.customProgramCacheKey = () => 'grove-depth';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uWind: U.uWind }, G, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime;\nuniform vec2 uWind;\n${READ}\n${YEAR}\nvarying vec3 vWP;\nvarying vec2 vP;\nflat varying float vKind, vTone, vFull, vMuch;`)
      .replace('#include <begin_vertex>', `vec3 gn, gf; vec4 gm, gw; float gs, gd; vec3 transformed, go; grow(transformed, gn, gm, gw, gs, gf, gd, go);
        vWP = transformed; vP = gm.xy; vKind = gm.z; vTone = gw.y; vFull = wear(gw.x, gw.y, 0).a; vMuch = wear(gw.x, gw.y, 1).a;
        if (gm.z > 0.5 && gm.z < 1.5 && vFull < 0.02 || gm.z > 1.5 && gm.z < 2.5 && vFull > 0.93) transformed = vec3(0.0, -99999.0, 0.0);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uFan;\nvarying vec3 vWP;\nvarying vec2 vP;\nflat varying float vKind, vTone, vFull, vMuch;
      float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      float vnoise3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0);
        vec4 a = mix(vec4(h31(i), h31(i + e.xxy), h31(i + e.xyx), h31(i + e.xyy)), vec4(h31(i + e.yxx), h31(i + e.yxy), h31(i + e.yyx), h31(i + e.yyy)), f.x); vec2 b = mix(a.xy, a.zw, f.y); return mix(b.x, b.y, f.z); }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${FANS}\nif (vKind > 1.5 && vKind < 2.5 && max(fan.r, leafy) < 0.22 + 0.3 * h21(gl_FragCoord.xy)) discard;\n#ifdef HALF\n${HOLES}\n#endif`);
  };
  return m;
}

interface Lot { m: Float32Array; kind: Uint8Array; n: number; x: number; z: number }
interface Band { mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.Material>; mat: THREE.Material; dep: THREE.MeshDepthMaterial; ring: THREE.Vector4; near: THREE.Vector2; cut: { all: number; wood: number; thin: number; twigs: number }; level: number; start: Uint32Array; n: number; draw: [number, number]; range: [number, number]; shade: [number, number, number, number] }

/** Which detail level each distance band shows. The outermost has the same shapes as the one before it, but throws no shadows. */
const LEVEL = [0, 1, 2, 2];

/** Trees of one sort (leafy or conifers) in bands of distance around the eye. One draw call per band for all species. */
class Stand {
  readonly root = new THREE.Group();
  bands: Band[] = [];
  private data = new Float32Array(W * 4 * 4);
  private trees = { value: table(this.data, THREE.FloatType) };
  private cap = 256;
  /** Trees in sight and trees in all bands at the last picture. */
  seen = 0;

  constructor(private first: number, kinds: number, make: (k: number, v: number, level: number) => Shape, index: (level: number) => { idx: number[]; n: number; wood: number; thin: number; twigs: number }) {
    pictures();
    const shapes: { value: THREE.DataTexture; verts: number; i: ReturnType<typeof index> }[] = [0, 1, 2].map((level) => {
      const i = index(level), d = new Uint16Array(Math.ceil((i.n * 4 * kinds * VARIANTS) / W) * W * 4);
      for (let k = 0; k < kinds; k++) for (let v = 0; v < VARIANTS; v++) { const s = make(first + k, v, level); if (s.n !== i.n) throw new Error(`tree ${first + k}: ${s.n} vertices, not ${i.n}`); const o = (k * VARIANTS + v) * i.n * 16; for (let q = 0; q < s.v.length; q++) d[o + q] = THREE.DataUtils.toHalfFloat(s.v[q]); }
      return { value: table(d, THREE.HalfFloatType), verts: i.n, i };
    });
    LEVEL.forEach((level, b) => {
      const s = shapes[level], ring = new THREE.Vector4(0, 1, 0, s.verts), near = new THREE.Vector2(1e6, 2e6), u = { uShape: { value: s.value }, uTrees: this.trees, uRing: { value: ring }, uNear: { value: near }, uFirst: { value: first } };
      const g = new THREE.InstancedBufferGeometry(), mat = material(u), dep = depth(u);
      g.setAttribute('vi', new THREE.BufferAttribute(Float32Array.from({ length: s.verts }, (_, i) => i), 1));
      g.setAttribute('ii', this.numbers());
      g.setIndex(s.i.idx);
      if (!level) mat.defines = { ...mat.defines, RAG: 1 };
      const mesh = new THREE.Mesh(g, mat), B: Band = { mesh, mat, dep, ring, near, cut: { all: s.i.idx.length, wood: s.i.wood, thin: s.i.thin, twigs: s.i.twigs }, level, start: new Uint32Array(BINS + 1), n: 0, draw: [0, 0], range: [0, Infinity], shade: [0, 0, 0, Infinity] };
      mesh.name = 'grove'; mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.customDepthMaterial = dep;
      // Shadows come from another part of the ring than the picture, and a far band has none to give to what is close.
      mesh.onBeforeShadow = (_r, _o, _c, cam) => { const q = B.shade, none = b > 1 && (cam as THREE.OrthographicCamera).right < this.edges[b - 1] * 0.7; ring.z = q[0]; g.instanceCount = none ? 0 : q[1]; g.setDrawRange(q[2], q[3]); };
      mesh.onAfterShadow = () => { ring.z = B.draw[0]; g.instanceCount = B.draw[1]; g.setDrawRange(...B.range); };
      this.root.add(mesh); this.bands.push(B);
    });
  }
  private numbers() { return new THREE.InstancedBufferAttribute(Float32Array.from({ length: this.cap }, (_, i) => i), 1); }

  edges = [48, 170, 360, 1e6];

  sort(lots: Iterable<Lot>, eye: THREE.Vector3) {
    let all = 0;
    const L = [...lots]; for (const l of L) all += l.n;
    const rows = Math.ceil((all * 2) / W + 0.01);
    if (this.data.length < rows * W * 4) { this.trees.value.dispose(); this.data = new Float32Array(Math.ceil(rows * 1.3) * W * 4); this.trees.value = table(this.data, THREE.FloatType); }
    const E = this.edges.map((e) => e * e), where = new Int32Array(all), N = this.bands.length, count = new Uint32Array(N * BINS);
    let i = 0;
    for (const l of L) for (let k = 0; k < l.n; k++, i++) {
      const o = k * 16, m = l.m, big = l.kind[k] >= BROAD === this.first >= BROAD && m[o + 5] > 0 && (m[o] || m[o + 2]);
      if (!big) { where[i] = -1; continue; }
      const x = m[o + 12] + l.x - eye.x, y = m[o + 13] + m[o + 5] * 0.5 - eye.y, z = m[o + 14] + l.z - eye.z, d = x * x + y * y + z * z;
      let b = 0; while (b < N - 1 && d >= E[b]) b++;
      const s = b * BINS + (Math.floor(((Math.atan2(z, x) / 6.283186) + 0.5) * BINS) & (BINS - 1));
      where[i] = s; count[s]++;
    }
    let at = 0, most = 0;
    const next = new Uint32Array(N * BINS);
    this.bands.forEach((B, b) => { B.ring.x = at; for (let q = 0, n = 0; q < BINS; q++) { B.start[q] = n; next[b * BINS + q] = at + n; n += count[b * BINS + q]; B.start[q + 1] = n; } B.n = B.start[BINS]; at += B.n; B.ring.y = Math.max(1, B.n); most = Math.max(most, B.n); });
    i = 0;
    const D = this.data;
    for (const l of L) for (let k = 0; k < l.n; k++, i++) {
      if (where[i] < 0) continue;
      const o = k * 16, m = l.m, q = next[where[i]]++ * 8, x = m[o + 12] + l.x, z = m[o + 14] + l.z, tone = tint(x, z);
      D[q] = x; D[q + 1] = m[o + 13]; D[q + 2] = z; D[q + 3] = Math.atan2(-m[o + 2], m[o]);
      D[q + 4] = Math.hypot(m[o], m[o + 2]); D[q + 5] = m[o + 5]; D[q + 6] = (l.kind[k] - this.first) * VARIANTS + (Math.floor(tone * 977) % VARIANTS); D[q + 7] = tone;
    }
    this.trees.value.needsUpdate = true;
    if (most > this.cap) { this.cap = Math.ceil(most * 1.3); const a = this.numbers(); for (const B of this.bands) B.mesh.geometry.setAttribute('ii', a); }
  }

  /** Which part of each band is drawn: `az` is where the camera looks, `half` how far to each side it sees. */
  aim(az: number, half: number, mode: 'leaf' | 'half' | 'bare', cast: number) {
    this.seen = 0;
    this.bands.forEach((B, b) => {
      const inner = b ? this.edges[b - 1] : 0, wide = b ? half + Math.asin(Math.min(1, 17 / inner)) : 9, part = (h: number): [number, number] => {
        if (h >= Math.PI * 0.98 || !B.n) return [0, B.n];
        const lo = Math.floor(((az - h) / 6.283186 + 0.5) * BINS), hi = Math.floor(((az + h) / 6.283186 + 0.5) * BINS) + 1, s = (q: number) => B.start[((q % BINS) + BINS) % BINS] + Math.floor(q / BINS) * B.n;
        return [((s(lo) % B.n) + B.n) % B.n, Math.min(B.n, s(hi) - s(lo))];
      };
      B.draw = part(wide);
      const { wood, thin, twigs, all } = B.cut, two = this.first >= BROAD, end = B.level ? thin : twigs;
      B.range = two || mode === 'half' ? [0, all] : mode === 'leaf' ? [0, end] : [wood, all - wood];
      const s = part(b < 2 ? 9 : wide + 0.5);
      B.shade = [s[0], s[1], B.range[0], B.range[1]];
      B.ring.z = B.draw[0];
      const g = B.mesh.geometry; g.instanceCount = B.draw[1]; g.setDrawRange(...B.range);
      B.mesh.visible = B.n > 0; B.mesh.castShadow = b < cast;
      // The last few metres belong to the next shape already: the trees are sorted again only after some steps.
      const e = this.edges[b]; if (b < 2) B.near.set(e * 0.62, e - 8.5);
      const side = two || mode === 'leaf' ? THREE.FrontSide : THREE.DoubleSide, a2c = !two && mode !== 'leaf', hole = !two && mode === 'half';
      if (B.mat.side !== side || B.mat.alphaToCoverage !== a2c || hole !== !!B.mat.defines?.HALF) {
        B.mat.side = side; B.mat.alphaToCoverage = a2c;
        for (const m of [B.mat, B.dep] as THREE.Material[]) { const { HALF: _, ...d } = m.defines ?? {}; m.defines = hole ? { ...d, HALF: 1 } : d; m.needsUpdate = true; }
      }
      this.seen += B.draw[1];
    });
  }
}

/** From 0 to 1, a tree's own shade and how early it is in the year. */
export const tint = (x: number, z: number) => { const v = Math.abs(Math.round(x * 2) * 0.3713 + Math.round(z * 2) * 0.7177); return v - Math.floor(v); };

/** All trees of the detailed chunks. */
export class Grove {
  readonly root = new THREE.Group();
  readonly broad = new Stand(0, BROAD, broadleaf, broadIndex);
  readonly firs = new Stand(BROAD, KINDS - BROAD, conifer, coniferIndex);
  private lots = new Map<number, Lot>();
  private at = new THREE.Vector3(1e9, 0, 0);
  private dirty = false;
  private day = -1;
  private mode: 'leaf' | 'half' | 'bare' = 'leaf';
  private dir = new THREE.Vector3();
  constructor() { this.root.add(this.broad.root, this.firs.root); this.root.matrixAutoUpdate = false; }

  /** `m` has one matrix per tree, column-major, and may still change until the next frame. `kind` is the species of each. */
  add(key: number, m: Float32Array, kind: Uint8Array, x: number, z: number) { if (kind.length) { this.lots.set(key, { m, kind, n: kind.length, x, z }); this.dirty = true; } }
  remove(key: number) { if (this.lots.delete(key)) this.dirty = true; }
  /** The species of the trees of a chunk, in the order of its matrices. */
  kinds(key: number) { return this.lots.get(key)?.kind; }

  /** Once a frame, with the camera as it will be used. `reach`: how far shadows are drawn. */
  update(cam: THREE.PerspectiveCamera, day: number, lite: boolean, reach: number, height: number) {
    const eye = G.uEye.value.copy(cam.position), E = lite ? [30, 110, 240, 1e6] : [48, 170, 360, 1e6], sets = [this.broad, this.firs];
    if (E[0] !== this.broad.edges[0]) { for (const s of sets) s.edges = E; this.dirty = true; }
    if (this.dirty || eye.distanceTo(this.at) > 7) { this.dirty = false; this.at.copy(eye); for (const s of sets) s.sort(this.lots.values(), eye); }
    G.uPx.value = (2 * Math.tan((cam.fov * Math.PI) / 360)) / Math.max(1, height);
    if (Math.abs(day - this.day) > 0.2) {
      this.day = G.uDay.value = day;
      let lo = 255, hi = 0;
      for (let k = 0; k < BROAD; k++) for (const d of [-SPREAD / 2 - 2, 0, SPREAD / 2 + 2]) { const f = wears(k, (day + d + 366) % 366)[3]; lo = Math.min(lo, f); hi = Math.max(hi, f); }
      this.mode = hi < 4 ? 'bare' : lo > 251 ? 'leaf' : 'half';
    }
    // How far to each side the picture reaches, measured on the ground: more when the camera looks up or down.
    const d = this.dir; cam.getWorldDirection(d);
    const az = Math.atan2(d.z, d.x), up = (cam.fov * Math.PI) / 360, pitch = Math.asin(Math.min(1, Math.abs(d.y)));
    let half = 0;
    if (pitch + up > 1.2 || Math.abs(d.y) > 0.95) half = 9;
    else for (const [i, j] of [[1, 1], [1, 0], [1, -1], [-1, 1], [-1, 0], [-1, -1]]) { d.set(i, j, 0.5).unproject(cam).sub(cam.position); let a = Math.atan2(d.z, d.x) - az; a -= Math.round(a / 6.283186) * 6.283186; half = Math.max(half, Math.abs(a)); }
    const cast = lite ? 2 : reach > 370 ? 4 : 3;
    for (const s of sets) s.aim(az, half, this.mode, cast);
  }
}
