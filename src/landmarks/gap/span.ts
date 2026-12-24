import * as THREE from 'three';
import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import type { Walker } from '../street/walkers';
import type { Car } from '../street/traffic';
import type { StreetLife } from '../street/life';
import { spot, top, turn, type Way } from '../exteriors/crossings';
import type { Kit } from '../exteriors/kit';
import { BARS } from '../street/closed';
import { follow, GATES, type Works } from './leaves';
import { ARM, DEG, EAST, MID, WEST } from './model';

const { max, min, abs, cos, sin, sqrt, floor } = Math;
/** Who is on the bridge: the player, a car, a walker. */
export type Aboard = 'you' | 'yours' | 'car' | 'walker' | null;

/** The bridge at Cortland Street as a machine: two leaves, two gates, bells and lamps, and the rule that nobody stands on it while it moves. It knows nothing about who rings or why. */
export class Span {
  /** How far the leaves stand up, in radians, and how far the gates are down, 0 to 1. */
  a = 0; gate = [0, 0];
  /** Bells and red lamps. */
  alarm = false;
  private w: Way | null = null; private live: Works | null = null; private closed = true;
  private was = 0; private bell = 0; private tooth = 0; private groan = 0; private t = 0;
  /** The line of the bridge: its turn, for whoever puts something on it. */
  turn = 0;

  constructor(readonly g: Game) { g.each.push((dt) => this.update(dt)); }
  /** Its frame: `s` along the bridge from the west, `o` across it to the south, as in river.ts. Set before anything is built. */
  set way(w: Way) { this.w = w; this.turn = turn(w); }
  get way() { return this.w!; }
  /** Is it there to be moved? */
  get ready() { return !!this.live; }

  /** The bridge has been built, or built again. */
  works(k: Kit, W: Works) {
    this.live = W; const { g } = this;
    if (this.closed) this.solid(true); else { g.world.collision.add(W.open.solids); g.world.collision.moving.push(...W.hulls); }
    k.gone.push(() => { if (this.closed) this.solid(false, W); else { g.world.collision.remove(W.open.solids); this.unhull(W); } if (this.live === W) this.live = null; });
    this.show();
  }
  private solid(on: boolean, W = this.live!) { const { world } = this.g; if (on) { world.collision.add(W.shut.solids); world.walks.add(W.shut.floors); } else { world.collision.remove(W.shut.solids); world.walks.remove(W.shut.floors); } }
  private unhull(W: Works) { const M = this.g.world.collision.moving; for (const h of W.hulls) { const i = M.indexOf(h); if (i >= 0) M.splice(i, 1); } }

  /** Put the leaves at an angle. */
  set(a: number) {
    this.a = max(0, a);
    const shut = this.a < 0.002, W = this.live;
    if (W && shut !== this.closed) { this.closed = shut; this.solid(shut); const { collision: C } = this.g.world; if (shut) { C.remove(W.open.solids); this.unhull(W); } else { C.add(W.open.solids); C.moving.push(...W.hulls); } } else if (!W) this.closed = shut;
    this.show();
  }
  private show() {
    const W = this.live; if (!W) return;
    const { a } = this, u = AXIS.set(sin(this.turn), 0, cos(this.turn));
    // The west leaf turns up to the left of its hinge, the east one to the right.
    W.leaves[0].quaternion.setFromAxisAngle(u, a); W.leaves[1].quaternion.setFromAxisAngle(u, -a);
    W.arms.forEach((o, i) => { const k = this.gate[i]; o.rotation.x = (o.userData.t as number) * 1.53 * k * k * (3 - 2 * k); });
    W.alarm.visible = this.alarm;
    if (!this.closed) follow(W.hulls, this.w!, a);
  }

