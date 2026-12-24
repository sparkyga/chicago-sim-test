import { drawFlag, M } from '../../../game/art';
import type { Game } from '../../../game/game';
import { U } from '../../../render/materials';
import type { Room } from '../../../render/rooms';
import { turnedRing } from '../../shows/furniture';
import { Bunting, facing, tone } from '../../shows/kit';
import type { Court } from '../data';
import { at, bar, IRON, letters, PAPER, Plot, STEEL } from './kit';
import { BALLPARK, CLARK, IN, inset, RAIL, UP, type P2, type Run, type Yard } from './plan';

const { min, max, hypot, ceil, round, PI } = Math, HALF = PI / 2;
type P3 = [number, number, number];

/** Works along one side of a roof: d metres along its wall, o metres out from it, and the height over the roof. */
class Side {
  private du: number; private dv: number;
  constructor(readonly B: Plot, private r: Run) { const l = hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]); this.du = (r.b[0] - r.a[0]) / l; this.dv = (r.b[1] - r.a[1]) / l; }
  p(d: number, o: number): P2 { return [this.r.a[0] + this.du * d + this.dv * (o + IN), this.r.a[1] + this.dv * d - this.du * (o + IN)]; }
  q([d, o, y]: P3): P3 { const [u, v] = this.p(d, o); return [u, y, v]; }
  /** Direction along, out and up. */
  private way(d: number, o: number, y = 0) { return [this.du * d + this.dv * o, y, this.dv * d - this.du * o]; }
  face(a: P3, b: P3, c: P3, e: P3, d: number, o: number, y: number, color: number, code = 0) { facing(this.B.draw, this.q(a), this.q(b), this.q(c), this.q(e), this.way(d, o, y), color, code); }
  /** `skip` leaves faces out: t b top and bottom, l r toward the beginning and the end, i o toward the wall and away from it. */
  box(d0: number, d1: number, o0: number, o1: number, y0: number, y1: number, color: number, code = 0, skip = '') {
    const s = (k: string) => !skip.includes(k);
    if (s('t')) this.face([d0, o0, y1], [d1, o0, y1], [d1, o1, y1], [d0, o1, y1], 0, 0, 1, color, code);
    if (s('b')) this.face([d0, o0, y0], [d1, o0, y0], [d1, o1, y0], [d0, o1, y0], 0, 0, -1, color, code);
    if (s('l')) this.face([d0, o0, y0], [d0, o1, y0], [d0, o1, y1], [d0, o0, y1], -1, 0, 0, color, code);
    if (s('r')) this.face([d1, o0, y0], [d1, o1, y0], [d1, o1, y1], [d1, o0, y1], 1, 0, 0, color, code);
    if (s('i')) this.face([d0, o0, y0], [d1, o0, y0], [d1, o0, y1], [d0, o0, y1], 0, -1, 0, color, code);
    if (s('o')) this.face([d0, o1, y0], [d1, o1, y0], [d1, o1, y1], [d0, o1, y1], 0, 1, 0, color, code);
  }
  beam(a: P3, b: P3, w: number, color: number) { this.B.draw.beam(this.q(a), this.q(b), w, color); }
  bar(a: P3, b: P3, w: number, color: number) { bar(this.B.draw, this.q(a), this.q(b), w, color); }
  floor(d0: number, d1: number, o0: number, o1: number, y: number) { const c = (d: number, o: number) => { const [u, v] = this.p(d, o); return this.B.world(u, y, v); }; this.B.floors.quad(c(d0, o0), c(d1, o0), c(d1, o1), c(d0, o1), 0.2); }
  ramp(a: P3, b: P3, w: number) { const [x, y, z] = this.q(a), [X, Y, Z] = this.q(b); this.B.floors.ramp(...this.B.world(x, y, z), ...this.B.world(X, Y, Z), w, 0.2); }
  stop(d0: number, o0: number, d1: number, o1: number, y0: number, y1: number) { const [u, v] = this.p(d0, o0), [s, t] = this.p(d1, o1); this.B.fence(u, v, s, t, y0, y1); }
  /** Railing with posts and two rails. What stops people is higher, or a jump would do; on a slope it goes along in pieces, so that one can walk under it. */
  rail(a: P3, b: P3, color: number, every = 1.3, w = 0.05) {
    const l = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, ceil(l / every)), m = (k: number, up = 0): P3 => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, a[2] + ((b[2] - a[2]) * k) / n + up];
    for (let i = 0; i <= n; i++) this.beam(m(i), m(i, 1.05), w, color);
    for (const h of [1.05, 0.55]) this.beam(m(0, h), m(n, h), w, color);
    for (const k of [0, n]) { const [u, y, v] = this.q(m(k, 1.05)); this.B.draw.box(u, y, v, w * 1.25, w * 1.25, w * 1.25, color); }
    for (let i = 0; i < n; i++) { const p = m(i), q = m(i + 1); this.stop(p[0], p[1], q[0], q[1], min(p[2], q[2]) - 0.3, max(p[2], q[2]) + 1.6); }
  }
}

