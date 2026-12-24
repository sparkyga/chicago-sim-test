/** The jump over the open bridge at Cortland Street as plain numbers: how the leaves rise, how a cab gets up one of them, flies, and comes down on the other. Nothing here knows about pictures, keys
 *  or the frame rate. Everything goes by whole steps from the moment the driver lets go, so the same wait gives the same feet on every screen. Metres along the bridge (`x`), up from the
 *  hinges (`y`), seconds, radians. */
const { min, max, sin, cos, tan, atan2, hypot, abs, PI } = Math;
export const DEG = PI / 180, FT = 3.28084, STEP = 1 / 120;
/** Hinges and tips of the two leaves, metres along the bridge, see `WAY.cortland` in exteriors/river.ts. The hinges lie over the piers, where the wheels of the racks are. */
export const MID = 26.3, SLIT = 0.2, ARM = 14.4, WEST = MID - SLIT - ARM, EAST = MID + SLIT + ARM;
/** How fast it opens, in degrees a second after it has got going, and how far. */
const RISE = 2.6 * DEG, EASE = 2; export const FULL = 72 * DEG;
/** Things fall faster here than outside: the picture runs at half speed. */
const G = 14;
/** The wheels of the cab: half the way between its axles. */
export const HALF = 1.55;

/** How far the leaves stand up, seconds after the bell. */
export const angle = (t: number) => min(FULL, t <= 0 ? 0 : t < EASE ? (RISE * t * t) / (2 * EASE) : RISE * (t - EASE / 2));
/** From tip to tip. */
export const gapAt = (a: number) => 2 * SLIT + 2 * ARM * (1 - cos(a));
export const feet = (m: number) => Math.round(m * FT * 10) / 10;

export interface Engine { /** Where it stands before the hinge, how it goes, and how fast: cold, and what every second of waiting with the engine running adds to that, up to the most. */ run: number; a: number; cold: number; warm: number; top: number; /** What it may be off by when it lands: clean, and at all. */ clean: number; rough: number }
export const CAB: Engine = { run: 46, a: 4.6, cold: 9.6, warm: 0.415, top: 18, clean: 12 * DEG, rough: 30 * DEG };

/** One's own, for whoever has a medal already. They do not count for it. */
export const ENGINES: Record<string, Engine> = {
  bus: { run: 46, a: 3.8, cold: 9.4, warm: 0.42, top: 15, clean: 9 * DEG, rough: 34 * DEG }, hotdog: { run: 46, a: 5, cold: 10.4, warm: 0.42, top: 20, clean: 12 * DEG, rough: 30 * DEG }, goat: { run: 46, a: 7, cold: 10.2, warm: 0.4, top: 15.5, clean: 20 * DEG, rough: 45 * DEG },
  moped: { run: 46, a: 4.6, cold: 10.2, warm: 0.3, top: 14.6, clean: 12 * DEG, rough: 28 * DEG }, bike: { run: 46, a: 3.6, cold: 10, warm: 0.22, top: 12.2, clean: 14 * DEG, rough: 32 * DEG }, scooter: { run: 46, a: 4, cold: 9.6, warm: 0.25, top: 12, clean: 10 * DEG, rough: 26 * DEG },
};

const soft = (a: number, b: number, v: number) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** What the slope takes away, as a share of the weight: little while the tires hold on the grating, nearly all of it once they slip. */
const drag = (a: number, slick: number) => G * sin(a) * (0.2 + 0.86 * soft(58 * DEG - slick, 70 * DEG - slick, a));

export type Part = 'run' | 'leaf' | 'air' | 'down' | 'back' | 'wet';
/** How it came out: landed, landed with sparks, came down too short, came down on its nose or its tail, or never got up there. */
export type End = 'clean' | 'rough' | 'short' | 'nose' | 'tail' | 'back';

/** One run of a car, from the line to wherever it ends up. */
export class Leap {
  part: Part = 'run';
  /** Seconds since the bell, and since it started. */
  t: number; age = 0;
  /** Middle of the wheels, along the bridge and up from the hinges. Speed along the ground, or ahead and up in the air. Nose up. */
  x: number; y = 0; v = 0; vx = 0; vy = 0; pitch = 0; turn = 0;
  /** Along the way over the road and up the leaf: 0 at the hinge. */
  d: number;
  /** When it left the leaf: feet of river, slope, speed, seconds in the air. */
  gap = 0; slope = 0; off = 0; air = 0; high = 0;
  /** How far the nose is off the slope it came down on, up is positive. How far behind the tip it came down. How hard. */
  miss = 0; past = 0; hit = 0;
  end: End | null = null;
  /** What the driver does: -1 nose down to 1 nose up. */
  nose = 0; private lean = 0; private leaning = 0;