  /** A point of a leaf in the world: which one, metres from its hinge, height over its road, across. */
  on(h: 1 | -1, d: number, up: number, o: number): [number, number, number] { const { a } = this, c = cos(a), n = sin(a), s = (h > 0 ? EAST : WEST) - h * (d * c - up * n), [x, z] = spot(this.w!, s, o); return [x, top(this.w!, h > 0 ? EAST : WEST) + d * n + up * c, z]; }
  /** Along and across, from the world. */
  at(x: number, z: number): [number, number] { const w = this.w!, l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), ux = (w.b[0] - w.a[0]) / l, uz = (w.b[1] - w.a[1]) / l, dx = x - w.a[0], dz = z - w.a[1]; return [dx * ux + dz * uz, dz * ux - dx * uz]; }
  /** On one of the leaves, or so close to the hinge that it matters; at any height one can stand or fly low over it. */
  over(x: number, y: number, z: number, more = 0.6) { const [s, o] = this.at(x, z), w = this.w!; return s > WEST - more && s < EAST + more && o > w.edge[0] - 1 && o < w.edge[1] + 1 && y > top(w, MID) - 1.2 && y < top(w, MID) + 9 + ARM * sin(this.a); }

  /** Who is on it. Whoever goes under it does not count. */
  aboard(): Aboard {
    const { g } = this, P = g.player, v = g.garage.current, life = (g as unknown as { street?: StreetLife }).street;
    if (this.over(P.x, P.y, P.z)) return 'you';
    if (v && v.def.off.some((o) => { const [x, z] = v.forward(o); return this.over(x, v.y, z, 1.4); })) return 'yours';
    // Whoever has passed a gate already still wants to get across.
    for (const c of life?.traffic?.cars ?? []) { const [s, o] = this.at(c.x, c.z); if (s > GATES[0][0] - 2 && s < GATES[1][0] + 2 && abs(o) < 13 && abs(c.y - top(this.w!, MID)) < 3 && (c.hx * cos(this.turn) - c.hz * sin(this.turn) > 0 ? s < EAST + c.len / 2 + 1 : s > WEST - c.len / 2 - 1)) return 'car'; }
    for (const q of life?.walkers?.all ?? []) if (this.over(q.p.x, q.p.y, q.p.z, 1)) return 'walker';
    return null;
  }

  /** Bars down or up, a little at a time. While they are down, traffic waits before them and nobody walks onto the bridge. */
  bars(dt: number, down: boolean, i?: 0 | 1) { for (const j of i === undefined ? [0, 1] : [i]) this.gate[j] = min(1, max(0, this.gate[j] + ((down ? 1 : -1) * dt) / 1.8)); }

  private update(dt: number) {
    if (!this.w) return;
    BARS.length = 0;
    if (!this.live || !(dt > 0)) return;
    this.t += dt;
    const { g } = this, hold = max(this.gate[0], this.gate[1]) > 0.05 || !this.closed;
    if (hold) for (const [s, o] of STOPS) { const [x, z] = spot(this.w, s, o); BARS.push([x, top(this.w, s), z, 1.1]); }
    if (!this.closed) for (const o of [-7.6, -3.2, 3.2, 7.6]) { const h = o > 0 ? WEST - 1.6 : EAST + 1.6, [x, z] = spot(this.w, h, o); BARS.push([x, top(this.w, h), z, 1.1]); }
    if (hold) this.keep();
    this.show();
    // What one hears: the bell of the crossing, motors, teeth, and a hundred years of rust.
    const v = abs(this.a - this.was) / dt / DEG; this.was = this.a; const [x, z] = spot(this.w, MID, 0), near = audio.near(x, z, 260);
    if (this.alarm && (this.bell -= dt) <= 0) { this.bell = 1 / 1.5; const l = 0.12 * near; for (const [f, k, d] of [[1046, 1, 0.5], [2640, 0.35, 0.22], [3920, 0.16, 0.1]]) audio.tone(f, l * k, d, 'sine', 0, 0.002); }
    const run = min(1, v / 2) * near; audio.loop('motor', 0.16 * run, 0.42 + 0.10 * min(1, v / 6)); audio.loop('train', 0.05 * run, 0.7);
    if (v > 0.2 && v < 60) {
      if ((this.tooth += v * dt) > 1.15) { this.tooth = 0; audio.tone(150 + 20 * Math.random(), 0.05 * near, 0.05, 'square', 0, 0.002, 92); audio.hiss(900, 3, 0.05 * near, 0.04); }
      if ((this.groan -= dt) <= 0) { this.groan = 1.6 + 2.2 * Math.random(); const f = 52 + 26 * Math.random(); audio.tone(f, 0.10 * near, 1.5, 'sawtooth', 0, 0.3, f * (1.2 + 0.5 * Math.random()), [420, 1.6]); audio.tone(f * 3.02, 0.035 * near, 1.1, 'sawtooth', 0.2, 0.3, f * 3.6, [900, 3]); }
    }
    void g;
  }

  /** Walkers wait at the hinge and look. Whoever was already on their way goes on. */
  private keep() {
    const life = (this.g as unknown as { street?: StreetLife }).street; if (!life?.walkers) return;
    for (const q of life.walkers.all as Walker[]) { const [s] = this.at(q.p.x, q.p.z), away = min(abs(s - WEST), abs(s - EAST)); if (abs(q.p.y - top(this.w!, WEST)) < 2 && away < 6 && (s < WEST || s > EAST)) { const go = (s < WEST) === (q.forth === this.eastward(q)); if (go) { q.forth = !q.forth; q.next = -1; } } }
  }
  private eastward(q: Walker) { const L = q.line, e = L.n - 1; return this.at(L.x[e], L.z[e])[0] > this.at(L.x[0], L.z[0])[0]; }
  /** A car that has to be off before it may open. */
  clear(c: Car) { return !this.over(c.x, c.y, c.z, c.len / 2 + 0.6); }
}
const AXIS = new THREE.Vector3();
/** Where cars wait, along and across: before each gate, in both lanes. */
const STOPS: [number, number][] = [[GATES[0][0] + 1, 3.2], [GATES[0][0] + 1, 7.6], [GATES[1][0] - 1, -3.2], [GATES[1][0] - 1, -7.6]];
void sqrt; void floor;

const all = new WeakMap<Game, Span>();
export const span = (g: Game) => { let s = all.get(g); if (!s) { all.set(g, (s = new Span(g))); Object.assign(g, { span: s }); } return s; }; // on the game for tests and the console
