import * as THREE from 'three';
import { DOING, Sketch } from '../../anim/modes';
import type { Pose } from '../../anim/solve';
import type { Voice } from '../../core/murmur';
import type { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { M, solid } from '../../game/art';
import { tradeOf } from '../../game/trades';
import { WEAR, type Person } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { CRATE, CRATES, HUBERT, RIG, SAL } from './plan';

export const VOICE: Record<'Sal' | 'Hubert', Voice> = { Sal: { hz: 112, rough: 0.35, quick: 0.95 }, Hubert: { hz: 88, rough: 0.15, quick: 0.8 } };
const ease = (k: number) => k * k * (3 - 2 * k), bottle = () => { const S = new Shape(); S.cyl(0, 0, -0.17, -0.02, 0.031, 0.031, 10, 0x5a3416, M.GLOSS); S.cyl(0, 0, -0.02, 0.07, 0.029, 0.012, 10, 0x5a3416, M.GLOSS); S.cyl(0, 0, -0.13, -0.05, 0.032, 0.032, 10, 0xe6d9b4, 0, false); const m = solid(S), o = new THREE.Group(); m.position.set(0.02, -0.066, -0.036); m.rotation.z = -Math.PI / 2; m.castShadow = false; o.add(m); return o; };

/** One of four old men on a milk crate. He looks at the ball, sips now and then, leans in when it gets good, and stands up when it gets very good. */
class Man {
  readonly p: Person; private S = new Sketch(); private lean = 0; private t: number; private next: number; private sip = -1; private up = 0;
  /** 0 sits back, 1 leans in, 2 stands. */
  want = 0; idle = true;
  constructor(g: Game, private B: Builder, private i: number, folk: Person['folk'], scale: number) {
    const c = CRATES[i], [x, y, z] = B.world(c.x, 0, c.z); this.t = i * 3.7; this.next = 4 + i * 5;
    this.p = g.locals.extra({ x, y, z, yaw: B.yaw(RIG.x + 0.55 - c.x, RIG.z - c.z), folk, scale, phase: 0.13 + i * 0.21, mode: 'sit', seat: CRATE, holds: [bottle(), null] });
    this.p.pose = (t) => this.pose(t);
  }
  private pose(_t: number): Pose {
    const S = this.S, s = this.sip, l = ease(Math.min(1, this.lean)), u = ease(this.up); S.rest();
    if (u < 0.5) { DOING.sit(S, this.t, this.p.phase, 0); const d = (CRATE + 0.095) / this.p.scale - S.p.hip[1]; S.p.hip[1] += d; S.p.lean += 0.12 + 0.34 * l; for (const h of [0, 1] as const) S.hand(h, 0.3 + 0.12 * l, 0.6 + 0.02 * l, h ? -0.15 : 0.15); S.p.grip[0] = 0.75; } else { DOING.stand(S, this.t, this.p.phase, 0); S.p.lean += 0.16; S.hand(0, 0.24, 1.0, 0.2); S.p.grip[0] = 0.8; } S.bar(0, 0.25, 1, 0);
    if (s >= 0) { const k = ease(Math.min(1, s / 0.7)) * (1 - ease(Math.min(1, Math.max(0, (s - 2.1) / 0.8)))), H = S.p.hands[0], up = S.p.hip[1] + 0.62; H[0] += (0.2 - H[0]) * k; H[1] += (up - H[1]) * k; H[2] += (0.06 - H[2]) * k; S.p.look -= 0.28 * k; S.p.lean -= 0.12 * k; S.bend(0, -0.2, -0.7, 0.6); S.bar(0, 0.25 - 0.95 * k, 1 - 0.55 * k, -0.25 * k); }
    return S.p;
  }
  update(dt: number, look: THREE.Vector3 | null) {
    this.t += dt; this.lean += Math.max(-dt * 1.2, Math.min(dt * 1.6, Math.min(1, this.want) - this.lean)); this.up += Math.max(-dt * 1.4, Math.min(dt * 1.6, (this.want > 1 ? 1 : 0) - this.up));
    if (this.sip >= 0) { if ((this.sip += dt) > 3) this.sip = -1; } else if ((this.next -= dt) < 0) { this.next = 14 + ((this.i * 7.3 + this.t) % 11); if (this.want < 1 || this.idle) this.sip = 0; }
    const c = CRATES[this.i], a = this.up * 0.3, dx = RIG.x + 0.55 - c.x, dz = RIG.z - c.z, l = Math.hypot(dx, dz), [x, , z] = this.B.world(c.x + (dx / l) * a, 0, c.z + (dz / l) * a); this.p.x = x; this.p.z = z; this.p.look = look;
  }
}

/** Everybody in the back room, and who walks between the door and it. They belong to the shop and come and go with it. */
export class Crew {
  readonly sal: Person; readonly men: Man[]; readonly guest: Person; private g: Game; private way: { x: number; z: number }[] = []; private face: number | null = null;
  private beam: THREE.Group; private lit = 0; private eye = new THREE.Vector3(); private torch = false;
  constructor(g: Game, private B: Builder) {
    this.g = g; const at = (x: number, z: number) => { const [X, Y, Z] = B.world(x, 0, z); return { x: X, y: Y, z: Z }; };
    this.sal = g.locals.extra({ ...at(SAL.door[0], SAL.door[1]), yaw: B.yaw(-1, -0.6), folk: { skin: 0xc99a74, hair: 0x3b3733, top: 0xf2efe6, low: 0x33353a, accent: 0xf2efe6, wear: WEAR.coat }, scale: 0.97, phase: 0.37, lives: true });
    const OLD: [Person['folk'], number][] = [[{ skin: 0xb98a68, hair: 0xa9a7a3, top: 0x7a6a4e, low: 0x3c3a38, accent: 0x5a5046, wear: WEAR.cap }, 0.95], [{ skin: 0x7a5238, hair: 0xa9a7a3, top: 0x8c3a30, low: 0x2f3338, accent: 0x33443c, wear: WEAR.vest }, 1.0], [{ skin: 0xd6ab8a, hair: 0xa9a7a3, top: 0x4a6a78, low: 0x4a4238, accent: 0x2c2f33, wear: 0 }, 0.93], [{ skin: 0xc79a78, hair: 0xa9a7a3, top: 0xc9b48a, low: 0x39424a, accent: 0x6a3a2c, wear: WEAR.cap | WEAR.vest }, 1.02]];
    this.men = OLD.map(([f, s], i) => new Man(g, B, i, f, s));
    // Hubert again, as he looks in the door of the back room.
    this.guest = g.locals.extra({ ...at(8.75, 1.75), yaw: B.yaw(1, 0.2), folk: HUBERT_FOLK, phase: 0.61, hidden: true });
    const S = new Sketch(); this.guest.pose = (t) => { S.rest(); DOING.stand(S, t, 0.61, 0); S.hand(0, 0.42, 1.12, 0.2); S.p.grip[0] = 0.9; S.bar(0, 1, 0, 0); return S.p; };
    this.beam = new THREE.Group(); { const c = new THREE.Mesh(new THREE.ConeGeometry(0.85, 5.6, 24, 1, true).translate(0, -2.8, 0).rotateZ(Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying float d; varying vec3 n; varying vec3 v; void main() { d = position.x / 5.6; vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; v = p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float d; varying vec3 n; varying vec3 v; uniform float k; void main() { float e = abs(dot(normalize(n), normalize(v))); gl_FragColor = vec4(vec3(1.0, 0.94, 0.78) * k * e * e * 0.8 * (1.0 - d * 0.8), 1.0); }' })); (c.material as THREE.Material).userData.own = true; const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff4d0 })); (b.material as THREE.Material).userData.own = true; this.beam.add(c, b); }
    this.beam.position.set(9.26, 1.17, 1.97); this.beam.rotation.set(0, -Math.atan2(RIG.z - 1.97, RIG.x + 0.3 - 9.26), -0.04); this.beam.rotation.order = 'YZX'; this.beam.visible = false;
  }
  /** In the frame of the shop. */
  get torchlight() { return this.beam; }
  /** 0 to 1: how bright the flashlight is. */
  get shine() { return this.lit; }
  look(on: boolean) { if (on !== this.torch) { this.torch = on; if (on) this.guest.hidden = false; } }
  put(x: number, z: number, dx: number, dz: number) { const [X, , Z] = this.B.world(x, 0, z); this.sal.x = X; this.sal.z = Z; this.sal.yaw = this.B.yaw(dx, dz); this.sal.mode = 'stand'; this.way = []; this.face = null; }
  /** Walk along these points, then look there. */
  walk(points: (readonly [number, number])[], face: [number, number] | null) { this.way = points.map(([x, z]) => { const [X, , Z] = this.B.world(x, 0, z); return { x: X, z: Z }; }); this.face = face ? this.B.yaw(...face) : null; }
  get walking() { return this.way.length > 0; }
  /** How good it gets: 0, 1 or 2. `ball` is where it rolls, in the world. */
  update(dt: number, good: number, ball: THREE.Vector3 | null, still = false) {
    const s = this.sal, P = this.g.player;
    if (this.way.length) { const w = this.way[0], dx = w.x - s.x, dz = w.z - s.z, d = Math.hypot(dx, dz), v = 1.35 * dt; if (d <= v) { s.x = w.x; s.z = w.z; this.way.shift(); } else { s.x += (dx / d) * v; s.z += (dz / d) * v; const a = Math.atan2(-dx, -dz); s.yaw += Math.atan2(Math.sin(a - s.yaw), Math.cos(a - s.yaw)) * (1 - Math.exp(-9 * dt)); } s.mode = 'walk'; s.speed = 1.35; if (!this.way.length) { s.mode = 'stand'; s.speed = 0; } }
    else { if (this.face !== null) s.yaw += Math.atan2(Math.sin(this.face - s.yaw), Math.cos(this.face - s.yaw)) * (1 - Math.exp(-5 * dt)); s.look = Math.hypot(P.x - s.x, P.z - s.z) < 6 && !this.g.act ? this.eye.set(P.x, P.eyeY, P.z) : ball; }
    this.men.forEach((m, i) => { m.want = still ? 0 : good >= 2 ? 2 : good >= 1 || i === 0 && good > 0.6 ? 1 : 0; m.idle = !good; if (!still) m.update(dt, ball); });
    this.lit += Math.max(-dt * 5, Math.min(dt * 8, (this.torch ? 1 : 0) - this.lit)); if (!this.torch && this.lit <= 0) this.guest.hidden = true;
    this.beam.visible = this.lit > 0; ((this.beam.children[0] as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.k.value = this.lit;
  }
  leave() { for (const p of [this.sal, this.guest, ...this.men.map((m) => m.p)]) this.g.locals.dismiss(p); }
}

const HUBERT_FOLK: Person['folk'] = { skin: 0xd2a07c, hair: 0xa9a7a3, top: 0x28374f, low: 0x222c3d, accent: 0x1b2536, wear: WEAR.cap | WEAR.coat };
/** Hubert, out on the sidewalk with a paper, since 1961. */
export function hubert(g: Game, B: Builder) {
  const [x, , z] = B.world(HUBERT.x, 0, HUBERT.z), T = tradeOf('read'), p = g.locals.extra({ x, y: g.world.surface(x, z).y, z, yaw: B.yaw(-1, 0.15), folk: HUBERT_FOLK, phase: 0.61, scale: 1.04 });
  p.over = T.work; p.holds = T.holds?.();
  return { p, leave: () => { for (const o of p.holds ?? []) o?.removeFromParent(); g.locals.dismiss(p); } };
}
