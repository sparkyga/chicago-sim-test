import * as THREE from 'three';
import { WAVE } from '../anim/gestures';
import { bottom } from '../anim/wardrobe';
import { audio } from '../core/audio';
import { chicagoHour, sunDay } from '../core/clock';
import type { Act, Game } from '../game/game';
import { RADIUS } from '../player/player';
import { U } from '../render/materials';
import type { Prism } from '../world/collision';
import { left, right } from './double/boot';
import { Second } from './double/figure';
import { CLAP, GIVE, type Kind, lengthOf, mine, OUT_L, OUT_R, PAIR, PALM, SHOWN, AWAY, PITY, theirs, FULL, KEEP } from './double/meet';
import { E, VIEW } from './shows/kit';

/** The point around which the street is turned: every house here has its double diagonally across, at the other end. */
export const MIDDLE = { x: -540.5, z: -3539.8 };
/** The part of the street in which one is not alone, from its middle, and how near they come. */
export const REACH = { x: 7.4, z: 48 }, NEAR = 0.98;
const BODY = 0.3, { hypot, min, max, exp, sin, cos, PI } = Math;
type Mode = 'same' | 'stay' | 'walk' | 'wave' | 'met';
/** For the suites. */
export const doubles: Double[] = [];

export function double(g: Game) {
  const d = new Double(g); doubles.push(d);
  const steps = ['They have the right boot. The left one is somewhere in the lake.'];
  g.quests.add({ id: 'double', name: 'The other one', secret: true, xp: 100, get hint() { return g.quests.at('double') ? steps[0] : 'On one street everything is there twice.'; }, what: 'Met the other one on Alta Vista Terrace.', steps });
  g.news.add({ id: 'double', ad: 'BOOT, right, size 11. Have been waiting for the left.', head: 'PAIR OF BOOTS COMPLETE.' });
  bottom({ id: 'pair', name: 'Jeans and boots', color: 0x3d5a80, need: { quest: 'double', text: '???' } }, { boots: 0x7a5230 });
  // A row of parked cars on one side only would hide whoever stands behind it, and there is nothing like it on the other side: around the middle the curb is free.
  g.world.clearing([[-543.5, -3562], [-535.5, -3562], [-535.5, -3518], [-543.5, -3518]], { trees: false, furniture: false, cars: true });
  g.each.push((dt) => d.offer(dt)); g.posed.push((dt) => d.follow(dt));
}

/** From ten at night until the sun comes up. */
export const late = (t: Date) => { const h = chicagoHour(t); return h >= 22 || t.getTime() < sunDay(t).rise && h < 12; };

export class Double {
  him: Second | null = null; mode: Mode = 'same';
  /** Where they stand, which way they look, and how much of them is there. */
  x = 0; y = 0; z = 0; yaw = 0; there = 0;
  private was = [0, 0]; private hand = 1; private bent = false;
  private T = 0; private stuck = 0; private best = 0; private waved = false; private walked: [number, number] | null = null; private puff = 1;
  private prism: Prism = { minX: 0, minZ: 0, maxX: 0, maxZ: 0, z0: 0, z1: 0, rings: [new Float32Array(32)], style: -1 }; private solid = false;
  private meeting: { kind: Kind; t: number; act: Act; own: THREE.Object3D | null; other: THREE.Object3D | null; x: number; z: number; from: [number, number]; yaw: number; done: number } | null = null;
  constructor(private g: Game) {}

  /** The street, whoever walks it, whatever the hour. */
  private get inside() { const P = this.g.player; return Math.abs(P.x - MIDDLE.x) < REACH.x && Math.abs(P.z - MIDDLE.z) < REACH.z && Math.abs(P.y - this.g.world.surface(P.x, P.z).y) < 3; }
  /** Is there somebody? */
  get open() {
    const { g } = this, P = g.player, q = g.stage.conditions;
    if (!g.settled || !this.inside || !g.garage.walking || g.garage.riding || P.swimming || P.climb || !late(q.time)) return false;
    if (g.act && g.act !== this.meeting?.act) return false;
    return !g.quests.has('double') || !!this.meeting || q.snow > 0.05;
  }
  get gap() { const P = this.g.player; return hypot(P.x - this.x, P.z - this.z); }

