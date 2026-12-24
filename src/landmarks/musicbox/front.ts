import * as THREE from 'three';
import { clockText } from '../../core/clock';
import { M, paint } from '../../game/art';
import type { Builder } from '../../game/builder';
import { decalMaterial, lambert } from '../../render/materials';
import type { Shape } from '../../world/build/shape';
import { dice, Face, facing, type Hole, type P3, type Prints, rod, tone, words } from '../shows/kit';
import { shell } from '../shows/shell';
import { TITLE } from './film';
import { FRONT, HALL, LOBBY, WING } from './plan';

const BUFF = 0xc9a578, BRICK = 0x9c5f48, TERRA = 0xe9ddc2, STONE = 0xcdbfa4, NAVY = 0x14233f, RED = 0xb3231c, ROOFING = 0xb9b3a6;
/** Marquee: how far it reaches over the sidewalk, along the street, underside, deck and top of its boards. */
export const CANOPY = { x0: -4.25, x1: -0.55, z0: -0.3, z1: 8.3, y0: 3.15, deck: 4.66, y1: 5.86 };
const GROUND = -0.75, BAY = -0.55;

/** Lamps that chase each other along an edge. `ix` is their place in the row. */
export class Bulbs {
  private pos: number[] = []; private nrm: number[] = []; private ix: number[] = []; private idx: number[] = [];
  private n = 0;
  put(x: number, y: number, z: number, r = 0.05, i = this.n) {
    const k = this.pos.length / 3, P = [[r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]];
    for (const p of P) { this.pos.push(x + p[0], y + p[1], z + p[2]); this.nrm.push(p[0] / r, p[1] / r, p[2] / r); this.ix.push(i); }
    for (const [a, b, c] of [[2, 4, 0], [2, 0, 5], [2, 5, 1], [2, 1, 4], [3, 0, 4], [3, 5, 0], [3, 1, 5], [3, 4, 1]]) this.idx.push(k + a, k + b, k + c);
    this.n = i + 1;
  }
  /** Half a globe under a ceiling. */
  globe(x: number, y: number, z: number, r: number, i: number) {
    const k = this.pos.length / 3, n = 8;
    for (const e of [0, 0.8]) for (let j = 0; j < n; j++) { const a = (j / n) * 6.283185, c = Math.cos(e), u = Math.cos(a) * c, w = Math.sin(a) * c, v = -Math.sin(e); this.pos.push(x + u * r, y + v * r, z + w * r); this.nrm.push(u, v, w); this.ix.push(i); }
    this.pos.push(x, y - r, z); this.nrm.push(0, -1, 0); this.ix.push(i);
    for (let j = 0; j < n; j++) { const a = k + j, b = k + ((j + 1) % n); this.idx.push(b + n, a + n, a, b + n, a, b, k + 2 * n, a + n, b + n); }
  }
  row(a: P3, b: P3, gap: number, r = 0.05) { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(l / gap)); for (let i = 0; i < n; i++) { const f = (i + 0.5) / n; this.put(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, r); } }
  mesh() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3)); g.setAttribute('ix', new THREE.Float32BufferAttribute(this.ix, 1)); g.setIndex(this.idx);
    const m = lambert({ name: 'bulbs', vHead: 'attribute float ix;\nvarying float vI;', vBegin: 'vI = ix;', fHead: 'varying float vI;', color: 'float on = step(0.4, fract((floor(vI + 0.5) - floor(uTime * 7.0)) / 3.0 + 0.01));\ndiffuseColor.rgb = vec3(0.90, 0.80, 0.60);\nglow = vec3(1.0, 0.76, 0.42) * (uNight * (0.30 + 1.9 * on) + 0.16 + 0.22 * on);', glow: '' });
    m.userData.own = true;
    return new THREE.Mesh(g, m);
  }
}

/** Letters as bent glass tubes, on a 1 by 1 field. */
const GLYPH: Record<string, number[][][]> = {
  M: [[[0, 0], [0, 1], [0.5, 0.36], [1, 1], [1, 0]]], U: [[[0, 1], [0, 0.32], [0.12, 0.09], [0.5, 0], [0.88, 0.09], [1, 0.32], [1, 1]]],
  S: [[[0.96, 0.84], [0.74, 0.98], [0.3, 0.98], [0.06, 0.86], [0.06, 0.66], [0.26, 0.54], [0.74, 0.46], [0.95, 0.33], [0.95, 0.14], [0.7, 0.02], [0.28, 0.02], [0.03, 0.16]]], I: [[[0.5, 0], [0.5, 1]]],
  C: [[[0.96, 0.82], [0.72, 0.98], [0.32, 0.98], [0.07, 0.8], [0, 0.5], [0.07, 0.2], [0.32, 0.02], [0.72, 0.02], [0.96, 0.18]]], B: [[[0, 0], [0, 1], [0.64, 1], [0.88, 0.9], [0.88, 0.64], [0.64, 0.53], [0, 0.53]], [[0.64, 0.53], [0.96, 0.41], [0.96, 0.13], [0.7, 0], [0, 0]]],
  O: [[[0.5, 1], [0.16, 0.9], [0, 0.6], [0, 0.4], [0.16, 0.1], [0.5, 0], [0.84, 0.1], [1, 0.4], [1, 0.6], [0.84, 0.9], [0.5, 1]]], X: [[[0, 0], [1, 1]], [[0, 1], [1, 0]]],
};
/** One letter on a wall face: a painted body with a red tube in front of it. */
function neon(F: Face, ch: string, u: number, v: number, w: number, h: number, d: number) {
  for (const line of GLYPH[ch] ?? []) {
    const p = (q: number[], e: number) => F.p(u + q[0] * w, v + q[1] * h, d + e), t = w * 0.085;
    for (let i = 0; i + 1 < line.length; i++) { const a = line[i], b = line[i + 1], dx = (b[0] - a[0]) * w, dy = (b[1] - a[1]) * h, l = Math.hypot(dx, dy) || 1, ox = (-dy / l) * t, oy = (dx / l) * t, ex = (dx / l) * t * 0.6, ey = (dy / l) * t * 0.6, U = (q: number[], s: number, k: number): P3 => F.p(u + q[0] * w + ox * s + ex * k, v + q[1] * h + oy * s + ey * k, d); F.S.quad(U(a, -1, -1), U(b, -1, 1), U(b, 1, 1), U(a, 1, -1), TERRA); }
    rod(F.S, line.map((q) => p(q, 0.05)), 0.026, 0xff3322, M.SIGN, 6);
  }
}

