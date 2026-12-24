import * as THREE from 'three';
import { audio } from '../../core/audio';
import { seen } from '../../game/seen';
import { U } from '../../render/materials';
import { ease } from '../shows/kit';
import type { Lantern } from '../table';
import { Hand, handmade } from './hand';
import type { Placed } from './out';
import { SCALE } from './plan';
import { set } from './reach';
import { WOOL } from './room';
import { thing } from './things';

const { sin, cos, PI, hypot, min } = Math;
/** Seconds of the whole visit. */
export const LONG = 17;
/** The end of the story. Whoever works in the lantern is never there. But when the player stands in the street below the thing they have put down, a hand comes out of the haze, in the green
 *  cardigan from the chair, turns it a little, because it was crooked, pats it, and goes. */
export class Visitor {
  t = -1; private p: Placed | null = null; private a0 = 0; private hand: Hand | null = null; private wait = 0; private look = 0; private from = 0; private make: Generator<void, THREE.BufferGeometry> | null = null;
  constructor(private T: Lantern) {}
  get here() { return this.t >= 0; }

  update(dt: number) {
    const T = this.T, g = T.g; if (dt <= 0) return; if (this.here) { this.play(dt); return; }
    if (g.quests.at('table') < 2 || g.quests.has('table') || T.inside || g.races.on || !T.out.list.length) return;
    if (!this.hand) { this.form(3); return; }
    if ((this.wait -= dt) > 0) return; this.wait = 0.25;
    // From below, close enough, and for a good second.
    // What one sees of it is its near side: a point in front of it, at two heights. Its own walls would hide what lies behind them.
    const P = g.player, near = T.out.list.find((p) => { const dx = P.x - p.x, dz = P.z - p.z, d = hypot(dx, dz), h = thing(p.id).high, r = Math.max(...thing(p.id).solid.map((l) => Math.abs(l[2]) + l[4])) + 5, k = min(1, r / (d || 1)); return p.mesh && d > 40 && d < 400 && P.y < p.y + h * 0.5 && [0.85, 0.5].some((q) => seen(g, p.x + dx * k, p.y + h * q, p.z + dz * k, 4)); });
    this.look = near && !g.act ? this.look + 0.25 : 0; if (near && this.look >= 1.5) this.begin(near);
  }
  /** Model the hand, for so many milliseconds. */
  private form(ms: number) {
    const T = this.T, t0 = performance.now(); this.make ??= handmade(true); let r = this.make.next(); while (!r.done && performance.now() - t0 < ms) r = this.make.next();
    if (r.done) { this.make = null; this.hand = new Hand(r.value, { ...T.g.store.data.look, skin: 'tan' }, WOOL); this.hand.big.visible = false; T.sky.add(this.hand.big); }
  }
  begin(p: Placed) {
    if (!this.hand) this.form(1e9);
    const P = this.T.g.player; this.p = p; this.a0 = p.a; this.t = 0; this.look = 0;
    // The arm comes from behind the thing and from the side, so that whoever stands here sees all of it.
    this.from = Math.atan2(p.z - P.z, p.x - P.x) + 0.95;
  }
  private play(dt: number) {
    const T = this.T, g = T.g, p = this.p!, h = this.hand!, was = this.t, t = (this.t += dt), on = (s: number) => was < s && t >= s;
    if (!T.out.list.includes(p) || g.races.on || T.inside) { this.end(false); return; }
    audio.own(); const [x, y, z] = T.out.top(p), d = hypot(g.player.x - p.x, g.player.z - p.z), near = min(1, 260 / (d + 60));
    // Down in six seconds, a turn, three pats, and up again.
    const down = ease(t, 0, 5.6), up = ease(t, 12.6, LONG), pinch = ease(t, 3.8, 5.7) * (1 - ease(t, 8.3, 9.2)), pat = t > 9.4 && t < 12.4 ? Math.abs(sin((t - 9.4) * PI)) : 0, turn = ease(t, 6.2, 8.0), away = ease(t, 8.3, 9.4);
    p.a = this.a0 + 0.16 * turn; if (p.mesh) p.mesh.rotation.y = p.a;
    const high = 760 * (1 - down) + 820 * up + 9 * away + 26 * pat, dx = cos(this.from), dz = sin(this.from), side = (1 - down) * 330 + up * 300, at = new THREE.Vector3(x + dx * side, y - 3 + high, z + dz * side), a = Math.atan2(dz, -dx) + 0.16 * turn * (1 - away);
    h.big.visible = true; set(h, true, { x: 0, z: 0, y: 0, turn: a, pitch: 0.42 + 0.2 * pinch - 0.12 * pat, pinch, let: ease(t, 8.2, 8.7) * (1 - ease(t, 9.2, 9.8)), tip: 0 }, at, SCALE, new THREE.Vector3(x + dx * 1400, y + 1000, z + dz * 1400), 0.64);
    U.uOver.value.set(h.big.position.x - dx * 190, h.big.position.y, h.big.position.z - dz * 190, 0.72 * down * (1 - up)); U.uOverD.value.set(-dx, -dz);
    if (on(0.2)) audio.hiss(150, 0.5, 0.30 * near, 6, 0, 2.4, 'lowpass', 90); if (on(5.65)) audio.tone(120, 0.10 * near, 0.3, 'triangle', 0, 0.01, 70);
    if (on(6.2)) { audio.tone(70, 0.20 * near, 1.9, 'sawtooth', 0, 0.3, 96, [220, 1.2]); audio.hiss(260, 2.2, 0.26 * near, 1.8, 0, 0.3); } for (const s of [9.9, 10.9, 11.9]) if (on(s + 0.5)) { audio.tone(64, 0.34 * near, 0.7, 'sine', 0, 0.008, 40); audio.hiss(160, 0.6, 0.30 * near, 0.5, 0, 0.01, 'lowpass', 60); if (d < 260) T.shake = 0.5; }
    if (on(12.8)) audio.hiss(150, 0.5, 0.24 * near, 5, 0, 1.6, 'lowpass', 90);
    if (t >= LONG) this.end(true);
  }
  private end(full: boolean) {
    const T = this.T, g = T.g, p = this.p; this.t = -1; this.p = null; if (this.hand) this.hand.big.visible = false; if (!T.reach.on) U.uOver.value.w = 0; if (!p) return;
    if (T.out.list.includes(p)) { p.a = full ? this.a0 + 0.16 : this.a0; if (p.mesh) p.mesh.rotation.y = p.a; g.store.data.counts[`table.${p.id}.a`] = Math.round(p.a * 100); g.store.touch(); T.out.again(p); }
    if (full) { g.quests.complete('table'); if (this.hand) { T.sky.remove(this.hand.big); this.hand.dispose(); this.hand = null; } }
  }
}
