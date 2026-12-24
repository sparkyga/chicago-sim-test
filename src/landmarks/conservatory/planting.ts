import * as THREE from 'three';
import { inRing } from '../../world/collision';
import { Ahead, kept, put } from '../halls/ahead';
import { dice } from '../halls/form';
import { BEDS } from './beds';
import { aechmea, agave, air, aroid, banana, basket, boulder, bromeliad, bush, cane, citrus, croton, cushion, cycad, fanPalm, fernClump, fig, kale, mound, mum, nest, oldCycad, orchid, palm, Plant, plume, poinsettia, purple, redCanna, row, salvia, silver, strap, treeFern, tulips, vine } from './flora';
import { LEAF, LEAF_SHADE, L } from './leaf';
import { F, FERN, FIG, POOL, STUMPS, TRUNKS, VINE, X } from './plan';
import { glass, press, together } from './envelope';
import { fernEdges, fernGround, fernPath, orchidPath } from './rooms';
import { ARCH, hill, POTS, wet } from './scenery';
import { G, GROTTO } from './glass';
import type { Season } from './season';
import { Shape } from '../../world/build/shape';

const { hypot, floor, min, max, sin } = Math;
/** x, y, z, turn, size and colour. */
export type Spot = [number, number, number, number, number, number?];

const one = (f: (p: Plant) => void) => new Ahead(function* () { const p = new Plant(); f(p); yield; return p.done(); });
/** Plants that are set out many times. */
export const KINDS = {
  fern: one((p) => fernClump(p)), aroid: one(aroid), cane: one(cane), bromeliad: one(bromeliad), cycad: one((p) => cycad(p)), orchid: one(orchid), basket: one(basket),
  tulips: one(tulips), mum: one(mum), poinsettia: one(poinsettia), cushion: one((p) => cushion(p)), row: one(row), mound: one(mound),
  purple: one(purple), aechmea: one(aechmea), air: one(air), vine: one(vine), nest: one(nest), croton: one(croton), strap: one(strap),
  bush: one((p) => bush(p)), pad: one((p) => bush(p, L.LACE, 0.24, 0xb5c2b9)), silver: one(silver), salvia: one(salvia), plume: one((p) => plume(p)), straw: one((p) => plume(p, true)), agave: one(agave), canna: one(redCanna), kale: one(kale),
  boulder: new Ahead(function* () { const S = new Shape(); boulder(S, 4, G.BANK); yield; return kept(S); }),
};
/** Trees that stand only once: the palms and the old fig, and the tree ferns of the shaded room. */
export const TREES = new Ahead(function* () {
  const p = new Plant(), shade = new Plant(), y = F + 0.1;
  /** Whatever a tree would push through the glass lies against it. */
  const under = (q: Plant, x: number, z: number, make: () => void) => { const from = q.S.v; make(); q.bend(from, (e) => press(e, x, z)); };
  under(p, FIG.x, FIG.z, () => fig(p, FIG.x, y, FIG.z, 9.4)); yield;
  for (const [x, z, H, s, len] of TRUNKS.palms) { under(p, x, z, () => palm(p, x, y, z, H, s, { len })); palm(shade, x, y, z, H, s, { len, rough: true }); yield; }
  { const [x, z, H, s, len] = TRUNKS.coconut; under(p, x, z, () => palm(p, x, y, z, H, s, { len, r: 0.19 })); }
  p.solid((S) => { for (let i = 0; i < 9; i++) { const a = i * 0.7; S.ball(-8.1 + Math.cos(a) * 0.3 + 0.2, y + 6.28 - (i % 2) * 0.2, -3.9 + sin(a) * 0.3 + 0.1, 0.13, 0.16, 0.13, 7, i % 3 ? 0x7f8f3f : 0x9a7a3c, L.PLAIN); } }); yield;
  for (const [x, z, H, s, k] of TRUNKS.fans) under(p, x, z, () => fanPalm(p, x, y, z, H, s, k));
  yield;
  for (const [x, z, H, s] of TRUNKS.bananas) under(p, x, z, () => banana(p, x, y, z, H, s));
  yield;
  for (const [x, z, H, s] of TRUNKS.citrus) { under(p, x, z, () => citrus(p, x, y, z, H, s)); yield; }
  // Vanilla: a vine on its post in the orchid house.
  const vx = VINE.x, vz = VINE.z;
  p.trunk([[vx, y, vz], [vx, y + 2.1, vz]], [0.07, 0.06], 6, 0x6a5138, 3);
  for (let i = 0; i < 26; i++) { const a = i * 1.1, h = 0.15 + i * 0.075; p.card([vx + Math.cos(a) * 0.17, y + h, vz + sin(a) * 0.17], [Math.cos(a), 0.35, sin(a)], [-sin(a), 0.7, Math.cos(a)], 0.075, [0x5b9440, 0x6fa24c][i % 2], L.HEART, 1.5); if (i % 6 === 3) for (let k = 0; k < 3; k++) p.card([vx + Math.cos(a + k * 0.5) * 0.24, y + h + 0.05, vz + sin(a + k * 0.5) * 0.24], [Math.cos(a + k * 0.5), 0.2, sin(a + k * 0.5)], [0, 1, 0], 0.05, 0xdfe6a0, L.HEAD); }
  yield;
  const q = new Plant();
  for (const [x, z, H, s] of TRUNKS.ferns) under(q, x, z, () => treeFern(q, x, fernGround(x, z), z, H, s));
  for (const [x, z, H, s] of TRUNKS.cycads) under(q, x, z, () => oldCycad(q, x, fernGround(x, z), z, H, s));
  yield;
  for (let i = 0; i < 26; i++) shade.card([-1.2 + Math.cos(i * 2.4) * (0.6 + i * 0.09), y + 4.6 + (i % 7) * 0.8, 6.3 + sin(i * 2.4) * (0.5 + i * 0.08)], [0, 1, 0], [1, 0, 0], 0.55, 0, L.PLAIN);
  return { palms: p.done(), ferns: q.done(), shade: shade.done() };
});

