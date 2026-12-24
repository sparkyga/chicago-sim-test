import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { TRAIL } from '../jobs/trail';
import { C } from '../../world/classes';
import { box, clear, SANS, write, type Draw, type Kit, type Place } from './kit';

/** What makes The 606 look like itself: pale concrete between two blue running lanes, a dashed yellow line, lamp posts that
 *  bow over the path, and prairie plants along both sides. */
const PALE = 0xc4bfb3, LANE = 0x41708c, DASH = 0xe3a634, STEEL = 0xa9b0b2, TEAL = '#1d5a66', G = M.GLOSS;
const HALF = 1.2, EDGE = 1.72;

const line = (s: number) => { const [x, z, y] = TRAIL.at(s), [u, v] = TRAIL.dir(s); return { x, z, y, at: (d: number): [number, number] => [x - v * d, z + u * d] }; };

/** Free the trail of the city's street lamps; its own stand there. Call when the module registers. */
export function trailClear(g: Game) {
  for (let s = 6; s < TRAIL.length - 6; s += 14) { const o = line(s); if (o.y > 8) g.world.clearing([line(s - 7).at(4.4), line(s + 7).at(4.4), line(s + 7).at(-4.4), line(s - 7).at(-4.4)], { trees: false, cars: false }); }
}

