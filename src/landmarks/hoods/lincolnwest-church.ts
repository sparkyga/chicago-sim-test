import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { cornice, each, mine, volume, win } from '../exteriors/facade';
import { box, clear, clearWall, group, label, SERIF, write, type Kit, type Place } from '../exteriors/kit';
import { around, core, pier, rect } from '../exteriors/churches';
import { bar, cross, flat, roofed, square, walls, type XZ } from '../exteriors/roofs';
import { walk } from '../exteriors/houses';
import { shrub } from '../exteriors/townhouses';
import { light } from '../exteriors/windows';
import { ironFence } from './parts';
import { DARK, long, Q } from './lincolnwest-parts';

const B = M.BRICK, CUT = M.CONCRETE, ST = M.STONE;

export interface Door { trim: number; wood?: number; round?: boolean; deep?: number; /** Rings of the arch, one behind the other. */ rings?: number; leaves?: number; glass?: number; /** Carved stone over the doors instead of glass. */ stone?: boolean }
/** A door under a pointed or round arch in moulded stone. `h` is where the arch begins to bend. */
export function doorway(S: Shape, x: number, z: number, w: number, h: number, o: Door) {
  const { trim, wood = 0x4a2f24, round = false, deep = 0.45, rings = 2, leaves = 2, glass = 0x39434a } = o, N = 7, half = w / 2;
  const at = (e: number): XZ[] => { const r = half + e, out: XZ[] = []; for (let i = 0; i <= N * 2; i++) { const t = i / (N * 2); if (round) out.push([Math.cos(t * Math.PI) * r, h + Math.sin(t * Math.PI) * r]); else { const s = t < 0.5 ? 1 : -1, u = (t < 0.5 ? t : 1 - t) * 2 * (Math.PI / 3), R = 2 * r; out.push([s * (R * Math.cos(u) - r), h + R * Math.sin(u)]); } } return [[r, 0], ...out, [-r, 0]]; };
  const L = Array.from({ length: rings + 1 }, (_, i) => at((i * 0.62) / rings)), X = (i: number) => x + 0.06 + (deep * i) / rings;
  for (let i = 0; i < rings; i++) for (let j = 0; j + 1 < L[0].length; j++) { const a = L[i][j], b = L[i][j + 1], c = L[i + 1][j], d = L[i + 1][j + 1], q = (p: XZ, u: number) => [u, p[1], z + p[0]]; S.quad(q(a, X(i + 1)), q(c, X(i + 1)), q(d, X(i + 1)), q(b, X(i + 1)), i % 2 ? trim - 0x0c0c0c : trim, CUT, true); S.quad(q(a, X(i)), q(a, X(i + 1)), q(b, X(i + 1)), q(b, X(i)), trim - 0x181818, CUT, true); }
  { const a = L[rings]; for (let j = 0; j + 1 < a.length; j++) S.quad([x, a[j][1], z + a[j][0]], [X(rings), a[j][1], z + a[j][0]], [X(rings), a[j + 1][1], z + a[j + 1][0]], [x, a[j + 1][1], z + a[j + 1][0]], trim, CUT, true); }
  const I = L[0].slice(1, -1); for (let j = 0; j + 1 < I.length; j++) S.quad([x + 0.05, h, z], [x + 0.05, h, z], [x + 0.05, I[j + 1][1], z + I[j + 1][0]], [x + 0.05, I[j][1], z + I[j][0]], glass, o.stone ? CUT : M.WINDOW, true);
  S.quad([x + 0.04, 0, z + half], [x + 0.04, 0, z - half], [x + 0.04, h, z - half], [x + 0.04, h, z + half], DARK); const lw = w / leaves; for (let i = 0; i < leaves; i++) { S.box(x + 0.08, (h - 0.12) / 2, z - half + lw * (i + 0.5), 0.07, h - 0.16, lw - 0.1, wood, M.BOARDS, 'k'); S.box(x + 0.14, 1.1, z - half + lw * (i + (i % 2 ? 0.16 : 0.84)), 0.05, 0.3, 0.05, 0xb9975a, M.GLOSS); } S.box(x + 0.1, h, z, 0.14, 0.16, w, trim, CUT, 'k');
}

/** Saint James, 1917: dark red brick with limestone. A gabled front between a low tower with battlements and the bell tower at the corner of Dickens,
 *  a pointed portal between piers, big windows of three lights; wide arms with gables of their own. */
