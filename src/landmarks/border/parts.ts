import { M } from '../../game/art';
import type { Folk, Mode, Person } from '../../render/people';
import { folk, WEAR } from '../../render/people';
import type { Draw, Kit, Place } from '../exteriors/kit';
import type { Bit } from './loose';

export const ORANGE = 0xee6a1c, WHITE = 0xefeee8, STEEL = 0x70767b, DARK = 0x2c2f33, YELLOW = 0xe5a51d, DIRT = 0x86694a, TAR = 0x2d2e33, CONC = 0xb8b4aa, WOOD = 0xb98d5c, RUST = 0x8a5236;
/** Prop colour code of an amber lamp that blinks, each in its own time. */
export const FLASH = 14;

/** What a stretch of road works collects besides its solid shapes: loose cones and drums, and the crew. */
export interface Haul { bits: Bit[]; crew: (Partial<Person> & { x: number; y: number; z: number; night?: boolean })[]; rnd: () => number }

/** One work zone or fence, in a frame with its origin on the line: +x points back into the city, toward whoever comes along the street,
 *  +z to their left, and everything behind the barricades has a negative x. Things are placed with `put` and drawn from there. */
export class Zone {
  private at = [0, 0, 0, 0];
  constructor(readonly k: Kit, readonly p: Place, readonly h: Haul, /** Sideways drift of the street for each metre outward. */ readonly skew = 0, /** Stands on what is highest there: a bridge or the tracks. */ private up = false) {}
  get S() { return this.k.S; }
  rnd(a = 0, b = 1) { return a + (b - a) * this.h.rnd(); }
  pick<T>(l: readonly T[]) { return l[Math.floor(this.h.rnd() * l.length)]; }
  /** Sideways position in the street at a depth. */
  z(x: number, z: number) { return z + -x * this.skew; }
  under(x: number, z: number) { return this.low(x, this.z(x, z)); }
  private low(x: number, z: number) { if (!this.up) return this.p.under(x, z); const [X, , Z] = this.p.world(x, 0, z); return this.k.g.world.floor(X, Z, 1e4).y - this.p.y; }
  /** Set the drawing frame down on the ground, turned by `a`. */
  put(x: number, z: number, a = 0, lift = 0) { const w = this.z(x, z), y = this.low(x, w) + lift; this.at = [x, y, w, a]; this.p.frame(x, y, w, a); return this; }
  bump(x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) { this.p.bump(x0, x1, z0, z1, y0, y1); return this; }
  /** Artwork in the drawing frame, facing its +x turned by `a`. */
  face(w: number, h: number, draw: Draw, x: number, y: number, z: number, a = 0, o: { key?: string; px?: number; cut?: boolean; lean?: number } = {}) {
    const [X, Y, Z, A] = this.at, c = Math.cos(A), s = Math.sin(A);
    this.p.board(w, h, draw, X + c * x + s * z, Y + y, Z - s * x + c * z, { a: A + a, ...o });
    return this;
  }
  private out(x: number, z: number): [number, number, number] { const w = this.z(x, z); return this.p.world(x, this.low(x, w), w); }

  drum(x: number, z: number) { const [X, Y, Z] = this.out(x, z); this.h.bits.push({ kind: 1, x: X, y: Y, z: Z, a: this.rnd(0, 6) }); return this; }
  cone(x: number, z: number, fallen = false) { const [X, Y, Z] = this.out(x, z); this.h.bits.push({ kind: 0, x: X, y: Y, z: Z, a: this.rnd(0, 6), fallen }); return this; }
  /** Somebody of the crew, facing a direction of this frame: 0 looks at the city, positive turns left. */
  man(x: number, z: number, a: number, mode: Mode, o: { night?: boolean; folk?: Folk; lift?: number; solid?: boolean } = {}) {
    const [X, Y, Z] = this.out(x, z), dir = this.p.a + a, f = o.folk ?? { ...folk(this.h.rnd), wear: WEAR.vest | WEAR.cap | (this.rnd() < 0.25 ? WEAR.longHair : 0), accent: this.rnd() < 0.8 ? 0xe8641f : 0xb9cf2e };
    this.h.crew.push({ x: X, y: Y + (o.lift ?? 0), z: Z, yaw: dir - Math.PI / 2, mode, folk: f, scale: this.rnd(0.94, 1.06), night: o.night });
    if (o.solid !== false) this.p.post(x, this.z(x, z), 0.26, this.under(x, z), this.under(x, z) + 1.7);
    return this;
  }

