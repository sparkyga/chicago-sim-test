import { M } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import type { Room } from '../../render/rooms';
import type { Shape } from '../../world/build/shape';
import { ART_LIT, OPEN, shapeOf } from './art';
import { Kit } from './kit';
import type { P2 } from './life';
import { alongX, alongZ, Masonry, outward, type Hole, type Plane } from './walls';

const RED = 0xa03c2e, DARK = 0x86301f, WHITE = 0xefe9dc, ROOF = 0x5d5a58, WOODS = 0xb8966c, POST = 0x8a6845, STRAW = 0xd0b45c, SLAB = 0xb3aa9a, FOOT = 0xa39a8b;
const N = alongX(true), S_ = alongX(), W = alongZ(), E = alongZ(true);
const door = (c: number, w: number, y: number, h: number): Hole => ({ c, r: w / 2, sill: y, spring: y + h, flat: true });

/** From a to b in strips up to 1.2 m wide where the top slopes, each as high as its lower side: solids have flat tops. */
const strips = (a: number, b: number, top: number | ((u: number) => number)): [number, number, number][] => { if (typeof top === 'number') return [[a, b, top]]; const n = Math.max(1, Math.ceil((b - a) / 1.2)), at = (i: number) => a + ((b - a) * i) / n; return Array.from({ length: n }, (_, i) => [at(i), at(i + 1), Math.min(top(at(i)), top(at(i + 1)))]); };

/** One barn in its own frame, with the ridge along local z. Heights are metres above the lake. */
class Barn {
  readonly S: Shape; readonly m: Masonry; readonly B: Builder;
  constructor(private k: Kit, x: number, z: number, a: number) { this.S = k.S; this.m = new Masonry(k.S); this.B = new Builder(x, 0, z, a); k.S.at(x - k.x0, 0, z - k.z0, a); }

  /** Hand over what people bump into and stand on. */
  done() { const { solids: s, floors: f } = this.B, t = this.k.B; t.solids.prisms.push(...s.prisms); t.solids.segs.push(...s.segs); t.solids.posts.push(...s.posts); t.floors.tri.push(...f.tri); t.floors.flights.push(...f.flights); this.S.at(0, 0, 0, 0); }

