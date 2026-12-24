import * as THREE from 'three';
import { solid } from '../../game/art';
import type { Game } from '../../game/game';
import { WEAR, type Person } from '../../render/people';
import { clip } from '../../anim/clips';
import { Shape } from '../../world/build/shape';

/** Where the concert was to be. She looks at the water. */
export const SEAT = { x: 1656.2, z: -806, yaw: -Math.PI / 2 };
const { sin, cos, PI, min } = Math, H = 0.4;

/** A folding lawn chair of tubes and webbing, +x ahead. `flat` is folded and stands on its edge. */
function chair(flat: boolean): THREE.Mesh {
  const S = new Shape(), T = 0xd6dbde, A = 0x3f8f6a, W = 0xf2efe4, tube = (...p: number[][]) => S.tube(p, p.map(() => 0.011), 5, T, 16);
  if (flat) { tube([0.03, 0.02, -0.27], [0.03, 0.92, -0.27], [0.03, 0.92, 0.27], [0.03, 0.02, 0.27], [0.03, 0.02, -0.27]); tube([-0.02, 0.04, -0.25], [-0.02, 0.8, -0.25], [-0.02, 0.8, 0.25], [-0.02, 0.04, 0.25], [-0.02, 0.04, -0.25]); for (let i = 0; i < 6; i++) S.box(0.035, 0.47, -0.21 + i * 0.084, 0.006, 0.88, 0.06, i % 2 ? W : A); return solid(S); }
  for (const z of [-0.27, 0.27]) { tube([-0.22, 0.01, z], [0.2, 0.6, z], [-0.2, 0.62, z]); tube([0.24, 0.01, z], [-0.17, 0.42, z], [-0.32, 0.95, z]); S.box(0.0, 0.625, z, 0.4, 0.02, 0.045, 0xe9e4d4); }
  tube([0.24, 0.01, -0.27], [0.24, 0.01, 0.27]); tube([-0.22, 0.01, -0.27], [-0.22, 0.01, 0.27]); tube([-0.32, 0.95, -0.27], [-0.32, 0.95, 0.27]); tube([0.24, H, -0.27], [0.24, H, 0.27]); tube([-0.17, H, -0.27], [-0.17, H, 0.27]);
  for (let i = 0; i < 6; i++) { const z = -0.21 + i * 0.084, c = i % 2 ? W : A; S.beam([-0.17, H, z], [0.24, H, z], 0.06, c); S.beam([-0.175, H + 0.02, z], [-0.32, 0.94, z], 0.06, c); }
  for (let i = 0; i < 4; i++) S.box(-0.12 + i * 0.105, H + 0.004, 0, 0.06, 0.066, 0.53, i % 2 ? A : W);
  return solid(S);
}

/** Pearl, who was told three o'clock. */
export class Pearl {
  who: Person | null = null; private open: THREE.Mesh | null = null; private shut: THREE.Mesh | null = null; y = 0;
  /** What she does: waits, gets up and folds the chair, walks off. */
  private t = -1;
  constructor(private g: Game) {}
  get here() { return !!this.who; }
  get sits() { return !!this.who && this.t < 0; }
  come() {
    if (this.who) return; const { g } = this; this.y = g.world.surface(SEAT.x, SEAT.z).y;
    this.who = g.locals.extra({ x: SEAT.x - 0.04, y: this.y, z: SEAT.z, yaw: SEAT.yaw, mode: 'sit', seat: H, scale: 0.94, phase: 0.31, folk: { skin: 0xe3ad88, hair: 0xd9d6cf, top: 0x7d4a7a, low: 0x4a5568, accent: 0xb5552f, wear: WEAR.longHair | WEAR.coat } });
    this.open = chair(false); this.open.position.set(SEAT.x, this.y, SEAT.z); this.open.rotation.y = SEAT.yaw + PI / 2; g.stage.scene.add(this.open); this.t = -1;
  }
  leave() { const { g } = this; if (this.who) g.locals.dismiss(this.who); this.who = null; for (const m of [this.open, this.shut]) if (m) { m.removeFromParent(); m.geometry.dispose(); } this.open = this.shut = null; }
  /** Eyes on somebody, or on the water. */
  watch(at: { x: number; y: number; z: number } | null) { if (this.who) this.who.look = at; }
  clap(on: boolean) { if (this.who && this.t < 0) this.who.over = null, this.who.mode = 'sit', this.who.pose = on ? CLAPS : null; }
  /** Up, fold it, take it along. */
  go() { if (this.who && this.t < 0) { this.t = 0; this.who.pose = null; this.who.mode = 'stand'; this.who.x += 0.38; this.who.lives = true; } }
  get gone() { return this.t > 60; }
  update(dt: number) {
    const p = this.who; if (!p || this.t < 0) return; const was = this.t; this.t += dt; const at = (s: number) => was < s && this.t >= s;
    if (at(1.2)) { p.yaw = SEAT.yaw + PI; }
    if (at(2.0)) p.motion = clip('pickup');
    if (at(3.0) && this.open) { this.open.visible = false; this.shut = chair(true); this.shut.geometry.translate(0, -0.99, 0); p.holds = [this.shut, null]; }
    if (this.t > 5.5) { const go = min(1, (this.t - 5.5) / 0.8) * 1.05; p.motion = null; p.mode = 'walk'; p.style = 'stroll'; const to = 0.35, d = Math.atan2(sin(to - p.yaw), cos(to - p.yaw)); p.yaw += d * min(1, 2.5 * dt); p.x -= sin(p.yaw) * go * dt; p.z -= cos(p.yaw) * go * dt; p.speed = go; const y = this.g.world.floor(p.x, p.z, p.y + 0.5).y; p.y = y; }
  }
}
const CLAPS = (t: number) => { const k = 0.5 + 0.5 * sin(t * 13), z = 0.03 + 0.11 * k; return { hip: [-0.02, H + 0.095, 0] as [number, number, number], seat: true, lean: -0.02, look: -0.08, hands: [[0.3, 0.98, z], [0.3, 0.98, -z]] as [[number, number, number], [number, number, number]], palm: [[0, 0, -1], [0, 0, 1]] as [[number, number, number], [number, number, number]], tips: [[0.7, 0.7, 0], [0.7, 0.7, 0]] as [[number, number, number], [number, number, number]], grip: [0.05, 0.05] as [number, number], feet: [[0.38, 0.075, 0.11], [0.4, 0.075, -0.11]] as [[number, number, number], [number, number, number]] }; };
