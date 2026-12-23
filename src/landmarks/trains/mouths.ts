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
/** Height of the street beside each cutting, every 8 m from the mouth: next to the track that goes in, and next to the one that comes out. */
const STREET: Record<string, [number[], number[]]> = {
  red: [[4.72, 4.7, 4.75, 4.85, 5.03, 5.07, 5.12, 5.19, 5.23, 5.28, 5.31, 5.33, 5.34, 5.38, 5.42, 5.46, 5.49, 5.45, 5.42, 5.4, 5.36, 5.32, 5.27, 5.23, 5.18], [4.93, 4.97, 4.98, 5.01, 5.04, 5.01, 5.06, 4.8, 3.7, 3.44, 3.69, 3.65, 3.67, 3.87, 3.94, 4.1, 5.02, 5.42, 5.4, 5.38, 5.34, 5.31, 5.21, 5.15, 5.11]],
  blue: [[4.9, 5, 5.15, 5.35, 5.57, 5.58, 5.59, 5.61, 5.58, 5.57, 5.56, 5.55, 5.46, 5.21, 5.13, 5.13, 5.13, 5.29, 5.33, 5.28, 5.28], [5.22, 5.3, 5.38, 5.45, 5.48, 5.44, 5.42, 5.39, 5.41, 5.38, 5.32, 5.27, 5.24, 5.13, 5.09, 5.17, 5.26, 5.27, 5.29, 5.36, 5.4]],
};
/** From the middle of the track to the retaining wall, and to where the street begins. The ground of the map is too coarse for a clean edge in between. */
const WALLS = 2.4, EDGE = 8.2;

/** Points beside a track, on the side away from the other one, every 2 m from the mouth. */
function beside(line: Line, other: Line, s0: number, dir: number, n: number) {
  const p: Vec = { x: 0, y: 0, z: 0 }, q: Vec = { x: 0, y: 0, z: 0 };
  return Array.from({ length: n }, (_, k) => {
    line.at(s0 + dir * k * 2, p); other.at(other.nearest(p.x, p.z).s, q);
    const l = Math.hypot(p.x - q.x, p.z - q.z), nx = (p.x - q.x) / l, nz = (p.z - q.z) / l, { x, y, z } = p;
    return { y, at: (d: number): [number, number] => [x + nx * d, z + nz * d] };
  });
}

/** Concrete wall that holds the street back, a railing on top and the pavement behind it. */
function retain(B: Kit, line: Line, other: Line, s0: number, dir: number, street: number[]) {
  const D = B.draw, side = beside(line, other, s0, dir, (street.length - 1) * 4 + 1), rows = side.map((o, k) => {
    const i = Math.min(street.length - 2, k >> 2), top = street[i] + (street[i + 1] - street[i]) * (k / 4 - i) + 0.12, P = (d: number, y: number) => { const [x, z] = o.at(d); return [x, y, z] as [number, number, number]; };
    return [P(WALLS, o.y - 0.9), P(WALLS, top + 0.45), P(WALLS + 0.3, top + 0.45), P(WALLS + 0.3, top + 0.2), P(EDGE, top), P(EDGE, top - 2.4)];
  }), L = rows.map((r) => r.map((v) => B.local(...v)));
  const [a, b] = L, up = (b[1][2] - a[1][2]) * (a[2][0] - a[1][0]) - (b[1][0] - a[1][0]) * (a[2][2] - a[1][2]) > 0;
  for (let k = 0; k + 1 < rows.length; k++) {
    const m = L[k], n = L[k + 1];
    for (let j = 0; j < 5; j++) { const q = up ? [m[j], n[j], n[j + 1], m[j + 1]] : [m[j + 1], n[j + 1], n[j], m[j]]; D.quad(q[0], q[1], q[2], q[3], j === 3 ? 0xb4aea1 : WALL, M.CONCRETE); }
    B.fence(m[0][0], m[0][2], n[0][0], n[0][2], Math.min(m[0][1], n[0][1]), Math.max(m[1][1], n[1][1]));
    B.floors.quad(rows[k][3], rows[k + 1][3], rows[k + 1][4], rows[k][4], 0.3, C.PAVED);
  }
  const end = L[L.length - 1];
  D.quad(end[0], end[1], end[2], [end[2][0], end[0][1], end[2][2]], WALL, M.CONCRETE, true);
  for (let k = 0; k + 4 < L.length; k += 4) { const m = (i: number) => [(L[i][1][0] + L[i][2][0]) / 2, L[i][1][1], (L[i][1][2] + L[i][2][2]) / 2], u = m(k), v = m(k + 4); B.railing(u[0], u[1], u[2], v[0], v[1], v[2], 0.85, 2, k + 8 >= L.length); }
}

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
  retain(B, lines[m.into], lines[m.out], f.into, -1, STREET[m.id][0]); retain(B, lines[m.out], lines[m.into], f.out, 1, STREET[m.id][1]);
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
  /** Room for a retaining wall: the ground goes down to the rails behind it, and nothing stands on the strip that covers that. */
  const room = (line: Line, other: Line, s0: number, dir: number, n: number, posts: boolean) => {
    const side = beside(line, other, s0, dir, n);
    g.world.regrade(side.map((o) => [...o.at(2.1), o.y, 0]), -99); // the ground only: the Brown Line's rails run above
    g.world.clearing([...side.map((o) => o.at(1.6)), ...side.map((o) => o.at(EDGE - 0.4)).reverse()], { furniture: posts });
  };
  for (const m of MOUTHS) {
    const f = frame(lines, m), A = lines[m.into], Z = lines[m.out];
    A.till = f.into + 9; Z.from = f.out - 9;
    if (m.id === 'red') { g.world.regrade(path(A, red(A, 272), f.into, (q) => q.z < BANK), 10.4); g.world.regrade(path(Z, red(Z, 272), f.out, (q) => q.z < BANK), 10.4); } else { g.world.regrade(path(A, f.into - 322, f.into, () => false), 30); g.world.regrade(path(Z, f.out, f.out + 322, () => false), 30); }
    room(A, Z, f.into, -1, STREET[m.id][0].length * 4, m.id === 'blue'); room(Z, A, f.out, 1, STREET[m.id][1].length * 4, m.id === 'blue');
    g.sites.add({ id: `mouth:${m.id}`, x: f.x, z: f.z, r: 330, build: () => mouth(g, lines, m) });
  }
  g.sites.add({ id: 'ramp', x: -207, z: 340, r: 330, build: () => ramp(g, lines) });
  const only = { trees: false, cars: false };
  g.world.clearing([[CUT.x0, CUT.z0], [CUT.x1, CUT.z0], [CUT.x1, CUT.z1], [CUT.x0, CUT.z1]], only);
  for (const [x, z] of LEGS) g.world.clearing([[x - 0.5, z - 0.5], [x + 0.5, z - 0.5], [x + 0.5, z + 0.5], [x - 0.5, z + 0.5]], only);
  g.sites.add({ id: 'frames', x: -207, z: 590, r: 330, build: () => frames(g, lines) });
}
