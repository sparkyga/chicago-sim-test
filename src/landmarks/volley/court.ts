import * as THREE from 'three';
import { M, paint, PROP, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { geometry } from '../../render/models';
import { lambert, U } from '../../render/materials';
import type { Room } from '../../render/rooms';
import { Shape } from '../../world/build/shape';
import { turned } from '../shows/furniture';
import { Bunting, facing, NET as MESH, type P3, Prints, rod } from '../shows/kit';
import { NET, WIDE } from './match';

/** The courts: where they are, the nets and lines, and what lies about beside them. */

export interface Place {
  id: string; name: string;
  /** Middle of the net, and the way the long side runs. */
  x: number; z: number; a: number;
  /** Half the length of the court. */
  half: number;
  /** Stands in winter too. */
  winter: boolean;
  /** Lamps on masts. */
  flood: boolean;
  /** Other nets of this place, which are ours to put up, and those on which other people play: x and z in the frame of the court. */
  nets: [number, number][]; busy: [number, number][];
  /** A bench on the other pair's half for whoever waits, and which way it faces; the fire in winter. */
  bench: [number, number, number]; fire: [number, number] | null;
  /** Along this line on the far side people stand and sit who only watch; and the way in from far away, around other nets, to behind the other pair's line. Whoever leaves goes the same way back, from its last place on. */
  side: number; way: [number, number][];
  /** How many just watch. */
  watch: number;
  /** What the map says about it. */
  look: [number, number];
}
/** The frame of every court has +z toward the camera of the game: the lake for the first three, the land at the quiet end. Our own half is at -x. */
export const PLACES: Place[] = [
  { id: 'north', name: 'North Avenue Beach', x: 2234.0, z: 707.8, a: 2.612, half: 8, winter: true, flood: false, nets: [], busy: [[0.25, -9.9], [0.2, -20.2]], bench: [11, -3.4, Math.PI], fire: [-4.6, -7.4], side: -5.05, way: [[30, 6.6], [13.2, 5.6], [12.8, -4.9]], watch: 1, look: [2215, 712] },
  { id: 'oak', name: 'Oak Street Beach', x: 2236, z: 1893, a: 2.6, half: 8, winter: false, flood: true, nets: [[0, -12]], busy: [[0, -12]], bench: [10.9, -3.4, Math.PI], fire: null, side: -6.5, way: [[29, -5.4], [14, -5.1], [12.6, -5.1]], watch: 5, look: [2222, 1912] },
  { id: 'field', name: 'South Field', x: 1655.3, z: 412.9, a: 1.866, half: 7, winter: false, flood: false, nets: [], busy: [], bench: [2.4, -6.3, -Math.PI / 2], fire: null, side: -5.5, way: [[27, -8], [9, -6]], watch: 0, look: [1640, 418] },
  { id: 'quiet', name: 'The quiet end', x: 1814.9, z: 237.5, a: 2.183 + Math.PI, half: 8, winter: false, flood: false, nets: [[0, -11.5], [19.5, 0.5], [19.5, -11]], busy: [], bench: [3.2, -6.5, -Math.PI / 2], fire: null, side: -5.6, way: [[28, -5.25], [11, -5.25]], watch: 0, look: [1838, 222] },
];

/** Along the far side on our half: where the friend sits down. */
export const TOWEL = -4.6;

/** Is this place of the world on one of the courts, close beside it, or where the picture of the game is taken from? For whoever puts things onto a beach: they stay `more` metres away. */
export const onCourt = (x: number, z: number, more = 1.5) => PLACES.some((p) => {
  const c = Math.cos(p.a), s = Math.sin(p.a), dx = x - p.x, dz = z - p.z, u = dx * c - dz * s, v = dx * s + dz * c, over = (a: number, b: number, far: number) => Math.abs(u - a) < p.half + 3.5 + more && v - b > -6.5 - more && v - b < far + more;
  return over(0, 0, 17) || p.nets.some(([a, b]) => over(a, b, 6.5));
});

/** From the frame of a court into the world and back. */
export class Frame {
  readonly c: number; readonly s: number; readonly y0: number;
  constructor(readonly g: Game, readonly p: { x: number; z: number; a: number }) { this.c = Math.cos(p.a); this.s = Math.sin(p.a); this.y0 = g.world.surface(p.x, p.z).y; }
  world(x: number, z: number): [number, number] { return [this.p.x + x * this.c + z * this.s, this.p.z - x * this.s + z * this.c]; }
  local(X: number, Z: number): [number, number] { const dx = X - this.p.x, dz = Z - this.p.z; return [dx * this.c - dz * this.s, dx * this.s + dz * this.c]; }
  /** Height of the sand in the world. */
  y(x: number, z: number) { const [X, Z] = this.world(x, z); return this.g.world.surface(X, Z).y; }
  /** Turn about y of something that looks along x and has this heading in the court, and the yaw of a person. */
  turn(h: number) { return this.p.a + h; }
  yaw(h: number) { return this.p.a + h - Math.PI / 2; }
}

const POST = WIDE + 0.72;
/** A net that gives when a ball runs into it, or somebody's hands. */
export class Net {
  readonly mesh: THREE.Mesh;
  private t = 9; private z = 0; private y = 0; private k = 0;
  private rest: Float32Array;
  /** Heights of the lower edge at both posts, in the frame of the builder. */
  constructor(private y0: number, private y1: number) {
    const n = 22, m = 5, S: number[] = [], N: number[] = [], I: number[] = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n; S.push(0, y0 + (y1 - y0) * u + NET - 1 + j / m, (u * 2 - 1) * (POST - 0.12)); N.push(1, 0, 0); if (i < n && j < m) { const o = i * (m + 1) + j; I.push(o, o + m + 1, o + 1, o + 1, o + m + 1, o + m + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(S, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
    this.rest = new Float32Array(S); this.mesh = new THREE.Mesh(g, MESH); this.mesh.name = 'volleynet'; void this.y1;
  }
  hit(z: number, y: number, k: number) { this.t = 0; this.z = z; this.y = y; this.k = k; }
  update(dt: number) {
    if (this.t > 1.6) return;
    this.t += dt;
    const P = this.mesh.geometry.getAttribute('position') as THREE.BufferAttribute, R = this.rest, a = this.t > 1.6 ? 0 : this.k * Math.exp(-3.2 * this.t);
    for (let i = 0; i < P.count; i++) { const y = R[i * 3 + 1], z = R[i * 3 + 2], v = (y - this.y0 - (NET - 1)), d = Math.hypot(z - this.z, (y - this.y) * 1.2); P.setX(i, a * Math.cos(this.t * 12 - d * 2.6) * Math.exp(-d * d / 2.2) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, Math.max(0, v))))); }
    P.needsUpdate = true;
  }
}

const POLE = 0x3f6f9e, STRAP = 0x2f6fb5, WHITE = 0xf7f5ee;
/** Posts, tapes, the net and the lines of one court, around a point of the builder's frame. */
export function strung(g: Game, B: Builder, x: number, z: number, half: number): Net {
  const D = B.draw, y = (u: number, v: number, h = 0) => { const [X, , Z] = B.world(x + u, 0, z + v); return g.world.surface(X, Z).y + h - B.y; }, a = y(0, -POST), b = y(0, POST), top = Math.max(a, b);
  for (const [v, h] of [[-POST, a], [POST, b]] as const) {
    // The post toward the camera is a thin one without a pad: people play behind it.
    const thin = v > 0; D.cyl(x, z + v, h - 0.3, top + 2.55, thin ? 0.036 : 0.055, thin ? 0.034 : 0.05, 9, POLE); if (!thin) D.cyl(x, z + v, h - 0.02, h + 1.6, 0.085, 0.085, 9, 0x35618c, M.FABRIC); D.ball(x, top + 2.57, z + v, thin ? 0.04 : 0.055, 0.045, thin ? 0.04 : 0.055, 6, WHITE);
    B.post(x, z + v, 0.09, h - 0.3, top + 2.5);
  }
  const net = new Net(a, b), e = POST - 0.12, at = (v: number, h: number): P3 => [x, a + (b - a) * ((v + POST) / (2 * POST)) + h, z + v];
  net.mesh.position.set(x, 0, z);
  D.beam(at(-e, NET - 0.035), at(e, NET - 0.035), 0.055, WHITE); D.beam(at(-e, NET - 0.985), at(e, NET - 0.985), 0.035, WHITE);
  for (const s of [1, -1]) { D.beam(at(s * WIDE, NET - 1), at(s * WIDE, NET), 0.045, 0xc02c22); for (const h of [NET - 0.03, NET - 0.98]) rod(D, [at(s * e, h), at(s * POST, h)], 0.007, 0xe9dcc2, 0, 4); }
  B.fence(x, z - POST, x, z + POST, top + 1.38, top + 2.48);
  // Straps on the sand, following it.
  const strap = (u0: number, v0: number, u1: number, v1: number) => { const l = Math.hypot(u1 - u0, v1 - v0), n = Math.round(l / 2), w = 0.03, nu = (-(v1 - v0) / l) * w, nv = ((u1 - u0) / l) * w; for (let i = 0; i < n; i++) { const o = (k: number, m: number): P3 => { const u = u0 + (u1 - u0) * k + nu * m, v = v0 + (v1 - v0) * k + nv * m; return [x + u, y(u, v, 0.03), z + v]; }; facing(D, o(i / n, 1), o((i + 1) / n, 1), o((i + 1) / n, -1), o(i / n, -1), [0, 1, 0], STRAP); } };
  const L = half, W = WIDE; strap(-L, -W, L, -W); strap(-L, W, L, W); strap(-L, -W, -L, W); strap(L, -W, L, W);
  return net;
}

/** Bench of planks for three, seen from its front (+x). */
function bench(B: Builder, x: number, y: number, z: number, a: number) {
  const D = B.draw, c = Math.cos(a), s = Math.sin(a), wood = 0xb08a58;
  turned(D, x, y, z, a, () => { for (const k of [0.1, -0.06]) D.box(k, 0.43, 0, 0.14, 0.04, 1.9, wood, M.BOARDS); for (const e of [0.72, -0.72]) D.box(0.02, 0.2, e, 0.32, 0.42, 0.06, 0x7d6240, M.BOARDS); D.box(0.02, 0.17, 0, 0.05, 0.08, 1.44, 0x7d6240, M.BOARDS); });
  B.block([[-0.2, -0.95], [0.22, -0.95], [0.22, 0.95], [-0.2, 0.95]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c] as [number, number]), y - 0.2, y + 0.45);
}
/** A bag for the balls, half open, two bottles, and a towel somebody dropped. */
function gear(B: Builder, x: number, y: number, z: number, a: number, cold: boolean) {
  const D = B.draw;
  turned(D, x, y, z, a, () => {
    D.tube([[-0.36, 0.15, 0], [-0.3, 0.16, 0], [0, 0.17, 0], [0.3, 0.16, 0], [0.36, 0.15, 0]], [[0.06, 0.06], [0.16, 0.15], [0.18, 0.17], [0.16, 0.15], [0.06, 0.06]], 10, 0x3d4a5c, M.FABRIC); D.tube([[-0.2, 0.3, 0.1], [-0.1, 0.46, 0], [0.1, 0.46, 0], [0.2, 0.3, 0.1]], [0.012, 0.012, 0.012, 0.012], 5, 0x232a33);
    D.ball(0.52, 0.1, 0.22, 0.105, 0.105, 0.105, 9, cold ? 0xd8752f : 0xe6bf3f); // the spare one
    for (const [u, v, h] of [[-0.55, 0.16, 0x9fd0df], [-0.62, -0.05, cold ? 0x8a9296 : 0xd05a3c]] as const) { D.cyl(u, v, 0, 0.19, 0.036, 0.036, 8, h, M.GLOSS); D.cyl(u, v, 0.19, 0.235, 0.02, 0.018, 7, 0x2b2f33); }
  });
}

