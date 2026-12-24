import * as THREE from 'three';
import { DISPLAY, paint } from '../../game/art';
import { lambert } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { FLOOR } from './line';

/** Half width over the doors and over the inner walls, half length of the body, door positions and half opening. */
export const SIDE = 1.4, INNER = 1.3, BODY = 7.15, DOOR = 3.55, GAPE = 0.66;
export const SILL = 1.96, HEAD = 2.86;
const EAVE = 3.14, TOP = 3.62;
/** Seats: x, z, and the way the sitter faces (0 is forward). Benches by the car ends face the aisle. */
export const SEATS: [number, number, number][] = [];
for (const s of [1, -1]) {
  for (const [x, f] of [[-1.62, 0], [-0.8, 0], [0.02, 0], [0.84, 0], [1.66, 0]] as const) for (const z of [1.07, 0.66]) SEATS.push([x, z * s, f]);
  for (const e of [1, -1]) for (const x of [5.2, 5.75, 6.3]) SEATS.push([x * e, 1.04 * s, s > 0 ? Math.PI / 2 : -Math.PI / 2]);
}
/** Where people stand: by the doors and in the aisle. */
export const STAND: [number, number][] = [[2.94, -0.52], [4.19, 0.57], [-2.95, 0.5], [-4.19, -0.56], [2.45, 0.1], [-2.5, -0.05], [4.75, 0.05], [-4.8, 0.1]];

/** Surface codes of the train material. */
const T = { STEEL: 40, BAND: 41, HEADLIGHT: 42, TAIL: 43, LAMP: 44, FLOOR: 45, WINDOW: 46, SEAT: 47, STRIP: 48 } as const;
const STEEL = 0xc3c7c9, MASK = 0x24282b, WALL = 0xe3e3dc, FRAME = 0x33383b, YELLOW = 0xe6b933, POLE = 0xd5d8d8, BELLY = 0x3b3e40;

/** Collects quads with the extra per-vertex numbers the shader needs. */
class Car extends Shape {
  /** Door leaf (1 right side sliding forward, 2 right back, 3 left forward, 4 left back) and whether it is inside the car. */
  readonly part: number[] = [];
  mark(leaf: number, inside: number, f: () => void) { const a = this.v; f(); for (let i = a; i < this.v; i++) this.part.push(leaf, inside); }
  done2(cells?: number[]) {
    const g = geometry(this.done());
    g.setAttribute('part', new THREE.BufferAttribute(new Float32Array(this.part), 2));
    if (cells) g.setAttribute('cell', new THREE.BufferAttribute(new Float32Array(cells), 3));
    return g;
  }
}

/** Openings along one side: [from, to, bottom, top]. Doors reach the floor. */
const WINDOWS: [number, number][] = [[-6.5, -4.98], [-2.14, -0.8], [-0.67, 0.67], [0.8, 2.14], [4.98, 6.5]];
const DOORS: [number, number][] = [[-DOOR - GAPE, -DOOR + GAPE], [DOOR - GAPE, DOOR + GAPE]];