  /** Height of a roof line at a distance across. */
  static at(p: P2[]) { return (u: number) => { for (let i = 1; i < p.length; i++) if (u <= p[i][0] || i === p.length - 1) { const [a, b] = [p[i - 1], p[i]]; return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]); } return p[0][1]; }; }

  /** Roof over a cross-section, from z0 to z1, with an overhang on its low sides. */
  roof(prof: P2[], z0: number, z1: number, color = ROOF, o: { ends?: [number, number]; over?: number } = {}) {
    const { S, B } = this, th = 0.16, [e0, e1] = o.ends ?? [0.4, 0.4], q = o.over ?? 0.45, n = prof.length, P = prof.map(([u, y]): P2 => [u, y + 0.05]), out = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] - ((b[0] - a[0]) / l) * q, a[1] - ((b[1] - a[1]) / l) * q]; };
    if (prof[0][1] < prof[1][1]) P[0] = out(P[0], P[1]);
    if (prof[n - 1][1] < prof[n - 2][1]) P[n - 1] = out(P[n - 1], P[n - 2]);
    const a = z0 - e0, b = z1 + e1;
    for (let i = 1; i < n; i++) {
      const [u0, y0] = P[i - 1], [u1, y1] = P[i];
      S.quad([u0, y0 + th, b], [u1, y1 + th, b], [u1, y1 + th, a], [u0, y0 + th, a], color, M.SHINGLE + OPEN); S.quad([u0, y0, a], [u1, y1, a], [u1, y1, b], [u0, y0, b], WOODS, M.BOARDS);
      S.quad([u0, y0 - 0.1, b], [u1, y1 - 0.1, b], [u1, y1 + th, b], [u0, y0 + th, b], WHITE, OPEN); S.quad([u1, y1 - 0.1, a], [u0, y0 - 0.1, a], [u0, y0 + th, a], [u1, y1 + th, a], WHITE, OPEN);
      B.floors.quad(B.world(u0, y0 + th, b), B.world(u1, y1 + th, b), B.world(u1, y1 + th, a), B.world(u0, y0 + th, a), 0.3);
    }
    if (prof[0][1] < prof[1][1]) S.quad([P[0][0], P[0][1], a], [P[0][0], P[0][1], b], [P[0][0], P[0][1] + th, b], [P[0][0], P[0][1] + th, a], WHITE, OPEN);
    if (prof[n - 1][1] < prof[n - 2][1]) S.quad([P[n - 1][0], P[n - 1][1], b], [P[n - 1][0], P[n - 1][1], a], [P[n - 1][0], P[n - 1][1] + th, a], [P[n - 1][0], P[n - 1][1] + th, b], WHITE, OPEN);
  }

  /** Boarded wall with a stone foot. Solid between its openings, up to its top, unless it is `free`. */
  wall(P: Plane, d: number, u0: number, u1: number, y0: number, top: number | ((u: number) => number), holes: Hole[] = [], o: { cuts?: number[]; foot?: number; color?: number; free?: boolean } = {}) {
    const { m, B } = this, out = outward(P), c = o.color ?? RED;
    m.face(P, d, u0, u1, y0, top, holes, c, M.BOARDS + (o.color === undefined ? OPEN : 0), o.cuts);
    if (o.foot) m.face(P, d + out * 0.05, u0, u1, y0, o.foot, holes, FOOT, M.STONE + OPEN);
    if (o.free) return;
    const q = (u: number, v: number): P2 => { const p = P.at(u, 0, v); return [p[0], p[2]]; }, piece = (a: number, b: number, lo: number, hi?: number) => { if (b - a < 0.02) return; for (const [u, v, h] of hi === undefined ? strips(a, b, top) : [[a, b, hi]]) if (h - lo > 0.02) B.block([q(u, d), q(v, d), q(v, d - out * 0.16), q(u, d - out * 0.16)], lo, h); };
    let at = u0;
    for (const h of [...holes].sort((p, r) => p.c - r.c)) { piece(at, h.c - h.r, y0); piece(h.c - h.r, h.c + h.r, y0, h.sill); piece(h.c - h.r, h.c + h.r, h.spring); at = h.c + h.r; }
    piece(at, u1, y0);
  }

  /** The inside of a part nobody can enter: solid from wall to wall and up to its roof, so that no push can ever put someone in there. */
  fill(x0: number, z0: number, x1: number, z1: number, y0: number, top: number | ((u: number) => number)) { for (const [a, b, h] of strips(x0, x1, top)) this.B.block([[a, z0], [b, z0], [b, z1], [a, z1]], y0, h); }

  /** White board along a wall, standing or lying. */
  trim(P: Plane, d: number, u0: number, y0: number, u1: number, y1: number, w = 0.17, color = WHITE) { const o = outward(P) * 0.035; this.S.beam(P.at(u0, y0, d + o), P.at(u1, y1, d + o), w, color, OPEN); }

  /** Frame around an opening. */
  frame(P: Plane, d: number, h: Hole, w = 0.2) { const e = w / 2 + 0.012; this.trim(P, d, h.c - h.r - e, h.sill, h.c - h.r - e, h.spring + w, w); this.trim(P, d, h.c + h.r + e, h.sill, h.c + h.r + e, h.spring + w, w); this.trim(P, d, h.c - h.r - w, h.spring + e, h.c + h.r + w, h.spring + e, w + 0.006); }

  /** Boarded door with a white cross. */
  leaf(P: Plane, d: number, c: number, w: number, y: number, h: number, both = false) {
    const { m } = this, o = outward(P), a = c - w / 2, b = c + w / 2;
    m.quad(P, d + o * 0.09, a, b, y, y, y + h, y + h, DARK, M.BOARDS + OPEN);
    if (both) m.quad({ ...P, flip: !P.flip }, d + o * 0.03, a, b, y, y, y + h, y + h, DARK, M.BOARDS + OPEN);
    const f = d + o * 0.075, t = 0.13, z = (u0: number, y0: number, u1: number, y1: number, k = t) => this.trim(P, f, u0, y0, u1, y1, k);
    z(a + t / 2, y, a + t / 2, y + h); z(b - t / 2, y, b - t / 2, y + h); z(a, y + t / 2, b, y + t / 2); z(a, y + h - t / 2, b, y + h - t / 2); z(a, y + h * 0.5, b, y + h * 0.5); z(a + t, y + t, b - t, y + h * 0.5, 0.1); z(a + t, y + h * 0.5, b - t, y + t, 0.1);
  }

  /** Window with a white frame and four panes. */
  pane(P: Plane, d: number, c: number, y: number, w: number, h: number) {
    const o = outward(P), a = c - w / 2, b = c + w / 2;
    this.m.quad(P, d + o * 0.03, a, b, y, y, y + h, y + h, 0x2a343a, M.GLASS + OPEN);
    const z = (u0: number, y0: number, u1: number, y1: number, k = 0.11) => this.trim(P, d, u0, y0, u1, y1, k);
    z(a, y, a, y + h); z(b, y, b, y + h); z(a - 0.05, y, b + 0.05, y); z(a - 0.05, y + h, b + 0.05, y + h); z(c, y, c, y + h, 0.06); z(a, y + h / 2, b, y + h / 2, 0.06);
  }

  /** Lettering on a wall, in a white frame. */
  sign(P: Plane, d: number, c: number, y: number, w: number, name: string) {
    const s = P.flip ? -1 : 1, h = w / shapeOf(name) / 0.34, e = Math.min(0.1, h * 0.2), f = d + outward(P) * 0.06, q = (u: number, v: number) => P.at(c + u * s, y + v, f);
    for (const v of [-h / 2, h / 2]) this.trim(P, d, c - (w + e) / 2, y + v, c + (w + e) / 2, y + v, e);
    for (const u of [-w / 2, w / 2]) this.trim(P, d, c + u, y - h / 2, c + u, y + h / 2, e);
    this.k.prints.add(this.S.v, name, 0.33, 0.67); // the lettering goes to the very next face
    this.S.quad(q(-w / 2, -h / 2), q(w / 2, -h / 2), q(w / 2, h / 2), q(-w / 2, h / 2), 0xffffff, ART_LIT + OPEN);
  }

  /** Floor of the inside, a little over the ground. */
  floor(x0: number, z0: number, x1: number, z1: number, y: number, color = SLAB, code: number = M.CONCRETE) { this.S.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color, code); const { B } = this; B.floors.quad(B.world(x0, y, z0), B.world(x1, y, z0), B.world(x1, y, z1), B.world(x0, y, z1), 0.3); }

  /** Slope from a doorway down to the ground outside. */
  sill(P: Plane, d: number, c: number, w: number, y: number, long = 1.5) {
    const o = outward(P), g = (u: number) => { const p = P.at(u, 0, d + o * long), q = this.B.world(p[0], 0, p[2]); return this.k.y(q[0], q[2]) - 0.03; }, a = c - w / 2, b = c + w / 2, q = [P.at(a, y, d), P.at(b, y, d), P.at(b, g(b), d + o * long), P.at(a, g(a), d + o * long)], up = (v: number[][]) => ((v[1][2] - v[0][2]) * (v[2][0] - v[0][0]) - (v[1][0] - v[0][0]) * (v[2][2] - v[0][2]) > 0 ? v : [v[1], v[0], v[3], v[2]]), t = up(q);
    this.S.quad(t[0], t[1], t[2], t[3], SLAB, M.CONCRETE);
    for (const [e, f] of [[q[0], q[3]], [q[1], q[2]]]) this.S.quad(e, f, [f[0], f[1] - 0.4, f[2]], [e[0], e[1] - 0.7, e[2]], SLAB, M.CONCRETE, true);
    this.B.floors.quad(this.B.world(q[0][0], q[0][1], q[0][2]), this.B.world(q[1][0], q[1][1], q[1][2]), this.B.world(q[2][0], q[2][1], q[2][2]), this.B.world(q[3][0], q[3][1], q[3][2]), 0.3);
  }

  /** Block of straw with two bands of twine. */
  bale(x: number, y: number, z: number, along = false) { const l = 1.05, w = 0.52, h = 0.44, [sx, sz] = along ? [w, l] : [l, w]; this.B.block([[x - sx / 2, z - sz / 2], [x + sx / 2, z - sz / 2], [x + sx / 2, z + sz / 2], [x - sx / 2, z + sz / 2]], y, y + h); this.S.box(x, y + h / 2, z, sx, h, sz, STRAW, M.FABRIC, 'b'); for (const t of [-0.25, 0.25]) this.S.box(x + (along ? 0 : t), y + h / 2, z + (along ? t : 0), along ? sx + 0.02 : 0.025, h + 0.02, along ? 0.025 : sz + 0.02, 0x8c6b3a, 0, 'b'); }

  /** Louvred box astride the ridge. Its walls end just inside the roof, which slopes below them. `top` is the roof line it stands on. */
  cupola(z: number, w: number, y1: number, top: (u: number) => number) {
    const { S } = this, C = WHITE, L = M.LOUVER + OPEN, lo = (u: number) => top(u) + 0.13;
    for (const s of [-1, 1]) {
      const e = z + s * w, a = -s * w, b = s * w;
      S.quad([s * w, lo(w), z + s * w], [s * w, lo(w), z - s * w], [s * w, y1, z - s * w], [s * w, y1, z + s * w], C, L);
      S.quad([a, lo(a), e], [0, lo(0), e], [0, y1, e], [a, y1, e], C, L); S.quad([0, lo(0), e], [b, lo(b), e], [b, y1, e], [0, y1, e], C, L);
    }
  }

  /** Timber post, solid. */
  timber(x: number, z: number, y0: number, y1: number, w = 0.24) { this.S.box(x, (y0 + y1) / 2, z, w, y1 - y0, w, POST, M.BOARDS, 'tb'); this.B.post(x, z, w * 0.62, y0 - 0.2, y1); }

  /** Lamp on a bent arm outside, over a door: on after dark. */
  hook(P: Plane, d: number, c: number, y: number) { const { S } = this, o = outward(P), q = (h: number, e: number) => P.at(c, y + h, d + o * e), e = q(0, 0.56), C = 0x33463f; S.tube([q(0.1, 0.02), q(0.32, 0.18), q(0.34, 0.42), q(0.16, 0.56)], [0.022, 0.022, 0.022, 0.022], 5, C, M.GLOSS + OPEN); S.cyl(e[0], e[2], y + 0.02, y + 0.17, 0.23, 0.06, 9, C, M.GLOSS + OPEN, false); S.ball(e[0], y + 0.04, e[2], 0.09, 0.09, 0.09, 7, 0xffe9bd, M.LAMP + OPEN); }

  lamp(x: number, y: number, z: number, up: number) { this.S.beam([x, y, z], [x, up, z], 0.025, 0x2c2c2c); this.S.cyl(x, z, y - 0.08, y + 0.14, 0.24, 0.05, 10, 0x33463f, 0, false); this.S.cyl(x, z, y + 0.14, y - 0.08, 0.05, 0.24, 10, 0x33463f, 0, false); this.S.ball(x, y - 0.06, z, 0.09, 0.09, 0.09, 7, 0xffe9bd, M.LIT); }
}