  offer(_dt: number) {
    const { g } = this, P = g.player, d = hypot(P.x - MIDDLE.x, P.z - MIDDLE.z); if (d > 120) { this.walked = null; return; }
    if (!this.him && g.settled && late(g.stage.conditions.time)) this.make();
    // Whoever has walked the length of the street has seen it twice.
    if (g.garage.walking && !g.act && Math.abs(P.x - MIDDLE.x) < 9 && Math.abs(P.z - MIDDLE.z) < 78) { const w = (this.walked ??= [P.z, P.z]); w[0] = min(w[0], P.z); w[1] = max(w[1], P.z); if (w[1] - w[0] > 62) g.quests.hint('double'); } else this.walked = null;
    // Face to face nobody slips past the other one by pushing on. Whoever wants to get by goes around, and is gone around.
    if (this.solid && this.mode === 'same' && !g.act && this.gap < NEAR + 0.08 && P.grounded) { const [f, r] = g.input.move(), wx = -sin(P.yaw) * f + cos(P.yaw) * r, wz = -cos(P.yaw) * f - sin(P.yaw) * r, w = hypot(wx, wz), k = this.gap || 1; if (w > 0.1 && (wx * (this.x - P.x) + wz * (this.z - P.z)) / w / k > 0.55) { P.x = this.was[0]; P.z = this.was[1]; P.vx = P.vz = 0; } }
    if (this.there > 0.9 && !g.act && !this.meeting && this.gap < 1.75 && this.mode === 'same') g.prompts.offer({ label: 'High five', dist: this.gap * 0.5, act: () => this.meet() });
  }

  /** Made ready while the player is still on the way, shaders and all, or the city would stand still in the moment somebody appears. */
  private make() {
    if (this.him) return; const { stage, store } = this.g, H = new Second(store.data.look), r = stage.renderer as THREE.WebGLRenderer; this.him = H; H.terrain = (x, z) => this.floor(x, z); stage.scene.add(H.root);
    if (typeof r.compileAsync === 'function') void r.compileAsync(H.root, stage.camera, stage.scene).catch(() => {}); H.appear(0);
  }
  /** After the player's figure has its pose: the other one, turned half around the middle of the street. */
  follow(dt: number) {
    const { g } = this, P = g.player, on = this.open; if (!on && this.there <= 0) { if (this.him?.root.visible) this.gone(); return; }
    this.make();
    { const w = this.was, far = hypot(P.x - w[0], P.z - w[1]) > 2.5 + 40 * dt; w[0] = P.x; w[1] = P.z; if (far) this.there = 0; } // put somewhere else: they are there, too, and not on their way
    const H = this.him!, A = g.avatar, R = A.root; H.same(g.store.data.look, A.coat);
    if (this.there <= 0) { this.there = 0.001; this.waved = false; this.mode = 'same'; this.stuck = 0; const [x, z] = this.target(); this.x = x; this.z = z; if (!this.free(x, z)) this.settle(x, z); H.change(0); }
    if (dt > 0) this.there = max(0, min(1, this.there + (on ? dt : -dt) / 0.28));
    this.T += dt; H.appear(this.there);
    if (this.there <= 0) { this.gone(); return; }
    if (this.meeting) this.together(dt); else if (on) this.move(dt, A.root.rotation.y - PI / 2 + PI); else H.update(dt, 'stand', 0);
    this.y = this.floor(this.x, this.z) ?? this.y;
    const lift = this.mode === 'same' ? max(0, R.position.y - (this.floorAt(P.x, P.z, P.y) ?? R.position.y)) : 0;
    H.root.position.set(this.x, this.y + (P.grounded ? 0 : lift), this.z); H.root.rotation.set(0, this.yaw + PI / 2, 0);
    if (!this.meeting && on) this.act(dt, A.root.rotation.y - PI / 2 + PI);
    H.carry(this.mode === 'same' && on ? A : null); this.block(this.there > 0.5 && !this.meeting && this.gap < 6); this.steps(); this.breath(dt);
  }

