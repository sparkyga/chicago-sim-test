import * as THREE from 'three';
import { DISPLAY, M } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Room } from '../../render/rooms';
import { Shape, type ShapeGeo } from '../../world/build/shape';
import type { Warm } from './furnish';
import { BEAM, Kit, type Box, type Sheet } from './kit';
import type { Plan, Plat } from './plans';
import type { Station } from './station';

// Diversey and Wellington were rebuilt in 2008 from one set of parts: galvanised railings, dark steel canopies with silver roofs, brick
// lift shafts. What they share is here, drawn after photos; their station houses are in diversey.ts and wellington.ts.

/** A station that draws itself in place of the common parts of station.ts and furnish.ts. */
export interface Own {
  kit(p: Plan): LakeKit;
  /** Colour and pattern of the platform floor, colours of its underside and of the steel that carries it. */
  deck: [number, number, number, number];
  /** Widest board that hangs free between the edge and the columns of the canopy. */
  lane?: number;
  stairs(B: LakeKit, st: Station): void;
  canopy(B: LakeKit, st: Station, p: Plat): void;
  /** Name boards, lamps, signs: whatever hangs or stands along a platform and is seen from a distance. */
  names(B: LakeKit, S: Sheet, st: Station, p: Plat): void;
  furnish(B: LakeKit, st: Station, p: Plat): void;
  warm(st: Station, p: Plat): Warm;
  house(B: LakeKit, S: Sheet, st: Station, G: number): void;
  /** Lit boxes: first the platforms, then indoors. */
  rooms(st: Station, G: number): Room[];
  /** Mapped trees and street furniture that would hide or cross it. */
  clear(g: Game, st: Station): void;
}

export const GALV = 0xadb5b7, PALE = 0xc3c9ca, IRONY = 0x565d62, BROWN = 0x42352f, SILVER = 0xc6cccd, BRICK = 0x8f615a, LIME = 0xd0c6b1, COPING = 0x6f2c2e, WHITE = 0xe2e2da, GLASS = 0x2b343b, SOIL = 0x40342b;

/** Back edge of a side platform at x, the edge by the track, the way out at the back (1 is +z), and the floor. */
export function rear(st: Station, p: Plat, x: number) { const s = p.lo !== undefined ? 1 : -1, [a, b] = st.span(p, x); return { s, z: s > 0 ? b : a, e: s > 0 ? a : b, y: st.height(p, x, (a + b) / 2) }; }

/** Give what was drawn since vertex `from` in one colour another one. */
function tint(D: Shape, from: number, was: number, now: number, code = 0) { const c = D.col.a; for (let i = from * 4; i < D.v * 4; i += 4) if (((c[i] << 16) | (c[i + 1] << 8) | c[i + 2]) === was) { c[i] = now >> 16; c[i + 1] = (now >> 8) & 255; c[i + 2] = now & 255; c[i + 3] = code; } }

/** Metres over which the light of the platforms fades out. */
const SPILL = 2.4;
/** Light of the lamps on both platforms at night. It covers their widest parts and the lift shafts, and fades out past them, so that no line
 *  runs across a floor or a wall. `low` is how far it reaches down below the floor. */
export function lamplit(st: Station, low: number): Room {
  const { plats, a } = st.plan, zs = plats.flatMap((p) => p.back!.map((q) => q[1])), x0 = Math.min(...plats.map((p) => p.from)), x1 = Math.max(...plats.map((p) => p.to)), z0 = Math.min(...zs), z1 = Math.max(...zs), y = st.height(plats[0], 0, 0), [x, z] = st.world((x0 + x1) / 2, (z0 + z1) / 2);
  return { x, z, a, hx: (x1 - x0) / 2 + SPILL, hz: (z1 - z0) / 2 + SPILL, y0: y - low, y1: y + 4.8 + SPILL, color: 0xffe6bd, level: 0, keep: 1, soft: SPILL };
}

/** Railings of galvanised pipe. Diversey fills them with diamond mesh, Wellington with upright flats and square mesh. */
export class LakeKit extends Kit {
  /** Height of the station house floor: there the railings are upright steel bars. */
  private low: number;
  constructor(p: Plan, readonly net: 'diamond' | 'square') { super(p.x, p.z, p.a); this.low = p.floor + 0.3; }

  /** Like `fine`, for what nobody can make out from a few streets away. */
  tiny(f: () => void) { const a = this.draw.idx.n; this.fine(f); this.specks.push([a, this.draw.idx.n]); }
  private specks: [number, number][] = [];
  /** For posts and rails: they throw a shadow, but not into the coarse map for what is far away, whose points are ten times as wide. */
  slim(f: () => void) { const a = this.draw.idx.n; f(); if (!this.inFine) this.poles.push([a, this.draw.idx.n]); }
  private poles: [number, number][] = [];
  private forms = new Map<string, ShapeGeo>();
  /** One of many equal things: made once around the origin, then copied to a place, turned half way round where `s` is -1. */
  stamp(name: string, make: (D: Shape) => void, x: number, y: number, z: number, s = 1) {
    let g = this.forms.get(name);
    if (!g) { const S = new Shape(); make(S); this.forms.set(name, (g = S.done())); }
    const { pos, nrm, col, idx } = this.draw, v = this.draw.v, n = g.pos.length / 3;
    pos.need(n * 3); nrm.need(n * 4); idx.need(g.idx.length);
    for (let i = 0; i < n; i++) { pos.a[pos.n++] = g.pos[i * 3] * s + x; pos.a[pos.n++] = g.pos[i * 3 + 1] + y; pos.a[pos.n++] = g.pos[i * 3 + 2] * s + z; nrm.a[nrm.n++] = g.nrm[i * 4] * s; nrm.a[nrm.n++] = g.nrm[i * 4 + 1]; nrm.a[nrm.n++] = g.nrm[i * 4 + 2] * s; nrm.a[nrm.n++] = 0; }
    col.need(n * 4); col.a.set(g.col, col.n); col.n += n * 4;
    for (let i = 0; i < g.idx.length; i++) idx.a[idx.n++] = g.idx[i] + v;
    this.draw.v += n;
  }

