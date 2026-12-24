import * as THREE from 'three';
import type { PostureId } from '../../anim/sealion';
import { talk, type Voice } from '../../core/murmur';
import { solid } from '../../game/art';
import type { Game } from '../../game/game';
import { seen } from '../../game/seen';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import { IN_THE_WAY } from '../street/walkers';
import { Shape } from '../../world/build/shape';
import { Lion, Pack } from './lion';
import type { Stray, XZ } from './plan';

const { hypot, random, max, min } = Math;
/** How far a bark is heard, how far one sleeps through, and the speed of a sea lion that has somewhere to be. */
export const EAR = 95, PACE = 1.6;

/** What is special about one of them. All of it but the posture can be left out. */
export interface Scene {
  /** What somebody told the zoo on the phone: where to look. */ call: string;
  posture: PostureId;
  /** Asleep it lies down, unless the joke is that it does not. */ asleep?: PostureId;
  /** Things that belong to it, drawn around its place: x is the way it faces, z its right. `T` is seen from both sides. */
  props?: (S: Shape, T: Shape, o: Outing) => void;
  /** It sits this much more to the left than its things. */ turn?: number;
  /** What one bumps into: x, z, radius, height, in the same frame. */ posts?: [number, number, number, number][];
  /** Once, when everything is there. */ ready?: (o: Outing) => void;
  /** Every frame while it waits. True if it looks after the head itself. */ idle?: (o: Outing, dt: number) => boolean | void;
  /** In the moment somebody says hello. */ hello?: (o: Outing) => void;
  /** Every frame while it answers. */ reply?: (o: Outing, dt: number) => void;
  /** Seconds between its answer and its first step, for something to happen in. */ pause?: number;
  /** When it has answered: how it gets down. It calls `o.walk()` when it is ready. Without it, it simply goes. */ down?: (o: Outing) => void;
  /** Every frame meanwhile. True as long as it needs longer. */ downing?: (o: Outing, dt: number) => boolean;
  /** Every frame while it is on its way. */ off?: (o: Outing, dt: number) => void;
  /** What people around say meanwhile: seconds after the hello. */ talk?: [number, string, string, Voice][];
  /** A line about it, for the bottom of the screen. */ line: string;
  /** May somebody say hello from here? Instead of the usual distance. */ reach?: (o: Outing) => boolean;
  /** Its hello comes before whatever else is offered there. */ first?: boolean;
  /** Height of its place, if it is not the ground. */ y?: (o: Outing) => number;
  dispose?: (o: Outing) => void;
}

export type Phase = 'waits' | 'answers' | 'gets down' | 'goes' | 'home';
/** Those that are out right now, for the suite. */
export const OUT = new Map<number, Outing>();

/** One sea lion where it should not be: it barks, it is greeted, it answers and gallops home. */
export class Outing {
  readonly root = new THREE.Group(); /** Its things, in the frame of its place. */ readonly at = new THREE.Group();
  readonly pack: Pack; readonly L: Lion; phase: Phase = 'waits';
  /** Seconds in this phase, and since it was there. */ t = 0; age = 0; y = 0;
  /** Distance to the player. */ near = 1e9; asleep = false;
  way: { i: number } = { i: 0 }; /** Seconds until its next bark. */ next = 2 + random() * 2; private out = 0; private told = false; private said = 0;
  /** Anything a scene wants to remember. */ readonly mind: Record<string, number> = {}; readonly parts: Record<string, THREE.Object3D> = {};

  constructor(readonly g: Game, readonly s: Stray, readonly scene: Scene, private done: (n: number) => void) {
    const [x, z] = s.at; this.y = g.world.surface(x, z).y; this.y = scene.y?.(this) ?? this.y;
    this.pack = new Pack(g, [{ look: s.look, midi: s.midi }], x, this.y, z); this.L = this.pack.all[0]; this.L.put(x, this.y, z, s.a + (scene.turn ?? 0)); this.root.add(this.pack.herd.mesh, this.at);
    this.at.position.set(x, this.y, z); this.at.rotation.y = s.a;
    if (scene.props) { const S = new Shape(), T = new Shape(); scene.props(S, T, this); if (S.v) this.at.add(solid(S)); if (T.v) this.at.add(solid(T, true)); }
    this.asleep = this.sleepy(); scene.ready?.(this); this.posture(30); this.L.pose(0.01); OUT.set(s.n, this);
  }
  private sleepy() { return U.uNight.value > 0.6; }
  posture(haste = 3) { this.L.hold(this.asleep ? this.scene.asleep ?? 'lie' : this.scene.posture, haste); this.L.body.sleeps = this.asleep; }
  built(): Built { const [x, z] = this.s.at, c = Math.cos(this.s.a), s = Math.sin(this.s.a), posts = (this.scene.posts ?? []).map(([u, v, r, h]) => ({ x: x + u * c + v * s, z: z - u * s + v * c, r, y0: this.y - 0.3, y1: this.y + h })); const way = [this.L, ...posts]; IN_THE_WAY.push(...way); return { root: this.root, solids: { posts }, update: (dt) => this.update(dt), dispose: () => { for (const w of way) { const i = IN_THE_WAY.indexOf(w); if (i >= 0) IN_THE_WAY.splice(i, 1); } this.scene.dispose?.(this); this.pack.dispose(); if (OUT.get(this.s.n) === this) OUT.delete(this.s.n); } }; }
  /** Somebody nearby says something about it. */
  say(who: string, text: string, v: Voice, at: XZ = this.s.at) { return talk(this.g, who, text, v, at); }
  /** The top of whatever is under a point near its own height. */
  ground(x: number, z: number, y = this.L.y) { return this.g.world.floor(x, z, y + 0.6).y; }

