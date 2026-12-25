import * as THREE from 'three';
import { DISPLAY, paint } from '../../game/art';
import { bodyMesh, CABINS, CODE } from '../../render/bodies';
import type { Cabin } from '../../render/cabin';
import { CARS } from '../../world/palette';
import { Shape } from '../../world/build/shape';

/** Vehicles that work in the streets. Their bodies lie in a picture of their own, like those in render/bodies.ts, and one draw call shows them all. +x forward, +y up, +z right. */
export const POLICE = 1, ENGINE = 2, AMBULANCE = 3, PLOW = 4, GARBAGE = 5, SCHOOL = 6, MAIL = 7, TOW = 8, SWEEPER = 9;
/** Alpha codes besides those of the cars: letters, and lamps that flash: two by turns in blue, in red and white, in amber, and the green one on the right of a fire engine. */
export const WORDS = 20, BLUE_A = 21, BLUE_B = 22, RED_A = 23, RED_B = 24, AMBER_A = 25, AMBER_B = 26, GREEN = 27;
const { PAINT, CAP, HEAD, TAIL, LEFT, RIGHT, GLASS } = CODE;
const DARK = 0x1c2429, TRIM = 0x26292b, TYRE = 0x232325, HUB = 0xa9abad, CHROME = 0xb4b9bc;
const WHITE = 0xf0f0ec, CITY = 0x4f9ccb, RED = 0x940f13, YELLOW = 0xf0a412, STEEL = 0x8f979b;
/** What is written on them, a row each. */
const TEXTS = ['POLICE', 'FIRE', 'AMBULANCE', 'STREETS', 'SCHOOL BUS', 'MAIL', 'TOWING'];

/** Mark of the part that moves when the garbage truck packs, in the place of a wheel. */
const BLADE = 30;

