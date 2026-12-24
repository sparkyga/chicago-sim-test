import earcut from 'earcut';
import * as THREE from 'three';
import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { drift } from '../exteriors/meadow';
import { blend, dice, face3, TAU } from '../halls/form';
import { Plant } from './flora';
import { FRONT, G as CODE } from './glass';
import { L, LEAF_OUT } from './leaf';
import { RIM, SEATS } from './fountain';
import { FOUNTAIN, PARTERRE } from './parterre';
import { bake, grid, plant, type Mixed, type Spot } from './planting';
import { bloomOf, type Bloom } from './season';
import { sit } from '../halls/sit';

/** The formal garden after photos: no hedges, but beds planted in layers. Silver leaves or low flowers along the edge, a band of marigolds or lantana, then salvia,
 *  fountain grass and cannas, with an agave here and there. Tulips in spring, chrysanthemums and cabbages in the fall, bare earth in winter. */
const { hypot, max, min, round } = Math;
type P2 = [number, number];
const O = { x: 1226, z: -307 };
/** How each of the twelve beds is planted: the big ones on the axis have cannas in the middle, the curved ones round the fountain are full of grass, the corner ones
 *  are a mixture under a haze of violet. */
const THEME = 'aaccggggaacc';
const YELLOW = 0xecc437, LIME = 0xc6cf45, ORANGE = 0xe8812e, RED = 0xcf382c, PINK = 0xdb7399, WINE = 0x7a2c3c, WHITE = 0xf2f0e6, BRONZE = 0xc4702c, GOLD = 0xe0a832, RUST = 0x9c3f28;

/** Outline with extra corners, so that long sides follow the ground. */
const fine = (R: P2[], step = 3.5) => R.flatMap((a, i) => { const b = R[(i + 1) % R.length], n = max(1, round(hypot(b[0] - a[0], b[1] - a[1]) / step)); return Array.from({ length: n }, (_, k): P2 => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); });

/** What grows at a point of bed `i`: `d` metres from its edge. Colours follow drifts of a few metres. */
function choose(i: number, b: Bloom, x: number, z: number, d: number, k: number): [Mixed[number][0], number, number?] | null {
  const t = THEME[i], n = drift(x, z, 3.2, i + 1), m = drift(x, z, 5.5, i + 20);
  if (b === 'mum') {
    if (d < 0.5) return ['kale', 1.15 + k * 0.3];
    if (d < 1.35) return ['bush', 0.74 + k * 0.14, n < 0.4 ? GOLD : n < 0.62 ? BRONZE : RUST];
    if (t === 'g' && k < 0.6) return ['straw', 1.0 + k * 0.3];
    return d > 2 && k < 0.24 ? ['straw', 1.15] : ['bush', 0.82 + k * 0.2, m < 0.45 ? WINE : m < 0.7 ? GOLD : BRONZE];
  }
  if (t === 'a') {
    if (d < 0.55) return ['silver', 0.92 + k * 0.2];
    if (d < 1.2) return ['bush', 0.78 + k * 0.16, n < 0.55 ? YELLOW : LIME];
    if (d < 1.85) return ['bush', 0.95 + k * 0.2, m < 0.42 ? RED : m < 0.62 ? WINE : ORANGE];
    return m < 0.42 ? ['canna', 1.0 + k * 0.35] : m < 0.62 ? ['plume', 1.05 + k * 0.3] : k < 0.5 ? ['salvia', 1.5 + k * 0.5] : ['bush', 1.05, n < 0.5 ? LIME : RED];
  }
  if (t === 'g') {
    if (d < 0.55) return ['bush', 0.70 + k * 0.12, n < 0.5 ? ORANGE : m < 0.5 ? YELLOW : WINE];
    if (d < 1.2) return m < 0.5 ? ['salvia', 1.3 + k * 0.4] : ['bush', 0.92 + k * 0.16, ORANGE];
    return k < 0.72 ? ['plume', 0.95 + k * 0.45] : ['salvia', 1.3];
  }
  if (d < 0.55) return n < 0.36 ? ['silver', 0.92 + k * 0.2] : ['bush', 0.68 + k * 0.12, n < 0.52 ? YELLOW : n < 0.68 ? WINE : WHITE];
  if (d < 1.2) return ['bush', 0.88 + k * 0.16, m < 0.5 ? ORANGE : PINK];
  if (k < 0.035) return ['agave', 1.35];
  return k < 0.12 ? ['canna', 1.05 + k] : m < 0.66 ? ['salvia', 1.7 + k * 0.5] : ['bush', 1.05, PINK];
}
/** Colours of the ground cover under all that, from the edge inwards: mostly leaves, with some of the flowers above them. */
const leafy = (h: number, k = 0.62) => blend(h, 0x4a6434, k);
const UNDER: Record<Bloom, (i: number) => number[]> = {
  cushion: (i) => ({ a: [blend(0xb4c0b8, 0x4a6434, 0.35), leafy(YELLOW), leafy(0x8a4038)], g: [leafy(ORANGE), leafy(0x8f6a55), leafy(0x8a6a4a, 0.4)], c: [leafy(0xb9b59a), leafy(0xd97a55), leafy(0x8466a8)] })[THEME[i]]!,
  mum: () => [leafy(0x9a7f98), leafy(BRONZE), leafy(0xa87a3c)], tulips: (i) => [[0x7a55b5, YELLOW, RED], [0xf0c53a, 0xe58ab0, WHITE], [0x7a55b5, ORANGE, YELLOW]][i % 3],
};

