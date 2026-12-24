import * as THREE from 'three';
import { DISPLAY, M } from '../../../game/art';
import { Builder } from '../../../game/builder';
import type { Game } from '../../../game/game';
import type { Built } from '../../../game/sites';
import { lambert, propMaterial, U } from '../../../render/materials';
import { geometry } from '../../../render/models';
import { Shape } from '../../../world/build/shape';
import { turned, turnedRing } from '../../shows/furniture';
import { Prints, tone, type Print } from '../../shows/kit';
import type { Group } from '../data';
import { needed, type Block } from '../shade';
import type { Gate, P2, Yard } from './plan';

const { min, max, hypot, ceil } = Math;

// ------------------------------------------------------------------ materials --
/** Where the player is, and what may be in front of them in the picture: 0 everything, 1 no wind screens, 2 nothing at all. Then the way the view goes along the ground, and how far it is to the player. */
const CUT = { uWho: { value: new THREE.Vector4() }, uSight: { value: new THREE.Vector3(0, 1, 0) } };
/** Seen from behind, whoever stands inside a fence would be hidden by it. At tennis the picture is always taken from there. `cloth` says in GLSL what is a wind screen. */
function open<T extends THREE.Material>(m: T, cloth = 'false'): T {
  const was = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.customProgramCacheKey = () => `${key}-open`;
  m.onBeforeCompile = (s, r) => {
    was.call(m, s, r);
    Object.assign(s.uniforms, CUT);
    s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform vec4 uWho;\nuniform vec3 uSight;\nvoid main() {
      if (uWho.w > 1.5 ? dot(vWP.xz - cameraPosition.xz, uSight.xy) < uSight.z : uWho.w > 0.5 && ${cloth} && dot(cameraPosition - vWP, vWN) * dot(uWho.xyz - vWP, vWN) < 0.0) discard;`);
  };
  return m;
}
const STUFF = open(propMaterial(), `int(vCol.a * 255.0 + 0.5) == ${M.FABRIC}`);
/** Chain-link: wires close up, an even veil as soon as they are finer than the pixels. The shared one is drawn in loose dots from afar, and a ball in front of those is hard to see. */
const WIRE = open(lambert({
  name: 'fencing',
  vHead: 'attribute vec4 pcol;\nvarying vec3 vCol;\nvarying vec2 vQ;',
  vBegin: 'vCol = pcol.rgb; { vec2 t = normalize(vec2(-normal.z, normal.x) + vec2(1e-5, 0.0)), q = vec2(dot(position.xz, t), position.y) / 0.085; vQ = vec2(q.x + q.y, q.x - q.y); }',
  fHead: 'varying vec3 vCol;\nvarying vec2 vQ;\nfloat cord(float x, float th, float px) { float f = abs(fract(x + 0.5) - 0.5); return clamp((0.5 * th - f) / px + 0.5, 0.0, 1.0) * min(1.0, th * 1.3 / px); }',
  color: `float px = max(max(fwidth(vQ.x), fwidth(vQ.y)), 1e-4), a = mix(max(cord(vQ.x, 0.085, px), cord(vQ.y, 0.085, px)), 0.21, smoothstep(0.22, 0.6, px));
    if (a < 0.02) discard;
    diffuseColor = vec4(weathered(pow(vCol, vec3(2.2)), n, w, 0.0), a);`,
}, { transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }));

/** Worked out right before something is drawn. A picture that does not look at the player keeps everything. */
const watch = (g: Game): THREE.Object3D['onBeforeRender'] => (_r, _s, cam) => {
  const e = cam.matrixWorld.elements, P = g.player, t = g.act?.title, x = -e[8], y = -e[9], z = -e[10], l = hypot(x, z) || 1e-3, dx = P.x - e[12], dy = P.y + 1.4 - e[13], dz = P.z - e[14], d = hypot(dx, dy, dz);
  CUT.uWho.value.set(P.x, P.y + 1.4, P.z, t === 'Tennis' || t === 'Pickleball' ? 2 : d < 12 && dx * x + dy * y + dz * z > 0.93 * d ? 1 : 0);
  CUT.uSight.value.set(x / l, z / l, (dx * x + dz * z) / l - 0.28);
};

// ----------------------------------------------------------------- what is there --
export const WOOD = 0xa9794b, POLE = 0x26332e, STEEL = 0x9ba0a2, IRON = 0x2b2f31, PAPER = '#f4f1e6', INK = '#22352d';
/** In the cold the balls are orange, as in tennis.ts. */
export const cold = () => U.uSnow.value > 0.05 || U.uLeaf.value < 0.25;

/** A place to sit, in the world: where the feet are, the way one looks and how high the seat is. */
export interface Seat { x: number; y: number; z: number; yaw: number; h: number; title: string; /** What the prompt says. */ label?: string; leave?: string; /** Runs once somebody sits. */ then?: () => void }

/** Colours of a fence. */
export interface Dress { pole: number; wire: number; cloth: number }

/** Lettering that fills a box around (x, y). It is painted at one size and scaled: every new size of a font costs a browser a millisecond or more, and a place has six. */
export function letters(c: CanvasRenderingContext2D, s: string, x: number, y: number, w: number, high: number, fill: string, weight = 800) {
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill; c.font = `${weight} 48px ${DISPLAY}`;
  const k = min(high / 48, w / (c.measureText(s).width || 1));
  c.translate(x, y + k * 2.2); c.scale(k, k); c.fillText(s, 0, 0); c.restore();
}

/** Several shapes in one, one after the other. */
function join(S: Shape[]) {
  const G = S.map((q) => q.done()), sum = (f: (g: (typeof G)[number]) => number) => G.reduce((n, g) => n + f(g), 0), v = sum((g) => g.pos.length) / 3, pos = new Float32Array(v * 3), nrm = new Int8Array(v * 4), col = new Uint8Array(v * 4), n = sum((g) => g.idx.length), idx = v < 65536 ? new Uint16Array(n) : new Uint32Array(n);
  let o = 0, k = 0;
  for (const g of G) { pos.set(g.pos, o * 3); nrm.set(g.nrm, o * 4); col.set(g.col, o * 4); for (let i = 0; i < g.idx.length; i++) idx[k++] = g.idx[i] + o; o += g.pos.length / 3; }
  return geometry({ pos, nrm, col, idx });
}

/** A piece of ground beside courts that is being built: a Builder in the frame of a court, u along it and v to the right, that also makes chain-link and signs. What is in `draw`
 *  throws a shadow, what is in `bare` does not. */
export class Plot extends Builder {
  readonly bare = new Shape();
  readonly wire = new Shape();
  readonly art: Prints;
  /** Height over the builder's own, at u and v. */
  readonly h: (u: number, v: number) => number;
  readonly seats: Seat[] = [];
  private dark: Block[] = [];

  constructor(readonly g: Game, readonly title: string, f: { x: number; z: number; a: number }, y: number, h: (u: number, v: number) => number, sheet: [number, number]) { super(f.x, y, f.z, f.a); this.h = h; this.art = new Prints(...sheet); }

  private done = 0;
  /** What was drawn since the last mark stands within r metres of a place and is so high: only the shadow map that needs it gets it. */
  mark(u: number, v: number, r: number, high: number) { const to = this.draw.idx.n, [x, y, z] = this.world(u, this.h(u, v), v); if (to > this.done) this.dark.push({ from: this.done, to, x, y, z, r, h: high }); this.done = to; }

  /** On the ground around courts: the height of their paving, or of the ground where there is none. */
  static on(g: Game, title: string, q: Group, f: { x: number; z: number; a: number }, sheet: [number, number]) {
    const near = q.courts.reduce((p, c) => (hypot(p.x - f.x, p.z - f.z) < hypot(c.x - f.x, c.z - f.z) ? p : c)), y = near.y(0, 0), c = Math.cos(f.a), s = Math.sin(f.a);
    return new Plot(g, title, f, y, (u, v) => { const x = f.x + u * c + v * s, z = f.z - u * s + v * c, o = q.courts.find((k) => !k.off(x, z)); return (o ? o.at(x, z) : g.world.surface(x, z).y) - y; }, sheet);
  }

  /** All that was made, as few things as possible: solid parts, chain-link, signs. */
  finish(o: Omit<Built, 'root'> & { extra?: THREE.Object3D[] } = {}): Built & { seats: Seat[] } {
    const { extra = [], ...rest } = o, all: THREE.Mesh[] = [], before = watch(this.g);
    this.mark(0, 0, 45, 6); // whatever has no mark of its own
    { // Fences and furniture in one, those that throw a shadow last.
      const n = this.bare.idx.n, m = new THREE.Mesh(join([this.bare, this.draw]), STUFF), G = m.geometry, dark = this.dark;
      m.castShadow = m.receiveShadow = true;
      m.onBeforeShadow = (_r, _o, eye, map) => { const [a, b] = needed(dark, eye, map); G.setDrawRange(n + a, b - a); };
      m.onAfterShadow = () => { G.setDrawRange(0, Infinity); };
      all.push(m);
    }
    if (this.wire.v) { const m = new THREE.Mesh(geometry(this.wire.done()), WIRE); m.receiveShadow = true; m.renderOrder = 5; all.push(m); }
    const s = this.art.mesh(); if (s.geometry.index!.count) { open(s.material as THREE.Material); all.push(s); } else s.geometry.dispose();
    for (const m of all) m.onBeforeRender = before;
    const root = new THREE.Group();
    root.add(...all, ...extra); root.position.set(this.x, this.y, this.z); root.rotation.y = this.a;
    return { root, solids: this.solids, floors: this.floors, seats: this.seats, ...rest };
  }

  // -------------------------------------------------------------------- fences --
  private posts: P2[] = [];
  /** Post of a fence, unless one stands there already. */
  private pole(u: number, v: number, high: number, r: number, color: number) {
    if (this.posts.some(([a, b]) => hypot(a - u, b - v) < 0.2)) return;
    this.posts.push([u, v]);
    const y = this.h(u, v);
    this.bare.cyl(u, v, y - 0.12, y + high, r, r, 6, color);
  }

  /** The fence of a yard: chain-link with posts and a rail along the top, wind screens, gates that stand open. `masts` are lamps in its line: they do for posts. */
  enclose(y: Yard, look: Dress, masts: P2[] = []) {
    const D = this.bare, H = y.high, rail = 0.05;
    for (const r of y.runs) {
      const L = hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]), du = (r.b[0] - r.a[0]) / L, dv = (r.b[1] - r.a[1]) / L, p = (d: number, off = 0): P2 => [r.a[0] + du * d - dv * off, r.a[1] + dv * d + du * off], gates = r.gates ?? [], lamps: number[] = [];
      for (const [u, v] of masts) { const d = (u - r.a[0]) * du + (v - r.a[1]) * dv, [a, b] = p(d); if (d > 0.5 && d < L - 0.5 && hypot(a - u, b - v) < 0.35) lamps.push(d); }
      // Fixed places first, then posts evenly in between.
      const fix = [0, L, ...gates.flatMap((q) => [q[0], q[1]]), ...lamps].sort((a, b) => a - b), at: number[] = [];
      fix.forEach((d, i) => { at.push(d); const e = fix[i + 1]; if (e === undefined || gates.some((q) => q[0] === d)) return; const n = max(1, ceil((e - d) / 3.75)); for (let k = 1; k < n; k++) at.push(d + ((e - d) * k) / n); });
      at.forEach((d, i) => {
        const [u, v] = p(d), e = this.h(u, v), end = d === 0 || d === L || gates.some((q) => q[0] === d || q[1] === d);
        if (!lamps.includes(d)) this.pole(u, v, H, end ? 0.062 : 0.046, look.pole);
        if (i === at.length - 1) return;
        const f = at[i + 1], [s, t] = p(f), E = this.h(s, t), way = gates.some((q) => q[0] === d), lo = way ? 2.25 : 0.05;
        this.wire.quad([u, e + lo, v], [s, E + lo, t], [s, E + H, t], [u, e + H, v], look.wire);
        D.beam([u, e + H - 0.02, v], [s, E + H - 0.02, t], rail, look.pole);
        if (way) { D.beam([u, e + lo, v], [s, E + lo, t], rail, look.pole); this.post(u, v, 0.06, e - 0.3, e + H); this.post(s, t, 0.06, E - 0.3, E + H); return; }
        this.fence(u, v, s, t, min(e, E) - 0.3, max(e, E) + H);
        // The screen hangs on the inner side, tied to the posts, and sags a little in between.
        const cloth = (r.cloth ?? []).map(([a, b]): P2 => [max(a, d), min(b, f)]).filter(([a, b]) => b - a > 0.3 && !gates.some((q) => q[0] < b && q[1] > a));
        if (!cloth.some(([a, b]) => b - a > f - d - 0.1)) D.beam([u, e + 0.08, v], [s, E + 0.08, t], 0.04, look.pole);
        for (const [a, b] of cloth) {
          for (const k of [0, 1]) {
            const q = [a, (a + b) / 2, b], hang = (j: number, up: number) => { const [m, n] = p(q[j], 0.055 + (j === 1 ? 0.03 : 0)); return [m, e + ((E - e) * (q[j] - d)) / (f - d) + up - (j === 1 && up > 1 ? 0.035 : 0), n]; };
            this.draw.quad(hang(k, 0.1), hang(k + 1, 0.1), hang(k + 1, 1.96), hang(k, 1.96), look.cloth, M.FABRIC, true); this.draw.quad(hang(k, 1.96), hang(k + 1, 1.96), hang(k + 1, 2.05), hang(k, 2.05), tone(look.cloth, 0.72), M.FABRIC, true);
          }
          this.mark(...p((a + b) / 2), 2.2, 2.1);
        }
      });
      for (const q of gates) this.leaf(q, p, look);
    }
    return this;
  }

  /** The wing of a gate, swung in and nearly back against the fence. */
  private leaf([f, t, s]: Gate, p: (d: number, off?: number) => P2, look: Dress) {
    const w = t - f - 0.14;
    const [u, v] = p(s < 0 ? f : t, 0.08), [a, b] = p((s < 0 ? f : t) + s * w * 0.95, 0.08 + w * 0.3), y = this.h(u, v), Y = max(y, this.h(a, b)), D = this.bare, q = (k: number, up: number) => [u + (a - u) * k, Y + up, v + (b - v) * k];
    for (const [m, n] of [[q(0, 0.12), q(0, 2.15)], [q(1, 0.12), q(1, 2.15)], [q(0, 0.12), q(1, 0.12)], [q(0, 2.13), q(1, 2.13)], [q(0, 0.14), q(1, 2.1)]]) D.beam(m, n, 0.042, look.pole);
    this.wire.quad(q(0, 0.12), q(1, 0.12), q(1, 2.13), q(0, 2.13), look.wire);
    this.fence(u, v, a, b, y - 0.3, Y + 2.15);
  }

  /** A plate of wood or tin that carries a print, facing the way (nu, nv). Its middle is at a height over the ground. */
  plate(s: Print, u: number, v: number, up: number, w: number, high: number, nu: number, nv: number, back = 0xf4f1e6) {
    const D = this.bare, y = this.h(u, v) + up, ru = nv, rv = -nu, c = (x: number, z: number, o: number) => [u + ru * x + nu * o, y + z, v + rv * x + nv * o], a = w / 2, b = high / 2;
    D.quad(c(-a, -b, 0.012), c(a, -b, 0.012), c(a, b, 0.012), c(-a, b, 0.012), back); D.quad(c(a, -b, -0.012), c(-a, -b, -0.012), c(-a, b, -0.012), c(a, b, -0.012), tone(back, 0.7));
    for (const [x, z, X, Z] of [[-a, -b, a, -b], [a, -b, a, b], [a, b, -a, b], [-a, b, -a, -b]]) D.quad(c(x, z, -0.012), c(X, Z, -0.012), c(X, Z, 0.012), c(x, z, 0.012), tone(back, 0.8));
    this.art.quad(s, c(-a, -b, 0.02), c(a, -b, 0.02), c(a, b, 0.02), c(-a, b, 0.02));
  }
  /** Lettering on a sheet: a big line and one or two small ones. */
  text(w: number, high: number, big: string, small: string[] = [], bg = PAPER, fg = INK) {
    return this.art.paint(w, high, (c, W, H) => { c.fillStyle = bg; c.fillRect(-4, -4, W + 8, H + 8); const k = small.length ? 0.5 : 0.86; letters(c, big, W / 2, H * (small.length ? 0.3 : 0.5), W * 0.88, H * k, fg); small.forEach((s, i) => letters(c, s, W / 2, H * (0.66 + 0.2 * i), W * 0.88, H * 0.17, fg, 600)); });
  }

  // ----------------------------------------------------------------- furniture --
  /** Somebody can sit here with the feet at a height, looking the way (du, dv). */
  seat(u: number, v: number, y: number, du: number, dv: number, h: number, more: Partial<Seat> = {}) { const [x, Y, z] = this.world(u, y, v); this.seats.push({ x, y: Y, z, yaw: this.yaw(du, dv), h, title: this.title, ...more }); }

  /** Park bench without a back, along the way `a` turns. One sits on it looking to its right. */
  bench(u: number, v: number, a: number, len = 1.8, wood = WOOD) {
    const D = this.draw, y = this.h(u, v), e = len / 2 - 0.28;
    turned(D, u, y, v, a, () => {
      for (const k of [-0.13, 0, 0.13]) D.box(0, 0.44, k, len, 0.036, 0.115, wood, M.BOARDS);
      for (const s of [-e, e]) { D.box(s, 0.4, 0, 0.055, 0.045, 0.36, POLE); for (const k of [-0.14, 0.14]) D.box(s, 0.19, k, 0.05, 0.42, 0.05, POLE, 0, 'tb'); }
    });
    this.block(turnedRing(u, v, a, len / 2, 0.2), y - 0.2, y + 0.46); this.mark(u, v, 1.2, 0.5);
    for (const k of [-0.42, 0.42]) this.seat(u + Math.cos(a) * k, v - Math.sin(a) * k, y, Math.sin(a), Math.cos(a), 0.44);
    return y + 0.458;
  }

  /** A wire basket on legs, full of balls. */
  basket(u: number, v: number, a: number) {
    const D = this.draw, y = this.h(u, v), ball = cold() ? 0xf07a2a : 0xd6e64a, wire = 0x565d61, w = 0.185, d = 0.15, lo = 0.42, hi = 0.7;
    turned(D, u, y, v, a, () => {
      for (const h of [lo, hi]) for (const s of [1, -1]) { D.beam([-w, h, s * d], [w, h, s * d], 0.012, wire); D.beam([s * w, h, -d], [s * w, h, d], 0.012, wire); }
      for (let i = 0; i <= 4; i++) for (const s of [1, -1]) D.beam([-w + (w * i) / 2, lo, s * d], [-w + (w * i) / 2, hi, s * d], 0.007, wire);
      for (const k of [-0.05, 0.05]) for (const s of [1, -1]) D.beam([s * w, lo, k], [s * w, hi, k], 0.007, wire);
      D.box(0, lo, 0, w * 1.98, 0.012, d * 1.98, wire);
      for (const s of [1, -1]) D.tube([[-0.17, 0, s * 0.18], [-0.13, hi, s * (d + 0.012)], [-0.09, hi + 0.05, s * (d + 0.012)], [0.09, hi + 0.05, s * (d + 0.012)], [0.13, hi, s * (d + 0.012)], [0.17, 0, s * 0.18]], Array(6).fill(0.0085), 4, STEEL, M.GLOSS, false);
      for (let l = 0; l < 4; l++) for (let k = 0; k < 12; k++) { const i = k % 4, j = Math.floor(k / 4); if (l < 3 && j === 1 && (i === 1 || i === 2)) continue; D.ball((i - 1.5) * 0.09 + (l % 2) * 0.012, lo + 0.042 + l * 0.055, (j - 1) * 0.096 - (l % 2) * 0.01, 0.036, 0.036, 0.036, 5, ball); }
    });
    this.post(u, v, 0.2, y - 0.3, y + 0.75); this.mark(u, v, 0.6, 0.8);
  }

  bottle(u: number, y: number, v: number, color: number) { const D = this.draw; D.cyl(u, v, y, y + 0.185, 0.035, 0.035, 8, color, M.GLOSS); D.cyl(u, v, y + 0.185, y + 0.225, 0.022, 0.021, 6, 0xf3f1ea); }
  /** A folded towel or shirt. */
  towel(u: number, y: number, v: number, a: number, color: number) { const D = this.draw; turned(D, u, y, v, a, () => { D.box(0, 0.02, 0, 0.3, 0.04, 0.21, color, M.FABRIC, 'b'); D.box(0.05, 0.042, 0, 0.05, 0.008, 0.212, 0xf4f1ea, M.FABRIC, 'b'); }); }
}

/** Beam with its ends closed, for whatever ends in the open. */
export function bar(D: Shape, a: number[], b: number[], w: number, color: number, m = 0) {
  D.beam(a, b, w, color, m);
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]) || 1, [x, y, z] = d.map((q) => q / l), f = hypot(x, z), s = f < 0.05 ? [1, 0, 0] : [-z / f, 0, x / f], t = [s[1] * z - s[2] * y, s[2] * x - s[0] * z, s[0] * y - s[1] * x];
  for (const [p, k] of [[a, 1], [b, -1]] as const) { const c = (i: number, j: number) => [0, 1, 2].map((e) => p[e] + ((s[e] * i + t[e] * j) * w) / 2); D.quad(c(-k, -1), c(k, -1), c(k, 1), c(-k, 1), color, m); }
}

/** Draw something in a turned frame that stands on the ground. */
export const at = (B: Plot, u: number, v: number, a: number, f: (D: Shape) => void) => turned(B.draw, u, B.h(u, v), v, a, () => f(B.draw));
