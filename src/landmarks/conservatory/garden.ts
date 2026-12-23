import earcut from 'earcut';
import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, PROP } from '../../game/art';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import type { Prism } from '../../world/collision';
import { boy } from '../elks/statues';
import { dice, lathe, loft, TAU, type V3 } from '../halls/form';
import { Plant } from './flora';
import { L, LEAF_OUT } from './leaf';
import { FOUNTAIN, PARTERRE } from './parterre';
import { plant } from './planting';
import { bloomOf, type Bloom } from './season';

const { cos, sin, hypot, max, round } = Math;
const O = { x: 1226, z: -307 };
const HUES: Record<Bloom, number[]> = { tulips: [0xd63a3a, 0xf3c43c, 0xf1eee6, 0xc9508f, 0xf0853c], cushion: [0xe0457a, 0xf2f0ea, 0x6f4fb8, 0xf0b63a, 0xd8402f], mum: [0xd98a2e, 0xb8452f, 0xe9c24a, 0x8f2f45, 0xf1ead8] };

/** Outline with extra corners, so that long sides follow the ground. */
const fine = (R: [number, number][], step = 3.5) => R.flatMap((a, i) => { const b = R[(i + 1) % R.length], n = max(1, round(hypot(b[0] - a[0], b[1] - a[1]) / step)); return Array.from({ length: n }, (_, k): [number, number] => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); });

export function garden(g: Game, now: () => Date): Built {
  const root = new THREE.Group(), y = (x: number, z: number) => g.world.surface(x, z).y, D = new Shape(), solids: Prism[] = [], beds: { x: number; z: number; o: THREE.Object3D[] }[] = [];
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
    }
    tiles(D, [fine(PARTERRE.find((b) => b[0] === out)![1])], (x, z) => y(x, z) + 0.07, 0x5d4634, 0);
  }
  const wet = fountain(D, y(FOUNTAIN.x + 8.5, FOUNTAIN.z), solids);
  const still = new THREE.Mesh(geometry(D.done()), PROP);
  still.castShadow = still.receiveShadow = true;
  root.add(still, wet);
  let shown: Bloom | null | undefined;
  /** Flowers of the season: a sheet of colour over the bed, and real plants along its edge for whoever stands close. */
  const change = () => {
    const b = bloomOf(now());
    if (b === shown) return;
    shown = b;
    for (const q of beds) for (const o of q.o) { root.remove(o); if (o instanceof THREE.InstancedMesh) o.dispose(); else (o as THREE.Mesh).geometry.dispose(); }
    beds.length = 0;
    wet.visible = !!b;
    if (!b) return;
    const H = HUES[b], r = dice(17), top = b === 'tulips' ? 0.30 : 0.24;
    PARTERRE.forEach(([, a, c], i) => {
      const p = new Plant(), hue = [H[i % 2 ? 0 : 1], H[2 + (i % 3)]], mx = a.reduce((t, q) => t + q[0], 0) / a.length, mz = a.reduce((t, q) => t + q[1], 0) / a.length;
      const lay = (rings: [number, number][][], h: number, col: number) => { const R = rings.flat(), ix = earcut(R.flat(), rings.length > 1 ? [rings[0].length] : []), id = R.map(([x, z]) => p.v([x - O.x, y(x, z) + h, z - O.z], [0, 1, 0], col, L.CARPET, x, z)); for (let k = 0; k < ix.length; k += 3) p.tri(id[ix[k]], id[ix[k + 1]], id[ix[k + 2]]); };
      const A = fine(a), I = fine(c);
      lay([A, I], top - 0.06, hue[0]); lay([I], top, hue[1]);
      const sheet = new THREE.Mesh(p.done(), LEAF_OUT); sheet.geometry.userData.shared = false; sheet.receiveShadow = true;
      const spots = [A, I].flatMap((R, k) => R.flatMap((q, j) => { const e = R[(j + 1) % R.length], l = hypot(e[0] - q[0], e[1] - q[1]), m = max(1, round(l / (k ? 1.0 : 0.62))); return Array.from({ length: m }, (_, u): [number, number, number, number, number, number] => { const x = q[0] + ((e[0] - q[0]) * u) / m + (r() - 0.5) * 0.12, z = q[1] + ((e[1] - q[1]) * u) / m + (r() - 0.5) * 0.12; return [x - O.x, y(x, z) + 0.06 + k * 0.05, z - O.z, r() * TAU, (b === 'tulips' ? 1.25 : 0.86) * (0.9 + r() * 0.25), hue[k]]; }); }));
      const edge = plant(b, spots, LEAF_OUT);
      beds.push({ x: mx, z: mz, o: [sheet, edge] });
      root.add(sheet, edge);
    });
  };
  change();
  const spouts = STORKS.map((q) => [FOUNTAIN.x + q[0], y(FOUNTAIN.x + 8.5, FOUNTAIN.z) + 2.52, FOUNTAIN.z + q[1], q[2]]);
  let t = 0;
  return {
    root, solids: { prisms: solids },
    update: (dt, dist) => {
      change();
      for (const b of beds) b.o[1].visible = hypot(b.x - g.stage.camera.position.x, b.z - g.stage.camera.position.z) < 48;
      if (!shown || !(dt > 0) || dist > 75) return;
      // Water from the birds' beaks, and its sound.
      if ((t -= dt) > 0) return;
      t = 0.05;
      for (const [x, h, z, a] of spouts) g.fx.add(x + cos(a) * 0.35, h, z + sin(a) * 0.35, cos(a) * 1.5 + (Math.random() - 0.5) * 0.2, 2.3 + Math.random() * 0.4, sin(a) * 1.5 + (Math.random() - 0.5) * 0.2, 1.0, 0.10, 0xeaf6fa, 0.62, 0.05, 6.5);
      const n = audio.near(FOUNTAIN.x, FOUNTAIN.z, 34);
      if (n > 0.01 && Math.random() < 0.5) audio.hiss(1500 + Math.random() * 1600, 0.6, 0.035 * n, 0.22, 0, 0.05);
    },
  };
}