  private mesh: THREE.Mesh | null = null;
  private many = [0, 0, 0];
  /** Triangles in four parts: those that throw shadows, posts and rails, those that only have to be there, and the specks. */
  override group(...extra: THREE.Object3D[]) {
    const g = Builder.prototype.group.call(this, ...extra), m = (this.mesh = g.children[0] as THREE.Mesh), from = m.geometry.index!.array, to = from.slice(), kind = new Uint8Array(from.length / 3);
    [this.poles, this.soft, this.specks].forEach((l, k) => { for (const [a, b] of l) kind.fill(k + 1, a / 3, b / 3); });
    let n = 0;
    for (const k of [0, 1, 2, 3]) { for (let i = 0; i < kind.length; i++) if (kind[i] === k) { to[n++] = from[i * 3]; to[n++] = from[i * 3 + 1]; to[n++] = from[i * 3 + 2]; } if (k < 3) this.many[k] = n; }
    from.set(to);
    const [big, all] = this.many, G = m.geometry; let was = Infinity;
    m.onBeforeShadow = (_r, _o, eye, sun) => { const { left, right } = sun as THREE.OrthographicCamera; was = G.drawRange.count; G.setDrawRange(0, !this.shaded(eye.matrixWorld.elements) ? 0 : right - left > 700 ? big : all); };
    m.onAfterShadow = () => { G.setDrawRange(0, was); };
    return g;
  }
  /** Do shadows reach as far as this station? They end 340 m from the eye, further out for somebody high up (see `render` in stage.ts). */
  private shaded(e: ArrayLike<number>) { const far = 340 + Math.max(0, e[13] - this.low) * 2.6; let r = 340; while (r < far && r < 1700) r *= 1.35; return Math.hypot(e[12] - this.x, e[14] - this.z) < r + 75; }
  override lod() { const G = this.mesh!.geometry, few = this.many[2]; return (d: number) => { G.setDrawRange(0, d > 230 ? few : Infinity); }; }

  /** The common flight in this station's steel. */
  override flight(...q: Parameters<Kit['flight']>) { const v = this.draw.v; super.flight(...q); tint(this.draw, v, BEAM, GALV); tint(this.draw, v, 0x767f7b, 0xb9c0c1, M.CORRUGATED); return this; }

  override railing(ax: number, ay: number, az: number, bx: number, by: number, bz: number, h = 1.07, _step = 0, last = true) {
    const { draw: D, net } = this, l = Math.hypot(bx - ax, bz - az), dia = net === 'diamond', n = Math.max(1, Math.round(l / (dia ? 1.78 : 2.2))), p = (f: number, y: number) => [ax + (bx - ax) * f, ay + (by - ay) * f + y, az + (bz - az) * f];
    if (Math.max(ay, by) < this.low) {
      const c = 0xa7aeb0, k = Math.max(2, Math.round(l / 0.13)), t = 1.16;
      for (const f of [0, 1]) D.beam(p(f, 0), p(f, t), 0.06, c); for (const y of [0.12, t]) D.beam(p(0, y), p(1, y), 0.045, c);
      this.fine(() => { for (let i = 1; i < k; i++) D.beam(p(i / k, 0.12), p(i / k, t), 0.022, c); });
      this.fence(ax, az, bx, bz, ay - 0.12, ay + t); return;
    }
    this.slim(() => {
      for (let i = 0; i < n + (last ? 1 : 0); i++) { const q = p(i / n, 0); this.stamp(`post ${h}`, (S) => { if (dia) S.beam([0, 0, 0], [0, h, 0], 0.07, GALV); else S.cyl(0, 0, 0, h + 0.05, 0.045, 0.045, 5, GALV, 0, false); }, q[0], q[1], q[2]); }
      D.tube([p(0, h), p(1, h)], dia ? [0.05, 0.05] : [0.038, 0.038], 6, GALV, 0, last);
    });
    this.fine(() => D.quad(p(0, 0.15), p(1, 0.15), p(1, h - 0.06), p(0, h - 0.06), PALE, dia ? M.CHAINLINK : M.MESH, true));
    this.tiny(() => {
      D.tube([p(0, 0.13), p(1, 0.13)], [0.034, 0.034], 5, GALV, 0, false);
      if (dia) { D.beam(p(0, h - 0.13), p(1, h - 0.13), 0.03, GALV); return; }
      for (let i = 0; i < n + (last ? 1 : 0); i++) { const q = p(i / n, 0); this.stamp(`cap ${h}`, (S) => S.quad([-0.046, h + 0.05, 0.046], [0.046, h + 0.05, 0.046], [0.046, h + 0.05, -0.046], [-0.046, h + 0.05, -0.046], GALV), q[0], q[1], q[2]); }
      // Uprights. On a long level stretch the little it turns with the track does not show.
      const k = n * 4, w = 0.05 / l, flat = Math.abs(by - ay) < 0.1 && Math.abs(bz - az) < 0.05 * l;
      for (let i = 0; i < k; i++) { const f = (i + 0.5) / k; if (flat) { const q = p(f, 0); this.stamp(`flat ${h}`, (S) => S.quad([-0.05, 0.15, 0], [0.05, 0.15, 0], [0.05, h - 0.05, 0], [-0.05, h - 0.05, 0], GALV, 0, true), q[0], q[1], q[2]); } else D.quad(p(f - w, 0.15), p(f + w, 0.15), p(f + w, h - 0.05), p(f - w, h - 0.05), GALV, 0, true); }
    });
    const k = Math.abs(by - ay) < 0.05 ? 1 : Math.max(1, Math.ceil(Math.abs(by - ay) / 0.5));
    for (let i = 0; i < k; i++) { const q = p(i / k, 0), r = p((i + 1) / k, 0); this.fence(q[0], q[2], r[0], r[2], Math.min(q[1], r[1]) - 0.12, Math.max(q[1], r[1]) + h); }
  }
}

