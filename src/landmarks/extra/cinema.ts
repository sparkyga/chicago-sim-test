import * as THREE from 'three';
import { type Cut, cut, PACE, type Shot } from './cutter';
import type { AfricaReel } from './africa';
import { HouseReel } from './house';
import { FPS, FRONTS } from './plan';
import type { Lens, Reel } from './reel';
import { Studio } from './studio';
import { Player, type Print, REELS } from './takes';

const soft = (t: number, a: number, b: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const V = new THREE.Vector3();

/** Shows the player's own film: plays the takes again on the little stage and points a camera at them. Nothing but the keys was ever recorded. */
export class Cinema {
  readonly studio: Studio; readonly cut: Cut;
  private reel: Reel | null = null; private take = -1; private keys: Player | null = null; private last = -1; private shot: Shot | null = null;
  constructor(private p: Print, private r: () => THREE.WebGLRenderer) { this.cut = cut(p); this.studio = new Studio(p.look); }
  get map() { return this.studio.map; }
  get glow() { return this.studio.glow; }
  get length() { return this.cut.length; }

  /** Go to a second of a take. Backwards means from its beginning; the last moment before it is played in full, so that nobody is caught in the middle of a step. */
  seek(take: number, t: number) {
    const S = this.studio, fresh = take !== this.take || !this.reel || t < this.reel.t - 0.02;
    if (fresh) { S.cast.clear(); HouseReel.mend(S.cast); this.take = take; this.reel = REELS[this.p.takes[take].id](); this.keys = new Player(this.p.takes[take].keys); }
    const R = this.reel!, k = this.keys!, jump = t - R.t > 0.5; if (jump) while (R.t < t - 0.5) R.step(k.next());
    let was = R.t, n = 0; while (R.t < t) { R.step(k.next()); if (++n % 3 === 0) { R.pose(S.cast, R.t - was); was = R.t; } } if (R.t > was) R.pose(S.cast, R.t - was);
    return R;
  }
  /** The camera for a shot: on its tripod, or with a long lens on somebody's face. */
  lens(R: Reel, eye: Shot['eye']): Lens {
    const l = R.lens(), c = this.studio.cast; if (eye === 'wide' || !eye) return l;
    if (eye === 'hole') { const z = (R as HouseReel).z; return { ...l, to: [FRONTS, 5.0, z + 0.25], fov: 15 }; }
    if (eye === 'lion') return { ...l, to: [0, 1.25, (R as AfricaReel).z + 0.55], fov: 11.5 };
    const a = eye === 'law' ? c.law : eye === 'joiner' ? c.joiner : c.star; a.A.root.updateMatrixWorld(true); a.A.part('head').getWorldPosition(V);
    const d = Math.hypot(V.x - l.x, V.z - l.z), tall = eye === 'joiner' ? 1.7 : eye === 'law' ? 2.6 : 1.15, low = eye === 'joiner' ? -0.2 : eye === 'law' ? -0.75 : 0.0;
    this.eyes.lerp(V, this.hold ? 1 : 0.35); this.hold = false; return { ...l, y: 1.5, to: [this.eyes.x, this.eyes.y + low + 0.05, this.eyes.z], fov: (2 * Math.atan(tall / 2 / d) * 180) / Math.PI };
  }
  private eyes = new THREE.Vector3(); private hold = true;

  /** Second `t` of the film. Does nothing until the next picture is due. */
  show(t: number) { const f = Math.floor(t * FPS); if (f === this.last) return; this.last = f; this.frame(f / FPS, f); }
  frame(t: number, f: number) {
    const { shots } = this.cut, S = this.studio, s = shots.findLast((q) => q.at <= t + 1e-6) ?? shots[0], u = t - s.at, P = S.print; P.frame = f; P.snow = this.p.snow; P.flash = 0;
    if (s !== this.shot) { this.shot = s; this.hold = true; if (u < 1 / FPS) P.flash = 0.12; }
    if (s.card) { P.card = 1; P.iris = s === shots[0] ? soft(u, 0, 0.6) * 1.1 : s === shots.at(-1) ? 1.1 * (1 - soft(u, s.s - 0.7, s.s - 0.1)) : 1.2; P.ix = P.iy = 0.5; S.title(s.card, s.px, s.small); S.take(this.r()); return; }
    P.card = 0; const R = this.seek(s.take!, s.from! + u * PACE); S.aim(this.lens(R, s.eye), R); S.settle(R);
    // The iris opens on the whole picture and closes around a head.
    P.iris = 1.2; P.ix = P.iy = 0.5; if (s.opens) P.iris = 1.1 * soft(u, 0, 0.5); if (s.shuts) { const k = soft(u, s.s - 0.75, s.s - 0.05); if (k > 0) { const a = s.eye === 'law' ? S.cast.law : S.cast.star; a.A.root.updateMatrixWorld(true); a.A.part('head').getWorldPosition(V); V.y += 0.08; S.cam.updateMatrixWorld(); V.project(S.cam); P.ix = V.x / 2 + 0.5; P.iy = V.y / 2 + 0.5; P.iris = 1.2 * (1 - k); } }
    S.take(this.r());
  }
  /** Black, before the projector has started. */
  blank() { this.last = -1; const S = this.studio, P = S.print; S.title([''], 10); P.card = 1; P.iris = 0; S.take(this.r()); S.glow = 0; }
  dispose() { this.studio.dispose(); }
}
