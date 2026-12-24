import * as THREE from 'three';
import { clip, clipsReady, type Motion } from '../anim/clips';
import { CODE, closeUp, distant } from '../anim/folk';
import { sway, tip } from '../anim/cut';
import { DOING, Sketch } from '../anim/modes';
import { Mover, type Beat } from '../anim/mover';
import { B, Body, type Bone, type V3 } from '../anim/rig';
import { Bend, bends, bent, J, PLAIN, SKIN } from '../anim/skin';
import { between, cloth, fingers, head, nudge, pose, reach, type Pose, type Reach } from '../anim/solve';
import { Held, handOf, type Prop } from './held';
import { bentDepth, lambert, U, type Bending } from './materials';
import { hypot } from '../anim/quat';

/** What a person is doing. The poses are in anim/modes.ts. */
export const MODES = ['stand', 'walk', 'sit', 'cheer', 'wave', 'clap', 'point', 'shout', 'work', 'carry', 'phone', 'pitch', 'bat', 'lean', 'dance', 'crouch', 'toss'] as const;
export type Mode = (typeof MODES)[number];
/** Things a person may wear or carry. */
export const WEAR = { cap: 1, longHair: 2, backpack: 4, coat: 8, beanie: 16, apron: 32, tray: 64, bag: 128, skirt: 256, vest: 512, shorts: 1024, barefoot: 2048, /** Head, forearms and hands are drawn by somebody else. */ own: 4096 } as const;

export interface Folk { skin: number; hair: number; top: number; low: number; /** Colour of the cap, apron, vest or bag. */ accent: number; wear: number }
export interface Person {
  x: number; y: number; z: number;
  /** 0 faces north, like the player. */
  yaw: number;
  mode: Mode;
  /** Metres per second, for the walking animation of somebody far away; close up the steps follow from where they are. Moving is up to the caller. For `pitch`, `bat` and `toss` it is the progress from 0 to 1. */
  speed: number;
  /** 1 is an adult of average height. */
  scale: number;
  folk: Folk;
  /** Keeps people out of step with each other, and gives each a way of their own to stand and sit. */
  phase: number;
  /** Steps taken so far, as a part of a full stride. People counts it while they walk. */
  stride: number;
  hidden?: boolean;
  /** Goes on with everything but is not drawn: whoever has the camera in the middle of them. */
  unseen?: boolean;
  /** Their steps make no sound, for most of those who walk in step. */
  silent?: boolean;
  /** Somebody the camera looks at through a long lens: in full detail and with a pose for every picture, however far away. Few of them. */
  keen?: boolean;
  /** The simple body, a fifth of the triangles, though they have a pose of their own or something in their hands: for somebody who only waits in the distance. */
  simple?: boolean;
  /** Height of the seat above y, for `sit`. */
  seat?: number;
  /** A pose of their own in place of what the mode does: one that stays, or one for the time in seconds. In their own frame, as if they were of average height. */
  pose?: Pose | ((t: number) => Pose) | null;
  /** A recorded or keyed movement instead that plays by itself from when it is set: `clip('bow')`. One that does not loop is taken away again when it is over. */
  motion?: Motion | null;
  /** A movement for trunk, head and arms on top of standing, walking and turning round; the legs go on by themselves. It begins when it is set, and a loop goes on until something else is. */
  over?: Motion | null;
  /** Stands with the engine of anim/mover.ts all the time and not only when on the way: feet that step when somebody turns, weight that goes from one leg to the other. For the few whom one looks at for long. */
  lives?: boolean;
  /** What the head does on top of everything: turned to the left, down, tipped to the right, radians. For nods and shakes. */
  nod?: [number, number, number] | null;
  /** Or a recorded or keyed movement and the time in it, which is up to the caller. It comes before `motion`, pose and mode. */
  move?: { motion: Motion; t: number } | null;
  /** Or a body that somebody else works out for every frame, solved, in their own frame: a player of a game with an engine of its own. `grip` is how far the hands are closed. */
  bones?: { body: Body; grip?: [number, number] } | null;
  /** How they walk: a name from STYLES in anim/gait.ts. Left out, everybody gets a way of their own. */
  style?: string;
  /** Music to walk to, and to mark time to: see `Beat` in anim/mover.ts. */
  beat?: Beat | null;
  /** What they stand on, if that moves as a whole, such as a train: its place and turn. `fore` and `side` are how far it tips people over at the moment, in radians, seen along its own way: ahead and to its right. */
  on?: { x: number; y: number; z: number; a: number; fore?: number; side?: number } | null;
  /** A point in the world they look at, as far as a neck turns. */
  look?: { x: number; y: number; z: number } | null;
  /** A hand that something outside has hold of, such as a leash, while the rest of them goes on as ever. `at` says where its palm is, in their own frame as if they were of average height; it is
   *  told where that hand would be by itself. Null lets go. Seen only close up. */
  led?: { hand: 0 | 1; at: (own: V3) => V3 | null; /** What it holds on to runs this way, from the little finger to the thumb: a pole. */ bar?: V3 } | null;
  /** Something in the right and the left hand. It gets the frame of the hand, which hangs along -y with the thumb toward +x, and is only seen close up. */
  holds?: [THREE.Object3D | null, THREE.Object3D | null];
  /** Or a small thing of which many people have one, such as a phone; seen only close up. Whoever is in the mode `phone` has one by themselves. */
  prop?: Prop | null;
}