const R = 0x7a4139, L_ = 0xd6ccb4, TILE = 0x7b6252, GREEN = 0x7fa595, WOOD = 0x4b3029;
function james(k: Kit) {
  const p = k.at(-97.9, 27, 0, 5.83), D = p.draw, E = 11.8, T = 19.2, H = 9.3, C = -21.5;
  const mass = (r: XZ[], y1: number) => { walls(D, r, -0.6, y1, R, B); p.block(r, -0.6, y1); };
  mass(rect(-33.2, 0, -9.4, H), E); mass(rect(-27, -14, -11.5, -9.4), E); mass(rect(-31.5, -13.4, H, 11.7), E); core(D, -32.6, -0.6, 5.4, 15.4);
  roofed(p, [-0.2, 0], [-33.2, 0], H + 0.1, E, T, TILE, M.SHINGLE, { wall: R, wallCode: B, over: 0.3 });
  roofed(p, [C + 1, -11.5], [C + 1, 0], 6.5, E, 17.6, TILE, M.SHINGLE, { wall: R, wallCode: B, over: 0.3 }); roofed(p, [C - 1, 11.7], [C - 1, 0], 9, E, 18.4, TILE, M.SHINGLE, { wall: R, wallCode: B, over: 0.3 });
  /** A free-standing gable with a stone coping, half width `h`, from the eaves to `t`. */
  const gable = (h: number, t: number, shoulder = 0.7) => { for (const s of [1, -1]) { D.quad(...((s > 0 ? [[0.12, E - 1, h], [0.12, E - 1, 0], [0.12, t, 0], [0.12, E + shoulder, h]] : [[0.12, E - 1, 0], [0.12, E - 1, -h], [0.12, E + shoulder, -h], [0.12, t, 0]]) as [number[], number[], number[], number[]]), R, B); bar(D, [-0.05, E + shoulder + 0.1, s * h], [-0.05, t + 0.12, 0], 0.5, L_, CUT); D.box(-0.05, E + shoulder - 0.1, s * h, 0.62, 0.7, 0.7, L_, CUT); } D.box(0.16, E + shoulder - 0.3, 0, 0.1, 0.28, h * 1.6, L_, CUT, 'k'); cross(D, -0.05, 0, t + 0.1, 1.3, L_, CUT, Q); };
  const W = { pointed: true, trim: L_, plain: 0x8ba3a4 };
  const tracery = (y: number, z: number, w: number, h: number, n: number) => { light(D, 0.06, y, z, w, h, W); const f = h - w * 0.866; D.quad([0.1, y, z + w / 2], [0.1, y, z - w / 2], [0.1, y + f, z - w / 2], [0.1, y + f, z + w / 2], 0x8ba3a4, M.WINDOW); for (let i = 1; i < n; i++) D.box(0.14, y + f / 2 + 0.2, z - w / 2 + (w * i) / n, 0.08, f + 0.4, 0.13, L_, 0, 'ktb'); for (let i = 0; i < n; i++) { const m = z - w / 2 + (w * (i + 0.5)) / n, g = w / n / 2; for (const s of [1, -1]) D.beam([0.14, y + f + 0.1, m + s * g], [0.14, y + f + g * 1.6, m], 0.09, L_); } D.box(0.14, y + f * 0.42, z, 0.07, 0.12, w, L_, 0, 'k'); };
  // The front.
  p.frame(0, 0, 0); gable(6.4, T + 0.9); tracery(8.1, 0, 3.4, 6.4, 4); for (const s of [1, -1]) tracery(8.1, s * 4.3, 1.75, 4.7, 3); D.box(0.1, 7.8, 0, 0.24, 0.3, 12.4, L_, CUT, 'k'); D.box(0.12, 17.2, 0, 0.16, 1.5, 0.9, L_, CUT, 'k');
  { // The porch: five rings of stone, a steep gable, a pier with a cap at each side, steps.
    const d = 2.6, w = 6.1; p.bump(0, d - 1.5, -3.4, 3.4, -0.4, 7); D.box(d / 2 - 0.2, 2.5, 0, d - 0.4, 6.2, w, R, B, 'b'); for (const s of [1, -1]) { D.quad([d - 0.2, 5.4, s > 0 ? 3.3 : 0], [d - 0.2, 5.4, s > 0 ? 0 : -3.3], [d - 0.2, s > 0 ? 9.3 : 6.1, s > 0 ? 0 : -3.3], [d - 0.2, s > 0 ? 6.1 : 9.3, s > 0 ? 3.3 : 0], R, B); D.quad([d, 6.2, s * 3.5], [0, 6.2, s * 3.5], [0, 9.4, 0], [d, 9.4, 0], TILE, M.SHINGLE, true); bar(D, [d - 0.1, 6.15, s * 3.5], [d - 0.1, 9.45, 0], 0.42, L_, CUT);
      D.box(d - 0.35, 3.4, s * 3.35, 1.3, 7.8, 0.85, R, B, 'b'); D.box(d - 0.35, 7.4, s * 3.35, 1.45, 0.3, 1, L_, CUT); D.box(d + 0.05, 5.8, s * 3.35, 0.6, 1.9, 0.3, L_, CUT, 'k'); D.box(d - 0.2, 2.9, s * 3.35, 1.25, 0.22, 1, L_, CUT); p.bump(d - 1, d + 0.4, s * 3.35 - 0.45, s * 3.35 + 0.45, -0.4, 7);
      win(D, 0.05, 3.6, s * 5, 0.75, 2.2, { arch: true, cols: 1, rows: 3, trim: L_, surround: 0.2, glass: 0x8ba3a4 }); D.box(0.12, 6.5, s * 5, 0.3, 0.8, 2.3, L_, CUT, 'k'); }
    D.box(d + 0.02, 7.7, 0, 0.16, 1.2, 1.3, L_, CUT, 'k'); cross(D, d, 0, 9.4, 1.5, L_, CUT, Q);
    p.frame(d - 0.2, 0.95, 0); doorway(D, 0.04, 0, 3.3, 2.75, { trim: L_, wood: WOOD, rings: 4, deep: 0.6, leaves: 3, glass: 0xcfc6b0, stone: true }); for (const z of [-0.95, 0, 0.95]) win(D, 0.11, 3, z, 0.62, z ? 0.85 : 1.15, { arch: true, cols: 1, rows: 1, frame: L_, sill: false, glass: 0x4c6266, lit: true }); D.box(0.13, 4.6, 0, 0.08, 0.5, 1, L_, CUT, 'k'); p.frame(); D.beam([d + 0.5, 6.3, 0], [d + 0.5, 5.3, 0], 0.04, DARK); D.box(d + 0.5, 5.05, 0, 0.3, 0.5, 0.3, 0xffdf9c, M.LAMP);
    for (let i = 0; i < 6; i++) { const h = 0.95 - i * 0.16; D.box(d + 0.95 + i * 0.36, h / 2 - 0.2, 0, i ? 0.38 : 0.9, h + 0.4, 4.6, 0xcdc4b0, CUT, 'kb'); } { const c = ([a, b]: XZ) => p.world(a, 0, b), q = [[d + 0.4, 2.3], [d + 0.4, -2.3], [d + 2.9, -2.3], [d + 2.9, 2.3]] as XZ[]; const [u, v, x, y] = q.map(c); p.floors.quad([u[0], p.y + 0.95, u[2]], [v[0], p.y + 0.95, v[2]], [x[0], p.y + 0.02, x[2]], [y[0], p.y + 0.02, y[2]], 0.3, 6); }
    for (const s of [0.55, -0.55]) { D.beam([d + 0.6, 1.9, s], [d + 2.8, 0.95, s], 0.06, DARK); for (const u of [0.6, 1.7, 2.8]) D.beam([d + u, 0, s], [d + u, 1.9 - (u - 0.6) * 0.43, s], 0.05, DARK); }
    for (const s of [1, -1]) { D.box(2.1, 0.3, s * 5, 0.5, 1.1, 5, 0xcdc4b0, CUT, 'b'); p.block(rect(1.85, 2.35, s * 5 - 2.5, s * 5 + 2.5), -0.3, 0.85); for (let i = 0; i < 4; i++) shrub(D, 2.1, 0.85, s * (3.2 + i * 1.2), 0.42, 0.5, 0x4f6b3c, i, 0xc75f86); }
  }
  tower(k, p, 1.1, 8.9, 5.7, 14.4, false); tower(k, p, 0.9, -10.9, 6.6, 26.4, true);
  // Sides: tall windows between piers, the arms with a big one under each gable.
  for (const s of [1, -1] as const) {
    const h = s > 0 ? H : 9.4; p.frame(0, 0, s * h, -s * Q); for (const x of s > 0 ? [-5.2, -10] : [-10.6]) tracery2(D, x * s * -1, 0);
    p.frame(s > 0 ? C - 1 : C + 1, 0, s > 0 ? 11.7 : -11.5, -s * Q); gable(s > 0 ? 9 : 6.5, s > 0 ? 19.4 : 18.6, 0.5); tracery(4.4, 0, 3.4, 10.2, 3); for (const e of [1, -1]) { tracery(4.4, e * (s > 0 ? 5 : 4.5), 1.6, 5.6, 2); pier(p, 0, e * 2.5, 0.9, 1, 12, R, B, L_); } D.box(0.1, 3.3, 0, 0.2, 0.3, s > 0 ? 17.6 : 12.6, L_, CUT, 'k'); for (const e of [-3, -1, 1, 3]) win(D, 0.03, 0.4, e * 1.3, 0.9, 0.9, { cols: 2, rows: 1, trim: L_ });
  }
  p.frame(-33.2, 0, 0, Math.PI); gable(7.6, T + 0.6); for (const z of [-3, 0, 3]) win(D, 0.03, 9.2, z, 0.9, 2.4, { arch: true, cols: 1, rows: 2, trim: L_, surround: 0.15 }); for (const y of [1.6, 5]) for (const z of [-6, -2, 2, 6]) win(D, 0.03, y, z, 1.1, 1.8, { cols: 1, rows: 2, trim: L_, head: 0.24 }); p.frame();
  for (const s of [1, -1]) D.box(-16.6, E + 0.02, s * (H + 0.2), 32.8, 0.26, 0.3, GREEN, M.GLOSS, 'k');
  // Name, and the board for the services.
  p.board(1.5, 1, (c, w, h) => { box(c, 0, 0, w, h, '#26231f'); box(c, w * 0.06, h * 0.08, w * 0.88, h * 0.84, '#f0ece0'); write(c, 'SAINT JAMES', w / 2, h * 0.3, w * 0.78, h * 0.2, '#3c2a26', { font: SERIF }); write(c, 'LUTHERAN CHURCH', w / 2, h * 0.52, w * 0.78, h * 0.13, '#3c2a26', { font: SERIF }); write(c, 'SUNDAYS 8 AND 10:30', w / 2, h * 0.76, w * 0.7, h * 0.1, '#7a4139', { font: SERIF }); }, 4.4, 2.5, -7.8, { px: 64 });
}
const tracery2 = (D: Shape, z: number, tone: number) => { light(D, 0.05, 4.2, z, 2.1, 6.6, { pointed: true, trim: L_, plain: 0x8ba3a4, tone }); for (const e of [0.35, -0.35]) D.box(0.13, 7, z + e, 0.07, 5, 0.1, L_, 0, 'ktb'); D.box(0.1, 3.3, z, 0.2, 0.3, 4.6, L_, CUT, 'k'); };
/** The two towers: the low one ends in battlements; the bell tower has tall louvred openings, a chequered band, and one corner that goes on as a spirelet. */
function tower(k: Kit, p: Place, cx: number, cz: number, w: number, H: number, bells: boolean) {
  const D = p.draw, h = w / 2, V = 0xcabfa6; D.box(cx, H / 2 - 0.3, cz, w - 0.5, H + 0.6, w - 0.5, R, B, 'b'); p.block(rect(cx - h, cx + h, cz - h, cz + h), -0.6, H + 0.4);
  for (const a of [1, -1]) for (const b of [1, -1]) { // corner piers in stages
    const x = cx + a * (h - 0.5), z = cz + b * (h - 0.5), S = bells ? [[-0.4, 7.6, 1.75], [7.6, 16.6, 1.45], [16.6, H + 0.9, 1.15]] : [[-0.4, 7.6, 1.5], [7.6, H + 0.5, 1.2]];
    for (const [y0, y1, s] of S) { D.box(x, (y0 + y1) / 2, z, s, y1 - y0, s, R, B, 'tb'); D.box(x, y1 + 0.06, z, s + 0.14, 0.28, s + 0.14, L_, CUT); }
    const t = S[S.length - 1][1]; if (bells) { const main = a > 0 && b < 0, q = main ? 0.72 : 0.42; square(D, x, z, t + 0.2, t + (main ? 2.9 : 1.1), q, q, main ? R : L_, main ? B : CUT); if (main) D.box(x, t + 3, z, 1.7, 0.24, 1.7, L_, CUT); square(D, x, z, t + (main ? 3.1 : 1.1), t + (main ? 5.6 : 2.6), q, 0.03, L_, CUT); }
  }
  around(p, cx, cz, h - 0.25, (S, i) => {
    const f = w - 2.4, front = i === 0; for (const y of bells ? [7.6, 16.6] : [7.6]) S.box(0.06, y, 0, 0.18, 0.3, f + 0.6, L_, CUT, 'k'); S.box(0.06, 2.6, 0, 0.16, 0.24, f + 0.4, L_, CUT, 'k');
    if (front || (bells && i === 1)) { p.frame(cx + (front ? h - 0.25 : 0), 0.35, cz - (front ? 0 : h - 0.25), front ? 0 : Q); if (front) doorway(S, 0, 0, 1.75, 2.35, { trim: L_, wood: WOOD, rings: 2, deep: 0.3 }); else tracery2(S, 0, 1); p.frame(cx + (front ? h - 0.25 : 0), 0, cz - (front ? 0 : h - 0.25), front ? 0 : Q); }
    if (!bells) { for (const s of [1, -1]) light(S, 0.02, 9, s * 0.75, 0.85, 2.6, { pointed: true, trim: L_, plain: 0x55636a }); for (const s of [1, -1]) S.disc(0.04, 12.9, s * 0.8, 0.42, 12, L_, CUT); }
    else {
      for (const s of [1, -1]) { win(S, 0, 9.6, s * 0.8, 0.5, 2.8, { cols: 1, rows: 1, trim: L_, sill: true, glass: 0x2a2f33 }); }
      // Bells: a pair of tall openings with louvres, chequered stone and brick above.
      for (const s of [1, -1]) { const m = s * 0.95, r = 0.55, y = 17.4, u = 4.4; S.quad([0.02, y, m + r], [0.02, y, m - r], [0.02, y + u, m - r], [0.02, y + u, m + r], 0x4b4038, M.LOUVER); S.quad([0.02, y + u, m + r], [0.02, y + u, m - r], [0.02, y + u + 0.95, m], [0.02, y + u + 0.95, m], 0x4b4038, M.LOUVER); for (const e of [1, -1]) { S.box(0.08, y + u / 2, m + e * (r + 0.08), 0.2, u, 0.18, L_, CUT, 'ktb'); S.beam([0.1, y + u, m + e * (r + 0.08)], [0.1, y + u + 1.1, m], 0.2, L_, CUT); } S.box(0.09, y + u * 0.5, m, 0.14, 0.16, r * 2, L_, 0, 'k'); }
      for (let a = 0; a < 3; a++) for (let b = 0; b < 8; b++) if ((a + b) % 2) S.box(0.03, 23.5 + a * 0.45, -f / 2 + (f * (b + 0.5)) / 8, 0.08, 0.45, f / 8, V, CUT, 'k');
    }
    S.box(0.1, H - 0.15, 0, 0.34, 0.3, f + 0.6, L_, CUT, 'k'); for (let j = 0; j < 3; j++) S.box(-0.05, H + 0.45, (j - 1) * (f / 2.6), 0.45, 0.95, f / 5, L_, CUT, 'b'); S.box(-0.05, H + 0.08, 0, 0.45, 0.4, f + 0.4, R, B, 'b');
  });
  flat(D, rect(cx - h + 0.3, cx + h - 0.3, cz - h + 0.3, cz + h - 0.3), H - 0.1, 0x77736a, CUT); void k;
}