// ----------------------------------------------------------- flat work ----
/** One upright side of a building: `u` to the right as seen from outside, height, and how far a point stands out. */
export type Side = (u: number, y: number, o: number) => number[];
/** The sides of a box: f looks to +x, k to -x, r to +z, l to -z. `u` starts at the left end. */
export const sides = ([x0, x1, z0, z1]: Box): Record<'f' | 'k' | 'r' | 'l', Side> => ({ f: (u, y, o) => [x1 + o, y, z1 - u], k: (u, y, o) => [x0 - o, y, z0 + u], r: (u, y, o) => [x0 + u, y, z1 + o], l: (u, y, o) => [x1 - u, y, z0 - o] });
/** Slab `o` thick on such a side. */
export function plate(D: Shape, P: Side, u0: number, u1: number, y0: number, y1: number, o: number, color: number, code = 0, from = 0) {
  D.quad(P(u0, y0, o), P(u1, y0, o), P(u1, y1, o), P(u0, y1, o), color, code);
  D.quad(P(u0, y1, o), P(u1, y1, o), P(u1, y1, from), P(u0, y1, from), color); D.quad(P(u0, y0, from), P(u1, y0, from), P(u1, y0, o), P(u0, y0, o), color);
  D.quad(P(u0, y0, from), P(u0, y0, o), P(u0, y1, o), P(u0, y1, from), color); D.quad(P(u1, y0, o), P(u1, y0, from), P(u1, y1, from), P(u1, y1, o), color);
}
/** Thin line on it: a joint or a glazing bar. */
export const line = (D: Shape, P: Side, u0: number, u1: number, y0: number, y1: number, o: number, color: number, code = 0) => D.quad(P(u0, y0, o), P(u1, y0, o), P(u1, y1, o), P(u0, y1, o), color, code);

/** Ceiling of narrow white strips that run along z, seen from below. */
export function ceiling(B: LakeKit, [x0, x1, z0, z1]: Box, y: number, step = 0.42) { const D = B.draw; D.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], 0xeeede6); B.tiny(() => { for (let x = x0 + step / 2; x < x1; x += step) D.quad([x - 0.011, y - 0.008, z0], [x + 0.011, y - 0.008, z0], [x + 0.011, y - 0.008, z1], [x - 0.011, y - 0.008, z1], 0xa9a89f); }); }

/** Level disc seen from below, or from above with `up`. */
export function disc(D: Shape, x: number, y: number, z: number, r: number, n: number, color: number, code = 0, up = false) { const q = (i: number) => { const a = ((up ? -i : i) / n) * Math.PI * 2; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; }; for (let i = 0; i < n; i += 2) D.quad([x, y, z], q(i), q(i + 1), q(i + 2), color, code); }

/** Roof panel between four corners in order: a coloured top one can stand on, a pale underside. */
export function roof(B: Kit, q: number[][], top = SILVER, code: number = M.CORRUGATED, under = 0xeef2f3, th = 0.07, rim = false) {
  const [a, b, c, d] = q, D = B.draw, up = (c[2] - a[2]) * (d[0] - b[0]) - (c[0] - a[0]) * (d[2] - b[2]) > 0 ? q : [d, c, b, a], dn = up.map((v) => [v[0], v[1] - th, v[2]]);
  B.fine(() => D.quad(up[0], up[1], up[2], up[3], top, code));
  D.quad(dn[3], dn[2], dn[1], dn[0], under, code || M.GLOSS);
  if (rim) B.fine(() => { for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; D.quad(dn[i], dn[j], up[j], up[i], under); } });
  const w = up.map((v) => B.world(v[0], v[1], v[2]));
  B.floors.quad(w[0], w[1], w[2], w[3], 0.12);
}