type P3 = number[];
class Rig {
  readonly S = new Shape(); readonly wheel: number[] = []; readonly hub: number[] = []; readonly uv: number[] = [];
  constructor(/** Half the width. */ readonly hw: number) {}
  both(f: (s: 1 | -1, q: (a: P3, b: P3, c: P3, d: P3, h: number, m?: number) => void) => void) { for (const s of [1, -1] as const) f(s, (a, b, c, d, h, m = 0) => (s > 0 ? this.S.quad(a, b, c, d, h, m) : this.S.quad(d, c, b, a, h, m))); }
  /** A solid from its outline seen from the right, counter-clockwise and without dents; `lean` is how much narrower it is at the top. The upper sides are roofs, where snow stays. */
  hull(p: [number, number][], h: number, w = this.hw, lean = 0, m: number = PAINT) {
    const n = p.length, y0 = Math.min(...p.map((q) => q[1])), y1 = Math.max(...p.map((q) => q[1])), z = (y: number) => w - (lean * (y - y0)) / (y1 - y0), cx = p.reduce((a, q) => a + q[0], 0) / n, cy = p.reduce((a, q) => a + q[1], 0) / n;
    for (let i = 0; i < n; i++) {
      const [a, b] = [p[i], p[(i + 1) % n]], top = a[0] - b[0] > Math.abs(a[1] - b[1]);
      this.S.quad([a[0], a[1], z(a[1])], [a[0], a[1], -z(a[1])], [b[0], b[1], -z(b[1])], [b[0], b[1], z(b[1])], h, m === PAINT && top ? CAP : m);
      if (n > 4) this.both((s, q) => q([cx, cy, s * z(cy)], [a[0], a[1], s * z(a[1])], [b[0], b[1], s * z(b[1])], [cx, cy, s * z(cy)], h, m));
    }
    if (n === 4) this.both((s, q) => q([...p[0], s * z(p[0][1])], [...p[1], s * z(p[1][1])], [...p[2], s * z(p[2][1])], [...p[3], s * z(p[3][1])], h, m));
  }
  /** On both sides, a hand's breadth or less before the wall. */
  side(x0: number, x1: number, y0: number, y1: number, h: number, m = 0, z = this.hw + 0.012, X0 = x0, X1 = x1) { this.both((s, q) => q([x0, y0, s * z], [x1, y0, s * z], [X1, y1, s * z], [X0, y1, s * z], h, m)); }
  /** Facing ahead (d = 1) or back. */
  face(x: number, d: 1 | -1, y0: number, y1: number, z0: number, z1: number, h: number, m = 0) { const a = d > 0 ? z1 : z0, b = d > 0 ? z0 : z1; this.S.quad([x, y0, a], [x, y0, b], [x, y1, b], [x, y1, a], h, m); }
  /** One word, `t` of TEXTS, on both sides; or behind. */
  word(t: number, x0: number, x1: number, y0: number, y1: number, ink: number, z = this.hw + 0.02) { for (const s of [1, -1]) { const [a, b] = s > 0 ? [x0, x1] : [x1, x0]; this.letters(t, [a, y0, s * z], [b, y0, s * z], [b, y1, s * z], [a, y1, s * z], ink); } }
  back(t: number, x: number, w: number, y0: number, y1: number, ink: number) { this.letters(t, [x, y0, -w], [x, y0, w], [x, y1, w], [x, y1, -w], ink); }
  front(t: number, x: number, w: number, y0: number, y1: number, ink: number) { this.letters(t, [x, y0, w], [x, y0, -w], [x, y1, -w], [x, y1, w], ink); }
  private letters(t: number, a: P3, b: P3, c: P3, d: P3, ink: number) { const v = this.S.v; this.S.quad(a, b, c, d, ink, WORDS); [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([p, q], i) => { this.uv[(v + i) * 2] = p; this.uv[(v + i) * 2 + 1] = 1 - (t + 1 - q) / TEXTS.length; }); }
  /** Wheels in the code of render/bodies.ts, the rear ones as twins, and the dark above them. */
  wheels(rear: number[], front: number, r: number, twin = true, arch = true) {
    for (const [x, i] of [...rear.map((x): [number, number] => [x, 1]), [front, 0] as [number, number]]) {
      for (const s of [1, -1]) { const v0 = this.S.v, w = i && twin ? 0.5 : 0.28, z = s * (this.hw + 0.02 - w / 2); this.S.wheel(x, r, z, r, w, 12, TYRE, HUB); for (let v = v0; v < this.S.v; v++) { this.wheel[v] = i ? z + s * 10 : z; this.hub[v] = Math.round(r * 1000) * 10 + x; } }
      if (arch) this.both((s, q) => { const R = r + 0.09, e = (k: number): P3 => [x - Math.cos((k / 5) * Math.PI) * R, r + Math.sin((k / 5) * Math.PI) * R, s * (this.hw + 0.006)], o: P3 = [x, r, s * (this.hw + 0.006)]; for (let k = 0; k < 5; k++) q(o, e(k + 1), e(k), o, 0x0d0e0f); });
    }
  }
  /** Frame and shadow side between two places. */
  frame(x0: number, x1: number, y = 0.75) { this.S.box((x0 + x1) / 2, (0.4 + y) / 2, 0, x1 - x0, y - 0.4, this.hw * 1.5, 0x17191b, 0, 't'); }
  /** Lamps at the front and at the back. */
  lamps(x1: number, y1: number, z1: number, x0: number, y0: number, z0 = this.hw - 0.12) {
    for (const s of [1, -1]) {
      const y = s > 0 ? RIGHT : LEFT, f = (z: number, w: number): [number, number] => [Math.min(s * z, s * (z - w)), Math.max(s * z, s * (z - w))];
      this.face(x1, 1, y1 - 0.09, y1 + 0.09, ...f(z1, 0.3), 0xf4f3ea, HEAD); this.face(x1, 1, y1 - 0.17, y1 - 0.1, ...f(z1, 0.3), 0xd98a1e, y);
      this.face(x0, -1, y0 - 0.1, y0 + 0.1, ...f(z0, 0.16), 0xb01c1c, TAIL); this.face(x0, -1, y0 + 0.11, y0 + 0.21, ...f(z0, 0.16), 0xc9731a, y);
    }
  }
  /** A cab with a bonnet, from its rear wall to the nose. */
  nosed(x0: number, foot: number, top: number, nose: number, sill: number, bonnet: number, belt: number, roof: number, h: number, slim = 0.12) {
    this.hull([[x0, sill], [foot, sill], [foot, belt], [top, roof], [x0, roof]], h, this.hw - 0.08, 0.1);
    this.hull([[foot - 0.05, sill], [nose, sill], [nose, bonnet - 0.22], [nose - 0.28, bonnet], [foot - 0.05, belt - 0.03]], h, this.hw - slim, 0.08);
    this.glass(x0 + 0.18, foot, top, belt, roof, this.hw - 0.08, 0.1, sill);
    const g = this.hw - slim - 0.36; this.face(nose + 0.012, 1, sill + 0.16, bonnet - 0.3, -g, g, 0x202427); for (let k = 0; k < 3; k++) { const y = sill + 0.2 + ((bonnet - sill - 0.56) * k) / 2.4; this.face(nose + 0.02, 1, y, y + 0.05, -g, g, CHROME); }
  }
  /** Windows of a cab: ahead, and one on each side with a mirror. */
  glass(x0: number, foot: number, top: number, belt: number, roof: number, w: number, lean: number, sill: number) {
    const z = (y: number) => w - (lean * (y - sill)) / (roof - sill), l = Math.hypot(top - foot, roof - belt), nx = ((roof - belt) / l) * 0.012, ny = ((foot - top) / l) * 0.012, p = (k: number): [number, number] => [foot + (top - foot) * k + nx, belt + (roof - belt) * k + ny], a = p(0.05), b = p(0.86), m = 0.1;
    this.S.quad([...a, z(a[1]) - m], [...a, m - z(a[1])], [...b, m - z(b[1])], [...b, z(b[1]) - m], DARK, GLASS);
    const y0 = belt + 0.02, y1 = belt + (roof - belt) * 0.84, at = (y: number) => foot + ((top - foot) * (y - belt)) / (roof - belt) - 0.14;
    this.both((s, q) => { q([x0, y0, s * (z(y0) + 0.01)], [at(y0), y0, s * (z(y0) + 0.01)], [at(y1), y1, s * (z(y1) + 0.01)], [x0, y1, s * (z(y1) + 0.01)], DARK, GLASS); const d = (x: number) => q([x, sill + 0.08, s * (z(sill) + 0.008)], [x + 0.02, sill + 0.08, s * (z(sill) + 0.008)], [x + 0.02, y0, s * (z(y0) + 0.008)], [x, y0, s * (z(y0) + 0.008)], TRIM); d(x0 - 0.05); d(foot - 0.12); this.S.box(foot - 0.02, belt + 0.38, s * (w + 0.16), 0.1, 0.42, 0.2, 0x17191b); });
  }
  /** A bar of lamps across a roof: what flashes on the left and on the right. */
  bar(x: number, y: number, w: number, l: number, r: number, hl: number, hr: number, deep = 0.3) {
    this.S.box(x, y + 0.02, 0, deep * 0.8, 0.05, w * 2 - 0.06, 0x17191b, 0, 'b');
    for (const [s, m, h] of [[-1, l, hl], [1, r, hr]] as const) { this.S.box(x, y + 0.11, s * w * 0.62, deep, 0.13, w * 0.76, h, m, 'b'); }
    this.S.box(x, y + 0.11, 0, deep * 0.86, 0.12, w * 0.46, 0xd6dadc, 0, 'b');
  }
}