  /** Where they would have to be. They come as near as one step, and from there on they give way. */
  target(): [number, number] {
    const P = this.g.player, dx = MIDDLE.x - P.x, dz = MIDDLE.z - P.z, d = hypot(dx, dz), k = d < NEAR / 2 ? (NEAR - d) / max(d, 1e-4) : 1;
    return d < 1e-4 ? [MIDDLE.x + this.lastX * (NEAR / 2), MIDDLE.z + this.lastZ * (NEAR / 2)] : (this.lastX = dx / d, this.lastZ = dz / d, [MIDDLE.x + dx * k, MIDDLE.z + dz * k]);
  }
  private lastX = 1; private lastZ = 0;
  private floorAt(x: number, z: number, y: number) { const f = this.g.world.floor(x, z, y + 0.6); return f ? f.y : null; }
  private floor(x: number, z: number) { return this.floorAt(x, z, this.g.world.surface(x, z).y - 0.25); }
  /** Can somebody stand here? Everything solid counts but themselves. */
  free(x: number, z: number, r = BODY) { this.block(false); const W = this.g.world, y = W.surface(x, z).y, p = W.collision.resolve(x, z, y, y + 1.8, r, 0.5); return hypot(p.x - x, p.z - z) < 0.01 && !W.surface(x, z).water; }
  /** The nearest free place. */
  private settle(x: number, z: number) { for (let r = 0.2; r < 4; r += 0.2) for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI, X = x + cos(a) * r, Z = z + sin(a) * r; if (this.free(X, Z)) { this.x = X; this.z = Z; this.mode = 'stay'; return; } } }

  /** Decide for this picture, and go there. */
  private move(dt: number, yaw: number) {
    const { g } = this, H = this.him!, P = g.player, [tx, tz] = this.target(), ok = this.free(tx, tz), d = hypot(tx - this.x, tz - this.z), far = hypot(P.x - tx, P.z - tz);
    if (this.mode === 'wave') { this.yaw = this.toward(P.x, P.z); if (this.T > WAVE.length) this.go('walk'); return; }
    if (g.quests.has('double') && !this.waved && this.there > 0.9 && far < 45 && this.mode === 'same') { this.waved = true; this.go('wave'); H.change(0.25); return; }
    if (this.mode === 'same') { if (ok && d < 0.05 + 15 * dt) { this.x = tx; this.z = tz; this.yaw = yaw; } else { this.go('stay'); H.change(0.22); } }
    if (this.mode === 'stay' && ok) { if (d < 0.05) { this.x = tx; this.z = tz; this.back(); } else this.go('walk'); }
    if (this.mode !== 'walk') return;
    // They have something to catch up on, and go around what stood in the way.
    const v = min(9, max(2.4, hypot(P.vx, P.vz) * 1.35 + 0.8)), step = v * dt; if (step >= d && ok) { this.x = tx; this.z = tz; this.back(); return; }
    if (!ok && d < 0.6) { this.go('stay'); return; }
    if (d < this.best - 0.04) { this.best = d; this.stuck = 0; } else this.stuck += dt;
    // Straight ahead if that is free, else along whatever is there, always with the same shoulder to it.
    const to = Math.atan2(-(tx - this.x), -(tz - this.z)), look = min(0.5, d), way = (a: number) => this.free(this.x - sin(a) * look, this.z - cos(a) * look) && this.free(this.x - sin(a) * 0.18, this.z - cos(a) * 0.18);
    let a = to; if (!way(to)) { let found = false; for (const e of [0.45, 0.9, 1.35, 1.8, 2.3, 2.8]) { for (const h of this.bent ? [this.hand] : [this.hand, -this.hand]) if (way(to + e * h)) { a = to + e * h; if (!this.bent) this.hand = h; found = true; break; } if (found) break; } this.bent = true; if (!found) { this.bent = false; this.hand = -this.hand; } } else this.bent = false;
    const W = g.world, y = W.surface(this.x, this.z).y, q = W.collision.resolve(this.x - sin(a) * step, this.z - cos(a) * step, y, y + 1.8, BODY, 0.5), mx = q.x - this.x, mz = q.z - this.z;
    if (hypot(mx, mz) < 0.5) { this.x = q.x; this.z = q.z; if (hypot(mx, mz) > step * 0.3 && dt > 0) this.turn(Math.atan2(-mx, -mz), dt); }
    if (this.stuck > 3.5) { this.there = min(this.there, 0.3); if (this.there <= 0.31 && ok) { this.x = tx; this.z = tz; this.back(); } } // no way around: they are simply there again
  }
  private go(m: Mode) { this.mode = m; this.T = 0; this.stuck = 0; this.best = 1e9; }
  private back() { this.go('same'); this.him!.change(0.2); }
  private toward(x: number, z: number) { return Math.atan2(-(x - this.x), -(z - this.z)); }
  private turn(to: number, dt: number) { this.yaw += Math.atan2(sin(to - this.yaw), cos(to - this.yaw)) * (1 - exp(-9 * dt)); }

  /** The pose that goes with it. */
  private act(dt: number, _yaw: number) {
    const H = this.him!;
    if (this.mode === 'same') H.mimic(this.g.avatar, dt); else H.update(dt, 'stand', 0, this.mode === 'wave' ? { over: (this.over ??= { motion: WAVE, t: 0 }) } : (this.over = null, {}));
  }
  private over: { motion: typeof WAVE; t: number } | null = null;

  /** Nobody walks through them. In the middle they need more room: past it one would have to be on the other side of oneself. */
  private block(on: boolean) {
    const M = this.g.world.collision.moving, p = this.prism, r = this.mode === 'same' && hypot(this.x - MIDDLE.x, this.z - MIDDLE.z) < 1 ? NEAR - RADIUS + 0.02 : 0.24; if (on !== this.solid) { this.solid = on; if (on) M.push(p); else M.splice(M.indexOf(p), 1); }
    if (!on) return; const q = p.rings[0]; for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; q[i * 2] = this.x + cos(a) * r; q[i * 2 + 1] = this.z + sin(a) * r; }
    p.minX = this.x - r; p.maxX = this.x + r; p.minZ = this.z - r; p.maxZ = this.z + r; p.z0 = this.y; p.z1 = this.y + 1.8;
  }
  private gone() { this.there = 0; this.block(false); if (this.him) { this.him.appear(0); this.him.carry(null); } this.mode = 'same'; }

  /** Prints in the snow come from both, and no sound from one. */
  private heard: Game['avatar']['onstep'] = null;
  private steps() {
    const { g } = this, A = g.avatar, H = this.him!; H.onstep = (f, _k, x, z) => this.mark(f, x, z);
    if (A.onstep !== this.heard) { const was = A.onstep; this.heard = (f, k, x, z) => { was?.(f, k, x, z); if (this.there > 0.5 && this.mode === 'same' && !this.meeting) this.mark(f, 2 * MIDDLE.x - x + (this.x - (2 * MIDDLE.x - g.player.x)), 2 * MIDDLE.z - z + (this.z - (2 * MIDDLE.z - g.player.z))); }; A.onstep = this.heard; }
  }
  private mark(f: 0 | 1, x: number, z: number) { this.g.garage.tread.mark(f, x, z, this.y + 0.5, this.yaw); }
  private breath(dt: number) {
    if (dt <= 0 || U.uSnow.value < 0.12 && this.g.stage.conditions.snow < 0.05 || (this.puff -= dt) > 0) return; this.puff = 2.6 + Math.random() * 0.5; const { g } = this, P = g.player, a = g.avatar.root.rotation.y - PI / 2;
    for (const [x, y, z, w, me] of [[P.x, P.y, P.z, a, true], [this.x, this.y, this.z, this.yaw, false]] as const) { const fx = -sin(w), fz = -cos(w), k = me && g.first ? 0.42 : 0.17; for (let i = 0; i < 3; i++) g.fx.add(x + fx * k, y + 1.52, z + fz * k, fx * (0.45 + i * 0.12), 0.08 + i * 0.03, fz * (0.45 + i * 0.12), 1.3, 0.05, 0xf4f8fc, me && g.first ? 0.05 : 0.16, 0.26, -0.03); }
  }

  // ----------------------------------------------------------- the middle --
  meet() {
    const { g } = this, P = g.player, dx = this.x - P.x, dz = this.z - P.z, yaw = Math.atan2(-dx, -dz), has = (g.store.data.fish.junk.boot ?? 0) > 0, kind: Kind = g.quests.has('double') ? 'only' : has ? 'full' : 'short', s = sin(yaw), c = cos(yaw);
    const act: Act = { title: '', keys: [E('Step back'), VIEW], music: 'none', easy: true, update: (dt) => this.step(dt), pose: (dt) => { const R = g.avatar.root, m = this.meeting; if (!m) return; R.visible = true; R.position.set(P.x, P.y, P.z); R.rotation.set(0, m.yaw + PI / 2, 0); g.avatar.update(dt, 'ride', 0, { pose: mine(m.t, m.kind, sin(this.T * 0.9)) }); this.gear(); }, view: (dt, cam) => this.view(dt, cam), cancel: () => this.part() };
    // The palm of the right hand is ahead and a little to the right, and between two such hands lies the middle of the street.
    this.meeting = { kind, t: 0, act, own: null, other: null, x: MIDDLE.x + s * PALM[0] - c * PALM[2], z: MIDDLE.z + c * PALM[0] + s * PALM[2], from: [P.x, P.z], yaw, done: 0 }; this.go('met'); this.him!.change(0.25); P.autoRun = false; this.block(false); g.act = act;
  }
  private step(dt: number) {
    const m = this.meeting!, { g } = this, P = g.player, was = m.t; m.t += dt; this.T += dt; const at = (s: number) => was < s && m.t >= s, k = 1 - exp(-9 * dt); P.vx = P.vy = P.vz = 0;
    P.x += (m.x - P.x) * (m.t > 0.5 ? 1 : k); P.z += (m.z - P.z) * (m.t > 0.5 ? 1 : k); P.y = this.floorAt(P.x, P.z, P.y) ?? P.y; P.eyeY += (P.y + 1.66 - P.eyeY) * k; P.grounded = true;
    if (g.input.hit('KeyE') && m.t > 0.3) { g.input.eat('KeyE'); this.end(); return; }
    if (at(CLAP)) { audio.play('clap', 1.1); if (g.quests.at('double') === 0) g.quests.hint('double'); }
    if (m.kind === 'short' && at(PITY)) { g.quests.step('double', 1); g.quests.hint('double'); g.hud.say('Come back with the other.', 4); }
    if (m.kind === 'full') { if (at(GIVE)) audio.play('bag', 0.6); if (at(FULL - 1.1)) g.quests.complete('double'); }
    if (m.t >= lengthOf(m.kind)) this.end();
  }
  private together(dt: number) { const m = this.meeting!, P = this.g.player, H = this.him!; this.x = 2 * MIDDLE.x - P.x; this.z = 2 * MIDDLE.z - P.z; this.yaw = m.yaw + PI; const y = this.floor(this.x, this.z) ?? this.y; H.root.position.set(this.x, y, this.z); H.root.rotation.set(0, this.yaw + PI / 2, 0); H.update(dt, 'ride', 0, { pose: theirs(m.t, m.kind, sin(this.T * 0.9)) }); }
  /** Boots: in the hand of whoever has them at the moment. They come from behind the back. */
  private gear() {
    const m = this.meeting!, { g } = this, t = m.t, H = this.him!; if (m.kind === 'only') return;
    const show = t > SHOWN - 0.62 && (m.kind === 'full' || t < AWAY), hold = (o: THREE.Object3D, A: Second | Game['avatar'], i: 0 | 1) => { const p = A.joint(i ? 'handL' : 'handR'); if (o.parent !== A.root) A.root.add(o); o.position.set(p[0] + 0.085, p[1] - 0.012, p[2]); o.rotation.set(0, 0, 0.1); };
    if (show && !m.other) m.other = right(); if (m.other) { m.other.visible = show; if (m.kind === 'full' && t > GIVE) hold(m.other, g.avatar, 0); else hold(m.other, H, 0); }
    if (m.kind === 'full' && t > PAIR - 0.72) { m.own ??= left(); hold(m.own, g.avatar, 1); }
  }
  private view(dt: number, cam: THREE.PerspectiveCamera): boolean | 'own' {
    const { g } = this, P = g.player, m = this.meeting!; if (g.first) {
      // Eyes on their eyes, and later on what they hold. The camera is a little ahead of the neck, or the hands would not reach each other.
      const boot = m.kind !== 'only' && m.t > SHOWN - 0.5 && !(m.kind === 'short' && m.t > PITY - 0.7) && !(m.kind === 'full' && m.t > KEEP + 0.3), to = this.toward(P.x, P.z) + PI, k = 1 - exp(-(m.t < 1 ? 7 : 3) * dt);
      P.yaw += Math.atan2(sin(to - P.yaw), cos(to - P.yaw)) * k; P.pitch += ((boot ? -0.58 : m.t < 1.4 ? -0.08 : -0.04) - P.pitch) * (1 - exp(-3.2 * dt)); g.rig.first(P.x - sin(m.yaw) * 0.13, P.eyeY, P.z - cos(m.yaw) * 0.13, P.yaw, P.pitch); return g.under(dt, cam.position); }
    // From the side, a little to the player's back.
    const s = sin(m.yaw), c = cos(m.yaw), y = this.y + 1.5, x = MIDDLE.x + c * 2.05 + s * 0.75, z = MIDDLE.z - s * 2.05 + c * 0.75; cam.position.set(x, y, z); cam.rotation.set(-0.13, Math.atan2(-(MIDDLE.x - x), -(MIDDLE.z - z)), 0); return true;
  }
  private end() { const { g } = this; if (this.meeting && g.act === this.meeting.act) g.act = null; this.part(); }
  /** However it ends: boots away, everybody on their own feet. */
  private part() {
    const m = this.meeting; if (!m) return; this.meeting = null; for (const o of [m.own, m.other]) if (o) { o.removeFromParent(); (o as THREE.Mesh).geometry.dispose(); }
    const P = this.g.player; P.eyeY = P.y + 1.66; this.go('walk'); this.best = 1e9; this.him?.change(0.25); this.g.rig.cut();
  }
  /** For film strips and suites. */
  get parts() { return { him: this.him, meeting: this.meeting, out: [OUT_R, OUT_L] }; }
}