/** Changing letters on the reader boards: the picture, and when it starts. */
export class Board {
  readonly map: THREE.CanvasTexture;
  private c: CanvasRenderingContext2D;
  /** Time of the next show as written on the boards. */
  next = '';
  /** What is on instead of the goat: the title, and the two halves of it for the side boards. */
  private other: readonly [string, string, string] | null = null;
  /** Letters for another film, or null for the goat again. */
  say(lines: readonly [string, string, string] | null) { if (lines?.join() === this.other?.join()) return; this.other = lines; this.next = ''; this.tick(new Date()); }
  constructor() { this.map = paint(1024, 420, () => {}); this.c = (this.map.image as HTMLCanvasElement).getContext('2d')!; this.tick(new Date()); }
  /** Shows start every quarter of an hour, Chicago time. */
  tick(now: Date) {
    const q = 15 * 60000, next = clockText(new Date(Math.floor(now.getTime() / q) * q + q));
    if (next === this.next) return;
    this.next = next;
    const { c } = this, W = 1024, line = (s: string, x: number, y: number, w: number, h: number, col = '#17130f') => { c.save(); c.translate(x, y); words(c, s, 0, 0, w, h, col, 800, "'Big Shoulders Variable', Impact, sans-serif"); c.restore(); };
    c.fillStyle = '#fbf4e0'; c.fillRect(0, 0, W, 420); c.strokeStyle = '#d9cfb4'; c.lineWidth = 2;
    for (const y of [8, 82, 158, 232, 246, 320, 336, 412]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    // Front board on top, the narrower side boards below it.
    const [all, one, two] = this.other ?? [TITLE, 'THE GOAT', 'AT THE GATE']; line(all, W * 0.5, 47, W * 0.95, 82); line('ORGAN BEFORE EVERY SHOW', W * 0.33, 160, W * 0.6, 58); line('NEXT', W * 0.72, 160, W * 0.13, 58, '#b3231c'); line(next, W * 0.88, 160, W * 0.2, 66);
    line(one, W * 0.25, 282, W * 0.46, 66); line(two, W * 0.75, 282, W * 0.46, 66); line('NEXT SHOW', W * 0.27, 374, W * 0.48, 62, '#b3231c'); line(next, W * 0.76, 374, W * 0.42, 72);
    this.map.needsUpdate = true;
  }
  /** Parts of the sheet: the front, and the two halves of a side board. */
  static readonly FRONT = [0, 1 - 236 / 420, 1, 1]; static readonly NAME = [0, 1 - 324 / 420, 1, 1 - 242 / 420]; static readonly TIME = [0, 0, 1, 1 - 330 / 420];
}

/** A rectangle of windows with stone sills and lintels. Lit ones are chosen at random. */
function windows(F: Face, glass: Shape, u: number[], v: [number, number][], w: number, r: () => number, color: number, stone = STONE) {
  const G = new Face(glass, F.x, F.y, F.z, F.rx, F.rz), holes: Hole[] = [];
  for (const c of u) for (const [v0, v1] of v) {
    holes.push({ u0: c - w / 2, u1: c + w / 2, v0, v1 });
    const lit = r() < 0.42 ? [0xf2b45c, 0xe8c07a, 0xd99a48][Math.floor(r() * 3)] : 0x14100c;
    G.rect(c - w / 2, v0, c + w / 2, v1, -0.2, lit);
    F.bar(c - w / 2, (v0 + v1) / 2 - 0.03, c + w / 2, (v0 + v1) / 2 + 0.03, -0.2, -0.15, color); F.bar(c - w / 2, v0, c - w / 2 + 0.06, v1, -0.2, -0.13, color, 0, 'l'); F.bar(c + w / 2 - 0.06, v0, c + w / 2, v1, -0.2, -0.13, color, 0, 'r'); F.bar(c - w / 2, v1 - 0.07, c + w / 2, v1, -0.2, -0.13, color, 0, 't');
    F.bar(c - w / 2 - 0.12, v0 - 0.14, c + w / 2 + 0.12, v0, 0, 0.1, stone); F.bar(c - w / 2 - 0.1, v1, c + w / 2 + 0.1, v1 + 0.24, 0, 0.05, stone);
  }
  return holes;
}

/** Curved gable around the axis u = c, from half outlines [half width, height] going up. Both sides, and a stone rim. */
function gable(F: Face, c: number, H: number[][], d1: number, d0: number, h: number, rim: number, stone = STONE) {
  for (let i = 0; i + 1 < H.length; i++) {
    const [a, ya] = H[i], [b, yb] = H[i + 1];
    if (yb - ya < 0.001) continue;
    F.S.quad(F.p(c - a, ya, d1), F.p(c + a, ya, d1), F.p(c + b, yb, d1), F.p(c - b, yb, d1), h, M.BRICK); F.S.quad(F.p(c + a, ya, d0), F.p(c - a, ya, d0), F.p(c - b, yb, d0), F.p(c + b, yb, d0), h, M.BRICK);
  }
  const O = [...H.map(([u, v]) => [c + u, v]), ...[...H].reverse().slice(1).map(([u, v]) => [c - u, v])], t = rim * 0.62, D = d1 + rim, K = d0 - 0.1, out: P3 = [F.nx, 0, F.nz], back: P3 = [-F.nx, 0, -F.nz];
  for (const q of O.slice(1, -1)) rod(F.S, [F.p(q[0], q[1], K), F.p(q[0], q[1], D - 0.01)], t * 0.98, stone, 0, 8); // beads fill the corners
  for (let i = 0; i + 1 < O.length; i++) {
    const [a, b] = [O[i], O[i + 1]], du = b[0] - a[0], dv = b[1] - a[1], l = Math.hypot(du, dv) || 1, n: P3 = [(F.rx * dv) / l, -du / l, (F.rz * dv) / l], e = (q: number[], d: number, k: number): P3 => F.p(q[0] + (dv / l) * k, q[1] - (du / l) * k, d);
    facing(F.S, e(a, K, t), e(b, K, t), e(b, D, t), e(a, D, t), n, stone); facing(F.S, e(a, D, t), e(b, D, t), e(b, D, -rim), e(a, D, -rim), out, stone); facing(F.S, e(a, D, -rim), e(b, D, -rim), e(b, d1, -rim), e(a, d1, -rim), [-n[0], -n[1], -n[2]], tone(stone, 0.8)); facing(F.S, e(a, K, t), e(b, K, t), e(b, K, -t), e(a, K, -t), back, stone);
  }
}

/** The building around the theatre, from outside: flats over shops, wing, walls of the hall, roofs. */
export function block(B: Builder, glass: Shape, art: Prints) {
  const S = B.draw, r = dice(23), up: P3 = [0, 1, 0];
  const flat = (x0: number, z0: number, x1: number, z1: number, y: number, h: number, solid = true, y0 = GROUND) => { facing(S, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], up, h, M.CONCRETE); if (solid) B.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y); };
  const cap = (x0: number, z0: number, x1: number, z1: number, y: number, h = STONE) => S.box((x0 + x1) / 2, y + 0.05, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.1, 0.1, Math.abs(z1 - z0) + 0.1, h);

  // Flats over shops, along the street south of the theatre.
  {
    const F = new Face(S, 0, 0, 0, 0, 1), G = new Face(glass, 0, 0, 0, 0, 1), z0 = FRONT.z0 + 0.05, z1 = FRONT.z1, n = 6, L = (z1 - z0) / n, top = 11.35, holes: Hole[] = [], upper: number[] = [];
    for (let i = 0; i < n; i++) upper.push(...[0.16, 0.36, 0.64, 0.84].map((k) => z0 + L * (i + k)));
    holes.push(...windows(F, glass, upper, [[5.35, 7.2], [8.55, 10.4]], 1.05, r, 0xe9e4d8));
    const shops: Hole[] = [], SIGNS: [string, string, string, number][] = [['CANDY', '#f7efe0', '#a02a4a', 0xa02a4a], ['DESSERTS', '#2f4f46', '#f4ead2', 0x2f4f46], ['BOOKS', '#f2e6c8', '#3a2a1c', 0x7a4a2c], ['FLOWERS', '#3f6b4a', '#fdf3df', 0x3f6b4a], ['BARBER', '#f4f1ea', '#1f3f78', 0x1f3f78], ['EMPANADAS', '#c9562c', '#fdf0d8', 0xc9562c]];
    for (let i = 0; i < n; i++) {
      const a = z0 + L * i + 0.42, b = z0 + L * (i + 1) - 0.42, door = i % 2 ? b - 1.35 : a + 0.3, c = SIGNS[i];
      shops.push({ u0: a, u1: b, v0: -0.2, v1: 3.35 });
      // Front set back a little: panel below, glass, transom, door.
      const g0 = i % 2 ? a : door + 1.17, g1 = i % 2 ? door - 0.12 : b; F.bar(g0, -0.45, g1, 0.42, -0.4, -0.22, tone(c[3], 0.8)); F.bar(g0, 0.42, g1, 0.5, -0.4, -0.16, 0xe9e0cc); G.rect(g0, 0.5, g1, 2.55, -0.32, 0xc89a58); G.rect(a, 2.68, b, 3.3, -0.32, 0x9a7440); F.bar(a, 2.55, b, 2.68, -0.62, -0.24, 0x2f2a26); for (const [p, q] of i % 2 ? [[door + 1.17, b]] : [[a, door - 0.12]]) F.rect(p, -0.45, q, 2.55, -0.3, 0xe9e0cc);
      const m = Math.max(2, Math.round((g1 - g0) / 1.7)); for (let k = 0; k <= m; k++) F.bar(g0 + ((g1 - g0) * k) / m - 0.03, 0.5, g0 + ((g1 - g0) * k) / m + 0.03, 3.3, -0.36, -0.25, 0x2f2a26);
      F.bar(door, -0.45, door + 1.05, 2.55, -0.62, -0.5, 0x2f2a26); F.bar(door + 0.08, -0.12, door + 0.97, 2.4, -0.5, -0.46, c[3]); G.rect(door + 0.2, 0.75, door + 0.85, 2.2, -0.445, 0xc89a58); F.bar(door + 0.86, 0.85, door + 0.9, 1.15, -0.46, -0.4, 0xd8b24a); for (const e of [door - 0.12, door + 1.05]) F.bar(e, -0.45, e + 0.12, 2.55, -0.5, -0.22, 0xe9e0cc); F.bar(a, -0.45, b, -0.1, -0.66, -0.01, 0xb7b0a2, M.CONCRETE);
      // Goods in the window.
      for (let k = 0; k < 11; k++) { const u = g0 + 0.3 + r() * (g1 - g0 - 0.6), h = 0.12 + r() * 0.3; F.bar(u, 0.52, u + 0.16 + r() * 0.2, 0.52 + h, -0.319, -0.3175 + k * 0.0018, [0xd8b36a, 0xa5483a, 0x5a7d8a, 0xe6dcc6, c[3]][Math.floor(r() * 5)]); }
      F.bar(a, 3.42, b, 4.12, 0, 0.12, tone(c[3], 0.75)); art.on(F, art.paint(330, 46, (q, w, h) => { q.fillStyle = c[1]; q.fillRect(-4, -4, w + 8, h + 8); words(q, c[0], w / 2, h / 2, w * 0.8, h * 0.86, c[2], 800); }), a + 0.06, 3.48, b - 0.06, 4.06, 0.13);
      if (i % 3 !== 1) for (let k = 0, m2 = 14; k < m2; k++) { const u = a + ((b - a) * k) / m2, v = a + ((b - a) * (k + 1)) / m2, h = k % 2 ? 0xf4ecd8 : c[3]; facing(B.thin, F.p(u, 2.62, 1.05), F.p(v, 2.62, 1.05), F.p(v, 3.36, 0.03), F.p(u, 3.36, 0.03), [-0.6, 1, 0], h, M.FABRIC); facing(B.thin, F.p(u, 2.42, 1.05), F.p(v, 2.42, 1.05), F.p(v, 2.62, 1.05), F.p(u, 2.62, 1.05), [-1, 0, 0], h, M.FABRIC); }
    }
    F.wall(z0, GROUND, z1, 4.35, 0, shops, BRICK, M.BRICK, 0.62, tone(STONE, 0.9)); F.wall(z0, 4.35, z1, top, 0, holes, BRICK, M.BRICK, 0.2, tone(BRICK, 0.8));
    F.bar(z0, 4.22, z1, 4.45, 0, 0.16, STONE); F.bar(z0, 7.85, z1, 7.98, 0, 0.05, STONE);
    // Corbelled cornice, parapet with low gables.
    F.bar(z0, 11.0, z1, 11.2, 0, 0.12, STONE); for (let i = 0; i < 86; i++) { const u = z0 + ((z1 - z0) * (i + 0.5)) / 86; F.bar(u - 0.12, 10.72, u + 0.12, 11.0, 0, 0.13, tone(BRICK, 1.08)); } F.bar(z0, top, z1, 12.1, 0, 0.0, BRICK, M.BRICK, 'tblr'); F.bar(z0 - 0.02, 12.1, z1, 12.25, -0.32, 0.1, STONE); F.back(z0, 12.1, z1, 12.25, -0.32, STONE); facing(S, [0.3, FRONT.roof, z0], [0.3, FRONT.roof, z1], [0.3, 12.1, z1], [0.3, 12.1, z0], [1, 0, 0], BRICK, M.BRICK);
    for (const i of [1, 4]) { const c = z0 + L * (i + 0.5); gable(F, c, [[2.2, 12.25], [1.6, 12.27], [1.3, 12.8], [0.6, 12.95], [0, 13.15]], 0.02, -0.3, BRICK, 0.07); F.ring(c, 12.6, 0.18, 0.28, 0.02, 0.1, STONE, 0, 0, 1, 14); F.disc(c, 12.6, 0.18, 0.03, 14, 0x6b3a2a); }
    B.block([[0, z0], [0.3, z0], [0.3, z1], [0, z1]], FRONT.roof, 12.25);
    for (let i = 1; i < n; i++) { const u = z0 + L * i; F.bar(u - 0.3, 4.45, u + 0.3, 11.0, 0, 0.07, tone(BRICK, 0.94), M.BRICK); }
    // Paving up to the shops, where the map has a strip of grass. The ground rises 7 cm toward the wall, and so does this.
    { const y = (x: number) => -0.165 + (x + 1.45) * 0.034, q = (x: number, z: number): [number, number, number] => [x, y(x), z], x0 = -1.45, x1 = 0.3, za = -0.6, zb = z1 - 0.05, H = 0xd3ccbf, K = M.CONCRETE;
      facing(S, q(x0, za), q(x1, za), q(x1, zb), q(x0, zb), up, H, K); facing(S, [x0, -0.55, za], [x0, -0.55, zb], q(x0, zb), q(x0, za), [-1, 0, 0], H, K); for (const [z, d] of [[za, -1], [zb, 1]]) facing(S, [x0, -0.55, z], [x1, -0.55, z], q(x1, z), q(x0, z), [0, 0, d], H, K);
      B.floors.quad(B.world(...q(x0, za)), B.world(...q(0.62, za)), B.world(...q(0.62, zb)), B.world(...q(x0, zb)), 0.3); }
    flat(0.3, z0, FRONT.x1, z1, FRONT.roof, ROOFING);
    // South end wall and the back toward the light well.
    shell(B, [0, z1], [FRONT.x1, z1], GROUND, FRONT.roof + 0.5, 0.3, { h: BRICK, m: M.BRICK }, null, [], { solid: false }); cap(0.2, z1 - 0.3, FRONT.x1, z1, FRONT.roof + 0.5);
    const E = new Face(S, FRONT.x1, 0, 45, 0, -1), cols = Array.from({ length: 9 }, (_, i) => 2.2 + i * 4.0), hb = [...windows(E, glass, cols.slice(0, 2), [[1.0, 2.7]], 0.95, r, 0xe0dacb), ...windows(E, glass, cols, [[4.6, 6.3], [8.0, 9.7]], 0.95, r, 0xe0dacb)]; E.wall(0, GROUND, 45 - LOBBY.z1, FRONT.roof + 0.45, 0, hb, tone(BRICK, 0.92), M.BRICK, 0.2); cap(FRONT.x1 - 0.3, LOBBY.z1, FRONT.x1, 45, FRONT.roof + 0.45); B.block([[FRONT.x1 - 0.3, LOBBY.z1], [FRONT.x1, LOBBY.z1], [FRONT.x1, 45], [FRONT.x1 - 0.3, 45]], FRONT.roof, FRONT.roof + 0.5);
    { const y = FRONT.roof, in1 = FRONT.x1 - 0.3; facing(S, [FRONT.x1, GROUND, WING.z1 - 0.1], [FRONT.x1, GROUND, z1], [FRONT.x1, y + 0.45, z1], [FRONT.x1, y + 0.45, WING.z1 - 0.1], [1, 0, 0], BRICK, M.BRICK); facing(S, [FRONT.x1, WING.roof - 0.1, 45], [FRONT.x1, WING.roof - 0.1, WING.z1 - 0.1], [FRONT.x1, y + 0.45, WING.z1 - 0.1], [FRONT.x1, y + 0.45, 45], [1, 0, 0], BRICK, M.BRICK); facing(S, [in1, y, z0], [in1, y, z1], [in1, y + 0.5, z1], [in1, y + 0.5, z0], [-1, 0, 0], BRICK, M.BRICK); facing(S, [0.3, y, z1 - 0.3], [FRONT.x1, y, z1 - 0.3], [FRONT.x1, y + 0.5, z1 - 0.3], [0.3, y + 0.5, z1 - 0.3], [0, 0, -1], BRICK, M.BRICK); facing(S, [0.3, y, z0 + 0.2], [FRONT.x1, y, z0 + 0.2], [FRONT.x1, y + 0.5, z0 + 0.2], [0.3, y + 0.5, z0 + 0.2], [0, 0, 1], BRICK, M.BRICK); cap(in1, 45, FRONT.x1, z1, y + 0.5); }
    for (const [x, z] of [[6, 14], [8, 26], [5, 38], [9, 50]]) { B.box(x, FRONT.roof + 0.7, z, 0.9, 1.4, 0.7, BRICK, M.BRICK); cap(x - 0.45, z - 0.35, x + 0.45, z + 0.35, FRONT.roof + 1.4); } for (const [x, z] of [[10, 18], [4, 31], [10, 43]]) B.box(x, FRONT.roof + 0.45, z, 1.5, 0.9, 1.2, 0xa7adaf, M.LOUVER);
  }

  // Wing at the south end, behind the shops.
  {
    const { x1, z1, roof } = WING, x0 = FRONT.x1 - 0.1, z0 = 44.9, wall = { h: tone(BRICK, 0.95), m: M.BRICK }, rows: [number, number][] = [[1.0, 2.7], [4.6, 6.3], [8.0, 9.7]];
    const side = (a: [number, number], b: [number, number], cols: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), F = new Face(S, a[0], 0, a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l); F.wall(0, GROUND, l, roof + 0.5, 0, windows(F, glass, Array.from({ length: cols }, (_, i) => (l * (i + 0.5)) / cols), rows, 0.95, r, 0xe0dacb), wall.h, wall.m, 0.2); };
    side([x1, z1], [x1, z0], 4); side([x1, z0], [x0, z0], 7); side([x0, z1], [x1, z1], 6);
    flat(x0, z0, x1, z1, roof, ROOFING); for (const [a, b, c, d] of [[x0, z0, x1, z0 + 0.25], [x0, z1 - 0.25, x1, z1], [x1 - 0.25, z0, x1, z1]]) { cap(a, b, c, d, roof + 0.5); S.box((a + c) / 2, roof + 0.25, (b + d) / 2, c - a - 0.02, 0.5, d - b - 0.02, tone(BRICK, 0.9), M.BRICK, 'tb'); B.block([[a, b], [c, b], [c, d], [a, d]], roof, roof + 0.55); }
    B.box(30, roof + 0.5, 51, 1.8, 1.0, 1.4, 0xa7adaf, M.LOUVER);
    // One-storey roof along the light well, so that nobody ends up at the bottom of it.
    const za = LOBBY.z1, zb = HALL.z1 - 0.04; S.box((FRONT.x1 + HALL.x0) / 2, 1.65, (za + zb) / 2, HALL.x0 - FRONT.x1 + 0.1, 4.8, zb - za, tone(BRICK, 0.9), M.BRICK, 'fkbtl'); flat(FRONT.x1, za, HALL.x0, zb, 4.05, ROOFING); facing(S, [FRONT.x1, 4, za], [HALL.x0, 4, za], [HALL.x0, LOBBY.roof + 0.5, za], [FRONT.x1, LOBBY.roof + 0.5, za], [0, 0, 1], tone(BUFF, 0.9), M.BRICK); facing(S, [FRONT.x1, LOBBY.roof, za - 0.25], [HALL.x0, LOBBY.roof, za - 0.25], [HALL.x0, LOBBY.roof + 0.5, za - 0.25], [FRONT.x1, LOBBY.roof + 0.5, za - 0.25], [0, 0, -1], tone(BUFF, 0.9), M.BRICK); cap(FRONT.x1, za - 0.25, HALL.x0, za, LOBBY.roof + 0.5); for (let z = 13; z < 36; z += 5.5) { S.box(15.1, 4.25, z, 1.3, 0.4, 2.4, 0x8b9195); S.box(15.1, 4.47, z, 1.1, 0.05, 2.2, 0x9fb0b4, M.GLASS); }
  }

  // Hall: tall brick box under a barrel roof.
  {
    const { x0, x1, z0, z1, eaves, crown } = HALL, h = tone(BUFF, 0.9), mid = (x0 + x1) / 2, half = (x1 - x0) / 2, n = 14, arc = (x: number) => eaves + (crown - eaves) * Math.sqrt(Math.max(0, 1 - ((x - mid) / (half + 0.3)) ** 2)), T = 0.32;
    const box = (a: [number, number], b: [number, number], top: number, v0 = GROUND) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), F = new Face(S, a[0], 0, a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l); F.rect(0, v0, l, top, 0, h, M.BRICK); const k = Math.round(l / 6); for (let i = 0; i <= k; i++) { const u = Math.max(0.3, Math.min(l - 0.3, (l * i) / k)); F.bar(u - 0.3, v0, u + 0.3, top - 0.6, 0, 0.12, tone(h, 0.94), M.BRICK); } F.bar(0, top - 0.6, l, top, 0, 0.14, tone(h, 0.94), M.BRICK); F.bar(0, top, l, top + 0.1, -0.1, 0.2, STONE); F.back(0, top - 0.4, l, top + 0.1, -0.1, h, M.BRICK); return F; };
    const wallTop = arc(x1) + 0.12; box([x1, z1], [x1, z0], wallTop); box([x0, LOBBY.z1], [x0, z1], wallTop); facing(S, [x0, LOBBY.roof - 0.1, z0], [x0, LOBBY.roof - 0.1, LOBBY.z1 + 0.1], [x0, wallTop + 0.1, LOBBY.z1 + 0.1], [x0, wallTop + 0.1, z0], [-1, 0, 0], h, M.BRICK); facing(S, [x0, wallTop + 0.1, z0], [x0 + 0.3, wallTop + 0.1, z0], [x0 + 0.3, wallTop + 0.1, LOBBY.z1 + 0.1], [x0, wallTop + 0.1, LOBBY.z1 + 0.1], up, STONE); facing(S, [x0, GROUND, 0], [x0, GROUND, z0], [x0, LOBBY.roof + 0.5, z0], [x0, LOBBY.roof + 0.5, 0], [1, 0, 0], h, M.BRICK);
    for (const [z, d] of [[z0, -1], [z1, 1]]) { for (let i = 0; i < n; i++) { const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n; facing(S, [a, GROUND, z], [b, GROUND, z], [b, arc(b) + 0.45, z], [a, arc(a) + 0.45, z], [0, 0, d], h, M.BRICK); facing(S, [a, arc(a), z - d * 0.3], [b, arc(b), z - d * 0.3], [b, arc(b) + 0.45, z - d * 0.3], [a, arc(a) + 0.45, z - d * 0.3], [0, 0, -d], h, M.BRICK); facing(S, [a, arc(a) + 0.45, z + d * 0.06], [b, arc(b) + 0.45, z + d * 0.06], [b, arc(b) + 0.45, z - d * 0.34], [a, arc(a) + 0.45, z - d * 0.34], up, STONE); facing(S, [a, arc(a) + 0.35, z + d * 0.06], [b, arc(b) + 0.35, z + d * 0.06], [b, arc(b) + 0.45, z + d * 0.06], [a, arc(a) + 0.45, z + d * 0.06], [0, 0, d], STONE); facing(S, [a, arc(a) + 0.35, z], [b, arc(b) + 0.35, z], [b, arc(b) + 0.35, z + d * 0.06], [a, arc(a) + 0.35, z + d * 0.06], [0, -1, 0], STONE); } }
    for (let i = 0; i < n; i++) { const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n, m = 6; for (let k = 0; k < m; k++) { const p = z0 + ((z1 - z0) * k) / m, q = z0 + ((z1 - z0) * (k + 1)) / m; facing(S, [a, arc(a), p], [b, arc(b), p], [b, arc(b), q], [a, arc(a), q], up, (i + k) % 2 ? 0xc3beb2 : 0xbbb5a8, M.CONCRETE); } const W = (x: number, y: number, z: number) => B.world(x, y, z); B.floors.quad(W(a, arc(a), z0), W(b, arc(b), z0), W(b, arc(b), z1), W(a, arc(a), z1), 0.35, 35); }
    // Solid walls, leaving the way in from the lobby open.
    B.block([[x1 - T, z0], [x1, z0], [x1, z1], [x1 - T, z1]], GROUND, wallTop); B.block([[x0, z1 - T], [x1, z1 - T], [x1, z1], [x0, z1]], GROUND, crown); B.block([[x0, z0], [x1, z0], [x1, z0 + T], [x0, z0 + T]], GROUND, crown); B.block([[x0, LOBBY.z1 - 0.1], [x0 + T, LOBBY.z1 - 0.1], [x0 + T, z1], [x0, z1]], GROUND, wallTop);
    for (const [x, z] of [[22.3, 9.8], [30.9, 9.8], [23.6, 26.5], [30.8, 26.5]]) { const y = arc(x); B.box(x, y + 0.55, z, 1.7, 1.5, 1.9, 0xa7adaf, M.LOUVER); }
    // Way out into the alley.
    const F = new Face(S, x1, 0, z1, 0, -1); for (const u of [3.2, 28]) { F.bar(u - 1.0, -0.3, u + 1.0, 2.2, 0, 0.05, 0x5a2a22); F.bar(u - 0.02, -0.3, u + 0.02, 2.2, 0.05, 0.06, 0x2a1410); F.bar(u - 1.12, 2.2, u + 1.12, 2.4, 0, 0.12, STONE); }
  }

  // Lobby block behind the front.
  { const F = new Face(S, LOBBY.x1, 0, 0, -1, 0); F.rect(0, GROUND, LOBBY.x1, LOBBY.roof + 0.5, 0, tone(BUFF, 0.9), M.BRICK); flat(0.35, 0, LOBBY.x1, LOBBY.z1, LOBBY.roof, ROOFING, false); cap(0.35, 0, LOBBY.x1, 0.28, LOBBY.roof + 0.5); S.box(8.4, LOBBY.roof + 0.25, 0.28, 16, 0.5, 0.02, tone(BUFF, 0.85), M.BRICK); B.block([[0, 0], [LOBBY.x1, 0], [LOBBY.x1, 0.3], [0, 0.3]], GROUND, LOBBY.roof + 0.55); B.block([[0, LOBBY.z1 - 0.3], [LOBBY.x1, LOBBY.z1 - 0.3], [LOBBY.x1, LOBBY.z1], [0, LOBBY.z1]], GROUND, LOBBY.roof); B.block([[0.3, 0], [LOBBY.x1, 0], [LOBBY.x1, LOBBY.z1], [0.3, LOBBY.z1]], LOBBY.roof - 0.4, LOBBY.roof); facing(S, [0.35, LOBBY.roof - 0.1, FRONT.z0], [FRONT.x1, LOBBY.roof - 0.1, FRONT.z0], [FRONT.x1, FRONT.roof + 0.45, FRONT.z0], [0.35, FRONT.roof + 0.45, FRONT.z0], [0, 0, -1], BRICK, M.BRICK); cap(0.35, FRONT.z0, FRONT.x1, FRONT.z0 + 0.25, FRONT.roof + 0.45); }
}