// ------------------------------------------------------------ lettering ----
const type = (c: CanvasRenderingContext2D, t: string, x: number, y: number, max: number, px: number, color: string, align: CanvasTextAlign = 'left', font = 'Overpass, Arial, sans-serif', weight = 700) => {
  c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.font = `${weight} ${px}px ${font}`;
  const w = c.measureText(t).width;
  if (w > max) c.font = `${weight} ${(px * max) / w}px ${font}`;
  c.fillText(t, x, y);
};
const SLATE = '#4d5358', BROWNS = '#6d4731', PURPLE = '#4d3b78';
/** Two bands, brown over purple, as on every sign of the lines that stop here. */
const bands = (c: CanvasRenderingContext2D, x: number, w: number, h: number) => { c.fillStyle = BROWNS; c.fillRect(x, 0, w, h * 0.47); c.fillStyle = '#f2f0ea'; c.fillRect(x, h * 0.47, w, h * 0.05); c.fillStyle = PURPLE; c.fillRect(x, h * 0.52, w, h * 0.48); };
const dart = (c: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, ink: string, disk = '#fff') => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = disk; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = ink; c.lineWidth = r * 0.26; c.beginPath(); c.moveTo(-r * 0.62, 0); c.lineTo(r * 0.55, 0); c.moveTo(r * 0.05, -r * 0.5); c.lineTo(r * 0.58, 0); c.lineTo(r * 0.05, r * 0.5); c.stroke(); c.restore(); };
/** Pixels per metre on the sheet. */
const PX = 172;
export interface Cells { plain: Box; left: Box; right: Box; post: Box[]; out: Box[]; exit: Box; lift: Box; front: Box }
const drawn = new WeakMap<Sheet, Cells>();
/** The signs of one station: name boards without and with the way to the lift, plates on the lamp posts, small ones over the ways out. */
export function signs(S: Sheet, st: Station): Cells {
  const have = drawn.get(S);
  if (have) return have;
  const { name, grid = '', plats } = st.plan, nums = grid.split('  ').map((t) => t.replace(' ', ''));
  const board = (way: number) => S.cell(Math.round(3.3 * PX), Math.round(0.56 * PX), (c, w, h) => {
    // The panel with the way to the lift is at the end it points to, the bands at the other one.
    c.fillStyle = SLATE; c.fillRect(0, 0, w, h);
    if (way >= 0) bands(c, 0, w * 0.1, h);
    if (way <= 0) bands(c, w * 0.9, w * 0.1, h);
    const x = w * (way > 0 ? 0.125 : way ? 0.32 : 0.135), n = w * (way ? 0.36 : 0.47);
    type(c, name, x, h * 0.55, n, h * 0.62, '#fff');
    nums.forEach((t, i) => type(c, t, x + n + w * 0.025, h * (0.3 + 0.42 * i), w * 0.14, h * 0.34, '#fff'));
    if (!way) return;
    const m = way > 0 ? 0.85 : 0.15;
    c.fillStyle = '#1c2023'; c.fillRect(w * (way > 0 ? 0.7 : 0.3), 0, 2, h);
    dart(c, w * m, h * 0.34, h * 0.23, way > 0 ? 0 : Math.PI, SLATE); type(c, 'Elevator', w * m, h * 0.8, w * 0.26, h * 0.27, '#fff', 'center');
  });
  const post = plats.map((p) => S.cell(80, 146, (c, w, h) => {
    c.fillStyle = SLATE; c.fillRect(0, 0, w, h); type(c, name[0], w / 2, h * 0.3, w, h * 0.46, '#fff', 'center'); type(c, name, w / 2, h * 0.6, w - 8, h * 0.13, '#fff', 'center');
    const to = p.lo !== undefined ? ['to Kimball', 'to Linden'] : ['to the Loop', 'to the Loop'];
    [BROWNS, PURPLE].forEach((k, i) => { c.fillStyle = k; c.fillRect(3, h * (0.69 + 0.15 * i), w - 6, h * 0.13); type(c, to[i], w / 2, h * (0.762 + 0.15 * i), w - 12, h * 0.1, '#fff', 'center'); });
  }));
  const out = [0, Math.PI].map((a) => S.cell(150, 44, (c, w, h) => { c.fillStyle = '#15181a'; c.fillRect(0, 0, w, h); type(c, 'Out', a ? w * 0.68 : w * 0.32, h * 0.54, w * 0.5, h * 0.66, '#fff', 'center'); dart(c, a ? w * 0.24 : w * 0.76, h * 0.5, h * 0.3, a, '#15181a'); }));
  const exit = S.cell(100, 44, (c, w, h) => { c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, w, h); type(c, 'EXIT', w / 2, h * 0.55, w * 0.86, h * 0.78, '#c0282b', 'center', DISPLAY, 800); });
  const lift = S.cell(170, 44, (c, w, h) => { c.fillStyle = '#2f78b7'; c.fillRect(0, 0, w, h); type(c, 'Elevator', w * 0.44, h * 0.55, w * 0.66, h * 0.62, '#fff', 'center'); dart(c, w * 0.87, h * 0.5, h * 0.27, -Math.PI / 2, '#2f78b7'); });
  const front = S.cell(330, 128, (c, w, h) => { c.fillStyle = '#efece4'; c.fillRect(0, 0, w, h); c.fillStyle = '#33211a'; c.fillRect(0, 0, w, h * 0.56); type(c, name, w * 0.05, h * 0.31, w * 0.7, h * 0.4, '#fff'); for (const [i, k] of [BROWNS, PURPLE].entries()) { c.fillStyle = k; c.fillRect(w * (0.84 + 0.07 * i), 0, w * 0.05, h * 0.56); c.fillStyle = '#fff'; c.fillRect(w * (0.83 + 0.07 * i), 0, w * 0.01, h * 0.56); } type(c, 'Brown, Purple Lines', w * 0.95, h * 0.79, w * 0.8, h * 0.22, '#26292b', 'right'); });
  const all = { plain: board(0), left: board(-1), right: board(1), post, out, exit, lift, front };
  drawn.set(S, all);
  return all;
}

/** Name board on the line of the railing between two pipes, read from both sides. `s` is the way out at the back. */
export function board(B: LakeKit, S: Sheet, inner: Box, outer: Box, x: number, y: number, z: number, s: number, w = 3.3, low = 1.62) {
  const h = 0.56, t = 0.035;
  S.hang(inner, x, y + low + h / 2, z - s * t, 0, -s, w, h); S.hang(outer, x, y + low + h / 2, z + s * t, 0, s, w, h);
  B.fine(() => { for (const k of [low - 0.06, low + h + 0.06]) B.draw.tube([[x - w / 2 - 0.1, y + k, z], [x + w / 2 + 0.1, y + k, z]], [0.055, 0.055], 6, GALV); B.draw.box(x, y + low + h / 2, z, w, h, t * 2 - 0.02, 0x33383c, 0, 'tb'); });
}

// ------------------------------------------------------------- furniture ----
/** Loudspeaker on a lamp post, turned down to the platform. */
const speaker = (D: Shape, y: number) => D.tube([[0, y + 0.03, 0.1], [0, y - 0.05, 0.36]], [0.085, 0.125], 5, IRONY);