const flat = (r: [number, number][]) => new Float32Array(r.flat());
/** Distance to the nearest edge of a bed, and to the nearest one with a path along it. */
function edges(b: { ring: [number, number][]; edge: string }, x: number, z: number): [number, number] {
  let d = 1e9, p = 1e9;
  b.ring.forEach((a, i) => { const c = b.ring[(i + 1) % b.ring.length], ex = c[0] - a[0], ez = c[1] - a[1], t = max(0, min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))), q = hypot(x - a[0] - ex * t, z - a[1] - ez * t); d = min(d, q); if (b.edge[i] === '1') p = min(p, q); });
  return [d, p];
}
/** Points in a loose honeycomb inside a bed. */
export function* grid(b: { ring: [number, number][]; edge: string }, step: number, loose: number, r: () => number): Generator<[number, number, number, number]> {
  const R = flat(b.ring), xs = b.ring.map((p) => p[0]), zs = b.ring.map((p) => p[1]), z1 = max(...zs);
  for (let j = 0, z = min(...zs); z < z1; j++, z += step * 0.866) for (let x = min(...xs) + (j % 2) * step * 0.5; x < max(...xs); x += step) { const a = x + (r() - 0.5) * loose, c = z + (r() - 0.5) * loose; if (inRing(R, a, c)) { const [d, p] = edges(b, a, c); yield [a, c, d, p]; } }
}