/** Saint James School: a doorway of stone in the corner, the name in bronze letters, floor of limestone, arched windows. */
function school(k: Kit) {
  const wall = (a: XZ, b: XZ, f: (S: Shape, l: number, p: Place) => void) => { const p = k.wall(...a, ...b, 5.7); f(p.draw, long(a, b), p); }, lime = 0xe2dccd, y1 = 5.3, bronze = '#6b5236';
  const base = (S: Shape, l: number, p: Place, name: number | null, door: number | null) => {
    S.box(0.06, y1 / 2 - 0.3, 0, 0.12, y1 + 0.6, l + 0.14, lime, CUT, 'kb'); S.box(0.14, y1, 0, 0.3, 0.26, l + 0.3, 0xb7a98c, CUT); S.box(0.1, 0.35, 0, 0.22, 0.9, l + 0.24, 0xcfc7b4, CUT, 'kb');
    const n = Math.floor(l / 3.1); for (let i = 0; i < n; i++) { const z = -l / 2 + (l * (i + 0.5)) / n; if ((name !== null && Math.abs(z - name) < 2.6) || (door !== null && Math.abs(z - door) < 2.6)) continue; win(S, 0.12, 1.4, z, i % 3 === 1 ? 0.95 : 1.7, 2.9, { arch: true, cols: i % 3 === 1 ? 1 : 2, rows: 2, frame: 0x7b6d5a, trim: 0xb7a98c, lit: i % 2 === 0, surround: 0.08 }); }
    if (name !== null) p.board(4.2, 2, (c, w, h) => { c.clearRect(0, 0, w, h); ['SAINT JAMES', 'LUTHERAN', 'SCHOOL'].forEach((t, i) => { c.save(); c.font = `600 ${h * 0.27}px ${SERIF}`; c.fillStyle = bronze; c.textBaseline = 'middle'; c.fillText(t, w * 0.04, h * (0.2 + i * 0.3)); c.restore(); }); }, 0.15, 3.2, name, { on: true, cut: true, px: 64 });
    if (door !== null) { doorway(S, 0.12, door, 2.5, 2.7, { trim: 0xd5cbb4, wood: 0x5a4633, round: true, rings: 3, deep: 0.5, leaves: 2 }); S.box(0.9, 0.03, door, 1.7, 0.2, 4, 0xcfc7b4, CUT, 'kb'); }
  };
  wall([-72.5, -5.8], [-43.7, -6.2], (S, l, p) => base(S, l, p, l / 2 - 5.2, null)); wall([-73.6, -23.4], [-72.5, -5.8], (S, l, p) => base(S, l, p, null, 2.4)); wall([-73.2, -32.5], [-72.8, -23.4], (S, l, p) => base(S, l, p, null, null));
  // The wing on Fremont Street got a storey more, opened in April 2025: its roof is new in the photo from the air of that spring. No picture of the walls was found, they are drawn like the floor below them.
  const R: XZ[] = [[-74.2, -33.4], [-73.02, -5.62], [-60.2, -5.85], [-60.2, -33.4]], br = 0xc7ad7c, v0 = 9.7, top = 19.3; R.forEach((a, i) => { const b = R[(i + 1) % 4]; wall(a, b, (S, l) => {
    S.quad([0, v0, l / 2], [0, v0, -l / 2], [0, top, -l / 2], [0, top, l / 2], br, M.BRICK); S.quad([-0.3, top - 0.9, -l / 2], [-0.3, top - 0.9, l / 2], [-0.3, top, l / 2], [-0.3, top, -l / 2], br, M.BRICK); S.box(0.1, v0, 0, 0.24, 0.24, l + 0.2, lime, CUT); S.box(0.24, 15.15, 0, 0.52, 1.0, l + 0.5, lime, CUT); S.box(-0.05, top, 0, 0.6, 0.2, l + 0.4, lime, CUT);
    const n = Math.max(1, Math.round(l / 5.6)); for (let j = 0; j < n; j++) for (const [y, h] of [[10.5, 3.1], [16.3, 1.9]]) win(S, 0.02, y, -l / 2 + (l * (j + 0.5)) / n, 3.9, h, { cols: 5, rows: 2, bar: 0.12, frame: 0x3a332d, trim: lime, lit: (i + j + Math.round(y)) % 3 === 0 }); }); });
  const q = k.at(-67, -19.5, 0, 5.7), r = R.map(([x, z]): XZ => [x + 67, z + 19.5]); flat(q.draw, r, top - 0.7, 0xe3e2dc, CUT); q.block(r, 5, top - 0.7);
}