/** Everything still about one place, with its nets and what moves in the wind. */
export interface Yard { frame: Frame; nets: Net[]; group: THREE.Group; bulbs: Room[]; built: ReturnType<Builder['built']> }
export function dress(g: Game, p: Place, cold: boolean): Yard {
  const f = new Frame(g, p), B = new Builder(p.x, f.y0, p.z, p.a), D = B.draw, y = (x: number, z: number) => f.y(x, z) - f.y0, extra: THREE.Object3D[] = [], nets = [strung(g, B, 0, 0, p.half)], rooms: Room[] = [];
  if (!cold) for (const [x, z] of p.nets) nets.push(strung(g, B, x, z, 8));
  for (const n of nets) extra.push(n.mesh);
  const [bx, bz, ba] = p.bench, bc = Math.cos(ba), bs = Math.sin(ba);
  bench(B, bx, y(bx, bz), bz, ba); { const [gx, gz] = [bx - 0.1 * bc + 1.65 * bs, bz + 0.1 * bs + 1.65 * bc]; gear(B, gx, y(gx, gz), gz, ba + 1.3, cold); }
  // Two towels: one where the friend sits down who makes room for the player, one beside the bench.
  if (!cold) for (const [x, z, a, c] of [[TOWEL, p.side + 0.12, 0.06, 0xe05a3a], [bx + 1.1 * bc - 2.6 * bs, bz - 1.1 * bs - 2.6 * bc, ba - 0.15, 0x3f8fd0]] as const) {
    const ca = Math.cos(a), sa = Math.sin(a), q = (u: number, v: number): P3 => { const X = x + u * ca + v * sa, Z = z - u * sa + v * ca; return [X, y(X, Z) + 0.03, Z]; };
    for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) facing(D, q(-0.9 + i * 0.36, -0.42 + k * 0.42), q(-0.54 + i * 0.36, -0.42 + k * 0.42), q(-0.54 + i * 0.36, k * 0.42), q(-0.9 + i * 0.36, k * 0.42), [0, 1, 0], i % 2 ? WHITE : c, M.FABRIC);
  }
  // A pennant that shows the wind, on the far post.
  const art = new Prints(128, 64), F = new Bunting(), h = y(0, -POST); rod(D, [[0, h + 2.5, -POST], [0, h + 3.35, -POST]], 0.014, 0xe9e6dd, 0, 5);
  F.flag(art.paint(100, 50, (c, w, hh) => { c.fillStyle = '#f2c83a'; c.fillRect(-3, -3, w + 6, hh + 6); c.fillStyle = '#c0392b'; c.fillRect(-3, hh * 0.36, w + 6, hh * 0.28); }), 0, h + 3.33, -POST, 0.62, 0.3, 0.3, 7); const flag = F.mesh(art.map, p.a); extra.push(flag);
  const warm = { color: 0xffdca6, keep: 1, level: 0 };
  if (cold && p.winter) {
    // Bulbs from post to post along the far side and both ends, nothing between the court and whoever looks at it.
    const H = 3.25, E = p.half + 1.4, far = -POST - 0.35, P: [number, number][] = [[-E, POST], [-E, far], [-E / 2, far], [0, far], [E / 2, far], [E, far], [E, POST]];
    for (const [x, z] of P) { const q = y(x, z); D.cyl(x, z, q - 0.4, q + H + 0.1, 0.05, 0.04, 7, 0x6b5842); B.post(x, z, 0.09, q - 0.3, q + H); }
    for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 0.55), at = (t: number): P3 => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x, y(a[0], a[1]) * (1 - t) + y(b[0], b[1]) * t + H - Math.sin(t * Math.PI) * l * 0.055, z]; }; for (let k = 0; k < n; k++) { D.beam(at(k / n), at((k + 1) / n), 0.016, 0x26292b); const c = at((k + 0.5) / n); D.ball(c[0], c[1] - 0.075, c[2], 0.045, 0.06, 0.045, 5, 0xffe0a0, M.LAMP); } }
    rooms.push({ x: p.x, z: p.z, a: p.a, hx: E + 9, hz: POST + 10, y0: f.y0 - 3, y1: f.y0 + 9, ...warm, soft: 10 });
    if (p.fire) drum(B, p.fire[0], y(...p.fire), p.fire[1]);
  } else if (p.flood) {
    for (const [x, z] of [[-p.half - 2.5, -6], [p.half + 2.5, -6]]) {
      const q = y(x, z), c = x < 0 ? 1 : -1; D.cyl(x, z, q - 0.5, q + 8.2, 0.09, 0.06, 8, 0x4a5257); B.post(x, z, 0.12, q - 0.3, q + 8); D.box(x, q + 8.15, z, 0.1, 0.1, 1.5, 0x4a5257);
      for (const e of [-0.52, 0, 0.52]) { turned(D, x + c * 0.12, q + 8.1, z + e, x < 0 ? 0 : Math.PI, () => { D.quad([0.02, -0.2, 0.2], [0.02, -0.2, -0.2], [0.2, 0.12, -0.2], [0.2, 0.12, 0.2], 0x3a4247, 0, true); D.quad([0.05, -0.19, -0.18], [0.05, -0.19, 0.18], [0.225, 0.11, 0.18], [0.225, 0.11, -0.18], 0xfff4d8, M.LAMP, true); }); }
    }
    rooms.push({ x: f.world(0, -6)[0], z: f.world(0, -6)[1], a: p.a, hx: p.half + 6, hz: 15, y0: f.y0 - 2, y1: f.y0 + 11, color: 0xfff1da, keep: 1, level: 0, soft: 6 });
  }
  const built = B.built({ extra });
  return { frame: f, nets, group: built.root as THREE.Group, bulbs: rooms, built };
}