/** The wall around a roof gets a cap and a railing on it, and stops whoever walks or jumps against it. `wall` is its height. Where the railing leaves the wall it stands on the roof.
 *  Sides of it in `bare` have a neighbor's wall behind them. */
function brim(B: Plot, y: Yard, wall: number, cap: number, rail: number, bare: number[] = []) {
  const D = B.draw, E = y.roof!, out = inset(E, -0.03), inn = inset(E, 0.24), top = wall + 0.06, n = E.length, q = (r: P2[], k: number, h: number) => [r[k % n][0], h, r[k % n][1]];
  E.forEach((e, i) => {
    const f = E[(i + 1) % n], l = hypot(f[0] - e[0], f[1] - e[1]), nu = (f[1] - e[1]) / l, nv = -(f[0] - e[0]) / l; // outward
    facing(D, q(inn, i, top), q(inn, i + 1, top), q(out, i + 1, top), q(out, i, top), [0, 1, 0], cap, M.CONCRETE);
    facing(D, q(inn, i, top - 0.09), q(inn, i + 1, top - 0.09), q(inn, i + 1, top), q(inn, i, top), [-nu, 0, -nv], tone(cap, 0.9), M.CONCRETE);
    facing(D, q(out, i, top - 0.09), q(out, i + 1, top - 0.09), q(out, i + 1, top), q(out, i, top), [nu, 0, nv], tone(cap, 0.9), M.CONCRETE);
    facing(D, q(out, i, top - 0.09), q(out, i + 1, top - 0.09), q(E, i + 1, top - 0.09), q(E, i, top - 0.09), [0, -1, 0], tone(cap, 0.7), M.CONCRETE);
  });
  y.runs.forEach((r, i) => {
    const l = hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]), du = (r.b[0] - r.a[0]) / l, dv = (r.b[1] - r.a[1]) / l, way = r.gates?.[0], o = 0.1, p = (d: number, off = 0): P2 => [r.a[0] + du * d + dv * off, r.a[1] + dv * d - du * off], P = (d: number, h: number) => { const [u, v] = p(d, o); return [u, h, v]; };
    const m0 = p(l / 2, IN), on = E.some((e, k) => { const f = E[(k + 1) % n], w = hypot(f[0] - e[0], f[1] - e[1]); return Math.abs(((m0[0] - e[0]) * (f[1] - e[1]) - (m0[1] - e[1]) * (f[0] - e[0])) / w) < 0.05; }), low = on ? top : 0;
    for (const [s, t] of way ? [[0, way[0]], [way[1], l]] : [[0, l]]) {
      B.fence(...p(s), ...p(t), -0.5, 2.1);
      if (bare.includes(i)) continue;
      const a = s || -0.125, b = t === l ? l + 0.125 : t, m = max(1, ceil((b - a) / 2.5));
      for (let k = 0; k <= m; k++) if (k < m || way) { const d = a + ((b - a) * k) / m; D.beam(P(d, low), P(d, RAIL), 0.055, rail); }
      for (const h of on ? [RAIL - 0.025, (top + RAIL) / 2 - 0.02] : [RAIL - 0.025, 0.74, 0.36]) bar(D, P(a, h), P(b, h), 0.05, rail);
      B.mark(...p((a + b) / 2), (b - a) / 2 + 0.5, RAIL);
    }
  });
}