  // ----------------------------------------------------------- barricades --
  /** Three striped boards, 1.5 m high: too high to jump. `w` metres wide. */
  barricade(x: number, z: number, w = 2.4, o: { a?: number; lamps?: number; text?: Draw; key?: string; low?: boolean } = {}) {
    const S = this.put(x, z, o.a ?? 0).S, e = w / 2 - 0.25, rows = o.low ? [0.85] : [0.5, 0.92, 1.34];
    for (const y of rows) {
      S.box(0, y, 0, 0.03, 0.2, w, WHITE);
      const n = Math.round(w / 0.4), d = w / n;
      for (let i = 0; i < n; i++) for (const s of [1, -1]) { const u = -w / 2 + d * i, q = (k: number, h: number) => [s * 0.019, y + h, u + k]; const a = q(d * 0.5, -0.1), b = q(d, -0.1), c = q(d * 0.5, 0.1), f = q(0, 0.1); if (s < 0) S.quad(a, b, c, f, ORANGE); else S.quad(b, a, f, c, ORANGE); }
    }
    const top = rows[rows.length - 1] + 0.12;
    for (const s of [1, -1]) { S.box(-0.04, top / 2, s * e, 0.05, top, 0.05, STEEL, 0, 'b'); S.box(0, 0.035, s * e, 1.25, 0.07, 0.07, STEEL, 0, 'b'); S.ball(0.42, 0.12, s * e, 0.2, 0.09, 0.15, 6, 0xa39678); }
    const lamps = o.lamps ?? 2;
    for (const s of lamps > 1 ? [1, -1] : lamps ? [1] : []) this.flasher(-0.04, top, s * e);
    if (o.text) { S.box(0.03, 1.12, 0, 0.02, 0.76, 1.5, STEEL); this.face(1.5, 0.76, o.text, 0.045, 1.12, 0, 0, { key: o.key }); }
    return this.bump(-0.12, 0.12, -w / 2, w / 2, 0, o.low ? 1 : 1.56);
  }
  /** A lamp on a yellow battery box, in the drawing frame. */
  flasher(x: number, y: number, z: number) { const S = this.S; S.box(x, y + 0.08, z, 0.12, 0.16, 0.16, 0xe3b21c); S.cylZ(x, y + 0.27, z, 0.085, 0.07, 8, 0xffa51f, FLASH); return this; }
  /** Concrete barrier with sloped feet. */
  jersey(x: number, z: number, n = 1, a = 0) {
    const S = this.put(x, z, a).S;
    for (let i = 0; i < n; i++) {
      const c = (i - (n - 1) / 2) * 3.05, P = [[0.3, 0], [0.3, 0.08], [0.17, 0.32], [0.08, 0.82]], k = i % 3 === 1 ? 0xaeaaa0 : CONC, z0 = c - 1.5, z1 = c + 1.5;
      for (let j = 0; j < 3; j++) for (const s of [1, -1]) { const [p, q] = [P[j], P[j + 1]], A = [s * p[0], p[1], z1], B = [s * p[0], p[1], z0], D = [s * q[0], q[1], z0], E = [s * q[0], q[1], z1]; if (s > 0) S.quad(A, B, D, E, k, M.CONCRETE); else S.quad(B, A, E, D, k, M.CONCRETE); }
      S.quad([-0.08, 0.82, z1], [0.08, 0.82, z1], [0.08, 0.82, z0], [-0.08, 0.82, z0], k);
      for (const s of [1, -1]) { const e = s > 0 ? z1 : z0, l = P.map((p) => [-p[0], p[1], e]), r = P.map((p) => [p[0], p[1], e]); for (let j = 0; j < 3; j++) if (s > 0) S.quad(l[j], r[j], r[j + 1], l[j + 1], k); else S.quad(r[j], l[j], l[j + 1], r[j + 1], k); }
      if (i % 2 === 0) S.box(0.13, 0.62, c, 0.03, 0.08, 0.1, ORANGE);
    }
    return this.bump(-0.22, 0.22, -n * 1.525, n * 1.525, 0, 0.82);
  }
  /** Orange sign on its corner, on a pair of sprung legs, or `w` by `h` metres of anything else on two posts. */
  sign(x: number, z: number, draw: Draw, o: { a?: number; w?: number; h?: number; y?: number; key?: string } = {}) {
    const a = o.a ?? 0, w = o.w ?? 1.25, h = o.h ?? w, y = o.y ?? (o.w ? 1.25 + h / 2 : 1.42), S = this.put(x, z, a).S;
    if (!o.w) {
      const r = w / 2; S.quad([-0.02, y - r, 0], [-0.02, y, -r], [-0.02, y + r, 0], [-0.02, y, r], 0x9aa0a3, 0, true);
      S.beam([-0.05, 0.12, 0], [-0.05, y + r * 0.6, 0], 0.05, STEEL); for (const s of [1, -1]) { S.beam([-0.05, 0.4, 0], [0.45, 0.02, s * 0.5], 0.04, STEEL); S.beam([-0.05, 0.4, 0], [-0.5, 0.02, s * 0.5], 0.04, STEEL); }
      this.face(w, w, draw, 0.01, y, 0, 0, { key: o.key, cut: true });
      if (this.rnd() < 0.5) this.flasher(-0.05, y + r * 0.92, 0);
      this.bump(-0.1, 0.1, -0.35, 0.35, 0, y + r);
    } else {
      S.box(-0.02, y, 0, 0.03, h, w, 0x9aa0a3); this.face(w, h, draw, 0.01, y, 0, 0, { key: o.key });
      for (const s of w > 1 ? [1, -1] : [0]) { S.box(-0.06, (y + h / 2) / 2, s * w * 0.36, 0.06, y + h / 2, 0.06, w > 1.9 ? WOOD : STEEL, 0, 'b'); if (w > 1.9) S.beam([-0.08, y, s * w * 0.36], [-0.9, 0, s * w * 0.36], 0.05, WOOD); else S.box(0, 0.03, s * w * 0.36, 0.7, 0.06, 0.06, STEEL); }
      this.bump(-0.12, 0.06, -w / 2, w / 2, 0, y + h / 2);
    }
    return this;
  }

