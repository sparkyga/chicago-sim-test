import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { C } from '../../world/classes';
import { Kit } from './kit';
import { BANK, type Line, type Vec } from './line';

const WALL = 0xaaa598, DARK = 0x020203, STEEL = 0x857a69;

/** Where trains go under ground: a spot by the mouth, the route that goes in and the one that comes out, and half the width of the wall. */
const MOUTHS = [
  { id: 'red', x: -206, z: 681.2, into: 3, out: 2, half: 7.6, deep: 7 },
  { id: 'blue', x: -1657.6, z: 1669.7, into: 5, out: 4, half: 7.4, deep: 8 },
];
/** Rails and ties where the map stops drawing them, a little before the mouth. */
function lay(B: Kit, line: Line, from: number, to: number) {
  const D = B.draw, a: Vec = { x: 0, y: 0, z: 0 }, b: Vec = { x: 0, y: 0, z: 0 };
  for (let s = from; s < to - 0.01; s += 3.2) {
    line.at(s, a); line.at(Math.min(to, s + 3.2), b);
    const l = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / l, uz = (b.z - a.z) / l, at = (e: number, r: number, y: number) => B.local(a.x + ux * e - uz * r, a.y + ((b.y - a.y) * e) / l + y, a.z + uz * e + ux * r);
    for (const [r, y] of [[-0.72, 0], [0.72, 0], [1.35, 0.12]]) for (const [k0, y0, k1, y1, c] of [[-0.045, 0, 0.045, 0, 0x9c9791], [0.045, 0, 0.046, -0.16, 0x7a5d49], [-0.046, -0.16, -0.045, 0, 0x7a5d49]]) D.quad(at(0, r + k1, y + y1), at(l, r + k1, y + y1), at(l, r + k0, y + y0), at(0, r + k0, y + y0), c);
    for (let e = 0.4; e < l; e += 0.8) D.quad(at(e - 0.2, 1.32, -0.15), at(e + 0.2, 1.32, -0.15), at(e + 0.2, -1.32, -0.15), at(e - 0.2, -1.32, -0.15), 0x6a5a4c);
  }
}

/** Middle between two tracks at the mouth, with +x pointing into the tunnel. */
function frame(lines: Line[], m: (typeof MOUTHS)[number]) {
  const A = lines[m.into], Z = lines[m.out], p: Vec = { x: 0, y: 0, z: 0 }, q: Vec = { x: 0, y: 0, z: 0 }, r: Vec = { x: 0, y: 0, z: 0 }, s = A.nearest(m.x, m.z).s;
  A.at(s, p); A.at(s + 2, r);
  const t = Z.nearest(p.x, p.z).s;
  Z.at(t, q);
  return { into: s, out: t, x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, y: (p.y + q.y) / 2, a: Math.atan2(-(r.z - p.z), r.x - p.x), half: Math.hypot(p.x - q.x, p.z - q.z) / 2 };
}