/** Light over a roof, there only in the dark: few boxes of light fit into the picture. */
function lit(g: Game, room: Room, level: number) {
  let on = false;
  return { update: () => { const n = U.uNight.value; if (n > 0.02 !== on) { on = !on; if (on) g.rooms.add(room); else g.rooms.remove(room); } room.level = level * n; }, dispose: () => { if (on) g.rooms.remove(room); } };
}
/** Pole with two floodlights that look the way (du, dv). */
function flood(B: Plot, u: number, v: number, dv: number, high = 6) {
  const D = B.draw, y = B.h(u, v), c = 0x4a5254;
  D.cyl(u, v, y - 0.05, y + high, 0.075, 0.05, 6, c, 0, false); D.cyl(u, v, y, y + 0.05, 0.17, 0.15, 6, c);
  D.box(u, y + high, v, 1.2, 0.07, 0.07, c);
  for (const s of [-0.42, 0.42]) { D.box(u + s, y + high - 0.04, v + dv * 0.2, 0.44, 0.1, 0.34, 0x3a4042, 0, 'b'); D.quad([u + s - 0.2, y + high - 0.095, v + dv * 0.2 - 0.15], [u + s + 0.2, y + high - 0.095, v + dv * 0.2 - 0.15], [u + s + 0.2, y + high - 0.095, v + dv * 0.2 + 0.15], [u + s - 0.2, y + high - 0.095, v + dv * 0.2 + 0.15], 0xfff2d8, M.LAMP); }
  B.post(u, v, 0.08, y - 0.3, y + high); B.mark(u, v, 1, high);
}

// ---------------------------------------------------------------- what stands on roofs --
function pipe(B: Plot, u: number, v: number, high = 0.75, r = 0.11) { const D = B.draw, y = B.h(u, v); D.cyl(u, v, y, y + 0.06, r * 2, r * 1.7, 8, 0x6f7274, 0); D.cyl(u, v, y, y + high, r, r, 8, STEEL, 0, false); D.cyl(u, v, y + high - 0.02, y + high + 0.14, r * 1.9, 0.03, 8, tone(STEEL, 0.9)); B.post(u, v, r * 1.6, y - 0.2, y + high); B.mark(u, v, 0.4, high + 0.2); }
function swan(B: Plot, u: number, v: number, a: number) { const y = B.h(u, v); at(B, u, v, a, (D) => { D.tube([[0, 0, 0], [0, 0.62, 0], [0.06, 0.82, 0], [0.2, 0.92, 0], [0.34, 0.84, 0], [0.38, 0.68, 0]], Array(6).fill(0.085), 7, 0x8d9294, 0, false); D.cyl(0, 0, 0, 0.05, 0.2, 0.18, 8, 0x6f7274); }); B.post(u, v, 0.12, y - 0.2, y + 0.9); B.mark(u, v, 0.5, 1); }
/** Something big that hums: a box on rails with slats and a fan on top. */
function cooler(B: Plot, u: number, v: number, a: number, l = 2.2, w = 1.5, high = 1.25, color = 0xb9b8b2) {
  const y = B.h(u, v);
  at(B, u, v, a, (D) => {
    for (const s of [-1, 1]) D.box(0, 0.07, s * w * 0.36, l * 1.1, 0.14, 0.1, 0x5c6063, 0, 'b');
    D.box(0, 0.14 + high / 2, 0, l, high, w, color, 0, 'b');
    for (const s of [-1, 1]) { const z = s * (w / 2 + 0.012), q = [[-l * 0.44, 0.3, z], [l * 0.44, 0.3, z], [l * 0.44, high, z], [-l * 0.44, high, z]]; if (s < 0) q.reverse(); D.quad(q[0], q[1], q[2], q[3], tone(color, 0.8), M.LOUVER); }
    D.cyl(-l * 0.18, 0, high + 0.14, high + 0.26, w * 0.34, w * 0.34, 12, tone(color, 0.85)); D.cyl(-l * 0.18, 0, high + 0.255, high + 0.265, w * 0.29, w * 0.29, 12, 0x33383b);
    for (const k of [0, HALF]) D.beam([-l * 0.18 - Math.cos(k) * w * 0.32, high + 0.275, -Math.sin(k) * w * 0.32], [-l * 0.18 + Math.cos(k) * w * 0.32, high + 0.275, Math.sin(k) * w * 0.32], 0.025, STEEL);
  });
  B.block(turnedRing(u, v, a, l / 2, w / 2), y - 0.2, y + high + 0.2); B.mark(u, v, l * 0.7, high + 0.3);
}
/** The little house at the top of the inner stairs. Its door is locked. */
function hut(B: Plot, u: number, v: number, a: number, wall: number) {
  const y = B.h(u, v);
  at(B, u, v, a, (D) => {
    D.box(0, 1.3, 0, 3.2, 2.6, 2.7, wall, M.CONCRETE, 'b'); D.box(0, 2.66, 0, 3.4, 0.12, 2.9, tone(wall, 0.85));
    D.box(1.605, 1.02, 0.3, 0.05, 2.04, 0.98, 0x4b5550, 0, 'kb'); D.box(1.63, 1.02, 0.3, 0.03, 1.94, 0.86, 0x3d6158, 0, 'kb'); D.beam([1.67, 1.0, 0.64], [1.67, 1.12, 0.64], 0.03, STEEL);
    D.box(1.67, 2.24, 0.3, 0.14, 0.12, 0.26, 0xfff2d8, M.LAMP, 'k');
  });
  B.block(turnedRing(u, v, a, 1.6, 1.35), y - 0.2, y + 2.7); B.mark(u, v, 2.3, 2.8);
}
/** Folding chair, looking along local +x. */
function folding(B: Plot, u: number, v: number, a: number, cloth: number) {
  const y = B.h(u, v);
  at(B, u, v, a, (D) => {
    for (const s of [0.24, -0.24]) { D.beam([-0.2, 0, s], [0.24, 0.62, s], 0.026, STEEL); D.beam([0.24, 0, s], [-0.29, 0.86, s], 0.026, STEEL); bar(D, [-0.16, 0.6, s * 1.08], [0.28, 0.63, s * 1.08], 0.036, IRON); }
    D.quad([-0.19, 0.38, 0.23], [0.22, 0.42, 0.23], [0.22, 0.42, -0.23], [-0.19, 0.38, -0.23], cloth, M.FABRIC, true); D.quad([-0.19, 0.42, -0.23], [-0.19, 0.42, 0.23], [-0.29, 0.86, 0.23], [-0.29, 0.86, -0.23], cloth, M.FABRIC, true);
  });
  B.block(turnedRing(u, v, a, 0.26, 0.26), y - 0.2, y + 0.5); B.mark(u, v, 0.6, 0.9);
  B.seat(u, v, y, Math.cos(a), -Math.sin(a), 0.42);
}