/** Everything seen from up close: walls with real windows, doors that slide, seats, poles and the running gear. */
export function nearCar() {
  const S = new Car();
  const wall = (z: number, out: number, x0: number, x1: number, y0: number, y1: number, col: number, m: number) => { if (x1 - x0 < 0.005 || y1 - y0 < 0.005) return; if (out > 0) S.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], col, m); else S.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], col, m); };
  const solidX = [[-BODY, DOORS[0][0]], [DOORS[0][1], DOORS[1][0]], [DOORS[1][1], BODY]], gaps = [...WINDOWS, ...DOORS].sort((a, b) => a[0] - b[0]);
  const piers: number[][] = [];
  { let at = -BODY; for (const [a, b] of gaps) { piers.push([at, a]); at = b; } piers.push([at, BODY]); }
  for (const s of [1, -1]) {
    const z = SIDE * s, i = INNER * s;
    S.mark(0, 0, () => {
      for (const [a, b] of solidX) { wall(z, s, a, b, 0.9, 1.72, STEEL, T.STEEL); wall(z, s, a, b, 1.72, 1.87, 0xffffff, T.BAND); wall(z, s, a, b, 1.87, SILL, STEEL, T.STEEL); wall(z, s, a, b, HEAD, 3.1, STEEL, T.STEEL); }
      for (const [a, b] of piers) wall(z, s, a, b, SILL, HEAD, STEEL, T.STEEL);
      wall(z, s, -BODY, BODY, 3.1, EAVE, STEEL, T.STEEL);
      for (const [a, b] of WINDOWS) { // reveals
        S.quad([a, SILL, i], [b, SILL, i], [b, SILL, z], [a, SILL, z], FRAME, 0, true); S.quad([a, HEAD, z], [b, HEAD, z], [b, HEAD, i], [a, HEAD, i], FRAME, 0, true);
        S.quad([a, SILL, z], [a, SILL, i], [a, HEAD, i], [a, HEAD, z], FRAME, 0, true); S.quad([b, SILL, i], [b, SILL, z], [b, HEAD, z], [b, HEAD, i], FRAME, 0, true);
      }
      for (const [a, b] of DOORS) { // jambs and the plate over the gap to the platform
        S.quad([a, FLOOR, z], [a, FLOOR, i], [a, 3.1, i], [a, 3.1, z], FRAME, 0, true); S.quad([b, FLOOR, i], [b, FLOOR, z], [b, 3.1, z], [b, 3.1, i], FRAME, 0, true); S.quad([a, 3.1, z], [b, 3.1, z], [b, 3.1, i], [a, 3.1, i], FRAME, 0, true);
        S.box((a + b) / 2, FLOOR - 0.022, s * (SIDE + 0.005), b - a, 0.05, 0.09, YELLOW);
        wall(z, s, a, b, 0.9, FLOOR - 0.04, STEEL, T.STEEL);
      }
    });
    S.mark(0, 1, () => {
      for (const [a, b] of solidX) { wall(i, -s, a, b, FLOOR, SILL, WALL, 0); wall(i, -s, a, b, HEAD, 3.06, WALL, 0); }
      for (const [a, b] of piers) wall(i, -s, a, b, SILL, HEAD, WALL, 0);
    });
    // Door leaves: two per opening, each with its own window.
    for (const d of [DOOR, -DOOR]) for (const e of [1, -1]) {
      const x0 = e > 0 ? d - 0.005 : d - GAPE, x1 = e > 0 ? d + GAPE : d + 0.005, w0 = x0 + 0.12, w1 = x1 - 0.12, leaf = (s > 0 ? 0 : 2) + (e > 0 ? 1 : 2);
      const face = (zz: number, o: number, col: number, m: number) => { wall(zz, o, x0, x1, FLOOR + 0.01, 1.84, col, m); wall(zz, o, x0, x1, HEAD + 0.02, 3.09, col, m); wall(zz, o, x0, w0, 1.84, HEAD + 0.02, col, m); wall(zz, o, w1, x1, 1.84, HEAD + 0.02, col, m); };
      S.mark(leaf, 0, () => { face(1.372 * s, s, STEEL, T.STEEL); const x = d - 0.004 * e, a = 1.372 * s, b = 1.332 * s; if (e * s > 0) S.quad([x, FLOOR, b], [x, FLOOR, a], [x, 3.09, a], [x, 3.09, b], 0x1c1e20); else S.quad([x, FLOOR, a], [x, FLOOR, b], [x, 3.09, b], [x, 3.09, a], 0x1c1e20); });
      S.mark(leaf, 1, () => face(1.332 * s, -s, 0xc9ccca, 0));
    }
  }
  roof(S, 1);
  S.mark(0, 1, () => {
    S.quad([-BODY, FLOOR, INNER], [BODY, FLOOR, INNER], [BODY, FLOOR, -INNER], [-BODY, FLOOR, -INNER], 0x6b6f72, T.FLOOR);
    for (const d of DOORS) for (const s of [1, -1]) { const z0 = s * 1.0, z1 = s * 1.36, a = Math.min(z0, z1), b = Math.max(z0, z1); S.quad([d[0], FLOOR + 0.004, b], [d[1], FLOOR + 0.004, b], [d[1], FLOOR + 0.004, a], [d[0], FLOOR + 0.004, a], YELLOW); }
    // Ceiling with coves and two rows of lamps.
    S.quad([-BODY, 3.24, -0.86], [BODY, 3.24, -0.86], [BODY, 3.24, 0.86], [-BODY, 3.24, 0.86], 0xf0f0ea);
    for (const s of [1, -1]) { const p = [[-BODY, 3.06, INNER * s], [BODY, 3.06, INNER * s], [BODY, 3.24, 0.86 * s], [-BODY, 3.24, 0.86 * s]]; if (s > 0) S.quad(p[3], p[2], p[1], p[0], 0xe8e8e2); else S.quad(p[0], p[1], p[2], p[3], 0xe8e8e2); S.quad([-6.9, 3.225, s * 0.62 - 0.09], [6.9, 3.225, s * 0.62 - 0.09], [6.9, 3.225, s * 0.62 + 0.09], [-6.9, 3.225, s * 0.62 + 0.09], 0xfff6e4, T.LAMP); }
    seats(S);
    for (const x of [2.5, 4.62]) for (const e of [1, -1]) for (const s of [1, -1]) {
      S.cyl(x * e, s * 0.44, FLOOR, 3.24, 0.018, 0.018, 5, POLE, 10, false);
      S.quad([x * e, FLOOR + 0.12, 0.46 * s], [x * e, FLOOR + 0.12, 1.29 * s], [x * e, 1.92, 1.29 * s], [x * e, 1.92, 0.46 * s], 0xb4bbbc, 0, true);
      S.beam([x * e, 1.92, 0.44 * s], [x * e, 1.92, 1.29 * s], 0.03, POLE, 10);
    }
    for (const s of [1, -1]) S.beam([-6.9, 3.0, s * 0.44], [6.9, 3.0, s * 0.44], 0.032, POLE, 10);
  });
  ends(S, true);
  gear(S, 8);
  return S.done2();
}