  // -------------------------------------------------------------- fences --
  /** A fence along the line from z0 to z1. It follows the ground and stands `x` metres in. */
  fence(kind: 'chain' | 'screen' | 'hoard' | 'iron' | 'wood' | 'hedge' | 'brick' | 'snow', z0: number, z1: number, o: { x?: number; art?: Draw[]; color?: number } = {}) {
    const p = this.p.frame(), S = this.k.S, T = this.k.T, X = o.x ?? 0, l = z1 - z0, pitch = { chain: 3, screen: 3, hoard: 4.88, iron: 2.4, wood: 2.4, hedge: 3, brick: 4, snow: 2.4 }[kind], n = Math.max(1, Math.round(l / pitch)), d = l / n, H = { chain: 1.9, screen: 1.9, hoard: 2.44, iron: 1.55, wood: 1.85, hedge: 1.5, brick: 2.1, snow: 1.15 }[kind];
    for (let i = 0; i <= n; i++) {
      const z = z0 + d * i, y = p.under(X, z), last = i === n, w = last ? z : z + d, v = last ? y : p.under(X, w), q = (Z: number, h: number, x = X) => [x, y + ((v - y) * (Z - z)) / d + h, Z];
      if (kind === 'chain' || kind === 'screen') { S.cyl(X, z, y - 0.05, y + H, 0.032, 0.032, 5, 0x8e969b); S.box(X, y + 0.05, z, 0.5, 0.1, 0.24, CONC); }
      if (kind === 'snow') S.box(X, y + 0.6, z, 0.05, 1.3, 0.05, 0x3d6b4a, 0, 'b');
      if (kind === 'wood') S.box(X - 0.06, y + 0.95, z, 0.1, 1.9, 0.1, 0x8a6a48, 0, 'b');
      if (kind === 'brick') { S.box(X, y + H / 2 + 0.05, z, 0.5, H + 0.3, 0.5, o.color ?? 0x8c4b38, M.BRICK, 'b'); S.box(X, y + H + 0.24, z, 0.62, 0.1, 0.62, 0xc9c0ad); }
      if (kind === 'iron') { S.box(X, y + 0.82, z, 0.08, 1.66, 0.08, 0x23272a, 0, 'b'); S.ball(X, y + 1.72, z, 0.06, 0.07, 0.06, 5, 0x23272a); }
      if (last) break;
      if (kind === 'chain' || kind === 'screen') {
        S.beam(q(z, H - 0.03), q(w, H - 0.03), 0.04, 0x8e969b); S.beam(q(z, 0.16), q(w, 0.16), 0.03, 0x8e969b);
        if (kind === 'chain') T.quad(q(z, 0.12), q(w, 0.12), q(w, H), q(z, H), 0xa9b0b4, M.CHAINLINK); else T.quad(q(z, 0.14), q(w, 0.14), q(w, H - 0.05), q(z, H - 0.05), o.color ?? 0x2f5b43, M.FABRIC);
      } else if (kind === 'snow') { for (let r = 0; r < 4; r++) for (const s of [1, -1]) { const h = 0.18 + r * 0.26, a = q(z, h, X + s * 0.012), b = q(w, h, X + s * 0.012), c = q(w, h + 0.17, X + s * 0.012), e = q(z, h + 0.17, X + s * 0.012); if (s < 0) S.quad(a, b, c, e, 0xf0742a); else S.quad(b, a, e, c, 0xf0742a); } }
      else if (kind === 'hoard') {
        S.quad(q(w, 0.03, X + 0.03), q(z, 0.03, X + 0.03), q(z, H, X + 0.03), q(w, H, X + 0.03), WOOD, M.BOARDS); S.quad(q(z, 0.03, X - 0.03), q(w, 0.03, X - 0.03), q(w, H, X - 0.03), q(z, H, X - 0.03), WOOD, M.BOARDS); S.quad(q(z, H, X - 0.03), q(w, H, X - 0.03), q(w, H, X + 0.03), q(z, H, X + 0.03), 0x9b744a);
        for (const u of [0.05, 0.5, 0.95]) { const g = q(z + d * u, 0); S.beam([X - 0.06, g[1], g[2]], [X - 0.06, g[1] + H, g[2]], 0.08, 0x9b744a); S.beam([X - 0.08, g[1] + 1.7, g[2]], [X - 1.1, g[1], g[2]], 0.07, 0x9b744a); }
        const art = o.art?.[i % o.art.length];
        if (art) { const m = q(z + d / 2, 0), sl = Math.abs(v - y); this.p.board(d - 0.04, H - 0.08 - sl, art, X + 0.045, m[1] + H / 2 + 0.03, m[2], { px: 40, key: `h${ART.indexOf(art) < 0 ? ART.push(art) - 1 : ART.indexOf(art)}` }); }
      } else if (kind === 'wood') { S.quad(q(w, 0.06, X), q(z, 0.06, X), q(z, H, X), q(w, H, X), o.color ?? 0xa47d55, M.BOARDS); S.quad(q(z, 0.06, X - 0.03), q(w, 0.06, X - 0.03), q(w, H, X - 0.03), q(z, H, X - 0.03), o.color ?? 0xa47d55, M.BOARDS); S.beam(q(z, H, X - 0.015), q(w, H, X - 0.015), 0.07, 0x8a6a48); }
      else if (kind === 'hedge') { const y0 = Math.min(y, v); S.box(X, y0 + H / 2, (z + w) / 2, 0.9 + 0.12 * (i % 2), H + 0.12 * ((i * 7) % 3), d + 0.05, i % 2 ? 0x4b7a3e : 0x537f43, M.FOLIAGE, 'b'); }
      else if (kind === 'brick') { const y0 = Math.min(y, v) - 0.1; S.box(X, y0 + H / 2, (z + w) / 2, 0.3, H, d, o.color ?? 0x8c4b38, M.BRICK, 'b'); S.box(X, y0 + H + 0.04, (z + w) / 2, 0.42, 0.09, d, 0xc9c0ad); }
      else if (kind === 'iron') { for (const h of [0.2, 1.32]) S.beam(q(z, h), q(w, h), 0.04, 0x23272a); const m = Math.round(d / 0.17); for (let r = 1; r < m; r++) { const e = q(z + (d * r) / m, 0); S.box(X, e[1] + 0.79, e[2], 0.022, 1.45, 0.022, 0x23272a, 0, 'tb'); } }
      const t = kind === 'hedge' ? 0.45 : kind === 'brick' ? 0.16 : 0.06;
      this.p.block([[X - t, z], [X + t, z], [X + t, w], [X - t, w]], Math.min(y, v) - 0.4, Math.max(y, v) + H);
    }
    return this;
  }