  private update(dt: number) {
    if (!(dt > 0)) { this.offer(); return; } const { g, L } = this, P = g.player; this.t += dt; this.age += dt; this.near = hypot(P.x - L.x, P.z - L.z);
    if (this.phase === 'waits') this.waits(dt);
    else if (this.phase === 'answers') this.answers(dt);
    else if (this.phase === 'gets down') { if (!this.scene.downing?.(this, dt) && !L.air(dt) && this.t > 12) this.walk(); }
    else if (this.phase === 'goes') this.goes(dt);
    if (this.phase === 'home') { L.shown = false; this.pack.update(dt); return; }
    if (g.garage.walking && !g.act && this.near < 3) L.shove();
    this.pack.update(dt);
  }

  private waits(dt: number) {
    const { L, scene: C } = this, sleepy = this.sleepy(); if (sleepy !== this.asleep) { this.asleep = sleepy; this.posture(1.4); }
    const own = C.idle?.(this, dt);
    // It has noticed somebody, but it has its dignity: a glance now and then.
    if (!own && !this.asleep) { if (this.near < 9 && Math.sin(this.age * 0.6) > -0.2) L.watchPlayer(); else L.idle(); } else if (this.asleep) { L.body.eye = 0; L.body.eyeUp = 0; }
    if ((this.next -= dt) < 0) { this.next = this.asleep ? 4.2 + random() * 1.4 : 6 + random() * 3; if (this.near < (this.asleep ? 34 : EAR)) { if (this.asleep) L.snore(); else L.bark({ level: 0.75 }); } }
    this.offer();
  }
  /** Also in a frame in which no time passes, or the button would flicker. */
  private offer() {
    const { g, scene: C, s } = this; if (this.phase !== 'waits' || g.act || (!g.garage.walking && !C.reach) || !this.free) return;
    const d = hypot(P(g).x - s.stand[0], P(g).z - s.stand[1]), ok = C.reach ? C.reach(this) : (this.near < s.reach || d < 2) && Math.abs(P(g).y - this.y) < 3.2;
    if (ok) g.prompts.offer({ label: this.asleep ? 'Say hello, quietly' : 'Say hello', dist: C.first ? 0.02 : C.reach ? 2.4 : min(2.4, this.near * 0.35), act: () => this.hello(), ...(g.garage.walking ? {} : { key: 'KeyC', keyName: 'C' }) });
  }
  /** Scenes may hold back: a game is on, a film is running. */ free = true;
  /** Close enough for a wave of the hand. */
  get waved() { return this.phase === 'waits' && this.free && (this.scene.reach ? this.scene.reach(this) : this.near < max(6, this.s.reach)); }

  hello() {
    if (this.phase !== 'waits') return; this.phase = 'answers'; this.t = 0; this.told = false; this.said = 0; if (this.asleep) { this.asleep = false; this.posture(3); }
    this.done(this.s.n); this.scene.hello?.(this);
  }
  private answers(dt: number) {
    const { L, scene: C } = this; L.watchPlayer(); C.reply?.(this, dt); L.body.haste = 5;
    if (!this.told && this.t > 1) { this.told = true; L.bark({ long: 0.55, level: 1, reach: 110, clean: 0.35 }); this.g.hud.say(C.line, 4.5); }
    const q = C.talk?.[this.said]; if (q && this.t > q[0]) { this.said++; this.say(q[1], q[2], q[3]); }
    if (this.told && this.t > 2.3 + (C.pause ?? 0)) { this.phase = 'gets down'; this.t = 0; if (C.down) C.down(this); else this.walk(); }
  }
  /** On its flippers and off. */
  walk() { const { L } = this; L.idle(); L.hold('stand', 6); L.y = this.ground(L.x, L.z, L.y); this.phase = 'goes'; this.t = 0; this.way.i = 0; L.floor = (x, z) => this.ground(x, z) - L.y; }
  private goes(dt: number) {
    const { g, L, s, scene: C } = this, there = L.follow(s.way, this.way, PACE, dt); L.y += (this.ground(L.x, L.z) - L.y) * min(1, dt * 9); C.off?.(this, dt);
    // It is home as soon as nobody sees it any more, and it never goes up in smoke before somebody's eyes.
    // Behind the player's back does not count: they may turn round.
    const c = g.stage.camera.position, eye = [0.3, 0.9].some((h) => !g.world.hidden(c.x, c.y, c.z, L.x, L.y + h * L.look.size, L.z)); this.out = (eye && L.far < 45) || (L.far < 75 && seen(g, L.x, L.y + 0.5, L.z, 0.7 * L.look.size)) ? 0 : this.out + dt;
    if ((this.out > 0.6 && this.t > 1) || this.near > 110) { this.phase = 'home'; C.dispose?.(this); L.shown = false; }
    else if (there) { L.watchPlayer(); L.hold('proud'); if (!this.mind.shy && this.t > 12) { this.mind.shy = 1; g.hud.say('It knows the way. It will not show you.', 4); } }
  }
}
const P = (g: Game) => g.player;