function roof(S: Car, detail: number) {
  const P = [[SIDE, EAVE], [1.33, 3.3], [1.08, 3.47], [0.58, 3.58], [0, TOP]];
  S.mark(0, 0, () => {
    for (const s of [1, -1]) for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], q = [[-BODY, a[1], a[0] * s], [BODY, a[1], a[0] * s], [BODY, b[1], b[0] * s], [-BODY, b[1], b[0] * s]]; if (s > 0) S.quad(q[0], q[1], q[2], q[3], 0xb4b9bb, T.STEEL); else S.quad(q[1], q[0], q[3], q[2], 0xb4b9bb, T.STEEL); }
    if (detail) for (const x of [-4.4, 4.4]) S.box(x, 3.66, 0, 2.3, 0.16, 1.35, 0x9aa0a2, 0, 'b');
    // Gable ends under the roof curve.
    for (const e of [1, -1]) for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], q = [[BODY * e, a[1], a[0]], [BODY * e, a[1], -a[0]], [BODY * e, b[1], -b[0]], [BODY * e, b[1], b[0]]]; if (e > 0) S.quad(q[0], q[1], q[2], q[3], STEEL, T.STEEL); else S.quad(q[1], q[0], q[3], q[2], STEEL, T.STEEL); }
  });
}

/** Car ends: a dark face with three windows, the band, and lamps that shine only on the first and last car. */
function ends(S: Car, open: boolean) {
  const W: [number, number][] = [[-1.18, -0.42], [-0.27, 0.27], [0.42, 1.18]], y0 = 1.95, y1 = 2.84;
  for (const e of [1, -1]) {
    const face = (x: number, dir: number, z0: number, z1: number, a: number, b: number, col: number, m = 0) => { if (dir > 0) S.quad([x, a, z1], [x, a, z0], [x, b, z0], [x, b, z1], col, m); else S.quad([x, a, z0], [x, a, z1], [x, b, z1], [x, b, z0], col, m); };
    S.mark(0, 0, () => {
      const x = BODY * e;
      face(x, e, -SIDE, SIDE, 0.9, 1.72, STEEL, T.STEEL); face(x, e, -SIDE, SIDE, 1.72, 1.87, 0xffffff, T.BAND);
      if (open) { face(x, e, -SIDE, SIDE, 1.87, y0, MASK); face(x, e, -SIDE, SIDE, y1, EAVE, MASK); let at = -SIDE; for (const [a, b] of W) { face(x, e, at, a, y0, y1, MASK); at = b; } face(x, e, at, SIDE, y0, y1, MASK); } else { face(x, e, -SIDE, SIDE, 1.87, EAVE, MASK); for (const [a, b] of W) face(x + 0.012 * e, e, a, b, y0, y1, 0x10161a, T.WINDOW); }
      for (const s of [1, -1]) { S.disc(x + 0.025 * e, 1.3, s * 0.98, 0.11, 8, 0xfff4dc, e > 0 ? T.HEADLIGHT : T.TAIL + 20, e); S.disc(x + 0.025 * e, 1.3, s * 0.72, 0.075, 8, 0xd9261c, e > 0 ? T.HEADLIGHT + 20 : T.TAIL, e); }
      S.box(x + 0.14 * e, 0.72, 0, 0.3, 0.26, 0.34, BELLY, 0, e > 0 ? 'k' : 'f'); // coupler
      if (open) for (const [a, b] of W) { const i = x - 0.09 * e; S.quad([i, y0, a], [x, y0, a], [x, y0, b], [i, y0, b], FRAME, 0, true); S.quad([i, y1, a], [x, y1, a], [x, y1, b], [i, y1, b], FRAME, 0, true); S.quad([i, y0, a], [x, y0, a], [x, y1, a], [i, y1, a], FRAME, 0, true); S.quad([i, y0, b], [x, y0, b], [x, y1, b], [i, y1, b], FRAME, 0, true); }
    });
    if (open) S.mark(0, 1, () => { const x = (BODY - 0.09) * e; face(x, -e, -INNER, INNER, FLOOR, y0, WALL); face(x, -e, -INNER, INNER, y1, 3.24, WALL); let at = -INNER; for (const [a, b] of W) { face(x, -e, at, a, y0, y1, WALL); at = b; } face(x, -e, at, INNER, y0, y1, WALL); });
  }
}

