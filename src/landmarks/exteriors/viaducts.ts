import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { FAR, PAST, RISE } from '../../world/build/carve';
import { C, CURB_H } from '../../world/classes';
import { repave } from '../ground';
import { paving } from './crossings';
import { group, type Draw, type Kit } from './kit';
import { ABUTMENTS, HARBOR_PATH, type Side, type Under, UNDER_DRIVE } from './viaducts.data';
import { DECKS, LAMPS } from './viaducts.girders';
import { WALLS } from './viaducts.walls';
import { P as PROP } from '../../world/build/props';

/** Streets below Lake Shore Drive. The survey lets the bank slope down across the sidewalk; here the ground is cut upright (`world.carve`) and a wall stands at the cut: under the bridge up to
 *  its slab, before it as a wing that comes down with the bank. The walk goes through level, beams or an arch carry the slab, the parapet above has the bands and teeth of those bridges. */
const { hypot, max, min, abs, sin, cos, PI } = Math;
type XZ = [number, number]; type P3 = [number, number, number];
const spot = (u: Under, s: number, o: number): XZ => [u.at[0] + u.dir[0] * s - u.dir[1] * o, u.at[1] + u.dir[1] * s + u.dir[0] * o];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const THICK = 0.4;

/** A line cut into pieces of about a metre and a half; the corners stay. */
export const fine = (L: P3[], step = 1.5) => L.slice(1).flatMap((b, i) => { const a = L[i], n = max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1]) / step)); return Array.from({ length: n }, (_, k) => a.map((v, j) => mix(v, b[j], k / n)) as P3); }).concat([L[L.length - 1]]);

/** Underside and top of the slab of the bridge over a point, or null. */
function slab(k: Kit, x: number, z: number, y: number): [number, number] | null {
  let r: [number, number] | null = null; k.look(x, z);
  k.g.world.chunkAt(x, z)?.decks?.each(x, z, (h, t) => { if (h - t > y + 2.4 && h < y + 9 && (!r || h - t < r[0])) r = [h - t, h]; });
  return r;
}

/** What a wall is made of: its foot in the world from end to end [x, z, height of the ground before it], and where the bank is, 1 to the right of the way. */
type Foot = P3[]; interface Top { roof: boolean; top: number; /** Below another bridge farther along, or its edge. */ other?: true }
/** How far the slab reaches that begins at `a`: not on to that of another bridge farther along. */
const ends = (at: Top[], a: number) => { let b = a; for (let i = a + 1; i < min(at.length, b + 3); i++) if (at[i].roof && abs(at[i].top - at[b].top) < 1) b = i; return b; };
/** A wall at the edge of a cut: below a bridge up to its slab, elsewhere as high as the bank behind it, with a coping. At an end where nothing goes `on` it comes down in a straight line, or
 *  higher where the bank needs it. Returns what it found above each point. */