/** One job: length, half width, height, axles, lamps, the place of its beacon, the cab, and its body. */
interface Job { size: [number, number, number]; axles: [number, number]; lamps: [number, number]; beacon: [number, number]; cab: Cabin; make: () => Rig }
const cab = (rear: number, top: number, foot: number, belt: number, roof: number, half: number): Cabin => ({ x: [rear, rear, top, foot], belt, roof, half });

/** The big sport utility of render/bodies.ts, white, with a blue band and a row of checks. */
function police() {
  const b = 9, R = new Rig(CARS[b][1]), S = R.S, q = bodyMesh(b);
  for (let v = 0; v < q.pos.length / 3; v++) { const k = q.col[v * 4 + 3], h = k === PAINT || k === CAP ? WHITE : (q.col[v * 4] << 16) | (q.col[v * 4 + 1] << 8) | q.col[v * 4 + 2]; S.put(q.pos[v * 3], q.pos[v * 3 + 1], q.pos[v * 3 + 2], q.nrm[v * 4] / 127, q.nrm[v * 4 + 1] / 127, q.nrm[v * 4 + 2] / 127, h, k); R.wheel[v] = q.wheel[v] ?? 0; R.hub[v] = q.hub[v] > 1.5 ? q.hub[v] : 0; }
  for (const i of q.idx) S.idx.push(i);
  const z = R.hw + 0.016, x0 = -0.98, x1 = 0.98, n = 14, d = (x1 - x0) / n, y = 0.79;
  R.side(x0, x1, 0.44, y, 0x2b86c5, 0, z); R.side(x0, x1, y, y + 0.14, 0xe9ebea, 0, z);
  for (let k = 0; k < n; k++) R.side(x0 + k * d, x0 + (k + 1) * d, y + (k % 2 ? 0.07 : 0), y + (k % 2 ? 0.14 : 0.07), 0x1b2f63, 0, z + 0.004);
  R.word(0, -0.62, 0.62, 0.49, 0.75, 0xf4f5f4, z + 0.006); R.back(0, -2.53, 0.36, 0.98, 1.1, 0x1b2f63);
  R.bar(-0.55, 1.88, 0.62, BLUE_A, BLUE_B, 0x1d48c8, 0x1d48c8);
  return R;
}

/** A pumper: red with a black roof, blinds of steel, ladders and hoses on top. */
function engine() {
  const R = new Rig(1.25), S = R.S, x0 = -4.7, x1 = 4.65;
  R.frame(x0 + 0.2, x1 - 0.2);
  R.hull([[1.35, 0.5], [x1, 0.5], [x1, 1.62], [x1 - 0.16, 2.86], [1.35, 2.86]], RED, R.hw, 0.04); R.S.box(2.94, 2.9, 0, 3.1, 0.12, 2.36, 0x17181a, CAP, 'b');
  R.glass(3.35, x1, x1 - 0.16, 1.6, 2.86, R.hw, 0.04, 0.5); R.side(1.75, 3.05, 1.62, 2.55, DARK, GLASS, R.hw - 0.02); // two rows of seats
  R.side(1.35, x1 - 0.1, 2.56, 2.86, 0x17181a, PAINT, R.hw - 0.022, 1.35, x1 - 0.15); R.side(1.35, 1.75, 1.62, 2.56, 0x17181a, PAINT, R.hw - 0.012); R.side(3.06, 3.34, 1.62, 2.56, 0x17181a, PAINT, R.hw - 0.012);
  R.hull([[x0, 0.55], [1.25, 0.55], [1.25, 2.6], [x0, 2.6]], RED); S.box(1.3, 1.5, 0, 0.14, 1.9, 2.3, 0x1a1c1e, 0, 'b');
  for (const [a, b, y] of [[-4.55, -3.35, 0.72], [-3.2, -1.75, 1.36], [-1.6, -0.25, 0.72]]) { R.side(a, b, y, 2.3, STEEL); for (let k = 1; k < 5; k++) R.side(a, b, y + (2.3 - y) * (k / 5), y + (2.3 - y) * (k / 5) + 0.018, 0x5e666b, 0, R.hw + 0.018); }
  R.side(-0.1, 1.15, 0.8, 2.3, 0x9aa1a5); // the pump, with its dials and mouths
  R.both((s, q) => { for (const [x, y, r] of [[0.2, 1.05, 0.14], [0.8, 1.05, 0.14], [0.25, 1.85, 0.09], [0.52, 1.85, 0.09], [0.79, 1.85, 0.09]]) { const e = (k: number): P3 => [x + Math.cos((k / 6) * 6.2832) * r, y + Math.sin((k / 6) * 6.2832) * r, s * (R.hw + 0.03)]; for (let k = 0; k < 6; k += 2) q([x, y, s * (R.hw + 0.03)], e(k), e(k + 1), e(k + 2), y > 1.5 ? 0xe8e8e2 : 0x3a3f43); } });
  R.side(x0, x1, 0.56, 0.66, 0xf1efe6, 0, R.hw + 0.02); R.side(1.4, x1 - 0.02, 1.3, 1.42, 0xf1efe6, 0, R.hw + 0.012);
  R.word(1, 1.95, 3.2, 0.92, 1.24, 0xf0c548, R.hw + 0.016); R.back(1, x0 - 0.015, 0.7, 2.18, 2.48, 0xf0c548); R.front(1, x1 + 0.03, 0.5, 1.28, 1.5, 0xf0c548);
  for (const s of [1, -1]) { S.beam([-4.5, 2.78, s * 0.86], [0.9, 2.78, s * 0.86], 0.07, CHROME); S.beam([-4.5, 2.78, s * 0.5], [0.9, 2.78, s * 0.5], 0.07, CHROME); for (let k = 0; k < 8; k++) S.beam([-4.3 + k * 0.7, 2.78, s * 0.5], [-4.3 + k * 0.7, 2.78, s * 0.86], 0.04, CHROME); }
  S.box(-1.7, 2.64, 0, 5.4, 0.12, 0.8, 0xd8c98e, CAP, 'b');
  for (let k = 0; k < 6; k++) { const z = -1.08 + k * 0.36, h = k % 2 ? 0xd9c21e : RED; S.quad([x0 - 0.012, 0.8, z], [x0 - 0.012, 0.8, z + 0.36], [x0 - 0.012, 1.9, z + 0.36], [x0 - 0.012, 1.9, z], h); }
  S.box(x1 + 0.12, 0.72, 0, 0.36, 0.34, 2.46, CHROME); S.box(x0 - 0.12, 0.6, 0, 0.3, 0.1, 2.3, 0x8d9396);
  R.face(x1 + 0.012, 1, 0.98, 1.24, -0.5, 0.5, 0x24282b);
  R.lamps(x1 + 0.02, 1.12, 1.1, x0 - 0.03, 1.3, 1.22); R.wheels([-2.6], 3.0, 0.52);
  R.bar(4.1, 2.95, 1.05, RED_A, GREEN, 0xd21a1a, 0x1a9a48, 0.36);
  for (const s of [1, -1]) { S.box(-4.55, 2.68, s * 1.1, 0.2, 0.16, 0.2, 0xd21a1a, s > 0 ? RED_A : RED_B, 'b'); S.box(x1 + 0.03, 1.62, s * 0.85, 0.08, 0.1, 0.2, 0xd21a1a, s > 0 ? RED_B : RED_A); }
  return R;
}