function seats(S: Car) {
  const blue = 0x2f5b9c;
  for (const s of [1, -1]) {
    for (const x of [-1.62, -0.8, 0.02, 0.84, 1.66]) { S.box(x + 0.02, FLOOR + 0.42, s * 0.87, 0.44, 0.07, 0.84, blue, T.SEAT, 'b'); S.box(x - 0.23, FLOOR + 0.72, s * 0.87, 0.07, 0.6, 0.84, blue, T.SEAT, 'b'); S.box(x - 0.02, FLOOR + 0.2, s * 0.95, 0.3, 0.38, 0.08, 0x54595b, 0, 'tb'); }
    for (const e of [1, -1]) { S.box(5.75 * e, FLOOR + 0.42, s * 1.07, 1.75, 0.07, 0.44, blue, T.SEAT, 'b'); S.box(5.75 * e, FLOOR + 0.7, s * 1.265, 1.75, 0.5, 0.06, blue, T.SEAT, 'b'); S.box(5.75 * e, FLOOR + 0.2, s * 1.12, 1.6, 0.38, 0.1, 0x54595b, 0, 'tb'); }
  }
}

/** Underfloor boxes, bogies and wheels. */
function gear(S: Car, n: number) {
  S.mark(0, 0, () => {
    S.box(0, 0.98, 0, 14.2, 0.16, 2.5, BELLY, 0, 't');
    S.box(-0.6, 0.72, 0.62, 5, 0.42, 0.95, 0x4a4e50, 0, 't'); S.box(0.9, 0.74, -0.6, 4.4, 0.38, 0.95, 0x43474a, 0, 't');
    for (const b of [5.1, -5.1]) {
      for (const z of [0.98, -0.98]) S.box(b, 0.46, z, 2.7, 0.2, 0.12, BELLY);
      S.box(b, 0.52, 0, 0.5, 0.3, 1.9, BELLY, 0, 'b');
      if (n) for (const w of [0.99, -0.99]) for (const z of [0.76, -0.76]) S.tube([[b + w, 0.36, z - 0.06], [b + w, 0.36, z + 0.06]], [0.36, 0.36], n, 0x4d5153, 0);
      else for (const w of [0.99, -0.99]) S.box(b + w, 0.36, 0, 0.62, 0.62, 1.6, 0x35393b, 0, 'b');
    }
  });
}

/** The same car from farther off, with painted windows. */
export function farCar() {
  const S = new Car();
  const wall = (z: number, s: number, x0: number, x1: number, y0: number, y1: number, col: number, m: number) => { if (s > 0) S.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], col, m); else S.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], col, m); };
  S.mark(0, 0, () => {
    for (const s of [1, -1]) {
      const z = SIDE * s, strips = [...WINDOWS.map((w) => [...w, SILL, HEAD, 1]), ...DOORS.map((d) => [...d, FLOOR, 3.1, 0])].sort((a, b) => a[0] - b[0]);
      wall(z, s, -BODY, BODY, 0.9, FLOOR, STEEL, T.STEEL); wall(z, s, -BODY, BODY, 3.1, EAVE, STEEL, T.STEEL);
      let at = -BODY;
      for (const [a, b, lo, hi, win] of strips) {
        const plain = (x0: number, x1: number, y0: number, y1: number) => { wall(z, s, x0, x1, y0, Math.min(y1, 1.72), STEEL, T.STEEL); if (y1 > 1.8) { wall(z, s, x0, x1, 1.72, 1.87, 0xffffff, T.BAND); wall(z, s, x0, x1, 1.87, y1, STEEL, T.STEEL); } };
        plain(at, a, FLOOR, 3.1);
        if (win) { plain(a, b, FLOOR, lo); wall(z, s, a, b, lo, hi, 0x10161a, T.WINDOW); wall(z, s, a, b, hi, 3.1, STEEL, T.STEEL); } else { wall(z, s, a, b, lo, 1.84, 0xb2b7b9, T.STEEL); wall(z, s, a + 0.12, b - 0.12, 1.84, HEAD, 0x10161a, T.WINDOW); wall(z, s, a, a + 0.12, 1.84, HEAD, 0xb2b7b9, T.STEEL); wall(z, s, b - 0.12, b, 1.84, HEAD, 0xb2b7b9, T.STEEL); wall(z, s, a, b, HEAD, 3.1, 0xb2b7b9, T.STEEL); }
        at = b;
      }
      wall(z, s, at, BODY, FLOOR, 1.72, STEEL, T.STEEL); wall(z, s, at, BODY, 1.72, 1.87, 0xffffff, T.BAND); wall(z, s, at, BODY, 1.87, 3.1, STEEL, T.STEEL);
    }
  });
  roof(S, 0);
  ends(S, false);
  gear(S, 0);
  return S.done2();
}