/** Flat patch over an outline, at the height of the ground. */
function tiles(D: Shape, rings: [number, number][][], h: (x: number, z: number) => number, col: number, code: number) {
  const R = rings.flat(), ix = earcut(R.flat(), rings.length > 1 ? [rings[0].length] : []), P = R.map(([x, z]) => [x - O.x, h(x, z), z - O.z]);
  for (let i = 0; i < ix.length; i += 3) { const a = P[ix[i]], b = P[ix[i + 1]], c = P[ix[i + 2]]; if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0) D.quad(a, b, c, c, col, code); else D.quad(a, c, b, b, col, code); }
}

/** Storks: place in the basin and the way each one faces. */
const STORKS: [number, number, number][] = [[0.95, 0, 0], [-0.48, 0.82, 2.09], [-0.48, -0.82, 4.19]];
/** Round granite basin; in the middle storks among reeds, and boys who have caught fish. Returns the water, which is drained in winter. */
function fountain(D: Shape, y: number, solids: Prism[]) {
  const cx = FOUNTAIN.x - O.x, cz = FOUNTAIN.z - O.z, R = FOUNTAIN.r, T = { n: 40, cx, cz }, STONE = 0xc3bcae, BRONZE = 0x5a6a52, G = M.GLOSS;
  lathe(D, [[R + 0.55, y - 0.4], [R + 0.55, y + 0.12], [R + 0.3, y + 0.12], [R + 0.3, y + 0.46], [R + 0.4, y + 0.5], [R + 0.4, y + 0.6], [R - 0.12, y + 0.6]], STONE, 0, T);
  lathe(D, [[R - 0.12, y - 0.1], [R - 0.12, y + 0.6]], STONE, 0, { ...T, flip: true }); lathe(D, [[R, y + 0.04], [0.02, y + 0.04]], 0x8fa39c, M.TILE, T);
  // Rocky mound with reeds.
  lathe(D, [[1.75, y], [1.6, y + 0.5], [1.1, y + 0.85], [0.5, y + 1.05], [0.02, y + 1.1]], 0x57604c, M.ROCK, { n: 14, cx, cz, smooth: true });
  const r = dice(8);
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 0.25 + r() * 0.9, h = 0.9 + r() * 0.8; D.beam([cx + cos(a) * d, y + 0.8, cz + sin(a) * d], [cx + cos(a) * d * 1.35, y + 0.8 + h, cz + sin(a) * d * 1.35], 0.022, BRONZE, G); if (i % 3 === 0) D.tube([[cx + cos(a) * d * 1.3, y + 0.62 + h, cz + sin(a) * d * 1.3], [cx + cos(a) * d * 1.35, y + 0.85 + h, cz + sin(a) * d * 1.35]], [0.04, 0.035], 6, 0x4a4a36, G); }
  for (const [x, z, t] of STORKS) {
    const c = cos(t), s = sin(t), w = (q: number[]): V3 => [cx + x + q[0] * c - q[2] * s, y + 1.0 + q[1], cz + z + q[0] * s + q[2] * c], up = w([0, 0, 1]).map((e, i) => e - w([0, 0, 0])[i]) as V3;
    const tube = (P: [number[], number, number?][], n: number) => loft(D, P.map(([p, a, b]) => ({ p: w(p), a, b: b ?? a })), n, BRONZE, G, { up });
    tube([[[-0.42, 0.62, 0], 0.03], [[-0.28, 0.68, 0], 0.12, 0.13], [[0, 0.75, 0], 0.17, 0.2], [[0.2, 0.84, 0], 0.11, 0.14], [[0.28, 1.0, 0], 0.06], [[0.25, 1.2, 0], 0.045], [[0.3, 1.38, 0], 0.045], [[0.36, 1.46, 0], 0.062], [[0.43, 1.52, 0], 0.03], [[0.66, 1.76, 0], 0.008]], 9);
    for (const e of [1, -1]) { D.beam(w([-0.02, 0.62, e * 0.07]), w([0.04, 0, e * 0.09]), 0.03, BRONZE, G); D.quad(w([0.18, 0.82, e * 0.12]), w([-0.3, 0.74, e * 0.12]), w([-0.62, 1.12, e * 0.78]), w([0.02, 1.32, e * 0.92]), BRONZE, G, true); D.quad(w([0.02, 1.32, e * 0.92]), w([-0.62, 1.12, e * 0.78]), w([-0.72, 1.36, e * 1.06]), w([-0.25, 1.52, e * 1.16]), BRONZE, G, true); }
  }
  for (const a of [1.05, 3.14, 5.24]) boy(D, cx + cos(a) * 1.35, y + 0.42, cz + sin(a) * 1.35, a, BRONZE, G);
  // The rim can be stepped on; the mound cannot.
  const ring = (q: number, y0: number, y1: number, hole = 0) => { const pts = (k: number) => new Float32Array(Array.from({ length: 28 }, (_, i) => [FOUNTAIN.x + cos((i / 28) * TAU) * k, FOUNTAIN.z + sin((i / 28) * TAU) * k]).flat()); solids.push({ minX: FOUNTAIN.x - q, maxX: FOUNTAIN.x + q, minZ: FOUNTAIN.z - q, maxZ: FOUNTAIN.z + q, z0: y0, z1: y1, rings: hole ? [pts(q), pts(hole)] : [pts(q)], style: -1 }); };
  ring(R + 0.42, y - 1, y + 0.6, R - 0.12); ring(R - 0.1, y - 1.5, y + 0.05); ring(1.7, y - 0.5, y + 2.6);
  const S = new Shape();
  lathe(S, [[R - 0.1, y + 0.4], [0.02, y + 0.4]], 0x4f8f92, M.POOL, T);
  const w = new THREE.Mesh(geometry(S.done()), PROP);
  w.receiveShadow = true;
  return w;
}