export function wall(k: Kit, F: Foot, e: -1 | 1, color: number, on = [false, false], shut = false): Top[] {
  const W = k.g.world, D = k.at(k.x, k.z, 0, 0), n = F.length, N = F.map((_, i) => { const a = F[max(0, i - 1)], b = F[min(n - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(-(b[1] - a[1]) / l) * e, ((b[0] - a[0]) / l) * e]; });
  const q = (i: number, o: number, y: number): P3 => [F[i][0] + N[i][0] * o - k.x, y, F[i][1] + N[i][1] * o - k.z], light = 0xc6bfae;
  const at = F.map(([x, z, y], i): Top => {
    const to = (b: number): XZ => [x + N[i][0] * b, z + N[i][1] * b], d = slab(k, ...to(0.45), y), h = max(...[0.3, 1, 2, 3].map((b) => { const [X, Z] = to(b); k.look(X, Z); return (d || !slab(k, X, Z, y)) ? W.top(X, Z).y : 0; }));
    return d && (shut || h > d[0] - 1.3) ? { roof: true, top: d[0] + 0.03 } : { roof: false, top: h }; // where the bank ends well below the slab the wall ends with it
  });
  const first = at.findIndex((t) => t.roof), last = first < 0 ? n : ends(at, first), bare = first < 0; for (let i = last + 1; i < n; i++) if (at[i].roof) { const [x, z] = F[i], h = max(...[0.3, 1, 2].map((b) => W.top(x + N[i][0] * b, z + N[i][1] * b).y)); at[i] = { roof: false, top: h, other: true }; }
  const wing = (from: number, to: number, down: boolean) => { const m = abs(to - from), high = at[from].top; for (let i = 0, j = from; i <= m; i++, j += Math.sign(to - from)) at[j].top = down ? max(at[j].top + 0.14, mix(high, F[to][2] + 0.35, i / (m || 1))) : at[j].top + 0.14; };
  if (bare) { for (const t of at) t.top += 0.14; for (const [i, j] of [[0, 1], [n - 1, n - 2]]) if (!on[i ? 1 : 0]) at[i].top = min(at[i].top, mix(F[i][2] + 0.4, at[j].top, 0.4)); } else { if (first > 0) wing(first - 1, 0, !on[0]); if (last < n - 1) wing(last + 1, n - 1, !on[1]); }
  for (let i = 0; i + 1 < n; i++) {
    const j = i + 1, roof = at[i].roof && at[j].roof, [t0, t1] = at[i].roof !== at[j].roof ? (at[i].roof ? [at[i].top, at[i].top] : [at[j].top, at[j].top]) : [at[i].top, at[j].top], f0 = F[i][2] - 0.5, f1 = F[j][2] - 0.5;
    D.draw.quad(q(i, 0, f0), q(j, 0, f1), q(j, 0, t1), q(i, 0, t0), color, M.CONCRETE);
    if (!roof) { // back, coping
      const o = THICK, g = [q(i, -0.06, t0 + 0.16), q(j, -0.06, t1 + 0.16), q(j, o + 0.06, t1 + 0.16), q(i, o + 0.06, t0 + 0.16)], h = g.map(([x, y, z]) => [x, y - 0.18, z]);
      D.draw.quad(q(i, o, f0), q(j, o, f1), q(j, o, t1), q(i, o, t0), color, M.CONCRETE);
      D.draw.quad(g[0], g[1], g[2], g[3], light, M.CONCRETE); D.draw.quad(h[0], h[1], g[1], g[0], light, M.CONCRETE); D.draw.quad(h[2], h[3], g[3], g[2], light, M.CONCRETE);
    }
    const [x0, , z0] = q(i, 0, 0), [x1, , z1] = q(j, 0, 0); D.fence(x0, z0, x1, z1, min(f0, f1), max(t0, t1) + (roof ? 0.2 : 0));
  }
  for (const i of [0, n - 1]) if (!on[i ? 1 : 0]) D.draw.quad(q(i, 0, F[i][2] - 0.5), q(i, THICK, F[i][2] - 0.5), q(i, THICK, at[i].top), q(i, 0, at[i].top), color, M.CONCRETE);
  // Where water has run down for eighty years: below the joints and from the ends of the slab, wide at the top.
  for (let i = bare ? 1 : first, m = 0; i < (bare ? n - 1 : last); i += 3, m++) {
    const w = 0.16 + (0.3 * ((m * 7) % 5)) / 4, t = at[i].top - 0.05, l = (t - F[i][2]) * (0.35 + (0.6 * ((m * 3) % 4)) / 3), [ax, , az] = q(i, -0.012, 0), [bx, , bz] = q(i + 1, -0.012, 0), L = hypot(bx - ax, bz - az), p = (s: number, y: number): P3 => [ax + ((bx - ax) * s) / L, y, az + ((bz - az) * s) / L], t1 = at[i + 1].top - 0.05, lo = min(t, t1);
    D.draw.quad(p(0.5 - w * 0.6, lo - l), p(0.5 + w * 0.5, lo - l), p(0.5 + w, lo), p(0.5 - w, lo), 0xa09a8b);
  }
  return at;
}
/** One side of a street below a bridge: its wall and the walk before it, one even piece as far as its curb. */
function flank(k: Kit, u: Under, S: Side, e: -1 | 1) {
  const Q = fine(S.line), at = wall(k, Q.map(([s, o, y]) => [...spot(u, s, o), y]), e, u.wall, [false, S.on === 'end'], true), a = at.findIndex((t) => t.roof), b = ends(at, a); if (a < 0) return null;
  const P = paving(k, 260), g = (s: number, o: number, y: number): P3 => { const [x, z] = spot(u, s, o); return [x, y + CURB_H + 0.014, z]; }, cls = S.kind === 'trail' ? C.TRAIL : C.SIDEWALK;
  const to = (s: number) => { const w = S.walk; if (typeof w === 'number') return w; const L = S.line; let i = 0; while (i < L.length - 2 && L[i + 1][0] < s) i++; return mix(w[i], w[i + 1], (s - L[i][0]) / (L[i + 1][0] - L[i][0])); };
  for (let i = S.curb ? max(0, a - 1) : 0; i < (S.curb ? min(Q.length - 1, b + 1) : Q.length - 1); i++) {
    const [p, r] = [Q[i], Q[i + 1]], v = [g(p[0], p[1], p[2]), g(r[0], r[1], r[2]), g(r[0], to(r[0]), r[2]), g(p[0], to(p[0]), p[2])] as const; P.quad(...v, cls); k.floors.quad(...v, 0.3, cls);
    if (S.curb) { const [m, n] = [v[3], v[2]], dn = ([x, y, z]: P3): P3 => [x, y - 0.2, z], back = ([x, y, z]: P3): P3 => [x - u.dir[1] * e * 0.16, y + 0.004, z + u.dir[0] * e * 0.16]; P.quad(dn(m), dn(n), n, m, C.CURB, true); P.quad(back(m), back(n), n, m, C.CURB); }
  }
  P.done();
  return { Q, at, a, b };
}

/** Beams from wall to wall that lie the way the Drive runs, or an arched slab, with lamps between them. */
function carry(k: Kit, u: Under, L: P3[], R: P3[]) {
  const D = k.at(k.x, k.z, 0, 0).draw, l0 = L[0], l1 = L[L.length - 1], r0 = R[0], r1 = R[R.length - 1], n = 8;
  const p = (f: number, t: number): [number, number] => [mix(mix(l0[0], l1[0], f), mix(r0[0], r1[0], f), t), mix(mix(l0[1], l1[1], f), mix(r0[1], r1[1], f), t)], base = mix(l0[2], r0[2], 0.5);
  const under = (f: number, t: number) => { const [x, z] = spot(u, ...p(f, t)); return slab(k, x, z, base)?.[0] ?? NaN; }, long = hypot(l1[0] - l0[0], l1[1] - l0[1]);
  const deep = (t: number) => { const h = abs(2 * t - 1); return u.span === 'girders' ? 0.34 + 0.72 * h ** 2.4 : u.span === 'arch' ? 0.1 + 1.15 * h ** 2.2 : 0.46; };
  const q = (f: number, t: number, w: number, y: number): P3 => { const [s, o] = p(f, t), [x, z] = spot(u, s + w, o); return [x - k.x, y, z - k.z]; };
  const m = u.span === 'beams' ? 4 : n, ts = Array.from({ length: m + 1 }, (_, i) => i / m), row = (f: number) => { const y = ts.map((t) => under(f, min(0.985, max(0.015, t)))); let w = y.find((v) => v === v) ?? NaN; return y.map((v) => (v === v ? (w = v) : w)); };
  if (u.span === 'arch') {
    const F = Array.from({ length: 7 }, (_, i) => 0.012 + (0.976 * i) / 6), Y = F.map(row);
    // The bridge crosses at an angle: at both ends the arch goes on as far as there is a slab over it.
    const out = [0, F.length - 1].map((i) => ts.map((t) => { const e = i ? 1 : -1, [s, o] = p(F[i], min(0.985, max(0.015, t))); let d = 0; while (d < 14) { const [x, z] = spot(u, s + e * (d + 0.25), o); if (slab(k, x, z, base) === null) break; d += 0.25; } return e * max(0, d - 0.1); })), W = (i: number, j: number) => (i === 0 ? out[0][j] : i === F.length - 1 ? out[1][j] : 0);
    for (let i = 0; i < F.length; i++) for (let j = 0; j < m; j++) {
      const y = (a: number, b: number) => Y[a][b] - deep(ts[b]);
      if (i + 1 < F.length) D.quad(q(F[i], ts[j], W(i, j), y(i, j)), q(F[i], ts[j + 1], W(i, j + 1), y(i, j + 1)), q(F[i + 1], ts[j + 1], W(i + 1, j + 1), y(i + 1, j + 1)), q(F[i + 1], ts[j], W(i + 1, j), y(i + 1, j)), u.beam, M.CONCRETE);
      if (!i || i === F.length - 1) D.quad(q(F[i], ts[j], W(i, j), y(i, j)), q(F[i], ts[j + 1], W(i, j + 1), y(i, j + 1)), q(F[i], ts[j + 1], W(i, j + 1), Y[i][j + 1] + 0.05), q(F[i], ts[j], W(i, j), Y[i][j] + 0.05), u.beam, M.CONCRETE);
    }
  } else {
    const N = Math.round(long / (u.span === 'beams' ? 2.1 : 2.9)), code = u.span === 'beams' ? M.CONCRETE : M.STEEL, w = u.span === 'beams' ? 0.2 : 0.17;
    for (let i = 0; i <= N; i++) {
      const f = 0.012 + (0.976 * i) / N, Y = row(f); if (Y[0] !== Y[0]) continue;
      for (let j = 0; j < m; j++) { const [a, b] = [ts[j], ts[j + 1]], [y0, y1] = [Y[j] - deep(a), Y[j + 1] - deep(b)];
        D.quad(q(f, a, -w, y0), q(f, b, -w, y1), q(f, b, w, y1), q(f, a, w, y0), u.beam, code);
        for (const s of [-w, w]) D.quad(q(f, a, s, y0), q(f, b, s, y1), q(f, b, s, Y[j + 1] + 0.05), q(f, a, s, Y[j] + 0.05), u.beam, code); }
    }
  }
  for (const [f, t] of lamps(long)) { const y = under(f, t); if (y !== y) continue; const [s, o] = p(f, t), [x, z] = spot(u, s, o), h = y - (u.span === 'arch' ? deep(t) : 0); D.box(x - k.x, h - 0.08, z - k.z, 0.5, 0.16, 0.5, 0x4b4f4c, M.STEEL); D.box(x - k.x, h - 0.25, z - k.z, 0.38, 0.18, 0.38, 0xffe6b8, M.LAMP); }
}
const lamps = (long: number) => { const n = max(2, Math.round(long / 9)); return Array.from({ length: n }, (_, i) => [0.18, 0.82].map((t) => [(i + 0.5) / n + 0.02, t])).flat(); };

/** The edge of the slab over a street: two bands in the face, and the teeth of the parapet. */
function edge(k: Kit, u: Under, a: P3, b: P3, out: -1 | 1) {
  const D = k.at(k.x, k.z, 0, 0).draw, l = hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l), E: { x: number; z: number; y: number }[] = [];
  for (let i = -2; i <= n + 2; i++) { // from below the bridge outward until it ends
    const f = i / n, s = mix(a[0], b[0], f), o = mix(a[1], b[1], f), y = mix(a[2], b[2], f); let hit: { x: number; z: number; y: number } | null = null;
    for (let d = -2.5; d < 5; d += 0.1) { const [x, z] = spot(u, s + out * d, o); let h = 0; k.g.world.chunkAt(x, z)?.decks?.each(x, z, (Y, t) => { if (Y - t > y + 2.4 && Y < y + 9 && t > 0.3) h = max(h, Y); }); if (h) hit = { x, z, y: h }; else if (hit) break; }
    if (hit) E.push(hit);
  }
  if (E.length < 4) return;
  const p = E[1], r = E[E.length - 2], L = hypot(r.x - p.x, r.z - p.z), ux = (r.x - p.x) / L, uz = (r.z - p.z) / L, [cx, cz] = spot(u, (a[0] + b[0]) / 2 - out * 6, (a[1] + b[1]) / 2), side = (cx - p.x) * -uz + (cz - p.z) * ux > 0 ? -1 : 1; // which side is out
  // The slab may bend: how far each point lies beside the straight line.
  const off = E.map((e) => ((e.x - p.x) * -uz + (e.z - p.z) * ux) * side).sort((v, w) => v - w), o0 = off[off.length >> 1], y = (s: number) => mix(p.y, r.y, s / L), q = (s: number, o: number, h: number): P3 => [p.x + ux * s - uz * side * (o0 + o) - k.x, y(s) + h, p.z + uz * s + ux * side * (o0 + o) - k.z];
  const bar = (s0: number, s1: number, o0_: number, o1: number, h0: number, h1: number, c: number) => { const A = q(s0, o0_, h0), B = q(s1, o0_, h0), F = q(s1, o1, h0), G = q(s0, o1, h0), up = (v: P3, s: number): P3 => [v[0], y(s) + h1, v[2]]; const [a1, b1, f1, g1] = [up(A, s0), up(B, s1), up(F, s1), up(G, s0)]; D.quad(G, F, f1, g1, c, M.CONCRETE); D.quad(g1, f1, b1, a1, c, M.CONCRETE); D.quad(A, B, F, G, c, M.CONCRETE); D.quad(A, B, b1, a1, c, M.CONCRETE); D.quad(G, A, a1, g1, c, M.CONCRETE); D.quad(B, F, f1, b1, c, M.CONCRETE); };
  bar(-0.6, L + 0.6, 0.0, 0.06, u.span === 'arch' ? -1.3 : -1.12, -0.5, u.rail); bar(-0.6, L + 0.6, 0.0, 0.1, 0.5, 0.66, u.rail); bar(-0.6, L + 0.6, 0.0, 0.1, 0.18, 0.34, u.rail); bar(-0.6, L + 0.6, 0.0, 0.14, -0.5, -0.24, u.rail);
  const m = Math.round(L / 2.4); for (let i = 0; i <= m; i++) { const s = (L * i) / m, big = i === 0 || i === m, w = big ? 0.55 : 0.3; bar(s - w, s + w, -0.32, 0.17, -0.02, big ? 1.32 : 1.08, u.rail); }
}