/** Places in the dairy barn, in world metres: the cow in her stall, and the stool beside her. */
export const DAIRY = new Builder(1358, 0, 254.4, 0.02), at = (x: number, z: number): P2 => { const p = DAIRY.world(x, 0, z); return [p[0], p[2]]; };
export const MILKING = { floor: 5.8, turn: 0.02, cow: at(1.75, -4.35), stall: [at(0.4, -5.3), at(3.2, -5.3), at(3.2, -3.4), at(0.4, -3.4)] as P2[], stool: at(1.22, -3.4), yaw: DAIRY.yaw(0, -1), pail: at(1.22, -4.05) };

/** Light in its nave, for whoever turns it down at night. */
export const NAVE: { room: Room | null } = { room: null };

/** All barns of the farm. They stay as long as the city around them is drawn. */
export function barns(g: Game): Built {
  const k = new Kit(g, 1364, 312), rooms: Room[] = [];
  dairy(k, rooms); main(k, rooms); plain(k);
  return { root: k.group(52), solids: k.B.solids, floors: k.B.floors, rooms, update: () => k.thin(g.player.x, g.player.z) };
}

/** Tall nave with a passage from the west, and low wings around it. */
function dairy(k: Kit, rooms: Room[]) {
  const b = new Barn(k, DAIRY.x, DAIRY.z, DAIRY.a), { S, m } = b, F = MILKING.floor, LOW = 9.15, H = 3.7, z0 = -7.5, z1 = 7.78, prof: P2[] = [[-H, 12.1], [-2.35, 13.45], [0, 14.35], [2.35, 13.45], [H, 12.1]], top = Barn.at(prof), front = door(0, 3.2, F, 3.1), pass = door(-5.1, 2.6, F, 2.7), cuts = prof.map((p) => p[0]);
  // Wings: walls, flat roofs, a white band along the top.
  const wing: [number, number, number, number, number, number, number, number, number][] = [ // plane 0 N 1 S 2 W 3 E, d, from, to, top, windows, sill, width, height
    [2, -10.87, -5.95, 7.78, LOW, 3, 6.6, 1, 1.1], [1, 7.78, -10.87, -H, LOW, 2, 6.6, 1, 1.1], [1, 7.78, H, 14.15, LOW, 3, 6.6, 1, 1.1], [3, 14.15, -2.5, 7.78, 8.4, 3, 6.3, 1, 1], [0, -2.5, 10.15, 14.15, 8.4, 1, 6.3, 1, 1], [3, 10.15, -12.3, -2.5, LOW, 3, 6.6, 1, 1.1], [0, -12.3, -15.87, 10.15, LOW, 7, 6.7, 1, 1.1], [2, -15.87, -12.3, -5.95, LOW, 2, 6.7, 1, 1.1], [1, -5.95, -15.87, -10.87, LOW, 1, 6.7, 1, 1.1]];
  for (const [p, d, a, e, y, n, sill, w, h] of wing) {
    const P = [N, S_, W, E][p], west = p === 2 && d === -10.87;
    b.wall(P, d, a, e, 4.2, y, west ? [pass] : [], { foot: 5.95, free: !west });
    for (let i = 0; i < n; i++) { const c = a + ((e - a) * (i + 0.5)) / n + (west ? 1.6 : 0); if (!west || Math.abs(c - pass.c) > 3.4) b.pane(P, d, c, sill, w, h); }
    b.trim(P, d, a - 0.05, y - 0.02, e + 0.05, y - 0.02, 0.3); for (const u of [a, e]) b.trim(P, d, u, 5.9, u, y - 0.1, 0.17);
  }
  const lid = (x0: number, x1: number, a: number, e: number, y: number) => { S.quad([x0, y, e], [x1, y, e], [x1, y, a], [x0, y, a], 0x8d8880, M.CONCRETE + OPEN); const B = b.B; B.floors.quad(B.world(x0, y, e), B.world(x1, y, e), B.world(x1, y, a), B.world(x0, y, a), 0.3); };
  lid(-10.87, -H, -5.95, z1, LOW); lid(-15.87, -H, -12.3, -5.95, LOW); lid(-H, H, -12.3, z0, LOW); lid(H, 10.15, -12.3, z1, LOW); lid(10.15, 14.15, -2.5, z1, 8.4);
  S.quad([10.15, 8.4, z1], [10.15, 8.4, -2.5], [10.15, LOW, -2.5], [10.15, LOW, z1], RED, M.BOARDS);
  // Nave.
  b.wall(S_, z1 + 0.06, -H, H, 4.6, top, [front], { cuts, foot: 5.95 }); b.wall(N, z0, -H, H, LOW - 0.1, top, [], { cuts });
  for (const [P, d] of [[W, -H], [E, H]] as const) { b.wall(P, d, z0, z1 + 0.06, LOW - 0.1, 12.1); for (const c of [-4.4, 0, 4.4]) b.pane(P, d, c, 10.05, 1.5, 0.95); }
  b.roof(prof, z0, z1 + 0.06);
  b.frame(S_, z1 + 0.06, front, 0.22); /* its two leaves slide: see moo/doors.ts */ b.trim(S_, z1 + 0.15, -3.6, F + 3.26, 3.6, F + 3.26, 0.1, 0x3a3a3c);
  b.sign(S_, z1 + 0.06, 0, F + 3.8, 3.2, 'dairy'); b.leaf(S_, z1 + 0.06, 0, 1.6, 10.5, 1.7); for (const u of [-H, H]) b.trim(S_, z1 + 0.06, u, 5.9, u, 12, 0.2);
  b.frame(W, -10.87, pass); b.leaf(W, -10.87, pass.c + 2.05, 1.36, F, 2.7, true); b.sign(W, -10.87, -4.87, F + 3.05, 1.15, 'dairy');
  b.sill(S_, z1 + 0.06, 0, 3.2, F); b.sill(W, -10.87, pass.c, 2.6, F);
  for (const u of [-2.62, 2.62]) b.hook(S_, z1 + 0.06, u, F + 3.75); b.hook(W, -10.87, pass.c - 2.0, F + 2.75);
  // Vents on the ridge.
  for (const z of [-3.6, 3.6]) { b.cupola(z, 0.45, 15.2, top); S.quad([-0.6, 15.2, z - 0.6], [0.6, 15.2, z - 0.6], [0.6, 15.2, z + 0.6], [-0.6, 15.2, z + 0.6], ROOF, OPEN); S.quad([-0.6, 15.2, z + 0.6], [0.6, 15.2, z + 0.6], [0, 15.85, z], [0, 15.85, z], ROOF, OPEN); S.quad([0.6, 15.2, z + 0.6], [0.6, 15.2, z - 0.6], [0, 15.85, z], [0, 15.85, z], ROOF, OPEN); S.quad([0.6, 15.2, z - 0.6], [-0.6, 15.2, z - 0.6], [0, 15.85, z], [0, 15.85, z], ROOF, OPEN); S.quad([-0.6, 15.2, z - 0.6], [-0.6, 15.2, z + 0.6], [0, 15.85, z], [0, 15.85, z], ROOF, OPEN); }

  // Inside: the nave up to the roof, the passage under a low ceiling.
  const h = H - 0.15, a = z0 + 0.15, e = z1 - 0.1, inner = Barn.at(prof.map(([u, y]) => [u, y - 0.02])), wood = { color: WOODS, free: true };
  b.floor(-H, z0, H, z1 + 0.12, F); b.floor(-10.95, pass.c - 1.4, -H, pass.c + 1.4, F);
  b.wall(N, e, -h, h, F, inner, [front], { ...wood, cuts }); b.wall(S_, a, -h, h, F, inner, [], { ...wood, cuts }); b.B.block([[-H, a - 0.2], [H, a - 0.2], [H, a], [-H, a]], F - 0.5, 12.6);
  b.wall(W, h, a, e, F, 12.15, [], { color: WOODS }); b.wall(E, -h, a, e, F, 12.15, [{ ...pass, r: 1.4 }], { color: WOODS });
  m.reveal(S_, z1 + 0.06, e, front, POST, M.BOARDS, false); m.reveal(E, -h, -H - 0.1, { ...pass, r: 1.4 }, POST, M.BOARDS, false);
  for (const [P, d] of [[S_, pass.c - 1.4], [N, pass.c + 1.4]] as const) m.face(P, d, -10.8, -H - 0.1, F, F + 2.75, [], WOODS, M.BOARDS);
  // The wings around the nave and the passage are closed.
  for (const [x0, v0, x1, v1, y] of [[-15.87, -12.3, -h, pass.c - 1.4, LOW], [-15.87, pass.c - 1.4, -10.87, -5.95, LOW], [-10.87, pass.c + 1.4, -h, z1, LOW], [-h, -12.3, h, a, LOW], [h, -12.3, 10.15, z1, LOW], [10.15, -2.5, 14.15, z1, 8.4]]) b.fill(x0, v0, x1, v1, 4.2, y - 0.05);
  S.quad([-10.8, F + 2.75, pass.c - 1.4], [-H, F + 2.75, pass.c - 1.4], [-H, F + 2.75, pass.c + 1.4], [-10.8, F + 2.75, pass.c + 1.4], WOODS, M.BOARDS); m.reveal(W, -10.87, -10.78, pass, POST, M.BOARDS, false);
  for (const z of [-6.9, -2.3, 2.3, 6.9]) { for (const s of [-1, 1]) S.box(s * (h - 0.1), (F + 12.1) / 2, z, 0.22, 12.1 - F, 0.22, POST, M.BOARDS, 'tb'); S.box(0, 11.9, z, 2 * h, 0.24, 0.2, POST, M.BOARDS); S.beam([-h, 12, z], [-2.3, 13.3, z], 0.18, POST, M.BOARDS); S.beam([-2.3, 13.3, z], [0, 14.2, z], 0.18, POST, M.BOARDS); S.beam([h, 12, z], [2.3, 13.3, z], 0.18, POST, M.BOARDS); S.beam([2.3, 13.3, z], [0, 14.2, z], 0.18, POST, M.BOARDS); }
  b.lamp(-0.6, 9, -4.6, 11.8); b.lamp(-0.6, 9, 4.6, 11.8);
  // Stalls on the east side with a trough of hay along the wall.
  for (const z of [-5.75, -2.3, 1.15, 4.6]) { for (const y of [0.45, 0.85, 1.25]) S.beam([0.55, F + y, z], [h, F + y, z], 0.1, POST, M.BOARDS); S.box(0.55, F + 0.72, z, 0.15, 1.44, 0.15, POST, M.BOARDS); b.B.fence(0.55, z, h, z, F - 0.2, F + 1.4); }
  S.box(3.22, F + 0.32, -0.6, 0.6, 0.64, 10.3, 0x8a6a48, M.BOARDS, 'b'); S.box(3.22, F + 0.66, -0.6, 0.46, 0.1, 10.1, STRAW, M.FABRIC, 'b'); b.B.block([[2.92, -5.75], [h, -5.75], [h, 4.6], [2.92, 4.6]], F - 0.2, F + 0.7);
  S.quad([0.7, F + 0.012, -2.4], [2.9, F + 0.012, -2.4], [2.9, F + 0.012, -5.65], [0.7, F + 0.012, -5.65], STRAW, M.FABRIC); S.quad([0.7, F + 0.012, 1.05], [2.9, F + 0.012, 1.05], [2.9, F + 0.012, -2.2], [0.7, F + 0.012, -2.2], STRAW, M.FABRIC);
  // A small window over the bales.
  { const X = -h + 0.02, w = 0.62, y0 = F + 1.32, y1 = F + 2.16, zc = -0.35; S.quad([X, y0, zc + w], [X, y0, zc - w], [X, y1, zc - w], [X, y1, zc + w], 0x1d2830, M.GLASS); for (const v of [y0, y1, (y0 + y1) / 2]) S.beam([X + 0.02, v, zc - w - 0.05], [X + 0.02, v, zc + w + 0.05], v === (y0 + y1) / 2 ? 0.045 : 0.1, WHITE); for (const v of [-w, 0, w]) S.beam([X + 0.02, y0, zc + v], [X + 0.02, y1, zc + v], v ? 0.1 : 0.045, WHITE); S.box(X + 0.08, y0 - 0.06, zc, 0.2, 0.05, 2 * w + 0.2, WHITE); }
  // Bales touch each other and the trough: people climb on them, and a gap swallows feet.
  for (const [x, y, z, t] of [[1.34, 0, 1.94, 0], [2.39, 0, 1.94, 0], [1.34, 0, 2.46, 0], [2.39, 0, 2.46, 0], [1.86, 0.44, 2.2, 0], [-3.1, 0, 1.2, 1], [-3.1, 0, 2.25, 1], [-3.1, 0.44, 1.75, 1], [-3.1, 0, 3.3, 1]]) b.bale(x, F + y, z, !!t);
  for (const [x, z] of [[-3.05, -1.9], [-3.1, -1.2], [-2.5, -1.6]]) { S.cyl(x, z, F, F + 0.5, 0.17, 0.17, 10, 0xb9bfc2, M.GLOSS); S.cyl(x, z, F + 0.5, F + 0.62, 0.17, 0.1, 10, 0xb9bfc2, M.GLOSS, false); S.cyl(x, z, F + 0.62, F + 0.74, 0.11, 0.11, 10, 0xa9b0b4, M.GLOSS); b.B.post(x, z, 0.18, F - 0.1, F + 0.74); }
  b.done();
  const c = b.B.world(0, 0, 0.1), p = b.B.world(-7.3, 0, pass.c);
  rooms.push(NAVE.room = { x: c[0], z: c[2], a: DAIRY.a, hx: H, hz: 7.65, y0: F - 0.5, y1: 14.4, color: 0xffe8c4, level: 0.62, keep: 0.24 }, { x: p[0], z: p[2], a: DAIRY.a, hx: 3.6, hz: 1.45, y0: F - 0.4, y1: F + 2.9, color: 0xffe8c4, level: 0.45, keep: 0.24 });
}