/** Saint Teresa of Avila, 1960s: an upright box of pale concrete, open toward Armitage, with small square lights in its side and an iron cross on top; behind it the low church
 *  of cream brick, whose roof falls toward the rectory. */
function teresa(k: Kit) {
  const y = 5.29, con = 0xb7b1a3, cream = 0xd3c7a5, red = 0x7d4338, c = k.at(-379.2, 225.2, 0, y), S = c.draw, W = 6.4, d = 6.6, H = 9.6, t = 0.42; // x: across, z: into the church
  { // The low building behind: red brick toward Kenmore, narrow windows high up.
    const w = k.at(-385, 245, 0, y), ring = mine(w, [[-401.7, 249.6], [-401.5, 262], [-379.9, 261.6], [-380, 260.1], [-373, 260], [-373.4, 241.9], [-376.1, 241.9], [-376.3, 231], [-382.4, 231], [-382.4, 224.6], [-395, 224.9], [-394.5, 249.4]]);
    volume(w, ring, -0.5, 5.2, red, B, { roof: 0x8d877b, parapet: 0.3 }); each(w, ring, (E, l, i) => { E.box(0.02, 5.2, 0, 0.36, 0.16, l + 0.2, 0xa39d90, CUT); if (l < 5 || i === 9) return; const n = Math.floor(l / 2.6); for (let j = 0; j < n; j++) win(E, 0, 2.5, -l / 2 + (l * (j + 0.5)) / n, 1.2, 1.7, { cols: 1, rows: 2, frame: DARK, trim: 0xa39d90, lit: j % 3 === 0 }); });
  }
  c.frame();
  const slab = (x: number, yy: number, z: number, a: number, b: number, e: number, col = con) => c.box(x, yy, z, a, b, e, col, CUT);
  slab(W / 2 - t / 2, H / 2 - 0.2, d / 2 - 1.2, t, H + 0.4, d); slab(-W / 2 + t / 2, H / 2 - 0.2, d / 2 - 1.2, t, H + 0.4, d); S.box(0, H - t / 2, d / 2 - 1.4, W - t * 2, t, d - 0.4, con, CUT); slab(0, H / 2 - 0.2, d - 1.4, W - t * 2, H + 0.4, 0.4, 0xc4bdae); S.quad([-W / 2 + t, H - t - 0.01, d - 1.6], [W / 2 - t, H - t - 0.01, d - 1.6], [W / 2 - t, H - t - 0.01, -1.2], [-W / 2 + t, H - t - 0.01, -1.2], 0x9b958a);
  for (const [z, v] of [[1.6, 7.2], [2.6, 6.4], [0.8, 6.6], [2, 5.6]]) S.box(W / 2 + 0.02, v, z, 0.06, 0.5, 0.5, 0x33424c, M.WINDOW, 'k');
  c.frame(0, 0, d - 1.62, Q); { const G = c.draw; G.quad([0.03, 0, 2.2], [0.03, 0, -2.2], [0.03, 3.1, -2.2], [0.03, 3.1, 2.2], 0x4b2621); for (const s of [1, -1]) win(G, 0.05, 0.05, s * 0.85, 1.35, 2.45, { cols: 1, rows: 3, frame: 0x7a2f28, sill: false, lit: true }); G.box(0.35, 3.3, 0, 0.8, 0.34, W - 0.9, 0x55504a, 0); G.box(0.2, 5.4, 0, 0.1, 3.4, 3.6, 0x8a8378, CUT, 'k'); c.board(4.4, 0.42, label('ST. TERESA OF AVILA', '#f3efe4', '#55504a', { font: SERIF, pad: 0.12 }), 0.77, 3.3, 0, { on: true, px: 64 }); for (let i = 0; i <= 10; i++) G.beam([0.66, 3.5, -2.6 + i * 0.52], [0.66, 4.35, -2.6 + i * 0.52], 0.035, DARK); G.beam([0.66, 4.35, -2.7], [0.66, 4.35, 2.7], 0.05, DARK); } c.frame();
  for (const [z, d2, h] of [[1.6, 8, 0.1], [-2.75, 1.5, 0.05]]) S.box(0, h - 0.2, z, W - 0.9, 0.4, d2, 0xc4bdad, CUT, 'b');
  S.beam([0, H, 0.6], [0, H + 4.3, 0.6], 0.1, DARK); S.beam([-0.8, H + 3.3, 0.6], [0.8, H + 3.3, 0.6], 0.09, DARK); for (const e of [-0.8, 0.8]) S.ball(e, H + 3.3, 0.6, 0.12, 0.12, 0.12, 6, DARK); for (const e of [1, -1]) S.tube([[0, H + 0.1, 0.6], [e * 0.5, H + 0.35, 0.6], [e * 0.42, H + 0.85, 0.6], [0, H + 0.9, 0.6]], [0.05, 0.05, 0.05, 0.05], 5, DARK);
  // The church along Armitage: brick that falls to the west, five bays of glass between piers.
  const w = k.wall(-376.4, 224.5, -395, 224.9, y), G = w.draw, l = 18.6, z0 = -l / 2, z1 = l / 2 - W, hi = 7.6, lo = 5.4; // the reader's left is the east, where the porch stands
  G.quad([0.14, -0.4, z1], [0.14, -0.4, z0], [0.14, lo, z0], [0.14, hi, z1], cream, B); G.quad([-16, lo - 0.1, z0], [0.14, lo, z0], [0.14, hi, z1], [-16, hi - 0.1, z1], 0x8f897c, CUT, true); G.quad([-16, 4.8, z1], [0.1, 4.8, z1], [0.1, hi, z1], [-16, hi - 0.1, z1], cream, B, true); G.quad([-16, 4.8, z0], [-16, 4.8, z1], [-16, hi - 0.1, z1], [-16, lo - 0.1, z0], cream, B, true); bar(G, [0.16, lo, z0], [0.16, hi, z1], 0.2, 0x6f6a60); w.bump(-16, 0.14, z0, z1, 0, lo);
  for (let i = 0; i < 5; i++) { const z = z0 + 1.7 + i * 2.15; win(G, 0.16, 0.95, z, 1.7, 2.9, { cols: 2, rows: 3, frame: DARK, sill: false, glass: 0x4a4038, lit: i % 2 === 0 }); G.box(0.3, 2.1, z + 1.075, 0.36, 4.4, 0.36, red, B, 'b'); } G.box(0.3, 2.1, z0 + 0.62, 0.36, 4.4, 0.36, red, B, 'b'); G.box(0.24, 0.35, (z0 + z1) / 2, 0.24, 1.1, z1 - z0 - 1, red, B, 'kb');
  // The rectory's gable.
  const q = k.wall(-398.4, 228.6, -407.5, 228.6, 5.34), Z = q.draw, st = 0xb9b2a2, g = 2.35, m = -2, yy = 12.4, N = 12, O = (u: number) => { const s = Math.abs(u); return s > 0.8 ? 0.7 : s > 0.5 ? 1.3 + (0.8 - s) * 4 : 3 + (0.5 - s) * 1.4; };
  for (let i = 0; i < N * 2; i++) { const a = 1 - i / N, b = a - 1 / N, v = O((a + b) / 2); Z.quad([0.16, yy - 0.3, m - a * g], [0.16, yy - 0.3, m - b * g], [0.16, yy + v, m - b * g], [0.16, yy + v, m - a * g], st, ST, true); Z.box(-0.05, yy + v + 0.06, m - ((a + b) / 2) * g, 0.5, 0.16, g / N + 0.03, 0xcac3b3, CUT); } win(Z, 0.18, yy + 0.35, m, 1, 1.7, { arch: true, cols: 1, rows: 2, trim: 0xcac3b3, surround: 0.16 }); for (const s of [1, -1]) { Z.box(0.05, yy + 0.9, m + s * g, 0.5, 2.2, 0.45, st, ST); Z.ball(0.05, yy + 2.2, m + s * g, 0.24, 0.3, 0.24, 7, 0xcac3b3); }
}