// ------------------------------------------------------------ pictures ----
/** A wall of broken tiles, each with a color of its own, set in dark mortar. `pick` gives the color at a place in metres. */
const tiles = (w: number, h: number, seed: number, pick: (x: number, y: number) => string): Draw => (c, W, H) => {
  let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, S = 0.2, k = W / w, n = Math.ceil(w / S), m = Math.ceil(h / S), J = Array.from({ length: (n + 1) * (m + 1) }, () => [rnd() * 0.62 - 0.31, rnd() * 0.62 - 0.31]);
  c.fillStyle = '#33404a'; c.fillRect(0, 0, W, H);
  const at = (i: number, j: number): XZ => [(i + J[j * (n + 1) + i][0]) * S * k, (j + J[j * (n + 1) + i][1]) * S * k];
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const Q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], mx = Q.reduce((s, q) => s + q[0], 0) / 4, my = Q.reduce((s, q) => s + q[1], 0) / 4, cut = rnd() < 0.5;
    c.fillStyle = pick(mx / k, h - my / k); c.beginPath(); Q.forEach(([x, y], a) => { const X = mx + (x - mx) * 0.88, Y = my + (y - my) * 0.88; if (a) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.fill();
    c.fillStyle = `rgba(${cut ? '255,255,255' : '10,20,40'},${(rnd() * 0.16).toFixed(3)})`; c.fill();
  }
};
/** The mosaic of 2011 at Belmont in broad strokes: water, a sail, houses, a wheel, records, balls and birds. */
const views = (w: number, h: number, turn: boolean) => tiles(w, h, turn ? 911 : 407, (x0, y) => {
  const x = turn ? w - x0 : x0, B = ['#2c6fae', '#58b4d6', '#1d3f7c', '#7fcbe0'], on = (cx: number, cy: number) => hypot(x - cx * w, y - cy * h), g = (v: string[], t: number) => v[abs(Math.floor(t)) % v.length];
  const sail = (x - 0.13 * w) / 2.6; if (y > 0.7 && y < 3.6 && sail > -0.95 * (1 - (y - 0.7) / 2.9) ** 0.6 && sail < 0.8 * (1 - (y - 0.7) / 2.9) ** 0.7) return sail < 0 ? (y > 2 ? '#e8b04a' : '#e58d34') : y > 2.6 ? '#ead9cc' : '#b34a4c';
  let d = on(0.27, 0.86); if (d < 1.5) return d < 0.5 ? '#f2d060' : g(['#e0752f', '#f0c348', '#c94a2c'], d * 3);
  for (const [cx, cy, R] of [[0.42, 0.42, 1.15], [0.6, 0.72, 0.8], [0.9, 0.36, 1.1]]) { d = on(cx, cy); if (d < R) return d < R * 0.32 ? (cx === 0.6 ? '#e2b13c' : '#cf4b35') : d % 0.4 < 0.2 ? '#1b1d24' : '#343a48'; } // records
  d = on(0.74, 0.5); if (d < 1.45) { const a = Math.atan2(y - 0.5 * h, x - 0.74 * w); return d > 1.2 ? '#22262c' : d < 0.22 || abs(sin(a * 6)) > 0.93 ? '#d8dde0' : '#6fc0a6'; } // the wheel
  for (const cx of [0.52, 0.955]) { d = on(cx, 0.2); if (d < 0.55) return abs(abs(x - cx * w) - 0.3) < 0.09 ? '#c33a30' : '#f1ece0'; }
  for (const [cx, cy] of [[0.34, 0.7], [0.66, 0.86], [0.83, 0.74]]) { const u = x - cx * w, v = y - cy * h; if (abs(v - abs(u) * 0.55 + 0.1) < 0.17 && abs(u) < 0.85) return cx === 0.66 ? '#e9e4d6' : '#b8412f'; }
  const roof = [1.7, 2.3, 1.2, 2.6, 1.9, 1.5, 2.2][Math.floor(x / 1.1) % 7]; if (x > 0.28 * w && x < 0.72 * w && y > 0.7 && y < roof) return (x % 1.1) % 0.5 < 0.22 && y % 0.6 < 0.3 ? '#f0cf69' : g(['#8a4a86', '#c9643c', '#3f8f7c', '#d79a3b', '#5a5fa6'], x / 1.1);
  const wave = 0.55 + 0.2 * sin(x * 1.7) + 0.1 * sin(x * 4.1); if (y < wave) return y < wave - 0.35 ? '#1c4f94' : '#8fd4de';
  return y > 2.2 + 0.7 * sin(x * 0.45) ? g(B, y * 2 + sin(x * 0.8) * 2) : g(['#4aa8c9', '#8bd0b9', '#5bb78c', '#3d86bf'], x * 0.33 + y);
});
/** The painted walls of 2017 at Fullerton: on the way from very small things to very large ones, cells, blossoms of the sea and planets on dark blue. */
const worlds = (w: number, seed: number): Draw => (c, W, H) => {
  const k = W / w; let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, col = ['#f3a13a', '#ef5f7d', '#39c0c8', '#8a5fd0', '#f4d65b', '#59cf8e', '#f07f3c', '#4d8df0'], pick = () => col[Math.floor(rnd() * col.length)];
  const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#0f4a63'); g.addColorStop(0.5, '#1d2f70'); g.addColorStop(1, '#241a4c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const dot = (x: number, y: number, R: number, f: string) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, R, 0, PI * 2); c.fill(); };
  for (let i = 0; i < 420; i++) dot(rnd() * W, rnd() * H, (0.012 + rnd() * 0.035) * k, i % 3 ? 'rgba(255,255,255,0.75)' : pick());
  for (let i = 0; i < 7; i++) { c.strokeStyle = pick(); c.globalAlpha = 0.5; c.lineWidth = 0.1 * k; c.beginPath(); const y = rnd() * H; c.moveTo(0, y); for (let x = 0; x <= W; x += k) c.lineTo(x, y + sin(x / k / (1.5 + i * 0.4) + i) * 0.6 * k); c.stroke(); } c.globalAlpha = 1;
  for (let i = 0; i < 17; i++) {
    const x = ((i + 0.3 + rnd() * 0.5) / 17) * W, y = H * (0.25 + rnd() * 0.5), R = (0.5 + rnd() * 0.95) * k, a = pick(), b = pick(), t = i % 4, n = 10 + Math.floor(rnd() * 8);
    if (t === 0) { for (let j = 0; j < n; j++) { const f = (j / n) * PI * 2; dot(x + cos(f) * R, y + sin(f) * R, R * 0.24, a); } dot(x, y, R * 0.92, b); dot(x, y, R * 0.62, '#16204e'); dot(x, y, R * 0.34, a); } // a cell
    else if (t === 1) { c.strokeStyle = a; c.lineWidth = R * 0.07; for (let j = 0; j < n * 2; j++) { const f = (j / n) * PI; c.beginPath(); c.moveTo(x + cos(f) * R * 0.3, y + sin(f) * R * 0.3); c.lineTo(x + cos(f) * R * 1.15, y + sin(f) * R * 1.15); c.stroke(); dot(x + cos(f) * R * 1.15, y + sin(f) * R * 1.15, R * 0.07, b); } dot(x, y, R * 0.42, b); dot(x, y, R * 0.2, '#fff3d0'); }
    else if (t === 2) { for (let j = 5; j; j--) dot(x, y, (R * j) / 5, j % 2 ? a : b); }
    else { dot(x, y, R, a); c.save(); c.beginPath(); c.arc(x, y, R, 0, PI * 2); c.clip(); c.fillStyle = b; for (let j = -2; j < 3; j++) c.fillRect(x - R, y + j * R * 0.4, R * 2, R * 0.17); c.restore(); c.strokeStyle = '#f7e7bd'; c.lineWidth = R * 0.08; c.beginPath(); c.ellipse(x, y, R * 1.5, R * 0.36, -0.3, 0, PI * 2); c.stroke(); }
  }
};

