import { follow, meet, type Spot, type Way } from '../baseball/catch';
import { MPH, launch, type Ball } from '../baseball/flight';
import { bell, contact, type Hit } from '../baseball/swing';
import type { World } from '../../world/world';
import { Block } from '../hawk/block';
import { BOX, Frame, LINE, type Yard } from './places';

/** Strikeout without a picture: one who pitches, one box on a wall, a line of batters, no bases but those of ghosts. After three runs it is over; what counts is how many went down on strikes. */
const { hypot, min, max, abs } = Math, D = Math.PI / 180;

export type Kind = 'heater' | 'letup' | 'curve' | 'slider';
/** Seconds to the wall, drop below a straight line and break to the side on the way. */
export const THROW: Record<Kind, { name: string; t: number; drop: number; side: number }> = {
  heater: { name: 'Heater', t: 0.56, drop: 0, side: 0 }, letup: { name: 'Let-up', t: 0.80, drop: 0.12, side: 0 }, curve: { name: 'Curve', t: 0.72, drop: 0.50, side: 0.12 }, slider: { name: 'Slider', t: 0.64, drop: 0.12, side: 0.42 },
};
export const KINDS = Object.keys(THROW) as Kind[];
export const MEDALS: [number, number, number] = [4, 8, 11], RUNS = 3;
/** Letting go: up to 20 ms beside the moment it goes where it was aimed; from there on it hangs, wholly at 70 ms: slower by 12 %, and drawn 80 % of the way to the middle. */
export const hang = (e: number) => max(0, min(1, (abs(e) - 0.02) / 0.05));
/** Seconds of the wind-up; how far beside the moment one may press for a ball that comes back; where the spot can be put. */
export const WIND = 0.95, GLOVE = 0.16, SPOT = { side: 0.42, low: 0.30, high: 1.30 };
/** Seconds until the ball lies at the foot again, until the next batter stands in, and until the first one does. */
export const PAUSE = { back: 1.7, next: 1.5, first: 1.2 };

/** A batter: what they expect, and how well they see. They come by age: the first ones see next to nothing, swing at anything and hit softly; the tenth is somebody's uncle. */
export class Hitter {
  /** The mix of the last pitches in their head: time to the wall and place. */
  t = 0.62; x = 0; y = BOX.mid;
  constructor(readonly n: number) {}
  eye(h: number) { return min(0.95, min(0.75, 0.05 * this.n) + 0.35 * h); }
  get power() { return min(84, 54 + 3 * this.n); }
  /** Swings or lets it go; `late` is how far beside the moment, and `hit` what becomes of it, or null for a swing at air. */
  look(t: number, x: number, y: number, h: number, strikes: number, rnd: () => number): { go: boolean; late: number; hit: Hit | null } {
    const e = this.eye(h), g = () => 1.7 * bell(rnd), px = x + (this.x - x) * (1 - e) * 0.6 + 0.04 * g(), py = y + (this.y - y) * (1 - e) * 0.6 + 0.04 * g(), good = abs(px) < 0.30 && py > 0.44 && py < 1.16;
    const go = rnd() < (good ? (strikes > 1 ? 0.95 : 0.8) : strikes > 1 ? 0.3 : 0.12), young = max(0, 1 - this.n / 9);
    const late = (this.t - t) * (1 - e) + (0.03 + 0.06 * young) * g(), dx = (x - this.x) * (1 - e) * 0.75 + (0.03 + 0.05 * young) * g(), dy = (y - this.y) * (1 - e) * 0.45 + 0.018 + (0.02 + 0.03 * young) * g();
    this.t += (t - this.t) * 0.55; this.x += (x - this.x) * 0.55; this.y += (y - this.y) * 0.55; // what was seen is remembered
    return { go, late, hit: go && abs(late) <= 0.115 && abs(dx) <= 0.17 && abs(dy) <= 0.075 ? contact(late, dx, dy, 0, this.power, rnd) : null };
  }
}