// ------------------------------------------------------------------- bends --
/** All bends of all people are in one texture, WIDE of them side by side. At its beginning are reels: loops of a mode, worked out once, for everybody who is
 *  too far away for a pose of their own. After them comes room for those who are near. */
const WIDE = 17, REELS = WIDE * 29, OWN = WIDE * 20, SIZE = PLAIN * 8;
const POOL = {
  tex: bends(REELS + OWN, PLAIN, WIDE), next: 0, free: Array.from({ length: OWN }, (_, i) => REELS + OWN - 1 - i), dirty: new Set<number>(),
  /** This one has changed and has to go to the graphics card. */
  touch(slot: number) { this.dirty.add(Math.floor(slot / WIDE)); },
  /** Only rows with something new are sent. */
  send() {
    if (!this.dirty.size) return;
    const t = this.tex, w = SIZE * WIDE;
    t.clearUpdateRanges();
    for (const r of this.dirty) t.addUpdateRange(r * w, w);
    t.needsUpdate = true;
  },
};
POOL.tex.onUpdate = () => POOL.dirty.clear();
const DATA = POOL.tex.image.data as unknown as Float32Array;

interface Reel { base: number; n: number; /** Seconds, or for a gait metres over the ground. */ long: number }
const reels = new Map<string, Reel>(), S = new Sketch(), W1 = new Body(), W2 = new Body(), SOFT = new Float32Array(6);
/** How many pictures a reel has, how long it runs, and in how many ways different people do it. */
const FILM: Record<string, [n: number, seconds: number, ways: number]> = { stand: [6, 21, 4], sit: [4, 26, 5], cheer: [14, 2.2, 3], wave: [10, 0.827, 1], clap: [8, 0.72, 2], point: [2, 9, 1], shout: [6, 2.1, 1], work: [14, 2.73, 1], carry: [2, 15, 1], phone: [4, 24, 2], pitch: [20, 1, 1], bat: [10, 1, 1], lean: [2, 17, 1], dance: [14, 2.33, 2], crouch: [2, 9, 1], toss: [12, 1, 1] };
const ONCE = new Set(['pitch', 'bat', 'toss']), STEPS = 18;
const seatOf = (h = 0.355) => h + 0.095;

/** Fill the sketch: what somebody in this mode looks like at a moment. */
function sketch(mode: string, t: number, ph: number, v: number, seat?: number) {
  S.rest(); DOING[mode](S, t, ph, v);
  if (mode === 'sit' && seat !== undefined) { const d = seatOf(seat) - S.p.hip[1]; S.p.hip[1] += d; S.p.hands[0][1] += d; S.p.hands[1][1] += d; }
}
/** One picture of a reel. */
function develop(slot: number, b: Bend, body: Body) { cloth(b, body, SOFT, 0); b.at(slot * SIZE).set(body); POOL.touch(slot); }
function reel(mode: string, way: number, high = false): Reel {
  const [n, seconds, ways] = FILM[mode], k = `${mode}${way % ways}${high ? 'h' : ''}`;
  let r = reels.get(k);
  if (r) return r;
  if (POOL.next + n > REELS) return reels.values().next().value!; // never happens, but nobody should vanish for it
  r = { base: POOL.next, n, long: seconds }; POOL.next += n; reels.set(k, r);
  const ph = 0.021 + (way % ways) * 0.1371, b = new Bend(PLAIN, DATA), once = ONCE.has(mode);
  const shot = (o: Body, t: number) => { if (once) sketch(mode, 0, ph, t); else sketch(mode, t * seconds, ph, 0, high ? 0.45 : undefined); pose(o, S.p); };
  for (let i = 0; i < n; i++) {
    const t = once ? i / (n - 1) : i / n;
    shot(W1, t);
    if (!once && t > 0.7) { shot(W2, t - 1); between(W1, W2, W1, (t - 0.7) / 0.3); } // the end runs into the beginning
    for (const s of [0, 1] as const) fingers(b, s, S.p.grip[s], S.p.point[s]);
    develop(r.base + i, b, W1);
  }
  return r;
}
/** One stride of a recorded gait. */
function walking(name: string): Reel {
  let r = reels.get(name);
  if (r) return r;
  const c = clip(name);
  if (!clipsReady() || !c.speed || POOL.next + STEPS > REELS) return reel('stand', 0);
  r = { base: POOL.next, n: STEPS, long: c.speed * c.length }; POOL.next += STEPS; reels.set(name, r);
  const b = new Bend(PLAIN, DATA);
  for (let i = 0; i < STEPS; i++) { c.at(i / STEPS, W1); W1.solve(); for (const s of [0, 1] as const) fingers(b, s, c.runs ? 0.5 : 0.27, 0); develop(r.base + i, b, W1); }
  return r;
}
/** The recording that comes closest to how somebody walks. */
const gaitOf = (style: string, v: number) => (v > 3.7 ? 'fast' : v > 2.15 ? 'jog' : style !== 'plain' && style !== 'cold' /* the same legs, only the shoulders are up */ ? style : v < 1.12 ? 'walk10' : 'walk13');