function below(u: Under) {
  return (k: Kit) => {
    const [l, r] = [flank(k, u, u.left, -1), flank(k, u, u.right, 1)]; for (const [e, L] of u.walls ?? []) wall(k, fine(L, 2.4), e, u.wall, [true, false]); if (!l || !r) return;
    const cut = (w: NonNullable<ReturnType<typeof flank>>) => w.Q.slice(w.a, w.b + 1), [A, B] = [cut(l), cut(r)]; carry(k, u, A, B);
    edge(k, u, A[0], B[0], -1); { const far = (w: typeof l) => w.Q[w.at.length - 1 - [...w.at].reverse().findIndex((t) => t.roof || t.other)]; edge(k, u, far(l), far(r), 1); }
    if (u.art) [A, B].forEach((Q, i) => {
      // One flat picture for each straight stretch would show a seam, so it hangs on the straight line between the ends, just before the wall.
      const e = i ? 1 : -1, a = Q[0], b = Q[Q.length - 1], w = hypot(b[0] - a[0], b[1] - a[1]) - 0.5, o = e > 0 ? min(...Q.map((q) => q[1])) : max(...Q.map((q) => q[1])), y0 = max(a[2], b[2]) + CURB_H + 0.12, top = min(...(i ? r : l).at.slice((i ? r : l).a, (i ? r : l).b + 1).map((t) => t.top)) - 0.12, h = top - y0, [x, z] = spot(u, (a[0] + b[0]) / 2, o - e * 0.03);
      // Its reader looks at the wall: the board faces across the street.
      k.at(x, z, Math.atan2(-(u.dir[0] * -e), -u.dir[1] * -e), 0).board(w, h, u.art === 'views' ? views(w, h, i > 0) : worlds(w, i ? 77 : 1234), 0, y0 + h / 2, 0, { px: 40 });
    });
  };
}

