import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { ANKLE, HIP, type Pose } from '../../game/avatar';
import { M } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { EYE, RADIUS } from '../../player/player';
import { Shape } from '../../world/build/shape';
import { OPEN, Prints, zooMesh } from './art';
import * as Z from './beasts';
import { eastGate, fingers } from './gates';
import { Kit } from './kit';
import type { P2 } from './life';
import { apply, Body, rest } from './motion';
import type { Breed } from './parts';
import { HOUSES } from './pens';
import { Beast, CARVED, COAT, coarse, FINE, freeze, GONE, Herd, PLAIN, type Model, type Ring } from './rig';

/** Middle of the turntable, the terrace it stands on, and the height of the turntable itself. */
export const CAROUSEL = { x: 1459, z: -166, y: 7.3 };
const { x: CX, z: CZ, y: DECK } = CAROUSEL, FLOOR = DECK + 0.24, R = 6.7, HUB = 1.75, CEIL = 11.05, TAU = Math.PI * 2;
const ROOF = 0x55857c, WOOD = 0x8a6845, CREAM = 0xf0e4c6, RED = 0x9b3038, GOLD = 0xd9a94a, STEEL = 0x3b4440, BASE = 0xa86c50;
const at = (a: number, r: number): P2 => [CX + Math.cos(a) * r, CZ - Math.sin(a) * r];

/** Steps on the side of the lions, and the long ramp from the south. */
const STEP_AT: P2 = [1441.4, -167.75], OUT: P2 = [-0.995, -0.101];
const RAMP: P2[] = [[1450.2, -131.6], [1450.3, -133.5], [1450.7, -136.2], [1451.6, -138.6], [1454.4, -143], [1459.4, -145.6], [1462.3, -146.3]];

