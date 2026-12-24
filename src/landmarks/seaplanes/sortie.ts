import type * as THREE from 'three';
import type { Key } from '../../core/input';
import { key } from '../../core/input';
import type { News } from '../../game/flight';
import type { Act, Game } from '../../game/game';
import { controls } from '../../game/pilot';
import type { Vehicle } from '../../game/vehicles';
import { card } from '../../ui/card';
import { Board } from './board';

/** The jetty: its shore end, the deck of the float, and where the plane is tied up behind it. */
export const JETTY = { x: 1737.5, z: -612, gang: 19.5, float: 9 };
/** Where somebody stands who comes back from a flight, and looks at. */
export const ASHORE = { x: 1729.5, z: -611, look: [1760, -612] as [number, number] };
/** Open water off the jetty, nose to the lake. */
export const AFLOAT = { x: 1812, z: -628, yaw: -Math.PI / 2 };

export interface From { x: number; y?: number; z: number; yaw: number; v?: number }
interface Plan {
  update: (dt: number) => void;
  /** R flies it again. */
  again?: () => void;
  /** Backspace, or a tap on the task: leave out this step. */
  skip?: () => void;
  end?: () => void;
  /** What happens to the plane, for whoever counts. */
  news?: (n: News, v: Vehicle) => void;
  /** Puts the camera somewhere else for a moment. */
  view?: (dt: number, cam: THREE.PerspectiveCamera) => boolean;
  /** A clock or a score at the top, with a list of what there is to do. */
  board?: string[];
  /** Id of the small game this is. */
  game?: string;
  /** For the soundtrack, if it is not simply a small game. */
  music?: Act['music'];
}

/** A short flight in a plane that is lent, whether it is unlocked or not: a lesson, a landing, a minute of tricks. */
export class Sortie {
  readonly v: Vehicle; readonly board: Board | null = null; private act: Act; private held = 0; private fresh = ''; private keys: Key[]; private done = false;
  constructor(private g: Game, title: string, at: From, private o: Plan) {
    const G = g.garage, W = g.world, y = W.surface(at.x, at.z).y;
    this.v = G.board('plane', at.x, at.z, at.yaw);
    this.put(at, y);
    const keys = controls(g.hud.touch, g.input.padded);
    if (o.again) keys.push(key('KeyR', 'R', 'Again'));
    if (!o.game) keys.push(key('KeyH', 'H', 'Smoke'));
    keys.push(key('KeyE', 'E', 'Leave'), key('KeyV', 'V', 'View'));
    this.keys = keys;
    this.act = { title, keys, drives: true, run: 'Faster', why: 'You are flying', ...(o.game ? { game: o.game } : {}), ...(o.music ? { music: o.music } : {}), update: (dt) => this.update(dt), view: (dt, cam) => this.o.view?.(dt, cam) ?? false, cancel: () => this.stop() };
    if (o.board) this.board = new Board(g.hud.root, o.board);
    if (o.news) G.pilot.onNews.push(o.news);
    document.body.classList.add('sortie');
    g.act = this.act;
  }
  put(at: From, y = this.g.world.surface(at.x, at.z).y) {
    const v = this.v, P = this.g.player;
    v.place(at.x, y + (at.y ?? 0), at.z, at.yaw);
    if (at.y) v.flight!.launch(at.v ?? 42);
    [P.x, P.y, P.z] = [v.x, v.y, v.z]; P.yaw = at.yaw; P.vx = P.vy = P.vz = 0; P.autoRun = false;
    this.g.explore.reset(); this.g.rig.cut();
  }
  /** The round is over. Only what one needs now stays on the screen: again, leave, look. The plane still flies. */
  get over() { return this.done; }
  set over(on: boolean) { this.done = on; this.act.keys = on ? this.keys.filter((k) => ['KeyR', 'KeyE', 'KeyV'].includes(k.code)) : this.keys; this.act.run = on ? '' : 'Faster'; }
  get on() { return this.g.act === this.act && this.g.garage.current === this.v; }
  /** How to do something, for the way the player is playing. */
  how(keys: string, touch: string, pad: string) { return this.g.hud.touch ? touch : this.g.input.padded ? pad : keys; }
  /** The mouse steers. */
  get mouse() { return !this.g.hud.touch && !this.g.input.padded && this.g.settings.flyByMouse; }

  private update(dt: number) {
    if (this.g.garage.current !== this.v) { this.stop(); return; }
    const I = this.g.input;
    if (this.o.skip && I.hit('Backspace')) { I.eat('Backspace'); this.o.skip(); }
    // Held for a moment, as in a race, so that a slip of the finger ends nothing.
    for (const k of ['KeyR', 'KeyE']) if (I.hit(k)) { this.fresh = k; I.eat(k); }
    if (this.fresh && I.held(this.fresh)) { if ((this.held += dt) > (this.over ? 0.02 : 0.4)) { const k = this.fresh; this.fresh = ''; this.held = 0; if (k === 'KeyE') { this.home(); return; } if (this.o.again) { this.o.again(); return; } } } else this.held = 0;
    this.o.update(dt);
    this.board?.update(dt);
  }
  /** Taken away by something else, such as a jump on the map. */
  private stop() {
    const { g, o } = this, l = g.garage.pilot.onNews, k = o.news ? l.indexOf(o.news) : -1;
    if (g.act === this.act) g.act = null;
    if (k >= 0) l.splice(k, 1);
    this.board?.dispose(); g.hud.setTask(null); card(g).close();
    document.body.classList.remove('sortie');
    const f = o.end; o.end = undefined; f?.();
  }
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