/** The car as seen from a block away: windows and doors are painted on in the shader. */
export function distantCar() {
  const S = new Car();
  S.mark(0, 0, () => {
    for (const s of [1, -1]) {
      const z = SIDE * s, row = (y0: number, y1: number, col: number, m: number) => (s > 0 ? S.quad([-BODY, y0, z], [BODY, y0, z], [BODY, y1, z], [-BODY, y1, z], col, m) : S.quad([BODY, y0, z], [-BODY, y0, z], [-BODY, y1, z], [BODY, y1, z], col, m));
      row(0.9, 1.72, STEEL, T.STEEL); row(1.72, 1.87, 0xffffff, T.BAND); row(1.87, SILL, STEEL, T.STEEL); row(SILL, HEAD, STEEL, T.STRIP); row(HEAD, EAVE, STEEL, T.STEEL);
      const q = [[-BODY, EAVE, z], [BODY, EAVE, z], [BODY, 3.52, 0.9 * s], [-BODY, 3.52, 0.9 * s]], t = [q[3], q[2], [BODY, TOP, 0], [-BODY, TOP, 0]];
      for (const r of [q, t]) if (s > 0) S.quad(r[0], r[1], r[2], r[3], 0xb4b9bb, T.STEEL); else S.quad(r[1], r[0], r[3], r[2], 0xb4b9bb, T.STEEL);
      const x = BODY * s, end = (X: number, z0: number, z1: number, y0: number, y1: number, col: number, m = 0) => S.quad([X, y0, z1 * s], [X, y0, z0 * s], [X, y1, z0 * s], [X, y1, z1 * s], col, m);
      end(x, -SIDE, SIDE, 0.9, 1.87, STEEL, T.STEEL); end(x, -SIDE, SIDE, 1.87, 3.4, MASK);
      for (const e of [1, -1]) end(x + 0.03 * s, e * 0.9 - 0.13, e * 0.9 + 0.13, 1.17, 1.43, s > 0 ? 0xfff4dc : 0xd9261c, s > 0 ? T.HEADLIGHT : T.TAIL);
    }
    S.box(0, 0.62, 0, 13.2, 0.5, 2.0, BELLY, 0, 't');
  });
  return S.done2();
}

/** Stand-in that throws the shadow of a car, light through the windows included. */
export function shadeCar() {
  const S = new Shape(), piers = [[-BODY, -6.5], [-4.98, -2.14], [2.14, 4.98], [6.5, BODY]];
  for (const s of [1, -1]) {
    const z = SIDE * s, row = (x0: number, x1: number, y0: number, y1: number) => (s > 0 ? S.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], 0) : S.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], 0)), x = BODY * s;
    row(-BODY, BODY, 0.5, SILL); row(-BODY, BODY, HEAD, 3.3); for (const [a, b] of piers) row(a, b, SILL, HEAD);
    S.quad([x, 0.5, SIDE * s], [x, 0.5, -SIDE * s], [x, 3.3, -SIDE * s], [x, 3.3, SIDE * s], 0);
  }
  S.box(0, 2.0, 0, 2 * BODY, 3.0, 2 * SIDE, 0, 0, 'fklr');
  return geometry(S.done());
}

/** See-through panes: side windows, door windows, car ends. */
export function panes() {
  const S = new Car();
  for (const s of [1, -1]) {
    const pane = (z: number, a: number, b: number, y0: number, y1: number) => S.quad([a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z], 0xffffff);
    S.mark(0, 0, () => { for (const [a, b] of WINDOWS) pane(1.36 * s, a, b, SILL, HEAD); });
    for (const d of [DOOR, -DOOR]) for (const e of [1, -1]) { const x0 = e > 0 ? d : d - GAPE; S.mark((s > 0 ? 0 : 2) + (e > 0 ? 1 : 2), 0, () => pane(1.352 * s, x0 + 0.12, x0 + GAPE - 0.12, 1.84, HEAD + 0.02)); }
    S.mark(0, 0, () => { for (const x of [2.5, 4.62]) for (const e of [1, -1]) S.quad([x * e, 1.93, 0.46 * s], [x * e, 1.93, 1.29 * s], [x * e, 2.62, 1.29 * s], [x * e, 2.62, 0.46 * s], 0xffffff); });
    S.mark(0, 0, () => { for (const [a, b] of [[-1.18, -0.42], [-0.27, 0.27], [0.42, 1.18]]) S.quad([(BODY - 0.05) * s, 1.95, a], [(BODY - 0.05) * s, 1.95, b], [(BODY - 0.05) * s, 2.84, b], [(BODY - 0.05) * s, 2.84, a], 0xffffff); });
  }
  return S.done2();
}

