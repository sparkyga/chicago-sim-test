import * as THREE from 'three';
import type { V3 } from '../../anim/rig';
import { audio } from '../../core/audio';
import { key, type Input, type Key } from '../../core/input';
import type { Prompts } from '../../core/prompts';
import type { Act, Game } from '../../game/game';
import { EYE, HEIGHT, RADIUS } from '../../player/player';
import { U } from '../../render/materials';
import type { Shape } from '../../world/build/shape';
import { Ball, bank, helped, kindly, R, rebound, type Bank, type Ground, type Hoop } from './ball';
import { basketball, Cast, cityball } from './cast';
import { Cues, PULL, WORDS, type Word } from './cue';
import { arcAt, CHAIN, HALF, type Court, type Group } from './data';
import { PARKS, spot as parkSpot } from './parks';
import { Beat, Doll, toLocal, toWorld, type Spot } from './doll';
import { along, drive, type Drive } from './drive';
import { Arms, grips, Sight, type Path } from './hands';
import { marks, NETS, shake, still } from './look';
import { moment, motion, type Swing } from './motion';
import { arm, at, AT_BALL, bounce, carried, follow, handed, HIT, mirror, row, SCOOPED, take, WAITS, waits, type Row } from './moves';
import { golden, HOW, STYLES, type Kind, type Shot } from './shots';
import { sound } from './sounds';
import { launch, slam } from './throw';

const { sin, cos, PI, min, max, hypot, atan2, abs, exp, sign } = Math;
const smooth = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const turnTo = (from: number, to: number) => { const d = (to - from) % (PI * 2); return d > PI ? d - PI * 2 : d < -PI ? d + PI * 2 : d; };

/** Metres off the paving at which a ball is thrown back, a player puts it down, and a player without it is done. */
const OUT = 2.2, LEAVE = 7, GONE = 16;
/** A shorter press than this is a feint. From closer than CLOSE nearly everything goes in, so it does not count; a run only grows from FAR on. */
const FEINT = 0.2, CLOSE = 1.8, FAR = 4;
/** Nobody shoots from right under the ring: a step back, so far from its middle. */
const ROOM = 1.02;
/** Running at the ring faster than this inside so many metres makes it a layup, or on a low ring something better. */
const DRIVE = 2.5, SLAM = 4, INSIDE = 3.4;
/** Hanging this low a ring can be reached. */
const LOW = 2.62;
/** How fast somebody stops who lets go of the keys: the speed falls by this factor of e a second (player.ts). */
const BRAKE = 14;

/** The basketball courts of one group while the map around them is loaded. */
export interface Yard {
  id: number; group: Group; courts: Court[]; hoops: Hoop[];
  /** One ball for every court, then those of the people who live here. */
  balls: Ball[]; turn: THREE.Quaternion[]; home: V3[]; ground: Ground;
  cast: Cast; cues: Cues;
  /** The last part that has to be drawn while nobody is close, or 0 for all of them. */
  simple?: number;
  /** Whoever plays here besides the player. They run before the balls do. */
  crew: { tick(dt: number): void }[];
  /** A train goes by: 0 to 1. */
  rumble: () => number;
}
/** More things that move, drawn along with the balls of a yard, and simple shapes for the shadows of some of them. */
export interface Parts { parts: ((S: Shape) => void)[]; shades: [number, (S: Shape) => void][] }
/** Which sign is which in the cues of a yard. Later ones lie on top. */
export const CUE = { X: 0, SPOT: 1, LETTER: 6, NAME: 14, SHADE: 24, ARC: 25, TALLY: 26, WORD: 27 } as const;
const SIGNS = [7, 5, 5, 5, 5, 5, ...new Array<number>(18).fill(7), 1, 0, 4, 6];
/** Chalk does not show on snow. There one scrapes down to the asphalt, and the sign is dark. For the colour of a sign that is chalked at a place. */
export const chalk = (c: Court, x: number, z: number) => (U.uSnow.value > 0.3 && !c.swept(x, z) ? -1 : 0);

/** A game with a beginning and an end that uses the ball, the shots and the signs: five crates, or Goat. */
export interface Round {
  title: string; keys: Key[]; note: string;
  /** The only basket that counts, and where it is. */
  hoop: Hoop; court: Court;
  /** Do the feet belong to the player? Otherwise the round moves them, with `Hoops.carry`. */
  free: boolean;
  /** How much of the gold is left, and the only way to shoot, if there is one. */
  shrink: number; style: Kind | null;
  /** May the ball be shot now? Until then Space can be down already. */
  ready: boolean;
  /** Every frame, before the ball. */
  tick(dt: number): void;
  /** The ball has left the hands. Give true to keep the ball from coming back by itself. */
  thrown(s: Shot): void;
  over(s: Shot): void;
  /** The player wants to leave. */
  quit(): void;
  /** Is there something to lose? Then it asks for a second E, and says so. */
  asks(): boolean;
  /** It ends here and now, whatever was going on. */
  stop(): void;
  /** Should the view stay beside the shoulder? A number says how many metres to the right. */
  aside?: boolean | number;
  /** Somebody else whose shots matter here: the word at the ring is said for them too, and `over` hears of them. */
  watch?: Shot['by'];
  /** What the body does while the round moves it: fills the row and says what to call it, or gives null to leave it alone. */
  body?(r: Row): string | null;
}

/** A shot of the player, with everything that belongs to it. */
interface Move extends Swing {
  gold: number; far: number; hoop: Hoop | null; court: Court;
  /** Where the feet are. */
  spot: Spot;
  /** For a shot off the glass: the throw, and where the ball is when it leaves for it. */
  bank: Bank | null; at: V3;
}

/** Shooting around: a ball lies at every court. The player walks about as always, only with a ball in the hands. */
export class Hoops {
  readonly yards: Yard[] = [];
  /** Where the player's ball is, while there is one, and which one of them it is. */
  yard: Yard | null = null;
  private i = 0;
  /** The ball in the hands, or the last one thrown. Null: somebody else has it. */
  ball: Ball | null = null;
  state: 'hands' | 'load' | 'loose' | 'back' | 'none' = 'none';
  /** Seconds in this state. */
  t = 0;
  round: Round | null = null;
  style: Kind = 'jump';
  /** What the body is in the middle of. */
  move: Move | null = null;
  face = 0;
  /** Where the ball was when the hands got it, to ease from there: ahead, up, right. */
  private from: V3 = [0, 0, 0];
  private aim: { hoop: Hoop; court: Court; off: number; far: number } | null = null;
  readonly shots: Shot[] = [];
  private toss: { x: number; y: number; z: number; T: number } | null = null;
  private outside = 0;
  /** Seconds left in which a made ball still finds its way back. */
  private home = 0;
  /** Baskets in a row, from FAR or farther. */
  run = 0;
  private tries = 0; private hinted = false;
  note = '';
  /** Seconds for which `note` is shown in the middle of a game, in place of what that has to say. */
  private hint = 0;
  /** The arc stays for a moment after letting go: where the ball was, in the world and seen from the eye. */
  private mark = { t: 9, x: 0, y: 0, z: 0, eye: [0, 0, 0] as V3, full: 0, from: 1, at: -1, path: 'jump' as Path };
  /** The number over the board after a basket, and the word at the ring. */
  tally = { t: 9, hoop: null as Hoop | null, n: 0, best: false };
  private word = { t: 9, hoop: null as Hoop | null, i: 0, gold: false };
  sight = new Sight();
  arms: Arms | null = null;
  /** How far the hands have come up for a ball on its way back, and whether it is to be shot as soon as it is caught. */
  private reach = 0; /** How far the hands are up for a rebound, 0 to 1. */ private rise = 0; eager = false; private fresh = false;
  /** A menu is or was open. */
  private menu = false;
  /** Metres since the last footprint, and which foot it was. */
  private walked = 0; private shoe = 1;
  /** How far the view has moved aside for a shot, 0 to 1, and how many metres to the right that is. */
  private aside = 0; private wide = -0.7;
  /** Seconds the player has stood still with the ball. */
  private calm = 0;
  /** Dribbling: the hand that does it, 1 is the right one, and a change to the other hand under way. */
  private beat = new Beat(); private hand: 1 | -1 = 1; private cross = 0; private swing = 0; private crossed = 0; private faced = 0;
  private quick = 0;
  readonly doll: Doll;
  readonly act: Act;
  private legs: Input;
  private spin = new THREE.Vector3(); private q = new THREE.Quaternion();
  private r1 = row(); private r3 = row();
  /** Seconds that the player stands there without the ball, how they do it, and how much they have run lately. */
  private stood = 0; private how: (typeof WAITS)[number] = 'reach'; private puff = 0; private hows = 0;
  /** Shots so far: no two in a row look the same. */
  private takes = Math.floor(Math.random() * 6);
  /** How far the body is bent for a ball that is low, eased, and the hand that goes for it. */
  private bow = 0; private wants: 0 | 1 = 0;
  /** Good news that would be in the way in the middle of a game: it waits until that is over. */
  readonly after: (() => void)[] = [];
  /** Runs when a shot has come to something, for quests. */
  readonly onShot: ((s: Shot, y: Yard) => void)[] = [];