  // ------------------------------------------------------------- ground --
  /** Something flat that follows the street: fresh tar, mud, a painted patch. */
  drape(x0: number, x1: number, z0: number, z1: number, color: number, code = 0, lift = 0.03) {
    const p = this.p.frame(), S = this.k.S, nx = Math.max(1, Math.round((x1 - x0) / 2.5)), nz = Math.max(1, Math.round((z1 - z0) / 2.5)), q = (i: number, j: number) => { const x = x0 + ((x1 - x0) * i) / nx, z = this.z(x, z0 + ((z1 - z0) * j) / nz); return [x, p.under(x, z) + lift, z]; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) S.quad(q(i, j + 1), q(i + 1, j + 1), q(i + 1, j), q(i, j), color, code);
    return this;
  }
  plate(x: number, z: number, l = 2.4, w = 1.5, a = 0) { this.put(x, z, a).S.box(0, 0.02, 0, l, 0.05, w, 0x5b534c, 0, 'b'); return this; }
  /** Heap of dirt, sand or gravel. */
  heap(x: number, z: number, r: number, color = DIRT, h = r * 0.62) {
    const S = this.put(x, z, this.rnd(0, 6)).S, n = 9;
    S.cyl(0, 0, -0.1, h * 0.62, r, r * 0.5, n, color, 0, false); S.cyl(0, 0, h * 0.62, h, r * 0.5, r * 0.12, n, color);
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4; S.ball(Math.cos(a) * r * 1.02, 0.03, Math.sin(a) * r * 1.02, 0.12 + 0.07 * (i % 3), 0.1, 0.13, 5, color); }
    this.p.post(x, this.z(x, z), r * 0.66, this.under(x, z) - 0.2, this.under(x, z) + h * 0.8);
    return this;
  }
  /** The dig: steel sheets round a dark hole, with a ladder out of it. */
  pit(x: number, z: number, l: number, w: number, a = 0) {
    const S = this.put(x, z, a).S, h = 0.72, T = 0.12, k = RUST;
    S.quad([-l / 2, 0.05, w / 2], [l / 2, 0.05, w / 2], [l / 2, 0.05, -w / 2], [-l / 2, 0.05, -w / 2], 0x1a1512);
    S.quad([-l * 0.36, 0.06, w * 0.3], [l * 0.3, 0.06, w * 0.34], [l * 0.36, 0.06, -w * 0.28], [-l * 0.3, 0.06, -w * 0.33], 0x0c0a09);
    for (const s of [1, -1]) { S.box(0, h / 2, s * w / 2, l + T, h, T, k, M.CORRUGATED, 'b'); S.box(s * l / 2, h / 2, 0, T, h, w, k, M.CORRUGATED, 'b'); S.box(0, h - 0.12, s * (w / 2 + 0.1), l, 0.14, 0.1, 0x5d4a3e); }
    S.box(0, h + 0.02, 0, 0.16, 0.16, w + 0.3, 0x6b5a4c); if (l > 5) S.box(l * 0.28, h + 0.02, 0, 0.16, 0.16, w + 0.3, 0x6b5a4c);
    for (const s of [0.2, -0.2]) S.beam([-l * 0.3 + s, 0.05, w / 2 - 0.5], [-l * 0.3 + s, 1.75, w / 2 - 0.02], 0.05, YELLOW);
    for (let i = 0; i < 6; i++) { const f = i / 6; S.beam([-l * 0.3 - 0.2, 0.2 + f * 1.6, w / 2 - 0.46 + f * 0.42], [-l * 0.3 + 0.2, 0.2 + f * 1.6, w / 2 - 0.46 + f * 0.42], 0.03, YELLOW); }
    return this.bump(-l / 2 - 0.1, l / 2 + 0.1, -w / 2 - 0.15, w / 2 + 0.15, -0.2, h + 0.05);
  }
  /** Pipes on a pile, their ends open. They lie along x. */
  pipes(x: number, z: number, o: { r?: number; l?: number; n?: number; color?: number; a?: number } = {}) {
    const { r = 0.35, l = 4, n = 3, color = 0x4c8a6b, a = 0 } = o, S = this.put(x, z, a).S;
    for (let row = 0; row < n; row++) for (let i = 0; i < n - row; i++) {
      const c = (i - (n - row - 1) / 2) * r * 2.03, y = r + row * r * 1.76;
      S.tube([[-l / 2, y, c], [l / 2, y, c]], [r, r], 9, color, 0, false);
      for (const d of [1, -1] as const) { S.disc((d * l) / 2, y, c, r, 9, color, 0, d); S.disc(d * (l / 2 + 0.006), y, c, r * 0.8, 9, 0x15130f, 0, d); }
    }
    for (const s of [1, -1]) S.box(0, 0.1, s * (n * r + 0.08), l * 0.8, 0.2, 0.14, WOOD);
    return this.bump(-l / 2, l / 2, -n * r, n * r, 0, r * (2 + (n - 1) * 1.6));
  }
  spool(x: number, z: number, r = 0.75, color = 0xe07b2c, a = this.rnd(0, 3)) { const S = this.put(x, z, a).S; for (const s of [1, -1]) S.cylZ(0, r, s * 0.42, r, 0.07, 14, WOOD); S.cylZ(0, r, 0, r * 0.72, 0.78, 12, color); return this.bump(-r, r, -0.46, 0.46, 0, r * 1.9); }
  shovel(x: number, z: number, a = this.rnd(0, 6)) { const S = this.put(x, z, a).S; S.beam([0, 0.1, 0], [0.1, 1.35, 0], 0.035, WOOD); S.box(0, 0.12, 0, 0.03, 0.3, 0.22, 0x5a6066); return this; }
  tent(x: number, z: number, a = 0) { // over a manhole
    const S = this.put(x, z, a).S, w = 1.1; for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) S.beam([i * w, 0, j * w], [i * w, 1.7, j * w], 0.05, WHITE);
    for (const s of [1, -1]) { S.quad([-w, 1.7, s * w], [w, 1.7, s * w], [0, 2.4, 0], [0, 2.4, 0], ORANGE, 0, true); S.quad([s * w, 1.7, -w], [s * w, 1.7, w], [0, 2.4, 0], [0, 2.4, 0], WHITE, 0, true); S.box(0, 0.5, s * w, w * 2, 0.9, 0.03, s > 0 ? ORANGE : WHITE, M.FABRIC); }
    S.cyl(0, 0, 0.01, 0.05, 0.4, 0.4, 12, 0x111111); return this.bump(-w, w, -w, w, 0, 1.7);
  }

  // ----------------------------------------------------------- machines --
  excavator(x: number, z: number, a = 0, o: { color?: number; dig?: number; turn?: number } = {}) {
    const k = o.color ?? YELLOW, S = this.put(x, z, a).S, t = o.turn ?? 0;
    for (const s of [1, -1]) { S.box(0, 0.42, s * 1.05, 2.6, 0.7, 0.55, DARK); for (const e of [1, -1]) S.cylZ(e * 1.3, 0.42, s * 1.05, 0.36, 0.55, 9, DARK); S.box(0, 0.42, s * 1.34, 2.3, 0.3, 0.02, 0x4a4e52); }
    S.box(0, 0.62, 0, 1.5, 0.4, 1.7, 0x3a3d41); this.bump(-1.7, 1.7, -1.35, 1.35, 0, 0.9);
    this.put(x, z, a + t, 0.86);
    S.box(-0.55, 0.62, 0, 2.7, 0.95, 2.3, k); S.box(-1.75, 0.6, 0, 0.5, 0.85, 2.3, 0x35383c); S.box(-0.9, 1.14, 0.5, 1.5, 0.12, 1.1, 0x35383c); S.cyl(-1.2, 0.5, 1.15, 1.7, 0.06, 0.06, 6, 0x35383c);
    S.box(0.35, 1.2, -0.7, 1.35, 1.65, 0.95, 0x2f3338); S.box(0.37, 1.42, -0.7, 1.38, 0.95, 0.98, 0x1f2a30, M.GLASS); S.box(0.35, 2.05, -0.7, 1.45, 0.08, 1.02, k);
    const d = o.dig ?? 1, b = [0.9, 0.75, 0.25], e = [3.1, 2.85, 0.25], f = [5 + 0.4 * d, 1.3, 0.25], g = [4.6 + 0.4 * d, -0.35 + 0.5 * (1 - d), 0.25];
    S.beam(b, [2.2, 2.4, 0.25], 0.42, k); S.beam([2.1, 2.35, 0.25], e, 0.36, k); S.beam(e, f, 0.3, k); S.beam([1.6, 1.1, 0.25], [2.5, 2.2, 0.25], 0.14, 0xb9bcbf); S.beam([2.6, 2.95, 0.25], [3.9, 2.45, 0.25], 0.12, 0xb9bcbf);
    S.beam(f, g, 0.24, 0x4a4e52); S.box(g[0] - 0.12, g[1] + 0.05, 0.25, 0.75, 0.62, 0.95, 0x54504a); for (let i = 0; i < 4; i++) S.box(g[0] - 0.55, g[1] - 0.22, -0.12 + i * 0.25, 0.22, 0.07, 0.09, 0x8b8880);
    this.p.bump(-2, 1.1, -1.2, 1.2, 0, 2.05); this.p.bump(4 + 0.4 * d, 5.4 + 0.4 * d, -0.3, 0.8, -0.8, 1.2);
    return this;
  }
  roller(x: number, z: number, a = 0, color = YELLOW) {
    const S = this.put(x, z, a).S;
    for (const s of [1, -1]) { S.cylZ(s * 1.35, 0.6, 0, 0.6, 1.62, 16, 0x7b8186); S.box(s * 1.35, 0.98, 0, 0.9, 0.12, 1.84, color); for (const e of [1, -1]) S.box(s * 1.2, 0.74, e * 0.87, 0.7, 0.36, 0.08, color); }
    S.box(0, 0.98, 0, 1.7, 0.6, 1.5, color); S.box(0.05, 1.32, 0, 0.9, 0.1, 1.3, DARK); S.box(-0.25, 1.55, 0, 0.16, 0.55, 0.5, DARK); S.box(0.05, 1.42, 0, 0.5, 0.14, 0.5, DARK); S.beam([0.42, 1.3, 0], [0.55, 1.75, 0], 0.05, DARK); S.cylZ(0.55, 1.78, 0, 0.17, 0.03, 9, DARK);
    for (const [i, j] of [[0.6, 0.65], [0.6, -0.65], [-0.6, 0.65], [-0.6, -0.65]]) S.beam([i, 1.25, j], [i, 2.6, j], 0.05, DARK); S.box(0, 2.63, 0, 1.6, 0.07, 1.6, color); this.flasher(-0.5, 2.66, 0.5);
    return this.bump(-1.95, 1.95, -0.9, 0.9, 0, 1.4);
  }
  /** Site office on wheels. */
  trailer(x: number, z: number, a = 0, o: { text?: Draw; color?: number } = {}) {
    const S = this.put(x, z, a).S, l = 7.2, w = 2.5, k = o.color ?? 0xd9d6cc;
    S.box(0, 1.95, 0, w, 2.5, l, k, M.CORRUGATED); S.box(0, 3.24, 0, w + 0.12, 0.1, l + 0.12, 0x8d9094); S.box(0, 0.6, 0, w - 0.2, 0.22, l, 0x4b4f53);
    for (const s of [0.9, 1.7]) for (const e of [1, -1]) S.box(e * 1.05, 0.36, s, 0.25, 0.7, 0.68, DARK);
    for (const e of [-3.2, 3.2]) S.box(0.6, 0.27, e, 0.4, 0.54, 0.4, CONC);
    const f = w / 2 + 0.02; S.box(f, 1.85, -1.4, 0.05, 2.05, 0.95, 0x6d7478); S.box(f + 0.02, 2.2, -1.4, 0.04, 0.5, 0.5, 0xbfd0d6, M.WINDOW); for (const e of [0.6, 2.5]) { S.box(f, 2.2, e, 0.05, 0.9, 1.25, 0x8d9094); S.box(f + 0.02, 2.2, e, 0.04, 0.76, 1.1, 0xbfd0d6, M.WINDOW); }
    for (let i = 0; i < 3; i++) S.box(f + 0.75 - i * 0.24, 0.13 + i * 0.13, -1.4, 0.3, 0.26 + i * 0.26, 1.1, WOOD, M.BOARDS, 'b'); S.box(-0.6, 3.5, 1.2, 0.8, 0.45, 0.9, 0xb7babc, M.LOUVER);
    if (o.text) { S.box(f, 2.2, -2.75, 0.03, 0.72, 1.12, WHITE); this.face(1.1, 0.7, o.text, f + 0.03, 2.2, -2.75); }
    this.bump(f, f + 0.9, -1.95, -0.85, 0, 0.3); return this.bump(-w / 2, w / 2, -l / 2, l / 2, 0, 3.3);
  }
  toilet(x: number, z: number, a = 0, color = 0x2f78a8) {
    const S = this.put(x, z, a).S; S.box(0, 1.1, 0, 1.1, 2.1, 1.1, color); S.box(0, 0.06, 0, 1.2, 0.12, 1.2, DARK); S.cyl(0, 0, 2.15, 2.4, 0.74, 0.32, 4, 0xe6e7e4); S.box(0.56, 1.05, 0, 0.03, 1.85, 0.84, WHITE); S.box(0.58, 1.05, 0.3, 0.03, 0.1, 0.1, 0xb3202a); for (const s of [1, -1]) S.box(0, 1.85, s * 0.56, 0.7, 0.2, 0.02, DARK, M.LOUVER);
    return this.bump(-0.56, 0.56, -0.56, 0.56, 0, 2.3);
  }
  /** Lamps on a mast, on all night. */
  tower(x: number, z: number, a = 0, h = 6) {
    const S = this.put(x, z, a).S; S.box(0, 0.75, 0, 1.6, 0.8, 1.1, YELLOW); S.box(0, 1.2, 0, 1.4, 0.1, 0.9, DARK); for (const s of [1, -1]) { S.wheel(0, 0.32, s * 0.65, 0.32, 0.2, 10, DARK, 0xaaaaaa); S.beam([0.6, 0.3, s * 0.5], [0.9, 0, s * 1], 0.06, STEEL); }
    S.beam([-0.5, 0.9, 0], [-0.5, h, 0], 0.11, STEEL); S.box(-0.5, h, 0, 0.08, 0.08, 1.7, STEEL); for (const s of [-0.65, -0.22, 0.22, 0.65]) { S.box(-0.44, h + 0.12, s, 0.14, 0.32, 0.36, DARK); S.box(-0.35, h + 0.1, s, 0.04, 0.26, 0.3, 0xfff3d0, M.LAMP); }
    return this.bump(-0.8, 0.8, -0.6, 0.6, 0, 1.3);
  }
  /** A trailer with letters of light, or with an arrow when there is nothing to say. */
  board(x: number, z: number, a = 0, text?: Draw, dir = 1) {
    const S = this.put(x, z, a).S, y = 2.35; S.box(-0.1, 0.62, 0, 1, 0.5, 1.4, 0xd8702a); for (const s of [1, -1]) S.wheel(-0.1, 0.32, s * 0.85, 0.32, 0.2, 10, DARK, 0xaaaaaa); S.beam([-0.1, 0.8, 0], [-0.1, y, 0], 0.12, STEEL); S.beam([-0.5, 0.5, 0], [-1.7, 0.35, 0], 0.09, STEEL);
    if (text) { S.box(0, y, 0, 0.14, 1.5, 2.7, DARK); this.face(2.56, 1.36, text, 0.09, y, 0); } else {
      S.box(0, y, 0, 0.12, 1.15, 2.3, 0x1c1d1f); const dot = (u: number, v: number) => S.box(0.08, y + v, -u * dir, 0.05, 0.12, 0.12, 0xffa51f, FLASH);
      for (let i = -4; i <= 4; i++) dot(i * 0.2, 0); for (const [u, v] of [[0.62, 0.17], [0.62, -0.17], [0.44, 0.33], [0.44, -0.33]]) dot(u, v);
    }
    return this.bump(-0.6, 0.4, -0.95, 0.95, 0, 1).bump(-0.1, 0.1, -1.2, 1.2, 1.6, 3.1);
  }
  /** Box truck, nose along -z. */
  truck(x: number, z: number, a = 0, o: { color?: number; box?: number; text?: Draw } = {}) {
    const S = this.put(x, z, a).S, k = o.color ?? 0xe9e6dc, b = o.box ?? 0xf0eee6;
    S.box(0, 2, 0.9, 2.35, 2.5, 5, b); S.box(0, 0.68, 0.3, 2, 0.16, 6.4, DARK); S.box(0, 1.15, -2.55, 2.1, 0.95, 1.7, k); S.box(0, 1.95, -2.3, 2, 0.75, 1.15, 0x26323a, M.GLASS); S.box(0, 2.36, -2.25, 2.05, 0.1, 1.2, k); S.box(0, 0.62, -3.42, 2.1, 0.26, 0.1, 0x55595d);
    for (const s of [1, -1]) { S.box(s * 0.75, 1.02, -3.41, 0.32, 0.2, 0.03, 0xfff3d0, M.GLOSS); S.box(s * 0.85, 0.9, 3.42, 0.25, 0.16, 0.03, 0xb3202a, M.TAIL); for (const e of [-2.35, 2.2]) { S.tube([[s * 0.8, 0.44, e], [s * 1.12, 0.44, e]], [0.44, 0.44], 11, DARK); S.disc(s * 1.125, 0.44, e, 0.22, 8, 0xb9bcbf, 0, s as 1 | -1); } if (o.text) this.face(3.6, 1.2, o.text, s * 1.19, 2.15, 0.9, s > 0 ? 0 : Math.PI); }
    return this.bump(-1.18, 1.18, -3.45, 3.45, 0, 3.25);
  }
  compressor(x: number, z: number, a = 0) { const S = this.put(x, z, a).S; S.box(0, 0.85, 0, 1.8, 0.85, 1.15, 0xc9b12a); S.box(0, 1.3, 0, 1.6, 0.08, 1, DARK); S.box(0.92, 0.85, 0, 0.03, 0.55, 0.9, DARK, M.LOUVER); for (const s of [1, -1]) S.wheel(0, 0.33, s * 0.68, 0.33, 0.2, 10, DARK, 0xaaaaaa); S.beam([-0.9, 0.5, 0], [-1.9, 0.12, 0], 0.08, STEEL); return this.bump(-0.95, 0.95, -0.75, 0.75, 0, 1.35); }

  // ---------------------------------------------------- things to sit on --
  chair(x: number, z: number, a = 0, color = 0x3f8f7a) { const S = this.put(x, z, a).S; S.box(0, 0.42, 0, 0.46, 0.03, 0.48, color, M.FABRIC); S.quad([-0.23, 0.44, 0.24], [-0.23, 0.44, -0.24], [-0.38, 0.95, -0.24], [-0.38, 0.95, 0.24], color, M.FABRIC, true); for (const s of [1, -1]) { S.beam([0.22, 0, s * 0.25], [-0.25, 0.46, s * 0.25], 0.025, 0xc4c8ca); S.beam([-0.25, 0, s * 0.25], [0.22, 0.46, s * 0.25], 0.025, 0xc4c8ca); S.box(-0.03, 0.62, s * 0.26, 0.42, 0.03, 0.05, 0xc4c8ca); } return this.bump(-0.3, 0.25, -0.28, 0.28, 0, 0.6); }
  kitchen(x: number, z: number, a = 0, color = 0xc9a26c) { const S = this.put(x, z, a).S; S.box(0, 0.46, 0, 0.42, 0.05, 0.42, color); for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) S.box(i * 0.18, 0.22, j * 0.18, 0.04, 0.45, 0.04, color); S.box(-0.19, 0.75, 0, 0.03, 0.22, 0.4, color); for (const j of [1, -1]) S.box(-0.19, 0.68, j * 0.18, 0.04, 0.42, 0.04, color); return this.bump(-0.22, 0.22, -0.22, 0.22, 0, 0.9); }
  crate(x: number, z: number, color = 0x2f63a8, y = 0) { const S = this.put(x, z, this.rnd(0, 3), y).S; S.box(0, 0.15, 0, 0.36, 0.3, 0.36, color, 0, 't'); S.box(0, 0.05, 0, 0.32, 0.02, 0.32, DARK); return y ? this : this.bump(-0.18, 0.18, -0.18, 0.18, 0, 0.3); }
  cooler(x: number, z: number, a = 0) { const S = this.put(x, z, a).S; S.box(0, 0.2, 0, 0.38, 0.36, 0.62, 0xc9352f); S.box(0, 0.42, 0, 0.4, 0.08, 0.64, WHITE); return this; }
  table(x: number, z: number, a = 0) { const S = this.put(x, z, a).S; S.box(0, 0.74, 0, 0.75, 0.05, 1.8, WOOD, M.BOARDS); for (const s of [1, -1]) { S.box(s * 0.68, 0.44, 0, 0.26, 0.04, 1.8, WOOD, M.BOARDS); S.beam([s * 0.75, 0, 0.6], [-s * 0.25, 0.74, 0.6], 0.06, 0x8a6a48); S.beam([s * 0.75, 0, -0.6], [-s * 0.25, 0.74, -0.6], 0.06, 0x8a6a48); } return this.bump(-0.8, 0.8, -0.9, 0.9, 0, 0.78); }
  grill(x: number, z: number) { const S = this.put(x, z).S; for (let i = 0; i < 3; i++) S.beam([Math.cos(i * 2.1) * 0.3, 0, Math.sin(i * 2.1) * 0.3], [0, 0.7, 0], 0.03, STEEL); S.ball(0, 0.82, 0, 0.32, 0.26, 0.32, 10, 0x1f2022, 0, -1, 0.05); S.cyl(0, 0, 0.8, 0.83, 0.3, 0.3, 10, 0x4a4e52); this.p.post(x, this.z(x, z), 0.3, this.under(x, z), this.under(x, z) + 0.85); return this; }
  /** Little flags on a line, sagging between two heights over the street. */
  flags(x: number, z0: number, z1: number, h: number) { const p = this.p.frame(), S = this.k.S, y = p.under(x, this.z(x, 0)), n = Math.round((z1 - z0) / 0.55), q = (i: number) => { const f = i / n; return [x, y + h - Math.sin(f * Math.PI) * 0.5, this.z(x, z0 + (z1 - z0) * f)]; }, P = [0xc9352f, 0xf0b32c, 0x2f7fb0, 0x3f9a62, WHITE]; for (let i = 0; i < n; i++) { const a = q(i), b = q(i + 1); S.beam(a, b, 0.02, DARK); S.quad([a[0], a[1], a[2] + 0.08], [b[0], b[1], b[2] - 0.08], [x, (a[1] + b[1]) / 2 - 0.36, (a[2] + b[2]) / 2], [x, (a[1] + b[1]) / 2 - 0.36, (a[2] + b[2]) / 2], P[i % 5], 0, true); } for (const e of [q(0), q(n)]) { S.beam([x, y, e[2]], [x, y + h + 0.1, e[2]], 0.07, 0x8a6a48); this.p.post(x, e[2], 0.08, y, y + h); } return this; }
}
const ART: Draw[] = [];