/** `within` says whether a point lies in the part of the conservatory that has no view of the garden. */
export function garden(g: Game, now: () => Date, within: (x: number, z: number) => boolean): Built {
  const root = new THREE.Group(), y = (x: number, z: number) => g.world.surface(x, z).y, D = new Shape();
  /** One bed: its box, and what is drawn of it from near and from far. */
  type Bed = { box: number[]; near: THREE.Object3D[]; far: THREE.Object3D[] };
  let beds: Bed[] = [], sheet: THREE.Mesh | null = null, shown: Bloom | null | undefined, work: Generator<void> | null = null, t = 0;
  root.position.set(O.x, 0, O.z);
  // Dark earth, dug over, a hand above the lawn; the edge is cut with a spade.
  for (const [out] of PARTERRE) {
    const R = fine(out), P = R.map(([x, z]) => [x - O.x, y(x, z) + 0.07, z - O.z]), ix = earcut(R.flat());
    for (let i = 0; i < ix.length; i += 3) { const a = P[ix[i]], b = P[ix[i + 1]], c = P[ix[i + 2]]; if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0) face3(D, a, b, c, 0x57412f, CODE.BARK); else face3(D, a, c, b, 0x57412f, CODE.BARK); }
  }
  const earth = new THREE.Mesh(geometry(D.done()), FRONT); earth.receiveShadow = true;
  root.add(earth);

  /** Plants of the season, bed by bed: a sheet of colour under everything, a full set of plants for whoever stands close, and a third of them, larger, from afar. */
  function* set(b: Bloom): Generator<void> {
    const p = new Plant(), tulip = b === 'tulips', H = tulip ? [0.11, 0.15] : [0.10, 0.12];
    for (let i = 0; i < PARTERRE.length; i++) {
      const [o, a, c] = PARTERRE[i], hue = UNDER[b](i);
      const lay = (rings: P2[][], h: number[], col: number) => { const R = rings.flat(), n0 = rings[0].length, ix = earcut(R.flat(), rings.length > 1 ? [n0] : []), id = R.map(([x, z], j) => p.v([x - O.x, y(x, z) + (j < n0 ? h[0] : h[1]), z - O.z], [0, 1, 0], col, L.CARPET, x, z)); for (let k = 0; k < ix.length; k += 3) { const [i0, i1, i2] = [ix[k], ix[k + 1], ix[k + 2]], [e, f, q] = [R[i0], R[i1], R[i2]], up = (f[1] - e[1]) * (q[0] - e[0]) - (f[0] - e[0]) * (q[1] - e[1]) > 0; p.tri(id[i0], id[up ? i1 : i2], id[up ? i2 : i1]); } };
      const A = fine(o), B = fine(a), I = fine(c); lay([A, B], [0.075, H[0]], tulip ? leafy(hue[0], 0.4) : hue[0]); lay([B, I], [H[0], H[1]], tulip ? leafy(hue[1], 0.3) : hue[1]); lay([I], [H[1], H[1]], tulip ? leafy(hue[2], 0.3) : hue[2]);
      yield;
      const X = o.map((q) => q[0] - O.x), Z = o.map((q) => q[1] - O.z), bed: Bed = { box: [min(...X), max(...X), min(...Z), max(...Z)], near: [], far: [] }, r = dice(401 + i * 17), shape = { ring: o, edge: '1'.repeat(o.length) };
      if (tulip) {
        // Rows of tulips in the colours of the sheet, pansies along the edge.
        const rows: Spot[] = [], low: Spot[] = [];
        for (const [x, z, d] of grid(shape, 0.52, 0.16, r)) { if (d < 0.14) continue; const s: Spot = [x - O.x, y(x, z) + 0.06, z - O.z, r() * TAU, 1.15 + r() * 0.3, d < 0.5 ? hue[0] : d < 1.25 ? hue[1] : hue[2]]; if (d < 0.5) low.push([s[0], s[1], s[2], s[3], 0.52, s[5]]); else rows.push(s); }
        yield; bed.near = [plant('row', rows, LEAF_OUT), plant('mound', low, LEAF_OUT)]; bed.far = [plant('row', rows.filter((_, j) => j % 4 === 0).map((q): Spot => [q[0], q[1], q[2], q[3], q[4] * 1.35, q[5]]), LEAF_OUT)];
      } else {
        const near: Mixed = [], far: Mixed = [];
        let j = 0;
        for (const [x, z, d] of grid(shape, THEME[i] === 'a' ? 0.76 : 0.72, 0.28, r)) {
          if (d < 0.2) continue;
          const k = r(), q = choose(i, b, x, z, d, k); if (!q) continue;
          const [kind, size, col] = q, low = kind === 'bush' || kind === 'silver' || kind === 'kale';
          // Tall plants need more room than low ones.
          if (!low && j++ % (kind === 'salvia' ? 2 : 3)) { near.push(['bush', [x - O.x, y(x, z) + 0.09, z - O.z, k * 6, 0.8, kind === 'canna' ? 0x8a3f38 : kind === 'plume' || kind === 'straw' ? 0xa8764a : 0x8f7fc0]]); continue; }
          const s: Spot = [x - O.x, y(x, z) + (low ? 0.07 : 0.12), z - O.z, r() * TAU, size, col];
          near.push([kind, s]);
          if (low ? r() < 0.30 : kind === 'salvia' ? r() < 0.4 : r() < 0.45) far.push([kind === 'silver' ? 'pad' : kind, [s[0], s[1], s[2], s[3], size * (low ? 1.5 : 1.2), kind === 'silver' ? 0xc9d2cb : col]]);
        }
        // A big tuft of grass at both ends of the beds on the axis.
        if (THEME[i] === 'a') for (const e of [0, 1]) { const zz = e ? max(...o.map((q) => q[1])) - 2.2 : min(...o.map((q) => q[1])) + 2.2, xx = o.reduce((q, v) => q + v[0], 0) / o.length; for (let q = 0; q < 3; q++) { const s: Spot = [xx - O.x + (q - 1) * 0.5, y(xx, zz) + 0.12, zz - O.z + (q % 2) * 0.4, q * 2, 1.75 - (q % 2) * 0.2]; near.push([b === 'mum' ? 'straw' : 'strap', s]); far.push([b === 'mum' ? 'straw' : 'strap', s]); } }
        yield; const m = (l: Mixed) => { const o2 = new THREE.Mesh(bake(l), LEAF_OUT); o2.geometry.userData.shared = false; o2.receiveShadow = true; return o2; };
        bed.near = [m(near)]; yield; bed.far = [m(far)];
      }
      for (const o2 of bed.near) o2.visible = false;
      beds.push(bed); root.add(...bed.near, ...bed.far);
      yield;
    }
    sheet = new THREE.Mesh(p.done(), LEAF_OUT); sheet.geometry.userData.shared = false; sheet.receiveShadow = true;
    root.add(sheet);
  }
  /** A new season starts with bare beds; they fill within a few frames. */
  const change = () => {
    const b = bloomOf(now());
    if (b !== shown) {
      shown = b;
      for (const q of beds) for (const o of [...q.near, ...q.far]) { root.remove(o); if (o instanceof THREE.InstancedMesh) o.dispose(); else (o as THREE.Mesh).geometry.dispose(); }
      if (sheet) { root.remove(sheet); sheet.geometry.dispose(); sheet = null; }
      beds = [];
      work = b && set(b);
    }
    for (const t0 = performance.now(); work && performance.now() - t0 < 3;) if (work.next().done) work = null;
  };
  return {
    root,
    update: (dt, dist) => {
      change();
      // Deep inside the conservatory nobody sees the park to the south of it.
      const eye = g.stage.camera.position, ex = eye.x - O.x, ez = eye.z - O.z;
      root.visible = !within(eye.x, eye.z) || eye.y > 20;
      for (const { box: [x0, x1, z0, z1], near, far } of beds) { const on = hypot(max(x0 - ex, 0, ex - x1), max(z0 - ez, 0, ez - z1), max(0, eye.y - 12)) < 13; for (const o of near) o.visible = on; for (const o of far) o.visible = !on; }
      rest(g, dist);
      // The fountain in the middle belongs to the statues of the park (exteriors); its water is heard from here.
      if (dist > 40 || !(dt > 0) || !g.input.active || U.uLeaf.value < 0.35 || (t -= dt) > 0) return;
      t = 0.09;
      audio.hiss(1400 + Math.random() * 1800, 0.6, 0.032 * audio.near(FOUNTAIN.x, FOUNTAIN.z, 34), 0.24, 0, 0.06);
    },
  };
}