/** Diversey's lamp: a bell on a gooseneck at the top of a galvanised post. `s` points to the tracks. */
export function gooseneck(B: LakeKit, x: number, y: number, z: number, s: number) {
  const c = 0.64;
  B.slim(() => B.stamp('post', (D) => D.cyl(0, 0, 0, 2.78, 0.055, 0.055, 5, GALV, 0, false), x, y, z, s));
  B.fine(() => B.stamp('dot', (D) => { D.cyl(0, c, 2.98, 3.36, 0.24, 0.04, 4, IRONY, 0, false); D.cyl(0, 0, 2.76, 3.66, 0.066, 0.066, 4, IRONY, 0, false); }, x, y, z, s)); // all there is of it from afar, hidden inside the rest
  B.tiny(() => B.stamp('bell', (D) => {
    const q = (d: number, h: number) => [0, h, d];
    D.cyl(0, 0, 2.76, 3.68, 0.074, 0.074, 6, IRONY, 0, false); D.cyl(0, 0, 3.66, 3.9, 0.1, 0.01, 6, IRONY, 0, false); D.cyl(0, 0, 2.72, 2.78, 0.1, 0.1, 6, IRONY, 0, false); disc(D, 0, 2.72, 0, 0.1, 6, IRONY);
    D.cyl(0, c, 3.2, 3.4, 0.115, 0.05, 6, IRONY, 0, false); D.cyl(0, c, 2.95, 3.2, 0.3, 0.125, 8, IRONY, 0, false); disc(D, 0, 2.945, c, 0.3, 8, 0x595e62); disc(D, 0, 2.925, c, 0.2, 6, 0xfaf3e2, M.LAMP);
    D.tube([q(0.05, 2.87), q(0.2, 2.94), q(0.21, 3.48), q(0.28, 3.67), q(0.43, 3.76), q(0.58, 3.67), q(0.64, 3.36)], Array(7).fill(0.03), 3, IRONY, 0, false);
    speaker(D, 2.42);
  }, x, y, z, s));
  B.post(x, z, 0.07, y, y + 3.7);
}
/** Wellington's lamp: a flat hood on a tall square post. */
export function hooded(B: LakeKit, x: number, y: number, z: number, s: number) {
  B.slim(() => B.stamp('post', (D) => D.beam([0, 0, 0], [0, 3.86, 0], 0.11, GALV), x, y, z, s));
  B.fine(() => B.stamp('hood', (D) => D.tube([[0, 3.5, 0.02], [0, 3.53, 0.16], [0, 3.52, 0.42], [0, 3.44, 0.74]], [[0.05, 0.05], [0.12, 0.075], [0.16, 0.07], [0.11, 0.025]], 6, 0x555c61), x, y, z, s));
  B.tiny(() => B.stamp('light', (D) => { D.quad([-0.1, 3.432, 0.24], [0.1, 3.432, 0.24], [0.08, 3.405, 0.7], [-0.08, 3.405, 0.7], 0xfaf3e2, M.LAMP); speaker(D, 2.9); D.box(0, 3.87, 0, 0.15, 0.05, 0.15, GALV); }, x, y, z, s));
  B.post(x, z, 0.08, y, y + 3.8);
}

/** White litter bin of upright slats with a dished rim and a domed lid. */
export function litter(B: LakeKit, x: number, y: number, z: number) {
  const W = 0xeceeea, n = 18;
  B.slim(() => B.stamp('bin', (D) => D.cyl(0, 0, 0.04, 0.82, 0.2, 0.21, 8, 0x454b4f, 0, false), x, y, z));
  B.fine(() => B.stamp('slats', (D) => {
    const q = (a: number, r: number, h: number) => [Math.cos(a) * r, h, Math.sin(a) * r];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, d = 0.12; D.quad(q(a + d, 0.25, 0.05), q(a - d, 0.25, 0.05), q(a - d, 0.265, 0.82), q(a + d, 0.265, 0.82), W); }
    D.cyl(0, 0, 0, 0.08, 0.265, 0.265, 9, W, 0, false); D.cyl(0, 0, 0.78, 0.93, 0.265, 0.34, 9, W); D.cyl(0, 0, 0.93, 1.03, 0.24, 0.09, 9, W);
  }, x, y, z));
  B.post(x, z, 0.28, y, y + 1);
}

/** Bench without a back along x: slatted seats with armrests on a steel box. */
export function seat(B: LakeKit, x: number, y: number, z: number, color: number, w = 1.9) {
  const D = B.draw, steel = 0x8f979a;
  B.slim(() => { D.box(x, y + 0.2, z, w - 0.2, 0.4, 0.32, steel, 0, 'tb'); D.box(x, y + 0.42, z, w + 0.04, 0.05, 0.5, steel); });
  B.fine(() => {
    for (let i = 0; i < 3; i++) for (const e of [-0.12, 0.12]) D.box(x + ((i - 1) * w) / 3, y + 0.46, z + e, w / 3 - 0.05, 0.035, 0.21, color, 0, 'b');
    for (const e of [-w / 6, w / 6]) { D.beam([x + e, y + 0.45, z - 0.2], [x + e, y + 0.66, z - 0.17], 0.045, steel); D.beam([x + e, y + 0.45, z + 0.2], [x + e, y + 0.66, z + 0.17], 0.045, steel); D.beam([x + e, y + 0.66, z - 0.2], [x + e, y + 0.66, z + 0.2], 0.05, steel); }
  });
  B.block([[x - w / 2, z - 0.25], [x + w / 2, z - 0.25], [x + w / 2, z + 0.25], [x - w / 2, z + 0.25]], y, y + 0.6);
}

/** Steel frame with the line map and a poster in it. `d` is the way it faces along z. */
export function info(B: LakeKit, S: Sheet, map: Box, x: number, y: number, z: number, d: number) {
  const D = B.draw, steel = 0xa4abad;
  B.slim(() => { for (const e of [-0.72, 0.72]) D.box(x + e, y + 1.02, z, 0.1, 2.04, 0.1, steel); D.box(x, y + 1.3, z, 1.36, 1.46, 0.06, steel); }); S.hang(map, x - d * 0.3, y + 1.22, z + d * 0.035, 0, d, 0.74, 0.84);
  B.fine(() => { D.box(x, y + 1.82, z + d * 0.035, 1.2, 0.16, 0.02, 0x7d8588); D.box(x + d * 0.4, y + 1.22, z + d * 0.035, 0.5, 0.84, 0.02, 0xf2efe6); D.box(x + d * 0.4, y + 1.46, z + d * 0.045, 0.42, 0.24, 0.02, 0x4f86b0); for (let i = 0; i < 4; i++) D.box(x + d * 0.4, y + 1.24 - i * 0.09, z + d * 0.045, 0.4, 0.03, 0.02, 0x9aa0a2); });
  B.block([[x - 0.77, z - 0.06], [x + 0.77, z - 0.06], [x + 0.77, z + 0.06], [x - 0.77, z + 0.06]], y, y + 2);
}