/** An even walk along the foot of a wall, over whatever scraps of ground the map has there. */
function lay(k: Kit, F: Foot, e: 1 | -1, wide: number, cls: number) {
  const P = paving(k, 260), L = fine(F), v = L.map(([x, z, y], i) => { const a = L[max(0, i - 1)], b = L[min(L.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]); return [[x, y + CURB_H + 0.014, z], [x + ((b[1] - a[1]) / l) * e * wide, y + CURB_H + 0.02 + (wide * FAR) / 4.6 * 0.65, z - ((b[0] - a[0]) / l) * e * wide]]; });
  for (let i = 0; i + 1 < L.length; i++) { const q = [v[i][0], v[i + 1][0], v[i + 1][1], v[i][1]] as const; P.quad(...q, cls); k.floors.quad(...q, 0.3, cls); }
  P.done();
}

/** The southeast corner of Belmont and the ramp: one slab with a curb around it, over the scraps the map has there. It starts at the wall and joins the walk below the bridge. */
const CORNER: XZ[] = [[975.45, -2293.75], [978.3, -2293.1], [979.9, -2291.8], [980.9, -2290.3], [981.1, -2289.1], [978.95, -2287.65], [975.5, -2285.55], [973.6, -2288.6]];
function corner(k: Kit) {
  const P = paving(k, 260), y = 2.6 + CURB_H + 0.075, at = ([x, z]: XZ, h = y): P3 => [x, h, z], M0 = CORNER[7], inn = ([x, z]: XZ): XZ => { const dx = 976.6 - x, dz = -2289.6 - z, l = hypot(dx, dz); return [x + (dx / l) * 0.17, z + (dz / l) * 0.17]; };
  for (let i = 0; i < 6; i += 2) { const v = [at(M0), at(CORNER[i]), at(CORNER[i + 1]), at(CORNER[i + 2])] as const; P.quad(...v, C.SIDEWALK); k.floors.quad(...v, 0.3, C.SIDEWALK); }
  for (let i = 0; i < 6; i++) { const [a, b] = [CORNER[i], CORNER[i + 1]]; P.quad(at(a, y - 0.3), at(b, y - 0.3), at(b), at(a), C.CURB, true); P.quad(at(a, y + 0.005), at(b, y + 0.005), at(inn(b), y + 0.005), at(inn(a), y + 0.005), C.CURB); }
  P.done();
}