  constructor(readonly g: Game) {
    const input = g.input;
    // The same controls as walking. The feet stand still while the ball goes up, and Space only jumps, for a rebound, when the ball is out of the hands (and never starts the jetpack).
    this.legs = Object.create(input) as Input;
    this.legs.held = (...c: string[]) => input.held(...c.filter((k) => k !== 'Space' || (this.state === 'loose' && !this.planted && !this.coming && !g.garage.riding)));
    this.legs.move = (a?: boolean) => { const m = input.move(a), k = this.planted ? 0 : this.state === 'hands' && input.held('ShiftLeft', 'ShiftRight') ? 0.7 : 1; return [m[0] * k, m[1] * k]; }; // nobody sprints with a ball
    this.act = { title: 'Shooting hoops', keys: [], easy: true, asks: () => this.round?.asks() ?? false, game: 'hoops', own: 'legs', update: (dt) => this.update(dt), pose: (dt) => this.pose(dt), view: (dt) => this.view(dt), cancel: () => this.end() };
    this.doll = new Doll(g.avatar);
    g.each.push((dt) => this.each(dt));
    // A run that is still going when the page is closed must not be lost. If the player comes back, it goes on as if nothing had been.
    let was: number | null = null;
    const keep = () => { this.news(); const { best } = g.store.data, b = best.hoops ?? 0; if (this.run <= b) return; was = b; best.hoops = this.run; g.store.touch(); g.store.flush(); };
    addEventListener('pagehide', keep);
    document.addEventListener('visibilitychange', () => { const { best } = g.store.data; if (document.hidden) keep(); else if (was !== null) { if (was) best.hoops = was; else delete best.hoops; was = null; g.store.touch(); } });
  }

  // ------------------------------------------------------------------ yards --
  /** The courts of a group have appeared. `more` balls belong to people. Gives what to add to the scene. */
  open(group: Group, more = 0, rumble: () => number = () => 0, extra: Parts = { parts: [], shades: [] }): { yard: Yard; meshes: THREE.Mesh[]; close: () => void } | null {
    const courts = group.courts.filter((c) => c.kind <= HALF);
    if (!courts.length) return null;
    const W = this.g.world, hoops = courts.flatMap((c) => c.hoops), on = (x: number, z: number) => courts.find((c) => c.off(x, z) === 0), n = courts.length + more;
    // The ground is asked at the height of the ball, because some courts are on roofs.
    let high = courts[0].y(0, 0) + 1;
    const ground: Ground = { y: (x, z) => on(x, z)?.at(x, z) ?? W.floor(x, z, high).y, bounce: (x, z) => (on(x, z) ? 1 - 0.12 * min(1, U.uSnow.value * 1.5) : 0.5) };
    const balls = Array.from({ length: n }, () => new Ball(hoops, ground));
    // Left lying near the middle, where it shows from every side.
    const home = balls.map((_, i): V3 => { const c = courts[min(i, courts.length - 1)], p = PARKS.find((q) => q.id === group.id && q.court === i), [x, z] = p ? parkSpot(p, c, 'ball') : c.world(c.kind === HALF ? -0.4 * c.l : 0.9, i % 2 ? 1.7 : -1.4); return [x, c.at(x, z) + R, z]; });
    const y: Yard = {
      id: group.id, group, courts, hoops, balls, home, ground, rumble, crew: [], turn: balls.map((_, i) => new THREE.Quaternion().setFromEuler(new THREE.Euler(i * 1.7 + 0.5, i * 2.3, 0.4))),
      cast: new Cast([basketball(28), cityball(28), ...balls.map((_, i) => basketball(i < courts.length ? 12 : 18, i < courts.length ? undefined : WORN[i % WORN.length])), ...extra.parts], group.x, group.z, [...[0, 1, ...balls.map((_, i) => i + 2)].map((i): [number, (S: Shape) => void] => [i, basketball(6)]), ...extra.shades.map(([i, f]): [number, (S: Shape) => void] => [n + 2 + i, f])]), cues: new Cues(SIGNS),
    };
    high = y.courts[0].y(0, 0) + 1;
    balls.forEach((b, i) => { b.place(...home[i]); b.still = true; if (i < courts.length) y.cast.put(i + 2, ...home[i], y.turn[i]); else y.cast.hide(i + 2); });
    y.cast.hide(0); y.cast.hide(1); extra.parts.forEach((_, i) => y.cast.hide(n + 2 + i));
    y.cues.mesh.visible = false;
    if (!this.arms) this.dress(group.x, group.z);
    y.cast.mesh.userData.yard = y; y.cast.mesh.userData.hoops = this; // for the tests
    this.yards.push(y);
    return { yard: y, meshes: [y.cast.mesh, y.cues.mesh], close: () => { for (let i = this.shots.length - 1; i >= 0; i--) if (y.hoops.includes(this.shots[i].hoop)) this.shots.splice(i, 1); if (this.yard === y) { if (this.g.act === this.act) this.g.act = null; this.end(); this.yard = null; } this.yards.splice(this.yards.indexOf(y), 1); y.cast.dispose(); } };
  }

  private off(y: Yard, x: number, z: number) { let d = 1e9; for (const c of y.courts) d = min(d, c.off(x, z)); return d; }
  /** Seen through the player's own eyes, and not in the Look tab. A shot over the head is always shown from outside: one would see nothing but sky. */
  get seen() { return this.g.first && this.g.studio === null && !(this.move?.kind === 'back' && this.move.end === 0); }
  /** Where the player is, facing the way the body does. */
  private get here(): Spot { const P = this.g.player; return { x: P.x, y: P.y + (this.seen ? 0 : P.eyeY - P.y - EYE), z: P.z, yaw: this.face }; }
  /** The feet are busy with a shot. */
  get planted() { const m = this.move; return !!this.round && !this.round.free || !!m && (m.out < 0 || m.out < (m.kind === 'dunk' ? 0.62 : 0.36)); }
  /** A ball is about to reach the hands. */
  private get coming() {
    const b = this.ball, P = this.g.player;
    if (!b) return false;
    if (this.state === 'back') return this.t > this.toss!.T - 0.45;
    if (this.state !== 'loose' || this.t < 0.6) return false;
    const dx = b.x - P.x, dz = b.z - P.z, near = hypot(dx, dz);
    return near < 2.8 && b.y - P.y < 2.6 && dx * b.vx + dz * b.vz < -0.6 * near;
  }

  /** Arms in the player's colours, made anew when they have changed. */
  private dress(x: number, z: number) {
    const l = this.g.store.data.look, id = `${l.skin} ${l.top} ${x}`, old = this.arms;
    if (old?.look === id) return;
    this.arms = new Arms(id, l, x, z);
    this.arms.mesh.visible = false;
    const { scene, camera, renderer } = this.g.stage;
    if (old) { if (old.mesh.parent) scene.add(this.arms.mesh); old.dispose(); } else renderer.compile?.(this.arms.mesh, camera, scene); // so that nothing stops for a moment when the first ball is picked up
  }