/** Ways to walk, handed out among passers-by. Whoever has gray hair and takes it slowly walks like an old person. */
const WAYS = ['plain', 'plain', 'plain', 'plain', 'stroll', 'jaunty', 'heavy', 'plain', 'hurried', 'plain', 'tired', 'plain'];
function styleOf(p: Person) {
  if (p.style) return p.style;
  const s = WAYS[Math.floor((((p.phase * 13.7) % 1) + 1) % 1 * WAYS.length)];
  return p.speed > 2.1 ? 'plain' : p.speed < 0.95 && p.folk.hair === GRAY ? 'old' : s === 'hurried' && p.speed < 1.3 || s === 'tired' && p.speed > 1.25 ? 'plain' : s;
}
const GRAY = 0xa9a7a3;

// ------------------------------------------------------------------ actors --
/** Modes in which the legs can walk and step about while the rest does what it does. */
const UPRIGHT = new Set<string>(['walk', 'stand', 'cheer', 'wave', 'clap', 'point', 'shout', 'work', 'carry', 'phone']), wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Somebody near enough for a pose of their own. */
class Actor {
  readonly body = new Body();
  slot = -1; who: Person | null = null;
  private was = new Body(); private fade = 1; private over = 0.3;
  private bend = new Bend(PLAIN, DATA);
  private flaps = new Float32Array(6); private grips = new Float32Array(2);
  /** What the body does: walk, a mode, a movement, or a pose of their own. */
  private does: unknown = null; private time = 0;
  /** Where it was, seen from what it stands on. */
  private x = 0; private y = 0; private z = 0; private yaw = 0; private on = false;
  private left = 0; private down = 0;
  /** Whoever walks, turns or has just stopped goes with the engine of anim/mover.ts. */
  private mover: Mover | null = null; private roams = false; private calm = 9; private acts = '';
  /** How much longer a step may last. */
  private moved = 0;
  /** Seconds since the last picture. */
  wait = 0;
  /** On the way. The feet of these stay on the ground only if every picture has a pose of its own. Not somebody who only shifts their weight (`lives`). */
  get walks() { return this.roams && this.moved > 0; }
  /** Seconds into the movement that is set as `motion` or `over`. */
  get clock() { return this.roams ? (this.topped ? this.mover!.played : 0) : this.time; }
  /** Neither on the way anywhere nor changing from one thing to another. */
  get quiet() { return !this.roams && this.fade >= 1; }

  /** Begin with somebody else. */
  take(p: Person, slot: number) {
    if (this.who !== p) this.mover = null;
    this.who = p; this.slot = slot; this.fade = 1; this.does = null; this.left = this.down = 0; this.wait = 0; this.grips.fill(0.27); this.roams = false; this.calm = 9; this.acts = ''; this.topped = null; this.pull = 0;
  }