/** Cut the ground along the foot of a wall, `reach` metres before it. With `on` it begins inside another cut, so that nothing is left between the two. */
function strip(g: Game, e: 1 | -1, F: Foot, reach: number, on = false) {
  const by = (d: number) => F.map((_, i): XZ => { const a = F[max(0, i - 1)], b = F[min(F.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]); return [F[i][0] - ((b[1] - a[1]) / l) * e * d, F[i][1] + ((b[0] - a[0]) / l) * e * d]; }), [I, O] = [by(0.12), by(-reach)];
  const back = (p: XZ, q: XZ): XZ => { const l = hypot(p[0] - q[0], p[1] - q[1]); return [p[0] + ((p[0] - q[0]) / l) * 6, p[1] + ((p[1] - q[1]) / l) * 6]; };
  if (on) g.world.carve([back(I[0], I[1]), ...I], [back(O[0], O[1]), ...O], [F[0], ...F].map((p) => [p[2], p[2] + 0.06]), true); else {
    const far = (p: XZ, q: XZ): XZ => { const l = hypot(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + ((p[0] - q[0]) / l) * PAST, p[1] + ((p[1] - q[1]) / l) * PAST]; }, n = F.length - 1, y = (p: P3, up = 0): XZ => [p[2] + up, p[2] + (reach * FAR) / 4.6 + up]; // climbs at both ends, so that no step lies across the walk
    g.world.carve([far(I[0], I[1]), ...I, far(I[n], I[n - 1])], [far(O[0], O[1]), ...O, far(O[n], O[n - 1])], [y(F[0], RISE), ...F.map((p) => y(p)), y(F[n], RISE)]);
  }
  g.world.clearing([...by(1.2), ...by(-1.2).reverse()], { banks: on, cars: false, furniture: false });
}