/** The big one: a tall nave with a bent roof, low sides, a silo, and straw to climb about on. */
function main(k: Kit, rooms: Room[]) {
  const b = new Barn(k, 1354.2, 335, 0.022), { S, m } = b, F = 6.38, H = 5, z0 = -13.15, z1 = 13, prof: P2[] = [[-H, 12.6], [-3.3, 14.7], [0, 16.65], [3.3, 14.7], [H, 12.6]], top = Barn.at(prof), cuts = prof.map((p) => p[0]), EA = (u: number) => 11.7 - (u - H) * 0.29, front = door(0, 3.6, F, 3.5), side = door(-3.8, 2.8, F, 2.5);
  b.wall(N, z0, -H, H, 5, top, [front], { cuts, foot: 6.55 }); b.wall(S_, z1, -H, H, 5, top, [], { cuts });
  b.wall(W, -H, z0, z1, 11.76, 12.6); b.wall(E, H, z0, z1, 11.76, 12.6); b.roof(prof, z0, z1, 0x66625f);
  b.wall(W, -H, 10.6, z1, 9, 11.76); // over the lower roof of the wing at the back
  // Low sides. From, to across; from, to along; which ends show.
  const lean = (s: 1 | -1, far: number, a: number, e: number, ends: [boolean, boolean], windows: number, d?: Hole) => {
    const free = !d, P = s > 0 ? E : W, y = EA(far), p: P2[] = s > 0 ? [[H, EA(H)], [far, y]] : [[-far, y], [-H, EA(H)]], u = (v: number): [number, number] => (s > 0 ? [H, v] : [-v, -H]), t = Barn.at(p);
    b.wall(P, far * s, a, e, 5, y, d ? [d] : [], { foot: 6.45, free });
    if (free) b.fill(u(far)[0], a, u(far)[1], e, 5, t); // only the side with a door can be entered
    // No window where the open door hangs.
    for (let i = 0; i < windows; i++) { const c = a + ((e - a) * (i + 0.5)) / windows; if (!d || c < d.c - d.r - 0.9 || c > d.c + d.r + 3.6) b.pane(P, far * s, c, 7.05, 1.05, 1.15); }
    if (ends[0]) b.wall(N, a, ...u(far), 5, t, [], { foot: 6.45, free }); if (ends[1]) b.wall(S_, e, ...u(far), 5, t, [], { foot: 6.45, free });
    b.roof(p, a, e, 0x66625f, { ends: [ends[0] ? 0.3 : 0, ends[1] ? 0.3 : 0] });
    for (const v of [a, e]) b.trim(P, far * s, v, 6.4, v, y, 0.17);
  };
  lean(1, 14.7, -9.4, 6.63, [true, true], 5, side); lean(1, 7.4, z0, -9.4, [true, false], 0); lean(1, 7.4, 6.63, z1, [false, true], 1);
  lean(-1, 13.5, -10.4, 3.7, [true, true], 4); lean(-1, 7.3, z0, -10.4, [true, false], 0); lean(-1, 7.3, 3.7, 10.6, [false, true], 0);
  b.pane(N, z0, -4.3, 7.6, 0.8, 1.2); b.pane(N, z0, 4.3, 7.6, 0.8, 1.2);
  // Front: sliding doors, the name, a loft door with a hoist.
  b.frame(N, z0, front, 0.24); b.leaf(N, z0, -2.86, 1.72, F, 3.5, true); b.leaf(N, z0, 2.86, 1.72, F, 3.5, true); b.trim(N, z0 - 0.09, -3.9, F + 3.68, 3.9, F + 3.68, 0.1, 0x3a3a3c);
  b.sign(N, z0, 0, F + 4.35, 3.6, 'mainbarn'); b.leaf(N, z0, 0, 2, 11.7, 2.2); S.beam([0, 15.6, z0 + 0.2], [0, 15.6, z0 - 1.3], 0.18, POST, M.BOARDS); S.beam([0, 15.55, z0 - 1.15], [0, 14.9, z0 - 1.15], 0.03, 0x2c2c2c); for (const u of [-H, H]) b.trim(N, z0, u, 6.5, u, 12.5, 0.2);
  b.frame(E, 14.7, side); b.leaf(E, 14.7, side.c + 2.95, 2.8, F, 2.5, true); 
  b.sill(N, z0 - 0.06, 0, 3.6, F); b.sill(E, 14.76, side.c, 2.8, F);
  for (const u of [-3.3, 3.3]) b.hook(N, z0, u, F + 4.15); b.hook(E, 14.7, side.c - 1.9, F + 2.75);
  // Wing at the back.
  const back: P2[] = [[-10.6, 9.1], [-0.8, 12.4], [4.05, 8.9]], bt = Barn.at(back);
  const closed = { foot: 6.5, free: true };
  b.wall(W, -10.6, 10.6, 24.9, 5, 9.1, [], closed); b.wall(E, 4.05, z1, 24.9, 5, 8.9, [], closed); b.wall(S_, 24.9, -10.6, 4.05, 5, bt, [], { cuts: [-0.8], ...closed }); b.wall(N, 10.6, -10.6, -7.3, 5, bt, [], closed); b.fill(-10.6, z1, 4.05, 24.9, 5, bt); b.fill(-10.6, 10.6, -H, z1, 5, bt);
  b.roof(back, z1, 24.9, 0x66625f, { ends: [0, 0.4] }); b.roof([[-10.6, 9.1], [-5, 9.1 + 5.6 * 0.3367]], 10.6, z1, 0x66625f, { ends: [0.3, 0] });
  for (const c of [12.9, 16.4, 19.9, 23.4]) b.pane(W, -10.6, c, 7.15, 1, 1); for (const c of [15.6, 19, 22.4]) b.pane(E, 4.05, c, 7.1, 1, 1);
  b.frame(S_, 24.9, door(-3.2, 2.8, 6.3, 2.6)); b.leaf(S_, 24.9, -3.9, 1.4, 6.3, 2.6); b.leaf(S_, 24.9, -2.5, 1.4, 6.3, 2.6); b.pane(S_, 24.9, 1.4, 7.2, 1, 1); b.pane(S_, 24.9, -7.6, 7.2, 1, 1); for (const u of [-10.6, 4.05]) b.trim(S_, 24.9, u, 6.4, u, bt(u), 0.18);
  // Silo.
  const sx = -13, sz = 7.6, r = 2.45; S.cyl(sx, sz, 5.4, 18.2, r, r, 20, 0xc9c5ba, M.CONCRETE, false); for (let y = 6.6; y < 18; y += 1.25) S.cyl(sx, sz, y, y + 0.07, r + 0.035, r + 0.035, 20, 0x8d8a82, 0, false); S.ball(sx, 18.2, sz, r + 0.04, 2.1, r + 0.04, 18, 0xa8b0b2, M.GLOSS, 0, 1); S.box(sx - 1.2, 12, sz - r + 0.05, 0.8, 12.6, 0.5, 0x9b978c, M.CONCRETE, 'b'); b.B.post(sx, sz, r, 5, 20.2); b.B.block([[sx - 1.6, sz - r - 0.2], [sx - 0.8, sz - r - 0.2], [sx - 0.8, sz - r + 0.3], [sx - 1.6, sz - r + 0.3]], 5, 18.3);
  // Vane on the ridge.
  b.cupola(0, 0.65, 17.6, top); S.quad([-0.85, 17.6, -0.85], [0.85, 17.6, -0.85], [0.85, 17.6, 0.85], [-0.85, 17.6, 0.85], 0x66625f); for (const [p, q] of [[[-0.85, 0.85], [0.85, 0.85]], [[0.85, 0.85], [0.85, -0.85]], [[0.85, -0.85], [-0.85, -0.85]], [[-0.85, -0.85], [-0.85, 0.85]]]) S.quad([p[0], 17.6, p[1]], [q[0], 17.6, q[1]], [0, 18.5, 0], [0, 18.5, 0], 0x66625f);
  S.beam([0, 18.4, 0], [0, 19.5, 0], 0.05, 0x2c2c2c); S.beam([-0.5, 19.15, 0], [0.6, 19.15, 0], 0.05, 0x2c2c2c); S.quad([0.45, 18.98, 0], [0.85, 19.15, 0], [0.45, 19.32, 0], [0.45, 19.32, 0], 0x2c2c2c, 0, true); S.quad([-0.85, 18.95, 0], [-0.45, 19.05, 0], [-0.45, 19.25, 0], [-0.85, 19.35, 0], 0x2c2c2c, 0, true);

  // Inside: the nave and the low side to the east.
  const h = H - 0.16, a = z0 + 0.16, e = z1 - 0.16, inner = Barn.at(prof.map(([u, y]) => [u, y - 0.02])), wood = { color: WOODS, free: true }, gap: Hole = { c: -1.4, r: 7.8, sill: F, spring: 9.9, flat: true };
  b.floor(-H, z0 - 0.06, H, z1, F, 0xa58a63, M.BOARDS); b.floor(H, -9.4, 14.76, 6.63, F);
  b.wall(S_, a, -h, h, F, inner, [front], { ...wood, cuts }); b.wall(N, e, -h, h, F, inner, [], { ...wood, cuts }); b.B.block([[-H, e], [H, e], [H, e + 0.2], [-H, e + 0.2]], F - 0.5, 13);
  b.wall(E, -h, a, e, F, 12.65, [], { color: WOODS }); b.wall(W, h, a, e, F, 12.65, [gap], { color: WOODS }); m.reveal(W, h, H, gap, POST, M.BOARDS, false);
  m.reveal(N, z0, a, front, POST, M.BOARDS, false); m.reveal(E, 14.7, 14.54, side, POST, M.BOARDS, false);
  const under = (u: number) => EA(u) + 0.04; m.face(W, 14.54, -9.24, 6.47, F, under(14.54), [side], WOODS, M.BOARDS); m.face(S_, -9.24, H, 14.54, F, under, [], WOODS, M.BOARDS); m.face(N, 6.47, H, 14.54, F, under, [], WOODS, M.BOARDS); m.face(E, H, -9.24, 6.47, 9.9, 11.76, [], WOODS, M.BOARDS);
  for (const z of [-9.2, -5.3, -1.4, 2.5, 6.4]) { b.timber(4.92, z, F, 9.95, 0.28); for (const s of [-1, 1]) S.beam([4.92, 9, z + s * 0.1], [4.92, 9.9, z + s * 1], 0.14, POST, M.BOARDS); } b.B.post(h - 0.1, 0.9, 0.14, F - 0.2, 12.4); // a post of the nave that stands in the opening
  for (const z of [-11.5, -5.3, 0.9, 7.1, 11.6]) { S.box(0, 12.4, z, 2 * h, 0.26, 0.22, POST, M.BOARDS); for (const s of [-1, 1]) { S.beam([s * h, 12.45, z], [s * 3.25, 14.55, z], 0.2, POST, M.BOARDS); S.beam([s * 3.25, 14.55, z], [0, 16.45, z], 0.2, POST, M.BOARDS); S.box(s * (h - 0.1), (F + 12.4) / 2, z, 0.22, 12.4 - F, 0.24, POST, M.BOARDS, 'tb'); } }
  for (const z of [-8.4, -1.4, 5.4]) b.lamp(0, 10.2, z, 12.3); b.lamp(9.8, 8.7, -1.4, 10.3);
  // Loft at the back with a ladder, straw in steps below it.
  S.box(0, 9.05, 9.6, 2 * h, 0.18, 6.4, WOODS, M.BOARDS); b.B.floors.quad(b.B.world(-h, 9.14, 6.4), b.B.world(h, 9.14, 6.4), b.B.world(h, 9.14, e), b.B.world(-h, 9.14, e), 0.2); for (const x of [-3, 0, 3]) b.timber(x, 6.5, F, 9, 0.22);
  for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) for (let q = 0; q < 2; q++) b.bale(-4.25 + q * 1.08, F + j * 0.44, 4 + i * 0.56);
  for (const [x, y, z, t] of [[3.9, 0, 11.6, 0], [2.8, 0, 11.6, 0], [3.9, 0.44, 11.6, 0], [3.9, 0, 11, 0], [-4.3, 0, -8.6, 1], [-4.3, 0, -7.45, 1], [-4.3, 0.44, -8, 1], [13.9, 0, 4.6, 1], [13.9, 0, 5.75, 1], [13.9, 0.44, 5.2, 1], [13.3, 0, 5.6, 1], [-3.9, 2.98, 11.8, 0], [-2.8, 2.98, 11.8, 0], [-3.4, 3.42, 11.8, 0], [2.2, 2.98, 12.2, 0], [3.4, 2.98, 12.2, 0]]) b.bale(x, F + y, z, !!t);
  tractor(b, 9.6, F, 2.2);
  b.done();
  const c = b.B.world(0, 0, 0), q = b.B.world(9.85, 0, -1.4);
  rooms.push({ x: c[0], z: c[2], a: 0.022, hx: H + 0.02, hz: 13.1, y0: F - 0.5, y1: 16.7, color: 0xffe8c4, level: 0.56, keep: 0.24 }, { x: q[0], z: q[2], a: 0.022, hx: 4.87, hz: 7.95, y0: F - 0.5, y1: 11.7, color: 0xffe8c4, level: 0.5, keep: 0.24 });
}