/** A white box behind the cab of a van, with a red band all round. */
function ambulance() {
  const R = new Rig(1.18), S = R.S, x0 = -3.45, w = R.hw;
  R.frame(x0 + 0.1, 3.1, 0.62);
  R.nosed(0.95, 2.05, 1.45, 3.4, 0.45, 1.22, 1.3, 2.18, WHITE, 0.16);
  R.hull([[x0, 0.58], [1.0, 0.58], [1.0, 2.82], [x0, 2.82]], WHITE, w);
  R.side(x0, 1.0, 1.12, 1.28, 0xc4202b); R.side(1.05, 2.0, 1.02, 1.16, 0xc4202b, 0, w - 0.06); R.face(x0 - 0.012, -1, 1.12, 1.28, -w, w, 0xc4202b);
  R.word(2, -2.75, 0.1, 1.86, 2.3, 0xa87a1c); R.back(2, x0 - 0.015, 0.8, 2.36, 2.6, 0xc4202b);
  for (const [a, b] of [[-3.3, -2.62], [-0.02, 0.86]]) for (const x of [a, b]) R.side(x, x + 0.018, 0.68, 2.6, 0x8d9396);
  R.both((s, q) => { for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI, c = Math.cos(a), i = Math.sin(a), p = (u: number, v: number): P3 => [0.46 + u * c - v * i, 2.18 + u * i + v * c, s * (w + 0.016)]; q(p(-0.21, -0.055), p(0.21, -0.055), p(0.21, 0.055), p(-0.21, 0.055), 0x2459a8); } }); // the star with six points
  for (const s of [1, -1]) R.face(x0 - 0.014, -1, 1.55, 2.25, s > 0 ? 0.12 : -0.95, s > 0 ? 0.95 : -0.12, DARK, GLASS);
  R.face(x0 - 0.016, -1, 0.66, 2.7, -0.01, 0.01, 0x6d7478);
  S.box(3.44, 0.56, 0, 0.16, 0.24, 2.0, CHROME); S.box(x0 - 0.16, 0.52, 0, 0.32, 0.1, 2.1, 0x8d9396);
  R.lamps(3.42, 0.9, 0.98, x0 - 0.02, 0.92); R.wheels([-1.85], 2.5, 0.4, true);
  R.bar(0.98, 2.82, 0.95, RED_A, RED_B, 0xd21a1a, 0xd21a1a, 0.24);
  for (const s of [1, -1]) for (const x of [-3.2, 0.72]) S.box(x, 2.62, s * (w + 0.02), 0.3, 0.17, 0.07, 0xd21a1a, (x > 0) === s > 0 ? RED_A : RED_B);
  for (const s of [1, -1]) S.box(x0 - 0.02, 2.62, s * 0.98, 0.07, 0.17, 0.26, 0xd21a1a, s > 0 ? RED_B : RED_A);
  return R;
}