/** The former Headley School, 1875, after photographs: brick painted red, three tall storeys with white hoods over arched windows, a deep green cornice with a low gable,
 *  the green doors under an arch of carved stone. */
function headley(k: Kit) {
  const a: XZ = [-770.6, -35], b: XZ = [-770, -8.6], p = k.wall(...a, ...b, 5.2), D = p.draw, l = long(a, b), red = 0xa34a40, st = 0xd9d5c9, gr = 0x35534b, H = 18.1, x = 0.45;
  D.box(0.05, H / 2 - 0.3, 0, 0.1, H + 0.6, l, red, B, 'kb'); D.box(x / 2, H / 2 - 0.3, 0, x, H + 0.6, 9.4, red, B, 'kb'); p.bump(0, x, -4.7, 4.7, -0.3, H); for (const [u, w] of [[0.1, l], [x, 9.4]]) for (const [y, h] of [[1.25, 0.3], [6.9, 0.32]]) D.box(u, y, 0, 0.16, h, w + 0.1, st, CUT, 'k');
  const hood = (u: number, y: number, z: number, w: number) => { const N = 7, P = (i: number, e: number): number[] => { const t = 0.12 + (0.76 * i) / N, c = Math.PI * t; return [u + 0.16, y + Math.sin(c) * e * 0.8 - w * 0.12, z + Math.cos(c) * e]; }; for (let i = 0; i < N; i++) { D.quad(P(i, w / 2 + 0.06), P(i, w / 2 + 0.42), P(i + 1, w / 2 + 0.42), P(i + 1, w / 2 + 0.06), st, CUT); const o = P(i, w / 2 + 0.42), q = P(i + 1, w / 2 + 0.42); D.quad(o, [u, o[1], o[2]], [u, q[1], q[2]], q, st, CUT, true); } for (const s of [1, -1]) D.box(u + 0.08, y - 0.12, z + s * (w / 2 + 0.24), 0.18, 0.55, 0.4, st, CUT, 'k'); D.box(u + 0.12, y + w * 0.4 + 0.12, z, 0.2, 0.5, 0.34, st, CUT, 'k'); };
  for (const [f, h] of [[2.1, 3.3], [7.7, 3.6], [13, 3]]) for (const z of [-11, -7, -2.9, 0, 2.9, 7, 11]) { const u = Math.abs(z) < 4 ? x : 0.1, w = z ? (Math.abs(z) < 4 ? 1.05 : 1.45) : 1.9; if (!z && f < 3) continue; win(D, u, f, z, w, h, { arch: true, cols: 2, rows: 4, frame: gr, trim: st, lit: (z * 3 + f) % 2 > 0.8 }); hood(u, f + h - w / 2, z, w); }
  // The doors with their lights, and what is cut into the stone.
  D.box(x + 0.06, 3.1, 0, 0.14, 5.6, 2.8, gr, 0, 'kb'); win(D, x + 0.13, 0.5, 0, 2.2, 2.4, { cols: 4, rows: 3, frame: gr, sill: false, lit: true }); win(D, x + 0.13, 3.3, 0, 2.4, 2.2, { arch: false, cols: 4, rows: 2, frame: gr, sill: false, lit: true }); D.box(x + 0.12, 3.08, 0, 0.18, 0.3, 2.7, gr); hood(x, 5.4, 0, 2.9);
  const plate = (s: string, y: number, w: number, h: number) => p.board(w, h, label(s, '#5d584d', '#d9d5c9', { font: SERIF, weight: 700, pad: 0.12 }), x + 0.2, y, 0, { px: 64 }); D.box(x + 0.1, 6.35, 0, 0.18, 0.5, 3.4, st, CUT, 'k'); plate('PUBLIC SCHOOL', 6.35, 3.2, 0.42); D.box(x + 0.08, 12.2, 0, 0.16, 0.6, 3.6, st, CUT, 'k'); plate('HEADLEY', 12.2, 3.4, 0.5); plate('1875', 17.15, 1, 0.36);
  // Green cornice on brackets, a low gable over the middle.
  cornice(D, 0.05, H - 0.4, 0, l, 1.15, 1.35, gr, { step: 0.75, ends: 0.5 }); D.quad([1.2, H + 0.95, 5.6], [1.2, H + 0.95, -5.6], [1.2, H + 2.1, 0], [1.2, H + 2.1, 0], gr); for (const s of [1, -1]) { bar(D, [1.25, H + 0.95, s * 5.8], [1.25, H + 2.2, 0], 0.3, 0x41635a); D.quad([1.2, H + 0.95, s * 5.6], [-1, H + 0.95, s * 5.6], [-1, H + 2.1, 0], [1.2, H + 2.1, 0], 0x4b5a55, 0, true); }
  for (let i = 0; i < 3; i++) D.box(x + 0.7 + i * 0.3, 0.2 - i * 0.09, 0, i ? 0.3 : 0.7, 0.6 - i * 0.16, 3.4, st, CUT, 'kb');
}

