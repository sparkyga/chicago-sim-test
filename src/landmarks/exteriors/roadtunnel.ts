import * as THREE from 'three';
import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Bore } from '../../world/bores';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { repave } from '../ground';
import { geometry } from '../../render/models';
import { paving } from './crossings';
import { group, type Kit } from './kit';
import { RAMP } from './passages.banks';
import { CUTS, MOUTHS, RAMPS, TUBE, WALLS, type XZ } from './roadtunnel.data';
import { fine, wall } from './viaducts';

/** The road that dives under the Drive at Oak Street. `World.bore` leaves the ground above it whole, `World.carve` cuts it upright before the mouths; the ditches that the map has behind the walls of
 *  the ramp are filled as the survey has them. Here are road, walls, ceiling, portals and lamps, and the walls of the ramp that the map lacks. */
const { hypot, max, min, round } = Math;
type P3 = [number, number, number];
const LEDGE = 0.5, UP = 0.17, GREY = 0xb7afa0, CAP = 0xcac3b4, DAMP = 0x86806f, PALE = 0xc9c4b5, RAIL = 0x3b4a45, ROAD = 0x64666d;
const mix = (a: number, b: number, t: number) => a + (b - a) * t, to = (a: XZ, b: XZ, m: number): XZ => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + ((b[0] - a[0]) * m) / l, a[1] + ((b[1] - a[1]) * m) / l]; };
interface Cut { l: XZ; r: XZ; c: XZ; y: number }