/** The terrace, its walls, steps and ramp, and the star-shaped roof. Stays as long as the city around it is drawn. */
export function terrace(g: Game): Built {
  const k = new Kit(g, CX, CZ), { S, B } = k, ring = HOUSES.carousel as P2[], n = ring.length;
  k.flat(ring, DECK, 0xcfc3ab, M.CONCRETE);
  // The outline is not convex, but every corner sees the middle.
  const lx = (x: number) => x - CX, lz = (z: number) => z - CZ;
  ring.forEach((b, i) => { const a = ring[(i + n - 1) % n]; B.floors.tri3([CX, DECK, CZ], [a[0], DECK, a[1]], [b[0], DECK, b[1]], 0.35); });
  const ccw = ring.reduce((s, [x, z], i) => { const [a, b] = ring[(i + n - 1) % n]; return s + (a * z - x * b); }, 0) > 0;
  ring.forEach((p, i) => {
    const q = ring[(i + n - 1) % n], [a, b] = ccw ? [p, q] : [q, p], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], o = [-t[1], t[0]], foot = Math.min(k.y(...a), k.y(...b)) - 0.6;
    const w = (u: number, y: number, d: number) => k.p(a[0] + t[0] * u + o[0] * d, y, a[1] + t[1] * u + o[1] * d), face = (u0: number, u1: number, y0: number, y1: number, d: number, c: number, m = 0) => S.quad(w(u0, y0, d), w(u1, y0, d), w(u1, y1, d), w(u0, y1, d), c, m);
    face(0, l, foot, DECK - 0.42, 0, BASE, M.BRICK);
    // Stone edge of the terrace, 5 cm proud of the wall. At a corner p, from where the outline goes on to q, it runs on (or stops short) by as much as the two edges need to meet.
    const nth = (j: number) => ring[(j + n) % n], [before, after] = ccw ? [nth(i + 1), nth(i - 2)] : [nth(i - 2), nth(i + 1)];
    const corner = (p: P2, q: P2, way: 1 | -1) => { const u = q[0] - p[0], v = q[1] - p[1], m = Math.hypot(u, v); return (-0.05 * (u * o[0] + v * o[1])) / (m + way * (u * t[0] + v * t[1])); }, e0 = -corner(a, before, -1), e1 = l + corner(b, after, 1);
    face(e0, e1, DECK - 0.42, DECK, 0.05, 0xc9bfa9, M.STONE); S.quad(w(e0, DECK, 0.05), w(e1, DECK, 0.05), w(l, DECK, 0), w(0, DECK, 0), 0xc9bfa9, M.STONE); S.quad(w(0, DECK - 0.42, 0), w(l, DECK - 0.42, 0), w(e1, DECK - 0.42, 0.05), w(e0, DECK - 0.42, 0.05), 0x8f8878);
    // Windows of the classrooms below, where the hill leaves room for them.
    const low = Math.max(k.y(...a), k.y(...b));
    if (DECK - low > 2.35 && l > 3.4) {
      const m = Math.floor(l / 2.1), y0 = low + 0.75, y1 = DECK - 0.62;
      for (let j = 0; j < m; j++) { const c = ((j + 0.5) / m) * l, h = 0.78; face(c - h - 0.08, c + h + 0.08, y0 - 0.08, y1 + 0.08, 0.02, 0xe6dfcf); face(c - h, c - 0.03, y0, y1, 0.035, 0x27333a, M.GLASS); face(c + 0.03, c + h, y0, y1, 0.035, 0x27333a, M.GLASS); }
    }
    B.block([[a[0], a[1]], [b[0], b[1]], [b[0] - o[0] * 0.5, b[1] - o[1] * 0.5], [a[0] - o[0] * 0.5, a[1] - o[1] * 0.5]].map(([x, z]) => [lx(x), lz(z)]), foot, DECK - 0.36);
  });
  // Railing, open at the steps and the ramp.
  const gap: [P2, number][] = [[STEP_AT, 2.6], [[1462.2, -146.3], 1.3]], rail = (a: P2, b: P2, ya = DECK, yb = DECK) => B.rail(lx(a[0]), ya, lz(a[1]), lx(b[0]), yb, lz(b[1]), 1.07, STEEL);
  ring.forEach((b, i) => {
    const a = ring[(i + n - 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), in_ = (f: number): P2 => { const x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, d = Math.hypot(x - CX, z - CZ); return [x - ((x - CX) / d) * 0.12, z - ((z - CZ) / d) * 0.12]; };
    const cuts = [0, 1];
    for (const [c, w] of gap) { const t = ((c[0] - a[0]) * (b[0] - a[0]) + (c[1] - a[1]) * (b[1] - a[1])) / (l * l), d = Math.hypot(a[0] + (b[0] - a[0]) * t - c[0], a[1] + (b[1] - a[1]) * t - c[1]); if (d < 0.8) cuts.push(Math.min(1, Math.max(0, t - w / l)), Math.min(1, Math.max(0, t + w / l))); }
    cuts.sort((p, q) => p - q);
    for (let j = 1; j < cuts.length; j++) { const f0 = cuts[j - 1], f1 = cuts[j], m = (f0 + f1) / 2, x = a[0] + (b[0] - a[0]) * m, z = a[1] + (b[1] - a[1]) * m; if ((f1 - f0) * l < 0.15 || gap.some(([c, w]) => Math.hypot(x - c[0], z - c[1]) < w - 0.05)) continue; rail(in_(f0), in_(f1)); }
  });
  // Steps up from the walk by the lions.
  const f = [STEP_AT[0] + OUT[0] * 4.3, STEP_AT[1] + OUT[1] * 4.3], y0 = Math.min(k.y(f[0], f[1] - 2.4), k.y(f[0], f[1] + 2.4)) - 0.04, side = [-OUT[1], OUT[0]];
  B.stairs(lx(f[0]), y0, lz(f[1]), lx(STEP_AT[0] + OUT[0] * 0.07), DECK, lz(STEP_AT[1] + OUT[1] * 0.07), 5, 0xb9ad97, M.STONE);
  for (const s of [-1, 1]) {
    rail([f[0] + side[0] * 2.44 * s, f[1] + side[1] * 2.44 * s], [STEP_AT[0] + side[0] * 2.44 * s, STEP_AT[1] + side[1] * 2.44 * s], y0, DECK);
    // Stone cheek below the steps, down to the ground. Its upper edge runs behind their sides.
    const e = (p: number[], y: number) => k.p(p[0] + side[0] * 2.47 * s, y, p[1] + side[1] * 2.47 * s), t = [STEP_AT[0] + OUT[0] * 0.07, STEP_AT[1] + OUT[1] * 0.07], g = (p: number[]) => k.y(p[0] + side[0] * 2.47 * s, p[1] + side[1] * 2.47 * s) - 0.6;
    S.quad(e(f, g(f)), e(t, g(t)), e(t, DECK - 0.05), e(f, y0 - 0.05), 0xb9ad97, M.STONE, true);
  }
  // Name over the steps.
  const post = (s: number): P2 => [STEP_AT[0] - OUT[0] * 0.5 + side[0] * 2.62 * s, STEP_AT[1] - OUT[1] * 0.5 + side[1] * 2.62 * s], mid = [(post(1)[0] + post(-1)[0]) / 2, (post(1)[1] + post(-1)[1]) / 2];
  for (const s of [-1, 1]) { const [x, z] = post(s); S.cyl(lx(x), lz(z), DECK, DECK + 3.5, 0.09, 0.07, 8, RED); S.ball(lx(x), DECK + 3.6, lz(z), 0.14, 0.14, 0.14, 8, GOLD, M.GLOSS); B.post(lx(x), lz(z), 0.1, DECK - 0.2, DECK + 3.5); }
  S.beam(k.p(post(1)[0], DECK + 3.36, post(1)[1]), k.p(post(-1)[0], DECK + 3.36, post(-1)[1]), 0.09, RED); S.beam(k.p(post(1)[0], DECK + 2.84, post(1)[1]), k.p(post(-1)[0], DECK + 2.84, post(-1)[1]), 0.09, RED);
  for (const s of [1, -1]) k.letters(mid[0] + OUT[0] * 0.052 * s, DECK + 3.1, mid[1] + OUT[1] * 0.052 * s, OUT[0] * s, OUT[1] * s, 5.05, 'carousel', true, 0.5);

  ramp(k, rail);
  canopy(k);
  eastGate(k);
  fingers(k, 1427.5, -203.5, [['lions', 1400, -203.3], ['giraffes', 1380, -204.6], ['carousel', 1431, -177], ['apes', 1431, -177]]);
  return { root: k.group(48), solids: B.solids, floors: B.floors, update: () => k.thin(g.player.x, g.player.z) };
}