  /** `close` is for those whose feet can be seen: they step on the ground as it is. */
  update(p: Person, dt: number, t: number, close: boolean) {
    const o = p.on ?? null, b = this.body, first = this.does === null;
    let x = p.x, y = p.y, z = p.z, yaw = p.yaw;
    if (o) { const c = Math.cos(o.a), s = Math.sin(o.a), dx = x - o.x, dz = z - o.z; x = dx * c - dz * s; z = dx * s + dz * c; y -= o.y; yaw -= o.a; }
    const dx = x - this.x, dz = z - this.z, far = hypot(dx, dz), turn = wrap(yaw - this.yaw);
    if (!first && !!o !== this.on) { // from firm ground onto something that moves, or back
      this.on = !!o; this.x = x; this.y = y; this.z = z; this.yaw = yaw;
      if (this.roams) this.mover!.adopt(b);
      this.update(p, dt, t, close); return;
    }
    if (!first && (far > 1.3 + 12 * dt || Math.abs(y - this.y) > 1.6)) { this.take(p, this.slot); this.update(p, dt, t, close); return; } // put somewhere else
    const m = p.bones ? null : p.move?.motion ?? p.motion ?? null, legs = !m && !p.pose && !p.bones && UPRIGHT.has(p.mode), goes = legs && (p.mode === 'walk' || !!p.lives || !!p.over || (!first && (far > 0.12 * dt || Math.abs(turn) > 0.4 * dt)));
    this.calm = goes ? 0 : this.calm + dt; this.moved = far > 0.05 * dt || Math.abs(turn) > 0.1 * dt ? 0.6 : this.moved - dt;
    const roams = legs && (goes || (this.roams && this.calm < 1.1)), does = roams ? 'walk' : p.bones ? 'bones' : m ?? (p.pose ? 'pose' : p.mode);
    if (first) this.y = y;
    if (does !== this.does) {
      if (!first) {
        this.was.copy(b); this.fade = roams ? 1 : 0; this.over = does === 'sit' || this.does === 'sit' ? 0.6 : 0.42;
        if (this.does === 'pitch' || far > 0.2 + 4 * dt) { this.was.hips[0] -= (dx * -Math.sin(yaw) - dz * Math.cos(yaw)) / p.scale; this.was.hips[2] -= (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / p.scale; this.was.solve(); } // the last step is kept, and so is the place of somebody who gets up from a seat behind them
      }
      this.does = does; this.time = first && m?.loop ? (p.phase * 47) % 47 : 0; // whoever comes into sight has been at it for a while
      // The engine takes them over in whatever pose they are; whoever comes near walking goes on at the same part of the stride.
      if (roams) { const M = (this.mover ??= this.engine(p)); if (first) { M.reset(); M.phase = (p.phase + p.stride) % 1; } else M.adopt(this.was); this.acts = ''; this.topped = null; M.stop(0.2); this.way = styleOf(p); // chosen once, or it would change with every change of speed
        if (!first && Math.max(this.was.p[B.footR * 3 + 1], this.was.p[B.footL * 3 + 1]) > 0.13) { this.fade = 0; this.over = 0.32; } // legs that were crossed come down before they walk
      }
    }
    this.time += dt; this.roams = roams;
    // Whoever comes near walking goes on walking.
    const v0 = first && p.mode === 'walk' ? p.speed * dt : 0;
    if (roams) this.walk(p, dt, t, close, first ? -Math.sin(yaw) * v0 : dx, first ? -Math.cos(yaw) * v0 : dz, x, y, z, yaw);
    else if (p.bones) { b.copy(p.bones.body); for (const i of [0, 1] as const) this.grasp(i, p.bones.grip?.[i] ?? 0.27, 0, dt); }
    else if (m) { m.sample(p.move ? p.move.t : this.time, b); b.solve(); for (const i of [0, 1] as const) this.grasp(i, m.grips?.[i] ?? 0.35, m.points?.[i] ?? 0, dt); if (!p.move && !m.loop && this.time >= m.length) p.motion = null; }
    else if (p.pose) { const q = typeof p.pose === 'function' ? p.pose(t) : p.pose; pose(b, q); this.close(q, dt); } else { sketch(p.mode, t + p.phase * 60, p.phase, p.speed, p.seat); pose(b, S.p); this.close(S.p, dt); }
    if (o?.fore !== undefined && Math.abs(o.fore) + Math.abs(o.side!) > 0.002) this.rock(p, o.fore, o.side!, yaw, does === 'sit' || !!m);
    if (p.led || this.pull > 0.01) this.lead(p, first ? 1 : dt, !p.bones && !m && !p.pose);
    this.x = x; this.y = y; this.z = z; this.yaw = yaw; this.on = !!o;
    if ((!roams || this.topped) && (p.look || Math.abs(this.left) + Math.abs(this.down) > 0.01)) this.watch(p, dt);
    if (p.nod) tip(b, p.nod[0], p.nod[1], p.nod[2]);
    if (this.fade < 1) { this.fade = Math.min(1, this.fade + dt / this.over); const k = this.fade * this.fade * (3 - 2 * this.fade); if (k < 1) between(this.was, b, b, k); }
    cloth(this.bend, b, this.flaps, first ? 0 : dt);
    this.bend.at(this.slot * SIZE).set(b);
    POOL.touch(this.slot);
  }

  /** On their feet. What the hands do at the same time lies on top. */
  private walk(p: Person, dt: number, t: number, close: boolean, dx: number, dz: number, x: number, y: number, z: number, yaw: number) {
    const M = this.mover!, g = M.go, k = 1 / p.scale, b = this.body, v = dt > 0 ? k / dt : 0;
    g.x = x * k; g.y = y * k; g.z = z * k; g.yaw = yaw; g.vx = dx * v; g.vz = dz * v; g.vy = 0; g.ground = true; g.floor = close && !p.on && People.ground ? this.floor : null; g.style = p.style ?? this.way; g.beat = p.beat ?? null;
    g.hands[1] = p.folk.wear & WEAR.bag || p.holds?.[1] ? 0.6 : 0; g.hands[0] = p.holds?.[0] ? 0.6 : 0;
    if (p.look) { this.aim(p); g.look = this.sight; this.sight.yaw = this.toL; this.sight.pitch = -this.toD; } else g.look = null;
    if (p.mode !== this.acts) { const was = this.acts; this.acts = p.mode; if (p.mode !== 'walk' && p.mode !== 'stand') { this.last = p.mode; M.play(this.gesture, { upper: true, fade: 0.25, out: 0.3 }); } else if (was) M.stop(0.3); }
    const top = p.over ?? null;
    if (top !== this.topped) { this.topped = top; if (top) M.play(top, { upper: true, fade: 0.3, out: 0.4 }); else M.stop(0.4); }
    this.now = t + p.phase * 60;
    M.update(dt);
    b.copy(M.body);
    p.stride = (M.phase - p.phase + 2) % 1;
    for (const i of [0, 1] as const) this.grasp(i, i && p.folk.wear & WEAR.bag ? 0.9 : top?.grips ? top.grips[i] : M.running ? 0.5 : 0.27, top?.points?.[i] ?? 0, dt);
  }
  /** What lies on top of the legs now. */
  private topped: Motion | null = null;
  private engine(p: Person) {
    const M = new Mover(Math.floor(p.phase * 1e6) + 1);
    M.onstep = (_, k) => { const q = this.who; if (q && !q.on && !q.silent && People.onstep) People.onstep(q.x, q.z, q.y, k); };
    return M;
  }
  private now = 0; private way = 'plain'; private sight = { yaw: 0, pitch: 0 };
  private floor = (x: number, z: number) => { const p = this.who!, s = p.scale; return Math.abs(x * s - p.x) + Math.abs(z * s - p.z) < 5 ? People.ground!(x * s, z * s, p.y + 0.6, p) / s : null; };
  /** The mode as a movement for the upper body. It goes on while it fades, when they do something else already. */
  private last: Mode = 'wave';
  private gesture: Motion = { length: 1, loop: true, sample: (_, o) => { const p = this.who!; sketch(this.last, this.now, p.phase, p.speed); pose(W2, S.p); o.hips.set(W2.hips); o.q.set(W2.q); } };

  private close(q: Pose, dt: number) { for (const i of [0, 1] as const) this.grasp(i, q.grip?.[i] ?? (q.bar?.[i] ? 0.92 : q.palm?.[i] ? 0.1 : 0.27), q.point?.[i] ?? 0, dt); }
  /** The floor moves under them: whoever stands goes from the ankles, whoever sits from the hips, and the head stays behind a little. `yaw` is seen from the floor. */
  private rock(p: Person, fore: number, side: number, yaw: number, sits: boolean) {
    const b = this.body, f = yaw + Math.PI / 2, c = Math.cos(f), s = Math.sin(f), k = 0.75 + 0.5 * p.phase, a = (fore * c - side * s) * k, r = (fore * s + side * c) * k; // ahead and to the right of their own
    if (sits) { nudge(b, B.spine, -a * 0.5, 0, r * 0.5); nudge(b, B.chest, -a * 0.35, 0, r * 0.35); nudge(b, B.head, a * 0.35, 0, -r * 0.45); b.solve(); } else { nudge(b, B.hips, -a * 0.6, 0, r * 0.6); nudge(b, B.spine, -a * 0.35, 0, r * 0.35); nudge(b, B.head, a * 0.4, 0, -r * 0.4); sway(b, 0.8 * a, 0, 0.8 * r); }
  }
  /** The hand that is held from outside, on top of everything else. */
  private pull = 0; private side: 0 | 1 = 0; private goal: Reach = { at: [0, 0, 0], grip: 0.95, k: 0 }; private own: V3 = [0, 0, 0];
  private lead(p: Person, dt: number, free: boolean) {
    const b = this.body, g = this.goal, w = this.own; if (p.led) { this.side = p.led.hand; g.bar = p.led.bar ?? null; }
    const i = this.side, j = (i ? B.handL : B.handR) * 3; w[0] = b.p[j]; w[1] = b.p[j + 1]; w[2] = b.p[j + 2];
    const at = p.led && free ? p.led.at(w) : null; if (at) { g.at[0] = at[0]; g.at[1] = at[1]; g.at[2] = at[2]; }
    this.pull += ((at ? 1 : 0) - this.pull) * (1 - Math.exp(-9 * dt)); g.k = this.pull; if (g.k > 0.01) reach(b, i, g);
  }
  private grasp(i: 0 | 1, g: number, point: number, dt: number) { if (this.pull > 0.5 && i === this.side) { g = 0.95; point = 0; } this.grips[i] += (g - this.grips[i]) * (1 - Math.exp(-14 * dt)); fingers(this.bend, i, this.grips[i], point); }

  /** How far they would have to turn their eyes to the left and down. */
  private toL = 0; private toD = 0;
  private aim(p: Person) {
    const b = this.body, h = B.head * 3, dx = p.look!.x - p.x, dz = p.look!.z - p.z, a = Math.atan2(-dx, -dz) - p.yaw, d = hypot(dx, dz);
    this.toL = wrap(a); this.toD = Math.atan2(p.y + (b.p[h + 1] + 0.1) * p.scale - p.look!.y, Math.max(0.3, d));
    if (Math.abs(this.toL) > 1.9) this.toL = this.toD = 0; // behind them: not worth it
    this.toL = Math.max(-1.15, Math.min(1.15, this.toL)); this.toD = Math.max(-0.7, Math.min(0.8, this.toD));
  }
  /** Turn head and shoulders toward what they look at, and back. */
  private watch(p: Person, dt: number) {
    const b = this.body, k = 1 - Math.exp(-7 * dt);
    let left = 0, down = 0;
    if (p.look) { this.aim(p); left = this.toL; down = this.toD; }
    this.left += (left - this.left) * k; this.down += (down - this.down) * k;
    if (Math.abs(this.left) + Math.abs(this.down) < 0.01) return;
    // The head as it would be, and most of the way to where it should be.
    const w = b.w, o = B.head * 4, fx = 1 - 2 * (w[o + 1] ** 2 + w[o + 2] ** 2), fz = 2 * (w[o] * w[o + 2] - w[o + 1] * w[o + 3]), face = Math.atan2(-fz, fx), on = p.look ? 1 : Math.min(1, Math.abs(this.left) * 3);
    head(b, face * (1 - on) + this.left, this.down + 0.05, 0);
  }

  /** The matrix for something small in a hand. */
  grip(p: Person, i: 0 | 1, o: THREE.Matrix4) { this.hold(p, i ? B.handL : B.handR, SPARE); return o.compose(SPARE.position, SPARE.quaternion, SPARE.scale); }
  /** Put something into the frame of a bone, such as a hand: a matrix in the frame of the group. */
  hold(p: Person, j: number, o: THREE.Object3D) {
    const b = this.body;
    M.compose(V.set(p.x, p.y, p.z), Q.setFromAxisAngle(UP, p.yaw + Math.PI / 2), V2.setScalar(p.scale));
    o.position.fromArray(b.p, j * 3).applyMatrix4(M); o.quaternion.copy(Q.multiply(Q2.fromArray(b.w, j * 4))); o.scale.setScalar(p.scale);
  }
  /** The frame of a bone, in the frame of the group. */
  bone(p: Person, j: number, m: THREE.Matrix4) {
    const b = this.body;
    M.compose(V.set(p.x, p.y, p.z), Q.setFromAxisAngle(UP, p.yaw + Math.PI / 2), V2.setScalar(p.scale));
    m.compose(V.fromArray(b.p, j * 3).applyMatrix4(M), Q.multiply(Q2.fromArray(b.w, j * 4)), V2);
  }
}
const SPARE = new THREE.Object3D(), M = new THREE.Matrix4(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);

// ----------------------------------------------------------------- drawing --
/** What somebody with `WEAR.own` has of their own: it shrinks into the joint. */
const OWNED = [B.head, B.foreR, B.foreL, B.handR, B.handL, J.fingersR, J.fingersL];
const HEAD = /* glsl */ `${SKIN}
attribute vec4 at;    // x, y, z, yaw
attribute vec4 doing; // place of the bend, scale, what they wear
attribute vec3 cSkin, cTop, cLow, cHair, cAcc;
void person() {
  int s = int(doing.x + 0.5), o = int(rig.w + 0.5);
  skin(ivec2((s % ${WIDE}) * ${PLAIN * 2}, s / ${WIDE}));
  if (o != 0 && ((int(doing.z + 0.5) >> (o - 1)) & 1) == 0) pv = vec3(0.0);
  if ((int(doing.z + 0.5) & ${WEAR.own}) != 0) { int j = int(rig.x + 0.5); if (${OWNED.map((j) => `j == ${j}`).join(' || ')}) pv = texelFetch(uBend, ivec2((s % ${WIDE}) * ${PLAIN * 2} + j * 2, s / ${WIDE}), 0).xyz; }
  float yw = at.w + 1.5707963, c = cos(yw), n = sin(yw);
  pv *= doing.y;
  pv = vec3(pv.x * c + pv.z * n, pv.y, -pv.x * n + pv.z * c) + at.xyz; nv = vec3(nv.x * c + nv.z * n, nv.y, -nv.x * n + nv.z * c);
}
`;
let shared: { near: THREE.BufferGeometry; far: THREE.BufferGeometry; mat: THREE.Material; depth: THREE.Material } | null = null;
function parts() {
  if (shared) return shared;
  const b: Bending = { name: 'people', head: HEAD, call: 'person();', uniforms: { uBend: { value: POOL.tex } } };
  const mat = lambert({
    name: 'people', uniforms: b.uniforms,
    vHead: `attribute vec4 pcol;\nvarying vec3 vCol;\n${HEAD}`,
    vNormal: 'person();\nvec3 objectNormal = nv;',
    vBegin: `transformed = pv;
      int k = int(pcol.a * 255.0 + 0.5), on = int(doing.z + 0.5);
      vCol = k == ${CODE.SKIN} ? cSkin : k == ${CODE.TOP} ? cTop : k == ${CODE.LOW} ? cLow : k == ${CODE.HAIR} ? cHair : k == ${CODE.ACC} ? cAcc : k == ${CODE.FORE} ? ((on & ${WEAR.coat}) != 0 ? cTop : cSkin) : k == ${CODE.SHIN} ? ((on & ${WEAR.skirt | WEAR.shorts}) != 0 ? cSkin : cLow) : k == ${CODE.SHOE} && (on & ${WEAR.barefoot}) != 0 ? cSkin : pow(pcol.rgb, vec3(2.2));`,
    fHead: 'varying vec3 vCol;',
    color: 'diffuseColor.rgb = weathered(vCol, n, w, 0.25);',
  });
  return (shared = { near: closeUp(), far: distant(), mat, depth: bentDepth(b) });
}

const FIELDS: [string, number][] = [['at', 4], ['doing', 4], ['cSkin', 3], ['cTop', 3], ['cLow', 3], ['cHair', 3], ['cAcc', 3]];
class Batch {
  readonly mesh: THREE.Mesh;
  private a: Record<string, THREE.InstancedBufferAttribute> = {};
  n = 0;
  constructor(max: number, src: THREE.BufferGeometry, mat: THREE.Material, depth: THREE.Material, shadow: boolean) {
    const g = new THREE.InstancedBufferGeometry();
    for (const k of ['position', 'normal', 'pcol', 'rig']) g.setAttribute(k, src.getAttribute(k));
    g.setIndex(src.getIndex());
    for (const [k, s] of FIELDS) { const b = (this.a[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s)); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); }
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.customDepthMaterial = depth;
    this.mesh.castShadow = shadow; this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    g.instanceCount = 0; this.mesh.visible = false; // until the first update, or it would count as infinitely many
    /** One of them as the shader draws them, for pictures without a browser. */
    this.mesh.userData.instance = (i: number) => bent(src, DATA, Math.round(this.a.doing.getX(i)) * SIZE);
  }
  put(p: Person, slot: number) {
    const i = this.n++, f = p.folk, A = this.a;
    A.at.setXYZW(i, p.x, p.y, p.z, p.yaw); A.doing.setXYZW(i, slot, p.scale, f.wear, 0);
    dye(A.cSkin, i, f.skin); dye(A.cTop, i, f.top); dye(A.cLow, i, f.low); dye(A.cHair, i, f.hair); dye(A.cAcc, i, f.accent);
  }
  end() {
    (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    if (this.n) for (const [k, s] of FIELDS) { const b = this.a[k]; b.clearUpdateRanges(); b.addUpdateRange(0, this.n * s); b.needsUpdate = true; }
  }
}
/** Colours the way the shader counts them, worked out once. */
const TINTS = new Map<number, THREE.Color>();
function dye(a: THREE.InstancedBufferAttribute, i: number, h: number) {
  let c = TINTS.get(h);
  if (!c) { if (TINTS.size > 3000) TINTS.clear(); TINTS.set(h, (c = new THREE.Color().setHex(h, THREE.SRGBColorSpace))); }
  const o = a.array as Float32Array; o[i * 3] = c.r; o[i * 3 + 1] = c.g; o[i * 3 + 2] = c.b;
}
/** Modes in which hardly anything moves. */
const CALM = new Set<string>(['stand', 'sit', 'lean', 'crouch', 'phone', 'carry', 'point']);

/** Closer than this somebody gets a pose of their own; farther away than the second they go back to a reel. */
const IN = 15, OUT = 18;

/** A group of simple people drawn together. Detailed ones near the camera, plain ones farther out, none beyond `far`. */
export class People {
  readonly root = new THREE.Group();
  readonly all: Person[] = [];
  private near: Batch; private plain: Batch;
  private then = 0; private frame = 0; private held = new Held(this.root);
  private acts = new Map<Person, Actor>(); private idle: Actor[] = [];

