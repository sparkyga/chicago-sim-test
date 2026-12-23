import earcut from 'earcut';
import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, PROP } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { dice, face3, TAU } from '../halls/form';
import { Plant } from './flora';
import { L, LEAF_OUT } from './leaf';
import { FOUNTAIN, PARTERRE } from './parterre';
import { plant } from './planting';
import { bloomOf, type Bloom } from './season';

const { hypot, max, round } = Math;
const O = { x: 1226, z: -307 };
const HUES: Record<Bloom, number[]> = { tulips: [0xd63a3a, 0xf3c43c, 0xf1eee6, 0xc9508f, 0xf0853c], cushion: [0xe0457a, 0xf2f0ea, 0x6f4fb8, 0xf0b63a, 0xd8402f], mum: [0xd98a2e, 0xb8452f, 0xe9c24a, 0x8f2f45, 0xf1ead8] };

/** Outline with extra corners, so that long sides follow the ground. */
const fine = (R: [number, number][], step = 3.5) => R.flatMap((a, i) => { const b = R[(i + 1) % R.length], n = max(1, round(hypot(b[0] - a[0], b[1] - a[1]) / step)); return Array.from({ length: n }, (_, k): [number, number] => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); });

/** `within` says whether a point lies in the part of the conservatory that has no view of the garden. */
export function garden(g: Game, now: () => Date, within: (x: number, z: number) => boolean): Built {
  const root = new THREE.Group(), y = (x: number, z: number) => g.world.surface(x, z).y, D = new Shape(), B = new Builder(0, 0, 0), beds: { x: number; z: number; o: THREE.InstancedMesh }[] = [];
  let sheet: THREE.Mesh | null = null;
  root.position.set(O.x, 0, O.z);
  // Clipped box hedge round each bed, green all year, and dark soil inside it.
  for (const [out] of PARTERRE) {
    const R = fine(out), n = R.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const a = R[i], b = R[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
    const s = area > 0 ? 1 : -1;
    /** Corner moved inwards. */
    const inn = (i: number, w: number) => { const a = R[(i + n - 1) % n], b = R[i], c = R[(i + 1) % n], u = hypot(b[0] - a[0], b[1] - a[1]) || 1, v = hypot(c[0] - b[0], c[1] - b[1]) || 1, n1 = [-(b[1] - a[1]) / u, (b[0] - a[0]) / u], n2 = [-(c[1] - b[1]) / v, (c[0] - b[0]) / v], k = 1 + n1[0] * n2[0] + n1[1] * n2[1]; return [b[0] + ((n1[0] + n2[0]) / max(0.4, k)) * w * s, b[1] + ((n1[1] + n2[1]) / max(0.4, k)) * w * s]; };
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, P = [[R[i], R[j]], [inn(i, 0.36), inn(j, 0.36)]].map((e) => e.map(([x, z]) => [x - O.x, y(x, z), z - O.z])), at = (p: number[], h: number) => [p[0], p[1] + h, p[2]], [a, b] = s > 0 ? P[0] : [P[0][1], P[0][0]], [c, d] = s > 0 ? P[1] : [P[1][1], P[1][0]], G = 0x3a5e33;
      D.quad(at(b, -0.1), at(a, -0.1), at(a, 0.36), at(b, 0.36), G, M.FOLIAGE); D.quad(at(c, -0.1), at(d, -0.1), at(d, 0.36), at(c, 0.36), G, M.FOLIAGE); D.quad(at(b, 0.36), at(a, 0.36), at(c, 0.36), at(d, 0.36), 0x466d3a, M.FOLIAGE);
      // Low enough to step over.
      const [e, f] = [inn(i, 0.36), inn(j, 0.36)] as [number, number][], h = (y(...R[i]) + y(...R[j])) / 2;
      B.block([R[i], R[j], f, e], h - 0.6, h + 0.34);
    }
    tiles(D, [R], (x, z) => y(x, z) + 0.07, 0x5d4634, 0);
  }
  const still = new THREE.Mesh(geometry(D.done()), PROP);
  still.castShadow = still.receiveShadow = true;
  root.add(still);
  let shown: Bloom | null | undefined, work: Generator<void> | null = null;
  /** Flowers of the season: a sheet of colour over each bed, and plants along its edge for whoever stands close. */
  function* set(b: Bloom): Generator<void> {
    const H = HUES[b], r = dice(17), tulip = b === 'tulips', top = tulip ? 0.30 : 0.22, p = new Plant();
    for (let i = 0; i < PARTERRE.length; i++) {
      const [, a, c] = PARTERRE[i], hue = [H[i % 2 ? 0 : 1], H[2 + (i % 3)]], mx = a.reduce((t, q) => t + q[0], 0) / a.length, mz = a.reduce((t, q) => t + q[1], 0) / a.length;
      const lay = (rings: [number, number][][], h: number, col: number) => { const R = rings.flat(), ix = earcut(R.flat(), rings.length > 1 ? [rings[0].length] : []), id = R.map(([x, z]) => p.v([x - O.x, y(x, z) + h, z - O.z], [0, 1, 0], col, L.CARPET, x, z)); for (let k = 0; k < ix.length; k += 3) { const [i0, i1, i2] = [ix[k], ix[k + 1], ix[k + 2]], [e, f, g] = [R[i0], R[i1], R[i2]], up = (f[1] - e[1]) * (g[0] - e[0]) - (f[0] - e[0]) * (g[1] - e[1]) > 0; p.tri(id[i0], id[up ? i1 : i2], id[up ? i2 : i1]); } };
      const A = fine(a), I = fine(c);
      lay([A, I], top - 0.06, hue[0]); lay([I], top, hue[1]);
      const spots = [A, I].flatMap((R, k) => R.flatMap((q, j) => { const e = R[(j + 1) % R.length], l = hypot(e[0] - q[0], e[1] - q[1]), m = max(1, round(l / (k ? 0.95 : 0.66))); return Array.from({ length: m }, (_, u): [number, number, number, number, number, number] => { const x = q[0] + ((e[0] - q[0]) * u) / m + (r() - 0.5) * 0.12, z = q[1] + ((e[1] - q[1]) * u) / m + (r() - 0.5) * 0.12; return [x - O.x, y(x, z) + 0.06 + k * 0.05, z - O.z, r() * TAU, (tulip ? 1.1 : 0.9) * (0.9 + r() * 0.25), hue[k]]; }); }));
      const edge = plant(tulip ? 'row' : 'mound', spots, LEAF_OUT);
      edge.visible = false;
      beds.push({ x: mx, z: mz, o: edge });
      root.add(edge);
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
      for (const q of beds) { root.remove(q.o); q.o.dispose(); }
      if (sheet) { root.remove(sheet); sheet.geometry.dispose(); sheet = null; }
      beds.length = 0;
      work = b && set(b);
    }
    for (const t0 = performance.now(); work && performance.now() - t0 < 3;) if (work.next().done) work = null;
  };
  let t = 0;
  return {
    root, solids: B.solids,
    update: (dt, dist) => {
      change();
      // Deep inside the conservatory nobody sees the park to the south of it.
      const eye = g.stage.camera.position;
      root.visible = !within(eye.x, eye.z) || eye.y > 20;
      for (const b of beds) b.o.visible = hypot(b.x - eye.x, b.z - eye.z) < 48;
      // The fountain in the middle belongs to the statues of the park (exteriors); its water is heard from here.
      if (dist > 40 || !(dt > 0) || !g.input.active || U.uLeaf.value < 0.35 || (t -= dt) > 0) return;
      t = 0.09;
      audio.hiss(1400 + Math.random() * 1800, 0.6, 0.032 * audio.near(FOUNTAIN.x, FOUNTAIN.z, 34), 0.24, 0, 0.06);
    },
  };
}

/** Flat patch over an outline, at the height of the ground. */
function tiles(D: Shape, rings: [number, number][][], h: (x: number, z: number) => number, col: number, code: number) {
  const R = rings.flat(), ix = earcut(R.flat(), rings.length > 1 ? [rings[0].length] : []), P = R.map(([x, z]) => [x - O.x, h(x, z), z - O.z]);
  for (let i = 0; i < ix.length; i += 3) { const a = P[ix[i]], b = P[ix[i + 1]], c = P[ix[i + 2]]; if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0) face3(D, a, b, c, col, code); else face3(D, a, c, b, col, code); }
}
