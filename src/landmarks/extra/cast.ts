import * as THREE from 'three';
import type { Look } from '../../core/save';
import type { Motion } from '../../anim/clips';
import { clip } from '../../anim/clips';
import { B, Body } from '../../anim/rig';
import { nudge, toward } from '../../anim/solve';
import { scalp } from '../../anim/wardrobe';
import { solid } from '../../game/art';
import { Avatar } from '../../game/avatar';
import { type Item, pick, SKIN, TOPS } from '../../game/looks';
import { Shape } from '../../world/build/shape';

const { sin, cos, atan2, PI, exp, min, max } = Math;
export const wrap = (a: number) => atan2(sin(a), cos(a));

/** Somebody holds a white board under every face, as on any set: the old stock would swallow dark skin, and with it all that the face does. The darker, the more light; the order stays. */
const lit = (c: number) => { const v = [16, 8, 0].map((s) => (c >> s) & 255), l = (0.34 * v[0] + 0.41 * v[1] + 0.25 * v[2]) / 255, k = l < 0.6 ? (0.34 + 0.44 * l) / l : 1; return v.reduce((o, q) => (o << 8) | min(255, Math.round(q * k)), 0); };

/** A straw boater. Drawn around the hair, in the frame of the head: it sits level and a little back. */
export function boater(S: Shape, on: { x: number; y: number; ahead: number; up: number; side: number }) {
  const r = Math.max(on.ahead, on.side) + 0.006, y = on.y + on.up * 0.5, h = on.up * 0.5 + 0.022, x = on.x + 0.004;
  S.tube([[x, y - 0.006, 0], [x, y + 0.006, 0]], [r + 0.072, r + 0.072], 22, 0xe8cf8e); S.tube([[x, y, 0], [x, y + h, 0]], [r, r - 0.006], 22, 0xeed79b); S.tube([[x, y + 0.004, 0], [x, y + 0.036, 0]], [r + 0.004, r + 0.004], 22, 0x1d1a1c, 0, false);
}

/** Moves of the whole body one after the other, each taking over from the one before in a moment of its own. The avatar sees only one that never changes. */
class Script implements Motion {
  readonly length = 1; readonly loop = true; grips: [number, number] = [0.3, 0.3];
  private cur: Motion = clip('idle'); private t = 0; private was = new Body(); private now = new Body(); private k = 1; private over = 0.1;
  /** The head on top of it: to the left, down. */
  face = 0; look = 0; private f = 0; private l = 0;
  set(m: Motion, t: number, over: number) { if (m !== this.cur) { this.was.hips.set(this.now.hips); this.was.q.set(this.now.q); this.cur = m; this.k = over > 0 ? 0 : 1; this.over = over; } this.t = t; }
  pass(dt: number) { this.k = min(1, this.k + dt / max(0.001, this.over)); const e = 1 - exp(-9 * dt); this.f += (this.face - this.f) * e; this.l += (this.look - this.l) * e; }
  sample(_: number, b: Pick<Body, 'hips' | 'q'>) {
    this.cur.sample(this.t, b);
    if (this.k < 1) { const u = this.k * this.k * (3 - 2 * this.k); for (let i = 0; i < 3; i++) b.hips[i] = this.was.hips[i] + (b.hips[i] - this.was.hips[i]) * u; for (let i = 0; i < b.q.length; i += 4) toward(b.q, this.was.q, b.q, u, i, i, i); }
    if (Math.abs(this.f) + Math.abs(this.l) > 0.005) { nudge(b as Body, B.chest, 0, this.f * 0.2); nudge(b as Body, B.neck, -this.l * 0.4, this.f * 0.35); nudge(b as Body, B.head, -this.l * 0.6, this.f * 0.45); }
    this.now.hips.set(b.hips); this.now.q.set(b.q);
    const g = this.cur.grips; this.grips[0] = g?.[0] ?? 0.3; this.grips[1] = g?.[1] ?? 0.3;
  }
}

/** Somebody in front of the camera: a figure like the player's, a hat that comes off, and a place on the stage. `yaw` 0 looks away from the camera, positive turns to the right of the picture:
 *  a quarter turn looks to the right, a half one into the camera. */
