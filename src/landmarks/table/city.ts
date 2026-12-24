import * as THREE from 'three';
import type { Game } from '../../game/game';
import { DISPLAY } from '../../game/art';
import { C } from '../../world/classes';
import type { ModelGeo } from '../../world/build/model';
import type { Fleet } from '../trains/fleet';
import { HEADWAY, type Line } from '../trains/line';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { cosy, furnish, K } from './light';
import { BX, BZ, CX, CZ, onTable, RIM, SCALE, TABLE, TALL } from './plan';

const { min, max, round, hypot } = Math;

/** Woods and felt of the board by ground class. */
const WOOD = (() => {
  const c = new Uint32Array(256).fill(0xd8bd92), set = (h: number, ...k: number[]) => { for (const i of k) c[i] = h; };
  set(0xf1e2c4, C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN); set(0xf6e3b0, C.HIGHWAY); set(0xe6d3ae, C.ALLEY, C.SERVICE, C.PARKING);
  set(0x97a873, C.LAWN, C.GRASS, C.PITCH, C.FLOWERS); set(0xa6a670, C.MEADOW); set(0x7d9464, C.WOODS); set(0xecd9a6, C.SAND, C.INFIELD); set(0xe0c795, C.PATH, C.TRAIL, C.BOARDWALK); set(0xb58d6c, C.COURT, C.TRACK, C.PLAYGROUND);
  set(0x2f7188, C.LAKE); set(0x3d7a80, C.RIVER, C.POND, C.POOL); set(0x9c7a55, C.BALLAST, C.TIES, C.PLATFORM); set(0xb89868, C.BUILDING); set(0xc4ab84, C.PIER, C.ROCK, C.DECK);
  return c;
})();

/** Names along the rim: where the street is, by Western Avenue or by Fullerton, and what it is called. The grid is turned by a degree and a half against north. */
const NORTH: [number, string][] = [[1070, 'NORTH AV'], [263, 'ARMITAGE'], [-545, 'FULLERTON'], [-1353, 'DIVERSEY'], [-2158, 'BELMONT'], [-2972, 'ADDISON'], [-3780, 'IRVING PARK']], EAST: [number, string][] = [[-3123, 'WESTERN'], [-2314, 'DAMEN'], [-1506, 'ASHLAND'], [-702, 'RACINE'], [102, 'HALSTED']];

