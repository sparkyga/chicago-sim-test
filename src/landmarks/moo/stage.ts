import * as THREE from 'three';
import type { Quad, Stance } from '../../anim/quad';
import type { Fowl } from '../../anim/fowl';
import { DISPLAY, M, paint, solid } from '../../game/art';
import { decalMaterial } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { ruth } from '../ruth/hen';
import { ease } from '../shows/kit';
import { body, far, type KindId } from '../zoo/kinds';
import { DARK, FINE, GONE, Herd, PLAIN } from '../zoo/rig';
import { hangUp, hoof, noise } from './noise';
import { at, CRATE, DAIRY, FLOOR, local, PERCH, SEAT, SOUTH } from './plan';
import type { Who } from './talk';

type P2 = [number, number];
const KIND: Exclude<Who, 'hen'>[] = ['cow', 'pig', 'goat', 'pony'], { min, max, hypot, sin, PI } = Math;
/** Where they stand when nothing is going on: in a row, looking past one. Middle of the body, and how fast each walks there. */
const ROW: Record<Exclude<Who, 'hen'>, [number, number, number]> = { cow: [0.02, -3.55, 1.15], pig: [-0.92, -3.05, 1.05], goat: [-1.68, -2.95, 1.25], pony: [-2.52, -3.35, 1.3] };
/** Round the crate, for cards: place and turn. */
const TABLE: Record<Exclude<Who, 'hen'>, [number, number, number]> = { cow: [0.35, -2.55, PI * 0.88], pig: [-0.42, -1.05, PI * 1.02], goat: [-2.05, -2.35, -0.75], pony: [-1.2, -3.0, SOUTH - 0.05] };
const UP: Partial<Stance> = { hip: 0.75, seat: 1, up: 1, pitch: 0.8, neck: -0.42, hr: 1, hl: 1, hx: 0.34, hy: -0.40 }, DOG: Partial<Stance> = { hip: 0.75, seat: 1, th: 1, neck: 0.2 };

/** What one sees when one opens one's eyes. The last one is only for the end. */
export type Sight = 'cards' | 'ace' | 'paper' | 'window' | 'phone' | 'empty' | 'friends';
export const SIGHTS: Sight[] = ['cards', 'ace', 'paper', 'window', 'phone', 'empty'];
/** Where to look: middle of the picture, how much of it has to be seen, and seconds until they are in their row again. */
export const VIEW: Record<Sight | 'row', { to: [number, number, number]; w: number; h: number; s: number }> = {
  row: { to: [-1.25, 0.82, -2.4], w: 4.6, h: 2.1, s: 0 }, cards: { to: [-1.2, 0.72, -1.7], w: 3.6, h: 1.9, s: 1.15 }, ace: { to: [-1.72, 0.80, -2.0], w: 1.5, h: 1.0, s: 2.1 }, paper: { to: [-1.25, 0.86, -2.0], w: 1.8, h: 1.2, s: 2.0 },
  window: { to: [-2.5, 1.25, -0.5], w: 2.4, h: 2.7, s: 4.6 }, phone: { to: [-0.85, 0.72, -1.1], w: 1.8, h: 1.25, s: 2.3 }, empty: { to: [-1.3, 0.82, -2.4], w: 4.3, h: 2.1, s: 99 }, friends: { to: [-1.2, 0.80, -1.9], w: 3.8, h: 2.0, s: 2.8 },
};