/** An oil drum with holes and what is left of a pallet in it. */
function drum(B: Builder, x: number, y: number, z: number) {
  const D = B.draw, r = 0.3, h = 0.86, rust = 0x6a4632;
  for (let i = 0; i < 14; i++) { // its wall, with a gap for the glow in every second panel
    const a0 = (i / 14) * Math.PI * 2, a1 = ((i + 1) / 14) * Math.PI * 2, p = (a: number, v: number, q = r): P3 => [x + Math.cos(a) * q, y + v, z + Math.sin(a) * q], put = (v0: number, v1: number, c: number, m = 0) => D.quad(p(a1, v0), p(a0, v0), p(a0, v1), p(a1, v1), c, m), hot = i % 2 === 0;
    put(0.02, 0.2, rust); put(0.2, 0.34, hot ? 0xff7a26 : rust, hot ? M.LIT : 0); put(0.34, h, i % 3 ? rust : 0x74503a); D.quad(p(a0, h, r * 0.93), p(a1, h, r * 0.93), p(a1, 0.5, r * 0.93), p(a0, 0.5, r * 0.93), 0x2a201a);
  }
  for (const v of [0.3, 0.6, h]) D.cyl(x, z, y + v - 0.012, y + v + 0.012, r + 0.012, r + 0.012, 14, 0x5a3b2b);
  for (const [a, l] of [[0.3, 0.5], [2.1, 0.42], [4.0, 0.46]]) D.beam([x - Math.cos(a) * 0.16, y + 0.45, z - Math.sin(a) * 0.16], [x + Math.cos(a) * 0.2, y + 0.55 + l, z + Math.sin(a) * 0.2], 0.05, 0x5a4530);
  D.disc(x, y + 0.6, z, r * 0.92, 12, 0xff8a30, M.LIT);
  B.post(x, z, 0.34, y - 0.2, y + 1.1);
}