/** Frame between two points, `h` high, with mesh in it: walls of windbreaks and stairs. Heights are of the floor at both ends. */
export function screen(B: LakeKit, a: number[], b: number[], h0: number, h1: number, o: { posts?: number; mid?: boolean; hard?: boolean } = {}) {
  const D = B.draw, { posts = 1, mid = true, hard = true } = o, p = (f: number, y: number) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + y, a[2] + (b[2] - a[2]) * f];
  B.slim(() => { for (let i = 0; i <= posts; i++) D.beam(p(i / posts, h0), p(i / posts, h1), 0.075, GALV); });
  B.fine(() => { for (const y of [h0 + 0.05, h1 - 0.04, ...(mid ? [(h0 + h1) / 2] : [])]) D.beam(p(0, y), p(1, y), 0.06, GALV); D.quad(p(0, h0), p(1, h0), p(1, h1), p(0, h1), PALE, M.MESH, true); });
  if (hard) B.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) + h0 - 0.1, Math.max(a[1], b[1]) + h1);
}

/** Cage over a stair: mesh between posts up to a sloped roof, or `open` where a canopy covers it. `path` is the middle of the floor from the foot to the head. */
export function cage(B: LakeKit, path: number[][], w: number, h = 2.5, open = false) {
  const D = B.draw, hw = w / 2 + 0.07;
  for (let i = 0; i + 1 < path.length; i++) {
    const a = path[i], b = path[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]), ux = (b[0] - a[0]) / l, uz = (b[2] - a[2]) / l, q = (p: number[], k: number, y: number) => [p[0] - uz * k, p[1] + y, p[2] + ux * k];
    for (const s of [1, -1]) { screen(B, q(a, s * hw, 0), q(b, s * hw, 0), 1.0, h, { posts: Math.max(1, Math.round(l / 1.9)), mid: false }); // A deep steel channel along the roof on either side.
      for (const e of [hw + 0.08, hw - 0.02]) { const [u, v] = s * (e - hw) > 0 ? [a, b] : [b, a]; D.quad(q(u, s * e, h - 0.16), q(v, s * e, h - 0.16), q(v, s * e, h + 0.13), q(u, s * e, h + 0.13), GALV); } D.quad(q(a, s > 0 ? hw - 0.02 : -hw - 0.08, h - 0.16), q(b, s > 0 ? hw - 0.02 : -hw - 0.08, h - 0.16), q(b, s > 0 ? hw + 0.08 : -hw + 0.02, h - 0.16), q(a, s > 0 ? hw + 0.08 : -hw + 0.02, h - 0.16), GALV); }
    if (open) { const e = hw + 0.085; D.beam(q(b, -hw, h - 0.02), q(b, hw, h - 0.02), 0.12, GALV); D.quad(q(b, -e, h - 0.165), q(b, e, h - 0.165), q(b, e, h + 0.135), q(b, -e, h + 0.135), GALV, 0, true); } // a plate across that ends the channels
    else roof(B, [q(a, -hw - 0.14, h + 0.14), q(b, -hw - 0.14, h + 0.14), q(b, hw + 0.14, h + 0.14), q(a, hw + 0.14, h + 0.14)], PALE, M.CORRUGATED, 0xa9b0b2, 0.07, true);
  }
}

// ------------------------------------------------------------- big steel ----
/** Canopy with a ridge and hipped ends on one row of dark columns, with thin trusses under a pale ceiling. `near` is how far the eaves
 *  by the track stay behind the platform edge, `far` gives the ones at the back. */