/** One of the four that walk on hooves. */
class Beast4 {
  x = 0; z = 0; a = 0; want: Partial<Stance> = {}; eye: number | null = null; up = 0; path: P2[] = []; face = SOUTH; v = 0; gone = false; private spin = 0; stepAt = 0;
  constructor(readonly id: Exclude<Who, 'hen'>, readonly rig: Quad, private to: (x: number, y: number, z: number, a: number) => void) {}
  put(x: number, z: number, a: number, want: Partial<Stance> = {}) { this.x = x; this.z = z; this.a = this.face = a; this.want = want; this.path = []; this.v = 0; this.rig.want = want; const [X, Y, Z] = at(x, 0, z); this.rig.place(X, Y, Z, a + DAIRY.a, () => FLOOR); this.to(X, Y, Z, a + DAIRY.a); }
  /** Turn from straight ahead at which something is seen, and how far up. */
  look(p: [number, number, number], most = 1.35) { const dx = p[0] - this.x, dz = p[2] - this.z, w = turn(this.a, Math.atan2(-dz, dx)); this.eye = min(most, max(-most, w)); this.up = max(-0.5, min(0.5, Math.atan2(p[1] - HEAD[this.id], hypot(dx, dz)))); }
  update(dt: number) {
    const g = this.path[0]; let to = this.face, push = 0;
    if (g) { const dx = g[0] - this.x, dz = g[1] - this.z, d = hypot(dx, dz), last = this.path.length === 1; if (d < (last ? 0.06 : 0.35)) this.path.shift(); else { to = Math.atan2(-dz, dx); const off = Math.abs(turn(this.a, to)); push = ROW[this.id][2] * (off > 1.1 ? 0.2 : Math.cos(off)) * (last ? min(1, 0.25 + d * 1.6) : 1); } }
    this.v += (push - this.v) * min(1, dt * 5); const w = turn(this.a, to); this.spin += (max(-1.9, min(1.9, w * 3.2)) - this.spin) * min(1, dt * 8); this.a += this.spin * dt;
    // It goes where it looks, and the last bit sideways if it has to.
    this.x += Math.cos(this.a) * this.v * dt; this.z -= sin(this.a) * this.v * dt; if (g && this.path.length === 1) { const d = hypot(g[0] - this.x, g[1] - this.z); if (d < 0.5 && d > 0.01) { const k = min(1, dt * 1.6); this.x += (g[0] - this.x) * k; this.z += (g[1] - this.z) * k; } }
    const [X, Y, Z] = at(this.x, 0, this.z), R = this.rig; R.want = this.want; R.eye = this.eye; R.eyeUp = this.up; R.rate = 6; R.update(dt, X, Y, Z, this.a + DAIRY.a, () => FLOOR); this.to(X, Y, Z, this.a + DAIRY.a);
    if (this.v > 0.2 && (this.stepAt -= dt * this.v) < 0) { this.stepAt = 0.34; hoof(this.id === 'cow' ? 0.55 : this.id === 'pony' ? 0.5 : 0.3); }
  }
}
const HEAD = { cow: 1.4, pig: 0.62, goat: 0.88, pony: 1.25 };
const turn = (a: number, b: number) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };

/** The guests of the barn, what they have been doing, and what they would like one to think. */
export class Stage {
  readonly root = new THREE.Group(); readonly herd: Herd; readonly four = {} as Record<Exclude<Who, 'hen'>, Beast4>;
  now: Sight | 'row' | 'table' = 'row'; t = 0; /** Somebody is on the way in from the passage. */ private coming = false; private all = 0; private said = false;
  private hen: Fowl; private props = new THREE.Group(); private night = new THREE.Group();
  private fans: THREE.Mesh; private ace: THREE.Mesh; private glasses: THREE.Mesh; private paper: THREE.Group; private phone: THREE.Mesh; private receiver: THREE.Mesh; private lantern: THREE.Mesh;
  /** The pig says it, and the cow has heard. */ onmoo: () => void = () => {};
  /** The player's eyes, in the frame of the barn. */ eye: [number, number, number] = [SEAT.x, 1.2, SEAT.z];