export function churches(g: Game) {
  clearWall(g, -770.6, -35, -770, -8.6, 3); clear(g, -776, -21.8, 3); group(g, 'lw:headley', -770, -22, 280, headley, (k) => { ironFence(k, [[-771, -36], [-778, -36.2], [-777.6, -7.6], [-770.4, -7.8]], { gates: [[-777.8, -21.8]], h: 1.5, color: 0x2f4a43 }); walk(k, [[-778.6, -21.8], [-771.6, -21.8]], 2, 0xcdb79a); });
  g.world.clearing([[-132.5, 11], [-92, 11], [-92, 39.6], [-132.5, 39.6]], { trees: false, furniture: false, cars: false, buildings: true });
  g.world.clearing([[-93.5, 22.5], [-87.8, 22.5], [-87.8, 31.5], [-93.5, 31.5]], { cars: false, doors: true });
  group(g, 'lw:james', -112, 26, 'chunk', james); group(g, 'lw:jamesschool', -62, -14, 260, school);
  g.world.clearing([[-396, 219.5], [-373, 219.5], [-373, 232], [-396, 232]], { cars: false, doors: true }); g.world.clearing([[-393, 236], [-377, 236], [-377, 256], [-393, 256]], { trees: false, furniture: false, cars: false, buildings: true }); group(g, 'lw:teresa', -388, 240, 'chunk', teresa);
}