/** The board: streets inlaid in light wood, parks in felt, the lake in resin, and a soft shadow around every block. Works a little at a time. */
export function* ground(g: Game, lite: boolean): Generator<void, THREE.Texture> {
  const W = g.world, { w, h, res } = W.man.overview, o = W.overview, { x0, z0 } = W.man, mm = lite ? 2 : 1.15, HX = BX + RIM, HZ = BZ + RIM, nx = round((HX * 2000) / mm), nz = round((HZ * 2000) / mm), e = document.createElement('canvas');
  e.width = nx; e.height = nz;
  const c = e.getContext('2d')!, im = c.createImageData(nx, nz), d = new Uint32Array(im.data.buffer), at = (i: number, j: number) => { const x = ((i + 0.5) * mm) / 1000 - HX, z = ((j + 0.5) * mm) / 1000 - HZ; return [x * SCALE + CX, z * SCALE + CZ]; };
  const X = Int32Array.from({ length: nx }, (_, i) => { const p = Math.floor((at(i, 0)[0] - x0) / res); return p >= 0 && p < w ? p : -1; }), E = W.outer, k3 = lite ? 1 : 2; // how far to the north-west the shadow looks
  for (let j = 0; j < nz; j++) {
    if (j % 40 === 39) yield;
    const z = at(0, j)[1], q = Math.floor((z - z0) / res), row = q >= 0 && q < h ? q * w : -1;
    for (let i = 0; i < nx; i++) {
      const p = X[i]; let k: number = row >= 0 && p >= 0 ? o[row + p] : 0;
      if (!k) { const x = at(i, 0)[0], u = Math.floor((x + E.half) / E.res), v = Math.floor((z + E.half) / E.res); k = E.cls[v * E.n + u] === C.LAKE ? C.LAKE : C.CITY; }
      let q2 = WOOD[k], s = 1;
      if (k === C.LAKE) { const a = W.shore(at(i, 0)[0], z); s = 1.28 - 0.28 * min(1, a / 60); if (a < 60) q2 = 0x3a7f90; } else if (k !== C.BUILDING && row > 0 && p > k3) { // in the lee of a wall it is darker
        let n = 0; for (let y = 1; y <= k3 + 1; y++) if (row >= y * w && o[row - y * w + p - y] === C.BUILDING) n++; for (const y of [-1, 1]) if (o[row + p + y] === C.BUILDING) n++; s = 1 - min(0.34, n * 0.11);
      }
      d[j * nx + i] = 0xff000000 | (min(255, (q2 & 255) * s) << 16) | (min(255, ((q2 >> 8) & 255) * s) << 8) | min(255, (q2 >> 16) * s);
    }
  }
  yield;
  c.putImageData(im, 0, 0);
  // The rim, with names cut into it, and a plate out on the lake.
  const M = 1000 / mm, r = RIM * M, wood = '#7b5232', line = '#e9cf9d'; c.fillStyle = wood; c.fillRect(0, 0, nx, r); c.fillRect(0, nz - r, nx, r); c.fillRect(0, 0, r, nz); c.fillRect(nx - r, 0, r, nz);
  c.fillStyle = line; for (const v of [r - 2.4 / mm, r - 1 / mm]) { const t = 1.1 / mm; c.fillRect(v, v, nx - 2 * v, t); c.fillRect(v, nz - v - t, nx - 2 * v, t); c.fillRect(v, v, t, nz - 2 * v); c.fillRect(nx - v - t, v, t, nz - 2 * v); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${r * 0.42}px ${DISPLAY}`;
  const name = (t: string, x: number, y: number, a: number) => { c.save(); c.translate(x, y); c.rotate(a); c.fillText(t, 0, r * 0.03); c.restore(); }, T = (x: number, z: number) => { const [u, v] = onTable(x, z); return [(u + HX) * M, (v + HZ) * M]; };
  for (const [z, t] of NORTH) { const y = T(0, z)[1]; name(t, r * 0.45, y, -Math.PI / 2); c.fillRect(r * 0.78, y - 1, r * 0.22, 2); }
  for (const [x, t] of EAST) for (const [y, z] of [[r * 0.45, CZ - BZ * SCALE], [nz - r * 0.45, CZ + BZ * SCALE]]) name(t, T(x + (z + 600) * 0.0248, 0)[0], y, 0);
  { const [x, y] = T(2330, -3150), s = M * 0.001; c.save(); c.translate(x, y); c.scale(s, s); const pl = c.createLinearGradient(-150, -60, 150, 60); pl.addColorStop(0, '#d9b96a'); pl.addColorStop(0.5, '#f0d995'); pl.addColorStop(1, '#b8924a'); c.fillStyle = pl; c.fillRect(-150, -62, 300, 124); c.strokeStyle = '#6a4d20'; c.lineWidth = 3; c.strokeRect(-141, -53, 282, 106);
    c.fillStyle = '#3d2b12'; c.font = `800 46px ${DISPLAY}`; c.fillText('CHICAGO', 0, -22); c.font = `600 21px ${DISPLAY}`; c.fillText('1 : 2,500    ONE OF ONE', 0, 14); c.font = `600 17px ${DISPLAY}`; c.fillText('DEPARTMENT OF SMALL THINGS', 0, 37); c.restore(); }
  yield;
  const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

const CW = Math.ceil((BX * 2 * SCALE) / 10), CH = Math.ceil((BZ * 2 * SCALE) / 10);
/** The blocks, tile by tile, from the workers. */
export class Blocks {
  readonly mesh: THREE.Mesh; private parts: { m: Record<string, number>; g: ModelGeo }[] = []; private todo: [number, number][]; private asked = 0; done = false;
  constructor(private g: Game, private lite: boolean) {
    this.todo = g.world.man.fars.map((f) => [f[0], f[1]]);
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), blockMaterial()); this.mesh.visible = false; this.mesh.frustumCulled = false;
  }
  /** Ask for one more while a worker is free: the streets around the player come first. */
  update() {
    const { world: W } = this.g;
    if (this.done) return;
    while (this.todo.length && W.pool.free > (W.pool.size > 1 ? 1 : 0) && this.asked < 2) {
      const [i, j] = this.todo.pop()!; this.asked++;
      W.pool.run<ModelGeo & { m: Record<string, number> }>({ type: 'model', url: new URL(`${W.base}/far/${i}_${j}.bin`, location.href).href, looks: new URL(`${W.base}/houses.bin`, location.href).href, coarse: this.lite }).then((r) => { this.parts.push({ m: r.m, g: r }); }, (e) => console.warn('a tile of the model is missing:', e)).finally(() => { this.asked--; });
    }
    if (!this.todo.length && !this.asked) { this.done = true; this.join(); }
  }
  /** Highest roof in every cell of ten metres, over the ground: for what is put down on them, and for a hand that goes round the towers. */
  private tops = new Uint8Array(CW * CH);
  /** Highest roof within `r` metres of a point of the city, in metres over the ground there. */
  roof(x: number, z: number, r: number) {
    const u = (x - CX) / 10 + CW / 2, v = (z - CZ) / 10 + CH / 2, q = r / 10; let h = 0;
    for (let j = max(0, Math.floor(v - q)); j <= min(CH - 1, v + q); j++) for (let i = max(0, Math.floor(u - q)); i <= min(CW - 1, u + q); i++) if ((i + 0.5 - u) ** 2 + (j + 0.5 - v) ** 2 <= (q + 0.7) ** 2) h = max(h, this.tops[j * CW + i]);
    return h;
  }
  private raise(a: number, b: number, c: number, pos: Int16Array) {
    const S = (1.5 * SCALE) / 32767 / 10, U = [a, b, c].map((o) => pos[o] * S + CW / 2), V = [a, b, c].map((o) => pos[o + 2] * S + CH / 2), h = min(255, Math.ceil((pos[a + 1] / 32767) * 1.5 / TALL)), put = (i: number, j: number) => { const o = j * CW + i; if (i >= 0 && j >= 0 && i < CW && j < CH && this.tops[o] < h) this.tops[o] = h; };
    // Along its edges and through its middle: cells are small enough for that.
    for (let e = 0; e < 3; e++) { const f = (e + 1) % 3, g = (e + 2) % 3, n = Math.ceil(hypot(U[f] - U[e], V[f] - V[e]) * 1.5) + 1; for (let t = 0; t <= n; t++) { const x = U[e] + ((U[f] - U[e]) * t) / n, y = V[e] + ((V[f] - V[e]) * t) / n, m = Math.ceil(hypot(U[g] - x, V[g] - y) * (e ? 0 : 1.5)); for (let k = 0; k <= m; k++) put(Math.floor(x + ((U[g] - x) * k) / (m || 1)), Math.floor(y + ((V[g] - y) * k) / (m || 1))); } }
  }
  get triangles() { return (this.mesh.geometry.index?.count ?? 0) / 3; }
  private join() {
    let n = 0, t = 0; for (const { g } of this.parts) { n += g.h.length; t += g.idx.length; }
    const pos = new Int16Array(n * 4), k = new Uint8Array(n * 4), idx = new Uint32Array(t), S = 32767 / 1.5; let v = 0, q = 0;
    for (const { m, g } of this.parts) {
      const [ox, oz] = onTable(m.cx, m.cz);
      for (let i = 0; i < g.h.length; i++) { const o = (v + i) * 4; pos[o] = (ox + g.xz[i * 2] / 20 / SCALE) * S; pos[o + 1] = g.h[i] * 0.01 * TALL * S; pos[o + 2] = (oz + g.xz[i * 2 + 1] / 20 / SCALE) * S; }
      k.set(g.k, v * 4);
      // What lies beyond the board is sawn off.
      for (let i = 0; i < g.idx.length; i += 3) { const a = (v + g.idx[i]) * 4, b = (v + g.idx[i + 1]) * 4, c = (v + g.idx[i + 2]) * 4, out = (o: number) => Math.abs(pos[o]) > BX * S || Math.abs(pos[o + 2]) > BZ * S; if (out(a) || out(b) || out(c)) continue; idx[q++] = a / 4; idx[q++] = b / 4; idx[q++] = c / 4; if (g.k[g.idx[i] * 4] && g.k[g.idx[i + 1] * 4] && g.k[g.idx[i + 2] * 4]) this.raise(a, b, c, pos); }
      v += g.h.length;
    }
    this.parts = [];
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 4, true)); geo.setAttribute('k', new THREE.BufferAttribute(k, 4, true)); geo.setIndex(new THREE.BufferAttribute(idx.slice(0, q), 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2);
    this.mesh.geometry.dispose(); this.mesh.geometry = geo; this.mesh.visible = true;
  }
}

/** Two shaders share this: what falls on the city falls on the table. */
const SNOWY = /* glsl */ `if (uSnow > 0.0 && n.y > 0.4) c = mix(c, vec3(0.93, 0.95, 0.99), uSnow * smoothstep(0.75 - uSnow, 1.15 - uSnow, vnoise(p.xz * 70.0) * 0.5 + vnoise(p.xz * 330.0) * 0.5 + 0.2)); c *= 1.0 - 0.28 * uWet * step(0.4, n.y);`;

const blockMaterial = () => cosy('blocks', {
  flat: true, vHead: 'attribute vec4 k;\nvarying vec4 vK;', vertex: `P = position * 1.5; P.y += ${TABLE.toFixed(3)}; N = vec3(0.0, 1.0, 0.0); vK = k;`, fHead: 'varying vec4 vK;',
  color: /* glsl */ `float seed = floor(vK.y * 255.0 + 0.5), s = h21(vec2(seed, 3.0)), up = step(0.5, n.y), y = p.y - ${TABLE.toFixed(3)};
    c = s < 0.45 ? vec3(0.72, 0.52, 0.31) : s < 0.75 ? vec3(0.62, 0.41, 0.23) : s < 0.93 ? vec3(0.80, 0.64, 0.42) : vec3(0.43, 0.25, 0.15);
    c *= 0.86 + 0.28 * h21(vec2(seed, 9.0));
    float g = vnoise(vec2(p.x * 90.0 + seed, p.z * 900.0 + p.y * 700.0)); c *= 0.9 + 0.2 * g;
    if (up > 0.5) c *= 0.93; else {
      // The foot of a wall lies in the shade of its neighbours, and at night there is light behind the panes.
      c *= mix(0.50, 1.0, smoothstep(0.0, 0.0085, y));
      vec2 t = normalize(vec2(-n.z, n.x) + 1e-5), q = vec2(dot(p.xz, t) / 0.0021, y / 0.0021); float w = max(fwidth(q.x), fwidth(q.y));
      vec2 f = fract(q); float hole = band(f.x, 0.28, 0.72, w) * band(f.y, 0.3, 0.8, w), on = step(1.0 - uLitP * 0.75, h21(floor(q) + seed)), far = smoothstep(0.5, 1.3, w);
      c *= 1.0 - 0.35 * mix(hole, 0.22, far); // Too far away for single windows, some patches of wall are lit and others are not.
      float sc = exp2(ceil(log2(max(w, 0.02) * 1.3))), some = step(1.0 - uLitP * 0.34, h21(floor(q / max(sc, 1.0)) + seed * 1.7));
      glow = vec3(1.0, 0.68, 0.34) * uNight * mix(hole * on, some * 0.62 + 0.03, far) * 2.2 * smoothstep(0.0, 0.0012, y);
    }
    ${SNOWY}`,
});

/** The board itself, with its rim. Water is resin: dark, deep and wet. */
export function board(map: { value: THREE.Texture | null }) {
  const w = (BX + RIM) * 2, h = (BZ + RIM) * 2, geo = new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), m = new THREE.Mesh(geo, cosy('board', {
    uniforms: { uMap: map }, vHead: 'varying vec2 vUv;', vertex: `vUv = uv; P.y += ${TABLE.toFixed(3)};`, fHead: 'varying vec2 vUv;\nuniform sampler2D uMap;',
    color: /* glsl */ `c = texture(uMap, vUv).rgb; bool rim = abs(p.x) > ${BX.toFixed(3)} || abs(p.z) > ${BZ.toFixed(3)};
      float wet = rim ? 0.0 : smoothstep(0.0, 0.05, c.b - c.r); vec3 raw = c;
      if (wet < 0.5) { c *= 0.88 + 0.24 * vnoise(vec2(p.x * 22.0, p.z * 420.0)); gloss = rim ? 0.5 : 0.05; } else {
        float s = vnoise(p.xz * 26.0 + uTime * 0.05) * 0.6 + vnoise(p.xz * 61.0 - uTime * 0.07) * 0.4; c *= 0.82 + 0.4 * s; gloss = 0.9; n = normalize(n + 0.05 * vec3(s - 0.5, 0.0, vnoise(p.xz * 47.0) - 0.5)); if (uIce > 0.3) c = mix(c, vec3(0.62, 0.74, 0.80), 0.55 * uIce * smoothstep(0.45, 0.6, s)); }
      // By night the streets are lines of lamplight.
      if (!rim && wet < 0.5) { ${SNOWY} glow = vec3(1.0, 0.56, 0.22) * uNight * 0.24 * smoothstep(0.66, 0.84, raw.r) * smoothstep(0.40, 0.62, raw.b) * (0.75 + 0.5 * vnoise(p.xz * 160.0)); }`,
  }));
  m.frustumCulled = false; return m;
}

/** Trees of the parks, small green cones. */
export function* trees(g: Game, lite: boolean): Generator<void, THREE.Mesh> {
  const W = g.world, { w, h, res } = W.man.overview, o = W.overview, { x0, z0 } = W.man, pos: number[] = [], idx: number[] = [], step = lite ? 9 : 6, r = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let seed = 77;
  for (let j = 0; j < h; j += step) { if (j % 120 === 0) yield; for (let i = 0; i < w; i += step) {
    const p = min(w - 1, i + Math.floor(r() * step)), q = min(h - 1, j + Math.floor(r() * step)), k = o[q * w + p]; if (!(k === C.WOODS || ((k === C.LAWN || k === C.GRASS || k === C.MEADOW) && r() < 0.3))) continue;
    // Only where the green is wide: not in every front yard.
    let n = 0; for (const [a, b] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) { const v = o[(q + b) * w + p + a]; if (v === C.WOODS || v === C.LAWN || v === C.GRASS || v === C.MEADOW || v === C.PITCH || v === C.PATH || v === C.POND) n++; } if (n < 3) continue;
    const [x, z] = onTable(x0 + p * res, z0 + q * res), y = (9 + r() * 8) * TALL, s = (3.6 + r() * 2.6) / SCALE * 1.5, a = r() * 7, v = pos.length / 3; if (Math.abs(x) > BX || Math.abs(z) > BZ) continue;
    for (let e = 0; e < 4; e++) pos.push(x + Math.cos(a + e * 1.571) * s, TABLE, z + Math.sin(a + e * 1.571) * s); pos.push(x, TABLE + y, z); for (let e = 0; e < 4; e++) idx.push(v + ((e + 1) % 4), v + e, v + 4);
  } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
  return new THREE.Mesh(geo, cosy('trees', { flat: true, fHead: 'uniform float uLeaf; uniform vec3 uLeafTint;', vertex: 'N = vec3(0.0, 1.0, 0.0);', color: `float y = (p.y - ${TABLE.toFixed(3)}) / 0.009, s = h21(floor(p.xz * 180.0)); c = mix(mix(vec3(0.30, 0.17, 0.09), vec3(0.34, 0.24, 0.15), s), mix(vec3(0.13, 0.24, 0.10), vec3(0.22, 0.31, 0.11), s) * uLeafTint, uLeaf) * (0.55 + 0.6 * y); n = normalize(n + vec3(0.0, 0.7, 0.0)); ${SNOWY.replace('n.y > 0.4', 'n.y > 0.4 && y > 0.25')}` }));
}

const P = { x: 0, y: 0, z: 0 }, PARTS = 6, CAR = 15;
/** Threads of light where the trains of the L are at this second, all over the map. */
export class Threads {
  readonly mesh: THREE.Mesh; private at = new Float32Array(400 * 8); private hue = new Uint8Array(400 * 4); private n = 0; private wait = 0; trains = 0;
  private geo = new THREE.InstancedBufferGeometry();
  constructor(private fleet: () => { fleet: Fleet; lines: Line[] } | undefined) {
    const b = new THREE.BoxGeometry(1, 1, 1); this.geo.index = b.index; this.geo.setAttribute('position', b.getAttribute('position')); this.geo.setAttribute('normal', b.getAttribute('normal'));
    this.geo.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(400 * 3), 3).setUsage(THREE.DynamicDrawUsage)); this.geo.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(400 * 3), 3).setUsage(THREE.DynamicDrawUsage)); this.geo.setAttribute('tint', new THREE.InstancedBufferAttribute(this.hue, 4, true).setUsage(THREE.DynamicDrawUsage));
    this.mesh = new THREE.Mesh(this.geo, cosy('threads', { vHead: 'attribute vec3 a, b;\nattribute vec4 tint;\nvarying vec3 vT;', vertex: 'vec3 d = b - a, u = normalize(d + vec3(1e-6)), s = normalize(vec3(-u.z, 0.0, u.x)); P = mix(a, b, position.x + 0.5) + u * position.x * 0.0008 + s * position.z * 0.0034 + vec3(0.0, position.y * 0.0030, 0.0); N = u * normal.x + s * normal.z + vec3(0.0, normal.y, 0.0); vT = pow(tint.rgb, vec3(2.2));', fHead: 'varying vec3 vT;', color: 'c = vT * 0.4; glow = (vT * 1.5 + 0.10 * vec3(1.0, 0.8, 0.5)) * (1.0 + 1.3 * uNight);' }));
    this.mesh.frustumCulled = false; void this.at;
  }
  update(dt: number) {
    if ((this.wait -= dt) > 0) return; this.wait = 0.08;
    const F = this.fleet(); if (!F) return;
    const A = this.geo.getAttribute('a') as THREE.InstancedBufferAttribute, B = this.geo.getAttribute('b') as THREE.InstancedBufferAttribute, T = F.fleet.clock; this.n = this.trains = 0;
    for (const l of F.lines) {
      const T0 = T - l.phase, col = new THREE.Color(l.route.color).getHex(), cars = 7;
      for (let run = Math.ceil((T0 - l.total) / HEADWAY); run <= Math.floor(T0 / HEADWAY); run++) {
        const s = l.pos(T0 - run * HEADWAY); let was: [number, number, number] | null = null, some = false;
        for (let i = 0; i <= PARTS; i++) {
          const q = s + ((i / PARTS) * 2 - 1) * (cars / 2) * CAR; if (q < l.from || q > l.till) { was = null; continue; }
          l.at(q, P); const [x, z] = onTable(P.x, P.z), y = TABLE + 0.0035 + max(0, P.y - 5) * TALL * 0.75; if (Math.abs(x) > BX || Math.abs(z) > BZ) { was = null; continue; }
          if (was && this.n < 400 && hypot(was[0] - x, was[2] - z) < 0.03) { A.setXYZ(this.n, ...was); B.setXYZ(this.n, x, y, z); this.hue[this.n * 4] = col >> 16; this.hue[this.n * 4 + 1] = (col >> 8) & 255; this.hue[this.n * 4 + 2] = col & 255; this.n++; some = true; }
          was = [x, y, z];
        }
        if (some) this.trains++;
      }
    }
    this.geo.instanceCount = this.n; A.needsUpdate = B.needsUpdate = true; (this.geo.getAttribute('tint') as THREE.InstancedBufferAttribute).needsUpdate = true;
  }
}

/** Rails on their way through the city: a thin dark band under the threads. */
export function rails(lines: Line[]) {
  const pos: number[] = [], idx: number[] = [], Q = { x: 0, y: 0, z: 0 };
  for (const l of lines) { let was = -1; for (let s = l.from; s <= l.till; s += 48) {
    l.at(s, P); l.at(min(l.till, s + 6), Q); const [x, z] = onTable(P.x, P.z); if (Math.abs(x) > BX || Math.abs(z) > BZ) { was = -1; continue; }
    const d = hypot(Q.x - P.x, Q.z - P.z) || 1, u = ((Q.z - P.z) / d) * 0.0021, w = (-(Q.x - P.x) / d) * 0.0021, y = TABLE + 0.0012 + max(0, P.y - 5) * TALL * 0.75, v = pos.length / 3; pos.push(x + u, y, z + w, x - u, y, z - w); if (was >= 0) idx.push(was, v, v + 1, was, v + 1, was + 1); was = v;
  } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
  return new THREE.Mesh(geo, cosy('rails', { both: true, vertex: 'N = vec3(0.0, 1.0, 0.0);', color: 'n = vec3(0.0, 1.0, 0.0); c = vec3(0.16, 0.13, 0.11); gloss = 0.3;' }));
}

/** A red pin where the car is parked. */
export function pin() {
  const S = new Shape(); S.cyl(0, 0, 0, 0.026, 0.0004, 0.0008, 6, 0xc9ced2, K.BRASS); S.ball(0, 0.029, 0, 0.0052, 0.0052, 0.0052, 12, 0xd8262c, K.GLOSS); return new THREE.Mesh(geometry(S.done()), furnish());
}
/** What falls outside falls on the table, too: `kind` 0 snow, 1 rain. */
export class Falling {
  readonly mesh: THREE.Points; private uHow = { value: new THREE.Vector2(0, 0) };
  constructor(n: number) {
    const p = new Float32Array(n * 3); for (let i = 0; i < p.length; i++) p[i] = Math.random(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);
    const m = cosy('falling', { clear: true, uniforms: { uHow: this.uHow }, vHead: 'uniform vec2 uHow; varying float vA;', vertex: `float r = uHow.y, y = fract(position.y - uTime * mix(0.055 + 0.03 * position.x, 0.9, r)); P = vec3((position.x - 0.5) * ${(BX * 2).toFixed(2)} + (1.0 - r) * 0.012 * sin(uTime * 0.9 + position.z * 40.0), ${TABLE.toFixed(3)} + 0.004 + y * 0.34, (position.z - 0.5) * ${(BZ * 2).toFixed(2)}); N = vec3(0.0, 1.0, 0.0); vA = uHow.x * smoothstep(1.0, 0.7, y); gl_PointSize = mix(4.4, 1.8, r) * clamp(1.4 / length((modelViewMatrix * vec4(P, 1.0)).xyz), 0.5, 2.6);`, fHead: 'uniform vec2 uHow; varying float vA;', color: 'alpha = vA * mix(0.95, 0.35, uHow.y) * smoothstep(0.5, 0.2, length(gl_PointCoord - 0.5)); c = mix(vec3(0.95), vec3(0.6, 0.72, 0.8), uHow.y); glow = c * 0.12;' });
    m.depthWrite = false; this.mesh = new THREE.Points(g, m); this.mesh.visible = false; this.mesh.renderOrder = 3;
  }
  update(snow: number, rain: number) { const k = max(snow, rain); this.mesh.visible = k > 0.03; this.uHow.value.set(min(1, k * 1.6), rain > snow ? 1 : 0); }
}