  constructor() {
    const R = ruth(), c = at(-1.3, 1, -2);
    this.herd = new Herd([...KIND.map((k) => body(k as KindId, 0).model), R.body.model], c, 9, [...KIND.map((k) => far(k as KindId, 0)), R.far]);
    KIND.forEach((k, i) => { const b = this.herd.beasts[i], B = body(k as KindId, 0), r = B.move(1) as Quad; b.puppet = r.P; this.four[k] = new Beast4(k, r, (x, y, z, a) => { b.x = x; b.y = y; b.z = z; b.a = a; }); });
    const h = this.herd.beasts[4]; this.hen = R.body.move(1.14) as Fowl; h.puppet = this.hen.P; h.size = 1.14;

    // Two bales and a crate with a lantern: only at night.
    const S = new Shape(), bale = (x: number, z: number) => { S.box(x, 0.22, z, 1.05, 0.44, 0.52, 0xd0b45c, M.FABRIC, 'b'); for (const t of [-0.25, 0.25]) S.box(x + t, 0.22, z, 0.025, 0.46, 0.54, 0x8c6b3a, 0, 'b'); }; bale(SEAT.x, SEAT.z); bale(PERCH.x, PERCH.z);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) S.box(CRATE.x, 0.05 + i * 0.1, CRATE.z + s * (CRATE.d / 2 - 0.01), CRATE.w, 0.075, 0.02, 0xa98558, M.BOARDS); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) S.box(CRATE.x + s * (CRATE.w / 2 - 0.01), 0.05 + i * 0.1, CRATE.z, 0.02, 0.075, CRATE.d, 0x9a764a, M.BOARDS);
    for (let i = 0; i < 5; i++) S.box(CRATE.x, CRATE.h - 0.01, CRATE.z - CRATE.d / 2 + 0.056 + i * 0.112, CRATE.w + 0.02, 0.022, 0.104, i % 2 ? 0xb18d5e : 0xa98558, M.BOARDS);
    this.night.add(solid(S)); const L = new Shape(), lx = CRATE.x + 0.31, lz = CRATE.z + 0.17, ly = CRATE.h; L.cyl(lx, lz, ly, ly + 0.035, 0.075, 0.07, 10, 0x3c4a44, M.GLOSS); L.cyl(lx, lz, ly + 0.17, ly + 0.23, 0.07, 0.025, 10, 0x3c4a44, M.GLOSS); L.cyl(lx, lz, ly + 0.035, ly + 0.17, 0.05, 0.045, 10, 0xffd58a, M.LIT, false); L.tube([[lx - 0.07, ly + 0.05, lz], [lx - 0.085, ly + 0.17, lz], [lx, ly + 0.31, lz], [lx + 0.085, ly + 0.17, lz], [lx + 0.07, ly + 0.05, lz]], [0.005, 0.005, 0.005, 0.005, 0.005], 5, 0x59625d, M.GLOSS); this.lantern = solid(L); this.lantern.castShadow = false; this.night.add(this.lantern);

    // Cards in four hands and a heap in the middle.
    const C = new Shape(), card = (x: number, y: number, z: number, a: number, lean: number, back: boolean) => { const w = 0.032, h = 0.092, ca = Math.cos(a), sa = sin(a), p = (u: number, v: number): number[] => [x + u * ca + v * sin(lean) * sa, y + v * Math.cos(lean), z - u * sa + v * sin(lean) * ca]; C.quad(p(-w, 0), p(w, 0), p(w, h), p(-w, h), back ? 0xb8392e : 0xf8f4e6, 0); C.quad(p(w, 0), p(-w, 0), p(-w, h), p(w, h), back ? 0xf8f4e6 : 0xb8392e, 0); };
    for (const [x, z, a] of [[CRATE.x + 0.32, CRATE.z - 0.02, -PI / 2], [CRATE.x - 0.02, CRATE.z - 0.20, PI], [CRATE.x - 0.28, CRATE.z - 0.17, PI * 0.72], [CRATE.x + 0.26, CRATE.z - 0.22, -PI * 0.75]]) for (let i = -2; i <= 2; i++) card(x + i * 0.022 * Math.cos(a), CRATE.h, z - i * 0.022 * sin(a), a - i * 0.16, -0.24, false);
    for (let i = 0; i < 6; i++) { const a = i * 1.3, x = CRATE.x + 0.02 + sin(i * 2.1) * 0.05, z = CRATE.z + 0.05 + Math.cos(i * 1.7) * 0.035, y = CRATE.h + 0.004 + i * 0.002, w = 0.032, h = 0.046, q = (u: number, v: number): number[] => [x + u * Math.cos(a) + v * sin(a), y, z - u * sin(a) + v * Math.cos(a)]; C.quad(q(-w, h), q(w, h), q(w, -h), q(-w, -h), i % 3 ? 0xf8f4e6 : 0xb8392e, 0); }
    this.fans = solid(C);
    // The last ace, in the goat's mouth, drawn where the goat's head is at rest.
    const mouth = (body('goat', 0).bones as { mouth: number[] }).mouth, own = (m: THREE.Mesh) => { (m.material as THREE.Material).userData.own = true; return m; };
    this.ace = own(new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.215), decalMaterial(paint(128, 184, (c, w, h) => { c.fillStyle = '#fbf8ec'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d6cfba'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); c.fillStyle = '#c62c2c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 44px ${DISPLAY}`; c.fillText('A', 22, 28); const heart = (x: number, y: number, s: number) => { c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.7, y - s * 0.2, x - s * 0.8, y - s * 1.3, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.8, y - s * 1.3, x + s * 1.7, y - s * 0.2, x, y + s); c.fill(); }; heart(w / 2, h / 2, 34); }), 0.25, true)));
    this.ace.userData.at = [mouth[0] + 0.02, mouth[1] - 0.055, 0.0]; this.ace.matrixAutoUpdate = false;
    // Reading glasses, on the pony's nose.
    const G = new Shape(), pe = body('pony', 0), j = pe.breed.model.joints[pe.breed.model.id.eyes ?? pe.breed.model.id.head], ex = j.x + 0.10, ey = j.y - 0.075; for (const s of [-1, 1]) { const n = 14, r = 0.062; G.tube(Array.from({ length: n + 1 }, (_, i) => [ex + 0.02 * Math.cos((i / n) * 2 * PI) * 0.2, ey + sin((i / n) * 2 * PI) * r, s * 0.088 + Math.cos((i / n) * 2 * PI) * r]), Array(n + 1).fill(0.0075), 5, 0xc9a45a, M.GLOSS, false); G.beam([ex, ey + 0.02, s * 0.145], [j.x - 0.02, j.y + 0.015, s * 0.118], 0.011, 0xc9a45a, M.GLOSS); } G.beam([ex, ey + 0.03, -0.03], [ex, ey + 0.03, 0.03], 0.012, 0xc9a45a, M.GLOSS); this.glasses = solid(G, true); this.glasses.matrixAutoUpdate = false;
    // The North Side Echo, the wrong way up.
    this.paper = new THREE.Group(); const page = own(new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.54), decalMaterial(paint(780, 540, (c, w, h) => { c.fillStyle = '#ebe5d3'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(90,80,60,0.25)'; c.fillRect(w / 2 - 2, 0, 4, h); c.fillStyle = '#2b2723'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 66px ${DISPLAY}`; c.fillText('THE NORTH SIDE ECHO', w * 0.5, 48); c.fillRect(24, 88, w - 48, 5); c.font = `800 52px ${DISPLAY}`; c.fillText('BARN DENIES', w * 0.745, 134); c.fillText('EVERYTHING', w * 0.745, 186); c.fillText('HEN WINS', w * 0.25, 134); c.fillStyle = '#8d8778'; for (let i = 0; i < 17; i++) for (const x of [0.04, 0.275, 0.53, 0.765]) if (!(x > 0.5 && i < 3) && !(x < 0.27 && i > 4 && i < 12)) c.fillRect(w * x, 176 + i * 20 + (x > 0.5 ? 40 : 0), w * 0.2 * (i % 5 === 4 ? 0.6 : 1), 7); c.fillStyle = '#b9b2a0'; c.fillRect(w * 0.04, 270, w * 0.2, 140); }), 0.2, true)));
    page.rotation.set(0.10, 0, PI); this.paper.add(page); this.paper.position.set(CRATE.x + 0.13, CRATE.h + 0.30, CRATE.z - 0.32);
    // There is no telephone in this barn.
    const T = new Shape(), tx = CRATE.x - 0.10, tz = CRATE.z + 0.05, ty = CRATE.h; T.box(tx, ty + 0.045, tz, 0.19, 0.09, 0.17, 0x1c1b1d, M.GLOSS); T.box(tx, ty + 0.105, tz, 0.12, 0.035, 0.09, 0x1c1b1d, M.GLOSS); for (const s of [-0.05, 0.05]) T.box(tx + s, ty + 0.135, tz, 0.016, 0.035, 0.05, 0x1c1b1d, M.GLOSS); T.disc(tx, ty + 0.055, tz + 0.09, 0.045, 14, 0xd9d3c2, M.GLOSS); this.phone = solid(T);
    const H = new Shape(); H.beam([-0.09, 0.012, 0], [0.09, 0.012, 0], 0.028, 0x1c1b1d, M.GLOSS); for (const s of [-0.095, 0.095]) H.cyl(s, 0, -0.022, 0.016, 0.034, 0.028, 10, 0x1c1b1d, M.GLOSS); this.receiver = solid(H, true); this.cradle = [tx, ty + 0.175, tz];
    this.props.add(this.fans, this.paper, this.phone, this.receiver); for (const q of [this.props, this.night]) { q.position.set(DAIRY.x, FLOOR, DAIRY.z); q.rotation.y = DAIRY.a; }
    this.root.add(this.herd.mesh, this.night, this.props, this.ace, this.glasses); this.seat(); this.be('table');
  }
  private cradle: [number, number, number];
  private seat() { const [X, Y, Z] = at(PERCH.x + 0.05, PERCH.h, PERCH.z), b = this.herd.beasts[4]; this.hen.want = { sit: 0.85 }; this.hen.place(X, Y, Z, DAIRY.a + SOUTH + 0.5, () => Y); b.x = X; b.y = Y; b.z = Z; this.perch = [X, Y, Z]; }
  private perch: [number, number, number] = [0, 0, 0]; private henA = SOUTH + 0.5;

  /** Everybody to their places for this. */
  be(s: Sight | 'row' | 'table') {
    this.now = s; this.t = 0; this.coming = false; this.said = false; const F = this.four, crowd = s === 'cards' || s === 'ace' || s === 'table' || s === 'friends' || s === 'paper' || s === 'window' || s === 'phone';
    this.herd.beasts[4].size = s === 'empty' ? 0 : 1.14; for (const k of KIND) { F[k].gone = s === 'empty'; const [x, z] = ROW[k]; F[k].put(x, z, SOUTH, {}); F[k].eye = null; F[k].up = 0; }
    if (crowd) { const w: Record<string, Partial<Stance>> = { cow: { neck: -0.38, head: -0.1 }, pig: { ...UP }, goat: { ...DOG, neck: -0.12 }, pony: { ...DOG, neck: -0.1 } }; for (const k of KIND) F[k].put(...TABLE[k], w[k]); }
    if (s === 'window') F.cow.put(-2.42, -0.34, PI, { pitch: 0.92, hr: 1, hl: 1, hx: 0.44, hy: -0.33, neck: -0.42, head: 0.05 });
    if (s === 'phone') F.pig.put(-0.40, -1.10, PI, { ...UP, hx: 0.30, hy: -0.18, neck: -0.36, head: 0.05 });
    if (s === 'ace') F.goat.put(-1.95, -2.35, SOUTH + 0.35, { ...DOG, neck: 0.02 });
    if (s === 'paper') F.pony.put(-1.28, -2.78, SOUTH, { ...DOG, neck: -0.02, head: -0.25 });
    this.fans.visible = s === 'cards' || s === 'ace' || s === 'table' || s === 'friends'; this.ace.visible = s === 'ace'; this.glasses.visible = this.paper.visible = s === 'paper'; this.phone.visible = this.receiver.visible = s === 'phone'; this.henA = s === 'row' || s === 'empty' ? SOUTH + 0.15 : SOUTH + 0.75;
    for (let i = 0; i < 3; i++) this.move(1 / 30); // settled before anybody looks
    this.t = 0;
  }

  update(dt: number) { this.t += dt; this.all += dt; this.act(dt); this.move(dt); }

  /** What goes on by itself. */
  private act(dt: number) {
    const { t, four: F, eye: E, now } = this, was = (s: number) => t >= s && t - dt < s, stare = () => { for (const k of KIND) F[k].look(E); };
    switch (now) {
      case 'table': { // heads over the cards, and somebody always looks at somebody
        const c: [number, number, number] = [CRATE.x, CRATE.h, CRATE.z]; KIND.forEach((k, i) => { const p = (this.all * 0.13 + i * 0.27) % 1, o = F[KIND[(i + 1 + Math.floor(this.all * 0.13 + i * 0.27)) % 4]]; if (p < 0.6 || o === F[k]) F[k].look(c); else F[k].look([o.x, HEAD[o.id], o.z]); if (k !== 'pig') F[k].want.jaw = 0.10 * max(0, sin(this.all * 7 + i * 2)) * (sin(this.all * 0.9 + i * 1.6) > 0.4 ? 1 : 0); }); return;
      }
      case 'row': this.innocent(); return;
      case 'cards': stare(); return;
      case 'friends': stare(); if (t > 0.9) F.cow.want = { neck: -0.38 + 0.0, head: -0.1 - 0.30 * sin(PI * ease(t, 1.0, 1.9)), bx: 0 }; return;
      case 'ace': { stare(); const q = t < 0.9 ? 5 : 21; F.goat.want.jaw = 0.05 + 0.16 * max(0, sin(t * q)); if (was(0.9)) noise('chew'); if (was(1.75)) noise('gulp'); const m = this.ace; m.userData.k = 1 - ease(t, 0.9, 1.8); return; }
      case 'paper': stare(); F.pony.look(t > 0.55 ? E : [CRATE.x + 0.13, CRATE.h + 0.3, CRATE.z - 0.3]); return;
      case 'window': { // up there for as long as nobody knows what to do; then one hoof, and the other one
        for (const k of KIND) if (k !== 'cow') F[k].look(t < 1.2 ? E : [-2.9, 1.5, -0.4]); const c = F.cow, a = ease(t, 1.25, 1.75), b = ease(t, 2.05, 2.55), d = ease(t, 2.3, 3.2); c.eye = t < 1.0 ? turnTo(c, E) : t < 3.3 ? turnTo(c, E) * 0.9 : -0.4; c.up = 0.05;
        c.want = { pitch: 0.92 * (1 - 0.45 * a - 0.55 * d), hr: 1 - b, hl: 1 - a, hx: 0.44, hy: -0.33, neck: -0.42 * (1 - d), head: 0.05 }; if (was(1.72)) hoof(1.1); if (was(2.6)) hoof(1.2); return;
      }
      case 'phone': { for (const k of KIND) if (k !== 'pig') F[k].look(E); const p = F.pig, k = ease(t, 0.95, 1.5); p.look(E, 0.9); p.want = { ...UP, hx: 0.30 + 0.10 * k, hy: -0.18 - 0.24 * k, neck: -0.36, head: 0.05 }; if (was(1.52)) hangUp(); return; }
      case 'empty': {
        if (was(3.4)) noise('steps');
        KIND.forEach((k, i) => { if (was(4 + i * 1.35)) { const q = F[k]; q.gone = false; q.put(-4.9, -5.1 + (k === 'cow' ? 0.1 : 0), 0, {}); q.eye = 0; const [x, z] = ROW[k]; q.path = [[-3.3, -5.1], [x - 0.12, k === 'pony' ? -5.0 : -4.75], [x, z]]; q.face = SOUTH; this.coming = true; } }); if (t > 9.5 && this.herd.beasts[4].size === 0) { this.herd.beasts[4].size = 1.14; }
        for (const k of KIND) { const q = F[k]; if (!q.gone && !q.path.length) { q.want = { neck: 0.06 }; this.past(q); } else q.eye = 0; }
        if (this.coming && t > 10 && KIND.every((k) => !F[k].path.length && Math.abs(F[k].v) < 0.05)) { this.now = 'row'; this.t = 0; this.coming = false; }
      }
    }
  }
  /** Great innocence: heads up, eyes on the rafters behind the visitor. Then the pig says it. */
  private innocent() {
    const { t, four: F } = this; for (const k of KIND) { const q = F[k]; q.want = { neck: k === 'pig' ? 0.12 : 0.05, head: 0.02 }; this.past(q); }
    if (t > 0.9 && !this.said) { this.said = true; this.onmoo(); }
    F.pig.want.jaw = 0.34 * ease(t, 0.85, 1.0) * (1 - ease(t, 1.35, 1.6)); if (t > 1.9 && t < 5.2) { F.cow.look([F.pig.x, 0.6, F.pig.z + 0.5], 1.2); }
  }
  private past(q: Beast4) { const s = { cow: 1.6, pig: 0.5, goat: -1.4, pony: -2.6 }[q.id]; q.look([SEAT.x + s, 3.2 + 0.2 * sin(this.all * 0.5 + s), SEAT.z + 3]); }

  private move(dt: number) {
    for (const k of KIND) if (!this.four[k].gone) this.four[k].update(dt); const h = this.hen, [X, Y, Z] = this.perch, side = sin(this.all * 0.35) > 0 ? 1 : -1; h.want = this.now === 'row' ? { sit: 0.2, yaw: 0.9 * side, pitch: 0.3, hy: 0.08 } : { sit: 0.85, yaw: this.now === 'table' ? -0.5 + 0.3 * side : 1.0 * side }; h.quick = 14; h.update(dt, X, Y, Z, DAIRY.a + this.henA, () => Y); this.herd.beasts[4].a = DAIRY.a + this.henA;
    if (this.ace.visible) this.hang(this.ace, 'goat', (m) => m.multiply(T.makeTranslation(...(this.ace.userData.at as [number, number, number]))).multiply(T.makeRotationY(PI / 2)).multiply(T.makeRotationZ(0.12)).multiply(T.makeScale(1, max(0.05, this.ace.userData.k ?? 1), 1)));
    if (this.glasses.visible) this.hang(this.glasses, 'pony');
    if (this.receiver.visible) { const k = ease(this.t, 0.95, 1.5), p = this.four.pig, r = p.rig, e = r.P.at(r.k.head, r.k.mouth[0] - 0.25, r.k.mouth[1] + 0.055, -0.175), [lx, lz] = local(e.x + r.X, e.z + r.Z), c = this.cradle; this.receiver.position.set(lx + (c[0] - lx) * k, e.y + r.Y - FLOOR + (c[1] - e.y - r.Y + FLOOR) * k + 0.05 * sin(PI * k), lz + (c[2] - lz) * k); this.receiver.rotation.set(0.3 * (1 - k), 0, 1.0 * (1 - k)); }
    this.herd.detail((i, was) => (i < 4 ? this.four[KIND[i]].gone : !this.herd.beasts[4].size) ? GONE : (this.near < 14 + (was & FINE ? 2 : 0) ? FINE : PLAIN) | DARK); this.herd.sync();

  }
  /** Metres to whoever looks. */ near = 0;
  /** Put a thing where a head is that carries it. */
  private hang(o: THREE.Object3D, k: 'goat' | 'pony', more?: (m: THREE.Matrix4) => THREE.Matrix4) { const r = this.four[k].rig, j = r.k.head * 12, m = r.P.m; o.matrix.set(m[j], m[j + 1], m[j + 2], m[j + 3] + r.X, m[j + 4], m[j + 5], m[j + 6], m[j + 7] + r.Y, m[j + 8], m[j + 9], m[j + 10], m[j + 11] + r.Z, 0, 0, 0, 1); more?.(o.matrix); o.matrixWorldNeedsUpdate = true; }
  dispose() { this.herd.dispose(); }
}
const T = new THREE.Matrix4();
const turnTo = (q: Beast4, p: [number, number, number]) => max(-1.5, min(1.5, turn(q.a, Math.atan2(-(p[2] - q.z), p[0] - q.x))));