  /** Height of the ground under a foot at a place of the world: see `World.footing`. The game sets it. */
  static ground: ((x: number, z: number, most: number, from: { x: number; y: number; z: number }) => number) | null = null;

  /** All crowds that there are, and whoever is within `r` metres of a spot and about as high up: to see whether a place is taken. */
  private static crowds = new Set<People>();
  static at(x: number, y: number, z: number, r: number): Person | null {
    for (const c of People.crowds) for (const p of c.all) if (!p.hidden && Math.abs(p.x - x) < r && Math.abs(p.z - z) < r && Math.abs(p.y - y) < 1 && Math.hypot(p.x - x, p.z - z) < r) return p;
    return null;
  }
  /** Somebody of today who is not to be seen for a while. */
  static away: ((c: People, p: Person) => boolean) | null = null;
  /** A foot of somebody close by comes down: where, and how hard. */
  static onstep: ((x: number, z: number, y: number, force: number) => void) | null = null;

  /** The clock they move by. Somebody who goes on while the world stands still brings one of their own. */
  clocked = () => U.uTime.value;
  constructor(readonly max: number, private far = 170, private split = 26) {
    const p = parts();
    this.near = new Batch(Math.min(max, 60), p.near, p.mat, p.depth, true);
    this.plain = new Batch(max, p.far, p.mat, p.depth, true);
    this.root.add(this.near.mesh, this.plain.mesh);
    People.crowds.add(this);
  }