/** One stretch of the trail between two distances from the west. */
export const stretch = (from: number, to: number) => (k: Kit) => {
  const W = k.g.world, p = k.at(k.x, k.z, 0, k.y), D = p.draw, STEP = 1, N = Math.round((to - from) / STEP);
  /** Height of the path itself, up on the embankment or on a bridge, never the street below. */
  const h = (x: number, z: number, y: number) => { k.look(x, z); const f = W.floor(x, z, y + 0.9).y; return Math.abs(f - y) < 1.6 ? f : NaN; };
  // The mapped path swings a little to both sides of the line the race follows. Find its middle, and smooth it.
  const raw = Array.from({ length: Math.ceil((to - from) / 2) + 7 }, (_, i) => { const o = line(from - 6 + i * 2); let a = NaN, b = NaN; for (let d = -4; d <= 4; d += 0.25) { const [x, z] = o.at(d), q = W.floor(x, z, o.y + 1.3); if (q.cls === C.TRAIL && Math.abs(q.y - o.y) < 1.8) { if (a !== a) a = d; b = d; } } return (a + b) / 2; });
  const off = raw.map((_, i) => { let n = 0, m = 0; for (let j = -3; j <= 3; j++) { const v = raw[i + j]; if (v === v && v !== undefined) { m += v; n++; } } return n ? m / n : 0; });
  const across = (s: number) => { const o = line(s), u = Math.min(off.length - 1.01, Math.max(0, (s - from + 6) / 2)), i = Math.floor(u), c = off[i] + (off[i + 1] - off[i]) * (u - i), [x, z] = o.at(c); return { x, z, y: o.y, at: (d: number) => o.at(d + c) }; };
  const rows = Array.from({ length: N + 1 }, (_, i) => { const s = from + i * STEP, o = across(s); return [-EDGE, -HALF, -0.5, 0.5, HALF, EDGE].map((d) => { const [x, z] = o.at(d); return [x - k.x, h(x, z, o.y) + 0.045 - k.y, z - k.z]; }); });
  // At the ends of a bridge a curb or a wall stands under the outer edge: keep to the height of the path there.
  for (const r of rows) for (const [e, m] of [[1, 2], [0, 1], [4, 3], [5, 4]]) if (!(Math.abs(r[e][1] - r[m][1]) < 0.3)) r[e][1] = r[m][1];
  for (let i = 0; i < N; i++) for (let j = 0; j < 5; j++) {
    const a = rows[i][j], b = rows[i][j + 1], c = rows[i + 1][j + 1], d = rows[i + 1][j];
    if (![a, b, c, d].every((q) => q[1] === q[1]) || Math.abs(a[1] - c[1]) > 0.5) continue;
    D.quad(a, b, c, d, j === 0 || j === 4 ? LANE : PALE, M.CONCRETE);
    if (j === 2 && i % 7 < 2) { const m = (u: number[], v: number[], t: number) => u.map((q, e) => q + (v[e] - q) * t + (e === 1 ? 0.012 : 0)); D.quad(m(a, b, 0.42), m(a, b, 0.58), m(d, c, 0.58), m(d, c, 0.42), DASH); }
  }
  let r = Math.round(from) * 13 + 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  /** Ground beside the path, or NaN where it falls away or belongs to a bridge. */
  const bank = (o: ReturnType<typeof line>, d: number) => { const [x, z] = o.at(d), y = h(x, z, o.y), m = h(o.x, o.z, o.y); return Math.abs(y - m) < 0.45 && Math.abs(W.surface(x, z).y - y) < 0.08 ? y : NaN; };
  // Plants: bunches of prairie grass, coneflowers and asters.
  for (let s = from + 0.8; s < to; s += 1.7) for (const e of [1, -1]) {
    if (rnd() < 0.25) continue;
    const o = across(s + rnd()), d = e * (2.2 + rnd() * 1.3), y = bank(o, d); if (y !== y) continue;
    const [x, z] = o.at(d); if (W.collision.blocked(x, z, y + 0.3, y + 1)) continue;
    plant(D, x - k.x, y - k.y, z - k.z, rnd);
  }
  // Lamps on alternate sides, a bench beside every third one.
  for (let s = Math.ceil(from / 32) * 32, i = Math.round(s / 32); s < to; s += 32, i++) {
    const e = i % 2 ? 1 : -1, o = across(s), y = bank(o, e * 2.6); if (y !== y) continue;
    const [x, z] = o.at(e * 2.6), [u, v] = [o.x - x, o.z - z], q = k.at(x, z, Math.atan2(-v, u), y); if (W.collision.blocked(x, z, y + 0.3, y + 1)) continue;
    lamp(q); if (i % 3 === 0) { const t = across(s + 3), c = t.at(e * 2.75), f = bank(t, e * 2.75); if (f === f && !W.collision.blocked(c[0], c[1], f + 0.3, f + 1)) seat(k.at(c[0], c[1], Math.atan2(-v, u), f)); }
  }
};
function plant(D: Shape, x: number, y: number, z: number, rnd: () => number) {
  const kind = rnd(), n = 5 + Math.floor(rnd() * 3), tall = 0.45 + rnd() * 0.5, c = [0x6f8a3e, 0x8c9a4c, 0xa89a5a, 0x567a3a][Math.floor(rnd() * 4)];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + rnd(), s = Math.sin(a), q = Math.cos(a), l = 0.18 + rnd() * 0.28, w = 0.05, T = [x + q * l, y + tall * (0.75 + rnd() * 0.3), z + s * l];
    D.quad([x + s * w, y - 0.06, z - q * w], [x - s * w, y - 0.06, z + q * w], T, T, c, M.IVY, true);
    if (kind < 0.45) { const f = kind < 0.15 ? 0xc77aa5 : kind < 0.3 ? 0xe0b443 : 0x8a7fc0; D.quad([T[0] - 0.05, T[1], T[2]], [T[0], T[1] + 0.02, T[2] + 0.05], [T[0] + 0.05, T[1], T[2]], [T[0], T[1] + 0.02, T[2] - 0.05], f, 0, true); }
  }
}
/** Bowed steel post with its light over the path. +x points at the path. */
function lamp(p: Place) {
  const D = p.draw; D.cyl(0, 0, -0.2, 0.12, 0.2, 0.18, 10, 0x8b8f8d, M.CONCRETE);
  D.tube([[0, 0.05, 0], [-0.1, 1.6, 0], [0, 3, 0], [0.4, 4.05, 0], [1.05, 4.6, 0], [1.75, 4.72, 0], [2.2, 4.66, 0]], [0.09, 0.085, 0.08, 0.072, 0.065, 0.058, 0.05], 7, STEEL, G);
  D.box(2.1, 4.61, 0, 0.62, 0.05, 0.2, 0x7d8486, G); D.box(2.1, 4.575, 0, 0.5, 0.03, 0.15, 0xffe9c0, M.LAMP); p.post(0, 0, 0.12, 0, 3);
}
function seat(p: Place) { const D = p.draw; for (const s of [0.7, -0.7]) { D.box(0, 0.2, s, 0.4, 0.5, 0.07, STEEL, G, 'b'); D.beam([-0.18, 0.4, s], [-0.3, 0.88, s], 0.06, STEEL, G); } for (let i = 0; i < 4; i++) D.box(-0.16 + i * 0.12, 0.47, 0, 0.1, 0.045, 1.8, 0x9a7448, M.BOARDS); for (const y of [0.64, 0.8]) D.box(-0.235 - (y - 0.64) * 0.25, y, 0, 0.04, 0.11, 1.8, 0x9a7448, M.BOARDS); p.block([[-0.3, -0.9], [0.22, -0.9], [0.22, 0.9], [-0.3, 0.9]], 0, 0.5); }