export class Actor {
  readonly A: Avatar; readonly hat = new THREE.Group(); private script = new Script();
  x = 0; z = 0; y = 0; yaw = 0;
  constructor(readonly root: THREE.Group, look: Look, hat: (S: Shape, on: ReturnType<typeof scalp>) => void, readonly scale = 1, dressed?: (a: Avatar) => void, tops: Item[] = []) {
    // Clothes from the costume box are in the list only while they are put on.
    const own = pick(SKIN, look.skin); TOPS.push(...tops); SKIN.push({ ...own, id: 'x-lit', color: lit(own.color) });
    try { this.A = new Avatar({ ...look, skin: 'x-lit' }, 7); } finally { TOPS.splice(TOPS.length - tops.length, tops.length); SKIN.pop(); }
    const S = new Shape(); hat(S, scalp(look.hair)); this.hat.add(solid(S)); this.A.root.scale.setScalar(scale); root.add(this.A.root); this.A.part('head').add(this.hat); dressed?.(this.A);
  }
  /** Standing somewhere, for the engine that walks. */
  private put() { const R = this.A.root; R.position.set(this.x, this.y, this.z); R.rotation.set(0, -this.yaw, 0); }
  /** Walks, stops and turns by itself, as fast as the place changes. `load` is what the hands do meanwhile. */
  walk(dt: number, style = 'plain', load: Avatar['carrying'] = null, face?: number, look?: number) { this.put(); this.A.carrying = load; this.A.update(dt, 'stand', 0, { style, face, look }); }
  /** A move, at second t of it. */
  play(dt: number, m: Motion, t: number, over = 0.1) { this.put(); this.A.carrying = null; this.script.set(m, t, over); this.script.pass(dt); this.A.update(dt, 'ride', 0, { motion: { motion: this.script, t: 0 } }); }
  /** Where they look while a move plays: a place on the stage, or nothing. */
  mind(p: { x: number; y?: number; z: number } | null) {
    if (!p) { this.script.face = this.script.look = 0; return; }
    const dx = p.x - this.x, dz = p.z - this.z, a = wrap(this.yaw - atan2(dz, dx)); // to the left is positive
    this.script.face = Math.abs(a) > 2.6 ? 0 : max(-1.25, min(1.25, a)); this.script.look = max(-0.6, min(0.6, atan2(1.6 * this.scale - (p.y ?? 1.55), Math.hypot(dx, dz))));
  }
  get gaze() { return { face: this.script.face, look: this.script.look }; }
  /** The hat is on the head, or flies: then it hangs in the stage and whoever plays moves it. */
  get hatted() { return this.hat.parent === this.A.part('head'); }
  set hatted(on: boolean) { if (on === this.hatted) return; if (on) { this.A.part('head').add(this.hat); this.hat.position.set(0, 0, 0); this.hat.rotation.set(0, 0, 0); this.hat.scale.setScalar(1); } else this.root.add(this.hat); }
  dispose() { this.hat.removeFromParent(); this.A.root.removeFromParent(); this.A.figure.dispose(); this.hat.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); }
}

const on = (a: Avatar, part: string, draw: (S: Shape) => void) => { const S = new Shape(); draw(S); a.part(part).add(solid(S)); };
/** The upper lip of the period. */
const moustache = (S: Shape, w = 1) => { for (const s of [1, -1]) S.tube([[0.128, 0.062, 0], [0.126, 0.062, 0.03 * w * s], [0.108, 0.055, 0.062 * w * s], [0.092, 0.07, 0.082 * w * s]], [0.013, 0.017, 0.012, 0.003], 7, 0x17120f); };
const LONG = (id: string, color: number): Item => ({ id, name: '', color, sleeves: 'long' });