/** Headwall with a dark opening for each track, and a deck behind it at street height. */
function mouth(g: Game, lines: Line[], m: (typeof MOUTHS)[number]): Built {
  const f = frame(lines, m), B = new Kit(f.x, f.z, f.a), D = B.draw, W = g.world, H = m.half, street = (x: number, z: number) => { const [X, , Z] = B.world(x, 0, z); return W.surface(X, Z).y; };
  const top = Math.max(street(m.deep + 1.5, 0), street(m.deep + 1.5, -3), street(m.deep + 1.5, 3)) + 0.04, foot = f.y - 1.6, head = f.y + 4.2 - foot, T = 0.7;
  B.wall(T / 2, -H, T / 2, H, foot, top + 0.95, T, WALL, M.CONCRETE, [-f.half, f.half].map((z) => [H + z - 2, H + z + 2, 0, head]));
  D.box(T / 2, top + 1.0, 0, T + 0.16, 0.14, H * 2 + 0.16, 0xc3beb1, M.CONCRETE);
  for (const z of [-f.half, f.half]) {
    D.quad([T - 0.05, foot, z - 2.02], [T - 0.05, foot, z + 2.02], [T - 0.05, foot + head + 0.02, z + 2.02], [T - 0.05, foot + head + 0.02, z - 2.02], DARK);
    B.fence(T - 0.05, z - 2, T - 0.05, z + 2, foot, foot + head);
    D.box(-0.06, foot + head + 0.22, z, 0.12, 0.34, 4.5, 0xc3beb1, M.CONCRETE); // lintel
    D.box(-0.04, foot + head + 0.24, z + Math.sign(z) * 2.7, 0.08, 0.16, 0.3, 0xffc870, M.LAMP); // on the outer side
  }
  // Deck over the first metres of the tunnel, down to the ground at its sides.
  D.box((T + m.deep) / 2, top - 0.3, 0, m.deep - T, 0.6, H * 2, 0xa9a59a, M.CONCRETE);
  for (const s of [1, -1]) { D.box((T + m.deep) / 2, (top + foot) / 2, s * (H - 0.15), m.deep - T, top - foot, 0.3, WALL, M.CONCRETE, 't'); B.railing(T, top, s * (H - 0.2), 3.2, top, s * (H - 0.2)); }
  if (m.id === 'red') { lay(B, lines[m.into], f.into - 21.5, f.into + 0.6); lay(B, lines[m.out], f.out - 0.6, f.out + 21.5); }
  const q = [[0, -H], [m.deep, -H], [m.deep, H], [0, H]].map(([x, z]) => B.world(x, top, z));
  B.floors.quad(q[0], q[1], q[2], q[3], 0.6, C.PAVED);
  return B.built();
}

/** Steel legs under the Red Line where the map has none, and the end wall of the embankment it comes down to. */
function ramp(g: Game, lines: Line[]): Built {
  const B = new Kit(-207, 320, 0), D = B.draw, W = g.world, p: Vec = { x: 0, y: 0, z: 0 }, at = (l: Line, z: number) => { l.at(l.nearest(-213, z).s, p); return [p.x + 207, p.y]; };
  const cut = (z: number) => { const e = [at(lines[2], z), at(lines[3], z)].sort((a, b) => a[0] - b[0]); return { x0: e[0][0] - 1.95, x1: e[1][0] + 1.95, y: Math.min(e[0][1], e[1][1]) }; };
  for (let z = 296; z < BANK - 4; z += 13.2) {
    const { x0, x1, y } = cut(z), v = z - 320;
    D.beam([x0 - 0.3, y - 1.75, v], [x1 + 0.3, y - 1.75, v], 0.5, STEEL);
    for (const x of [x0, x1]) { const G = W.surface(x - 207, z).y; D.box(x, (G + y - 2) / 2, v, 0.36, y - 2 - G, 0.14, STEEL, 0, 'tb'); D.box(x, (G + y - 2) / 2, v, 0.14, y - 2 - G, 0.42, STEEL, 0, 'tb'); D.box(x, G + 0.2, v, 0.7, 0.4, 0.7, 0xb0aaa0, 0, 'b'); B.post(x, v, 0.3, G, y - 1.5); }
  }
  const { x0, x1, y } = cut(BANK), v = BANK - 320 - 0.4;
  B.box((x0 + x1) / 2, (y - 0.4 + 5) / 2, v, x1 - x0 + 1.2, y - 0.4 - 5, 0.8, WALL, M.CONCRETE, 'b');
  return B.built();
}

/** Legs of the Brown Line that stand too close to the Red Line's cars and move over a little. */
const LEGS: [number, number][] = [[-219, 344.9], [-218.7, 356.9], [-217, 416.9], [-216.7, 428.9], [-216.4, 440.9], [-216, 453]];
/** The cutting, where the map stands the legs of the structure overhead between the rails below. */
const CUT = { x0: -214.6, x1: -201.4, z0: 500, z1: 688 };