/** Light blue, with a blade in front that stands at an angle and a hopper of salt behind. */
function plow() {
  const R = new Rig(1.22), S = R.S, x0 = -3.9;
  R.frame(x0 + 0.3, 2.9, 0.9);
  R.nosed(0.35, 1.55, 1.2, 3.05, 0.72, 1.6, 1.72, 2.72, CITY);
  R.word(3, 0.42, 1.42, 1.06, 1.3, 0xf4f5f4, R.hw - 0.04);
  // The box: walls that lean out, salt in it, ribs outside.
  const wall = (y: number) => 1.0 + (y - 1.0) * 0.16, B = 0x4a90bd;
  R.both((s, q) => { q([-3.6, 1.0, s * wall(1.0)], [0.15, 1.0, s * wall(1.0)], [0.15, 2.35, s * wall(2.35)], [-3.75, 2.35, s * wall(2.35)], CITY, PAINT); q([0.15, 1.9, s * 1.02], [-3.7, 1.9, s * 1.02], [-3.75, 2.35, s * 1.14], [0.15, 2.35, s * 1.14], B); q([-3.75, 2.35, s * 1.22], [0.15, 2.35, s * 1.22], [0.15, 2.35, s * 1.14], [-3.75, 2.35, s * 1.14], CITY, CAP); for (let k = 0; k < 5; k++) { const x = -3.3 + k * 0.78; q([x, 1.02, s * (wall(1.0) + 0.05)], [x + 0.1, 1.02, s * (wall(1.0) + 0.05)], [x + 0.1, 2.33, s * (wall(2.35) + 0.05)], [x, 2.33, s * (wall(2.35) + 0.05)], B, PAINT); } });
  S.quad([0.15, 1.0, 1.0], [0.15, 1.0, -1.0], [0.15, 2.35, -1.21], [0.15, 2.35, 1.21], CITY, PAINT); S.quad([-3.6, 1.0, -1.0], [-3.6, 1.0, 1.0], [-3.75, 2.35, 1.21], [-3.75, 2.35, -1.21], CITY, PAINT);
  S.quad([-3.72, 2.02, 1.05], [0.15, 2.02, 1.05], [0.15, 2.28, 0], [-3.72, 2.28, 0], 0xc9ccce, CAP); S.quad([0.15, 2.02, -1.05], [-3.72, 2.02, -1.05], [-3.72, 2.28, 0], [0.15, 2.28, 0], 0xc9ccce, CAP);
  S.box(x0 + 0.1, 0.95, 0, 0.36, 0.5, 0.7, STEEL); S.cyl(x0 + 0.05, 0, 0.42, 0.48, 0.3, 0.3, 8, 0x5e666b); // the plate that throws the salt
  R.back(3, -3.78, 0.6, 1.4, 1.64, 0xf4f5f4);
  // The blade: hollow like a wave, the right end farther back, so the snow goes to the curb.
  const at = (z: number, u: number, y: number): P3 => [3.78 - z * 0.3 + u, y, z], P = [[0.1, 0.05], [-0.06, 0.28], [-0.09, 0.6], [0.02, 0.92], [0.2, 1.08]];
  for (let k = 0; k + 1 < P.length; k++) { const [a, b] = [P[k], P[k + 1]], h = k ? 0xe07a1c : 0x787f83; S.quad(at(1.3, a[0], a[1]), at(-1.3, a[0], a[1]), at(-1.3, b[0], b[1]), at(1.3, b[0], b[1]), h, k ? PAINT : 0); S.quad(at(-1.3, a[0] - 0.05, a[1]), at(1.3, a[0] - 0.05, a[1]), at(1.3, b[0] - 0.05, b[1]), at(-1.3, b[0] - 0.05, b[1]), 0x9c5210); }
  for (const z of [-0.95, -0.3, 0.35, 1.0]) S.quad(at(z - 0.03, -0.3, 0.2), at(z + 0.03, -0.3, 0.2), at(z + 0.03, -0.1, 0.95), at(z - 0.03, -0.1, 0.95), 0x9c5210);
  for (const s of [1, -1]) { S.beam([2.9, 0.62, s * 0.45], [3.6, 0.45, s * 0.45], 0.12, 0x2a2d30); S.beam(at(s * 1.28, 0.16, 1.05), at(s * 1.28, 0.16, 1.65), 0.035, 0xe07a1c); } S.box(3.12, 0.95, 0, 0.12, 0.5, 1.1, 0x2a2d30);
  for (const s of [1, -1]) { R.face(2.9, 1, 1.78, 1.94, s > 0 ? 0.6 : -0.86, s > 0 ? 0.86 : -0.6, 0xf4f3ea, HEAD); S.box(2.8, 1.84, s * 0.73, 0.16, 0.24, 0.34, 0x1b1d1f); S.beam([2.76, 1.5, s * 0.73], [2.76, 1.76, s * 0.73], 0.05, 0x1b1d1f); } // lamps above the blade
  R.lamps(3.07, 1.05, 1.08, x0 + 0.16, 1.12, 0.95); R.wheels([-2.35], 2.2, 0.5, true, false);
  for (const x of [-2.35]) R.side(x - 0.62, x + 0.62, 1.04, 1.1, 0x1b1d1f, 0, 1.2);
  R.side(1.65, 2.75, 0.72, 0.82, 0x1b1d1f, 0, R.hw - 0.02);
  R.bar(0.75, 2.72, 0.6, AMBER_A, AMBER_B, 0xe08a12, 0xe08a12, 0.26);
  return R;
}