// -------------------------------------------------------------- the ball --
/** Swirls of yellow and white with a little blue, bright enough to follow in front of trees and at night; orange in the snow. Radius 1. */
export function volleyball(): THREE.Mesh {
  const S = new Shape(), N = 18, K = 12, p = (i: number, j: number) => { const a = (i / N) * Math.PI * 2, b = (j / K) * Math.PI - Math.PI / 2; return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const t = (((i + j * 0.9) / N) * 3) % 1, k = t < 0.56 ? 0 : t < 0.86 ? 1 : 2; S.quad(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), [0xffd22e, 0xffffff, 0x2f6fb8][k], M.SIGN); }
  const g = geometry(S.done()), P = g.getAttribute('position').array, q = new Int8Array((P.length / 3) * 4);
  for (let i = 0; i < P.length / 3; i++) for (let k = 0; k < 3; k++) q[i * 4 + k] = P[i * 3 + k] * 127;
  g.setAttribute('normal', new THREE.BufferAttribute(q, 4, true));
  const m = new THREE.Mesh(g, PROP); m.castShadow = true; m.name = 'gameball'; m.frustumCulled = false; return m;
}
/** Orange while snow lies. */
export function dye(m: THREE.Mesh, on: boolean) {
  if (!!m.userData.orange === on) return; m.userData.orange = on;
  const c = m.geometry.getAttribute('pcol') as THREE.BufferAttribute, was = (m.userData.plain ??= (c.array as Uint8Array).slice()) as Uint8Array;
  (c.array as Uint8Array).set(was); if (on) for (let i = 0; i < c.count; i++) { const l = was[i * 4 + 2] > 200 && was[i * 4] > 200 ? 1 : was[i * 4] > 200 ? 0.96 : 0.62; c.setXYZ(i, l, 0.4 * l, 0.08 * l); } c.needsUpdate = true;
}