  constructor(readonly wait: number, readonly e: Engine = CAB, /** Snow on the road takes degrees off what the tires hold. */ readonly slick = 0) { this.t = wait; this.d = -e.run; this.x = WEST + this.d; }

  /** An old engine is better warm. */
  get most() { return min(this.e.top, this.e.cold + this.e.warm * this.wait); }

  step() {
    const h = STEP, { e } = this;
    this.t += h; this.age += h;
    const a = angle(this.t);
    switch (this.part) {
      case 'run': case 'leaf': {
        const most = this.most, pull = e.a * min(1, max(0.12, ((most - this.v) / most) * 2.4)), up = this.d > 0;
        this.v += (pull - (up ? drag(a, this.slick * DEG) : 0)) * h; this.d += this.v * h;
        if (up && this.part === 'run') this.part = 'leaf';
        this.stand(a);
        if (up && this.v < 0.15) { this.end = 'back'; this.part = 'back'; this.v = 0; break; }
        if (this.d >= ARM) { this.part = 'air'; this.gap = gapAt(a); this.slope = a; this.off = this.v; this.vx = this.v * cos(a); this.vy = this.v * sin(a); this.pitch = a; this.x = WEST + ARM * cos(a); this.y = ARM * sin(a); this.high = this.y; }
        break;
      }
      case 'air': {
        this.air += h; this.vy -= G * h; this.x += this.vx * h; this.y += this.vy * h; this.high = max(this.high, this.y);
        // By itself the nose follows the flight, but not far enough. The rest is up to the driver.
        const way = atan2(this.vy, this.vx); this.leaning += (this.nose * 1.15 - this.leaning) * min(1, h * 11); this.lean += this.leaning * h;
        const was = this.pitch; this.pitch = this.slope + (way - this.slope) * 0.6 + this.lean; this.turn = (this.pitch - was) / h;
        const tip = EAST - ARM * cos(a), top = ARM * sin(a);
        if (this.x >= tip) {
          const line = max(0, top - (this.x - tip) * tan(a));
          if (this.y <= line) this.land(a, this.x - tip, line);
        } else if (this.y < top - (tip - this.x) * 0.5 - 1.2 && this.x > tip - 2.6 || this.y < -5.5) this.fall(tip);
        break;
      }
      default: break;
    }
  }
  /** On the ground and up the leaf: both axles on it. */
  private stand(a: number) {
    const at = (d: number): [number, number] => (d <= 0 ? [d, 0] : [d * cos(a), d * sin(a)]), [x0, y0] = at(this.d - HALF), [x1, y1] = at(this.d + HALF);
    this.x = WEST + (x0 + x1) / 2; this.y = (y0 + y1) / 2; const was = this.pitch; this.pitch = atan2(y1 - y0, x1 - x0); this.turn = (this.pitch - was) / STEP;
  }
  private land(a: number, past: number, y: number) {
    const flat = past > ARM * cos(a), s = flat ? 0 : a; // beyond the foot of the leaf there is only the street
    this.y = y; this.past = past; this.miss = this.pitch + s; this.hit = hypot(this.vx, this.vy) * abs(sin(atan2(this.vy, this.vx) + s));
    const m = abs(this.miss); this.v = this.vx * cos(s) - this.vy * sin(s);
    if (flat ? m > 26 * DEG : m > this.e.rough) { this.end = this.miss < 0 ? 'nose' : 'tail'; this.part = 'wet'; return; }
    this.end = m <= this.e.clean && !flat ? 'clean' : 'rough'; this.part = 'down'; this.d = flat ? past - ARM * cos(a) : past / cos(a) - ARM; // 0 at the far hinge
  }
  private fall(tip: number) { this.past = this.x - tip; this.end = 'short'; this.part = 'wet'; }

  /** Has it been decided? */
  get done() { return this.end !== null; }
  get landed() { return this.end === 'clean' || this.end === 'rough'; }
  /** What will come of it if nobody touches the nose any more. Runs a copy. */
  ahead(): Leap { const c = new Leap(this.wait, this.e, this.slick); Object.assign(c, this); c.nose = 0; for (let i = 0; i < 9000 && !c.done; i++) c.step(); return c; }
}