export type Phase = 'set' | 'wind' | 'pitch' | 'play' | 'back' | 'next' | 'over';
export type Call = 'strike' | 'looking' | 'ball' | 'foul' | 'out' | 'single' | 'double' | 'triple' | 'homer' | 'walk' | 'k' | 'klooking';
export interface Pitch { kind: Kind; /** Where it was aimed and where it goes. */ ax: number; ay: number; x: number; y: number; /** Seconds to the wall. */ t: number; hang: number; e: number; go: boolean; late: number; hit: Hit | null }
/** A ball in play: the way it goes, when and where the pitcher can have it, and what it is worth if nobody does. */
export interface Play { ball: Ball; way: Way; spot: (Spot & { sx: number; sz: number }) | null; worth: 0 | 1 | 2 | 3 | 4; /** Off a car. */ car: boolean; /** Seconds until it is decided. */ t: number; far: number }
export type Said = 'wind' | 'throw' | 'wall' | 'bat' | 'whiff' | 'caught' | 'dropped' | 'call' | 'next' | 'over' | 'step';
export interface Mark { x: number; z: number; worth: number }

/** Where the bat meets the ball, metres out from the wall; the batters stand a little farther in, so that the bat has room behind them. */
export const MEET = 1.45, STAND = { u: 1.25, v: 0.92 };
/** Where the hand lets go: out from the wall, to the right, up. */
export const HAND = { u: LINE - 1.22, v: 0.38, y: 1.62 };

export class Duel {
  readonly frame: Frame; readonly block: Block;
  phase: Phase = 'next'; t = 0;
  /** Batters so far, the count, who stands on which base, runs, and a K for everybody who went down: true for one who only watched. */
  n = 0; hitter = new Hitter(0); left = false; balls = 0; strikes = 0; on = [false, false, false]; runs = 0; readonly ks: boolean[] = [];
  kind: Kind = 'heater'; spot = { x: 0, y: BOX.mid }; pitch: Pitch | null = null; play: Play | null = null; call: Call | null = null;
  thrown = 0; readonly marks: Mark[] = [];
  /** The player had a chance at a ball: when the button went down, seconds beside the moment. */
  private pressed: number | null = null; caught = false; private wait = PAUSE.first; private done = false;
  /** The pitcher is still on the way back to the line: the next pitch waits. Whoever draws them says so. */
  away = false;
  say: (e: Said) => void = () => {};
  readonly y: number; private ground = (x: number, z: number) => this.world.surface(x, z).y;

  constructor(private world: World, readonly yard: Yard, wind: [number, number], private rnd: () => number = Math.random) {
    const F = (this.frame = new Frame(yard)), X = [F.x(-9, -40), F.x(-9, 40), F.x(85, -40), F.x(85, 40)], Z = [F.z(-9, -40), F.z(-9, 40), F.z(85, -40), F.z(85, 40)], box = [min(...X), max(...X), min(...Z), max(...Z)] as const;
    this.y = this.ground(F.x(1, 0), F.z(1, 0)); this.block = new Block(world, { shut: box, field: [box], yard: this.y }, [wind[0] * (yard.wind ?? 1), wind[1] * (yard.wind ?? 1)]); this.block.reset();
    this.next(true);
  }
  private next(first = false) {
    this.phase = 'next'; this.t = 0; this.wait = first ? PAUSE.first : PAUSE.next; if (!first) this.n++;
    this.hitter = new Hitter(this.n); this.left = this.rnd() < 0.3; this.balls = this.strikes = 0; this.pitch = null; this.play = null; this.say('next');
  }

