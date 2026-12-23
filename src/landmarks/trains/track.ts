import * as THREE from 'three';
import type { Game } from '../../game/game';
import { groundMaterial } from '../../render/materials';
import { C } from '../../world/classes';
import { inRing } from '../../world/collision';
import type { Chunk } from '../../world/world';
import type { Line } from './line';
import type { Station } from './station';

/** Street lamps and signals that would stick up through the track. */
const LAMPS: [number, number][] = [[-1785.4, -2627.2], [-261.2, -1397.3], [-2463.6, 978.9], [-2127.5, 1269.5], [-2065.2, -3603.4], [-2062.9, -3501.4], [-2057.5, -3400.6], [-2048.3, -2792], [-1995.8, 1380.6], [-759.9, -2657.1], [-368.1, -3763.1], [-357.1, -2630.7], [-304.4, -3725.4], [-286.9, -2622.1], [-284.9, -2099.9], [-274.1, -2015.5], [-265, -1712.7], [-260.7, -1499.9], [-259.7, -1208.8], [-235.4, -187.4], [-220.7, 0.7], [-209.2, 686.9], [34.2, 929.7], [941.7, 1067.5], [1023, 1083], [1062.6, 1369.6], [1067.2, 1476.7], [-2350.3, 1066.3], [-2048.3, -3125.5], [-1772.1, -2634.1], [-557.7, -3838.9], [-557.3, -3816.9], [-261.6, -1412], [-244.3, -927.1], [-240.7, -606.8], [-240.3, -589.3], [-227.7, 201.9], [134.4, 944.8], [149.7, 944.4], [211.4, 999], [211.7, 1016], [1069.4, 1789.3], [1070, 1807.3], [-293.1, -2625.8], [-280.5, -2608.5]];

/** Buildings under or beside the track whose measured height includes the track: a point inside, and the height they may have. */
const LOWER: [number, number, number][] = [[-301.7, -2570.1, 12.7], [-262.3, -2462.6, 12.1], [881.2, 1069, 9.0], [-217.6, 261.6, 8.8], [-289.8, -2198.1, 10.7], [-243.7, -762.5, 9.7], [-245.3, -582.8, 9.0], [-290.1, -2547.4, 12.7], [-275, -2488.5, 12.5], [-353.7, -3764, 8.1], [-217.3, 273.7, 8.3], [-217, 285.8, 7.6], [-230.5, 164.6, 9.0], [-2322.6, 1106.5, 9.6], [-1090.6, -2640.8, 11.6], [-2315.3, 1095.8, 12.2]];

/** Left out: houses taken down for the bypass north of Belmont, and every mapped station roof and station house, which are drawn by hand. */
const GONE: [number, number][] = [
  [-266, -2477.2], [-263.4, -2372], [-265, -2364.7], [-264.2, -2357], [-264, -2349.7], [-304.8, -2669.5], [-302, -2659.8], [-296, -2642.2], [-265.6, -2389.3],
  [-1126, -2647.1], [-2051, -3018.8], [-1802.8, -2633.7], [-2068.9, -3823.7], [-259.3, -1381.4], [-269.9, -1789.6], [933.2, 1065.1], [-224.2, 193.6], [-234.1, -615.4], [-263.6, -1420.6], [-306.5, -3056.6],
  [-3042.9, 474.7], [-3057, 451], [-3074.2, 444.7], [-2293, 1119.5], [-2299.2, 1127.1], [-2300.1, 1119.7], [-2360.1, 1056.5], [-269.2, -2190.7], [-283.2, -2190.2], [-277.1, -2229.5], [-277, -2200.8], [-401.9, -3765.5],
  [-2074.1, -3801.2], [-2062.7, -3801.5], [-2073.8, -3837.4], [-2064.6, -3838.2], [-2060.8, -3771.1], [-2074.3, -3771], [-2057.1, -3057.1], [-2046.9, -3057.3], [-2046.5, -3020.9], [-2055.7, -3020.6],
  [-1779.6, -2638.9], [-1779.4, -2629], [-1731.9, -2639.3], [-1731.8, -2630.2], [-1699.5, -2642.1], [-1699.2, -2628.7], [-261.7, -1802.7], [-280.2, -1802.4], [-268.3, -1380.3], [-250.6, -1380.8], [-268.3, -1427.4], [-251.8, -1427.8],
  [-226.8, -575.2], [-239.7, -575], [-207.9, 232.4], [-229.3, 235.2], [-208.6, 190.8], [-227.8, 192.6], [-218.8, 178.5], [933.2, 1074.6], [933, 1055.4], [919.7, 1065.4], [926.6, 1060], [926.7, 1070.4], [969.4, 1073], [-300.6, -3048.3], [-493.1, -3759],
];