function build(dry: THREE.Material) {
  return (k: Kit) => {
    const W = k.g.world, p = k.at(k.x, k.z, 0, 0), D = p.draw, S = new Shape(), P = paving(k, 260), L = paving(k), at = ([x, z]: XZ, y: number): P3 => [x - k.x, y, z - k.z], low = ([x, z]: XZ, y: number): P3 => [x - k.x, y - k.y, z - k.z];
    /** Upright sheet from a to b, seen from the right of the way there. */
    const sheet = (a: XZ, b: XZ, a0: number, b0: number, a1: number, b1: number, color: number, code: number = M.CONCRETE) => D.quad(at(a, a0), at(b, b0), at(b, b1), at(a, a1), color, code);
    const solid = (a: XZ, b: XZ, out: 1 | -1, y0: number, y1: number, t = 0.4) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / l) * out * t, nz = ((b[0] - a[0]) / l) * out * t; p.block([a, b, [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]].map(([x, z]) => [x - k.x, z - k.z]), y0, y1); };
    /** A raised edge along the foot of a wall, `s` the side seen northward. One can step onto it. */
    const ledge = (a: Cut, b: Cut, s: 'l' | 'r') => {
      const o = s === 'l' ? 'r' : 'l', [q, w, e, f] = [a[s], b[s], to(b[s], b[o], LEDGE), to(a[s], a[o], LEDGE)], [y0, y1] = [a.y + UP, b.y + UP];
      const top = s === 'l' ? [q, f, e, w] : [f, q, w, e], h = s === 'l' ? [y0, y0, y1, y1] : [y0, y0, y1, y1]; S.quad(low(top[0], h[0]), low(top[1], h[1]), low(top[2], h[2]), low(top[3], h[3]), CAP, M.CONCRETE);
      if (s === 'l') sheet(f, e, a.y - 0.1, b.y - 0.1, y0, y1, GREY); else sheet(e, f, b.y - 0.1, a.y - 0.1, y1, y0, GREY);
      k.floors.quad([q[0], y0, q[1]], [w[0], y1, w[1]], [e[0], y1, e[1]], [f[0], y0, f[1]], 0.3, C.PAVED);
    };
    /** Lines on the road: yellow on the left, white on the right, short ones between the lanes. */
    const lines = (a: Cut, b: Cut, put: (q: XZ[], ya: number, yb: number, cls: number) => void, from: number) => {
      const l = hypot(b.c[0] - a.c[0], b.c[1] - a.c[1]), ux = (b.c[0] - a.c[0]) / l, uz = (b.c[1] - a.c[1]) / l, q = (s: number, o: number): XZ => [a.c[0] + ux * s - uz * o, a.c[1] + uz * s + ux * o], bar = (s0: number, s1: number, o: number, w: number, cls: number) => put([q(s0, o - w), q(s0, o + w), q(s1, o + w), q(s1, o - w)], mix(a.y, b.y, s0 / l), mix(a.y, b.y, s1 / l), cls);
      const north = uz < 0 ? 1 : -1; bar(0, l, -3.72 * north, 0.07, C.PAINT_YELLOW); bar(0, l, 3.72 * north, 0.07, C.PAINT_WHITE);
      for (let s = -(from % 12); s < l; s += 12) if (s + 3 > 0) bar(max(0, s), min(l, s + 3), 0, 0.06, C.PAINT_WHITE);
    };
    let run = 0;
    TUBE.slice(1).forEach((b, i) => {
      const a = TUBE[i], e = 0.9, wide = (c: typeof a): [XZ, XZ] => [to(c.l, c.r, -e), to(c.r, c.l, -e)], [al, ar] = wide(a), [bl, br] = wide(b), l = hypot(b.c[0] - a.c[0], b.c[1] - a.c[1]);
      S.quad(low(a.l, a.y), low(a.r, a.y), low(b.r, b.y), low(b.l, b.y), ROAD);
      D.quad(at(al, a.roof), at(bl, b.roof), at(br, b.roof), at(ar, a.roof), 0xb5b0a4, M.CONCRETE); // wider than the road, or the sun gets in along the edge
      lines(a, b, (q, y0, y1, cls) => S.quad(low(q[0], y0 + 0.014), low(q[1], y0 + 0.014), low(q[2], y1 + 0.014), low(q[3], y1 + 0.014), cls === C.PAINT_YELLOW ? 0xf3c64a : 0xe9e6de), run); run += l;
      for (const s of ['l', 'r'] as const) {
        const f = s === 'l', [u, v, yu, yv, ru, rv] = f ? [a.l, b.l, a.y, b.y, a.roof, b.roof] : [b.r, a.r, b.y, a.y, b.roof, a.roof], d = 1.1;
        sheet(u, v, yu - 0.2, yv - 0.2, yu + d, yv + d, DAMP); sheet(u, v, yu + d, yv + d, ru + 0.03, rv + 0.03, PALE); solid(a[s], b[s], f ? -1 : 1, min(a.y, b.y) - 0.5, max(a.roof, b.roof)); ledge(a, b, s);
        // Lamps where wall and ceiling meet, and the cable between them.
        const n = round(l / 5.2), o = f ? 'r' : 'l', X = (t: number, off: number, dn: number): P3 => { const q: XZ = [mix(a[s][0], b[s][0], t), mix(a[s][1], b[s][1], t)], w: XZ = [mix(a[o][0], b[o][0], t), mix(a[o][1], b[o][1], t)]; return at(to(q, w, off), mix(a.roof, b.roof, t) - dn); };
        for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, g = 0.55 / l; D.beam(X(t - g, 0.14, 0.2), X(t + g, 0.14, 0.2), 0.2, 0x4b4f4c, M.STEEL); D.beam(X(t - g * 0.9, 0.2, 0.27), X(t + g * 0.9, 0.2, 0.27), 0.13, 0xffe6b8, M.LIT); }
        D.beam(X(0.002, 0.05, 0.1), X(0.998, 0.05, 0.1), 0.045, 0x6d6a62, M.STEEL);
      }
    });
    MOUTHS.forEach((m, e) => {
      const [a, b] = m, T = e ? TUBE[TUBE.length - 1] : TUBE[0], q = (c: Cut, y = c.y): [P3, P3] => [[c.l[0], y, c.l[1]], [c.r[0], y, c.r[1]]], [a0, a1] = q(a), [b0, b1] = q(b); { const on = (p: P3, q: P3): P3 => { const l = hypot(p[0] - q[0], p[2] - q[2]); return [p[0] + ((p[0] - q[0]) / l) * 0.25, p[1] - 0.012, p[2] + ((p[2] - q[2]) / l) * 0.25]; }; P.quad(a0, a1, b1, b0, C.HIGHWAY); P.quad(b0, b1, on(b1, a1), on(b0, a0), C.HIGHWAY); } // runs on a little under the edge of the map's road
      lines(a, b, (v, y0, y1, cls) => L.quad([v[0][0], y0 + 0.012, v[0][1]], [v[1][0], y0 + 0.012, v[1][1]], [v[2][0], y1 + 0.012, v[2][1]], [v[3][0], y1 + 0.012, v[3][1]], cls), e ? run : 5);
      // The portal: the end of the slab with what lies on it, a coping and a rail. Seen from outside, from its left to its right.
      const [u, v] = e ? [a.r, a.l] : [a.l, a.r], l = hypot(v[0] - u[0], v[1] - u[1]), nx = (v[1] - u[1]) / l, nz = -(v[0] - u[0]) / l; // into the slab
      const spot = (s: number, o: number): XZ => [u[0] + ((v[0] - u[0]) * s) / l + nx * o, u[1] + ((v[1] - u[1]) * s) / l + nz * o], g = (s: number) => { let h = T.roof + 0.4; for (const o of [0.6, 1.2, 2]) { const [x, z] = spot(s, o); k.look(x, z); h = max(h, W.top(x, z).y); } return h; };
      const n = 5, s0 = -0.4, s1 = l + 0.4, h = Array.from({ length: n + 1 }, (_, i) => g(mix(0, l, i / n))), hi = max(...h) + 0.16, y0 = T.roof - 0.01, t = 0.45, A = spot(s0, 0), B = spot(s1, 0), A1 = spot(s0, t), B1 = spot(s1, t);
      sheet(A, B, y0, y0, hi, hi, GREY); sheet(B1, A1, min(...h) - 0.4, min(...h) - 0.4, hi, hi, GREY); D.quad(at(spot(0, -0.02), y0), at(spot(l, -0.02), y0), at(spot(l, t), y0), at(spot(0, t), y0), GREY, M.CONCRETE, true);
      const c = (s: number, o: number, y: number) => at(spot(s, o), y), lip = 0.07, H = hi + 0.12; D.quad(c(s0, -lip, H), c(s1, -lip, H), c(s1, t + lip, H), c(s0, t + lip, H), CAP, M.CONCRETE); D.quad(c(s0, -lip, hi), c(s1, -lip, hi), c(s1, -lip, H), c(s0, -lip, H), CAP, M.CONCRETE); D.quad(c(s1, t + lip, hi), c(s0, t + lip, hi), c(s0, t + lip, H), c(s1, t + lip, H), CAP, M.CONCRETE);
      D.quad(c(s0, t + lip, hi), c(s1, t + lip, hi), c(s1, -lip, hi), c(s0, -lip, hi), CAP, M.CONCRETE); for (const [s, d] of [[s0, 1], [s1, -1]]) { const [f, b2] = d > 0 ? [t, 0] : [0, t]; D.quad(c(s, f, y0), c(s, b2, y0), c(s, b2, H), c(s, f, H), GREY, M.CONCRETE); }
      const mid = t / 2, N = round(l / 1.9); for (const y of [0.95, 0.5]) D.beam(c(s0, mid, H + y), c(s1, mid, H + y), 0.055, RAIL, M.STEEL); for (let i = 0; i <= N; i++) { const s = mix(s0 + 0.03, s1 - 0.03, i / N); D.beam(c(s, mid, H), c(s, mid, H + 0.95), 0.055, RAIL, M.STEEL); }
      p.block([A, B, B1, A1].map(([x, z]) => [x - k.x, z - k.z]), y0, H); const [f0, f1] = [spot(s0, mid), spot(s1, mid)]; p.fence(f0[0] - k.x, f0[1] - k.z, f1[0] - k.x, f1[1] - k.z, H, H + 0.95);
    });
    // Between this mouth and that of the path beside it: a pillar as high as both portals, and before it the corner of the path.
    { const a: XZ = [2185.8, 2008.85], b: XZ = [2187.25, 2008.6], c: XZ = [2186.45, 2010.15], hi = 4.72; sheet(a, b, 1, 1, hi, hi, GREY); sheet(a, c, -0.6, -0.6, 1.12, 1.12, GREY); D.quad(at(a, 1.12), at(c, 1.12), at(b, 1.12), at(b, 1.12), CAP, M.CONCRETE); solid(a, b, -1, -0.6, hi); p.block([a, b, c].map(([x, z]) => [x - k.x, z - k.z]), -0.6, 1.1); }
    for (const [side, F] of WALLS) wall(k, fine(F, 1.8), side, GREY, [true, true]);
    P.done(); L.done(true); const m = new THREE.Mesh(geometry(S.done()), dry); m.receiveShadow = true; k.extra.push(m);
  };
}

