import * as THREE from 'three';
import { clip, type Motion } from '../../anim/clips';
import { standUp } from '../../anim/made';
import type { Pose } from '../../anim/solve';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import type { Act, Game } from '../../game/game';
import { frame } from '../baseball/frame';
import type { Bill, Show } from '../musicbox/show';
import { lean } from '../shows/cues';
import { E, seated, type Tune } from '../shows/kit';
import { Cinema } from './cinema';
import { effect, pit } from './score';
import type { Print } from './takes';

/** Deep down in the seat, until nothing is left but a hat. */
const slid = (k: number): Pose => { const p = seated(0.45, 0.1 + 0.86 * k); p.hip = [0.02 + 0.36 * k, 0.55 - 0.27 * k, 0]; p.look = -0.1 + 1.0 * k; p.feet = [[0.44 + 0.2 * k, 0.075, 0.13], [0.42 + 0.2 * k, 0.075, -0.13]]; p.hands = [[0.2 + 0.2 * k, 0.7 - 0.02 * k, 0.17], [0.2 + 0.2 * k, 0.7 - 0.02 * k, -0.17]]; return p; };

/** The player's own film at the Music Box, and what happens when the lights come on: everybody turns around. */
export class Premiere implements Bill {
  readonly note: string; readonly jokes: readonly (readonly [number, number])[]; readonly cinema: Cinema; private music: Tune;
  /** What the star does about it. */
  doing: 'sits' | 'bows' | 'hides' = 'sits'; private since = 0; private low = 0; private act: Act | null = null; private seat = { x: 0, y: 0, z: 0, yaw: 0 }; private quiet = false; private shut = false;
  constructor(private g: Game, private show_: Show, print: Print, private closed: () => void) {
    this.cinema = new Cinema(print, () => g.stage.renderer); const c = this.cinema.cut; this.note = c.title.replace(/\w\S*/g, (w) => w[0] + w.slice(1).toLowerCase()).replace(/^The/, 'The'); this.jokes = c.jokes; const at = g.player; void at;
    this.music = pit(c, () => 0.95); void this.cinema.studio.ready(g.stage.renderer);
  }
  get length() { return this.cinema.length; }
  get glow() { return this.cinema.glow; }
  get map() { return this.cinema.map; }
  show(t: number) { this.cinema.show(t); }
  blank() { this.cinema.blank(); }
  rewind() { this.music.rewind(); this.doing = 'sits'; this.low = this.since = 0; this.quiet = this.shut = this.done_ = false; }
  play(t: number, a: number) { this.music.play(t); for (const [s, what, n] of this.cinema.cut.noises) if (s > a && s <= t) effect(what, n, 0.8); if (Math.floor(t * 16) !== Math.floor(a * 16)) audio.hiss(3400, 2.5, 0.01, 0.03); }

  sat(act: Act, seat: { x: number; y: number; z: number; yaw: number }) {
    const { g } = this; this.act = act; this.seat = seat; act.game = 'extra'; act.music = 'none'; frame(true);
    g.avatar.dress({ ...g.store.data.look, hat: 'boater' }); // from the production, for the evening
    const pose = act.pose!; act.pose = (dt) => { if (this.doing === 'sits' && !this.low) { pose(dt); return; } this.pose(dt); };
  }
  /** The first press of E is for the audience. */
  busy() { if (this.quiet || this.doing !== 'sits') return false; this.doing = 'bows'; this.since = 0; this.show_.applaud(5); audio.play('mount', 0.4); this.keys(); return true; }
  private keys() { const a = this.act; if (a) a.keys = this.doing === 'sits' ? [E('Bow'), key('KeyC', 'C', 'Slide down')] : this.doing === 'hides' ? [key('KeyC', 'C', 'Come up'), E('Leave')] : [E('Leave')]; }

  after(dt: number, t: number) {
    const { g, act } = this; this.since += dt; if (!act) return;
    if (!this.shut) { act.note = 'The end'; if (t > 1.15) { this.shut = true; this.keys(); act.note = 'They have noticed'; } }
    if (!this.done_ && t > 2.6) { this.done_ = true; this.closed(); }
    if (this.shut && g.input.hit('KeyC') && this.doing !== 'bows') { g.input.eat('KeyC'); this.doing = this.doing === 'hides' ? 'sits' : 'hides'; this.quiet = this.doing === 'hides'; this.keys(); }
    this.low = Math.max(0, Math.min(1, this.low + (this.doing === 'hides' ? dt / 1.5 : -dt / 0.7)));
  }
  private done_ = false;

  private pose(dt: number) {
    const A = this.g.avatar, R = A.root, s = this.seat, up = standUp(0.45), bow = clip('bow'), t = this.since; R.visible = true; R.rotation.set(0, s.yaw + Math.PI / 2, 0);
    if (this.doing === 'bows') { const f = 0.36; R.position.set(s.x - Math.sin(s.yaw) * f, s.y, s.z - Math.cos(s.yaw) * f); const m: Motion = t < up.length ? up : t < up.length + bow.length * 2 ? bow : clip('idle'), q = t < up.length ? t : t < up.length + bow.length * 2 ? (t - up.length) % bow.length : t % 5; A.update(dt, 'ride', 0, { motion: { motion: m, t: q } }); return; }
    R.position.set(s.x, s.y, s.z); const k = this.low; A.update(dt, 'ride', 0, { pose: slid(k * k * (3 - 2 * k)) });
  }

  /** From the stage, where one sees what the star sees: rows of heads that turn around. */
  view(_dt: number, cam: THREE.PerspectiveCamera, t: number) {
    if (t < 1.0) return false; const s = this.seat, f = [-Math.sin(s.yaw), -Math.cos(s.yaw)], r = [Math.cos(s.yaw), -Math.sin(s.yaw)], d = 6.2 - Math.min(0.9, (t - 1) * 0.12), up = 1.25;
    cam.position.set(s.x + f[0] * d + r[0] * 1.9, s.y + 1.9, s.z + f[1] * d + r[1] * 1.9); cam.up.set(0, 1, 0); cam.lookAt(s.x, s.y + up, s.z); lean(this.g, cam, [s.x, s.y + up, s.z], 4.6, 3.0, 1); return true;
  }
  done() { this.act = null; frame(false); const { g } = this; g.avatar.dress(g.store.data.look); }
  dispose() { this.cinema.dispose(); }
}
