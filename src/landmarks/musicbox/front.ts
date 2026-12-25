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

const BUFF = 0xb09072, BRICK = 0xd0b07a, TERRA = 0xe3d1b6, STONE = 0xdfd2b6, GREEN = 0x1f4a3c, IRON = 0x25282b, TILES = 0x3d7255, ROOFING = 0xb9b3a6;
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
function neon(F: Face, ch: string, u: number, v: number, w: number, h: number, d: number, fat = 0.115) {
  for (const line of GLYPH[ch] ?? []) {
    const p = (q: number[], e: number) => F.p(u + q[0] * w, v + q[1] * h, d + e), t = w * fat;
    for (let i = 0; i + 1 < line.length; i++) { const a = line[i], b = line[i + 1], dx = (b[0] - a[0]) * w, dy = (b[1] - a[1]) * h, l = Math.hypot(dx, dy) || 1, ox = (-dy / l) * t, oy = (dx / l) * t, ex = (dx / l) * t * 0.6, ey = (dy / l) * t * 0.6, U = (q: number[], s: number, k: number): P3 => F.p(u + q[0] * w + ox * s + ex * k, v + q[1] * h + oy * s + ey * k, d); F.S.quad(U(a, -1, -1), U(b, -1, 1), U(b, 1, 1), U(a, 1, -1), 0xc75640); }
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
  constructor() { this.map = paint(1024, 512, () => {}); this.c = (this.map.image as HTMLCanvasElement).getContext('2d')!; this.tick(new Date()); }
  /** Shows start every quarter of an hour, Chicago time. */
  tick(now: Date) {
    const q = 15 * 60000, next = clockText(new Date(Math.floor(now.getTime() / q) * q + q));
    if (next === this.next) return;
    this.next = next;
    // Three rails of movable letters on each panel, some of them red.
    const { c } = this, panel = (x: number, y: number, rows: [string, string?][]) => {
      c.fillStyle = '#f7eed6'; c.fillRect(x, y, 504, 248); c.fillStyle = '#cfc2a0'; for (const v of [80, 164]) c.fillRect(x, y + v, 504, 5);
      rows.forEach(([t, col = '#17130f'], i) => { c.save(); c.translate(x + 252, y + 42 + i * 83); words(c, t, 0, 0, 450, 70, col, 700, "'Big Shoulders Variable', Impact, sans-serif"); c.restore(); });
    };
    const [one, two] = this.other ? this.other.slice(1) : TITLE.split(/ (?=AT )/);
    panel(0, 0, [['NOW SHOWING', '#b3231c'], [one], [two ?? '']]); panel(520, 0, [['NEXT SHOW', '#b3231c'], [next], ['ORGAN PLAYS FIRST']]); panel(0, 264, [[one], [two ?? ''], [next, '#b3231c']]);
    this.map.needsUpdate = true;
  }
  /** Parts of the sheet: left and right of the name, and the one for the sides. */
  static readonly LEFT = [0, 1 - 248 / 512, 504 / 1024, 1]; static readonly RIGHT = [520 / 1024, 1 - 248 / 512, 1, 1]; static readonly SIDE = [0, 0, 504 / 1024, 1 - 264 / 512];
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
function gable(F: Face, c: number, H: number[][], d1: number, d0: number, h: number, rim: number, stone = STONE, code: number = M.BRICK) {
  for (let i = 0; i + 1 < H.length; i++) {
    const [a, ya] = H[i], [b, yb] = H[i + 1];
    if (yb - ya < 0.001) continue;
    F.S.quad(F.p(c - a, ya, d1), F.p(c + a, ya, d1), F.p(c + b, yb, d1), F.p(c - b, yb, d1), h, code); F.S.quad(F.p(c + a, ya, d0), F.p(c - a, ya, d0), F.p(c - b, yb, d0), F.p(c + b, yb, d0), h, code);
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
    const F = new Face(S, 0, 0, 0, 0, 1), G = new Face(glass, 0, 0, 0, 0, 1), z0 = FRONT.z0 + 0.05, z1 = FRONT.z1, n = 6, L = (z1 - z0) / n, top = 10.95, holes: Hole[] = [], upper: number[] = [];
    for (let i = 0; i < n; i++) upper.push(...[0.16, 0.36, 0.64, 0.84].map((k) => z0 + L * (i + k)));
    holes.push(...windows(F, glass, upper, [[5.35, 7.2], [8.35, 10.15]], 1.05, r, 0x2b3a35));
    const shops: Hole[] = [], SIGNS: [string, string, string, number][] = [['THIRD SCREEN', '#1d2023', '#f1e0b4', 0x2a2d30], ['MUSIC BOX', '#1d2023', '#f1e0b4', 0x2a2d30], ['VIDEO', '#2f4f46', '#f4ead2', 0x2f4f46], ['DESSERTS', '#f2e6c8', '#3a2a1c', 0x7a4a2c], ['BOUTIQUE', '#f4f1ea', '#1f3f78', 0x1f3f78], ['EMPANADAS', '#c9562c', '#fdf0d8', 0xc9562c]];
    for (let i = 0; i < n; i++) {
      const a = z0 + L * i + 0.42, b = z0 + L * (i + 1) - 0.42, door = i % 2 ? b - 1.35 : a + 0.3, c = SIGNS[i];
      shops.push({ u0: a, u1: b, v0: -0.2, v1: 3.35 });
      // Front set back a little: panel below, glass, transom, door.
      const g0 = i % 2 ? a : door + 1.17, g1 = i % 2 ? door - 0.12 : b; F.bar(g0, -0.45, g1, 0.42, -0.4, -0.22, tone(c[3], 0.8)); F.bar(g0, 0.42, g1, 0.5, -0.4, -0.16, 0xe9e0cc); G.rect(g0, 0.5, g1, 2.55, -0.32, 0xc89a58); G.rect(a, 2.68, b, 3.3, -0.32, 0x9a7440); F.bar(a, 2.55, b, 2.68, -0.62, -0.24, 0x2f2a26); for (const [p, q] of i % 2 ? [[door + 1.17, b]] : [[a, door - 0.12]]) F.rect(p, -0.45, q, 2.55, -0.3, 0xe9e0cc);
      const m = Math.max(2, Math.round((g1 - g0) / 1.7)); for (let k = 0; k <= m; k++) F.bar(g0 + ((g1 - g0) * k) / m - 0.03, 0.5, g0 + ((g1 - g0) * k) / m + 0.03, 3.3, -0.36, -0.25, 0x2f2a26);
      F.bar(door, -0.45, door + 1.05, 2.55, -0.62, -0.5, 0x2f2a26); F.bar(door + 0.08, -0.12, door + 0.97, 2.4, -0.5, -0.46, c[3]); G.rect(door + 0.2, 0.75, door + 0.85, 2.2, -0.445, 0xc89a58); F.bar(door + 0.86, 0.85, door + 0.9, 1.15, -0.46, -0.4, 0xd8b24a); for (const e of [door - 0.12, door + 1.05]) F.bar(e, -0.45, e + 0.12, 2.55, -0.5, -0.22, 0xe9e0cc); F.bar(a, -0.45, b, -0.1, -0.66, -0.01, 0xb7b0a2, M.CONCRETE);
      // The two shops next to the theatre became its third hall in June 2026: posters on a dark wall behind the glass. How it looks from the street is guessed.
      if (i < 2) { F.rect(g0, 0.5, g1, 2.55, -0.317, 0x1b1a1c); const m3 = 3; for (let k = 0; k < m3; k++) { const c0 = g0 + ((g1 - g0) * (k + 0.5)) / m3, w = 0.98, tint = [[0x7a2f2a, 0xf0c65a], [0x23405c, 0xe9dfc8], [0x2f5a45, 0xf2a35a], [0x4a2f5c, 0xe6d7f0], [0x8a5a24, 0xfbeecb], [0x20242a, 0xd8524a]][i * 3 + k]; F.bar(c0 - w / 2 - 0.05, 0.74, c0 + w / 2 + 0.05, 2.36, -0.316, -0.305, 0xb08a48); F.rect(c0 - w / 2, 0.79, c0 + w / 2, 2.31, -0.303, tint[0]); if (k === 0) F.ring(c0, 1.72, 0, 0.27, -0.302, -0.298, tint[1], 0, 0, 1, 14); else if (k === 1) for (let e = 0; e < 5; e++) F.rect(c0 - 0.34 + e * 0.15, 1.3, c0 - 0.25 + e * 0.15, 1.4 + e * 0.13, -0.301, tint[1]); else for (let e = 0; e < 5; e++) F.rect(c0 - 0.36 + e * 0.07, 1.3 + e * 0.13, c0 + 0.36 - e * 0.07, 1.4 + e * 0.13, -0.301, tint[1]); for (const [y, u] of [[1.02, 0.36], [0.91, 0.24]]) F.rect(c0 - u, y, c0 + u, y + 0.05, -0.301, tint[1]); } }
      else for (let k = 0; k < 11; k++) { const u = g0 + 0.3 + r() * (g1 - g0 - 0.6), h = 0.12 + r() * 0.3; F.bar(u, 0.52, u + 0.16 + r() * 0.2, 0.52 + h, -0.319, -0.3175 + k * 0.0018, [0xd8b36a, 0xa5483a, 0x5a7d8a, 0xe6dcc6, c[3]][Math.floor(r() * 5)]); }
      F.bar(a, 3.42, b, 4.12, 0, 0.12, tone(c[3], 0.75)); art.on(F, art.paint(330, 46, (q, w, h) => { q.fillStyle = c[1]; q.fillRect(-4, -4, w + 8, h + 8); words(q, c[0], w / 2, h / 2, w * 0.8, h * 0.86, c[2], 800); }), a + 0.06, 3.48, b - 0.06, 4.06, 0.13);
      if (i && i % 3 !== 1) for (let k = 0, m2 = 14; k < m2; k++) { const u = a + ((b - a) * k) / m2, v = a + ((b - a) * (k + 1)) / m2, h = k % 2 ? 0xf4ecd8 : c[3]; facing(B.thin, F.p(u, 2.62, 1.05), F.p(v, 2.62, 1.05), F.p(v, 3.36, 0.03), F.p(u, 3.36, 0.03), [-0.6, 1, 0], h, M.FABRIC); facing(B.thin, F.p(u, 2.42, 1.05), F.p(v, 2.42, 1.05), F.p(v, 2.62, 1.05), F.p(u, 2.62, 1.05), [-1, 0, 0], h, M.FABRIC); }
    }
    F.wall(z0, GROUND, z1, 4.35, 0, shops, BRICK, M.BRICK, 0.62, tone(STONE, 0.9)); F.wall(z0, 4.35, z1, top, 0, holes, BRICK, M.BRICK, 0.2, tone(BRICK, 0.8));
    F.bar(z0, 4.22, z1, 4.45, 0, 0.16, STONE); F.bar(z0, 7.85, z1, 7.98, 0, 0.05, STONE);
    // A stone cornice, a mansard of green tiles behind it, and small curved gables with finials in between.
    F.bar(z0, 10.72, z1, 10.95, 0, 0.2, STONE); for (let i = 0; i < 74; i++) { const u = z0 + ((z1 - z0) * (i + 0.5)) / 74; F.bar(u - 0.13, 10.5, u + 0.13, 10.72, 0, 0.14, STONE, 0, 't'); }
    { const m = 12, v0 = 10.95, v1 = 12.5, d0 = 0.14, d1 = -0.95; for (let i = 0; i < m; i++) { const a = z0 + ((z1 - z0) * i) / m, b = z0 + ((z1 - z0) * (i + 1)) / m; S.quad(F.p(a, v0, d0), F.p(b, v0, d0), F.p(b, v1, d1), F.p(a, v1, d1), i % 2 ? TILES : tone(TILES, 0.95), M.TILE); }
      F.bar(z0, v1 - 0.06, z1, v1 + 0.1, d1 - 0.16, d1 + 0.12, tone(TILES, 0.8)); facing(S, [1.1, FRONT.roof, z0], [1.1, FRONT.roof, z1], [1.1, v1, z1], [1.1, v1, z0], [1, 0, 0], BRICK, M.BRICK); for (const [z, d] of [[z0, -1], [z1, 1]]) facing(S, [-0.14, v0 - 0.1, z], [1.1, v0 - 0.1, z], [1.1, v1, z], [0.95, v1, z], [0, 0, d], BRICK, M.BRICK); }
    for (let k = 0; k < 4; k++) {
      const c = z0 + L * (0.5 + (k * 5) / 3), H = [[2.35, 10.9], [2.35, 11.85], [2.02, 11.95], [1.78, 12.28], [1.3, 12.4], [1.12, 12.88], [0.66, 13.02], [0.5, 13.34], [0, 13.45]]; gable(F, c, H, 0.1, -0.35, 0xc2baa8, 0.08, STONE, M.CONCRETE); F.ring(c, 12.2, 0, 0.3, 0.1, 0.18, STONE, M.CONCRETE, 0, 1, 8); F.bar(c - 1.6, 11.12, c + 1.6, 11.24, 0.1, 0.17, STONE);
      for (const [e, v] of [[0, 13.5], [-2.2, 11.9], [2.2, 11.9]]) { const P = (h: number): P3 => F.p(c + e, v + h, -0.1); S.tube([P(0), P(0.16), P(0.36), P(0.5), P(0.86)], [0.13, 0.05, 0.15, 0.07, 0.015], 7, 0xa65a40); }
    }
    B.block([[0, z0], [1.1, z0], [1.1, z1], [0, z1]], FRONT.roof, 12.5);
    for (let i = 1; i < n; i++) { const u = z0 + L * i; F.bar(u - 0.3, 4.45, u + 0.3, 10.5, 0, 0.07, tone(BRICK, 0.94), M.BRICK); }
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

/** The theatre's own front, all in cream terra cotta: a curved gable with a lattice, a tall arched window of green glass between two narrow ones, little
 *  turrets on the piers; the green marquee; and the open steel tower with its red letters. Gives the bulbs and the reader boards. */
export function theatre(B: Builder, board: Board): THREE.Object3D[] {
  const S = B.draw, bulbs = new Bulbs(), F = new Face(S, BAY, 0, 0, 0, 1), L = 8.2, c = L / 2, o = -0.05, up: P3 = [0, 1, 0], pale = tone(TERRA, 1.06), dim = tone(TERRA, 0.86), CUT = M.CONCRETE;
  const gate: Hole = { u0: 0.75, u1: 7.45, v0: GROUND, v1: 3.2 }, R = 1.2, spring = 11.35, sill = 6.0, Q = 2.12, q = 0.42;
  F.wall(o, GROUND, L, sill, 0, [gate], TERRA, CUT); F.wall(o, sill, L, 12.7, 0, [{ u0: c - R, u1: c + R, v0: sill + 0.05, v1: spring, arch: true }, { u0: c - Q - q, u1: c - Q + q, v0: sill + 0.05, v1: 10.6 }, { u0: c + Q - q, u1: c + Q + q, v0: sill + 0.05, v1: 10.6 }], TERRA, CUT, 0.36, dim);
  // Green glass in dark bars, a shield where the arch closes, twisted columns between the lights.
  { const g = 0x4f8c79, bar = 0x213f37, d = -0.34, lit = M.GLASS, N = 10; F.rect(c - R, sill, c + R, spring, d, g, lit); for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI, b = ((i + 1) / N) * Math.PI, P = (t: number) => F.p(c + Math.cos(t) * R, spring + Math.sin(t) * R, d); S.quad(F.p(c, spring, d), P(a), P(b), F.p(c, spring, d), g, lit); }
    for (const s of [1, -1]) F.rect(c + s * Q - q, sill, c + s * Q + q, 10.6, d, tone(g, 0.94), lit);
    for (const u of [-0.6, 0, 0.6]) F.bar(c + u - 0.025, sill, c + u + 0.025, spring + Math.sqrt(R * R - u * u), d, d + 0.06, bar, 0, 'tb'); for (const s of [1, -1]) F.bar(c + s * Q - 0.022, sill, c + s * Q + 0.022, 10.6, d, d + 0.06, bar, 0, 'tb'); for (let i = 0; i < 9; i++) { const v = sill + 0.6 + i * 0.62; F.bar(c - R, v, c + R, v + 0.05, d, d + 0.06, bar, 0, 'lr'); if (v < 10.4) for (const s of [1, -1]) F.bar(c + s * Q - q, v, c + s * Q + q, v + 0.05, d, d + 0.06, bar, 0, 'lr'); }
    F.ring(c, 11.75, 0, 0.3, d + 0.02, d + 0.2, pale, CUT, 0, 1, 12, 1.5); F.ring(c, 11.75, 0.2, 0.42, d + 0.02, d + 0.13, TERRA, CUT, 0, 1, 12, 1.5); F.slab([[c - 0.12, 10.85], [c + 0.12, 10.85], [c + 0.2, 11.3], [c - 0.2, 11.3]], d, d + 0.14, TERRA, CUT); }
  F.ring(c, spring, R, R + 0.3, 0, 0.16, pale, CUT, 0, 0.5, 18); F.ring(c, spring, R + 0.3, R + 0.42, 0, 0.1, dim, CUT, 0, 0.5, 18);
  for (const s of [1, -1]) {
    for (const e of [R + 0.18, Q + q + 0.17]) { const u = c + s * e, p = (v: number) => F.p(u, v, 0.1); S.tube([p(sill), p(e < 2 ? spring : 10.6)], [0.13, 0.13], 8, pale, CUT); for (let i = 0; i < (e < 2 ? 17 : 15); i++) F.bar(u - 0.13, sill + 0.15 + i * 0.31, u + 0.13, sill + 0.2 + i * 0.31, 0.1, 0.25, dim, 0, 'lrtb'); F.bar(u - 0.2, (e < 2 ? spring : 10.6) - 0.1, u + 0.2, (e < 2 ? spring : 10.6) + 0.1, 0, 0.27, pale, CUT, 'b'); }
    // Over the narrow windows a small round panel under its own arch.
    F.ring(c + s * Q, 10.75, 0.3, 0.6, 0, 0.13, pale, CUT, 0, 0.5, 10); F.ring(c + s * Q, 11.0, 0, 0.17, 0, 0.1, dim, CUT, 0, 1, 8); F.ring(c + s * Q, 11.62, 0, 0.13, 0, 0.16, pale, CUT, 0, 1, 7);
  }
  // Piers of large blocks, a turret on each, flat caps.
  for (const [a, b, s] of [[o - 0.03, 1.12, 1], [L - 1.17, L + 0.03, -1]]) {
    F.bar(a, 3.3, b, 14.2, -0.93, 0.18, TERRA, CUT); for (let i = 0; i < 20; i++) F.rect(a, 3.6 + i * 0.54, b, 3.635 + i * 0.54, 0.185, dim); for (let i = 0; i < 20; i++) F.rect((a + b) / 2 - 0.015 + (i % 2 ? 0.22 : -0.22), 3.635 + i * 0.54, (a + b) / 2 + 0.015 + (i % 2 ? 0.22 : -0.22), 4.14 + i * 0.54, 0.185, dim);
    F.bar(a - 0.08, 14.2, b + 0.08, 14.42, -1.0, 0.32, pale, CUT); F.bar(a - 0.03, 14.42, b + 0.03, 14.6, -0.95, 0.24, TERRA, CUT); F.back(a, LOBBY.roof - 0.1, b, 14.2, -0.93, TERRA, CUT); F.back(a - 0.08, 14.2, b + 0.08, 14.42, -1.0, TERRA);
    const u = (a + b) / 2 + s * 0.18, P = (v: number): P3 => F.p(u, v, 0.3); S.tube([P(11.0), P(11.35), P(11.75), P(11.85), P(13.0), P(13.08), P(13.5), P(13.75)], [0.04, 0.16, 0.4, 0.44, 0.38, 0.45, 0.2, 0.03], 8, pale, CUT); for (let i = 0; i < 3; i++) { const t = Math.PI * (0.25 + i * 0.25), x = u - Math.cos(t) * 0.36, e = 0.3 + Math.sin(t) * 0.37; F.rect(x - 0.08, 12.05, x + 0.08, 12.75, e + 0.04, 0x6f6352); }
    // Black stone at the foot, a poster case above it.
    F.bar(a, GROUND, b, 0.55, 0, 0.12, 0x202224, M.GLOSS); F.bar(a, 0.55, b, 0.68, 0, 0.16, pale, CUT);
  }
  // The gable: lattice between an outer curve and the moulding over the windows, a medallion, a crown.
  const H: number[][] = [[2.98, 12.7], [2.98, 13.55], [2.7, 13.62], [2.3, 13.78], [2.0, 14.1], [1.78, 14.62], [1.45, 15.02], [1.02, 15.2], [0.82, 15.5], [0.5, 15.78], [0, 15.9]];
  gable(F, c, H, 0, -0.7, TERRA, 0.16, pale, CUT);
  const inner: number[][] = [[2.95, 12.02], [2.62, 12.18], [2.2, 12.1], [1.86, 12.32], [1.62, 12.78], [1.22, 13.06], [0.86, 13.14], [0.62, 13.42], [0.34, 13.66], [0, 13.72]], along = (T: number[][], u: number) => { const e = Math.abs(u); for (let i = 0; i + 1 < T.length; i++) { const [a, ya] = T[i], [b, yb] = T[i + 1]; if (e <= a + 1e-6 && e >= b && a > b) return ya + ((yb - ya) * (a - e)) / (a - b); } return T[T.length - 1][1]; };
  for (const s of [1, -1]) rod(S, inner.map(([u, v]) => F.p(c + s * u, v, 0.1)), 0.13, pale, CUT, 7); rod(S, inner.map(([u, v]) => F.p(c + u, v + 0.2, 0.05)).concat(inner.slice(0, -1).reverse().map(([u, v]) => F.p(c - u, v + 0.2, 0.05))), 0.05, dim, CUT, 5);
  for (const k of [1, -1]) for (let j = -14; j < 15; j++) { let from: number | null = null; const step = 0.12, at = (u: number) => 14 + k * (u - j * 0.52) * 1.25, emit = (a: number, b: number) => { if (b - a > 0.1) S.quad(F.p(c + a - 0.028 * k, at(a), 0.02), F.p(c + a + 0.028 * k, at(a), 0.02), F.p(c + b + 0.028 * k, at(b), 0.02), F.p(c + b - 0.028 * k, at(b), 0.02), dim); }; for (let u = -2.8; u <= 2.81; u += step) { const v = at(u), on = v > along(inner, u) + 0.3 && v < along(H.slice(1), u) - 0.16; if (on && from === null) from = u; if (!on && from !== null) { emit(from, u - step); from = null; } } if (from !== null) emit(from, 2.8); }
  F.ring(c, 14.72, 0.3, 0.52, 0, 0.18, pale, CUT, 0, 1, 16); F.ring(c, 14.72, 0, 0.3, 0, 0.1, TERRA, CUT, 0, 1, 12); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; F.ring(c + Math.cos(a) * 0.41, 14.72 + Math.sin(a) * 0.41, 0, 0.07, 0.18, 0.24, dim, CUT, 0, 1, 6); } F.ring(c, 13.72, 0, 0.34, 0, 0.26, pale, CUT, 0, 1, 10); for (const s of [1, -1]) { F.ring(c + s * 0.5, 13.5, 0.08, 0.24, 0, 0.22, pale, CUT, 0, 1, 10); F.ring(c + s * 2.45, 12.5, 0.05, 0.18, 0, 0.2, pale, CUT, 0, 1, 9); }
  { const e = F.p(c, 0, -0.3); S.tube([[e[0], 15.9, e[2]], [e[0], 16.1, e[2]], [e[0], 16.35, e[2]], [e[0], 16.6, e[2]]], [0.2, 0.12, 0.22, 0.03], 9, pale, CUT); }
  // Back of the tall front, seen from the roofs and the alley; and its sides.
  facing(S, [0.35, LOBBY.roof - 0.1, o], [0.35, LOBBY.roof - 0.1, L], [0.35, 12.7, L], [0.35, 12.7, o], [1, 0, 0], BUFF, M.BRICK); facing(S, [BAY, 12.7, 1.1], [BAY, 12.7, L - 1.1], [0.35, 12.7, L - 1.1], [0.35, 12.7, 1.1], up, STONE);
  for (const [z, d] of [[o, -1], [L, 1]]) { facing(S, [BAY, GROUND, z], [0.35, GROUND, z], [0.35, 12.7, z], [BAY, 12.7, z], [0, 0, d], TERRA, CUT); }
  B.block([[BAY, o], [0.35, o], [0.35, 0.75], [BAY, 0.75]], GROUND, 14.5); B.block([[BAY, L - 0.75], [0.35, L - 0.75], [0.35, L], [BAY, L]], GROUND, 14.5); B.block([[BAY, 0.7], [0.35, 0.7], [0.35, L - 0.7], [BAY, L - 0.7]], 3.2, 12.7); B.block([[BAY, c - 2.4], [0.15, c - 2.4], [0.15, c + 2.4], [BAY, c + 2.4]], 12.7, 14.2); B.block([[BAY, c - 1.2], [0.15, c - 1.2], [0.15, c + 1.2], [BAY, c + 1.2]], 14.2, 15.8);

  // Marquee: a green box, white boards in frames of bulbs left and right of the name in red neon, a crest on its edge.
  const { x0, x1, z0, z1, y0, deck, y1 } = CANOPY, t = 0.24, rim = GREEN, trim = tone(GREEN, 1.35), gold = 0xd8a941;
  S.box((x0 + x1) / 2, y0 + 0.06, (z0 + z1) / 2, x1 - x0 - 0.02, 0.1, z1 - z0 - 0.02, 0xe9cf9a, 0, 'tfkrl'); facing(S, [x0 + t, deck, z0 + t], [x1, deck, z0 + t], [x1, deck, z1 - t], [x0 + t, deck, z1 - t], up, 0x8d8a82, M.CONCRETE); B.block([[x0, z0], [x1 + 0.02, z0], [x1 + 0.02, z1], [x0, z1]], y0, deck); for (const q of [[[x0, z0], [x1, z0], [x1, z0 + t], [x0, z0 + t]], [[x0, z1 - t], [x1, z1 - t], [x1, z1], [x0, z1]], [[x0, z0], [x0 + t, z0], [x0 + t, z1], [x0, z1]]] as [number, number][][]) B.block(q, deck, y1);
  const sides: { f: Face; w: number; front: boolean }[] = [{ f: new Face(S, x0, 0, z0, 0, 1), w: z1 - z0, front: true }, { f: new Face(S, x1, 0, z0, -1, 0), w: x1 - x0, front: false }, { f: new Face(S, x0, 0, z1, 1, 0), w: x1 - x0, front: false }], quads: { p: P3[]; uv: number[]; side: number }[] = [];
  sides.forEach(({ f, w, front }, side) => {
    f.bar(0, y0, w, y1, -t, 0, rim, 0, 'flr'); f.back(0, deck - 0.05, w, y1, -t, rim); f.rect(0, y0, w, y1, 0, rim);
    for (const [v, h, d] of [[y0 - 0.04, 0.16, 0.1], [y0 + 0.2, 0.06, 0.05], [y1 - 0.3, 0.07, 0.06], [y1 - 0.16, 0.12, 0.14], [y1 - 0.02, 0.09, 0.2]]) f.bar(-d, v, w + d, v + h, -0.02, d, trim, 0);
    const v0 = y0 + 0.5, v1 = y1 - 0.52, frame = (a: number, b: number, uv: number[]) => { f.bar(a - 0.16, v0 - 0.16, b + 0.16, v1 + 0.16, 0, 0.05, gold, M.GLOSS); quads.push({ p: [f.p(a, v0, 0.07), f.p(b, v0, 0.07), f.p(b, v1, 0.07), f.p(a, v1, 0.07)], uv, side }); for (const v of [v0 - 0.08, v1 + 0.08]) bulbs.row(f.p(a - 0.1, v, 0.08), f.p(b + 0.1, v, 0.08), 0.24, 0.04); for (const u of [a - 0.08, b + 0.08]) bulbs.row(f.p(u, v0 - 0.02, 0.08), f.p(u, v1 + 0.02, 0.08), 0.24, 0.04); };
    if (front) {
      frame(0.42, 3.14, Board.LEFT); frame(w - 3.14, w - 0.42, Board.RIGHT); const m = w / 2, up_ = [0.02, 0.09, 0.11, 0.09, 0.02]; [...'MUSIC'].forEach((ch, i) => neon(f, ch, m - 0.86 + i * 0.36, y0 + 1.42 + up_[i], 0.27, 0.56, 0.03)); [...'BOX'].forEach((ch, i) => neon(f, ch, m - 0.61 + i * 0.44, y0 + 0.62, 0.34, 0.6, 0.03));
    } else { frame(0.42, w - 0.42, Board.SIDE); }
    for (const u of [0.1, w - 0.1]) rod(S, [f.p(u, y0 + 0.36, 0.06), f.p(u, y1 - 0.4, 0.06)], 0.028, 0xff3322, M.SIGN);
    bulbs.row(f.p(0.05, y0 + 0.02, 0.13), f.p(w - 0.05, y0 + 0.02, 0.13), 0.29);
    for (let i = 0, n = Math.round(w / 0.43); i < n; i++) { const u = (w * (i + 0.5)) / n; if (front && Math.abs(u - w / 2) < 0.8) continue; f.slab([[u - 0.13, y1 + 0.07], [u + 0.13, y1 + 0.07], [u + 0.05, y1 + 0.2], [u, y1 + 0.32], [u - 0.05, y1 + 0.2]], 0.06, 0.11, trim); }
  });
  { const f = sides[0].f, m = (z1 - z0) / 2; f.slab([[m - 0.95, y1 + 0.07], [m + 0.95, y1 + 0.07], [m + 0.62, y1 + 0.34], [m + 0.3, y1 + 0.36], [m + 0.2, y1 + 0.7], [m - 0.2, y1 + 0.7], [m - 0.3, y1 + 0.36], [m - 0.62, y1 + 0.34]], 0, 0.12, trim); const P = (v: number): P3 => f.p(m, y1 + v, 0.05); S.tube([P(0.66), P(0.76), P(1.0), P(1.1), P(1.3)], [0.1, 0.22, 0.24, 0.1, 0.02], 8, trim); for (const u of [0.05, z1 - z0 - 0.05]) { const E = (v: number): P3 => f.p(u, y1 + v, -0.02); S.tube([E(0.07), E(0.2), E(0.4), E(0.55)], [0.14, 0.06, 0.15, 0.02], 7, trim); } }
  for (let i = 0; i < 6; i++) for (let k = 0; k < 11; k++) bulbs.globe(x0 + 0.5 + i * 0.6, y0 + 0.01, z0 + 0.45 + k * 0.77, 0.075, i + k);
  for (const u of [1.0, 7.2]) rod(S, [[x0 + 0.5, y1 - 0.1, u], [BAY, 9.2, u]], 0.028, 0x2b3338, 0, 5);
  // An arch of bulbs over the booth.
  for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI, p = F.p(c + Math.cos(a) * 1.32, 1.98 + Math.sin(a) * 1.12, -0.1); bulbs.put(p[0], p[1], p[2], 0.05); }
  const g = new THREE.BufferGeometry(), pos: number[] = [], uv: number[] = [], nrm: number[] = [], idx: number[] = [];
  quads.forEach(({ p, uv: q, side }, i) => { p.forEach((v) => pos.push(...v)); uv.push(q[0], q[1], q[2], q[1], q[2], q[3], q[0], q[3]); const n = side === 0 ? [-1, 0, 0] : side === 1 ? [0, 0, -1] : [0, 0, 1]; for (let k = 0; k < 4; k++) nrm.push(...n); const k = i * 4; idx.push(k, k + 1, k + 2, k, k + 2, k + 3); });
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const mat = decalMaterial(board.map, 0.8); mat.userData.own = true;

  // The sign: a steel tower on the marquee's roof, narrow toward the street and wide at the wall, so that its two faces can be read from the front as well.
  // Five letters one above the other on both, and BOX across the foot.
  const bx0 = -2.75, bx1 = -1.55, bz = 7.55, t0 = 0.14, t1 = 0.64, s0 = deck, s1 = 18.55, n = 13, step = (s1 - s0) / n, C = [[bx0, bz - t0], [bx1, bz - t1], [bx1, bz + t1], [bx0, bz + t0]];
  for (const [x, z] of C) S.beam([x, s0, z], [x, s1, z], 0.11, IRON);
  for (let i = 0; i <= n; i++) { const y = s0 + step * i; C.forEach(([x, z], e) => { const [u, v] = C[(e + 1) % 4]; S.beam([x, y, z], [u, y, v], 0.07, IRON); if (i < n && e !== 3) S.beam(i % 2 ? [x, y, z] : [u, y, v], i % 2 ? [u, y + step, v] : [x, y + step, z], 0.05, IRON); }); }
  C.forEach(([x, z], e) => { const [u, v] = C[(e + 1) % 4], o = (a: number, b: number) => [a + (a < -2 ? -0.14 : 0.14), s1 + 0.04, b + Math.sign(b - bz) * 0.12]; S.beam(o(x, z), o(u, v), 0.09, IRON); });
  for (const y of [9.4, 13.4]) for (const z of [bz - 0.2, bz + 0.2]) S.beam([bx1, y, z], [BAY, y + 0.1, z], 0.08, IRON);
  B.block(C.map(([x, z]): [number, number] => [x, z]), s0, s1 + 0.1);
  for (const s of [1, -1]) {
    const w = Math.hypot(bx1 - bx0, t1 - t0), ux = (bx1 - bx0) / w, uz = (t1 - t0) / w, f = s > 0 ? new Face(S, bx0, 0, bz + t0, ux, uz) : new Face(S, bx1, 0, bz - t1, -ux, uz), lh = 1.42, lw = 1.02;
    [...'MUSIC'].forEach((ch, i) => { const v = s1 - 0.3 - lh - i * 1.92; f.bar(w / 2 - lw / 2 - 0.05, v - 0.08, w / 2 + lw / 2 + 0.05, v + lh + 0.08, 0.02, 0.05, 0x1b1c1c); neon(f, ch, w / 2 - lw / 2, v, lw, lh, 0.16, 0.135); for (const e of [v + 0.3, v + lh - 0.3]) f.bar(0, e, w, e + 0.05, 0, 0.13, IRON, 0, 'tb'); });
    f.bar(-0.75, 7.0, w + 0.75, 7.08, 0, 0.13, IRON); f.bar(-0.75, 8.0, w + 0.75, 8.08, 0, 0.13, IRON); [...'BOX'].forEach((ch, i) => neon(f, ch, w / 2 - 1.25 + i * 0.87, 7.0, 0.74, 1.12, 0.16, 0.135));
  }
  return [bulbs.mesh(), new THREE.Mesh(g, mat)];
}