export function gable(B: LakeKit, st: Station, p: Plat, [x0, x1]: [number, number], o: { near: number; far: (x: number) => number; eave: number; rise: number; bay: number; shift?: number; col?: number; gutter?: number; free?: (x: number) => boolean }) {
  const D = B.draw, s = p.lo !== undefined ? 1 : -1, n = Math.max(2, Math.round((x1 - x0) / o.bay)), d = (x1 - x0) / n, { eave, rise, shift = 0, col = 0.2, gutter = 0xb3b9ba } = o;
  const cut = (x: number) => { const r = rear(st, p, x), a = r.e + s * o.near, b = o.far(x), m = (a + b) / 2; return { a: [x, r.y + eave, a], b: [x, r.y + eave, b], m: [x, r.y + eave + rise, m], y: r.y }; };
  const hip = Math.min(d * 0.8, Math.abs(cut(x0).b[2] - cut(x0).a[2]) * 0.42), top = (x: number) => cut(Math.min(x1 - hip, Math.max(x0 + hip, x))).m, X = Array.from({ length: n + 1 }, (_, i) => x0 + d * i);
  for (let i = 0; i < n; i++) { const A = cut(X[i]), E = cut(X[i + 1]), m = top(X[i]), k = top(X[i + 1]); roof(B, [A.a, E.a, k, m], SILVER, 0); roof(B, [A.b, m, k, E.b], SILVER, 0); }
  for (const x of [x0, x1]) { const A = cut(x), m = top(x); roof(B, x === x0 ? [A.b, A.a, m, m] : [A.a, A.b, m, m], SILVER, 0); }
  B.tiny(() => {
    // Standing seams from the eaves up.
    const seam = (a: number[], b: number[], w: number, ux: number, uz: number) => { const q = [[a[0] - ux * w, a[1] + 0.02, a[2] - uz * w], [a[0] + ux * w, a[1] + 0.02, a[2] + uz * w], [b[0] + ux * w, b[1] + 0.02, b[2] + uz * w], [b[0] - ux * w, b[1] + 0.02, b[2] - uz * w]], up = (q[2][2] - q[0][2]) * (q[3][0] - q[1][0]) - (q[2][0] - q[0][0]) * (q[3][2] - q[1][2]) > 0; if (up) D.quad(q[0], q[1], q[2], q[3], 0xa3abad); else D.quad(q[3], q[2], q[1], q[0], 0xa3abad); };
    for (let x = x0 + 0.4; x < x1 - 0.2; x += 0.46) { const c = cut(x), f = Math.min(1, (x - x0) / hip, (x1 - x) / hip), up = (e: number[]) => e.map((v, i) => v + (c.m[i] - v) * f); for (const e of [c.a, c.b]) { const t = up(e), q = (w: number[], k: number) => [w[0] + k * 0.02, w[1] - 0.078, w[2]]; seam(e, t, 0.025, 1, 0); if (e === c.a === s > 0) D.quad(q(e, -1), q(e, 1), q(t, 1), q(t, -1), 0xbcc4c6); else D.quad(q(e, 1), q(e, -1), q(t, -1), q(t, 1), 0xbcc4c6); } }
    for (const x of [x0, x1]) { const c = cut(x), m = top(x), k = 6; for (let i = 1; i < k; i++) { const z = c.a[2] + ((c.b[2] - c.a[2]) * i) / k, f = 1 - Math.abs(i / k - 0.5) * 2; seam([x, c.a[1], z], [x + (m[0] - x) * f, c.a[1] + rise * f, z], 0.025, 0, 1); } }
  });
  B.fine(() => {
    // Gutters and a cap on the ridge.
    for (let i = 0; i < n; i++) { const A = cut(X[i]), E = cut(X[i + 1]); for (const [u, v] of [[A.a, E.a], [E.b, A.b]]) { const e = s * (u === A.a ? -0.03 : 0.03), g = (q: number[], y: number) => [q[0], q[1] + y, q[2] + e]; D.quad(g(u, -0.2), g(v, -0.2), g(v, 0.03), g(u, 0.03), gutter, 0, true); } const m = top(X[i]), k = top(X[i + 1]); D.beam([m[0], m[1] + 0.03, m[2]], [k[0], k[1] + 0.03, k[2]], 0.12, gutter); }
    for (const x of [x0, x1]) { const c = cut(x), e = x === x0 ? -0.03 : 0.03, g = (q: number[], y: number) => [q[0] + e, q[1] + y, q[2]]; D.quad(g(c.a, -0.2), g(c.b, -0.2), g(c.b, 0.03), g(c.a, 0.03), gutter, 0, true); }
  });
  // Columns with curved brackets, a truss across at each of them and one along the ridge.
  const at: { x: number; z: number; y: number; h: number }[] = [];
  X.forEach((v, i) => {
    const x = i === 0 ? v + hip : i === n ? v - hip : v, c = cut(x), z = c.m[2] + s * shift, y = c.y, tie = y + eave - 0.13, f = Math.min(1, (x - x0) / hip, (x1 - x) / hip), up = rise * f - 0.05, half = Math.abs(c.b[2] - c.m[2]), at0 = (q: number[], k: number, h: number) => [x, tie + h, q[2] + (c.m[2] - q[2]) * k];
    at.push({ x, z, y, h: up * (1 - Math.abs(shift) / half) });
    if (o.free && !o.free(x)) return;
    D.box(x, y + (eave + 0.1) / 2, z, col, eave + 0.1, col, BROWN, 0, 'tb'); B.post(x, z, col * 0.6 + 0.02, y, y + eave);
    B.tiny(() => {
      D.box(x, y + 0.03, z, col + 0.14, 0.06, col + 0.14, 0x2f2522, 0, 'b');
      D.beam(at0(c.a, 0.02, 0), at0(c.b, 0.02, 0), 0.1, BROWN); for (const q of [c.a, c.b]) { D.beam(at0(q, 0.03, 0.02), at0(q, 1, up), 0.08, BROWN); D.beam(at0(q, 0.5, 0), at0(q, 0.5, up * 0.5), 0.05, BROWN); D.beam(at0(q, 0.5, 0), at0(q, 1, up - 0.03), 0.05, BROWN); } D.beam([x, tie, z], [x, tie + up * (1 - Math.abs(shift) / half), z], 0.1, BROWN);
      for (const e of [1, -1]) { const R = Math.min(0.9, Math.abs((e * s > 0 ? c.b[2] : c.a[2]) - z) - 0.1), arc = [0, 1, 2, 3].map((j) => { const t = (j / 3) * (Math.PI / 2); return [x, tie - R + Math.sin(t) * R, z + e * (R - Math.cos(t) * R + col / 2 - 0.02)]; }); for (let j = 0; j < 3; j++) D.beam(arc[j], arc[j + 1], 0.075, BROWN); }
    });
  });
  for (let i = 0; i < n; i++) {
    const a = at[i], b = at[i + 1], y = a.y + eave - 0.13, h = Math.min(a.h, b.h) - 0.04, f = (t: number, u: number) => [a.x + (b.x - a.x) * t, y + u, a.z + (b.z - a.z) * t], k = 4;
    B.fine(() => { const c = cut((a.x + b.x) / 2); D.box(c.a[0], c.y + eave - 0.24, c.a[2] + (a.z - c.a[2]) * 0.42, 1.3, 0.09, 0.2, 0xfbf5e6, M.LAMP, 't'); });
    B.tiny(() => {
      D.beam(f(0, 0), f(1, 0), 0.09, BROWN); D.beam(f(0, h), f(1, h), 0.07, BROWN);
      for (let j = 0; j < k; j++) D.beam(f(j / k, j % 2 ? h : 0), f((j + 1) / k, j % 2 ? 0 : h), 0.045, BROWN);
    });
  }
}

/** White plate girder and cross-beams below the back of a platform, where it spans a street. */
export function girder(B: LakeKit, st: Station, p: Plat, xa: number, xb: number, deep = 1.0) {
  const D = B.draw, n = Math.max(1, Math.round((xb - xa) / 4)), at = (f: number) => { const x = xa + (xb - xa) * f, r = rear(st, p, x); return [x, r.y - 0.4, r.z - r.s * 0.1]; };
  for (let i = 0; i < n; i++) {
    const a = at(i / n), b = at((i + 1) / n), q = (c: number[], y: number, z = 0) => [c[0], c[1] + y, c[2] + z];
    for (const z of [0.05, -0.05]) { const [u, v] = z > 0 ? [a, b] : [b, a]; D.quad(q(u, -deep, z), q(v, -deep, z), q(v, 0, z), q(u, 0, z), WHITE); }
    for (const y of [-deep, -0.03]) { D.quad(q(a, y, 0.17), q(b, y, 0.17), q(b, y, -0.17), q(a, y, -0.17), WHITE); D.quad(q(a, y, -0.17), q(b, y, -0.17), q(b, y, 0.17), q(a, y, 0.17), 0xc9c9c0); }
    B.fine(() => { for (let j = 0; j < 3; j++) { const f = (i + (j + 0.5) / 3) / n, c = at(f); D.box(c[0], c[1] - deep / 2, c[2], 0.05, deep, 0.24, 0xd3d3ca, 0, 'tb'); } });
  }
}