/** Places to sit around the fountain: anywhere on its low step, looking out, and four benches that look at it. */
function rest(g: Game, dist: number) {
  const P = g.player, dx = P.x - FOUNTAIN.x, dz = P.z - FOUNTAIN.z, r = hypot(dx, dz), y = (x: number, z: number) => g.world.surface(x, z).y;
  if (dist > 24 || g.act || !g.garage.walking || Math.abs(P.y - y(P.x, P.z)) > 0.8) return;
  if (r > RIM.wall && r < RIM.step + 1) { const x = FOUNTAIN.x + (dx / r) * RIM.seat, z = FOUNTAIN.z + (dz / r) * RIM.seat; g.prompts.offer({ label: 'Sit on the edge', dist: Math.abs(r - RIM.seat) + 0.4, act: () => sit(g, { x, y: y(x, z) - 0.02, z, yaw: Math.atan2(-dx, -dz) }, 'Fountain') }); }
  for (const a of SEATS) { const x = FOUNTAIN.x + Math.cos(a) * RIM.bench, z = FOUNTAIN.z + Math.sin(a) * RIM.bench, d = hypot(P.x - x, P.z - z); if (d < 1.4) g.prompts.offer({ label: 'Sit down', dist: d + 0.2, act: () => sit(g, { x, y: y(x, z) + 0.05, z, yaw: Math.atan2(Math.cos(a), Math.sin(a)) }) }); }
}