/** Welcome board with the line of the trail and its cross streets. */
function map(p: Place, here: number) {
  const D = p.draw; for (const s of [0.95, -0.95]) { D.cyl(0, s, -0.2, 1.9, 0.05, 0.05, 8, STEEL, G); p.post(0, s, 0.08, 0, 1.9); }
  D.box(0.02, 1.35, 0, 0.06, 0.95, 2.6, 0xe9ebe6); p.block([[-0.04, -1.3], [0.08, -1.3], [0.08, 1.3], [-0.04, 1.3]], 0.85, 1.85);
  const art: Draw = (c, W, H) => {
    box(c, 0, 0, W, H, '#f3f4ef'); box(c, 0, 0, W, H * 0.2, TEAL); write(c, '606', W * 0.07, H * 0.1, W * 0.09, H * 0.13, '#ffffff', { weight: 900 }); write(c, 'WELCOME', W * 0.23, H * 0.1, W * 0.16, H * 0.09, '#ffffff', { weight: 700 });
    c.strokeStyle = '#d3d8d4'; c.lineWidth = 2; for (let i = 1; i < 14; i++) { c.beginPath(); c.moveTo((W * i) / 14, H * 0.24); c.lineTo((W * i) / 14, H * 0.96); c.stroke(); } for (const y of [0.38, 0.8]) { c.beginPath(); c.moveTo(0, H * y); c.lineTo(W, H * y); c.stroke(); }
    box(c, W * 0.06, H * 0.575, W * 0.88, H * 0.05, TEAL);
    ['RIDGEWAY', 'KIMBALL', 'HUMBOLDT', 'CALIFORNIA', 'WESTERN', 'MILWAUKEE', 'DAMEN', 'WALSH PARK'].forEach((t, i) => { const x = W * (0.06 + (0.88 * i) / 7); c.fillStyle = i === here ? '#d9772f' : TEAL; c.beginPath(); c.arc(x, H * 0.6, H * (i === here ? 0.055 : 0.035), 0, 7); c.fill(); write(c, t, Math.min(W * 0.93, Math.max(W * 0.07, x)), H * (i % 2 ? 0.75 : 0.47), W * 0.12, H * 0.055, '#2a3a3c', { font: SANS, weight: 700 }); });
    write(c, 'A FREIGHT LINE UNTIL 2001. A PARK SINCE 2015.', W * 0.5, H * 0.9, W * 0.7, H * 0.055, '#2a3a3c', { font: SANS, weight: 600 });
  };
  p.board(2.5, 0.9, art, 0.065, 1.35, 0, { px: 200, key: `606:${here}` }); p.board(2.5, 0.9, (c, W, H) => { box(c, 0, 0, W, H, TEAL); write(c, 'THE 606', W / 2, H / 2, W * 0.7, H * 0.5, '#ffffff', { weight: 900 }); }, -0.025, 1.35, 0, { a: Math.PI, px: 90, key: '606:back' });
}
/** Post with fingers that point the way. `left` and `right` are read from the side +x faces. */
function fingers(p: Place, left: string[], right: string[]) {
  const D = p.draw; D.box(0, 1.35, 0, 0.09, 3, 0.09, 0x174650, G); p.post(0, 0, 0.1, 0, 2.8);
  const put = (t: string, y: number, s: 1 | -1) => { D.box(0, y, s * 0.55, 0.05, 0.19, 1, 0x1d5a66); for (const f of [0, Math.PI]) p.board(0.98, 0.17, (c, W, H) => { box(c, 0, 0, W, H, TEAL); write(c, t, W / 2, H / 2, W * 0.8, H * 0.62, '#ffffff', { font: SANS, weight: 700 }); }, f ? -0.03 : 0.03, y, s * 0.55, { a: f, px: 200, key: `606:${t}` }); };
  left.forEach((t, i) => put(t, 2.7 - i * 0.24, 1)); right.forEach((t, i) => put(t, 2.7 - i * 0.24, -1));
}

/** Signs up at Damen Avenue and by the loop in Walsh Park. */
export function damenSigns(k: Kit) { const s = TRAIL.near(-2304, 641).s, o = line(s), b = line(s - 6), [x, z] = o.at(2.75), [X, Z] = b.at(2.75), [u, v] = TRAIL.dir(s), y = (a: number, c: number, q: number) => k.g.world.floor(a, c, q + 0.9).y; map(k.at(x, z, Math.atan2(u, v), y(x, z, o.y)), 6); fingers(k.at(X, Z, Math.atan2(u, v), y(X, Z, b.y)), ['WALSH PARK', 'EAST END'], ['MILWAUKEE AVE', 'WEST END']); }
export function walshSigns(k: Kit) { map(k.at(-1561.6, 721.4, 2.2), 7); fingers(k.at(-1558.4, 722.4, -Math.PI / 2), ['PLAYGROUND', 'THE 606'], ['ASHLAND AVE']); }
export function walshClear(g: Game) { clear(g, -1561.6, 721.4, 2.2); clear(g, -1558.4, 722.4, 1.5); }