  /** `sx`, `sy` is where the spot is wanted, -1 to 1 each; `hold` the button is down, `press` it went down, `ago` seconds since it went down or up. */
  step(dt: number, w: { sx: number; sy: number; hold: boolean; press: boolean; ago: number }) {
    if (dt <= 0 || this.phase === 'over') return;
    this.t += dt;
    if (this.phase === 'set' || this.phase === 'wind' || this.phase === 'next' || this.phase === 'back') {
      const k = 1 - Math.exp(-14 * dt), x = max(-1, min(1, w.sx)) * SPOT.side, y = w.sy >= 0 ? BOX.mid + min(1, w.sy) * (SPOT.high - BOX.mid) : BOX.mid + max(-1, w.sy) * (BOX.mid - SPOT.low);
      this.spot.x += (x - this.spot.x) * k; this.spot.y += (y - this.spot.y) * k;
    }
    if (this.phase === 'next') { if (this.t > this.wait && !this.away) this.go('set'); } else if (this.phase === 'back') { if (this.t > PAUSE.back && !this.away) this.go('set'); }
    if (this.phase === 'set') { if (w.press) { this.go('wind'); this.t = w.ago; this.say('wind'); } } else if (this.phase === 'wind') {
      if (w.hold && this.t < WIND + 0.25) return;
      const e = this.t - (w.hold ? 0 : w.ago) - WIND;
      if (e < -0.3) { this.go('set'); return; } // let go long before: nothing was thrown
      this.throw(e);
    } else if (this.phase === 'pitch') this.flying(); else if (this.phase === 'play') this.inPlay(w);
  }
  private go(p: Phase) { this.phase = p; this.t = 0; }

  private throw(e: number) {
    const h = hang(e), k = THROW[this.kind], r = this.rnd, { x: ax, y: ay } = this.spot, x = ax * (1 - 0.8 * h) + 0.03 * 1.7 * bell(r), y = max(0.08, ay + (BOX.mid - ay) * 0.8 * h + 0.03 * 1.7 * bell(r)), t = k.t * (1 + 0.12 * h), q = this.hitter.look(t, x, y, h, this.strikes, r);
    this.pitch = { kind: this.kind, ax, ay, x, y, t, hang: h, e, ...q }; this.thrown++; this.go('pitch'); this.done = false; this.say('throw');
  }
  /** Where a pitch is after `t` seconds: u, y, v. */
  at(p: Pitch, t: number, out: number[]) {
    const k = THROW[p.kind], s = t / p.t; // a straight line to a place beside the spot, and the break brings it back
    out[0] = HAND.u + (0.04 - HAND.u) * s; out[1] = HAND.y + (p.y + k.drop - HAND.y) * s - k.drop * s * s; out[2] = HAND.v + (p.x + k.side - HAND.v) * s - k.side * s * s;
    return out;
  }
  /** Seconds after which it is where the bat is. */
  due(p: Pitch) { return (p.t * (HAND.u - MEET)) / (HAND.u - 0.04); }

  private flying() {
    const p = this.pitch!;
    if (p.hit && this.t >= this.due(p)) { this.bat(p); return; }
    if (!this.done && p.go && this.t >= this.due(p)) { this.done = true; this.say('whiff'); }
    if (this.t < p.t) return;
    this.say('wall');
    if (p.go) this.strike(false); else if (abs(p.x) <= BOX.half && p.y >= BOX.low && p.y <= BOX.high) this.strike(true); else { this.balls++; if (this.balls > 3) { this.advance(1); this.end('walk'); } else this.tell('ball'); }
  }
  private strike(looking: boolean) { this.strikes++; if (this.strikes > 2) { this.ks.push(looking); this.end(looking ? 'klooking' : 'k'); } else this.tell(looking ? 'looking' : 'strike'); }