/** Artwork sheet: 8 rows. 0 to 5 destination signs, one per route; 6 notices; 7 the sign of a train with a flatcar. Line maps sit on the right half, one per line. */
const SHEET = { w: 2048, h: 512, rows: 8 };
/** Stops along each line, west or north first. The ones inside this map are printed bold. */
const STOPS: Record<string, [string, number, string[]]> = {
  Brown: ['#62361b', 7, ['Kimball', 'Kedzie', 'Francisco', 'Rockwell', 'Western', 'Damen', 'Montrose', 'Irving Park', 'Addison', 'Paulina', 'Southport', 'Belmont', 'Wellington', 'Diversey', 'Fullerton', 'Armitage', 'Sedgwick', 'Chicago', 'Merch. Mart', 'the Loop']],
  Red: ['#c60c30', 7, ['Howard', 'Jarvis', 'Morse', 'Loyola', 'Granville', 'Bryn Mawr', 'Wilson', 'Sheridan', 'Addison', 'Belmont', 'Fullerton', 'North/Clybourn', 'Clark/Division', 'Chicago', 'Grand', 'Lake', 'Roosevelt', '35th', '69th', '95th']],
  Blue: ['#00a1de', 10, ["O'Hare", 'Rosemont', 'Cumberland', 'Harlem', 'Jefferson Park', 'Montrose', 'Irving Park', 'Addison', 'Belmont', 'Logan Square', 'California', 'Western', 'Damen', 'Division', 'Chicago', 'Grand', 'Clark/Lake', 'Racine', 'Oak Park', 'Forest Park']],
};
const HERE: Record<string, string[]> = { Brown: ['Irving Park', 'Addison', 'Paulina', 'Southport', 'Belmont', 'Wellington', 'Diversey', 'Fullerton', 'Armitage', 'Sedgwick'], Red: ['Sheridan', 'Addison', 'Belmont', 'Fullerton'], Blue: ['Western', 'Damen'] };