/** The truck of the alleys: a flat cab, a tall body with ribs, and a mouth behind. */
function garbage() {
  const R = new Rig(1.24), S = R.S, x0 = -4.35, x1 = 4.3, w = R.hw;
  R.frame(x0 + 0.4, x1 - 0.2, 0.95);
  R.hull([[2.65, 0.62], [x1, 0.62], [x1, 1.72], [x1 - 0.14, 2.86], [2.65, 2.86]], CITY, w - 0.02, 0.05); R.glass(2.95, x1, x1 - 0.14, 1.62, 2.86, w - 0.02, 0.05, 0.62);
  R.face(x1 + 0.012, 1, 1.02, 1.42, -0.72, 0.72, 0x202427); S.box(x1 + 0.07, 0.66, 0, 0.2, 0.3, 2.4, 0x2a2d30);
  R.hull([[-2.6, 0.98], [2.4, 0.98], [2.4, 3.2], [2.1, 3.38], [-2.6, 3.38]], 0xe7e8e5, w, 0.05); // the body
  for (let k = 0; k < 7; k++) R.side(-2.4 + k * 0.76, -2.28 + k * 0.76, 1.0, 3.2, 0xc3c7c7, PAINT, w + 0.03);
  R.side(-2.6, 2.4, 1.0, 1.3, CITY, PAINT, w + 0.036); R.word(3, -1.1, 1.0, 2.05, 2.5, 0x2f7db0, w + 0.045);
  // Behind: the walls of the hopper, the roof over it, and the blade that packs.
  R.both((s, q) => { const z = s * (w - 0.01), i = s * (w - 0.12); q([-2.6, 0.72, z], [-2.6, 3.38, z], [-3.5, 3.24, z], [-3.9, 2.3, z], CITY, PAINT); q([-2.6, 0.72, z], [-3.9, 2.3, z], [x0, 1.5, z], [x0, 0.9, z], CITY, PAINT); q([-3.9, 2.3, i], [-2.6, 2.3, i], [-2.6, 0.8, i], [x0, 0.9, i], 0x3b6f92); q([-3.9, 2.3, z], [-3.9, 2.3, i], [x0, 1.5, i], [x0, 1.5, z], CITY, PAINT); q([x0, 1.5, z], [x0, 1.5, i], [x0, 0.9, i], [x0, 0.9, z], CITY, PAINT); });
  S.quad([-2.6, 3.38, 1.18], [-2.6, 3.38, -1.18], [-3.5, 3.24, -1.23], [-3.5, 3.24, 1.23], CITY, CAP); S.quad([-3.5, 3.24, 1.23], [-3.5, 3.24, -1.23], [-3.9, 2.3, -1.23], [-3.9, 2.3, 1.23], CITY, PAINT);
  S.quad([-3.05, 0.86, -1.1], [-3.05, 0.86, 1.1], [-2.85, 2.3, 1.1], [-2.85, 2.3, -1.1], 0x23272a); S.quad([x0, 0.92, 1.12], [-3.05, 0.86, 1.12], [-3.05, 0.86, -1.12], [x0, 0.92, -1.12], 0x3a3f42); // back wall and floor of the mouth
  const v0 = S.v; S.quad([-3.75, 1.12, -1.08], [-3.75, 1.12, 1.08], [-3.3, 2.28, 1.08], [-3.3, 2.28, -1.08], 0x6d7579); S.quad([-3.3, 2.28, 1.08], [-3.75, 1.12, 1.08], [-3.75, 1.12, -1.08], [-3.3, 2.28, -1.08], 0x3a3f42); for (let v = v0; v < S.v; v++) R.wheel[v] = BLADE; // the blade
  S.quad([x0 - 0.01, 0.55, -1.2], [x0 - 0.01, 0.55, 1.2], [x0 - 0.01, 0.92, 1.2], [x0 - 0.01, 0.92, -1.2], 0xd9a514); S.box(x0 - 0.16, 0.5, 0, 0.3, 0.06, 2.1, 0x33373a); // the step
  for (const [y, z] of [[1.7, 1.27], [1.7, -1.27]]) S.beam([-4.12, y - 0.4, z], [-4.12, y + 0.5, z], 0.04, 0xd9a514);
  R.lamps(x1 + 0.02, 1.2, 1.12, x0 - 0.02, 0.74, 1.16); R.wheels([-2.35, -1.1], 3.1, 0.5, true, false); R.both((s, q) => q([2.5, 0.62, s * (w - 0.06)], [3.72, 0.62, s * (w - 0.06)], [3.6, 1.06, s * (w + 0.004)], [2.62, 1.06, s * (w + 0.004)], 0x0d0e0f));
  S.box(-3.56, 3.3, 0.9, 0.16, 0.16, 0.24, 0xe08a12, AMBER_A, 'b'); S.box(-3.56, 3.3, -0.9, 0.16, 0.16, 0.24, 0xe08a12, AMBER_B, 'b'); S.cyl(3.4, 0, 2.86, 3.02, 0.11, 0.09, 6, 0xe08a12, AMBER_A);
  return R;
}

/** Yellow, with black lines and a nose. */
function school() {
  const R = new Rig(1.2), S = R.S, x0 = -4.95, y = YELLOW, w = R.hw;
  R.frame(x0 + 0.3, 4.4);
  R.nosed(2.6, 3.55, 3.35, 4.85, 0.56, 1.42, 1.5, 2.72, y, 0.14);
  R.hull([[x0, 0.62], [3.1, 0.62], [3.1, 2.72], [2.95, 2.94], [x0 + 0.25, 2.94], [x0, 2.72]], y, w, 0.06);
  for (const h of [0.98, 1.34, 1.52]) R.side(x0 + 0.02, 3.08, h, h + 0.05, 0x17181a, 0, w + 0.006);
  for (let k = 0; k < 9; k++) R.side(x0 + 0.3 + k * 0.82, x0 + 0.98 + k * 0.82, 1.68, 2.36, DARK, GLASS, w - 0.018);
  R.word(4, -2.7, 0.9, 2.42, 2.68, 0x17181a, w - 0.028); R.back(4, x0 - 0.02, 0.86, 2.4, 2.64, 0x17181a); R.front(4, 3.115, 0.74, 2.74, 2.92, 0x17181a);
  R.face(x0 - 0.012, -1, 1.6, 2.3, -0.36, 0.36, DARK, GLASS); for (const s of [1, -1]) { R.face(x0 - 0.012, -1, 1.7, 2.3, s > 0 ? 0.5 : -1.0, s > 0 ? 1.0 : -0.5, DARK, GLASS); for (const [z, m] of [[1.0, 0xb01c1c], [0.76, 0xd98a1e]]) R.face(x0 - 0.014, -1, 2.42, 2.6, s * z - 0.09, s * z + 0.09, m); }
  S.box(4.92, 0.62, 0, 0.16, 0.3, 2.2, 0x17181a); S.box(x0 - 0.06, 0.62, 0, 0.14, 0.3, 2.3, 0x17181a);
  R.both((s) => { if (s < 0) S.box(-0.2 + 2.6, 1.2, -(w + 0.05), 0.42, 0.42, 0.04, 0xb8191d); }); // the sign that folds out, folded in
  R.lamps(4.87, 1.02, 1.04, x0 - 0.02, 1.22, 1.08); R.wheels([-2.6], 3.9, 0.48);
  return R;
}