/** Gentle way up for wheels, along the mapped path. */
function ramp(k: Kit, rail: (a: P2, b: P2, ya: number, yb: number) => unknown) {
  const { S, B } = k, w = 1.25, long = [0];
  for (let i = 1; i < RAMP.length; i++) long.push(long[i - 1] + Math.hypot(RAMP[i][0] - RAMP[i - 1][0], RAMP[i][1] - RAMP[i - 1][1]));
  const y0 = k.y(...RAMP[0]) + 0.03, y = RAMP.map((_, i) => y0 + ((DECK - y0) * long[i]) / long[RAMP.length - 1]), edge = (i: number, s: number): P2 => { const a = RAMP[Math.max(0, i - 1)], b = RAMP[Math.min(RAMP.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [RAMP[i][0] - ((b[1] - a[1]) / l) * w * s, RAMP[i][1] + ((b[0] - a[0]) / l) * w * s]; };
  for (let i = 1; i < RAMP.length; i++) {
    const [a, b, c, d] = [edge(i - 1, 1), edge(i, 1), edge(i, -1), edge(i - 1, -1)], P = (p: P2, h: number) => k.p(p[0], h, p[1]);
    S.quad(P(a, y[i - 1]), P(b, y[i]), P(c, y[i]), P(d, y[i - 1]), 0xc2b69f, M.CONCRETE);
    B.floors.quad([a[0], y[i - 1], a[1]], [b[0], y[i], b[1]], [c[0], y[i], c[1]], [d[0], y[i - 1], d[1]], 0.3);
    for (const [p, q] of [[a, b], [c, d]] as [P2, P2][]) { const yp = p === a || p === d ? y[i - 1] : y[i], yq = q === a || q === d ? y[i - 1] : y[i]; S.quad(P(p, Math.min(k.y(...p), yp) - 0.5), P(q, Math.min(k.y(...q), yq) - 0.5), P(q, yq), P(p, yp), 0xb0a68f, M.STONE, true); }
    if (i > 1) for (const [p, q, yp, yq] of [[a, b, y[i - 1], y[i]], [d, c, y[i - 1], y[i]]] as [P2, P2, number, number][]) rail(p, q, yp, yq);
    // Solid below, up to its lower end. The railing closes the wedge that is left over at the higher one.
    B.block([a, b, c, d].map(([x, z]): P2 => [x - CX, z - CZ]), Math.min(...[a, b, c, d].map((p) => k.y(...p))) - 0.5, Math.min(y[i - 1], y[i]) - 0.05);
  }
}

/** Star-shaped roof on twelve posts, with a lantern on top. */
function canopy(k: Kit) {
  const { S, B } = k, TOP = 15.1, r0 = 1.9, tip = (i: number): [number, number, number] => { const o = i % 2 ? 11.5 : 14.7, a = Math.PI / 6 + (i / 12) * TAU, [x, z] = at(a, o); return [x - CX, i % 2 ? 10.72 : 9.95, z - CZ]; }, hub = (i: number, y = TOP): number[] => { const [x, z] = at(Math.PI / 6 + (i / 12) * TAU, r0); return [x - CX, y, z - CZ]; };
  for (let i = 0; i < 12; i++) {
    const a = tip(i), b = tip(i + 1), A = hub(i), D = hub(i + 1), dn = (p: number[], d = 0.2) => [p[0], p[1] - d, p[2]];
    // Both sides split along the same line, or they would cut through each other.
    S.quad(a, b, D, D, ROOF, M.SHINGLE); S.quad(a, D, A, A, ROOF, M.SHINGLE); S.quad(dn(b), dn(a), dn(D), dn(D), 0xa88a62, M.BOARDS + OPEN); S.quad(dn(D), dn(a), dn(A), dn(A), 0xa88a62, M.BOARDS + OPEN);
    S.quad(dn(a, 0.42), dn(b, 0.42), b, a, CREAM); S.quad(dn(b, 0.42), dn(a, 0.42), dn(a, 0.18), dn(b, 0.18), 0xd9ccab);
    S.quad([a[0] * 1.002, a[1] - 0.3, a[2] * 1.002], [b[0] * 1.002, b[1] - 0.3, b[2] * 1.002], [b[0] * 1.002, b[1] - 0.12, b[2] * 1.002], [a[0] * 1.002, a[1] - 0.12, a[2] * 1.002], RED);
    // Seams that run up the roof, a rafter below each, and a post.
    if (i % 2 === 0) S.beam([a[0], a[1] + 0.03, a[2]], [A[0], A[1] + 0.03, A[2]], 0.12, 0x456f67);
    const r = i % 2 ? 0.93 : 0.92, p = [a[0] * r, 0, a[2] * r], y = a[1] + (TOP - a[1]) * (1 - (r - r0 / (i % 2 ? 11.5 : 14.7)) / (1 - r0 / (i % 2 ? 11.5 : 14.7)));
    S.beam([a[0] * 0.985, a[1] - 0.28, a[2] * 0.985], [A[0], A[1] - 0.28, A[2]], 0.17, WOOD, M.BOARDS + OPEN);
    S.beam([A[0], A[1] - 0.3, A[2]], [D[0], D[1] - 0.3, D[2]], 0.26, WOOD, M.BOARDS + OPEN); // the ring they all lean against
    S.cyl(p[0], p[2], DECK, y - 0.3, 0.13, 0.11, 10, RED); S.cyl(p[0], p[2], DECK, DECK + 0.34, 0.24, 0.2, 10, 0xc9bfa9, M.STONE); S.cyl(p[0], p[2], y - 0.72, y - 0.44, 0.13, 0.24, 10, GOLD, M.GLOSS, false);
    B.post(p[0], p[2], 0.17, DECK - 0.2, y - 0.2);
    // Lantern.
    S.quad(hub(i, TOP - 0.1), hub(i + 1, TOP - 0.1), hub(i + 1, 16.5), hub(i, 16.5), i % 2 ? 0x24343a : CREAM, i % 2 ? M.GLASS : 0);
    const e0 = hub(i, 16.45).map((v, j) => (j === 1 ? v : v * 1.14)), e1 = hub(i + 1, 16.45).map((v, j) => (j === 1 ? v : v * 1.14));
    S.quad(e0, e1, [0, 18.1, 0], [0, 18.1, 0], ROOF, M.SHINGLE); S.quad(e1, e0, [0, 16.45, 0], [0, 16.45, 0], 0xd9ccab);
    S.quad(dn(D), dn(A), [0, TOP - 0.2, 0], [0, TOP - 0.2, 0], 0xa88a62, M.BOARDS);
    // Something to land on, and a roof against the rain.
    const w = (v: number[]) => [v[0] + CX, v[1], v[2] + CZ];
    B.floors.quad(w(a), w(b), w(D), w(A), 0.4); B.floors.tri3(w(A), w(D), [CX, TOP, CZ], 0.4);
  }
  S.ball(0, 18.25, 0, 0.2, 0.24, 0.2, 8, GOLD, M.GLOSS);
  // Mast from the turntable to the roof.
  S.cyl(0, 0, CEIL, TOP + 0.2, 0.32, 0.32, 10, WOOD, M.BOARDS);
}

/** Who can be ridden. Everything that stands on four legs leaps; the birds stride. */
const RIDES: { name: string; make: () => Breed; cloth: number; trim: number; two?: boolean; humps?: boolean }[] = [
  { name: 'giraffe', make: () => Z.giraffe(0.72), cloth: 0x2f6f73, trim: GOLD },
  { name: 'lion', make: () => Z.lion(true, 0.62), cloth: 0x9b3038, trim: GOLD },
  { name: 'zebra', make: () => Z.grevy(0.68), cloth: 0xc4452f, trim: 0xf0e4c6 },
  { name: 'rhino', make: () => Z.rhino(0.7), cloth: 0x2d4f7c, trim: 0xe9c46a },
  { name: 'camel', make: () => Z.camel(0.66), cloth: 0x7a2f63, trim: GOLD, humps: true },
  { name: 'polar bear', make: () => Z.polarBear(0.7), cloth: 0x2f6f73, trim: 0xf0e4c6 },
  { name: 'red wolf', make: () => Z.redWolf(0.7), cloth: 0x3f6b3c, trim: 0xe9c46a },
  { name: 'deer', make: () => Z.deer(true, 0.62), cloth: 0x2d4f7c, trim: 0xf0e4c6 },
  { name: 'ostrich', make: () => Z.ostrich(0.7), cloth: 0xb5462e, trim: GOLD, two: true },
];

interface Mount { model: Model; /** Height of the saddle above the animal's own ground, and where the pole goes through. */ seat: number; pole: number; lift: number; half: number }

/** Cross-section of an animal's body at a distance along it. */
function slice(m: Model, X: number) {
  let top = -1e9, low = 1e9, wide = 0;
  const j = m.id.body, on = (i: number) => m.rig[i * 3] === j && m.rig[i * 3 + 1] === j;
  for (let t = 0; t < m.idx.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = m.idx[t + e], b = m.idx[t + ((e + 1) % 3)], xa = m.pos[a * 3], xb = m.pos[b * 3];
    if (xa < X === xb < X || !on(a) || !on(b)) continue;
    const k = (X - xa) / (xb - xa), y = m.pos[a * 3 + 1] + (m.pos[b * 3 + 1] - m.pos[a * 3 + 1]) * k, z = Math.abs(m.pos[a * 3 + 2] + (m.pos[b * 3 + 2] - m.pos[a * 3 + 2]) * k);
    top = Math.max(top, y); low = Math.min(low, y); wide = Math.max(wide, z);
  }
  return { top, low, wide };
}

/** A carved copy on a brass pole, with a cloth and a saddle. */
function carve({ make, cloth, trim, two, humps }: (typeof RIDES)[number]): Mount {
  const b = make(), q = new Body(b), beast = new Beast(b.model, 0), m0 = b.model;
  apply(beast, q, { ...rest(), neck: 0.1, tail: two ? 0 : -0.5 }, { phase: 0.1, amp: 0, t: 1.2 });
  beast.shift[1] = 0; beast.set('body', two ? 0 : 0.05);
  if (two) { beast.set('hr1', 0.75); beast.set('hr2', -0.85); beast.set('hr3', 0.2); beast.set('hl1', -0.6); beast.set('hl2', 0.1); beast.set('hl3', 0.5); } else {
    beast.set('fr1', 0.95); beast.set('fr2', -1.45); beast.set('fr3', -0.5); beast.set('fl1', 0.6); beast.set('fl2', -1.15); beast.set('fl3', -0.5);
    beast.set('hr1', -0.5); beast.set('hr2', -0.2); beast.set('hr3', -0.6); beast.set('hl1', -0.78); beast.set('hl2', -0.1); beast.set('hl3', -0.7);
  }
  // Seat, cloth and pole fit the barrel where the rider sits, measured on the skin itself.
  const mid = b.frame.mid[0], here = slice(m0, mid), size = Math.min(1.42 / (q.half * 2), 1.12 / here.top), pole = 0.02 + mid * size, o = freeze(beast, size), y0 = slice(m0, mid - 0.2 / size).top * size;
  if (!humps && !two) {
    const rings: Ring[] = [[-0.44, 1.05], [-0.372, 1.08], [-0.368, 1.08], [-0.18, 1.08], [-0.012, 1.08], [-0.008, 1.08], [0.06, 1.05]].map(([d, g]) => { const e = slice(m0, Math.max(mid + d / size, mid - 0.95 * q.half)), h = ((e.top - e.low) / 2) * size; return [pole + d, e.low * size + h, 0, e.wide * size * g + 0.008, h * g + 0.008]; });
    o.loft('root', rings, 14, cloth, COAT.PAINT + CARVED, { paint: (x) => (x < pole - 0.37 || x > pole - 0.01 ? trim : cloth) });
  }
  o.loft('root', [[pole - 0.46, y0 + 0.13, 0, 0, 0], [pole - 0.44, y0 + 0.13, 0, 0.13, 0.05], [pole - 0.38, y0 + 0.06, 0, 0.17, 0.045], [pole - 0.22, y0 + 0.035, 0, 0.17, 0.045], [pole - 0.07, y0 + 0.055, 0, 0.12, 0.045], [pole - 0.02, y0 + 0.1, 0, 0.07, 0.04], [pole, y0 + 0.12, 0, 0, 0]], 10, two || humps ? cloth : 0x5a3320, COAT.PAINT + CARVED);
  o.loft('root', [[pole, -0.62, 0, 0.026, 0.026], [pole, 3.78, 0, 0.026, 0.026]], 8, GOLD, COAT.BRASS + CARVED);
  o.ball('root', pole, y0 + 0.62, 0, 0.045, 0.045, 0.045, 8, GOLD, COAT.BRASS + CARVED);
  const lowest = o.pos.reduce((s, v, i) => (i % 3 === 1 && Math.abs(o.pos[i - 1] - pole) > 0.05 ? Math.min(s, v) : s), 1e9);
  return { model: o, seat: y0 + 0.08, pole, lift: 0.36 - lowest, half: q.half * size };
}
/** The set as seen from the saddle, and with fewer sides as seen from the lawn. */
const mounts: Mount[] = [], plain: Model[] = [];
/** Carve one animal of the set. False when all are done. */
export function carveNext() {
  if (mounts.length < RIDES.length) mounts.push(coarse(0.8, () => carve(RIDES[mounts.length]))); else if (plain.length < RIDES.length) plain.push(coarse(0.45, () => carve(RIDES[plain.length])).model); else return false;
  return true;
}

interface Seat { ride: number; r: number; /** Angle on the turntable. */ a: number; phase: number }
const SEATS: Seat[] = [...Array.from({ length: 12 }, (_, i): Seat => ({ ride: [0, 6, 2, 4, 1, 7, 8, 3, 6, 0, 5, 2][i], r: 5.55, a: (i / 12) * TAU, phase: (i % 3) / 3 })), ...Array.from({ length: 7 }, (_, i): Seat => ({ ride: [7, 1, 6, 8, 5, 4, 3][i], r: 3.45, a: ((i + 0.5) / 7) * TAU, phase: ((i + 1) % 2) / 2 }))];

/** A plain waltz in G: for every beat the tune, or 0 to hold, as steps above G4. */
const TUNE = [7, 0, 4, 7, 9, 7, 9, 0, 5, 9, 0, 0, 11, 0, 7, 5, 7, 2, 4, 0, 7, 12, 0, 0, 12, 0, 9, 4, 9, 12, 14, 0, 9, 5, 9, 14, 11, 0, 9, 7, 5, 2, 0, 0, 4, 0, 0, 0];
const HOLD = TUNE.map((n, i) => { let k = 1; while ((n || i === 42) && i + k < TUNE.length && !TUNE[i + k] && (i + k) % 3) k++; return k; });
/** Bass and two notes above it for every bar, as steps above G4. */
const CHORDS = [[-24, -8, -5], [-24, -8, -5], [-19, -7, -3], [-19, -7, -3], [-17, -7, -1], [-17, -7, -1], [-24, -8, -5], [-24, -8, -5], [-27, -8, -3], [-27, -8, -3], [-22, -7, -3], [-22, -7, -3], [-17, -7, -1], [-17, -7, -1], [-24, -8, -5], [-24, -8, -5]];
const hz = (n: number) => 392 * 2 ** (n / 12);

const TURN = 23, UP = 3.4, DOWN = 4.6; // seconds for one round, and to gather and lose speed

/** The part that turns: built when someone is near. */
export class Ride {
  readonly built: Built;
  private herd: Herd;
  private rotor: THREE.Mesh;
  private angle = 0; private speed = 0;
  /** Angle still to go, or 0 at rest. */
  private left = 0;
  private on = -1;
  private beat = 0; private next = 0;
  private sway = 0;
  private S = SEATS;

  constructor(private g: Game) {
    while (carveNext());
    this.herd = new Herd(this.S.map((s) => mounts[s.ride].model), [CX, 9.4, CZ], 8.5, this.S.map((s) => plain[s.ride]));
    this.rotor = this.table();
    const B = new Builder(CX, 0, CZ), root = new THREE.Group();
    B.block(Array.from({ length: 12 }, (_, i): P2 => [Math.cos((i / 12) * TAU) * (HUB + 0.05), Math.sin((i / 12) * TAU) * (HUB + 0.05)]), DECK - 0.2, CEIL);
    B.floors.poly(Array.from({ length: 24 }, (_, i): P2 => at((i / 24) * TAU, R)), FLOOR, 0.2);
    root.add(this.rotor, this.herd.mesh);
    this.built = { root, solids: B.solids, floors: B.floors, rooms: [{ x: CX, z: CZ, hx: 7.05, hz: 7.05, y0: FLOOR - 0.03, y1: CEIL + 0.95, color: 0xffe6bd, level: 0.36, keep: 0.78 /* from 0.8 on it would snow in */ }], update: (dt) => this.update(dt), dispose: () => { if (this.on >= 0) { g.act = null; this.on = -1; } this.herd.dispose(); } };
    this.place();
  }

  /** Turntable, drum with panels, ceiling and the painted boards around it. */
  private table() {
    const S = new Shape(), prints = new Prints(), n = 24, p = (i: number, r: number, y: number, m = n) => [Math.cos((i / m) * TAU) * r, y, -Math.sin((i / m) * TAU) * r];
    for (let i = 0; i < n; i++) {
      S.quad(p(i, R, FLOOR), p(i + 1, R, FLOOR), p(i + 1, 4.5, FLOOR), p(i, 4.5, FLOOR), 0xb08a5a, M.BOARDS); S.quad(p(i, 4.5, FLOOR), p(i + 1, 4.5, FLOOR), p(i + 1, HUB, FLOOR), p(i, HUB, FLOOR), 0x9c7448, M.BOARDS);
      S.quad(p(i, R, DECK + 0.05), p(i + 1, R, DECK + 0.05), p(i + 1, R, FLOOR), p(i, R, FLOOR), i % 2 ? RED : CREAM);
      S.quad(p(i + 1, R + 0.15, CEIL), p(i, R + 0.15, CEIL), p(i, HUB, CEIL), p(i + 1, HUB, CEIL), i % 2 ? 0xe6d8b4 : 0xd8c59a, M.BOARDS); S.quad(p(i, R + 0.15, CEIL + 0.1), p(i + 1, R + 0.15, CEIL + 0.1), p(i + 1, 0.3, CEIL + 0.1), p(i, 0.3, CEIL + 0.1), 0x7b6446, M.BOARDS);
    }
    for (let i = 0; i < 12; i++) { // drum
      const a = p(i, HUB, 0, 12), b = p(i + 1, HUB, 0, 12), q = (e: number[], y: number, k = 1) => [e[0] * k, y, e[2] * k], mix = (t: number, y: number, k: number) => [(a[0] + (b[0] - a[0]) * t) * k, y, (a[2] + (b[2] - a[2]) * t) * k];
      S.quad(q(a, FLOOR), q(b, FLOOR), q(b, CEIL), q(a, CEIL), CREAM);
      S.quad(mix(0.12, FLOOR + 0.5, 1.008), mix(0.88, FLOOR + 0.5, 1.008), mix(0.88, FLOOR + 2.6, 1.008), mix(0.12, FLOOR + 2.6, 1.008), i % 2 ? RED : 0x8fb6bd, i % 2 ? 0 : M.GLASS);
      S.beam(q(a, FLOOR, 1.01), q(a, CEIL, 1.01), 0.09, GOLD, M.GLOSS); for (const y of [FLOOR + 0.42, FLOOR + 2.68]) S.beam(q(a, y, 1.012), q(b, y, 1.012), 0.06, GOLD, M.GLOSS);
    }
    const E = 16, r = R + 0.2; // painted boards
    for (let i = 0; i < E; i++) {
      const y0 = CEIL - 0.16, y1 = CEIL + 0.62, f = (i % 4) / 4, a = [p(i, r, y0, E), p(i + 1, r, y0, E), p(i + 1, r, y1, E), p(i, r, y1, E)], k = 0.985, b = a.map((v) => [v[0] * k, v[1], v[2] * k]);
      prints.add(S.v, 'frieze', f, f + 0.25); S.quad(a[0], a[1], a[2], a[3], 0xffffff, 90); prints.add(S.v, 'frieze', f, f + 0.25); S.quad(b[1], b[0], b[3], b[2], 0xffffff, 90);
      S.quad(a[3], a[2], b[2], b[3], GOLD); S.quad(a[1], a[0], b[0], b[1], GOLD); S.beam(p(i, r, y0, E), p(i, r, y1 + 0.12, E), 0.1, GOLD, M.GLOSS);
      for (let j = 0; j < 3; j++) { const t = (j + 0.5) / 3; for (const [y, d] of [[y0 - 0.02, 1.004], [y1 + 0.03, 1.004]]) S.ball((a[0][0] + (a[1][0] - a[0][0]) * t) * d, y, (a[0][2] + (a[1][2] - a[0][2]) * t) * d, 0.055, 0.055, 0.055, 5, 0xffeec4, M.LAMP); }
    }
    for (let i = 0; i < 24; i++) { const [x, , z] = p(i + 0.5, 4.5, 0); S.ball(x, CEIL - 0.04, z, 0.06, 0.05, 0.06, 5, 0xffeec4, M.LAMP); }
    const m = zooMesh(S, prints, this.g.input.touch);
    m.castShadow = false;
    m.position.set(CX, 0, CZ);
    return m;
  }

  private bob(s: Seat) { return Math.sin(this.sway + s.phase * TAU) * 0.15; }

  /** Put every animal where the turntable has carried it. */
  private place() {
    this.rotor.rotation.y = this.angle;
    this.S.forEach((s, i) => { const b = this.herd.beasts[i], m = mounts[s.ride], a = s.a + this.angle, [x, z] = at(a, s.r), h = a + Math.PI / 2; b.x = x - Math.cos(h) * m.pole; b.z = z + Math.sin(h) * m.pole; b.a = h; b.y = FLOOR + m.lift + this.bob(s); });
    this.herd.sync();
  }

  private update(dt: number) {
    const { g } = this, P = g.player, far = Math.hypot(P.x - CX, P.z - CZ);
    this.herd.detail(() => (far > 130 ? GONE : far > 28 ? PLAIN : FINE)); // they stand in the shade of the roof
    if (dt > 0 && (this.left > 0 || this.speed > 0)) {
      const top = TAU / (TURN - (UP + DOWN) / 2), stop = (top * DOWN) / 2, want = this.left > 0 ? (this.left < stop ? top * Math.sqrt(this.left / stop) : top) : 0;
      this.speed += Math.max(-(top / DOWN) * 1.6 * dt, Math.min((top / UP) * dt, want - this.speed));
      let d = Math.min(this.left, Math.max(this.speed, 0.012) * dt);
      if (this.left - d < 0.0004) d = this.left;
      this.left -= d; this.angle += d; this.sway += (this.speed / top) * dt * 1.9;
      if (this.left <= 0) { this.left = 0; this.speed = 0; }
      this.carry(d);
      this.play(dt, this.speed / top);
      this.place();
      if (this.on >= 0) { P.yaw += d; if (!this.left) this.off(true); }
    }
    if (g.act || !g.garage.walking) return;
    this.bump();
    if (P.y > DECK - 0.6 && P.y < DECK + 1.2) this.S.forEach((s, i) => {
      const [x, z] = at(s.a + this.angle, s.r), d = Math.hypot(P.x - x, P.z - z);
      if (d < 2.1 && !this.left) g.prompts.offer({ label: `Ride the ${RIDES[s.ride].name}`, dist: d, act: () => this.mount(i) });
    });
  }

  /** Someone who stands on the turntable goes round with it. */
  private carry(d: number) {
    const P = this.g.player, dx = P.x - CX, dz = P.z - CZ;
    if (this.on >= 0 || Math.hypot(dx, dz) > R || Math.abs(P.y - FLOOR) > 0.3 || !this.g.garage.walking) return;
    const c = Math.cos(d), s = Math.sin(d);
    P.x = CX + dx * c + dz * s; P.z = CZ - dx * s + dz * c; P.yaw += d;
  }

  /** The animals move, so they are kept apart from the player here instead of by the city's walls. */
  private bump() {
    const P = this.g.player;
    if (P.y < FLOOR - 0.4 || P.y > FLOOR + 1.3 || Math.hypot(P.x - CX, P.z - CZ) > R + 0.8) return;
    this.S.forEach((s, i) => {
      const b = this.herd.beasts[i], m = mounts[s.ride], [x, z] = at(s.a + this.angle, s.r), ux = Math.cos(b.a), uz = -Math.sin(b.a), l = m.half * 0.72, dx = P.x - x, dz = P.z - z, t = Math.min(l, Math.max(-l, dx * ux + dz * uz)), ex = dx - ux * t, ez = dz - uz * t, d = Math.hypot(ex, ez), w = 0.24 + RADIUS;
      if (d >= w) return;
      const nx = d > 1e-3 ? ex / d : -uz, nz = d > 1e-3 ? ez / d : ux;
      P.x += nx * (w - d); P.z += nz * (w - d);
      const v = P.vx * nx + P.vz * nz;
      if (v < 0) { P.vx -= v * nx; P.vz -= v * nz; }
    });
  }

  private pose: Pose = { hip: [0, HIP, 0], lean: 0.06, hands: [[0.3, 1, 0.06], [0.3, 1, -0.06]], feet: [[0.12, 0.3, 0.26], [0.12, 0.3, -0.26]], toe: [0.1, 0.1] };

  private mount(i: number) {
    const { g } = this, s = this.S[i], m = mounts[s.ride], P = g.player;
    this.on = i; this.left = TAU; this.beat = this.next = 0;
    audio.play('mount');
    const y = m.seat, x = m.pole - 0.24;
    this.pose = { hip: [x, y + 0.09, 0], lean: 0.05, hands: [[m.pole, y + 0.44, 0], [m.pole, y + 0.56, 0]], bar: [[0, 1, 0], [0, 1, 0]], seat: true, feet: [[x + 0.16, y - 0.56 + ANKLE, 0.29], [x + 0.16, y - 0.56 + ANKLE, -0.29]], toe: [0.05, 0.05] };
    P.yaw = s.a + this.angle; P.pitch = 0; P.vx = P.vy = P.vz = 0;
    this.sit();
    g.rig.cut();
    g.act = { title: `On the ${RIDES[s.ride].name}`, keys: [key('KeyE', 'E', 'Get off'), key('KeyV', 'V', 'View')], update: () => { this.sit(); if (g.input.hit('KeyE')) { g.input.eat('KeyE'); this.off(false); } }, pose: (dt) => this.ride(dt), cancel: () => { this.on = -1; } };
  }

  /** Keep the player in the saddle. Their eyes are beside the pole. */
  private sit() {
    const b = this.herd.beasts[this.on], m = mounts[this.S[this.on].ride], P = this.g.player, x = m.pole - 0.24, z = 0.1, c = Math.cos(b.a), s = Math.sin(b.a);
    P.x = b.x + x * c + z * s; P.z = b.z - x * s + z * c; P.y = b.y + m.seat + 0.09 - HIP; P.eyeY = P.y + EYE; P.vx = P.vy = P.vz = 0; P.grounded = true;
  }

  private ride(dt: number) {
    const { avatar: A } = this.g, b = this.herd.beasts[this.on];
    if (!b) return;
    A.root.position.set(b.x, b.y, b.z); A.root.rotation.set(0, b.a, 0);
    A.update(dt, 'ride', 0, { pose: this.pose });
  }

  /** Down on the terrace, next to the animal. The turntable finishes its round by itself. */
  private off(done: boolean) {
    const { g } = this, s = this.S[this.on], a = s.a + this.angle, [x, z] = at(a, R + 0.75);
    this.on = -1;
    g.act = null;
    const P = g.player;
    P.x = x; P.z = z; P.y = DECK; P.eyeY = DECK + EYE; P.vx = P.vy = P.vz = 0; P.grounded = true; P.yaw = a + Math.PI / 2; P.pitch = 0;
    g.rig.cut();
    if (!done) { this.left = Math.min(this.left, 0.9); return; }
    const c = g.store.data.counts;
    if (!c['zoo:carousel']) { c['zoo:carousel'] = 1; g.store.touch(); g.progress.gain(15, 'Rode the carousel'); }
  }

  /** The band organ slows down with the turntable. Each beat is handed over a little early with its exact time, so that the frame rate cannot shake the rhythm. */
  private play(dt: number, pace: number) {
    const rate = Math.min(1, 0.45 + pace * 0.6) / 0.37, L = audio.near(CX, CZ, 120) * Math.min(1, pace * 2.2) * 0.9;
    this.beat += dt * rate;
    if (L > 0.12) audio.own();
    for (; this.next < this.beat + 0.12 * rate; this.next++) {
      if (L < 0.01) continue;
      const at = Math.max(0, (this.next - this.beat) / rate), i = this.next % TUNE.length, bar = CHORDS[Math.floor(i / 3)], t = TUNE[i];
      if (t || i === 42) { const f = hz(t), d = 0.3 * HOLD[i] + 0.12; audio.tone(f, 0.05 * L, d, 'square', at, 0.012); audio.tone(f * 2, 0.045 * L, d * 0.9, 'sine', at, 0.012); audio.tone(f * 1.004, 0.04 * L, d, 'triangle', at, 0.02); }
      if (i % 3 === 0) { audio.tone(hz(bar[0]), 0.11 * L, 0.42, 'triangle', at, 0.01); audio.hiss(90, 0.8, 0.05 * L, 0.1, at); } else for (const q of [bar[1], bar[2]]) audio.tone(hz(q), 0.035 * L, 0.17, 'square', at, 0.01);
    }
  }
}