  // ---------------------------------------------------------- beginning, end --
  /** Take over the player at a yard. */
  enter(y: Yard) {
    const { g } = this, P = g.player;
    this.yard = y;
    g.garage.makeRoom((x, z) => this.off(y, x, z) + 1.2); // what stands on the paving, not the bike beside it
    this.dress(y.group.x, y.group.z);
    g.stage.scene.add(this.arms!.mesh);
    this.reach = this.rise = 0; this.tally.t = this.word.t = this.mark.t = 9; this.calm = 0; this.eager = false; this.move = null; this.ball = null; this.forget(); this.hand = 1; this.cross = 0;
    this.face = this.seen ? P.yaw : g.avatar.root.rotation.y - PI / 2;
    this.run = this.tries = 0;
    this.state = 'none'; this.t = 0; this.going = -1;
    P.autoRun = false;
    this.doll.begin();
    marks.over(y.courts.reduce((p, q) => (p.off(P.x, P.z) <= q.off(P.x, P.z) ? p : q)));
    g.act = this.act;
  }
  private pick(y: Yard, i: number) {
    const { g } = this, best = g.games.best('hoops');
    this.enter(y);
    marks.over(y.courts[i]);
    this.note = g.games.rounds('hoops') ? (best ? `Best run ${best}` : '') : g.hud.how('Hold Space, let go in the gold', 'Hold Shoot, let go in the gold');
    this.going = i; this.fetch(0);
  }
  /** Which ball the player is on the way to. The last steps to it come by themselves. */
  private going = -1;
  private fetch(dt: number) {
    const P = this.g.player, i = this.going, b = this.yard!.balls[i], d = hypot(b.x - P.x, b.z - P.z);
    if (d < 0.62 || this.t > 1.8) { this.going = -1; P.vx = P.vz = 0; this.give(b, i); return; }
    const k = min(1, (min(3, 1.2 + this.t * 7) * dt) / d);
    this.carry(P.x + (b.x - P.x) * k, P.z + (b.z - P.z) * k, dt);
  }
  /** Stand somewhere else at once, behind a moment of black. */
  stand(x: number, z: number, yaw: number) {
    const { g } = this, P = g.player;
    P.x = x; P.z = z; P.y = g.world.floor(x, z, P.y + 0.6).y; P.eyeY = P.y + EYE; P.yaw = yaw; P.pitch = max(-0.05, min(0.25, P.pitch)); P.vx = P.vy = P.vz = 0; P.grounded = true;
    this.face = yaw; this.doll.begin(); g.rig.cut();
  }
  /** Put a ball into the hands. */
  give(b: Ball, i = -1) { this.ball = b; this.i = i; this.grab(); }

  private go(s: Hoops['state']) { this.state = s; this.t = 0; this.arms?.ease(s === 'load' ? 0.16 : s === 'hands' ? 0.2 : 0.07); }
  private grab() {
    const b = this.ball!;
    this.from = toLocal(this.here, b.x, b.y, b.z);
    this.move = null;
    this.go('hands'); this.beat.b = 0; this.outside = 0; this.calm = 0; this.cross = 0; this.home = 0; this.fresh = true;
    b.touches.length = 0; b.still = false;
    const v = hypot(b.vx, b.vy, b.vz); if (v > 2.5) sound.slap(min(1, v / 8)); else sound.hands();
    if (this.from[2] < -0.12) this.hand = -1; else this.hand = 1;
    // One that lies on the ground has to be picked up: whoever stands bends down for it, whoever walks dips on the way.
    const P = this.g.player, low = this.from[1] < 0.5 && P.grounded && !this.round, still = hypot(P.vx, P.vz) < 1.2;
    this.scoops = low && still && !this.seen; this.lies = [b.x, b.y, b.z]; this.dip = low && !still ? 1 - this.from[1] : 0;
    this.clasp = !low && still && P.grounded && !this.seen && this.reach > 0.3 && !(this.round && !this.round.free) ? 0.26 : 0;
  }
  /** Seconds left in which a ball that was caught is held in both hands, before it is bounced again. */
  private clasp = 0;
  /** Bending down for the ball right now, and how deep on the way past it. */
  private scoops = false; private dip = 0; private lies: V3 = [0, 0, 0];
  /** It stays where it lies until the hands are there. */
  private scoop(dt: number) {
    const b = this.ball!, k = smooth(0.12, AT_BALL, this.t), [x, y, z] = toWorld(this.here, at.ball(take('scoop', max(AT_BALL, this.t), this.r3))), was: V3 = [b.x, b.y, b.z];
    b.x = this.lies[0] + (x - this.lies[0]) * k; b.y = this.lies[1] + (y - this.lies[1]) * k; b.z = this.lies[2] + (z - this.lies[2]) * k;
    if (dt > 0) { b.vx = (b.x - was[0]) / dt; b.vy = (b.y - was[1]) / dt; b.vz = (b.z - was[2]) / dt; }
    b.wx = b.wy = b.wz = 0;
  }

  /** Finish: the ball drops where it is, and the run counts. */
  private end() {
    const y = this.yard, r = this.round;
    this.round = null; r?.stop();
    if (y) {
      const b = this.ball;
      if (b && (this.state === 'hands' || this.state === 'load' || this.state === 'back')) { const c = b.x, d = b.z, P = this.g.player; b.place(c, max(b.y, b.ground.y(c, d) + R), d); b.vx = P.vx * 0.5; b.vz = P.vz * 0.5; b.vy = 0; }
      if (this.i >= 0 && b) y.cast.put(this.i + 2, b.x, b.y, b.z, y.turn[this.i]);
      y.cast.hide(0); y.cast.hide(1);
      for (let i = 0; i < SIGNS.length; i++) y.cues.hide(i);
    }
    this.arms?.mesh.removeFromParent();
    this.finish();
    this.ball = null; this.state = 'none'; this.move = null; this.aim = null; this.forget(); this.eager = false;
    this.mark.t = this.word.t = this.tally.t = 9;
    this.g.rig.right = this.g.rig.up = this.aside = 0;
    marks.over(null);
    this.news();
  }
  private news() { for (const f of this.after.splice(0)) f(); }
  /** The player's shots do not count any more. Those of others go on. */
  forget() { for (let i = this.shots.length - 1; i >= 0; i--) if (!this.shots[i].by) this.shots.splice(i, 1); }
  private finish() { const n = this.run; this.run = 0; if (n > 0) this.g.games.result('hoops', n); }
  /** Put the ball down in front of the feet and walk on. */
  leave() { this.g.act = null; this.end(); }

  // ------------------------------------------------------------------ aiming --
  /** Which hoop the player is looking at, how far off to the side, and how far away it is. */
  private look() {
    const { g, round } = this, P = g.player, y = this.yard!;
    let best = 1e9;
    this.aim = null;
    for (const court of y.courts) for (const hoop of court.hoops) {
      if (round && hoop !== round.hoop) continue;
      // From behind the view is a little beside the player. Whichever fits better counts; where the view has moved to for a shot does not.
      const far = hypot(hoop.x - P.x, hoop.z - P.z), way = (x: number, z: number) => turnTo(P.yaw, atan2(x - hoop.x, z - hoop.z)), a = way(P.x, P.z), b = this.g.first ? a : way(P.x + sin(P.yaw) * 3.4 + cos(P.yaw) * 0.32, P.z + cos(P.yaw) * 3.4 - sin(P.yaw) * 0.32), off = abs(a) < abs(b) ? a : b, score = abs(off) + far * 0.012;
      // Close to a basket the angle to it changes with every step, so it may be farther off.
      if (!round && (far > 34 || abs(off) > (far < 2.2 ? 1.9 : 0.5)) || score > best) continue;
      best = score;
      this.aim = { hoop, court, off: far < 2.2 ? 0 : max(-0.5, min(0.5, off)), far };
    }
  }
  /** Running at a ring? Then it is a layup, or on a low one a dunk. */
  private driving(): { hoop: Hoop; court: Court; kind: Kind } | null {
    const P = this.g.player, v = hypot(P.vx, P.vz), only = this.round?.style;
    if (v < DRIVE || (only && only !== 'layup' && only !== 'dunk')) return null;
    for (const court of this.yard!.courts) for (const hoop of court.hoops) {
      if (this.round && hoop !== this.round.hoop) continue;
      const dx = hoop.x - P.x, dz = hoop.z - P.z, d = hypot(dx, dz), front = -(dx * hoop.dx + dz * hoop.dz) / d;
      if (d > INSIDE || d < 1.15 || (dx * P.vx + dz * P.vz) / (d * v) < 0.8 || front < 0.12) continue;
      const low = hoop.y - court.at(hoop.x, hoop.z) < LOW;
      return { hoop, court, kind: low && (v > SLAM || only === 'dunk') && only !== 'layup' ? 'dunk' : 'layup' };
    }
    return null;
  }
  /** How much of the gold is left. */
  get shrink() { return (this.round ? this.round.shrink : max(0.4, 1 - 0.04 * this.run)) * (1 - 0.25 * (this.yard?.rumble() ?? 0)); }