/** The small white truck with the wheel on the right, square, with a high roof. */
function mail() {
  const R = new Rig(0.95), S = R.S, w = R.hw, x0 = -2.2;
  R.hull([[x0, 0.42], [1.25, 0.42], [1.25, 1.18], [0.85, 2.12], [x0, 2.16]], WHITE, w, 0.05); R.hull([[1.2, 0.42], [2.15, 0.42], [2.15, 0.84], [1.95, 1.0], [1.2, 1.18]], WHITE, w - 0.03, 0.05);
  R.glass(0.3, 1.25, 0.85, 1.14, 2.12, w, 0.05, 0.42); R.side(x0, 2.1, 0.78, 0.86, 0x24508f, 0, w + 0.006); R.side(x0, 2.1, 0.7, 0.755, 0xb3242c, 0, w + 0.006);
  R.word(5, -1.5, -0.55, 1.3, 1.62, 0x24508f, w - 0.01); R.back(5, x0 - 0.012, 0.32, 1.72, 1.94, 0x24508f);
  for (let k = 0; k < 4; k++) R.face(x0 - 0.01, -1, 0.7 + k * 0.32, 0.715 + k * 0.32, -0.75, 0.75, 0xb4b9bc);
  R.face(2.162, 1, 0.6, 0.78, -0.42, 0.42, 0x202427); S.box(2.2, 0.46, 0, 0.12, 0.16, 1.8, 0x2a2d30); S.box(x0 - 0.05, 0.42, 0, 0.12, 0.14, 1.8, 0x2a2d30);
  R.frame(x0 + 0.1, 2.0, 0.5); R.lamps(2.165, 0.72, 0.84, x0 - 0.012, 0.94, 0.9); R.wheels([-1.3], 1.4, 0.33, false);
  return R;
}

/** A truck with a bed to pull cars onto. */
function tow() {
  const R = new Rig(1.18), S = R.S, x0 = -3.95, h = 0x23436b, w = R.hw;
  R.frame(x0 + 0.5, 3.4, 0.8); R.nosed(1.1, 2.3, 1.95, 3.8, 0.56, 1.5, 1.6, 2.5, h);
  R.word(6, 1.2, 2.12, 0.92, 1.18, 0xf4f5f4, w - 0.04);
  S.box(-1.55, 0.98, 0, 4.9, 0.14, 2.3, 0x9aa1a5, CAP, ''); for (const s of [1, -1]) { S.box(-1.55, 1.12, s * 1.13, 4.9, 0.16, 0.05, 0xc3c7c7); S.box(-1.4, 0.7, s * 0.95, 1.1, 0.42, 0.36, h, PAINT); }
  S.box(0.92, 1.62, 0, 0.1, 1.2, 2.2, 0x33373a); S.cyl(0.55, 0, 1.05, 1.35, 0.16, 0.16, 8, 0x5e666b);
  S.box(x0 + 0.05, 0.62, 0, 0.5, 0.12, 0.9, 0x33373a);
  S.box(3.86, 0.66, 0, 0.16, 0.28, 2.1, CHROME); R.lamps(3.82, 1.0, 1.02, x0 - 0.02, 0.98, 1.0); R.wheels([-1.95], 2.95, 0.44, true, false); R.side(2.5, 3.4, 0.56, 0.62, 0x17191b, 0, w - 0.1);
  R.bar(1.5, 2.5, 0.62, AMBER_A, AMBER_B, 0xe08a12, 0xe08a12, 0.24);
  return R;
}

/** White, short and high, with brushes at its sides. */
function sweeper() {
  const R = new Rig(1.18), S = R.S, w = R.hw, x0 = -2.75, x1 = 2.75;
  R.frame(x0 + 0.2, x1 - 0.2, 0.8);
  R.hull([[1.1, 0.55], [x1, 0.55], [x1, 1.35], [x1 - 0.2, 2.6], [1.1, 2.6]], WHITE, w - 0.04, 0.06); R.glass(1.32, x1, x1 - 0.2, 1.2, 2.6, w - 0.04, 0.06, 0.55);
  R.hull([[x0, 0.95], [1.0, 0.72], [1.0, 2.5], [-0.6, 2.62], [x0, 2.2]], WHITE, w); R.side(-2.6, 0.95, 1.02, 1.3, CITY, PAINT, w + 0.008); R.word(3, -1.6, 0.2, 1.62, 2.0, 0x2f7db0);
  R.face(x0 - 0.01, -1, 1.15, 1.95, -0.8, 0.8, 0x9aa1a5); for (const s of [1, -1]) { S.cyl(0.95, s * 1.02, 0.03, 0.2, 0.42, 0.24, 10, 0xb58a2e); S.cyl(0.95, s * 1.02, 0.2, 0.42, 0.08, 0.08, 6, 0x33373a); }
  R.face(x1 + 0.012, 1, 0.98, 1.16, -0.6, 0.6, 0x202427); R.face(x1 + 0.012, 1, 0.78, 0.86, -1.1, 1.1, CITY);
  S.tube([[-0.3, 0.3, -0.85], [-0.3, 0.3, 0.85]], [0.26, 0.26], 8, 0x6b5a34); S.box(x1 + 0.05, 0.62, 0, 0.14, 0.26, 2.1, 0x2a2d30);
  R.lamps(x1 + 0.02, 0.92, 1.0, x0 - 0.02, 1.06, 1.12); R.wheels([-1.75], 1.95, 0.42, true); R.bar(1.9, 2.6, 0.5, AMBER_A, AMBER_B, 0xe08a12, 0xe08a12, 0.22);
  return R;
}