/** Houses whose wooden back porch, which the map builder adds by rule, would stand in the way of trains or on a platform. */
const PORCHES: [number, number][] = [
  [-318, -3065], [-206.6, 248.4], [-206.4, 258], [-2059.9, -3755.6], [-450, -2671], [-719.1, -2661.4], [-258.8, -1694.2], [-247.2, -1217.7], [-244.5, -1173.4], [-244.3, -1151], [-244, -1143.3], [-233.4, -730.3],
  [-222.8, -329.1], [-215.2, -6.1], [-214.7, 52.5], [-214.2, 74.9], [-213.9, 83.9], [-213, 92.3], [-212, 98.9], [-213.1, 107.7], [-212.7, 118.8], [-212.5, 126.4], [-212, 134.5], [-211.8, 143.2],
  [-2053.3, -2865], [-769.9, -2648.2], [-848.4, -2646.5], [-857.8, -2646.4], [-321.1, -2569.6], [-292.4, -2168.6], [-291.8, -2133.6], [-227, 164.3], [-2093.2, 1289.4], [-2949.6, 558], [-269.8, -1784.1],
];

/** Mapped stairs that climb into the middle of the track: x and z from, x and z to. */
const STAIRS: [number, number, number, number][] = [[-511, -2667, -495.5, -2660.3]];

/** Clear the way for trains: lamps, trees and buildings that the map puts inside the track. */
export function makeWay(g: Game, lines: Line[], stations: Station[]) {
  const W = g.world, mat = groundMaterial();
  for (const [x, z] of LAMPS) W.clearing([[x - 0.6, z - 0.6], [x + 0.6, z - 0.6], [x + 0.6, z + 0.6], [x - 0.6, z + 0.6]], { trees: false, cars: false });
  for (const [a, b, c, d] of STAIRS) W.clearing([[a, b], [c, b], [c, d], [a, d]], { trees: false, furniture: false, cars: false, decks: true });
  for (const [x, z, top] of LOWER) W.cut(x, z, top);
  for (const [x, z] of GONE) W.cut(x, z);
  for (const [x, z] of PORCHES) W.noPorch(x, z);
  for (const l of lines) if (l.moved.length) W.regrade(l.moved, 99);
  const near = room(tracks(lines), stations);
  W.onChunk.push((c, on) => { if (on) { prune(g, c, near); patch(g, c, mat); } });
}

type Track = (x: number, z: number, low: number, high: number) => number;
/** Distance to the closest track, within about 12 m, whose trains pass between two heights. */
function tracks(lines: Line[]): Track {
  const CELL = 16, cells = new Map<number, number[]>(), key = (i: number, j: number) => (i + 512) * 1024 + j + 512, pts: number[] = [], p = { x: 0, y: 0, z: 0 };
  for (const l of lines) for (let s = 0; s <= l.length; s += 3) {
    l.at(s, p);
    const k = key(Math.floor(p.x / CELL), Math.floor(p.z / CELL)), c = cells.get(k);
    if (c) c.push(pts.length); else cells.set(k, [pts.length]);
    pts.push(p.x, p.y, p.z);
  }
  return (x, z, low, high) => {
    let d = 1e9;
    const i = Math.floor(x / CELL), j = Math.floor(z / CELL);
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const o of cells.get(key(a, b)) ?? []) {
      if (high < pts[o + 1] - 1.4 || low > pts[o + 1] + 3.8) continue;
      // The closest point between this place on the track and the next one.
      const u = (pts[o + 3] ?? 1e9) - pts[o], v = (pts[o + 5] ?? 1e9) - pts[o + 2], l = u * u + v * v, t = l < 16 ? Math.min(1, Math.max(0, ((x - pts[o]) * u + (z - pts[o + 2]) * v) / l)) : 0;
      d = Math.min(d, Math.hypot(pts[o] + (t && u * t) - x, pts[o + 2] + (t && v * t) - z));
    }
    return d;
  };
}