// ------------------------------------------------------------------ Clark and Germania --
/** Two courts on a flat roof between towers. One comes up a stair in the service lane, over the wall and down three steps. */
export function clark(g: Game, c: Court) {
  const top = c.y(0, 0) - 0.04, B = new Plot(g, 'On the roof', CLARK, top, () => 0, [1024, 256]), D = B.draw, WALL = 0xb4b1a8, RAILS = 0x3d5a50;
  brim(B, CLARK, 0.6, 0xc9c5ba, RAILS, [2]);

  // The stair, two metres wide, with a closed side: under it there is nothing to look for.
  const S = new Side(B, UP.clark), [f, t] = UP.clark.gates![0], w = 2, in_ = 0.05, o1 = in_ + w, high = 0.72, far = t + 6.5, [fx, , fz] = B.world(...S.q([far, 1, 0])), low = g.world.surface(fx, fz).y - top, mid = in_ + w / 2, foot = t + round((high - low) / 0.17) * 0.285;
  { const [u, v] = S.p(foot, mid), [s, r] = S.p(t, mid); B.stairs(u, low, v, s, high, r, w, 0xbdb9ae, M.CONCRETE); }
  S.face([foot, o1 - 0.03, low - 0.3], [t, o1 - 0.03, low - 0.3], [t, o1 - 0.03, high - 0.26], [foot, o1 - 0.03, low - 0.02], 0, 1, 0, WALL, M.CONCRETE);
  S.box(f, t, in_, o1 - 0.03, low - 0.3, high - 0.16, WALL, M.CONCRETE, 'tbi');
  S.box(f - 0.05, t, -0.5, o1, high - 0.16, high, 0xbdb9ae, M.CONCRETE);
  S.floor(f - 0.05, t, -0.5, o1, high);
  { const [u, v] = S.p((f + t) / 2, -1.64), [s, r] = S.p((f + t) / 2, -0.5); B.stairs(u, 0, v, s, high, r, t - f, 0xbdb9ae, M.CONCRETE); for (const d of [f, t]) S.face([d, -0.5, 0], [d, -1.6, 0], [d, -1.6, 0.05], [d, -0.5, high - 0.12], d === f ? -1 : 1, 0, 0, WALL, M.CONCRETE); }
  S.rail([foot - 0.05, o1 - 0.07, low], [t, o1 - 0.07, high], RAILS); S.rail([t, o1 - 0.07, high], [f, o1 - 0.07, high], RAILS); S.rail([f, o1 - 0.07, high], [f, -0.1, high], RAILS);
  S.stop(f, o1 - 0.03, foot, o1 - 0.03, low - 0.3, high - 0.3); S.stop(f, o1, f, 0, low - 0.3, high);
  for (const d of [f + 0.04, t - 0.04]) { S.beam([d, -0.5, high], [d, -0.5, high + 0.95], 0.05, RAILS); S.beam([d, -1.55, 0], [d, -1.55, 0.95], 0.05, RAILS); S.bar([d, -0.46, high + 0.975], [d, -1.59, 0.925], 0.05, RAILS); }
  // A word where it can be read from the lane, and a lamp by the first step.
  { const s = B.art.paint(500, 150, (k, W, H) => { k.fillStyle = '#35564b'; k.fillRect(-4, -4, W + 8, H + 8); k.fillStyle = PAPER; letters(k, 'ROOF COURTS', W * 0.58, H * 0.5, W * 0.72, H * 0.74, PAPER); k.beginPath(); k.moveTo(W * 0.05, H / 2); k.lineTo(W * 0.13, H * 0.22); k.lineTo(W * 0.13, H * 0.4); k.lineTo(W * 0.19, H * 0.4); k.lineTo(W * 0.19, H * 0.6); k.lineTo(W * 0.13, H * 0.6); k.lineTo(W * 0.13, H * 0.78); k.fill(); });
    const p = (d: number, y: number) => S.q([d, o1 + 0.005, y]); B.art.quad(s, p(t - 0.1, -1.72), p(f + 0.15, -1.72), p(f + 0.15, -1.07), p(t - 0.1, -1.07)); }
  { const s = B.text(256, 150, 'ROOF COURTS', ['up the stair'], '#35564b', PAPER), d = 43.1, q = [low + 2.35, low + 2.95], p = (o: number, y: number) => S.q([d + 0.03, o, y]); S.box(d - 0.02, d + 0.02, 0.12, 1.16, q[0], q[1], 0x35564b); S.box(d - 0.025, d + 0.025, 0, 1.16, q[1], q[1] + 0.05, IRON); B.art.quad(s, p(0.12, q[0]), p(1.16, q[0]), p(1.16, q[1]), p(0.12, q[1])); B.mark(...S.p(d, 0.6), 1, 3); }
  S.box(foot + 0.35, foot + 0.6, 0.03, 0.17, low + 2.55, low + 2.7, 0xfff2d8, M.LAMP, 'i'); S.box(foot + 0.32, foot + 0.63, 0.02, 0.2, low + 2.7, low + 2.75, IRON);

  B.mark(...S.p((f + foot) / 2, 0), 7, 2);

  // Lights at both courts.
  for (const v of [-9.75, 9.75, 33.35, 52.75]) for (const u of [-9.4, 9.4]) flood(B, u, v, v === -9.75 || v === 33.35 ? 1 : -1);

  // Where Etta has put things down between two towers and the first set.
  const y = B.bench(4.7, -9.85, 0, 1.8);
  B.basket(6.3, -9.8, 0.2); B.bottle(5.35, y, -9.85, 0xd8a13a); B.towel(4.95, y, -9.85, 0.15, 0x5f7f92);
  at(B, 2.75, -10.35, 0.5, () => { D.cyl(0, 0, 0, 0.29, 0.125, 0.155, 11, 0x2f6fa8, 0, false); D.cyl(0, 0, 0.27, 0.284, 0.15, 0.153, 11, 0x9fc4d4, M.GLOSS); D.tube([[-0.15, 0.28, 0], [-0.17, 0.12, 0.09], [0, 0.03, 0.17], [0.17, 0.12, 0.09], [0.15, 0.28, 0]], Array(5).fill(0.008), 4, STEEL, 0, false); D.box(0.1, 0.27, -0.05, 0.13, 0.06, 0.09, 0xe6c84a, M.FABRIC); D.beam([-0.05, 0.12, 0], [-0.13, 0.52, -0.04], 0.026, 0xb08d3c); D.beam([-0.13, 0.52, -0.21], [-0.13, 0.52, 0.13], 0.03, IRON); });
  jacket(B, UP.clark, 28.4, 0xb5652f);
  coil(B, 3.5, -10.55);
  // The wind: the city's flag behind one baseline, and behind the other a rag tied to the pole for high windows. Low enough to be in the picture of a game, and left of it from both ends.
  const F = new Bunting(), city = B.art.paint(180, 120, drawFlag), rag = B.art.paint(120, 80, (k, W, H) => { k.fillStyle = '#e2742c'; k.fillRect(-4, -4, W + 8, H + 8); k.fillStyle = '#f3c9a0'; k.fillRect(-4, H * 0.42, W + 8, H * 0.12); });
  for (const [u, v, i] of [[18.95, -6.3, 0.2], [18.95, 36.7, 0.5]]) { D.cyl(u, v, 0, 3.75, 0.045, 0.032, 7, 0xe9e6dc, 0, false); D.ball(u, 3.78, v, 0.06, 0.06, 0.06, 7, 0xd8b04a, M.GLOSS); D.cyl(u, v, 0, 0.12, 0.2, 0.16, 8, 0x8d9294); B.post(u, v, 0.08, -0.3, 3.8); B.mark(u, v, 1, 3.8); F.flag(city, u, 3.66, v, 1.5, 1, i); }
  for (const [u, v, i] of [[-22.31, 6.3, 0.7], [-19.02, 49.2, 0.9]]) { D.beam([u + 0.04, 0.2, v - 0.1], [u - 0.02, 3.35, v + 0.05], 0.05, 0xc9a24a); D.beam([u - 0.02, 3.35, v - 0.18], [u - 0.02, 3.35, v + 0.28], 0.045, IRON); D.beam([u - 0.09, 1.0, v - 0.2], [u + 0.13, 1.0, v + 0.1], 0.07, 0x4aa5d8); B.mark(u, v, 0.6, 3.4); F.flag(rag, u - 0.01, 3.2, v + 0.04, 1.15, 0.7, i); }

  // The far side: pavers to the other court, and what every flat roof has.
  for (let k = 0; k < 14; k++) D.box(-1.4 + (k % 2) * 0.12, 0.012, 10.4 + k * 1.72, 0.95, 0.024, 0.95, k % 3 ? 0xb1aea5 : 0xa6a39a, M.CONCRETE, 'b');
  hut(B, -14.6, 24.5, HALF, 0xbfbbb0); cooler(B, 9.6, 21.6, 0, 3.4, 2, 1.5); cooler(B, 14.4, 21.9, 0, 2.2, 1.6, 1.2, 0xa9a7a0); cooler(B, -5.6, 27.2, HALF, 2, 1.4, 1.1, 0xc3beb2);
  for (const [u, v] of [[3.6, 16.4], [5.2, 27.6], [-6.4, 17.2], [16.8, 15.2], [-18.6, 18.4], [18.2, 27.9]]) pipe(B, u, v, 0.55 + ((u * 7 + v * 3) % 5) * 0.09);
  for (const [u, v, a] of [[7, 26.4, 0.6], [-9.8, 19.6, 2.2], [12.6, 28.4, 4]]) swan(B, u, v, a);

  const [x, , z] = B.world(0, 0, 25), l = lit(g, { x, z, a: CLARK.a, hx: 22.3, hz: 37.2, y0: top - 0.05, y1: top + 7.5, color: 0xfff0d6, level: 0, keep: 1, soft: 4 }, 0.62);
  return B.finish({ extra: [F.mesh(B.art.map, CLARK.a)], ...l });
}