  /** Space goes down with the ball in the hands. */
  private press(quick: boolean) {
    const { g, round } = this, P = g.player, b = this.ball!, y = this.yard!;
    const run = this.driving();
    let kind: Kind = run ? run.kind : round?.style ?? this.style;
    if (!run && (kind === 'layup' || kind === 'dunk')) { this.note = 'Run at the hoop first'; this.hint = 2; return; }
    if (quick && kind === 'jump' && !round) kind = 'catch';
    const aim = run ? { ...run, off: 0, far: 0 } : this.aim, court = aim?.court ?? y.courts.reduce((p, q) => (p.off(P.x, P.z) <= q.off(P.x, P.z) ? p : q)), h = aim?.hoop ?? null;
    // The feet come to rest a little farther on, and never under the ring.
    let x = P.x + P.vx / BRAKE, z = P.z + P.vz / BRAKE, way: Drive | null = null, bnk: Bank | null = null, from: V3 = [0, 0, 0];
    const spot: Spot = { x, y: P.y, z, yaw: P.yaw };
    if (h && run) {
      ({ way, bank: bnk, from } = drive(h, kind, P.x, P.z, hypot(P.vx, P.vz), b.ground.y(P.x, P.z)));
      spot.yaw = atan2(-way.dx, -way.dz); spot.x = P.x; spot.z = P.z;
    } else if (h) {
      let d = hypot(x - h.x, z - h.z);
      if (d < ROOM) { let ux = (x - h.x) / (d || 1), uz = (z - h.z) / (d || 1); if (d < 0.08 || ux * h.dx + uz * h.dz < 0.1) { ux = h.dx; uz = h.dz; } x = h.x + ux * ROOM; z = h.z + uz * ROOM; d = ROOM; }
      const q = g.world.collision.resolve(x, z, P.y, P.y + HEIGHT, RADIUS, 0.4); if (!q.hx && !q.hz) { spot.x = x; spot.z = z; } else { spot.x = P.x; spot.z = P.z; }
      spot.yaw = atan2(spot.x - h.x, spot.z - h.z);
    }
    if (kind === 'back') spot.yaw += PI;
    spot.y = court.off(spot.x, spot.z) === 0 ? court.at(spot.x, spot.z) : P.y;
    const far = h ? (run ? 1 : hypot(spot.x - h.x, spot.z - h.z)) : 0;
    this.move = { kind, rise: HOW[kind].rise, gold: h ? golden(kind, far) * this.shrink : 0.06, far, hoop: h, court, spot, t: 0, out: -1, from: 0, end: 0, since: 0, drive: way, bank: bnk, at: from, legs: [0, 1, 0, 2, 1, 2][++this.takes % 6], stays: far < CLOSE ? 1 : [0, 2, 1, 0, 1, 2, 0][this.takes % 7] };
    if (h && kind === 'glass') { this.move.at = toWorld(spot, at.ball(take('jump', 0, this.r1))); this.move.bank = bank(h, ...this.move.at); }
    this.from = toLocal(spot, b.x, b.y, b.z);
    this.go('load');
    sound.hands(0.8);
    if (hypot(P.vx, P.vz) > 3 && !run && U.uWet.value < 0.4 && U.uSnow.value < 0.2) sound.squeak();
  }

  // -------------------------------------------------------------- the player --
  private update(dt: number) {
    const { g, legs } = this, P = g.player, y = this.yard!, input = g.input;
    this.round?.tick(dt);
    if (g.act !== this.act) return;
    this.t += dt; this.calm += dt;
    const m = this.move, was = hypot(P.vx, P.vz);
    if (m) { m.t += dt; if (m.out >= 0) m.out += dt; if (m.end) m.since += dt; }

    if (this.going >= 0) this.fetch(dt); else if (this.round && !this.round.free) { /* it has moved the feet already */ } else if (m?.drive && (m.out < 0 || m.out < 0.36)) {
      const d = m.drive, s = along(d, m.t);
      this.carry(d.x + d.dx * s, d.z + d.dz * s, dt);
      m.spot.x = P.x; m.spot.z = P.z; m.spot.y = P.y;
    } else {
      g.garage.update(dt, legs, MUTE, hypot(...g.stage.conditions.wind));
      if (g.garage.walking) P.update(dt, legs);
      g.garage.steps(dt);
      if (m && this.planted) { const k = 1 - exp(-BRAKE * dt); P.x += (m.spot.x - P.x) * k; P.z += (m.spot.z - P.z) * k; }
    }
    const speed = hypot(P.vx, P.vz);
    if (this.seen && m) P.eyeY = P.y + EYE + this.lifted(m);
    if (input.hit('KeyE')) { input.eat('KeyE'); if (this.round) this.round.quit(); else this.leave(); return; }
    if (this.swing > 3.4 && speed < 1.6 && P.grounded && U.uWet.value < 0.4 && U.uSnow.value < 0.2) { sound.squeak(); this.swing = 0; } // soles on a hard stop
    this.swing = speed > was ? speed : max(speed, this.swing - 14 * dt);
    const off = this.off(y, P.x, P.z), held = this.state === 'hands' || this.state === 'load';
    if (off > (held ? LEAVE : GONE) || P.swimming) { if (held) g.hud.say('The ball stays at the court', 2.4); this.leave(); return; }

    // Shoes in the snow, left and right.
    if (P.grounded && (this.walked += speed * dt) > 0.7) { this.walked = 0; this.shoe = -this.shoe; marks.add(P.x + cos(P.yaw) * 0.1 * this.shoe, P.z - sin(P.yaw) * 0.1 * this.shoe, 0.1, 0.75); }
    // Which way the body faces.
    this.look();
    const away = this.state === 'loose' || this.state === 'back' ? this.ball : null; // whoever stands turns to the ball
    const want = m && this.planted ? m.spot.yaw : this.scoops && this.t < AT_BALL ? atan2(P.x - this.lies[0], P.z - this.lies[2]) : speed > 0.4 ? atan2(-P.vx, -P.vz) : this.round && !this.round.free ? atan2(P.x - this.round.hoop.x, P.z - this.round.hoop.z) : this.state === 'hands' && this.calm > 0.25 && this.aim ? atan2(P.x - this.aim.hoop.x, P.z - this.aim.hoop.z) : !m && away && hypot(away.x - P.x, away.z - P.z) > 0.7 ? atan2(P.x - away.x, P.z - away.z) : this.face;
    if (this.seen) this.sight.from(P.x, P.eyeY, P.z, P.yaw, P.pitch, g.stage.camera.aspect);
    if (this.seen && !m) this.face = P.yaw; else { const by = turnTo(this.face, want) * (1 - exp(-(m ? 16 : speed > 0.4 || this.scoops ? 14 : 5) * dt)), most = this.scoops && speed < 0.4 ? 11 * dt : 9; this.face += max(-most, min(most, by)); } // down to a ball one turns with the feet, not in one picture
    this.turns(dt, speed);

    if (input.hit('KeyC') && !this.round?.style && this.state !== 'load') { input.eat('KeyC'); const n = STYLES.indexOf(this.style); this.style = STYLES[(n + 1) % STYLES.length]; audio.play('click'); this.note = ABOUT[this.style] ?? ''; }

    const b = this.ball;
    if (this.state === 'hands' && b) {
      const hit = input.hit('Space'), ready = this.round?.ready ?? true;
      if (this.fresh && this.tries && input.held('Space')) this.eager = true; // a key that is still down from before the catch counts as well
      this.fresh = false;
      if (speed > 0.35) this.calm = 0;
      if (this.scoops && (speed > 0.8 || this.t > SCOOPED - 0.02)) { this.scoops = false; this.from = toLocal(this.here, b.x, b.y, b.z); this.t = 0; this.beat.b = 0; }
      if (this.clasp > 0) {
        this.clasp = speed > 0.8 ? 0 : this.clasp - dt;
        this.place(dt, this.here, at.ball(take('hold', 0, this.r1)), smooth(0, 0.12, this.t), 0);
        if (this.clasp <= 0) { this.from = toLocal(this.here, b.x, b.y, b.z); this.t = 0; this.beat.b = 0; }
      } else if (this.scoops) this.scoop(dt); else this.dribble(dt, speed);
      if (ready && (hit || (this.eager && input.held('Space')))) { const quick = this.eager && !hit; this.eager = false; this.press(quick); } else if (this.t > 0.1 && !input.held('Space')) this.eager = false;
    } else if (this.state === 'load' && b && m) {
      this.lift(dt, m);
      const T = m.rise + (m.drive ? 0.3 : 0.62);
      if (!input.held('Space')) { if (input.slipped('Space') || m.t < FEINT) { const slipped = input.slipped('Space'); this.unhand(); if (!slipped && (!this.tries || this.round)) { this.note = g.hud.how('Hold Space longer, let go in the gold', 'Hold Shoot longer, let go in the gold'); this.hint = 2; } } else this.let(dt); } else if (m.t > T) { this.unhand(); this.note = 'Held too long. Let go in the gold'; this.hint = 2; }
    } else if (b && this.state !== 'none') {
      this.home -= dt;
      if (input.hit('Space') && this.coming) this.eager = true;
      const near = hypot(b.x - P.x, b.z - P.z);
      if (this.state === 'back') { this.bring(dt); return; }
      // Walk into the ball to have it again, or catch it out of the air.
      if (this.t > 0.5 && near < 0.95 && b.y - P.y < 2.15 && b.y > P.y - 1.2 && !this.planted) { this.caught(b); this.grab(); return; }
      // Whoever still stands there after a while does not know that nobody brings it.
      if (!this.round && this.t > 3 && near > 2 && speed < 0.35) { this.note = 'Walk to the ball, it comes to your hands'; }
      const wild = this.off(y, b.x, b.z);
      this.outside = wild > 0.3 ? this.outside + dt : 0;
      if (wild > OUT || this.outside > 1.6 || (wild > 0.2 && g.world.collision.blocked(b.x, b.z, b.y - 0.1, b.y + 0.1))) this.back();
    }
    // Nothing keeps the player at the spot once the ball is away and the feet are down.
    // A ball that comes back wants two hands, and whoever has thrown backwards turns round to see.
    if (m && m.out > 0.42 && !(this.round && !this.round.free) && (hypot(...input.move()) > 0.2 || this.coming || (m.kind === 'back' && m.out > 0.9))) this.move = null;
    // Nor does anybody stay in the end of a shot like a statue.
    else if (m && m.end && m.since > 1.75 && !(this.round && !this.round.free)) this.move = null;
  }