  add(p: Partial<Person> & { x: number; y: number; z: number }): Person {
    const q: Person = { yaw: 0, mode: 'stand', speed: 0, scale: 1, folk: p.folk ?? folk(Math.random), phase: Math.random(), stride: 0, ...p };
    this.all.push(q);
    return q;
  }
  remove(p: Person) { const i = this.all.indexOf(p); if (i >= 0) this.all.splice(i, 1); this.leave(p); }

  private leave(p: Person) {
    const a = this.acts.get(p);
    if (!a) return;
    this.acts.delete(p); a.who = null; POOL.free.push(a.slot); this.idle.push(a);
    for (const o of p.holds ?? []) if (o) o.visible = false;
  }
  /** Someone far away: a picture out of a reel. */
  private seen(p: Person) {
    if (p.mode === 'walk') { const r = walking(gaitOf(styleOf(p), p.speed)); return r.base + Math.floor(((p.phase + p.stride) % 1) * r.n); }
    const r = reel(p.mode, Math.floor(p.phase * 97), p.mode === 'sit' && (p.seat ?? 0) > 0.4), t = ONCE.has(p.mode) ? Math.min(0.999, p.speed) : this.clocked() / r.long + p.phase * 7;
    return r.base + Math.floor((((t % 1) + 1) % 1) * r.n);
  }