/** Frames that carry the Brown Line over the cutting, with their legs outside both tracks. */
function frames(g: Game, lines: Line[]): Built {
  const X = -207, Z = 590, B = new Kit(X, Z, 0), D = B.draw, W = g.world, p: Vec = { x: 0, y: 0, z: 0 }, at = (i: number, z: number) => { lines[i].at(lines[i].nearest(X, z).s, p); return { x: p.x - X, y: p.y }; };
  const leg = (x: number, z: number, top: number) => { const G = W.surface(x + X, z).y, v = z - Z; D.box(x, (G + top) / 2, v, 0.42, top - G, 0.14, STEEL, 0, 'tb'); D.box(x, (G + top) / 2, v, 0.14, top - G, 0.36, STEEL, 0, 'tb'); D.box(x, G + 0.15, v, 0.7, 0.4, 0.7, 0xb0aaa0, 0, 'b'); B.post(x, v, 0.28, G, top); };
  for (let z = CUT.z0 + 6; z < 676; z += 12) {
    const low = [at(2, z), at(3, z)].sort((a, b) => a.x - b.x), high = [at(0, z), at(1, z)].sort((a, b) => a.x - b.x), x0 = low[0].x - 2.3, x1 = low[1].x + 2.3, y = Math.min(high[0].y, high[1].y) - 1.62;
    D.beam([Math.min(x0 - 0.25, high[0].x - 1.6), y - 0.3, z - Z], [Math.max(x1 + 0.25, high[1].x + 1.6), y - 0.3, z - Z], 0.6, STEEL);
    leg(x0, z, y - 0.6); leg(x1, z, y - 0.6);
  }
  for (const [x, z] of LEGS) leg(x - 0.32 - X, z, at(0, z).y - 1.3);
  return B.built();
}

/** Correct the grade of the Red Line, lay tracks clear of the ground, add the tunnel mouths, and stop drawing cars once they are inside. */
export function mouths(g: Game, lines: Line[]) {
  const p: Vec = { x: 0, y: 0, z: 0 }, path = (l: Line, a: number, b: number, up: (p: Vec) => boolean) => { const out: number[][] = []; for (let s = Math.min(a, b); s <= Math.max(a, b); s++) { l.at(s, p); out.push([p.x, p.z, p.y, up(p) ? 1 : 0]); } return out; }, red = (l: Line, z: number) => l.nearest(-213, z).s;
  /** The same to both sides of the track, where the car bodies hang over: the banks stay clear of them. */
  const banks = (l: Line, a: number, b: number) => { for (const o of [-1.6, 1.6]) { const out: number[][] = []; for (let s = a; s <= b; s += 2) { l.at(s + 0.5, p); const x = p.x, z = p.z; l.at(s, p); const k = o / (Math.hypot(x - p.x, z - p.z) || 1); out.push([p.x - (z - p.z) * k, p.z + (x - p.x) * k, p.y, 0]); } g.world.regrade(out, 30); } };
  for (const m of MOUTHS) {
    const f = frame(lines, m), A = lines[m.into], Z = lines[m.out];
    A.till = f.into + 9; Z.from = f.out - 9;
    if (m.id === 'red') { g.world.regrade(path(A, red(A, 272), f.into, (q) => q.z < BANK), 10.4); g.world.regrade(path(Z, red(Z, 272), f.out, (q) => q.z < BANK), 10.4); } else { g.world.regrade(path(A, f.into - 322, f.into, () => false), 30); g.world.regrade(path(Z, f.out, f.out + 322, () => false), 30); banks(A, f.into - 322, f.into); banks(Z, f.out, f.out + 322); }
    g.sites.add({ id: `mouth:${m.id}`, x: f.x, z: f.z, r: 330, build: () => mouth(g, lines, m) });
  }
  g.sites.add({ id: 'ramp', x: -207, z: 340, r: 330, build: () => ramp(g, lines) });
  const only = { trees: false, cars: false };
  g.world.clearing([[CUT.x0, CUT.z0], [CUT.x1, CUT.z0], [CUT.x1, CUT.z1], [CUT.x0, CUT.z1]], only);
  for (const [x, z] of LEGS) g.world.clearing([[x - 0.5, z - 0.5], [x + 0.5, z - 0.5], [x + 0.5, z + 0.5], [x - 0.5, z + 0.5]], only);
  g.sites.add({ id: 'frames', x: -207, z: 590, r: 330, build: () => frames(g, lines) });
}
