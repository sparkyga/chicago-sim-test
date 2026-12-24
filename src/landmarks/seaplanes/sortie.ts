import type { Key } from '../../core/input';
import { key } from '../../core/input';
import type { Act, Game } from '../../game/game';
import type { Vehicle } from '../../game/vehicles';

/** The jetty: its shore end, the deck of the float, and where the plane is tied up behind it. */
export const JETTY = { x: 1737.5, z: -612, gang: 19.5, float: 9 };
/** Where somebody stands who comes back from a flight, and looks at. */
export const ASHORE = { x: 1729.5, z: -611, look: [1760, -612] as [number, number] };
/** Open water off the jetty, nose to the lake. */
export const AFLOAT = { x: 1812, z: -628, yaw: -Math.PI / 2 };

/** A short flight in a plane that is lent, whether it is unlocked or not: a lesson, a landing, a minute of tricks. */
export class Sortie {
  readonly v: Vehicle; private act: Act; private held = 0; private fresh = '';
  over = false;
  constructor(private g: Game, title: string, at: { x: number; y?: number; z: number; yaw: number; v?: number }, private o: { update: (dt: number) => void; again?: () => void; end?: () => void }) {
    const G = g.garage, W = g.world, y = W.surface(at.x, at.z).y;
    this.v = G.board('plane', at.x, at.z, at.yaw);
    this.put(at, y);
    const keys: Key[] = g.hud.touch ? [key('KeyQ', 'Q', 'Trick'), key('KeyS', 'S', 'Slower')] : [key('Space', 'Space', 'Up'), key('KeyC', 'C', 'Down, land'), key('KeyQ', 'Q', 'Trick')];
    if (o.again) keys.push(key('KeyR', 'R', 'Again'));
    keys.push(key('KeyH', 'H', 'Smoke'), key('KeyE', 'E', 'Leave'), key('KeyV', 'V', 'View'));
    this.act = { title, keys, drives: true, run: 'Faster', note: '', why: 'You are flying', update: (dt) => this.update(dt), cancel: () => this.stop() };
    g.act = this.act;
  }
  put(at: { x: number; y?: number; z: number; yaw: number; v?: number }, y = this.g.world.surface(at.x, at.z).y) {
    const v = this.v, P = this.g.player;
    v.place(at.x, y + (at.y ?? 0), at.z, at.yaw);
    if (at.y) v.flight!.launch(at.v ?? 42);
    [P.x, P.y, P.z] = [v.x, v.y, v.z]; P.yaw = at.yaw; P.vx = P.vy = P.vz = 0; P.autoRun = false;
    this.g.explore.reset(); this.g.rig.cut();
  }
  set note(t: string) { this.act.note = t; }
  get on() { return this.g.act === this.act && this.g.garage.current === this.v; }

  private update(dt: number) {
    if (this.g.garage.current !== this.v) { this.stop(); return; }
    const I = this.g.input;
    // Held for a moment, as in a race, so that a slip of the finger ends nothing.
    for (const k of ['KeyR', 'KeyE']) if (I.hit(k)) { this.fresh = k; I.eat(k); }
    if (this.fresh && I.held(this.fresh)) { if ((this.held += dt) > (this.over ? 0.02 : 0.4)) { const k = this.fresh; this.fresh = ''; this.held = 0; if (k === 'KeyE') { this.home(); return; } if (this.o.again) { this.o.again(); return; } } } else this.held = 0;
    this.o.update(dt);
  }
  /** Taken away by something else, such as a jump on the map. */
  private stop() { if (this.g.act === this.act) this.g.act = null; const f = this.o.end; this.o.end = undefined; f?.(); }
  /** Back to the jetty, without the plane if it was only lent. */
  home() {
    const { g, v } = this, keep = g.unlocked(v.def) && v.grounded && v.flight!.wet && Math.hypot(v.x - AFLOAT.x, v.z - AFLOAT.z) < 260;
    this.stop();
    if (keep) return; // one's own plane, close by: simply go on with it
    g.garage.forget(); g.goTo(ASHORE.x, ASHORE.z, { face: ASHORE.look });
  }
}

/** Jump to where something begins, unless the ground there is loaded already. */
export function near(g: Game, x: number, z: number, then: () => void) {
  if (g.settled && Math.hypot(g.player.x - x, g.player.z - z) < 260 && g.world.isReady(x, z, 60)) then(); else g.goTo(x, z, { yaw: 0, then });
}