export function roadTunnel(g: Game, dry: THREE.Material) {
  const W = g.world, soil = new Map<string, number>(); for (let i = 0; i < RAMP.length; i += 3) soil.set(`${RAMP[i]},${RAMP[i + 1]}`, RAMP[i + 2] / 100);
  const X = RAMP.filter((_, i) => i % 3 === 0), Z = RAMP.filter((_, i) => i % 3 === 1); W.raise([min(...X), min(...Z), max(...X), max(...Z)], (x, z) => soil.get(`${x},${z}`) ?? -99);
  const piece = (a: Cut, b: Cut, roof?: readonly [number, number]): Bore => { const n = (s: XZ, t: XZ): XZ => to(s, t, -0.05), e = roof ? 0.35 : 0, w = (c: Cut): [XZ, XZ] => [to(c.l, c.r, -e), to(c.r, c.l, roof && c === TUBE[0] ? -1.4 : -e)], [[A, B], [E, F]] = [w(a), w(b)], [al, bl, br, ar] = [n(A, E), n(E, A), n(F, B), n(B, F)]; return { p: [[...al, a.y], [...ar, a.y], [...br, b.y], [...bl, b.y]], cls: C.HIGHWAY, roof, whole: roof && true }; }; // they overlap a little: nobody falls through a crack
  W.bore(TUBE.slice(1).map((b, i) => piece(TUBE[i], b, [TUBE[i].roof, b.roof])));
  W.bore([{ p: [[2185.7, 2008.8, 1.12], [2186.5, 2010.25, 1.12], [2187.3, 2008.7, 1.12], [2187.25, 2008.5, 1.12]], cls: C.PAVED }]); // the corner between this mouth and that of the path
  for (const m of MOUTHS) {
    W.bore([piece(m[0], m[1])]); W.carve(m.map((c) => to(c.l, c.r, -0.14)), m.map((c) => to(c.r, c.l, m === MOUTHS[0] ? 0 : -0.14)), m.map((c) => [c.y + 0.02, c.y + 0.02]), true);
    W.clearing([...m.map((c) => c.l), ...m.map((c) => c.r).reverse()], { plants: true, swept: true });
  }
  // Above the ends of the slab the map still has the road that dives there.
  repave(g, [[2174.2, 2006.3], [2185.7, 2008.5], [2172.4, 1995.3]], { [C.HIGHWAY]: C.PAVED, [C.STREET]: C.PAVED }); repave(g, [[2178.4, 1933.4], [2181, 1934.7], [2192.4, 1934.2], [2193, 1955], [2189, 1952.4], [2181, 1939.2]], { [C.HIGHWAY]: C.GRASS, [C.STREET]: C.GRASS, [C.WALL]: C.GRASS });
  for (const L of [RAMPS[0].map((c) => [c.l, c.r]), RAMPS[1].map((c) => [c.l, c.r]), RAMPS[1].map((c) => [c.r, c.l])] as [XZ, XZ][][]) repave(g, [...L.map(([p, q]) => to(p, q, -0.4)), ...L.map(([p, q]) => to(p, q, -13)).reverse()], { [C.WALL]: C.GRASS }); // steep only because the ground was graded
  for (const L of [[[2164, 1998], [2171.5, 1995], [2175.5, 2001], [2173.8, 2006.4], [2172, 2013.4], [2164, 2013.4]], [[2192.6, 1926], [2201, 1926], [2201, 1946], [2192.9, 1946]], [[2171, 1920], [2179, 1920], [2180.8, 1934.4], [2178, 1936], [2174, 1930]]] as XZ[][]) repave(g, L, { [C.WALL]: C.GRASS });
  // What the map has for walls at the mouths, too close or across the road, and the ends of those that go on.
  for (const [x0, z0, x1, z1] of [[2168, 1998, 2186.2, 2013.2], [2163, 2031.5, 2168.5, 2036], [2172, 1920.3, 2182.5, 1942], [2189, 1927, 2199, 1940], [2180, 1934.6, 2190, 1942]]) W.clearing([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], { trees: false, furniture: false, cars: false, banks: true });
  for (const R of RAMPS) W.carve(R.map((c) => to(c.l, c.r, -0.1)), R.map((c) => to(c.r, c.l, -0.1)), R.map((c) => [c.y + 0.05, c.y + 0.1]), true);
  { const F = WALLS[1][1], by = (d: number) => F.map(([x, z], i): XZ => { const a = F[max(0, i - 1)], b = F[min(F.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]); return [x - ((b[1] - a[1]) / l) * d, z + ((b[0] - a[0]) / l) * d]; }); W.clearing([...by(1.2), ...by(-1.2).reverse()], { cars: false, furniture: false }); }
  for (const { ring } of CUTS) ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], o = 1.3, l = hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * o, nz = ((b[0] - a[0]) / l) * o; W.clearing([[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]], { plants: true, trees: false, furniture: false, cars: false }); }); // the same walls once more, low, from the list of fences
  for (let i = 1; i < TUBE.length; i++) for (const t of [0.25, 0.75]) W.lamp(mix(TUBE[i - 1].c[0], TUBE[i].c[0], t), mix(TUBE[i - 1].c[1], TUBE[i].c[1], t), 9, 140);
  group(g, 'roadtunnel', 2184.6, 1984, 'chunk', build(dry)).also = [[2180, 2008], [2186.5, 1934], [2166, 2050]];
}