/** How wide a crown between two heights may be at a place, so that it stays clear of trains and platforms. */
type Near = (x: number, z: number, low: number, high: number) => number;
/** Crowns get this much wider than their radius in places. */
const WIDE = 1.28;
function room(track: Track, stations: Station[]): Near {
  return (x, z, low, high) => {
    let free = track(x, z, low, high) - 1.55;
    for (const st of stations) if (Math.abs(x - st.plan.x) < 110 && Math.abs(z - st.plan.z) < 110) for (const p of st.plan.plats) {
      const [u, v] = st.local(x, z), h = st.height(p, 0, 0);
      if (Math.abs(v) > 24 || high < h - 1 || low > h + 4) continue;
      for (let k = -5; k <= 5; k++) { const X = Math.max(p.from, Math.min(p.to, u + k)), [a, b] = st.span(p, X); free = Math.min(free, Math.hypot(u - X, Math.max(0, a - v, v - b)) - 0.1); }
    }
    return free / WIDE;
  };
}

/** Trees beside the L are cut back so that crowns stay clear of the trains. Those right under it go. */
function prune(g: Game, c: Chunk, near: Near) {
  const m = c.lod.find((l) => l[3] === 'crown')?.[0] as THREE.InstancedMesh | undefined;
  if (!m) return;
  const M = m.instanceMatrix.array, dead: [number, number][] = [];
  for (let o = 0; o < M.length; o += 16) {
    const x = c.x0 + M[o + 12], z = c.z0 + M[o + 14], r = Math.hypot(M[o], M[o + 2]), free = near(x, z, M[o + 13] + M[o + 5] * 0.24, M[o + 13] + M[o + 5] * 1.06);
    if (free > r) continue;
    if (free < 1.2) { for (const k of [0, 2, 5, 8, 10]) M[o + k] = 0; dead.push([x, z]); } else for (const k of [0, 2, 8, 10]) M[o + k] *= free / r;
  }
  if (!dead.length) return;
  const gone = c.solids.posts.filter((p) => dead.some(([x, z]) => Math.abs(p.x - x) < 0.02 && Math.abs(p.z - z) < 0.02));
  g.world.collision.remove({ prisms: [], segs: [], posts: gone });
  c.solids.posts = c.solids.posts.filter((p) => !gone.includes(p));
}

/** The ground mesh has holes under mapped buildings. Fill them where a building was left out. */
function patch(g: Game, c: Chunk, mat: THREE.Material) {
  const a = c.raw, W = g.world, pos: number[] = [], cls: number[] = [], idx: number[] = [], mid = W.man.chunk / 2;
  for (let b = 0; b < (a.bstyle?.length ?? 0); b++) {
    if (!(a.bflag[b] & 4)) continue;
    const s = a.rv0[a.pr0[a.bp0[b]]], e = a.rv0[a.pr0[a.bp0[b]] + 1], ring = new Float32Array((e - s) * 2);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < ring.length; i += 2) { const x = (ring[i] = c.x0 + mid + a.vxy[s * 2 + i] * 0.01), z = (ring[i + 1] = c.z0 + mid + a.vxy[s * 2 + i + 1] * 0.01); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    if (!GONE.some(([x, z]) => inRing(ring, x, z))) continue;
    const kind = (x: number, z: number) => { const k = W.classAt(x, z); return k === C.BUILDING || k === C.NONE ? C.PLAZA : k; };
    const put = (x: number, z: number, k: number) => { pos.push(x - c.x0, W.surface(x, z).y - 0.02, z - c.z0); cls.push(k); };
    const strip = (xa: number, xb: number, z: number, k: number) => { const o = cls.length; put(xa, z, k); put(xa, z + 1, k); put(xb, z + 1, k); put(xb, z, k); idx.push(o, o + 1, o + 2, o, o + 2, o + 3); };
    for (let z = Math.floor(z0); z < z1; z++) {
      let from = NaN, k = 0;
      for (let x = Math.floor(x0); x <= x1 + 1; x++) {
        const inside = inRing(ring, x + 0.5, z + 0.5), q = inside ? kind(x + 0.5, z + 0.5) : -1;
        if (from === from && (q !== k || x - from >= 4)) { strip(from, x, z, k); from = NaN; }
        if (inside && from !== from) { from = x; k = q; }
      }
    }
  }
  if (!idx.length) return;
  const G = new THREE.BufferGeometry(), nrm = new Int8Array(cls.length * 4);
  for (let i = 1; i < nrm.length; i += 4) nrm[i] = 127;
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true)); G.setAttribute('cls', new THREE.BufferAttribute(new Uint8Array(cls), 1));
  G.setIndex(idx);
  G.computeBoundingSphere();
  const m = new THREE.Mesh(G, mat);
  m.receiveShadow = true;
  c.group.add(m); // goes with the chunk
}