  /** Move the player along a path of its own, with the speed that the legs need. */
  carry(x: number, z: number, dt: number) {
    const P = this.g.player;
    if (dt > 0) { P.vx = (x - P.x) / dt; P.vz = (z - P.z) / dt; }
    P.x = x; P.z = z; P.vy = 0; P.grounded = true;
    P.y = this.g.world.floor(x, z, P.y + 0.6).y; P.eyeY += (P.y + EYE - P.eyeY) * (1 - exp(-18 * dt));
  }
  /** The shot is off: the ball stays in the hands. */
  private unhand() { const m = this.move; if (m?.drive) { this.g.player.vx *= 0.4; this.g.player.vz *= 0.4; } this.move = null; this.eager = false; const b = this.ball!; b.vx = b.vy = b.vz = 0; this.grab(); }

  /** How far the eyes go up and down with a shot. */
  private lifted(m: Move) { const h = at.hip(take(HOW[m.kind].move, m.t - m.rise, this.r3)) - 0.9; return h > 0 ? h * 0.75 : h * 0.4; }

  // --------------------------------------------------------------- dribbling --
  /** Sharp turns change the hand: the ball goes to the outside. */
  private turns(dt: number, speed: number) {
    const rate = dt > 0 ? turnTo(this.faced, this.face) / dt : 0;
    this.faced = this.face; this.crossed += dt;
    this.quick += (rate - this.quick) * (1 - exp(-7 * dt));
    if (this.state === 'hands' && speed > 1 && abs(this.quick) > 1.7 && sign(this.quick) !== this.hand && this.cross === 0 && this.crossed > 0.9 && this.beat.b < 0.16) { this.cross = 1; this.crossed = 0; }
  }
  /** Where the ball is while it is dribbled, ahead, up and right of the feet, and where the hand is that does it. */
  private bounced(speed: number): { ball: V3; palm: V3; other: V3 | null } {
    const first = this.seen, S = this.sight, s = this.hand, u = this.beat.b, k = this.cross ? smooth(0.06, 0.74, u) : 0, side = s * (1 - 2 * k), o: V3 = first ? this.shown(S.at(S.hold.low)) : carried(speed);
    o[2] *= side;
    if (k) { o[0] += 0.05 * sin(PI * k); o[1] -= 0.12 * sin(PI * k); } // low, in front of the knees
    const [x, , z] = toWorld(this.here, [o[0], 0, o[2]]), low = this.ball!.ground.y(x, z) + R - this.here.y, top = o[1], h = follow(u), ball: V3 = [o[0], low + (top - low) * bounce(u), o[2]];
    // The old hand stays behind when the ball goes over to the other side.
    const hx: V3 = [o[0] - 0.01, low + (top - low) * h + R, this.cross ? s * max(0.18, (0.31) * (1 - k)) : o[2]];
    return { ball, palm: hx, other: this.cross ? [o[0] - 0.01, low + (top - low) * max(0.62, h) + R, -s * 0.29] : null };
  }
  private dribble(dt: number, speed: number) {
    const b = this.ball!, A = this.g.avatar.body.p, lead = A[FOOT_R] - A[FOOT_L], waits = this.waiting;
    if (waits) { this.beat.b = 0; this.hold(dt, waits); return; }
    if (this.t > (this.dip ? 0.28 : 0.16) && this.beat.update(dt, speed, lead, HIT, this.hand, this.cross ? 1.3 : 1)) { sound.bounce(4.2, 0.6); marks.add(b.x, b.z, 0.12); }
    if (this.cross && this.beat.b > 0.76) { this.hand = -this.hand as 1 | -1; this.cross = 0; }
    this.place(dt, this.here, this.bounced(speed).ball, smooth(0, this.dip ? 0.3 : 0.18, this.t), 3);
  }
  /** Standing for a while, or waiting for a round to begin, one holds the ball. */
  private get waiting(): 'hold' | 'hip' | null { const P = this.g.player; if (hypot(P.vx, P.vz) > 0.35 || !P.grounded) return null; if (this.round && !this.round.free) return 'hold'; return this.seen ? (this.calm > 0.35 ? 'hold' : null) : this.calm > 4.5 ? 'hip' : null; }
  private hold(dt: number, how: 'hold' | 'hip') {
    if (this.waited !== how) { this.waited = how; const b = this.ball!; this.from = toLocal(this.here, b.x, b.y, b.z); this.heldT = 0; }
    this.heldT += dt;
    const S = this.sight, o = this.seen ? this.shown(S.at(S.hold.from)) : at.ball(take(how, 0, this.r1));
    this.place(dt, this.here, o, smooth(0, 0.3, this.heldT), 0);
  }
  private waited: 'hold' | 'hip' | null = null; private heldT = 0;

  /** A point of the first-person picture in the frame of the feet. */
  private shown(o: V3): V3 { const P = this.g.player, q = this.sight.level(o); return [q[0], q[2] + P.eyeY - P.y, q[1]]; }

  /** Up over the head. */
  private lift(dt: number, m: Move) {
    let o: V3;
    if (this.seen) {
      const S = this.sight, p = PATH[m.kind];
      o = toLocal(m.spot, ...S.world(S.way(p, this.risen(m))));
      // Close to the ring the ball has to start beside it.
    } else o = at.ball(motion(m, this.r1));
    this.place(dt, m.spot, o, smooth(0, 0.17, m.t), 0);
  }
  /** How far up the ball is: 0 to 1, and down again if nobody lets go. */
  private risen(m: Move) { const t = m.t, T = m.rise; return max(0, t < T ? sin((max(0, t - 0.1) / (T - 0.1)) * PI / 2) : 1 - 4.7 * max(0, t - T - 0.1) ** 2); }

  /** Move the ball along with the hands, turning as it goes. */
  private place(dt: number, s: Spot, o: V3, k: number, turn: number) {
    const b = this.ball!, was: V3 = [b.x, b.y, b.z], [x, y, z] = toWorld(s, k < 1 ? lerp(this.from, o, k) : o);
    b.x = x; b.y = y; b.z = z;
    if (dt > 0) { b.vx = (x - was[0]) / dt; b.vy = (y - was[1]) / dt; b.vz = (z - was[2]) / dt; }
    b.wx = cos(s.yaw) * -turn; b.wz = sin(s.yaw) * turn; b.wy = 0;
  }

  /** Let go. */
  private let(dt: number) {
    const { g } = this, P = g.player, b = this.ball!, m = this.move!, h = m.hoop, late = m.t - m.rise - (g.input.touch ? 0.042 : 0.01) - dt / 2, off = late / m.gold;
    this.tries++;
    const T = m.rise + m.gold;
    this.mark = { t: 0, x: b.x, y: b.y, z: b.z, eye: this.sight.see(b.x, b.y, b.z), full: min(1.02, m.t / T), from: (m.rise - m.gold) / T, at: h ? min(1, max(0, (late + m.rise) / T)) : -1, path: PATH[m.kind] };
    m.from = moment(m)[0]; m.out = 0;
    b.touches.length = 0; b.still = false; b.made = null;
    if (h) {
      const side = m.drive ? 0 : helped(this.aim?.hoop === h ? this.aim.off : 0);
      b.y = max(b.y, P.y + 1.1);
      if (m.kind === 'dunk') slam(b, h, m.spot, abs(off) < 1 + 0.12 * (Math.random() - 0.5));
      else launch(b, h, m.kind, m.far, off, side, m.bank && ((hypot(b.x - m.at[0], b.y - m.at[1], b.z - m.at[2]) > 0.03 ? bank(h, b.x, b.y, b.z) : null) ?? m.bank)); // a ball that leaves somewhere else needs another throw
      const s: Shot = { ball: b, hoop: h, court: m.court, kind: m.kind, far: m.far, late, off, aside: side, t: 0, glass: false, iron: false, done: false, made: false, down: false, by: null };
      this.shots.push(s);
      this.last = m; this.lastShot = s;
      this.go('loose');
      this.round?.thrown(s);
    } else {
      const v = 6.4, s = sin(P.yaw), c = cos(P.yaw);
      b.vx = -s * v; b.vz = -c * v; b.vy = 5.4 + P.pitch * 2; b.wx = b.wz = 0;
      this.note = 'Look at a hoop first'; m.end = 1;
      this.go('loose');
    }
    this.home = 0;
    sound.whoosh(0.7);
  }
  /** The player's last shot: the body's part of it, and the ball's. */
  last: Move | null = null; private lastShot: Shot | null = null;