/** A jacket that hangs over a railing by its collar, `d` metres along it: body and sleeves inside, a bit of the hood outside. */
function jacket(B: Plot, r: Run, d: number, color: number) {
  const S = new Side(B, r), T = B.draw, dark = tone(color, 0.78), h = RAIL + 0.02, p = (x: number, up: number, o: number): P3 => S.q([d + x, -0.1 - o, h - up]);
  const cloth = (pts: P3[], c: number) => { for (let k = 0; k + 3 < pts.length; k += 2) T.quad(p(...pts[k]), p(...pts[k + 1]), p(...pts[k + 3]), p(...pts[k + 2]), c, M.FABRIC, true); };
  // Two halves with the zip open between them, wider toward the hem, a fold in each.
  for (const s of [-1, 1]) {
    cloth([[s * 0.02, 0.01, 0.03], [s * 0.15, 0, 0.035], [s * 0.035, 0.3, 0.075], [s * 0.21, 0.27, 0.05], [s * 0.05, 0.66, 0.1], [s * 0.235, 0.64, 0.06]], color);
    cloth([[s * 0.15, 0, 0.035], [s * 0.2, 0.05, 0.02], [s * 0.21, 0.27, 0.05], [s * 0.3, 0.3, 0.035], [s * 0.2, 0.5, 0.085], [s * 0.3, 0.52, 0.06], [s * 0.215, 0.62, 0.09], [s * 0.285, 0.63, 0.07]], dark);
    cloth([[s * 0.0, 0.02, 0.028], [s * 0.022, 0.01, 0.03], [s * 0.0, 0.62, 0.07], [s * 0.05, 0.66, 0.098]], 0x3a3f41);
  }
  cloth([[-0.15, 0, 0.035], [0.15, 0, 0.035], [-0.14, -0.015, -0.03], [0.14, -0.015, -0.03], [-0.11, 0.22, -0.06], [0.11, 0.22, -0.06]], dark);
}
/** A coil of rope with a hook in it. */
function coil(B: Plot, u: number, v: number) { at(B, u, v, 0, (D) => { for (let k = 0; k < 3; k++) D.tube(Array.from({ length: 13 }, (_, i) => [Math.cos(i * 0.5236) * (0.19 - k * 0.022), 0.028 + k * 0.042, Math.sin(i * 0.5236) * (0.19 - k * 0.022)]), Array(13).fill(0.021), 4, k % 2 ? 0xc7683a : 0xd8d2c0, 0, false); D.beam([0.12, 0.15, 0.06], [0.24, 0.15, 0.1], 0.024, STEEL); }); }