/** By number; 0 is nobody. */
export const JOBS: (Job | null)[] = [null,
  { size: [5, 0.97, 2.05], axles: [-1.45, 1.5], lamps: [0.95, 0.98], beacon: [-0.55, 2.02], cab: CABINS[9], make: police },
  { size: [9.95, 1.27, 3.05], axles: [-2.6, 3.0], lamps: [1.12, 1.3], beacon: [4.1, 3.1], cab: cab(1.5, 4.47, 4.65, 1.6, 2.86, 1.25), make: engine },
  { size: [7.45, 1.2, 3], axles: [-1.85, 2.5], lamps: [0.9, 0.92], beacon: [0.98, 2.98], cab: cab(0.95, 1.45, 2.05, 1.3, 2.18, 1.1), make: ambulance },
  { size: [8.7, 1.3, 2.9], axles: [-2.35, 2.2], lamps: [1.05, 1.12], beacon: [0.75, 2.88], cab: cab(0.35, 1.2, 1.55, 1.72, 2.72, 1.14), make: plow },
  { size: [9.3, 1.27, 3.4], axles: [-1.72, 3.1], lamps: [1.2, 0.74], beacon: [-3.56, 3.35], cab: cab(2.65, 4.16, 4.3, 1.62, 2.86, 1.22), make: garbage },
  { size: [10, 1.24, 2.95], axles: [-2.6, 3.9], lamps: [1.02, 1.22], beacon: [0, 3], cab: cab(-4.95, 3.35, 3.55, 1.5, 2.72, 1.15), make: school },
  { size: [4.6, 0.97, 2.16], axles: [-1.3, 1.4], lamps: [0.72, 0.94], beacon: [0, 2.2], cab: cab(0, 0.85, 1.25, 1.14, 2.12, 0.95), make: mail },
  { size: [8.25, 1.2, 2.65], axles: [-1.95, 2.95], lamps: [1, 0.98], beacon: [1.5, 2.65], cab: cab(1.1, 1.95, 2.3, 1.6, 2.5, 1.1), make: tow },
  { size: [5.65, 1.22, 2.75], axles: [-1.75, 1.95], lamps: [0.92, 1.06], beacon: [1.9, 2.75], cab: cab(1.1, 2.55, 2.75, 1.2, 2.6, 1.14), make: sweeper },
];
/** Their cabs, for the look through the glass. */
export const CABS: Cabin[] = JOBS.slice(1).map((j) => j!.cab);

const COUNT = JOBS.length - 1;
let made: { pos: Float32Array; nrm: Int8Array; col: Uint8Array; idx: Uint16Array | Uint32Array; rig: Rig }[] | null = null;
/** The meshes, made when the first one is wanted. */
export const rigs = () => (made ??= JOBS.slice(1).map((j) => { const rig = j!.make(); return { ...rig.S.done(), rig }; }));
export const longest = () => Math.max(...rigs().map((r) => r.idx.length));

let map: THREE.DataTexture | null = null;
/** Four rows for each: place and wheel, normal and hub, colour, place in the picture of the words. */
export const rigUniform = { get value() {
  if (map) return map;
  const wide = longest(), a = new Float32Array(wide * COUNT * 4 * 4);
  rigs().forEach((g, j) => { for (let i = 0; i < g.idx.length; i++) {
    const v = g.idx[i], o = (j * 4 * wide + i) * 4, p = o + wide * 4, q = p + wide * 4, w = q + wide * 4;
    for (let c = 0; c < 3; c++) { a[o + c] = g.pos[v * 3 + c]; a[p + c] = g.nrm[v * 4 + c] / 127; a[q + c] = g.col[v * 4 + c] / 255; }
    a[o + 3] = g.rig.wheel[v] ?? 0; a[p + 3] = g.rig.hub[v] ?? 0; a[q + 3] = g.col[v * 4 + 3]; a[w] = g.rig.uv[v * 2] ?? 0; a[w + 1] = g.rig.uv[v * 2 + 1] ?? 0;
  } });
  map = new THREE.DataTexture(a, wide, COUNT * 4, THREE.RGBAFormat, THREE.FloatType); map.needsUpdate = true;
  return map;
} };
/** The number of each vertex, instead of its place. */
export function rigGeometry<T extends THREE.BufferGeometry>(g: T) { const n = longest(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p[i * 3] = i; g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g; }
/** Fetches a vertex of job k (from 0): like `part` in render/bodies.ts. */
export const RIG = /* glsl */ `
uniform highp sampler2D uRigs; varying vec2 vS;
vec3 cp, cn; vec4 pcol; float wh, hub, hubY;
void part(int b) {
  int v = int(position.x + 0.5), r = b * 4;
  vec4 a = texelFetch(uRigs, ivec2(v, r), 0), n = texelFetch(uRigs, ivec2(v, r + 1), 0);
  pcol = texelFetch(uRigs, ivec2(v, r + 2), 0); vS = texelFetch(uRigs, ivec2(v, r + 3), 0).xy; cp = a.xyz; wh = a.w; cn = n.xyz; hubY = floor(n.w * 0.1 + 0.5) * 0.001; hub = n.w - hubY * 10000.0;
}
`;
/** White letters on black, a row for each word. */
export const words = () => paint(512, 96 * TEXTS.length, (c, w) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, 96 * TEXTS.length); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; TEXTS.forEach((t, i) => { let s = 100; do c.font = `700 ${(s -= 4)}px ${DISPLAY}`; while (c.measureText(t).width > w * 0.97 && s > 20); const k = (w * 0.97) / Math.max(1, c.measureText(t).width); c.save(); c.translate(w / 2, (i + 0.54) * 96); c.scale(Math.min(1.9, k), Math.min(1.5, 92 / s)); c.fillText(t, 0, 0); c.restore(); }); });