/** Below an expressway: girders that run with it from end to end, on beams from column to column. */
const DEEP = 0.62;
function girders(k: Kit, [X, Z, ux, uz, half]: (typeof DECKS)[number]) {
  const D = k.at(k.x, k.z, 0, 0).draw, W = k.g.world, at = (s: number, o: number): XZ => [X + ux * s - uz * o, Z + uz * s + ux * o], STEP = 3, n = Math.round((half * 2 - 1.4) / 2.6);
  /** Underside at a point where there is room below it. */
  const roof = (x: number, z: number) => { k.look(x, z); const g = W.surface(x, z).y; let r = NaN; W.chunkAt(x, z)?.decks?.each(x, z, (h, t) => { if (h - t > g + 0.15 && h - g < 14 && !(h - t > r)) r = h - t; }); return r; };
  const beam = (a: number[], b: number[], ya: number, yb: number, w: number, deep: number, color: number, code: number) => {
    const l = hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * w, nz = ((b[0] - a[0]) / l) * w, q = (p: number[], e: number, y: number): P3 => [p[0] + nx * e - k.x, y, p[1] + nz * e - k.z];
    D.quad(q(a, -1, ya - deep), q(b, -1, yb - deep), q(b, 1, yb - deep), q(a, 1, ya - deep), color, code); for (const e of [-1, 1]) D.quad(q(a, e, ya - deep), q(b, e, yb - deep), q(b, e, yb + 0.06), q(a, e, ya + 0.06), color, code);
  };
  for (let i = 0; i <= n; i++) {
    const o = -half + 0.7 + (i * (half * 2 - 1.4)) / n, run: [number, number][] = []; if (roof(...at(0, o)) !== roof(...at(0, o))) continue;
    for (const e of [-1, 1]) for (let s = e < 0 ? -STEP : 0; abs(s) <= 57; s += e * STEP) { let y = roof(...at(s, o)); const was = (e < 0 ? run[0] : run[run.length - 1])?.[1] ?? y; const on = abs(y - was) > 0.6; if (on) y = NaN; const put = (s: number, y: number) => { if (e < 0) run.unshift([s, y]); else run.push([s, y]); }; if (y === y) { put(s, y); continue; } for (let d = STEP - 0.4; d > 0.3; d -= 0.4) { const v = roof(...at(s - e * (STEP - d), o)); if (abs(v - was) < 0.6) { put(s - e * (STEP - d), v); break; } } if (on) put(s + e * 1.6, was); break; } // on into the bank, but not down to another slab
    // Long pieces as far as the underside is straight.
    for (let a = 0; a < run.length - 1;) { let b = run.length - 1; while (b > a + 1 && run.slice(a + 1, b).some(([s, y]) => abs(mix(run[a][1], run[b][1], (s - run[a][0]) / (run[b][0] - run[a][0])) - y) > 0.07)) b--; beam(at(run[a][0], o), at(run[b][0], o), run[a][1], run[b][1], 0.17, DEEP, 0x6d7469, M.STEEL); a = b; }
  }
  const col: XZ[] = [], seen = new Set<object>(); for (const [u, v] of [[0, 0], [50, 0], [-50, 0], [0, 50], [0, -50]]) { const c = W.chunkAt(X + u, Z + v); if (!c || seen.has(c)) continue; seen.add(c); const { px, py, pt } = c.raw as Record<string, ArrayLike<number>>, q = 256 / 65535; for (let i = 0; i < (pt?.length ?? 0); i++) if (pt[i] === PROP.PIER) { const x = c.x0 + px[i] * q, z = c.z0 + py[i] * q, s = (x - X) * ux + (z - Z) * uz, o = -(x - X) * uz + (z - Z) * ux; if (abs(s) < 57 && abs(o) < half) col.push([x, z]); } }
  const done = new Set<number>(); col.forEach((_, i) => {
    if (done.has(i)) return; const row = [i]; for (let grew = true; grew;) { grew = false; col.forEach((q, j) => { if (row.includes(j) || done.has(j)) return; const near = row.find((r) => { const dx = q[0] - col[r][0], dz = q[1] - col[r][1], l = hypot(dx, dz); return l > 2 && l < 10 && abs(dx * ux + dz * uz) < l * 0.75; }); if (near !== undefined) { row.push(j); grew = true; } }); } for (const r of row) done.add(r);
    if (row.length < 2) return; const o = (j: number) => -(col[j][0] - X) * uz + (col[j][1] - Z) * ux; row.sort((a, b) => o(a) - o(b)); const a = col[row[0]], b = col[row[row.length - 1]], l = hypot(b[0] - a[0], b[1] - a[1]), e = 1.1 / l, A = [a[0] - (b[0] - a[0]) * e, a[1] - (b[1] - a[1]) * e], B = [b[0] + (b[0] - a[0]) * e, b[1] + (b[1] - a[1]) * e], ya = roof(...a), yb = roof(...b); if (!(ya > 0 && yb > 0) || row.some((j) => { const q = col[j], t = ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / (l * l); return hypot(a[0] + (b[0] - a[0]) * t - q[0], a[1] + (b[1] - a[1]) * t - q[1]) > 0.7; })) return;
    beam(A, B, ya, yb, 0.55, DEEP + 0.6, 0xb2ac9f, M.CONCRETE); for (const [q, y, s] of [[A, ya, -1], [B, yb, 1]] as [number[], number, number][]) { const nx = (-(B[1] - A[1]) / (l + 2.2)) * 0.55, nz = ((B[0] - A[0]) / (l + 2.2)) * 0.55, f = (t: number, h: number): P3 => [q[0] + nx * t * s - k.x, y + h, q[1] + nz * t * s - k.z]; D.quad(f(-1, -DEEP - 0.6), f(1, -DEEP - 0.6), f(1, 0.06), f(-1, 0.06), 0xb2ac9f, M.CONCRETE); }
  });
}

/** Lamps on the underside, where there is one within a step. */
function lights(k: Kit, at: XZ[]) {
  const D = k.at(k.x, k.z, 0, 0).draw, W = k.g.world;
  for (const [X, Z] of at) for (const [u, v] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [2.5, 2.5], [-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5]]) {
    const x = X + u, z = Z + v, g = W.surface(x, z).y; let y = NaN; k.look(x, z); W.chunkAt(x, z)?.decks?.each(x, z, (h, t) => { if (h - t > g + 3 && h - g < 13 && !(h - t > y)) y = h - t; }); if (y !== y) continue;
    D.box(x - k.x, y - 0.08, z - k.z, 0.5, 0.16, 0.5, 0x55595a, M.STEEL); D.box(x - k.x, y - 0.25, z - k.z, 0.38, 0.18, 0.38, 0xffe6b8, M.LAMP); break;
  }
}