  /** Someone throws the ball back in. */
  back(T?: number) {
    const b = this.ball!, P = this.g.player;
    this.caught(b);
    this.toss = { x: b.x, y: b.y, z: b.z, T: T ?? min(1.7, 0.75 + hypot(b.x - P.x, b.z - P.z) * 0.04) };
    this.go('back');
  }
  private bring(dt: number) {
    const c = this.toss!, b = this.ball!, k = min(1, this.t / c.T), S = this.sight, to = this.seen ? S.world(S.at(S.hold.got)) : toWorld(this.here, [0.45, 1.2, 0.06]), d = hypot(to[0] - c.x, to[2] - c.z), was = [b.x, b.y, b.z];
    b.x = c.x + (to[0] - c.x) * k; b.z = c.z + (to[2] - c.z) * k; b.y = c.y + (to[1] - c.y) * k + 4 * (0.7 + d * 0.09) * k * (1 - k);
    if (dt > 0) { b.vx = (b.x - was[0]) / dt; b.vy = (b.y - was[1]) / dt; b.vz = (b.z - was[2]) / dt; }
    b.still = false;
    if (k >= 1) this.grab();
  }

  // ---------------------------------------------------------------- counting --
  /** It is known what came of a shot. */
  private over(s: Shot, made: boolean) {
    if (s.done) return;
    s.done = true; s.made = made;
    const y = this.yard!;
    if (s.by) { s.by.over(s); if (this.round?.watch !== s.by) return; }
    if (this.lastShot === s && this.last) { const r = Math.random(); this.last.end = made ? 1 : -1; this.last.way = made ? (s.far > 6 ? (r < 0.45 ? 1 : r < 0.8 ? 2 : 0) : r < 0.25 ? 1 : 0) : s.iron ? (r < 0.6 ? 1 : 0) : r < 0.15 ? 1 : 0; }
    const word: Word = made ? (s.kind === 'dunk' ? 'Dunk' : s.iron ? 'Rattled in' : s.glass ? 'Glass' : 'Swish') : s.kind === 'dunk' ? 'Off the rim' : abs(s.aside) > 0.045 && abs(s.off) < 1.3 ? 'Wide' : abs(s.off) < 0.8 && s.iron ? 'Off the rim' : s.late < 0 ? 'Short' : 'Long';
    this.word = { t: 0, hoop: s.hoop, i: WORDS.indexOf(word), gold: made && !s.iron };
    if (this.round) this.round.over(s); else this.count(s);
    if (!s.by) for (const f of this.onShot) f(s, y);
  }
  private count(s: Shot) {
    const { g } = this, best = g.games.best('hoops') ?? 0, best_ = best ? `, best ${best}` : '';
    if (!s.made) {
      const n = this.run, ends = s.far >= CLOSE || s.kind === 'layup' || s.kind === 'dunk';
      this.note = abs(s.off) > 1 ? `${abs(s.off) > 2.2 ? 'Much too' : 'A little'} ${s.late < 0 ? 'early' : 'late'}` : abs(s.aside) > 0.045 ? `Too far to the ${s.aside > 0 ? 'right' : 'left'}` : 'Unlucky';
      if (n > 1) this.note += ends ? `. That was ${n} in a row` : `. Still ${n} in a row`;
      if (ends) this.finish();
      return;
    }
    if (s.far < FAR) { this.note = this.run ? `Still ${this.run} in a row${best_}` : s.kind === 'dunk' ? 'Eight feet is eight feet' : this.hinted ? 'In' : 'A run counts from the free throw line out'; this.hinted = true; return; }
    this.run++;
    const from = s.court.kind === 0 && s.court.l > 10 && s.far > s.court.l - 2 ? 'From half court' : s.far > 8.4 ? 'From way out' : s.far > arcAt(s.court) ? 'From behind the arc' : '';
    this.note = `${from ? `${from}. ` : ''}${this.run} in a row${this.run > best ? '' : best_}`;
    this.tally = { t: this.run > 1 ? 0 : 9, hoop: s.hoop, n: this.run, best: best > 1 && this.run > best };
    if (best > 1 && this.run === best + 1) sound.chord();
  }
  /** The ball is in the hands again. A rebound out of the air ends a shot that has not come to anything yet. */
  private caught(b: Ball) { for (const s of this.shots) if (s.ball === b && !s.done && s.t > 0.35) this.over(s, false); }