/** White panels under the edge by the track, as wide as a door, seen from the other platform. */
export function apron(B: LakeKit, st: Station, p: Plat) {
  const D = B.draw, w = 2.15;
  B.fine(() => { for (let x = p.from + 0.3; x + w < p.to; x += w) { const a = rear(st, p, x + 0.05), b = rear(st, p, x + w - 0.05), q = (r: typeof a, X: number, y: number) => [X, r.y - y, r.e + r.s * 0.28], [u, v] = a.s > 0 ? [q(b, x + w - 0.05, 1), q(a, x + 0.05, 1)] : [q(a, x + 0.05, 1), q(b, x + w - 0.05, 1)]; D.quad(u, v, [v[0], v[1] + 0.58, v[2]], [u[0], u[1] + 0.58, u[2]], 0xd9d9d1); } });
}

/** Edge of the boards over a white channel along the back of a platform, where the common part shows a concrete face. */
export function rim(B: LakeKit, st: Station, p: Plat) {
  const D = B.draw, X = [p.from, ...(p.back ?? []).map((q) => q[0]), ...Array.from({ length: 21 }, (_, i) => -60 + i * 6), p.to].filter((x) => x >= p.from && x <= p.to).sort((a, b) => a - b).filter((x, i, l) => !i || x - l[i - 1] > 0.02);
  B.fine(() => { for (let i = 0; i + 1 < X.length; i++) {
    const s = p.lo !== undefined ? 1 : -1, k = s > 0 ? 1 : 0, za = st.span(p, X[i], 1)[k] + s * 0.03, zb = st.span(p, X[i + 1], -1)[k] + s * 0.03, y = st.height(p, X[i], za), h = st.height(p, X[i + 1], zb), q = (t: number, u: number) => { const a = [X[i], y - t, za], b = [X[i + 1], h - t, zb], c = [X[i + 1], h - u, zb], d = [X[i], y - u, za]; return s > 0 ? [a, b, c, d] : [b, a, d, c]; };
    for (const [t, u, c] of [[0.13, 0, 0x9a6b48], [0.46, 0.13, WHITE]] as const) { const v = q(t, u); D.quad(v[0], v[1], v[2], v[3], c); }
    const [, , c, d] = q(0, 0), n = (v: number[]) => [v[0], v[1], v[2] - s * 0.05]; D.quad(d, c, n(c), n(d), 0x9a6b48);
  } });
}

/** Brick box around a bed, corners cut off, with a stone rim. Low enough to sit on, too wide to step over. */
export function planter(B: LakeKit, [x0, x1, z0, z1]: Box, y: number, h: number, green = 0) {
  const D = B.draw, c = 0.2, ring = (e: number): [number, number][] => [[x0 + c - e, z0 - e], [x1 - c + e, z0 - e], [x1 + e, z0 + c - e], [x1 + e, z1 - c + e], [x1 - c + e, z1 + e], [x0 + c - e, z1 + e], [x0 - e, z1 - c + e], [x0 - e, z0 + c - e]], R = ring(0), O = ring(0.05), I = ring(-0.2);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8, v = (q: [number, number], t: number) => [q[0], y + t, q[1]];
    D.quad(v(R[j], -0.3), v(R[i], -0.3), v(R[i], h - 0.1), v(R[j], h - 0.1), BRICK, M.BRICK); D.quad(v(O[j], h - 0.14), v(O[i], h - 0.14), v(O[i], h), v(O[j], h), LIME);
    D.quad(v(O[i], h), v(I[i], h), v(I[j], h), v(O[j], h), LIME, M.CONCRETE); D.quad(v(I[i], h - 0.12), v(I[j], h - 0.12), v(I[j], h), v(I[i], h), 0xb2a894);
  }
  D.box((x0 + x1) / 2, y + h - 0.13, (z0 + z1) / 2, x1 - x0 - 0.36, 0.04, z1 - z0 - 0.36, SOIL, 0, 'b');
  // Leaves in low tufts, the same ones every time.
  const n = Math.round((x1 - x0 - 0.5) * (z1 - z0 - 0.5) * green), long = z1 - z0 > x1 - x0;
  B.tiny(() => { for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, g = 0.5 + 0.34 * Math.sin(i * 2.4), x = long ? x0 + 0.3 + (x1 - x0 - 0.6) * g : x0 + 0.35 + (x1 - x0 - 0.7) * f, z = long ? z0 + 0.35 + (z1 - z0 - 0.7) * f : z0 + 0.3 + (z1 - z0 - 0.6) * g, r = 0.17 + 0.05 * Math.sin(i * 5.1); D.ball(x, y + h - 0.06, z, r, r * 0.95, r, 5, i % 3 ? 0x4f7a3a : 0x64913f, M.FOLIAGE, -0.2, 1); } });
  B.block(R, y - 0.4, y + h);
}

/** Double door of a lift in a steel frame, with the call button beside it. */
export function liftDoor(D: Shape, P: Side, u: number, y: number) {
  plate(D, P, u - 0.72, u + 0.72, y, y + 2.32, 0.03, 0x7f878a); plate(D, P, u - 0.58, u - 0.01, y, y + 2.14, 0.045, 0xb4babb); plate(D, P, u + 0.01, u + 0.58, y, y + 2.14, 0.045, 0xb4babb);
  plate(D, P, u + 0.84, u + 1.0, y + 0.95, y + 1.3, 0.04, 0x9aa1a3); line(D, P, u + 0.89, u + 0.95, y + 1.08, y + 1.14, 0.045, 0xffd9a0, M.LIT); line(D, P, u - 0.2, u + 0.2, y + 2.19, y + 2.28, 0.036, 0xffb63d, M.LIT);
}