// ------------------------------------------------------- the score in the sand --
/** Digits as a finger draws them: lines through points of a box one wide and two high. */
const DIGIT: number[][][] = [
  [[0.5, 0, 0.12, 0.35, 0.05, 1, 0.14, 1.65, 0.5, 2, 0.86, 1.65, 0.95, 1, 0.88, 0.35, 0.5, 0]], [[0.36, 0.3, 0.56, 0.02, 0.52, 2]], [[0.08, 0.5, 0.3, 0.06, 0.75, 0.1, 0.9, 0.55, 0.55, 1.15, 0.05, 1.96, 0.96, 1.92]], [[0.1, 0.2, 0.5, 0, 0.9, 0.35, 0.75, 0.82, 0.42, 0.95, 0.85, 1.12, 0.94, 1.6, 0.5, 2, 0.06, 1.75]],
  [[0.68, 2, 0.7, 0, 0.04, 1.3, 1.0, 1.28]], [[0.88, 0.04, 0.2, 0.06, 0.12, 0.88, 0.6, 0.78, 0.94, 1.2, 0.8, 1.8, 0.35, 2, 0.06, 1.78]], [[0.8, 0.05, 0.3, 0.5, 0.08, 1.3, 0.3, 1.92, 0.75, 1.92, 0.92, 1.4, 0.6, 1.02, 0.15, 1.2]], [[0.05, 0.06, 0.95, 0.04, 0.5, 1, 0.32, 2]],
  [[0.5, 0.95, 0.12, 0.6, 0.3, 0.05, 0.7, 0.05, 0.88, 0.55, 0.5, 0.95, 0.06, 1.45, 0.3, 1.98, 0.72, 1.98, 0.95, 1.45, 0.5, 0.95]], [[0.9, 0.7, 0.5, 1.02, 0.12, 0.75, 0.22, 0.12, 0.7, 0.04, 0.9, 0.5, 0.88, 1.2, 0.6, 2]],
];
/** What is written beside the court: "3 : 2", and a stroke for every pair that was beaten. One picture, laid on the ground. */
export class Score {
  readonly mesh: THREE.Mesh;
  private map: THREE.CanvasTexture; private said = '';
  constructor() {
    this.map = paint(512, 384, () => {}); this.map.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.PlaneGeometry(1, 1, 8, 6).rotateX(-Math.PI / 2), m = lambert({ name: 'sandscript', color: 'if (diffuseColor.a < 0.02) discard;' }, { map: this.map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
    m.userData.own = true; this.mesh = new THREE.Mesh(g, m); this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; this.mesh.name = 'score'; this.mesh.visible = false;
  }
  /** Lay it down: its middle in the frame of the court, how wide it is, and the heading of whoever reads it. */
  lay(f: Frame, x: number, z: number, wide: number, deep: number, h: number) {
    const P = this.mesh.geometry.getAttribute('position') as THREE.BufferAttribute, c = Math.cos(h), s = Math.sin(h);
    this.mesh.position.set(0, 0, 0);
    // Rows run away from the reader, columns to his right.
    for (let j = 0; j <= 6; j++) for (let i = 0; i <= 8; i++) { const a = (0.5 - j / 6) * deep, r = (i / 8 - 0.5) * wide, X = x + c * a + s * r, Z = z - s * a + c * r, [u, v] = f.world(X, Z); P.setXYZ(j * 9 + i, u, f.y(X, Z) + 0.022, v); }
    P.needsUpdate = true;
  }
  write(us: number, them: number, row: number, grass = false) {
    const snow = U.uSnow.value > 0.35, said = `${us}:${them}/${row}/${snow}`;
    if (said === this.said) return; this.said = said;
    const C = (this.map.image as HTMLCanvasElement).getContext('2d')!; C.clearRect(0, 0, 512, 384); C.lineJoin = C.lineCap = 'round';
    const paths: [number, number][][] = [], digit = (n: number, x: number, y: number, k: number) => { for (const l of DIGIT[n]) paths.push(Array.from({ length: l.length / 2 }, (_, i) => [x + l[i * 2] * k, y + l[i * 2 + 1] * k])); };
    digit(us, 96, 22, 92); digit(them, 322, 22, 92); for (const y of [80, 148]) paths.push([[256, y], [257, y + 3]]);
    // Strokes in fives.
    const five = Math.ceil(row / 5), x0 = 256 - (row + five * 0.8) * 15; for (let i = 0; i < Math.min(row, 25); i++) { const g = Math.floor(i / 5), x = x0 + i * 30 + g * 24, y = 262 + Math.sin(i * 7.3) * 4; if (i % 5 < 4) paths.push([[x, y], [x - 5 + Math.sin(i * 3.1) * 3, y + 78]]); else paths.push([[x - 132, y + 66], [x - 14, y + 8]]); }
    const trace = (dx: number, dy: number, w: number, color: string) => { C.strokeStyle = color; C.lineWidth = w; for (const p of paths) { C.beginPath(); C.moveTo(p[0][0] + dx, p[0][1] + dy); for (let i = 1; i < p.length - 1; i++) C.quadraticCurveTo(p[i][0] + dx, p[i][1] + dy, (p[i][0] + p[i + 1][0]) / 2 + dx, (p[i][1] + p[i + 1][1]) / 2 + dy); C.lineTo(p[p.length - 1][0] + dx, p[p.length - 1][1] + dy); C.stroke(); } };
    if (snow) { trace(0, 0, 40, 'rgba(236,242,250,0.55)'); trace(0, 0, 27, 'rgba(120,140,170,0.85)'); trace(2, 4, 17, 'rgba(92,110,142,0.9)'); } else if (grass) { trace(0, 0, 26, 'rgba(244,243,230,0.35)'); trace(0, 0, 18, 'rgba(248,247,236,0.8)'); } else { trace(-3, -5, 40, 'rgba(255,243,212,0.45)'); trace(0, 0, 28, 'rgba(173,140,92,0.8)'); trace(2, 4, 17, 'rgba(138,106,64,0.85)'); }
    this.map.needsUpdate = true;
  }
}
void solid;