/** Small green tractor, parked. Points north. */
function tractor(b: Barn, x: number, y: number, z: number) {
  const { S } = b, G = 0x3f7a3d, Y = 0xe0b53a, D = 0x2b2b2d, p = (u: number, h: number, v: number) => [x + v, y + h, z - u];
  const box = (u: number, h: number, v: number, l: number, t: number, w: number, c: number, m = 0) => S.box(x + v, y + h, z - u, w, t, l, c, m);
  box(0.85, 0.98, 0, 1.5, 0.5, 0.52, G, M.GLOSS); box(1.63, 0.95, 0, 0.06, 0.42, 0.44, D, M.LOUVER); box(-0.35, 0.72, 0, 1.3, 0.34, 0.5, G, M.GLOSS); box(-0.55, 1.02, 0, 0.42, 0.1, 0.46, D); box(-0.78, 1.22, 0, 0.08, 0.42, 0.44, D);
  for (const s of [-1, 1]) {
    const wheel = (u: number, r: number, w: number, v: number) => { S.tube([p(u, r, s * (v - w / 2)), p(u, r, s * (v + w / 2))], [r, r], 16, D); S.tube([p(u, r, s * (v - w / 2 - 0.01)), p(u, r, s * (v + w / 2 + 0.012))], [r * 0.6, r * 0.6], 12, Y); };
    wheel(-0.55, 0.72, 0.34, 0.68); wheel(1.25, 0.38, 0.2, 0.5); box(-0.5, 1.5, s * 0.68, 1.15, 0.06, 0.4, G, M.GLOSS); box(0.04, 1.28, s * 0.68, 0.06, 0.44, 0.4, G, M.GLOSS);
    S.ball(x + s * 0.17, y + 1.02, z - 1.66, 0.07, 0.07, 0.04, 7, 0xf6eecd, M.GLOSS);
  }
  S.cyl(x + 0.14, z - 0.95, y + 1.2, y + 1.95, 0.035, 0.035, 8, D); S.beam(p(0.2, 1.2, 0), p(-0.12, 1.45, 0), 0.05, D); S.tube(Array.from({ length: 11 }, (_, i) => { const t = (i / 10) * 6.2832; return p(-0.12 - Math.cos(t) * 0.1, 1.45 + Math.cos(t) * 0.14, Math.sin(t) * 0.18); }), Array(11).fill(0.018), 5, D, 0, false);
  b.B.block([[x - 0.88, z - 1.72], [x + 0.88, z - 1.72], [x + 0.88, z + 1.3], [x - 0.88, z + 1.3]], y - 0.1, y + 1.5);
}