/** The theatre's own front: buff brick between terra cotta piers, a great arched window, a Spanish gable, the marquee
 *  and the tall sign. Gives the bulbs and the reader boards. */
export function theatre(B: Builder, glass: Shape, art: Prints, board: Board): THREE.Object3D[] {
  const S = B.draw, bulbs = new Bulbs(), F = new Face(S, BAY, 0, 0, 0, 1), G = new Face(glass, BAY, 0, 0, 0, 1), L = 8.2, c = L / 2, o = -0.05, up: P3 = [0, 1, 0];
  const gate: Hole = { u0: 0.75, u1: 7.45, v0: GROUND, v1: 3.2 }, R = 2.45, spring = 8.3;
  F.wall(o, GROUND, L, 6.1, 0, [gate], BUFF, M.BRICK); F.wall(o, 6.1, L, 12.4, 0, [{ u0: c - R, u1: c + R, v0: 6.3, v1: spring, arch: true }], BUFF, M.BRICK, 0.5, TERRA);
  // Great window: three lights and a fan over them.
  G.rect(c - R, 6.3, c + R, spring, -0.45, 0xe8b468); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI, b = ((i + 1) / 16) * Math.PI; G.S.quad(G.p(c, spring, -0.45), G.p(c + Math.cos(a) * R, spring + Math.sin(a) * R, -0.45), G.p(c + Math.cos(b) * R, spring + Math.sin(b) * R, -0.45), G.p(c, spring, -0.45), i % 2 ? 0xe8b468 : 0xc98a4a); }
  for (const u of [-0.82, 0.82]) { F.bar(c + u - 0.1, 6.3, c + u + 0.1, spring, -0.45, -0.12, TERRA); } F.bar(c - R, spring - 0.12, c + R, spring + 0.12, -0.45, -0.1, TERRA); for (const u of [-1.63, 0, 1.63]) F.bar(c + u - 0.03, 6.3, c + u + 0.03, spring, -0.45, -0.36, 0x3a3029); for (const v of [7.0, 7.65]) F.bar(c - R, v - 0.03, c + R, v + 0.03, -0.45, -0.37, 0x3a3029);
  F.ring(c, spring, 0.85, 0.98, -0.45, -0.3, TERRA, 0, 0, 0.5, 14); for (let i = 1; i < 6; i++) { const a = (i / 6) * Math.PI, p = (q: number, d: number) => F.p(c + Math.cos(a) * q, spring + Math.sin(a) * q, d); S.beam(p(0.95, -0.38), p(R, -0.38), 0.08, TERRA); }
  F.ring(c, spring, R, R + 0.42, 0, 0.14, TERRA, 0, 0, 0.5, 22); F.ring(c, spring, R + 0.14, R + 0.28, 0.14, 0.2, tone(TERRA, 0.86), 0, 0, 0.5, 22); for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI; F.ring(c + Math.cos(a) * (R + 0.21), spring + Math.sin(a) * (R + 0.21), 0, 0.085, 0.14, 0.24, TERRA, 0, 0, 1, 7); }
  for (const s of [1, -1]) { F.bar(c + s * (R + 0.21) - 0.21, 6.15, c + s * (R + 0.21) + 0.21, spring, 0, 0.14, TERRA); F.bar(c + s * (R + 0.21) - 0.28, spring - 0.16, c + s * (R + 0.21) + 0.28, spring + 0.06, 0, 0.24, TERRA); } F.bar(c - R - 0.6, 6.02, c + R + 0.6, 6.28, 0, 0.26, TERRA);
  // Corner piers: ribs, bands, caps with urns.
  for (const [a, b] of [[o - 0.03, 1.15], [L - 1.2, L + 0.03]]) { const m = (a + b) / 2; F.bar(a, 5.9, b, 14.3, -0.93, 0.26, TERRA, M.STONE); for (const k of [-0.32, 0, 0.32]) F.bar(m + k - 0.07, 6.6, m + k + 0.07, 13.0, 0.26, 0.34, tone(TERRA, 0.93)); for (const v of [6.35, 9.4, 13.1]) F.bar(a - 0.03, v, b + 0.03, v + 0.18, 0.2, 0.38, TERRA); F.bar(a - 0.1, 14.3, b + 0.1, 14.56, -1.0, 0.42, TERRA); F.back(a, LOBBY.roof - 0.1, b, 14.3, -0.93, TERRA, M.STONE); F.back(a - 0.1, 14.3, b + 0.1, 14.56, -1.0, TERRA); const q = F.p(m, 0, -0.3); S.tube([[q[0], 14.56, q[2]], [q[0], 14.72, q[2]], [q[0], 15.05, q[2]], [q[0], 15.35, q[2]], [q[0], 15.5, q[2]], [q[0], 15.72, q[2]]], [0.3, 0.13, 0.34, 0.24, 0.12, 0.02], 10, TERRA); F.ring(m, 13.62, 0, 0.24, 0.26, 0.36, tone(TERRA, 0.9), 0, 0, 1, 8); }
  // Frieze with the name, gable with a round window.
  F.bar(1.15, 11.35, L - 1.2, 11.5, 0, 0.2, TERRA); F.bar(1.15, 12.3, L - 1.2, 12.5, 0, 0.26, TERRA); F.bar(1.15, 11.5, L - 1.2, 12.3, 0, 0.06, tone(TERRA, 0.95)); art.on(F, art.paint(700, 92, (q, w, h) => { q.fillStyle = '#ddd0b3'; q.fillRect(-4, -4, w + 8, h + 8); words(q, 'MUSIC BOX THEATRE', w / 2 + 2, h / 2 + 2, w * 0.9, h * 0.72, '#fffaf0', 700, 'Georgia, serif'); words(q, 'MUSIC BOX THEATRE', w / 2, h / 2, w * 0.9, h * 0.72, '#8a6a48', 700, 'Georgia, serif'); }), 1.35, 11.56, L - 1.4, 12.24, 0.07);
  const H: number[][] = [[2.97, 12.5], [2.97, 13.1], [2.75, 13.42], [2.35, 13.5], [2.2, 13.95], [1.95, 14.35], [1.5, 14.5], [1.4, 15.05], [1.15, 15.5], [0.72, 15.68], [0.6, 16.15], [0.3, 16.5], [0, 16.62]];
  gable(F, c, H, 0, -0.7, BUFF, 0.16, TERRA);
  F.ring(c, 14.0, 0.5, 0.78, 0, 0.16, TERRA, 0, 0, 1, 20); G.disc(c, 14.0, 0.5, 0.03, 18, 0xe8b468); for (const k of [0, 1]) F.bar(c - (k ? 0.5 : 0.03), 14.0 - (k ? 0.03 : 0.5), c + (k ? 0.5 : 0.03), 14.0 + (k ? 0.03 : 0.5), 0.03, 0.07, TERRA); for (const s of [1, -1]) { F.ring(c + s * 1.65, 13.35, 0, 0.3, 0, 0.12, TERRA, 0, 0, 1, 10); F.ring(c + s * 1.65, 13.35, 0, 0.12, 0.12, 0.18, tone(TERRA, 0.85), 0, 0, 1, 8); }
  { const q = F.p(c, 0, -0.3); S.tube([[q[0], 16.6, q[2]], [q[0], 16.8, q[2]], [q[0], 17.05, q[2]], [q[0], 17.3, q[2]]], [0.16, 0.1, 0.2, 0.02], 9, TERRA); }
  // Back of the tall front, seen from the roofs and the alley; and its sides.
  facing(S, [0.35, LOBBY.roof - 0.1, o], [0.35, LOBBY.roof - 0.1, L], [0.35, 12.5, L], [0.35, 12.5, o], [1, 0, 0], BUFF, M.BRICK); facing(S, [BAY, 12.5, 1.1], [BAY, 12.5, L - 1.1], [0.35, 12.5, L - 1.1], [0.35, 12.5, 1.1], up, STONE);
  for (const [z, d] of [[o, -1], [L, 1]]) { facing(S, [BAY, GROUND, z], [0.35, GROUND, z], [0.35, 12.5, z], [BAY, 12.5, z], [0, 0, d], BUFF, M.BRICK); }
  B.block([[BAY, o], [0.35, o], [0.35, 0.75], [BAY, 0.75]], GROUND, 14.5); B.block([[BAY, L - 0.75], [0.35, L - 0.75], [0.35, L], [BAY, L]], GROUND, 14.5); B.block([[BAY, 0.7], [0.35, 0.7], [0.35, L - 0.7], [BAY, L - 0.7]], 3.2, 12.5); B.block([[BAY, c - 2.4], [0.15, c - 2.4], [0.15, c + 2.4], [BAY, c + 2.4]], 12.5, 14.5); B.block([[BAY, c - 1.2], [0.15, c - 1.2], [0.15, c + 1.2], [BAY, c + 1.2]], 14.5, 16.4);

  // Marquee.
  const { x0, x1, z0, z1, y0, deck, y1 } = CANOPY, t = 0.24, rim = NAVY;
  S.box((x0 + x1) / 2, y0 + 0.06, (z0 + z1) / 2, x1 - x0 - 0.02, 0.1, z1 - z0 - 0.02, 0xf4ead2, 0, 'tfkrl'); facing(S, [x0 + t, deck, z0 + t], [x1, deck, z0 + t], [x1, deck, z1 - t], [x0 + t, deck, z1 - t], up, 0x8d8a82, M.CONCRETE); B.block([[x0, z0], [x1 + 0.02, z0], [x1 + 0.02, z1], [x0, z1]], y0, deck); for (const q of [[[x0, z0], [x1, z0], [x1, z0 + t], [x0, z0 + t]], [[x0, z1 - t], [x1, z1 - t], [x1, z1], [x0, z1]], [[x0, z0], [x0 + t, z0], [x0 + t, z1], [x0, z1]]] as [number, number][][]) B.block(q, deck, y1);
  const sides: { f: Face; w: number; front: boolean }[] = [{ f: new Face(S, x0, 0, z0, 0, 1), w: z1 - z0, front: true }, { f: new Face(S, x1, 0, z0, -1, 0), w: x1 - x0, front: false }, { f: new Face(S, x0, 0, z1, 1, 0), w: x1 - x0, front: false }], quads: { p: P3[]; uv: number[] }[] = [];
  for (const { f, w, front } of sides) {
    f.bar(0, y0, w, y1, -t, 0, rim, 0, 'flr'); f.back(0, deck - 0.05, w, y1, -t, rim); f.rect(0, y0, w, y0 + 0.34, 0, rim); f.rect(0, y1 - 0.86, w, y1, 0, rim); f.rect(0, y0 + 0.34, w, y1 - 0.86, 0, 0xf4ead2);
    // Red and cream mouldings around the reader board, tubes along them.
    for (const v of [y0 + 0.3, y1 - 0.9]) { f.bar(-0.02, v, w + 0.02, v + 0.09, 0, 0.1, RED); rod(S, [f.p(0.05, v + 0.045, 0.13), f.p(w - 0.05, v + 0.045, 0.13)], 0.02, 0xff4a30, M.SIGN); } f.bar(-0.06, y1, w + 0.06, y1 + 0.1, -t - 0.04, 0.1, 0xd8a941, M.GLOSS); f.bar(-0.06, y0 - 0.05, w + 0.06, y0 + 0.03, -t, 0.08, 0xd8a941, M.GLOSS); rod(S, [f.p(0.05, y0 + 0.24, 0.05), f.p(w - 0.05, y0 + 0.24, 0.05)], 0.016, 0x5ad0ff, M.SIGN);
    bulbs.row(f.p(0.05, y1 + 0.05, 0.13), f.p(w - 0.05, y1 + 0.05, 0.13), 0.29); bulbs.row(f.p(0.05, y0 + 0.13, 0.05), f.p(w - 0.05, y0 + 0.13, 0.05), 0.29);
    if (front) { quads.push({ p: [f.p(0.12, y0 + 0.44, 0.02), f.p(w - 0.12, y0 + 0.44, 0.02), f.p(w - 0.12, y1 - 0.95, 0.02), f.p(0.12, y1 - 0.95, 0.02)], uv: Board.FRONT }); const h = 0.52, lw = 0.4, gap = 0.62, total = 8.6 * gap; 'MUSIC BOX'.split('').forEach((ch, i) => { if (ch !== ' ') neon(f, ch, w / 2 - total / 2 + i * gap, y1 - 0.7, lw, h, 0.03); }); }
    else { const m = (y0 + 0.44 + y1 - 0.95) / 2; quads.push({ p: [f.p(0.08, m + 0.02, 0.02), f.p(w - 0.08, m + 0.02, 0.02), f.p(w - 0.08, y1 - 0.95, 0.02), f.p(0.08, y1 - 0.95, 0.02)], uv: Board.NAME }, { p: [f.p(0.08, y0 + 0.44, 0.02), f.p(w - 0.08, y0 + 0.44, 0.02), f.p(w - 0.08, m - 0.02, 0.02), f.p(0.08, m - 0.02, 0.02)], uv: Board.TIME }); rod(S, [f.p(0.4, y1 - 0.45, 0.05), f.p(w - 0.4, y1 - 0.45, 0.05)], 0.02, 0xff4a30, M.SIGN); rod(S, [f.p(0.7, y1 - 0.32, 0.05), f.p(w - 0.7, y1 - 0.32, 0.05)], 0.02, 0x5ad0ff, M.SIGN); rod(S, [f.p(0.7, y1 - 0.58, 0.05), f.p(w - 0.7, y1 - 0.58, 0.05)], 0.02, 0x5ad0ff, M.SIGN); }
  }
  // Crest in the middle of the front edge, and lamps under the canopy.
  { const f = sides[0].f, m = (z1 - z0) / 2; f.slab([[m - 1.1, y1 + 0.08], [m + 1.1, y1 + 0.08], [m + 0.8, y1 + 0.36], [m + 0.42, y1 + 0.42], [m, y1 + 0.72], [m - 0.42, y1 + 0.42], [m - 0.8, y1 + 0.36]], -0.16, 0.06, rim); f.ring(m, y1 + 0.33, 0.12, 0.2, 0.06, 0.1, 0xd8a941, M.GLOSS, 0, 1, 14); bulbs.put(...(f.p(m, y1 + 0.33, 0.1) as [number, number, number]), 0.07); }
  for (let i = 0; i < 6; i++) for (let k = 0; k < 11; k++) bulbs.globe(x0 + 0.5 + i * 0.6, y0 + 0.01, z0 + 0.45 + k * 0.77, 0.075, i + k);
  for (const u of [1.0, 7.2]) rod(S, [[x0 + 0.5, y1 - 0.1, u], [BAY, 9.2, u]], 0.028, 0x2b3338, 0, 5);
  const g = new THREE.BufferGeometry(), pos: number[] = [], uv: number[] = [], nrm: number[] = [], idx: number[] = [];
  quads.forEach(({ p, uv: q }, i) => { p.forEach((v) => pos.push(...v)); uv.push(q[0], q[1], q[2], q[1], q[2], q[3], q[0], q[3]); const n = i === 0 ? [-1, 0, 0] : i < 3 ? [0, 0, -1] : [0, 0, 1]; for (let k = 0; k < 4; k++) nrm.push(...n); const k = i * 4; idx.push(k, k + 1, k + 2, k, k + 2, k + 3); });
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const mat = decalMaterial(board.map, 0.8); mat.userData.own = true;

  // Blade sign: eight letters one above the other, taller than the building.
  const bx0 = -2.6, bx1 = -0.85, bz = 7.85, th = 0.42, s0 = 8.0, s1 = 19.35, w = bx1 - bx0;
  S.box((bx0 + bx1) / 2, (s0 + s1) / 2, bz, w, s1 - s0, th, NAVY, 0, 'tb'); for (const [y, k] of [[s1, 0], [s1 + 0.32, 0.28], [s1 + 0.6, 0.55]]) S.box((bx0 + bx1) / 2, y + 0.16, bz, w - k * 1.6, 0.32, th - k * 0.2, y === s1 ? RED : NAVY); S.tube([[bx1 - w / 2, s1 + 0.9, bz], [bx1 - w / 2, s1 + 1.02, bz], [bx1 - w / 2, s1 + 1.22, bz]], [0.08, 0.16, 0.02], 9, 0xd8a941, M.GLOSS);
  for (let i = 0; i < 3; i++) S.box((bx0 + bx1) / 2 + 0.18 * i, s0 - 0.14 - i * 0.28, bz, w - i * 0.42, 0.28, th - i * 0.06, i === 1 ? RED : NAVY);
  B.block([[bx0, bz - th / 2], [bx1, bz - th / 2], [bx1, bz + th / 2], [bx0, bz + th / 2]], s0 - 0.8, s1 + 0.9);
  for (const y of [9.0, 12.2, 15.4, 18.0]) S.beam([bx1 - 0.05, y, bz], [y < 14.5 ? BAY : -0.2, Math.min(y, 14.2) - (y > 14.5 ? 0.4 : 0), bz], 0.09, 0x2b3338);
  for (const s of [1, -1]) {
    const f = s > 0 ? new Face(S, bx0, 0, bz + th / 2, 1, 0) : new Face(S, bx1, 0, bz - th / 2, -1, 0), lh = 1.02, step = 1.27, word = 'MUSIC BOX';
    for (const e of [0.03, w - 0.13]) f.bar(e, s0 + 0.05, e + 0.1, s1 - 0.05, 0, 0.05, 0xd8a941, M.GLOSS); f.bar(0.03, s0 + 0.05, w - 0.03, s0 + 0.15, 0, 0.05, 0xd8a941, M.GLOSS); f.bar(0.03, s1 - 0.15, w - 0.03, s1 - 0.05, 0, 0.05, 0xd8a941, M.GLOSS);
    let y = s1 - 0.32 - lh; for (const ch of word) { if (ch === ' ') { y -= 0.52; continue; } neon(f, ch, w / 2 - 0.43, y, 0.86, lh, 0.02); y -= step; }
    for (const u of [0.08, w - 0.08]) bulbs.row(f.p(u, s1 - 0.1, 0.09), f.p(u, s0 + 0.1, 0.09), 0.34, 0.045);
  }
  return [bulbs.mesh(), new THREE.Mesh(g, mat)];
}