  // ---------------------------------------------------- always, for all balls --
  private each(dt: number) {
    const { g } = this, P = g.player;
    NETS.uSwish.value.z += dt; NETS.uCaught.value.z += dt; still(dt);
    if (!this.yards.length) return;
    const on = g.act === this.act;
    // A menu in the middle of a shot: the ball goes back to the hands. Afterwards the sleeves may have changed.
    if (on && !g.input.active) { this.menu = true; if (this.state === 'load') this.unhand(); } else if (on && this.menu) { this.menu = false; this.dress(this.yard!.group.x, this.yard!.group.z); }
    if (this.arms) this.arms.mesh.visible = on && this.seen;
    for (const y of this.yards) {
      const far = hypot(y.group.x - P.x, y.group.z - P.z) - y.group.r > 150;
      y.cast.mesh.visible = !far;
      if (far) continue;
      for (const p of y.crew) p.tick(dt);
      const mine = on && y === this.yard, own = mine && this.ball && this.i >= 0 ? this.i : -1;
      y.cast.range(mine ? 0 : y.cast.ends[1], y.cast.ends[y.simple || y.cast.ends.length - 1]);
      for (let i = 0; i < y.balls.length; i++) {
        const b = y.balls[i], my = i === own, free = !my || this.state === 'loose';
        if (this.led.has(b)) continue; // somebody holds it
        if (free && dt > 0) {
          if (!my && i < y.courts.length) this.nudge(y, b, on);
          if (!b.still) { b.step(dt); b.loosen(dt, Math.random); this.hear(y, b, my); }
        }
        if (my) y.cast.hide(i + 2); else if (!b.still || y.cast.height(i + 2) !== b.y) { this.roll(y.turn[i], b, dt); if (i < y.courts.length || !b.still) y.cast.put(i + 2, b.x, b.y, b.z, y.turn[i]); }
        if (!g.act && g.settled && g.garage.walking && !P.swimming && i < y.courts.length && abs(b.y - P.y) < 1.2) { const d = hypot(b.x - P.x, b.z - P.z); if (d < 2.5) g.prompts.offer({ label: 'Pick up the ball', dist: d + 0.3, act: () => this.pick(y, i) }); }
      }
      if (!mine) continue;
      const b = this.ball, held = b && (this.i >= 0 || this.state !== 'loose');
      if (held) { const t = this.i >= 0 ? y.turn[this.i] : this.turn; this.roll(t, b, dt); y.cast.put(this.city ? 1 : 0, b.x, b.y, b.z, t); y.cast.hide(this.city ? 0 : 1); } else { y.cast.hide(0); y.cast.hide(1); }
    }
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i], b = s.ball;
      s.t += dt;
      // Below the ring and still falling without having gone through: that was that.
      if (!s.done && s.t > 0.25 && b.vy < 0 && b.y < s.hoop.y - 0.42 && !b.made) this.over(s, false);
      if (s.done && s.t > 4) this.shots.splice(i, 1);
    }
    if (on) this.signs(dt);
  }
  private turn = new THREE.Quaternion();
  /** The ball in the hands is the one with the colours of the city. */
  city = false;
  /** Balls that somebody else moves: they are drawn by whoever does it. */
  readonly led = new Set<Ball>();
  /** Turn a ball by its spin. */
  roll(q: THREE.Quaternion, b: Ball, dt: number) { this.spin.set(b.wx, b.wy, b.wz); const w = this.spin.length(); if (w > 0.01 && dt > 0) q.premultiply(this.q.setFromAxisAngle(this.spin.divideScalar(w), w * dt)).normalize(); }

  /** Feet push a ball that lies about. It does not go far off the court. */
  nudge(y: Yard, b: Ball, on: boolean) {
    const P = this.g.player, dx = b.x - P.x, dz = b.z - P.z, d = hypot(dx, dz), v = hypot(P.vx, P.vz);
    if (d < 0.5 && d > 0.01 && v > 0.8 && b.y - P.y < 0.4 && b.y > P.y - 0.1 && (!this.g.act || on)) { const k = v * 0.95 + 0.4; b.vx = (dx / d) * k * 0.7 + P.vx * 0.4; b.vz = (dz / d) * k * 0.7 + P.vz * 0.4; if (b.still) sound.hands(0.6); b.still = false; }
    if (!b.still && this.off(y, b.x, b.z) > OUT) { const c = y.courts.reduce((p, q) => (p.off(b.x, b.z) < q.off(b.x, b.z) ? p : q)), k = hypot(c.x - b.x, c.z - b.z) || 1; b.vx = ((c.x - b.x) / k) * 1.6; b.vz = ((c.z - b.z) / k) * 1.6; }
  }

  /** What a ball has touched since the last time: sounds, nets, marks, and for the player's shots what came of them. */
  hear(y: Yard, b: Ball, my: boolean) {
    const s = this.shots.find((q) => q.ball === b && !q.done);
    for (const q of b.touches) {
      const n = audio.near(b.x, b.z, 45);
      if (q.what === 'floor') { sound.bounce(q.speed, n); if (q.speed > 1.2) marks.add(b.x, b.z, 0.13); if (s) { this.over(s, false); if (s.by?.wants) rebound(b, ...s.by.wants, 0.65); } if (my) { const P = this.g.player, l = this.lastShot; if (l && l.ball === b && !l.down) { l.down = true; if (!l.made) rebound(b, P.x, P.z); } if (this.home > 0) kindly(b, P.x, P.z); } }
      if (q.what === 'rim') { sound.rim(q.speed, n); if (s) s.iron = true; NETS.uSwish.value.set(q.hoop!.x, q.hoop!.z, 0.1, 0.16); if (q.speed > 2.5) shake(q.hoop!, min(0.5, q.speed * 0.06)); }
      if (q.what === 'board') { sound.board(q.speed, n); if (s) s.glass = true; }
      if (q.what === 'post') sound.post(q.speed, n);
      if (q.what === 'fence') sound.fence(q.speed, n);
      if (q.what === 'net') { sound.net(n, !!(y.courts.find((c) => c.hoops.includes(q.hoop!))!.flags & CHAIN), s ? (s.iron ? 2 : s.glass ? 1 : 0) : 0); NETS.uSwish.value.set(q.hoop!.x, q.hoop!.z, 0.05, 1); if (s && s.hoop === q.hoop) this.over(s, true); }
    }
    b.touches.length = 0;
    const h = b.made;
    if (h && b.y < h.y - 0.42) { b.made = null; const by = this.shots.find((q) => q.ball === b)?.by; if (by) kindly(b, ...(by.wants ?? [by.x, by.z] as const)); if (my && this.state === 'loose') { kindly(b, this.g.player.x, this.g.player.z); this.home = 2.6; } }
  }

  /** The arc beside the ball, the number over the board, the word at the ring, and on a picture without shadows a soft one under the ball. */
  private signs(dt: number) {
    const y = this.yard!, b = this.ball, C = this.g.stage.camera.position, a = this.g.stage.camera.aspect, m = this.mark, n = this.tally, w = this.word, S = this.sight, first = this.seen, v = this.move, load = this.state === 'load' && v && b;
    m.t += dt; n.t += dt; w.t += dt;
    if (load || m.t < 0.75) {
      // In first person it stays where the ball goes up to, nearer than the arms that pass it. From behind it goes along, on the side away from the hoop.
      const T = load ? v.rise + v.gold : 1, from = load ? (v.rise - v.gold) / T : m.from, [ha, hb, hc] = S.top(load ? PATH[v.kind] : m.path), near = S.at([ha, hb, hc * 0.44]), [x, yy, z] = first ? S.world([near[0] + PULL, near[1], near[2]]) : load ? [b.x, b.y, b.z] : [m.x, m.y, m.z], size = first ? 0.084 * S.hold.arc : max(0.19, hypot(x - C.x, yy - C.y, z - C.z) * 0.072), jolt = load ? y.rumble() * 0.012 * sin(U.uTime.value * 47) : 0;
      if (load) y.cues.show(CUE.ARC, x, yy, z, size, smooth(0, 0.12, v.t) * (1 - smooth(T + 0.02, T + 0.3, v.t)), v.t / T, from + jolt); else y.cues.show(CUE.ARC, x, yy, z, size, 1 - smooth(0.4, 0.75, m.t), m.full, m.from, m.at);
    } else y.cues.hide(CUE.ARC);
    const up = b ? b.y - b.ground.y(b.x, b.z) - R : 0;
    if (b && !this.g.settings.shadows && up > 0.1) y.cues.show(CUE.SHADE, b.x, b.y - up - R + 0.02, b.z, 0.13 + up * 0.02, 0.8 / (1 + up * 0.35)); else y.cues.hide(CUE.SHADE);
    if (n.t < 1.9 && n.hoop) {
      // Over the board, or on phones, where the buttons are up there, on the board beside the square: on the side that the panels leave free.
      const h = n.hoop, over = a > 0.9 && a < 1.95, d = hypot(h.x - C.x, h.y - C.y, h.z - C.z), k = over ? max(0.17, d * 0.042) : max(0.22, d * 0.05), back = over ? 0 : 0.34, left = over ? 0 : a > 1 ? 0.6 : -0.6;
      y.cues.show(CUE.TALLY, h.x - h.dx * back - h.dz * left, h.y + (over ? 1 + 0.054 * d + k + 0.1 * smooth(0, 0.3, n.t) : 0.36), h.z - h.dz * back + h.dx * left, k * (0.8 + 0.2 * smooth(0, 0.15, n.t)), smooth(0, 0.1, n.t) * (1 - smooth(1.4, 1.9, n.t)), n.n, n.best ? 1 : 0);
    } else y.cues.hide(CUE.TALLY);
    if (w.t < 0.95 && w.hoop) {
      // Over the board, where no head is in the way. The number goes above it.
      const h = w.hoop, d = hypot(h.x - C.x, h.y - C.y, h.z - C.z), k = max(0.14, d * 0.027);
      y.cues.show(CUE.WORD, h.x - h.dx * 0.3, h.y + 0.96 + k, h.z - h.dz * 0.3, k * (0.7 + 0.3 * smooth(0, 0.12, w.t)), smooth(0, 0.07, w.t) * (1 - smooth(0.7, 0.95, w.t)), w.i, w.gold ? 1 : 0);
    } else y.cues.hide(CUE.WORD);
    const R_ = this.round, act = this.act, style = R_?.style ?? this.style;
    this.hint -= dt; act.title = R_?.title ?? 'Shooting hoops'; act.note = R_ && this.hint <= 0 ? R_.note : this.note;
    act.why = R_ ? this.g.hud.how('Finish the game first, or leave it with E', 'Finish the game first, or tap Stop') : undefined;
    if (R_) act.keys = R_.keys; else if (this.shownStyle !== style || act.keys !== this.keys) { this.shownStyle = style; act.keys = this.keys = [key('Space', 'Space', 'Shoot'), key('KeyC', 'C', HOW[style].name), key('KeyE', 'E', 'Put down'), key('KeyV', 'V', 'View')]; }
  }
  private keys: Key[] = []; private shownStyle: Kind | null = null;

  // ----------------------------------------------------------- body and view --
  /** The player's figure. In first person it only throws the shadow, and the arms are drawn on their own. */
  private pose(dt: number) {
    const { g, doll } = this, P = g.player, b = this.ball, first = this.seen, sp = hypot(P.vx, P.vz), m = this.move, here = this.here, look = { vy: P.vy, look: this.state === 'loose' ? -0.35 : 0.05 };
    this.reach += ((this.coming ? 1 : 0) - this.reach) * (1 - exp(-10 * dt));
    this.rise += ((!P.grounded && b && b.y - P.y > 1.6 ? 1 : 0) - this.rise) * (1 - exp(-13 * dt)); // up and down again, not from one picture to the next
    doll.eye = first ? P.eyeY : null;
    this.puff = max(0, min(1, this.puff + (sp > 4.5 ? dt / 9 : -dt / 14)));
    if (sp > 0.35 || m || b === null || this.state === 'hands' || this.reach > 0.03) { this.stood = 0; this.how = 'reach'; } else if ((this.stood += dt) > 1.3 && this.stood - dt <= 1.3) this.how = this.puff > 0.55 ? 'knees' : WAITS[1 + (this.hows++ % 2)];
    // Whoever comes to a ball reaches for it, down to the ground if it is there, and has it in the hand when the hand is there.
    const gone = b && !first && this.state === 'loose' && this.t > 0.5 && !this.planted && P.grounded ? toLocal(here, b.x, b.y, b.z) : null, wide_ = gone ? hypot(gone[0], gone[2]) : 9, grabs = gone && gone[1] < 1.5 && gone[0] > -0.1 ? 1 - smooth(1.0, 1.9, wide_) : 0, low = gone ? 1 - smooth(0.25, 1.0, gone[1]) : 0;
    if (grabs > 0 && grabs < 0.15) this.wants = gone![2] < -0.05 ? 1 : 0;
    this.bow += (grabs * low - this.bow) * (1 - exp(-(grabs > 0 ? 16 : 7) * dt));
    const k = this.reach, up = this.rise, has = b && this.state === 'hands', local = (s: Spot): V3 => toLocal(s, b!.x, b!.y, b!.z);
    if (!(has && this.waiting) || this.scoops) this.waited = null;
    const own = this.round?.body?.(this.r1);
    if (own) doll.play(dt, here, own, this.r1, b && this.state !== 'loose' ? local(here) : null, 0.16);
    else if (m) doll.play(dt, { ...m.spot, y: m.spot.y }, `shot${m.kind}`, motion(m, this.r1), b && m.out < 0 ? local(m.spot) : null, 0.16);
    else if (sp > 0.35 || !P.grounded || (abs(this.quick) > 1 && !this.scoops && this.clasp <= 0)) { // also for turning round on the spot
      const gait = P.grounded || (P.vy > -2 && P.vy <= 0) ? 'stand' : 'air', d = has ? this.bounced(sp) : null, i = this.hand > 0 ? 0 : 1, o = 1 - i, easing = smooth(0, this.dip ? 0.3 : 0.18, this.t), deep = this.dip * sin(PI * min(1, this.t / 0.42));
      if (d) {
        // A hand that is on the ball is where the ball is.
        const on = handed(this.beat.b), q = local(here), top: V3 = on ? [q[0] - 0.01, q[1] + R, q[2]] : easing < 1 ? lerp([q[0], q[1] + R, q[2]], d.palm, easing) : d.palm;
        const bends = max(deep, this.bow);
        doll.walk(dt, here, gait, sp, look, (p) => { p.lean += 0.15 + 0.55 * bends; p.hip[1] -= 0.045 + 0.2 * bends; arm(p, i as 0 | 1, top); if (d.other) arm(p, o as 0 | 1, d.other); }, [i ? d.other : top, i ? top : d.other]);
      } else if (grabs > 0.02 && k < 0.5) {
        const i = this.wants, s = i ? -1 : 1, r = min(1, 0.52 / hypot(gone![0], gone![1] - 1.0 + 0.3 * this.bow, gone![2] - 0.18 * s)), to: V3 = [gone![0] * r, 1.0 - 0.3 * this.bow + (gone![1] + R - 1.0 + 0.3 * this.bow) * r, 0.18 * s + (gone![2] - 0.18 * s) * r];
        doll.walk(dt, here, gait, sp, look, (p) => { p.lean += 0.5 * this.bow; p.hip[1] -= 0.17 * this.bow; const from: V3 = [p.hands[i][0], p.hands[i][1], p.hands[i][2]]; arm(p, i, to); p.hands[i] = lerp(from, to, grabs); });
      } else if (k > 0.03 || up > 0.03 || (!P.grounded && b)) {
        // Hands up for the ball: in front for one that comes, high for a rebound.
        const w = max(up, k);
        doll.walk(dt, here, gait, sp, look, (p) => { for (const i of [0, 1] as const) { const s = i ? -1 : 1, at = lerp([0.42, 1.2, 0.13 * s], [0.2, 2.02, 0.13 * s], up); p.hands[i] = lerp(p.hands[i], at, w); p.bend![i] = lerp([-0.7, -0.6, 0.5 * s], [0.4, -0.5, 0.8 * s], up); if (w > 0.5) { p.palm![i] = [0.8, 0, -0.55 * s]; p.tips![i] = [0.25, 0.96, 0]; p.grip = [0.12, 0.12]; } } });
      } else doll.walk(dt, here, gait, sp, look);
    } else {
      const r = this.r1, w = this.waiting;
      let kind: string;
      if (has && this.clasp > 0) { take('hold', 0, r); kind = 'hold'; } else if (has && this.scoops) { take('scoop', this.t, r); kind = 'scoop'; } else if (has && w) { take(w, 0, r); this.idle(r); if (w === 'hip') at.tap(r, this.calm - 7); kind = w; } else if (has) {
        const d = this.bounced(sp), on = handed(this.beat.b), q = local(here), u = smooth(0, 0.18, this.t), top: V3 = on || u < 1 ? [q[0] - 0.01, q[1] + R, q[2]] : d.palm;
        take('low', 0, r); this.idle(r); kind = `low${this.hand}`;
        if (this.hand < 0) mirror(r, r);
        at.palm(r, this.hand > 0 ? 0 : 1, top);
      } else if (this.how !== 'reach') { waits(this.how, this.stood - 1.3, r); this.idle(r); kind = this.how; } else { take('reach', k, r); this.idle(r); kind = 'wait'; }
      doll.play(dt, here, kind, r, has && (w || this.clasp > 0 || (this.scoops && this.t > AT_BALL - 0.04)) ? local(here) : null, this.clasp > 0 ? 0.13 : 0.22);
    }
    if (!first || !this.arms) return;
    const S = this.sight, A = this.arms;
    A.draw(dt, S.eye, S.view, has && b ? (this.waiting ? grips.lift('jump', S.see(b.x, b.y, b.z), 0) : grips.dribble(S.see(...toWorld(here, this.under(this.bounced(sp).palm))), this.hand)) : this.state === 'load' && m && b ? grips.lift(PATH[m.kind], S.see(b.x, b.y, b.z), this.risen(m)) : this.mark.t < 0.65 ? grips.follow(this.mark.path, this.mark.eye, this.mark.t) : grips.wait(S.at(S.hold.got), k));
  }
  private under(o: V3): V3 { return [o[0] + 0.01, o[1] - R, o[2]]; }
  /** Breathing, weight on one leg and on the other, and eyes that follow the ball. */
  private idle(r: Row) { const t = U.uTime.value, s = sin(t * 0.7) * 0.6 + sin(t * 0.43 + 2) * 0.4; r[1] += 0.004 * s; r[2] += 0.004 * sin(t * 1.75); r[3] += 0.012 * s; at.look(r, 0.12 * sin(t * 0.31) , -0.06 + 0.05 * sin(t * 0.53)); }

  /** The view: aside and up a little from the press until the ball is down, so that ball and head do not hide the ring. */
  private view(dt: number) {
    const { g } = this, m = this.move, r = this.round?.aside, on = r || (m && !m.end && m.t < 4 && this.state !== 'hands') ? 1 : 0, P = g.player, rig = g.rig;
    this.aside += (on - this.aside) * (1 - exp(-(on ? 6 : 3) * dt));
    this.wide += ((typeof r === 'number' ? r : -0.7) - this.wide) * (1 - exp(-4 * dt));
    rig.right = this.wide * this.aside; rig.up = 0.3 * this.aside;
    if (!(g.first && m?.kind === 'back' && !this.seen)) return false;
    rig.third(dt, P.x, P.eyeY - EYE + 1.55, P.z, P.yaw, P.pitch, 3.4, 0.32);
    return true;
  }
}
/** Places of the feet in a solved body: ahead. */
const FOOT_R = 15 * 3, FOOT_L = 19 * 3;
/** How the ball goes up as the player sees it. */
const PATH: Record<Kind, Path> = { jump: 'jump', catch: 'jump', glass: 'jump', under: 'under', hook: 'hook', back: 'jump', layup: 'layup', dunk: 'dunk' };
/** Said once when a style is chosen. */
const ABOUT: Partial<Record<Kind, string>> = { jump: 'Jump shot', under: 'Slow, high, and easier up close', hook: 'Quick, and good up close', back: 'Not looking. Good luck' };
/** The people who play here every day bring a ball of their own, older than the ones that lie about. */
const WORN = [0xa85a2e, 0x9a4f2c, 0xb5703a];
/** The bike parked beside the court makes no offers while the hands are full. */
const MUTE = { offer() { /* nothing */ } } as unknown as Prompts;