export function sheet(routes: { to: string; color: string; line: string }[]) {
  return paint(SHEET.w, SHEET.h, (c, w, h) => {
    const rh = h / SHEET.rows;
    c.fillStyle = '#16191b'; c.fillRect(0, 0, w, h);
    routes.forEach((r, i) => {
      c.fillStyle = '#0c0e0f'; c.fillRect(0, i * rh, 512, rh); c.fillStyle = r.color; c.fillRect(6, i * rh + 6, 500, rh - 12);
      const t = r.to === 'the Loop' ? 'Loop' : r.to;
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 46px ${DISPLAY}`; c.fillText(t, 256, (i + 0.55) * rh);
    });
    c.fillStyle = '#0c0e0f'; c.fillRect(0, 7 * rh, 512, rh); c.fillStyle = '#ffb63d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 46px ${DISPLAY}`; c.fillText('NOT IN SERVICE', 256, 7.55 * rh);
    ['Stand clear of the doors', 'Please give up this seat to someone who needs it'].forEach((t, i) => { const x = i * 512; c.fillStyle = '#f4f1e8'; c.fillRect(x, 6 * rh, 510, rh); c.fillStyle = '#1d3f8f'; c.fillRect(x, 6 * rh, 14, rh); c.fillStyle = '#1b2430'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${i ? 23 : 34}px ${DISPLAY}`; c.fillText(t, x + 262, 6.54 * rh); });
    ['Brown', 'Red', 'Blue'].forEach((k, j) => {
      const [col, , list] = STOPS[k], y0 = j * rh * 2, x0 = 640, x1 = w - 92;
      c.fillStyle = '#f6f4ed'; c.fillRect(516, y0, w - 516, rh * 2 - 2);
      c.fillStyle = col; c.fillRect(516, y0, 92, rh * 2 - 2); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 38px ${DISPLAY}`; c.fillText(k, 562, y0 + rh);
      c.fillStyle = col; c.fillRect(x0, y0 + rh * 1.42, x1 - x0, 12);
      list.forEach((n, i) => {
        const x = x0 + ((x1 - x0) * i) / (list.length - 1), on = HERE[k].includes(n);
        c.beginPath(); c.arc(x, y0 + rh * 1.42 + 6, on ? 12 : 8, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = on ? 6 : 4; c.strokeStyle = on ? '#17252f' : col; c.stroke();
        c.save(); c.translate(x - 2, y0 + rh * 1.12); c.rotate(-0.62); c.textAlign = 'left'; c.fillStyle = on ? '#10181e' : '#5c676d'; c.font = `${on ? 800 : 600} ${on ? 27 : 22}px ${DISPLAY}`; c.fillText(n, 0, 0); c.restore();
      });
    });
  });
}

/** Destination signs outside and over the front window, line maps over the doors, and a notice or two. */
export function signs() {
  const pos: number[] = [], nrm: number[] = [], uv: number[] = [], part: number[] = [], idx: number[] = [];
  /** kind 0: row of the route; 1: map of the line; 2: fixed. Corners start at the bottom left as read. */
  const add = (p: number[][], n: number[], u0: number, u1: number, v0: number, v1: number, kind: number, inside: number) => { const k = pos.length / 3; for (const q of p) { pos.push(...q); nrm.push(...n); part.push(kind, inside); } uv.push(u0, v0, u1, v0, u1, v1, u0, v1); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const side = (x: number, z: number, y: number, w: number, h: number, dir: number) => [[x - (w / 2) * dir, y - h / 2, z], [x + (w / 2) * dir, y - h / 2, z], [x + (w / 2) * dir, y + h / 2, z], [x - (w / 2) * dir, y + h / 2, z]];
  const R = 1 / SHEET.rows;
  for (const s of [1, -1]) {
    for (const x of [-1.47, 1.47]) add(side(x, s * (SIDE + 0.012), 2.985, 1.02, 0.128, s), [0, 0, s], 0, 0.25, 0, R, 0, 0);
    for (const d of [DOOR, -DOOR]) { add(side(d, s * (INNER - 0.014), 3.0, 1.34, 0.118 * 1.0, -s), [0, 0, -s], 516 / 2048, 1, 0, R * 2, 1, 1); }
    for (const [x, i] of [[-5.75, 0], [5.75, 1]]) add(side(x, s * (INNER - 0.014), 2.96, 1.2, 0.15, -s), [0, 0, -s], i * 0.25, i * 0.25 + 0.248, 1 - 7 * R, 1 - 6 * R, 2, 1);
    const x = s * (BODY + 0.016);
    add([[x, 2.89, 0.62 * s], [x, 2.89, -0.62 * s], [x, 3.06, -0.62 * s], [x, 3.06, 0.62 * s]], [s, 0, 0], 0, 0.25, 0, R, 0, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('part', new THREE.Float32BufferAttribute(part, 2));
  g.setIndex(idx);
  return g;
}

/** Per car: line colour and route number; doors right and left, place in the train (1 first, 2 last, 3 both), a number of its own. */
const INST = 'attribute vec4 iLine;\nattribute vec4 iDoor;\nattribute vec2 part;\n';
const SLIDE = 'if (part.x > 0.5) { float o = part.x < 2.5 ? iDoor.x : iDoor.y; transformed.x += (part.x == 1.0 || part.x == 3.0 ? 1.0 : -1.0) * o * 0.645; }';
/** The lamps are always on, but only count once it gets dark outside. A car whose own number is below 0 has none. */
const LIGHT = 'rm = vec4(vec3(1.0, 0.95, 0.86) * mix(0.46, 0.64, uNight), 0.5);\ngDry = 1.0;';

export function trainMaterial() {
  return lambert({
    name: 'train',
    vHead: `attribute vec4 pcol;\n${INST}varying vec4 vCol;\nvarying vec3 vOP;\nflat varying vec4 vLine;\nflat varying vec3 vRole;`,
    vBegin: `vCol = pcol;\nvOP = position;\nvLine = iLine;\nvRole = vec3(iDoor.z, iDoor.w, part.y);\n${SLIDE}`,
    fHead: 'varying vec4 vCol;\nvarying vec3 vOP;\nflat varying vec4 vLine;\nflat varying vec3 vRole;',
    color: `int k = int(vCol.a * 255.0 + 0.5);
      vec3 c = pow(vCol.rgb, vec3(2.2));
      float px = max(length(fwidth(vOP)), 1e-4), fr = pow(1.0 - abs(dot(n, V)), 3.0);
      float on = step(-0.5, vRole.y);
      if (vRole.z > 0.5) { ${LIGHT} rm.rgb *= mix(0.07, 1.0, on); }
      if (k == 40) { // stainless steel, fluted below the windows and over them
        float rib = (vOP.y < 1.66 && vOP.y > 0.98 || vOP.y > 2.9) && abs(n.y) < 0.8 ? 1.0 - smoothstep(0.012, 0.05, px) : 0.0;
        c *= 0.93 + 0.05 * vnoise(vec2(vOP.x * 1.3, vOP.y * 4.0) + vRole.y * 7.0);
        c *= 1.0 - 0.24 * rib * (0.5 + 0.5 * sin(vOP.y * 6.2832 / 0.062));
        glow = skyAt(reflect(-V, n)) * (0.11 + 0.34 * fr);
      } else if (k == 41) { c = vLine.rgb; glow = c * (0.03 + 0.16 * uNight) + skyAt(reflect(-V, n)) * 0.12 * fr; }
      else if (k == 42 || k == 43 || k == 62 || k == 63) {
        float lit = k == 42 || k == 62 ? step(0.5, mod(vRole.x, 2.0)) : step(1.5, vRole.x);
        bool lamp = k == 42 || k == 43;
        glow = k > 60 ? vec3(0.0) : c * lit * (k == 42 ? 2.6 : 1.7); if (!lamp) c *= 0.35;
      } else if (k == 44) { glow = c * mix(0.55, 1.25, uNight) * on; c *= mix(0.4, 1.0, on); }
      else if (k == 45) c *= 0.86 + 0.2 * h21(floor(vOP.xz * 46.0)) * (1.0 - smoothstep(0.01, 0.05, px)) + 0.1 * vnoise(vOP.xz * 1.7);
      else if (k == 46) { // windows from far off: dark glass by day, a lit car at night
        float w = vnoise(vec2(vOP.x * 2.6 + vRole.y * 31.0, sign(vOP.z) * 3.0));
        glow = skyAt(reflect(-V, n)) * (0.10 + 0.6 * fr) + vec3(1.0, 0.88, 0.66) * uNight * on * (0.42 + 0.30 * w) * (0.75 + 0.35 * smoothstep(1.9, 2.9, vOP.y));
      } else if (k == 48) {
        float a = abs(vOP.x), g = max(max(step(a, 2.14), step(4.98, a) * step(a, 6.5)), step(3.01, a) * step(a, 4.09)), v = vnoise(vec2(vOP.x * 2.6 + vRole.y * 31.0, sign(vOP.z) * 3.0));
        c = mix(c, vec3(0.005, 0.008, 0.01), g);
        glow = mix(skyAt(reflect(-V, n)) * (0.11 + 0.34 * fr), skyAt(reflect(-V, n)) * (0.10 + 0.6 * fr) + vec3(1.0, 0.88, 0.66) * uNight * on * (0.42 + 0.30 * v), g);
      } else if (k == 47) c *= 0.84 + 0.2 * h31(floor(vOP * 70.0) + 3.0) * (1.0 - smoothstep(0.006, 0.03, px)) + 0.08 * vnoise(vOP.xz * 6.0 + vOP.y * 5.0);
      else if (k == 10) glow = skyAt(reflect(-V, n)) * (0.05 + 0.3 * fr) * (0.35 + 0.4 * uNight);
      diffuseColor.rgb = weathered(c, n, vOP.xz + vRole.y * 13.0, 0.55); // snow stays put on a moving roof`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, 6.0) * 0.6;',
  });
}

export function paneMaterial() {
  return lambert({
    name: 'trainglass',
    vHead: INST,
    vBegin: SLIDE,
    color: `float f = pow(1.0 - abs(dot(n, V)), 3.0);
      glow = skyAt(reflect(-V, n)) * (0.05 + 0.75 * f) * (1.0 - 0.6 * uNight);
      diffuseColor.a = clamp(diffuseColor.a + 0.55 * f, 0.0, 0.8);`,
    glow: '',
  }, { color: 0xb9cfd2, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide });
}

export function signMaterial(map: THREE.Texture) {
  map.colorSpace = THREE.SRGBColorSpace;
  const m = lambert({
    name: 'trainsign',
    vHead: `${INST}varying vec2 vRole;`,
    vBegin: `vRole = part;\nvec2 q = uv; if (part.x < 0.5) q.y = 1.0 - (iLine.a + 1.0) / 8.0 + uv.y; else if (part.x < 1.5) q.y = 1.0 - (floor(mod(iLine.a, 7.0) / 2.0) + 1.0) / 4.0 + uv.y;\nvMapUv = q;`,
    fHead: 'varying vec2 vRole;',
    color: `if (vRole.y > 0.5) { ${LIGHT} }\nif (vRole.x < 0.5) glow = diffuseColor.rgb * (0.16 + 1.0 * uNight);`,
    glow: '',
  }, { map, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  return m;
}