export function viaducts(g: Game) {
  const lit = new Map<string, XZ[]>(); for (let i = 0; i < LAMPS.length; i += 2) { const p: XZ = [LAMPS[i], LAMPS[i + 1]], k = `${Math.floor(p[0] / 64)}_${Math.floor(p[1] / 64)}`; lit.set(k, [...(lit.get(k) ?? []), p]); }
  for (const [k, L] of lit) group(g, `under-lights${k}`, L[0][0], L[0][1], 'chunk', (kit) => lights(kit, L)); g.world.lamps(lit.size ? [...lit.values()].flat() : [], 0.5);
  DECKS.forEach((d, i) => group(g, `girders${i}`, d[0], d[1], 'chunk', (k) => girders(k, d)));
  // Walls that stand close together share a site.
  const near = new Map<string, typeof WALLS>(); for (const w of [...WALLS, ...ABUTMENTS]) { strip(g, w[0], w[2], w[1]); const [x, z] = w[2][w[2].length >> 1], k = `${Math.floor(x / 64)}_${Math.floor(z / 64)}`; near.set(k, [...(near.get(k) ?? []), w]); }
  for (const [k, L] of near) { const [x, z] = L[0][2][L[0][2].length >> 1]; group(g, `bankwalls${k}`, x, z, 'chunk', (kit) => { for (const w of L) wall(kit, fine(w[2]), w[0], 0xa39d90, [false, false], ABUTMENTS.includes(w)); }); }
  // The bridge over the mouth of Diversey Harbor has the same parapet, seen from the harbor.
  group(g, 'belmont-corner', 977, -2290, 'chunk', corner); repave(g, [[974, -2293], [979.5, -2293], [979, -2316], [964, -2316]], { [C.WALL]: C.HIGHWAY }, true);
  const mouth = { at: [1493, -1390], dir: [1, 0], span: 'beams', rail: 0xbdb5a2 } as unknown as Under; group(g, 'viaduct-diversey', 1474, -1390, 'chunk', (k) => { edge(k, mouth, [-18.5, -9.5, 0.6], [-18.5, 10.5, 0.6], -1); lay(k, HARBOR_PATH, 1, 2.6, C.SIDEWALK); });
  g.world.clearing([[1474, -1381.8], [1488, -1381.8], [1488, -1380.4], [1474, -1380.4]], { trees: false, cars: false });
  // Ravenswood and Roscoe: a mapped wall on the corner lawn before the wall that holds the bank, with nothing behind it.
  g.world.clearing([[-1975.4, -2391.6], [-1960.6, -2390.2], [-1960.6, -2388.4], [-1972.6, -2388.2], [-1975.4, -2389.8]], { trees: false, furniture: false, cars: false, banks: true });
  // Beside the walk at -1924,-979 a mapped wall held a box of gravel three metres high, open behind, with the bank five metres farther back.
  g.world.clearing([[-1929.4, -985.5], [-1919.7, -985.5], [-1919.7, -978.4], [-1929.4, -978.4]], { trees: false, furniture: false, cars: false, banks: true });
  // The bank under the west end of the bridge at the river near Diversey: scraps of lawn between slabs.
  repave(g, [[-2356, -940.5], [-2352, -947], [-2341.5, -949], [-2341.5, -936.5], [-2349, -937.5]], { [C.LAWN]: C.WALL, [C.GRASS]: C.WALL, [C.PAVED]: C.WALL, [C.PLAZA]: C.WALL }); repave(g, [[-2349.5, -942], [-2349.5, -948], [-2341.5, -949], [-2341.5, -939.5]], { [C.SIDEWALK]: C.WALL });
  // Augusta Boulevard below the railroad: the survey let the bank run out over the west lane and the walk.
  g.world.lower([-635, 2249, -631, 2261], (_x, z) => 3.63 + max(0, z - 2250) * 0.05);
  for (const u of UNDER_DRIVE) {
    const { left: L, right: R } = u, P = (S: Side, e: number, out = 0) => S.line.map(([s, o]) => spot(u, s, o + e * out)), all = [...P(L, -1, 0.5), ...P(R, 1, 0.5).reverse()];
    g.world.carve(P(L, -1, 0.12), P(R, 1, 0.12), L.line.map((p, i) => [p[2], R.line[i][2]]), true);
    g.world.clearing(all, { furniture: false, cars: false }); g.world.clearing([...P(L, -1, 0.5).slice(1, -1), ...P(R, 1, 0.5).slice(1, -1).reverse()], { posts: true, furniture: u.id !== 'irving' }); // a bus shelter stands at the bridge there g.world.clearing([...P(L, -1, 5), ...P(R, 1, 5).reverse()], { trees: false, furniture: false, cars: false, banks: true });
    for (const [e, F] of u.walls ?? []) strip(g, e, F, 4, true);
    if (u.lawn) g.world.clearing(Array.from({ length: 12 }, (_, i): XZ => [u.at[0] + cos(i * PI / 6) * u.lawn!, u.at[1] + sin(i * PI / 6) * u.lawn!]), { trees: false, furniture: false, cars: false, turf: true });
    const n = L.line.length - 2, long = hypot(L.line[n][0] - L.line[1][0], L.line[n][1] - L.line[1][1]), at = (f: number, t: number): XZ => { const m = (S: Side, j: number) => mix(S.line[1][j], S.line[n][j], f); return spot(u, mix(m(L, 0), m(R, 0), t), mix(m(L, 1), m(R, 1), t)); };
    g.world.lamps(lamps(long).map(([f, t]) => at(f, t)), 0.55);
    const m = at(0.5, 0.5); group(g, `viaduct-${u.id}`, m[0], m[1], 'chunk', below(u));
  }
}