/** Somebody with a plank. Large, kind, and never aware of either end of it. */
export const carpenter = (root: THREE.Group) => new Actor(root, { skin: 'light', hair: 'short', hairColor: 'gray', top: 'x-shirt', bottom: 'black', hat: 'none', glasses: 'none', walk: 'heavy' }, (S) => { S.tube([[0, 0.17, 0], [-0.004, 0.205, 0], [-0.012, 0.25, 0], [-0.02, 0.268, 0]], [0.132, 0.156, 0.13, 0.02], 16, 0x57534b); S.ball(0.115, 0.178, 0, 0.075, 0.014, 0.085, 10, 0x4b473f); S.ball(-0.02, 0.27, 0, 0.014, 0.01, 0.014, 6, 0x4b473f); }, 1.09, (a) => {
  on(a, 'head', (S) => moustache(S, 1.25));
  // An apron, on the hips so that the legs can move under it, and a bib.
  on(a, 'back', (S) => { S.quad([0.128, -0.17, -0.12], [0.128, -0.17, 0.12], [0.135, 0.09, 0.09], [0.135, 0.09, -0.09], 0xe9e4d6, 0, true); for (const s of [1, -1]) S.tube([[0.134, 0.08, 0.08 * s], [0.07, 0.185, 0.075 * s], [-0.06, 0.17, 0.05 * s]], [0.011, 0.011, 0.011], 5, 0xe9e4d6); });
  on(a, 'torso', (S) => { const n = 8, p = (i: number, y: number, r: number): number[] => { const u = ((i / n) - 0.5) * 2.5; return [Math.cos(u) * r * 0.92, y, Math.sin(u) * r * 1.16]; }; for (let i = 0; i < n; i++) S.quad(p(i, -0.27, 0.2), p(i + 1, -0.27, 0.2), p(i + 1, 0.12, 0.152), p(i, 0.12, 0.152), 0xe9e4d6, 0, true); });
}, [LONG('x-shirt', 0x8c8f95)]);

/** The law: a tall helmet, a star, a belt with a buckle, and time on their hands. */
export const officer = (root: THREE.Group) => new Actor(root, { skin: 'tan', hair: 'buzz', hairColor: 'black', top: 'x-tunic', bottom: 'x', hat: 'none', glasses: 'none', walk: 'march' }, (S) => {
  const c = 0x1b2030; S.tube([[0, 0.15, 0], [0, 0.162, 0]], [0.168, 0.16], 18, c); S.tube([[-0.004, 0.155, 0], [-0.004, 0.24, 0], [-0.006, 0.31, 0], [-0.008, 0.35, 0], [-0.008, 0.366, 0]], [0.134, 0.13, 0.104, 0.06, 0.012], 16, c); S.ball(-0.008, 0.374, 0, 0.016, 0.02, 0.016, 8, 0xe8e2d0); S.tube([[-0.002, 0.168, 0], [-0.002, 0.19, 0]], [0.139, 0.138], 16, 0x0d0f16, 0, false);
  S.disc(0.131, 0.245, 0, 0.001, 3, c); for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI + PI / 2, b = a + PI / 5, d = a - PI / 5, p = (q: number, r: number): number[] => [0.132 - (r > 0.02 ? 0.004 : 0), 0.245 + sin(q) * r, -cos(q) * r]; S.tri(p(d, 0.013), p(a, 0.036), p(b, 0.013), 0xf0ead8); S.tri(p(b, 0.013), [0.136, 0.245, 0], p(d, 0.013), 0xf0ead8); }
}, 1.03, (a) => {
  on(a, 'head', (S) => moustache(S, 1));
  on(a, 'torso', (S) => { const n = 18, p = (i: number, y: number): number[] => { const u = (i / n) * 2 * PI; return [cos(u) * 0.138, y, sin(u) * 0.182]; }; for (let i = 0; i < n; i++) S.quad(p(i + 1, 0.03), p(i, 0.03), p(i, 0.085), p(i + 1, 0.085), 0x0f1015, 0, true); S.box(0.142, 0.057, 0, 0.012, 0.05, 0.06, 0xe4d9b8); });
  on(a, 'back', (S) => { for (let i = 0; i < 4; i++) S.ball(0.132 - i * 0.002, 0.13 - i * 0.075, 0, 0.007, 0.012, 0.012, 7, 0xf0ead8); });
}, [LONG('x-tunic', 0x232a3c)]);

/** Whoever plays the player: their own clothes, and a hat from the production, because everybody needs a hat. */
export const extra = (root: THREE.Group, look: Look) => new Actor(root, { ...look, hat: 'none' }, boater);