  /** Bat on ball: at once it is worked out where it goes. */
  private bat(p: Pitch) {
    const { frame: F, block: B } = this, h = p.hit!, q = this.at(p, this.due(p), [0, 0, 0]), b = launch(F.x(MEET, q[2]), this.y + q[1], F.z(MEET, q[2]), F.aim, h.v * MPH, max(-30, min(75, h.up)) * D, max(-95, min(95, h.side)) * D, 0, 0, 'rubber');
    let car = false; B.say = (e) => { if (e === 'side' || e === 'roof' || e === 'under') car = true; };
    const way = follow(b, B.reset(), this.ground, 6, (o) => o.hits > 6 || hypot(o.vx, o.vz) < 2), down = way.down ?? way.end, far = hypot(...F.uv(down.x, down.z)); B.say = () => {};
    // On the ground it is a single if it is still quick at the first arc; in the air the arcs count.
    const [one, two, three] = this.yard.arcs; let worth: Play['worth'] = far >= this.yard.far ? 4 : far >= three ? 3 : far >= two ? 2 : far >= one ? 1 : 0;
    if (!worth) { const i = Array.from({ length: way.n }, (_, k) => k).find((k) => hypot(...F.uv(way.pts[k * 4], way.pts[k * 4 + 2])) > one); if (i !== undefined && i > 0 && hypot(way.pts[i * 4] - way.pts[i * 4 - 4], way.pts[i * 4 + 2] - way.pts[i * 4 - 2]) / 0.05 > 8) worth = 1; }
    if (car && far < this.yard.far) worth = 0;
    const foul = abs(h.side) > 45, sx = F.x(LINE - 1.1, 0), sz = F.z(LINE - 1.1, 0), spot = foul || far >= this.yard.far ? null : meet(way, { x: sx, z: sz, speed: 5, notice: 0.22, reach: 1.05, high: 2.3 }), near = spot && spot.t < 3.4 && spot.hops < 2 && way.hands.filter((s) => s.t < spot.t - 0.02).length < 2 ? spot : null;
    this.play = { ball: b, way, spot: near, worth, car, far, t: near ? max(near.t + 0.3, min(way.end.t, 2.2)) : min(way.end.t, foul ? 1.1 : worth ? 2.4 : 1.7) };
    this.pressed = null; this.caught = false; this.go('play'); this.done = false; this.say('bat');
  }
  /** Seconds until a ball that can be caught is there. */
  get coming() { const s = this.phase === 'play' ? this.play!.spot : null; return s && !this.done ? s.t - this.t : 99; }
  private inPlay(w: { press: boolean; ago: number }) {
    const q = this.play!, s = q.spot, p = this.pitch!;
    if (s && !this.done) {
      if (w.press && this.pressed === null && s.t - this.t < 0.6) this.pressed = this.t - w.ago - s.t;
      if (this.t > s.t + (this.pressed === null ? GLOVE : 0)) { this.done = true; this.caught = this.pressed !== null && abs(this.pressed) <= GLOVE; this.say(this.caught ? 'caught' : 'dropped'); if (this.caught) { this.mark(0); this.end('out'); return; } }
    }
    if (this.t < q.t) return;
    if (abs(p.hit!.side) > 45) { if (this.strikes < 2) this.strikes++; this.tell('foul'); return; }
    this.mark(q.worth); if (q.worth) this.advance(q.worth);
    this.end((['out', 'single', 'double', 'triple', 'homer'] as const)[q.worth]);
  }
  private mark(worth: number) { const d = this.play!.way.down ?? this.play!.way.end; this.marks.push({ x: d.x, z: d.z, worth }); }
  /** Ghosts walk on by so many bases, and whoever has hit it takes theirs. */
  private advance(b: number) { for (let i = 2; i >= 0; i--) if (this.on[i]) { this.on[i] = false; if (i + b > 2) this.runs++; else this.on[i + b] = true; } if (b > 3) this.runs++; else this.on[b - 1] = true; }
  private tell(c: Call) { this.call = c; this.go('back'); this.say('call'); }
  private end(c: Call) { this.call = c; this.say('call'); if (this.runs >= RUNS || this.n > 60) { this.runs = min(RUNS, this.runs); this.go('over'); this.say('over'); } else this.next(); }
  /** Who is on, in words. */
  get bases() { const L = ['first', 'second', 'third'].filter((_, i) => this.on[i]); return L.length === 3 ? 'Bases loaded' : L.length ? `On ${L.join(' and ')}` : 'Nobody on'; }
}