/** Three plain barns between the pens. Their doors stay shut. */
function plain(k: Kit) {
  const one = (x: number, z: number, a: number, H: number, L: number, eave: number, ridge: number, y: number, doors: [number, number], windows: number) => {
    const b = new Barn(k, x, z, a), { S } = b, prof: P2[] = [[-H, eave], [0, ridge], [H, eave]], top = Barn.at(prof);
    for (const [P, d] of [[N, -L], [S_, L]] as const) {
      b.wall(P, d, -H, H, y - 1.2, top, [], { cuts: [0], foot: y + 0.4, free: true }); for (const u of [-H, H]) b.trim(P, d, u, y + 0.35, u, eave, 0.17);
      const h = door(0, doors[0], y + 0.02, doors[1]); b.frame(P, d, h); b.leaf(P, d, -doors[0] / 4, doors[0] / 2, h.sill, doors[1]); b.leaf(P, d, doors[0] / 4, doors[0] / 2, h.sill, doors[1]); b.hook(P, d, 0, h.sill + doors[1] + 0.42);
      if (H > 6) for (const u of [-H * 0.62, H * 0.62]) b.pane(P, d, u, y + 1.1, 1, 1);
    }
    for (const [P, d] of [[W, -H], [E, H]] as const) { b.wall(P, d, -L, L, y - 1.2, eave, [], { foot: y + 0.4, free: true }); for (let i = 0; i < windows; i++) b.pane(P, d, -L + ((i + 0.5) * 2 * L) / windows, y + 1.15, 0.95, 0.95); }
    b.fill(-H, -L, H, L, y - 1.2, top); b.roof(prof, -L, L); b.cupola(0, 0.4, ridge + 0.9, top); S.box(0, ridge + 0.95, 0, 1.1, 0.12, 1.1, ROOF);
    b.done();
  };
  one(1388.6, 336.2, 0.025, 7.4, 10.4, 8.55, 10.45, 5.5, [3, 2.4], 5);
  one(1378.2, 302.3, -0.03, 4.75, 7.75, 8.4, 9.95, 5.35, [2.4, 2.3], 3);
  one(1368.65, 375, -0.679, 4.4, 7.4, 9.3, 11.05, 6.55, [2.4, 2.2], 3);
}