  /** Send everyone to the graphics card. Call once per frame with the camera position. */
  update(cam: { x: number; y: number; z: number }) {
    const { near, plain, all, acts } = this, T = this.clocked(), dt = Math.min(0.2, Math.max(0, T - this.then));
    this.then = T; this.frame++;
    near.n = plain.n = 0; this.held.begin();
    for (let k = 0; k < all.length; k++) {
      const p = all[k];
      const d = (p.x - cam.x) ** 2 + (p.y - cam.y) ** 2 + (p.z - cam.z) ** 2;
      if (p.hidden || d > this.far * this.far || People.away?.(this, p)) { this.leave(p); continue; }
      let a = acts.get(p), close = p.keen || d < (a ? OUT * OUT : IN * IN) || ((!!p.pose || !!p.move || !!p.motion || !!p.bones || !!p.holds || !!p.over || !!p.lives) && d < this.split * this.split);
      if (close && !a && POOL.free.length) { a = this.idle.pop() ?? new Actor(); a.take(p, POOL.free.pop()!); acts.set(p, a); a.wait = 1; }
      if (!close && a) { this.leave(p); a = undefined; }
      close = !!a;
      if (a) {
        // Twenty steps away nobody can tell whether somebody claps sixty times a second or twenty, and closer up not with somebody who just sits there.
        const every = p.keen || p.bones || p.move || a.walks ? 1 : a.quiet && CALM.has(p.mode) && !p.motion && !p.pose && !p.over && !p.lives ? (d < 9 ? 1 : d < 49 ? 2 : 4) : d < 64 ? 1 : d < 169 ? 2 : 3;
        a.wait += dt;
        if (every === 1 || (this.frame + k) % every === 0 || a.wait >= 1) { a.update(p, Math.min(a.wait, 0.2), T, d < 81); a.wait = 0; }
        const small = p.prop ?? (p.mode === 'phone' && !p.holds && !p.pose && !p.motion ? 'phone' : null); if (small) this.held.put(small, a.grip(p, handOf(small), M));
        if (p.holds) for (const i of [0, 1] as const) { const o = p.holds[i]; if (!o) continue; if (o.parent !== this.root) this.root.add(o); o.visible = true; a.hold(p, i ? B.handL : B.handR, o); }
      }
      else if (p.mode === 'walk') { const l = walking(gaitOf(styleOf(p), p.speed)).long; p.stride = (p.stride + (dt * p.speed) / (l || 1)) % 1; }
      if (p.unseen) continue;
      const slot = a ? a.slot : this.seen(p);
      if (!p.simple && (p.keen || d < this.split * this.split) && near.n < 60 && near.n < this.max) near.put(p, slot); else if (plain.n < this.max) plain.put(p, slot);
    }
    near.end(); plain.end(); this.held.end();
    POOL.send();
  }