// -------------------------------------------------------------------- by the ballpark --
/** One court on a roof next to the ballpark, up an iron stair on Patterson Avenue. */
export function ballpark(g: Game, c: Court) {
  const top = c.y(0, 0) - 0.04, B = new Plot(g, 'By the ballpark', BALLPARK, top, () => 0, [512, 256]), D = B.draw;
  brim(B, BALLPARK, 0.45, 0xb9a694, IRON);
  const S = new Side(B, UP.ballpark), [f, t] = UP.ballpark.gates![0], o0 = 0.18, o1 = 1.7, w = o1 - o0, mid = (o0 + o1) / 2, high = 0.52, run = 5.1, rest = 1.35, a1 = f - run, a0 = a1 - rest, foot = a0 - run, [fx, , fz] = B.world(...S.q([foot, mid, 0])), low = g.world.surface(fx, fz).y - top, half = (low + high) / 2;
  const flight = (d0: number, y0: number, d1: number, y1: number) => {
    const n = round((y1 - y0) / 0.178), s = (d1 - d0) / n, r = (y1 - y0) / n;
    for (let i = 1; i <= n; i++) S.box(d0 + s * (i - 1) - 0.02, d0 + s * i + 0.02, o0 + 0.03, o1 - 0.03, y0 + r * i - 0.035, y0 + r * i, 0x3a3f41);
    // The two plates that carry the steps.
    for (const o of [o0, o1]) for (const k of [-1, 1]) S.face([d0, o + k * 0.02, y0 - 0.12], [d1, o + k * 0.02, y1 - 0.24], [d1, o + k * 0.02, y1 + 0.03], [d0, o + k * 0.02, y0 + 0.15], 0, k, 0, IRON);
    for (const o of [o0, o1]) { S.face([d0, o - 0.02, y0 + 0.15], [d1, o - 0.02, y1 + 0.03], [d1, o + 0.02, y1 + 0.03], [d0, o + 0.02, y0 + 0.15], 0, 0, 1, IRON); S.face([d0, o - 0.02, y0 - 0.12], [d1, o - 0.02, y1 - 0.24], [d1, o + 0.02, y1 - 0.24], [d0, o + 0.02, y0 - 0.12], 0, 0, -1, IRON); S.face([d0, o - 0.02, y0 - 0.12], [d0, o + 0.02, y0 - 0.12], [d0, o + 0.02, y0 + 0.15], [d0, o - 0.02, y0 + 0.15], -1, 0, 0, IRON); S.face([d1, o - 0.02, y1 - 0.24], [d1, o + 0.02, y1 - 0.24], [d1, o + 0.02, y1 + 0.03], [d1, o - 0.02, y1 + 0.03], 1, 0, 0, IRON); }
    S.ramp([d0, mid, y0], [d1, mid, y1], w);
    S.rail([d0, o1, y0], [d1, o1, y1], IRON, 1.3, 0.042);
  };
  flight(foot, low, a0, half); flight(a1, half, f, high);
  // The landing halfway up, and the platform over the wall.
  for (const [d0, d1, i, y] of [[a0, a1, o0, half], [f, t, -0.5, high]]) {
    S.box(d0, d1, i, o1, y - 0.05, y, 0x3a3f41); S.box(d0, d1, o1 - 0.02, o1 + 0.02, y - 0.22, y + 0.03, IRON); S.floor(d0, d1, i, o1, y);
    for (const d of [d0 + 0.06, d1 - 0.06]) { S.box(d - 0.03, d + 0.03, 0.02, o1, y - 0.15, y - 0.05, IRON, 0, 't'); S.beam([d, o1 - 0.12, y - 0.12], [d, 0.03, y - 1.35], 0.06, IRON); }
  }
  S.rail([a0, o1, half], [a1, o1, half], IRON, 1.3, 0.042); S.rail([f, o1, high], [t, o1, high], IRON, 1.3, 0.042); S.rail([t, o1, high], [t, -0.1, high], IRON, 1.3, 0.042);
  { const [u, v] = S.p((f + t) / 2, -1.34), [s, r] = S.p((f + t) / 2, -0.5); B.stairs(u, 0, v, s, high, r, t - f, 0x3a3f41); }
  for (const d of [f + 0.03, t - 0.03]) { S.beam([d, -0.5, high], [d, -0.5, high + 0.9], 0.042, IRON); S.beam([d, -1.25, 0], [d, -1.25, 0.9], 0.042, IRON); S.bar([d, -0.47, high + 0.92], [d, -1.28, 0.88], 0.042, IRON); }
  // A plate on the railing of the landing, where one sees it from the sidewalk, and a lamp under each platform.
  { const s = B.text(400, 150, 'ONE COURT', ['on the roof, bring a paddle'], '#2f4a5e', PAPER), p = (d: number, y: number, o = o1 + 0.045) => S.q([d, o, y]), m = (a0 + a1) / 2, q = [half + 0.36, half + 0.98]; S.box(m - 0.83, m + 0.83, o1 + 0.02, o1 + 0.04, q[0], q[1], 0x2f4a5e); B.art.quad(s, p(m + 0.83, q[0]), p(m - 0.83, q[0]), p(m - 0.83, q[1]), p(m + 0.83, q[1])); }
  for (const [d, y] of [[(a0 + a1) / 2, half], [(f + t) / 2, high]]) { S.box(d - 0.13, d + 0.13, 0.75, 1.0, y - 0.2, y - 0.13, 0xfff2d8, M.LAMP, 't'); S.box(d - 0.16, d + 0.16, 0.72, 1.03, y - 0.13, y - 0.05, IRON, 0, 't'); }

  B.mark(...S.p((t + foot) / 2, 0), 9, 2);

  // A bench, two folding chairs that never match, and bulbs on a wire along both sides.
  const y = B.bench(-3.9, 5.55, PI, 1.7, 0x8d6f4a);
  B.bottle(-3.4, y, 5.55, 0x4aa5d8); B.towel(-4.35, y, 5.55, 0.3, 0xd9d6cc);
  folding(B, 3.5, 5.5, HALF - 0.25, 0x2f6f9c); folding(B, 4.6, 5.45, HALF + 0.3, 0xb5652f); B.bottle(4.05, 0, 5.75, 0x7aa86a);
  for (const s of [-1, 1]) {
    const v = s * 4.95, U = [-7.35, 2.5, 7.9], n = 18, p = (k: number): P3 => { const u = U[0] + ((U[2] - U[0]) * k) / n, e = u < U[1] ? 0 : 1, q = (u - U[e]) / (U[e + 1] - U[e]); return [u, 3.15 - Math.sin(q * PI) * (e ? 0.2 : 0.38), v]; };
    for (const [u, z] of U.map((u): P2 => [u, v])) { D.cyl(u, z, 0, 3.2, 0.04, 0.035, 6, IRON); D.cyl(u, z, 0, 0.16, 0.2, 0.17, 8, 0x8d9294); B.post(u, z, 0.1, -0.2, 3.2); }
    for (let k = 0; k < n; k++) D.beam(p(k), p(k + 1), 0.014, IRON);
    for (let k = 0; k <= n; k++) if (U.every((u) => Math.abs(u - p(k)[0]) > 0.2)) { const [x, h, z] = p(k); D.box(x, h - 0.05, z, 0.024, 0.06, 0.024, IRON, 0, 'tb'); D.ball(x, h - 0.12, z, 0.045, 0.055, 0.045, 5, 0xffe6b8, M.LAMP); }
  }
  cooler(B, 16.4, -5.6, 0.52, 2.4, 1.7, 1.3); cooler(B, 4.2, -12.4, 0, 3, 1.9, 1.5, 0xa9a7a0); hut(B, -5.2, -20.6, -HALF, 0x9a7b69);
  for (const [u, v] of [[-4.6, -10.6], [0.2, -11.4], [18.9, 0.8], [10.2, -11.2]]) pipe(B, u, v, 0.6);
  swan(B, -2.2, -14.6, 1); swan(B, 16.8, 3.9, 3.4);

  const [x, , z] = B.world(2.9, 0, -1.05), l = lit(g, { x, z, a: BALLPARK.a, hx: 11.6, hz: 8.45, y0: top - 0.05, y1: top + 5.2, color: 0xffe2b4, level: 0, keep: 1, soft: 2.3 }, 0.6);
  return B.finish(l);
}