/** A few points on each kind of plant, the widest and the highest among them. */
const PROBES = new Map<keyof typeof KINDS, [number, number, number][]>();
function probe(kind: keyof typeof KINDS) {
  let l = PROBES.get(kind);
  if (l) return l;
  const P = KINDS[kind].get().getAttribute('position').array, all: [number, number, number][] = [];
  for (let i = 0; i < P.length; i += 3) all.push([P[i], P[i + 1], P[i + 2]]);
  all.sort((a, b) => hypot(b[0], b[1] * 0.8, b[2]) - hypot(a[0], a[1] * 0.8, a[2]));
  l = all.filter((_, i) => i < 24 || i % 5 === 0);
  PROBES.set(kind, l);
  return l;
}
/** The plant as it fits under the glass: a little further in, then smaller, or not at all. */
function fit(kind: keyof typeof KINDS, spot: Spot): Spot | null {
  let [x, y, z, t, s, hue] = spot;
  const c = Math.cos(t), q = sin(t), P = probe(kind);
  for (let k = 0; k < 9; k++) {
    let ox = 0, oz = 0, bad = 0;
    for (const [a, b, d] of P) { const u = (a * c + d * q) * s, v = (d * c - a * q) * s; if (y + b * s > glass(x + u, z + v) - 0.04 || !together(z, z + v)) { ox += u; oz += v; bad++; } }
    if (!bad) return hue === undefined ? [x, y, z, t, s] : [x, y, z, t, s, hue];
    const l = hypot(ox, oz);
    if (k < 3 && l > 0.01) { x -= (ox / l) * 0.13; z -= (oz / l) * 0.13; } else s *= 0.88;
  }
  return null;
}
const fitted = (kind: keyof typeof KINDS, l: Spot[]) => l.flatMap((q) => { const r = fit(kind, q); return r ? [r] : []; });
/** Plants of several kinds melted into one shape, for those that stand only here and there. */
export type Mixed = [keyof typeof KINDS, Spot][];
export function bake(list: Mixed): THREE.BufferGeometry {
  const G = list.map(([k]) => KINDS[k].get()), n = G.reduce((s, g) => s + g.getAttribute('position').count, 0), m = G.reduce((s, g) => s + g.index!.count, 0), pos = new Float32Array(n * 3), nrm = new Int8Array(n * 4), col = new Uint8Array(n * 4), uv = new Float32Array(n * 2), idx = new Uint32Array(m);
  let v = 0, e = 0;
  list.forEach(([, [x, y, z, t, s, hue]], i) => {
    const g = G[i], P = g.getAttribute('position').array, N = g.getAttribute('normal').array, I = g.index!.array, c = Math.cos(t), q = sin(t), k = g.getAttribute('position').count;
    for (let j = 0; j < k; j++) { const a = P[j * 3], d = P[j * 3 + 2], o = v + j; pos[o * 3] = x + (a * c + d * q) * s; pos[o * 3 + 1] = y + P[j * 3 + 1] * s; pos[o * 3 + 2] = z + (d * c - a * q) * s; const u = N[j * 4], w = N[j * 4 + 2]; nrm[o * 4] = u * c + w * q; nrm[o * 4 + 1] = N[j * 4 + 1]; nrm[o * 4 + 2] = w * c - u * q; }
    col.set(g.getAttribute('pcol').array as Uint8Array, v * 4); uv.set(g.getAttribute('leaf').array as Float32Array, v * 2);
    if (hue !== undefined) for (let j = v * 4; j < (v + k) * 4; j += 4) if (col[j + 3] === L.BUSH) { col[j] = hue >> 16; col[j + 1] = (hue >> 8) & 255; col[j + 2] = hue & 255; }
    for (let j = 0; j < I.length; j++) idx[e + j] = I[j] + v;
    v += k; e += I.length;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true)); g.setAttribute('pcol', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('leaf', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.userData.shared = true; g.computeBoundingSphere();
  return g;
}

/** What grows in the first three rooms: spots for each kind, and the rarer ones already melted together, a north and a south half for every room. */
export const UNDERGROWTH = new Ahead(function* () {
  const r = dice(1893), S: Record<string, Spot[]> = { fern: [], aroid: [], cane: [], bromeliad: [], fern2: [], aroid2: [], cycad: [], boulder: [], orchid: [], basket: [], fern3: [], aroid3: [] }, turn = () => r() * 6.283, mix: Record<'palm' | 'fern' | 'orchid', Mixed> = { palm: [], fern: [], orchid: [] };
  const free = (x: number, z: number, l: [number, number][], d: number) => l.every((q) => hypot(q[0] - x, q[1] - z) > d);
  for (const b of BEDS.palm) { for (const [x, z, d, p] of grid(b, 1.16, 0.7, r)) {
    if (d < 0.36 || hypot((x - POOL.x) / (POOL.a + 0.55), (z - POOL.z) / (POOL.b + 0.55)) < 1 || hypot(x - FIG.x, z - FIG.z) < 0.9 || (Math.abs(x) < 1.6 && z > 11.6)) continue;
    const k = r(), s = 0.75 + r() * 0.45, y = F + 0.1;
    // Low and colourful along the path, broad leaves behind, tall canes at the back.
    if (p < 0.95) { if (k < 0.24) S.bromeliad.push([x, y, z, turn(), 0.9 + r() * 0.5]); else if (k < 0.40) S.fern.push([x, y, z, turn(), s * 0.72]); else if (k < 0.52) mix.palm.push(['purple', [x, y, z, turn(), 0.9 + r() * 0.4]]); else if (k < 0.72) mix.palm.push(['croton', [x, y, z, turn(), 0.8 + r() * 0.35]]); else if (k < 0.92) mix.palm.push(['strap', [x, y, z, turn(), 0.6 + r() * 0.25]]); }
    else if (k < 0.32) S.fern.push([x, y, z, turn(), s * 1.35]); else if (k < 0.74) S.aroid.push([x, y, z, turn(), s * (1.0 + min(0.55, p * 0.2))]); else if (k < 0.86) S.cane.push([x, y, z, turn(), 1.0 + r() * 1.1]); else mix.palm.push([k < 0.93 ? 'nest' : 'croton', [x, y, z, turn(), 1.1 + r() * 0.5]]);
  } yield; }
  // Fern room. Boulders first, in a broken line along the path and a second row behind.
  const E = 0.05, set: [number, number][] = [];
  for (const [a, b, y] of fernEdges()) {
    const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, gx = fernPath(x + E, z)[0] - fernPath(x - E, z)[0], gz = fernPath(x, z + E)[0] - fernPath(x, z - E)[0], l = hypot(gx, gz) || 1;
    for (const [o, h, s] of [[0.2, 0.05, 0.78], [0.72, 0.42, 0.7]]) { const px = x + (gx / l) * (o + r() * 0.12), pz = z + (gz / l) * (o + r() * 0.12); if ((o > 0.5 && r() < 0.35) || set.some((q) => hypot(q[0] - px, q[1] - pz) < 0.42) || fernPath(px, pz)[0] < o * 0.8) continue; set.push([px, pz]); S.boulder.push([px, y + h + r() * 0.08, pz, turn(), s * (0.85 + r() * 0.5)]); }
  }
  yield;
  // Then ferns, thick on the banks, with bird's nest ferns between them.
  for (let z = X.north + 0.7; z < X.back - 0.5; z += 0.76) { for (let x = -1.5; x < X.fernE - 0.4; x += 0.82) {
    const a = x + (r() - 0.5) * 0.6, c = z + (r() - 0.5) * 0.6, [d] = fernPath(a, c), y = fernGround(a, c), k = r();
    if (d < 0.42 || y < 5.9 || hypot(a - FERN.pool.x, c - FERN.pool.z) < FERN.pool.r + 0.5 || hypot(a - 5.95, c + 14.75) < 0.5) continue;
    if (k < 0.72) S.fern2.push([a, y - 0.04, c, turn(), (d < 1.2 ? 0.8 : 1.15) + r() * 0.55]); else if (k < 0.80 && d > 1.3) S.aroid2.push([a, y - 0.05, c, turn(), 0.9 + r() * 0.6]); else if (k < 0.93) mix.fern.push(['nest', [a, y - 0.03, c, turn(), (d < 1.1 ? 0.6 : 0.95) + r() * 0.45]]); else if (d > 0.8) mix.fern.push(['strap', [a, y - 0.03, c, turn(), 0.7 + r() * 0.3]]);
  } if (floor(z) % 4 === 0) yield; }
  for (const [x, z, s] of [[6.7, -15.9, 1.0], [4.2, -15.9, 0.85], [1.0, -22.6, 1.1], [0.6, -30.2, 1], [12.4, -17.2, 1.15], [8.0, -34.9, 0.8], [3.7, -34.9, 0.75], [10.9, -31.2, 0.9], [7.6, -26.0, 0.8]]) S.cycad.push([x, fernGround(x, z) - 0.05, z, turn(), s]);
  yield;
  // Orchids: one or two on every stump, pots on the ledge under the rock wall, and baskets on rods over the beds.
  const HUE = [0xf4f1ec, 0xc23a86, 0xe58ab0, 0xf0c53a, 0xe8853a, 0xa07ad0, 0xb7cf5a, 0x8e2646, 0xf6d9e4, 0xd2506a], at: [number, number][] = STUMPS.map(([x, z]) => [x, z]);
  STUMPS.forEach(([x, z, h], i) => { const y = F + 0.055 + h, c = HUE[(i * 7 + 2) % 10]; if (i % 3) S.orchid.push([x, y, z, turn(), 1.7 + r() * 0.4, c]); else S.orchid.push([x - 0.09, y, z - 0.06, turn(), 1.45, c], [x + 0.1, y, z + 0.08, turn(), 1.3, HUE[(i * 3 + 5) % 10]]); });
  for (let i = 0; i < 25; i++) { const z = -11.0 - i * 1.08, x = -6.42 - r() * 0.12, y = F + 0.60; if (i % 3 === 0) S.orchid.push([x, y, z, turn(), 1.5 + r() * 0.3, HUE[(i * 3 + 1) % 10]]); else mix.orchid.push([(['strap', 'aechmea', 'nest', 'purple'] as const)[floor(r() * 4)], [x, y, z, turn(), 0.62 + r() * 0.25]]); }
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const z = -11.8 - i * 2.45 - (s > 0 ? 1.1 : 0), k = 1.2 + r() * 0.55; if (z > -37.4) S.basket.push([orchidPath(z) + s * 1.6, 10.1 - k, z, turn(), k, HUE[(i * 5 + (s > 0 ? 3 : 0)) % 10]]); }
  // On the wall itself: grey air plants, ferns and strap leaves in the cracks.
  for (let i = 0; i < 30; i++) { const z = -10.9 - i * 0.92, y = F + 1.15 + r() * 1.55; mix.orchid.push([(['air', 'air', 'strap', 'nest'] as const)[floor(r() * 4)], [-5.98, y, z, turn(), 0.65 + r() * 0.5]]); }
  // Climbers down the plaster at the end.
  for (const [x, s] of [[-15.1, 0.95], [-14.3, 1.15], [-13.5, 0.8], [-9.9, 1.1], [-8.9, 0.75], [-7.9, 1.2], [-6.8, 0.9]]) mix.orchid.push(['vine', [x, 9.62, X.north + 0.13, 0, s]]);
  for (const b of BEDS.orchid) for (const [x, z, d, p] of grid(b, 0.68, 0.42, r)) {
    if (d < 0.40 || wet(x, z) || x > -7.35 || !free(x, z, at, 0.42) || hypot(x - VINE.x, z - VINE.z) < 0.5) continue;
    const k = r(), y = F + 0.1; if (k < 0.16) mix.orchid.push(['aechmea', [x, y, z, turn(), 0.85 + r() * 0.35]]); else if (k < 0.34) mix.orchid.push(['purple', [x, y, z, turn(), 0.9 + r() * 0.4]]); else if (k < 0.48) mix.orchid.push(['bromeliad', [x, y, z, turn(), 1.0 + r() * 0.4]]); else if (k < 0.58) mix.orchid.push(['strap', [x, y, z, turn(), 0.55 + r() * 0.25]]); else if (k < 0.80 && p > 0.8) (r() < 0.45 ? S.aroid3 : S.fern3).push([x, y, z, turn(), 0.75 + r() * 0.5]); else if (k < 0.88) S.fern3.push([x, y, z, turn(), 0.45]);
  }
  for (const [k, kind] of [['fern', 'fern'], ['aroid', 'aroid'], ['cane', 'cane'], ['bromeliad', 'bromeliad'], ['fern2', 'fern'], ['aroid2', 'aroid'], ['cycad', 'cycad'], ['orchid', 'orchid'], ['basket', 'basket'], ['fern3', 'fern'], ['aroid3', 'aroid']] as const) { yield; S[k] = fitted(kind, S[k]); }
  // The kinds that come in small numbers go into the melted shapes.
  for (const [k, kind, room] of [['cane', 'cane', 'palm'], ['bromeliad', 'bromeliad', 'palm'], ['aroid2', 'aroid', 'fern'], ['cycad', 'cycad', 'fern'], ['fern3', 'fern', 'orchid'], ['aroid3', 'aroid', 'orchid']] as const) mix[room].push(...S[k].map((q): Mixed[number] => [kind, q]));
  const M: Record<string, THREE.BufferGeometry> = {}, done = new Set<Spot>([...S.cane, ...S.bromeliad, ...S.aroid2, ...S.cycad, ...S.fern3, ...S.aroid3]);
  for (const [room, mid] of [['palm', 0.6], ['fern', -24], ['orchid', -24]] as const) for (const n of [true, false]) {
    const l: Mixed = []; let c = 0;
    for (const [k, q] of mix[room]) { if (q[2] < mid !== n) continue; const w = done.has(q) || k === 'vine' || (room === 'orchid' && q[0] > -6.1) ? q : fit(k, q); if (w) l.push([k, w]); if (++c % 40 === 0) yield; }
    yield; M[room + (n ? 'N' : 'S')] = bake(l); yield;
  }
  return { S, M };
});

const FLOWERS: Record<Season, { kind: keyof typeof KINDS; step: number; size: number; /** Kept clear along the kerb. */ rim: number; hues: number[] }> = {
  spring: { kind: 'tulips', step: 0.54, size: 1.2, rim: 0.2, hues: [0xd63a3a, 0xf3c43c, 0xf1eee6, 0xe07aa6, 0x7d4a9a, 0xf0853c] },
  summer: { kind: 'cushion', step: 0.46, size: 0.76, rim: 0.36, hues: [0xe0457a, 0xf2f0ea, 0x7a4fb8, 0xf0b63a, 0xe2553a, 0xf09ac0] },
  autumn: { kind: 'mum', step: 0.56, size: 0.72, rim: 0.36, hues: [0xd98a2e, 0xb8452f, 0xe9c24a, 0x8f2f45, 0xf1ead8, 0xc96a8f] },
  winter: { kind: 'poinsettia', step: 0.54, size: 1.32, rim: 0.30, hues: [0xc9202c, 0xc9202c, 0xf2e8d6, 0xd63a3a, 0xe88a94, 0xc9202c] },
};
/** The show house changes four times a year: bands of colour that follow the path. */
/** Behind the flowers, where the beds are deep: red-leaved canes and broad leaves, all year. */
export const BACKDROP = new Ahead(function* () {
  const r = dice(29), tall: Spot[] = [], low: Spot[] = [];
  for (const b of BEDS.show) { for (const [x, z, d, p] of grid(b, 1.2, 0.55, r)) if (p > 2.55 && d > 0.3 && !wet(x, z)) (r() < 0.3 ? tall : low).push([x, F + 0.1 + hill(x, z), z, r() * 6.283, 0.95 + r() * 0.5]); yield; }
  // Crotons in the blue pots, ivy down the wall and up over the arch.
  const more: Mixed = POTS.flatMap(([x, z, s]) => [0, 1, 2].map((i): Mixed[number] => ['croton', [x + Math.cos(i * 2.1) * 0.12, F + 0.5 * s, z + sin(i * 2.1) * 0.12, x + i * 2, (1.5 - i * 0.15) * s]]));
  for (const x of [-15.5, -15.0, -14.5, -14.0, -13.5, -13.1, -10.4, -9.9, -9.4, -8.9, -8.4, -7.9, -7.4, -6.9, -6.4, -5.9]) more.push(['vine', [x, 9.75 - r() * 0.25, X.north - 0.13, Math.PI, 1.15 + r() * 0.12]]);
  { const [x, z0, z1, h] = ARCH, m = (z0 + z1) / 2, hw = (z1 - z0) / 2; for (let i = 0; i < 7; i++) { const t = Math.PI * (0.08 + (i / 6) * 0.84), y = F + h - 0.8 + sin(t) * 0.8 + 0.06, z = m - Math.cos(t) * hw; for (const e of [1, -1]) more.push(['vine', [x + e * 0.06, y, z, (e * Math.PI) / 2, i === 0 || i === 6 ? 0.9 : 0.16 + r() * 0.2]]); } for (let i = 0; i < 16; i++) { const t = Math.PI * (i / 15); more.push(['bush', [x, F + h - 0.85 + sin(t) * 0.8, m - Math.cos(t) * hw, i, 0.34, 0x4f8a3a]]); } }
  yield;
  return bake([...fitted('cane', tall).map((q): Mixed[number] => ['cane', q]), ...fitted('aroid', low).map((q): Mixed[number] => ['aroid', q]), ...more]);
});
const show = (season: Season) => new Ahead(function* () {
  const o = FLOWERS[season], r = dice(7), spots: Spot[] = [];
  for (let i = 0; i < BEDS.show.length; i++) {
    const l: Spot[] = [];
    for (const [x, z, d, p] of grid(BEDS.show[i], o.step, o.step * 0.22, r)) { if (d < o.rim || p > 2.5 || wet(x, z) || hypot(x + 11.7, z + 41.35) < 0.42 || (p > 1.4 && r() < 0.28)) continue; l.push([x, F + 0.11 + max(hill(x, z), max(0, p - 0.9) * 0.10), z, r() * 6.283, o.size * (0.9 + 0.2 * r()), o.hues[(floor(p / 0.75) + i * 2) % o.hues.length]]); }
    yield;
    spots.push(...fitted(o.kind, l));
    yield;
  }
  return { kind: o.kind, spots };
});
/** The show house changes four times a year: bands of colour that follow the path. */
export const SHOWS: Record<Season, Ahead<{ kind: keyof typeof KINDS; spots: Spot[] }>> = { spring: show('spring'), summer: show('summer'), autumn: show('autumn'), winter: show('winter') };

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), Z = new THREE.Vector3(), K = new THREE.Color();
export function plant(kind: keyof typeof KINDS, spots: Spot[], mat: THREE.Material, cast = false) {
  const m = new THREE.InstancedMesh(KINDS[kind].get(), mat, spots.length);
  spots.forEach(([x, y, z, t, s, c], i) => { m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(UP, t), Z.setScalar(s))); m.setColorAt(i, K.setHex(c ?? 0xffffff, THREE.SRGBColorSpace)); });
  m.castShadow = cast; m.receiveShadow = true;
  return m;
}
/** The three rooms that stay the same. Each comes in a north and a south half, so that a look into the next house does not cost all of it. */
export function greenery(): Record<'palmN' | 'palmS' | 'fernN' | 'fernS' | 'orchidN' | 'orchidS', THREE.Object3D[]> {
  const { S, M } = UNDERGROWTH.get(), half = (kind: keyof typeof KINDS, l: Spot[], mat: THREE.Material, z: number, north: boolean) => plant(kind, l.filter((q) => q[2] < z === north), mat), rest = (k: string, n: boolean, mat: THREE.Material) => put(M[k + (n ? 'N' : 'S')], mat);
  const palm = (n: boolean) => [half('fern', S.fern, LEAF, 0.6, n), half('aroid', S.aroid, LEAF, 0.6, n), rest('palm', n, LEAF)];
  const fern = (n: boolean) => [half('boulder', S.boulder, GROTTO, -24, n), half('fern', S.fern2, LEAF_SHADE, -24, n), rest('fern', n, LEAF_SHADE)];
  const orchid = (n: boolean) => [half('orchid', S.orchid, LEAF, -24, n), half('basket', S.basket, LEAF, -24, n), rest('orchid', n, LEAF)];
  return { palmN: palm(true), palmS: palm(false), fernN: fern(true), fernS: fern(false), orchidN: orchid(true), orchidS: orchid(false) };
}