  /** For something somebody wears on a bone, such as a scarf on the chest: the frame of that bone after `update`. False if they are too far away to have a pose of their own. */
  bone(p: Person, bone: Bone, m: THREE.Matrix4) { const a = this.acts.get(p); a?.bone(p, B[bone], m); return !!a; }

  /** Where somebody's palm is, in the world. */
  hand(p: Person, i: 0 | 1, out = new THREE.Vector3()) {
    const a = this.acts.get(p);
    if (a) { const b = a.body, j = i ? B.handL : B.handR; out.set(0, -0.064, i ? 0.017 : -0.017).applyQuaternion(Q.fromArray(b.w, j * 4)).add(V.fromArray(b.p, j * 3)); } else out.set(0.05, 0.8, i ? -0.26 : 0.26);
    return out.multiplyScalar(p.scale).applyAxisAngle(UP, p.yaw + Math.PI / 2).add(V.set(p.x, p.y, p.z));
  }

  /** Seconds into somebody's `motion` or `over`, or -1 while they are too far away to do it. */
  clock(p: Person) { return this.acts.get(p)?.clock ?? -1; }
  /** Put something into the frame of a bone (`B` in anim/rig.ts), for what hangs on somebody or is strapped to them. False while they are too far away to have bones of their own. */
  onBone(p: Person, bone: number, o: THREE.Object3D) { const a = this.acts.get(p); a?.hold(p, bone, o); return !!a; }

  dispose() { People.crowds.delete(this); this.held.dispose(); for (const p of [...this.acts.keys()]) this.leave(p); for (const b of [this.near, this.plain]) b.mesh.geometry.dispose(); }
}

const SKINS = [0xf3cfb3, 0xe3ad88, 0xc78a5f, 0x9a6038, 0x704327, 0x4b2c1c], HAIRS = [0x1f1a19, 0x2c1f18, 0x4e3020, 0x7a5232, 0xd8b36a, 0xa5482a, 0xa9a7a3];
const TOPS = [0x24406e, 0xd3243b, 0xf3f1ea, 0x3f8f5b, 0x26282b, 0x9aa0a4, 0x7fc4e6, 0xe0a93b, 0x7d4a7a, 0xcf6d4a, 0x4b6f63, 0x8c98a4], LOWS = [0x3d5a80, 0x2b2d31, 0xb99d6f, 0x55606a, 0x24324a, 0x6b5b4b], COATS = [0x26282b, 0x24406e, 0x5b3a2e, 0x6a6f73, 0x7b2f35, 0x3f5147, 0xc9b38c, 0x1f2a3a];

/** Dusty, so a crowd stays in the background and the player's own bright outfit stands out. */
const dusty = (h: number, k = 0.34) => { const g = [0x8f, 0x8c, 0x84]; return [16, 8, 0].reduce((o, s, i) => o | (Math.round(((h >> s) & 255) * (1 - k) + g[i] * k) << s), 0); };

/** Someone made up, in plain clothes. `cold` puts them in a coat, `fan` in ballpark colours, `rnd` returns 0..1. */
export function folk(rnd: () => number, o: { cold?: boolean; fan?: boolean } = {}): Folk {
  const pick = (a: number[]) => a[Math.floor(rnd() * a.length)], r = rnd();
  let wear = 0;
  if (rnd() < 0.42) wear |= WEAR.longHair;
  if (o.cold) { wear |= WEAR.coat; if (rnd() < 0.55) wear |= WEAR.beanie; } else { if (rnd() < 0.18) wear |= WEAR.cap; if (r < 0.12) wear |= WEAR.skirt; }
  if (rnd() < 0.16) wear |= WEAR.backpack; else if (rnd() < 0.14) wear |= WEAR.bag;
  if (o.fan) wear = (wear & ~WEAR.beanie) | (rnd() < 0.6 ? WEAR.cap : 0);
  return { skin: pick(SKINS), hair: pick(HAIRS), top: dusty(o.cold ? pick(COATS) : o.fan ? pick([0x1d3f8f, 0x1d3f8f, 0xf3f1ea, 0xcc3433]) : pick(TOPS), o.fan ? 0.2 : 0.34), low: dusty(pick(LOWS), 0.2), accent: dusty(o.fan ? 0x1d3f8f : pick(TOPS), 0.25), wear };
}
