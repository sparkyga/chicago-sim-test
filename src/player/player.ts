import type { Input } from '../core/input';
import type { Floor, World } from '../world/world';
import { follow, OUT, REACH, scout, type Climb, type Ladder } from './climb';
import { beside, caught, open } from './slot';

export const RADIUS = 0.34, HEIGHT = 1.8, EYE = 1.66;
/** Size of the player's own body in first person: the eyes of the figure are lower than the camera. */
export const OWN = 1.045, WALK = 3.6;
const RUN = 9, SWIM = 2.6, CRAWL = 4.6, GRAVITY = 20, JUMP = 6.6, STEP = 0.55, CLIMB_OUT = 2.6, RUNGS = 1.7;

/** A walking person: vertical cylinder against walls, floors underfoot. */
export class Player {
  x = 0; y = 0; z = 0;
  vx = 0; vy = 0; vz = 0;
  yaw = 0; pitch = 0;
  grounded = false;
  swimming = false;
  autoRun = false;
  running = false;
  /** How fast one walks: some ways to walk are slower. */
  pace = WALK;
  /** Somebody walks behind and has to keep up: metres a second at a walk and in a hurry. Whoever sets it takes it away again. */
  keeps: [number, number] | null = null;
  /** They have tripped or slipped and catch themselves, 0 to 1: that costs some of the speed for a moment. */
  unsteady = 0;
  /** What is underfoot. */
  on: Floor = { y: 0, cls: 0, kind: 'ground', prism: null };
  /** Smoothed eye height, so kerbs do not jolt the view. In the air it goes along with the body, or the neck would pass the camera at every take-off. */
  eyeY = EYE;
  /** How far a camera behind the player is late in a jump: it looks as if the figure went ahead of it. */
  late = 0;
  /** Where one stood in the last few metres on foot, to step back to out of a gap that has no way out. */
  private trail: [number, number, number][] = [];
  private pushing = 0;
  private urged = 0;
  /** Asked already whether this is a slot that holds one, and it is not. */
  private free = false;
  /** Wedged in with no place to step back to. Whoever says so on the screen takes it down again. */
  stuck = false;
  private was = { x: 0, y: 0, z: 0 };
  /** Getting over, up or out of something. While it lasts, walking and falling rest. Whoever draws the figure poses it by this. */
  climb: Climb | null = null;
  /** Something to climb is right in front and one is pushing against it: Space would do it. */
  ahead = false;
  /** What there is to hear since last asked. */
  cue: 'grab' | 'swing' | 'rung' | 'out' | null = null;
  /** Ladders within reach of a point; set by whoever puts them up. */
  ladders: (x: number, z: number) => readonly Ladder[] = () => [];
  private look = 0;
  /** Seconds of swimming against something without getting on. */
  private held = 0;
  /** Seconds of swimming against a wall that is too high. */
  get against() { return this.swimming ? this.held : 0; }
  /** A ladder one has just let go of is not grabbed again at once. */
  private off = 0;

  constructor(private world: World) {}

  /** Put the player on the street, on a bridge over water, or on a roof if a building is there. */
  place(x: number, z: number, yaw = this.yaw) {
    [this.x, this.z] = this.world.clampToPlay(x, z);
    this.yaw = yaw;
    this.vx = this.vy = this.vz = 0;
    this.climb = null;
    const s = this.world.surface(this.x, this.z), up = this.world.floor(this.x, this.z, 1e4);
    this.y = up.kind === 'roof' || s.water ? up.y : this.world.floor(this.x, this.z, s.y + 0.6).y;
    if (s.water && up.kind === 'water') this.y = Math.max(this.y, s.y - 1.3);
    this.eyeY = this.y + EYE;
  }

  update(dt: number, input: Input) {
    let [f, r] = input.move();
    if (f < -0.4) this.autoRun = false;
    if (this.autoRun) f = 1;
    const turn = (input.held('ArrowLeft') ? 1 : 0) - (input.held('ArrowRight') ? 1 : 0);
    this.yaw += turn * 1.9 * dt;
    this.running = input.held('ShiftLeft', 'ShiftRight');
    const speed = this.swimming ? (this.running ? CRAWL : SWIM) : this.running ? this.keeps?.[1] ?? RUN : this.keeps?.[0] ?? this.pace;
    const l = Math.max(1, Math.hypot(f, r));
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    let wx = ((-sin * f + cos * r) / l) * speed, wz = ((-cos * f - sin * r) / l) * speed;
    if (this.unsteady > 0.02) { const k = 1 - 0.55 * this.unsteady; wx *= k; wz *= k; }
    // Whoever walks takes stairs one step after the other, and slower. Running goes on as fast as ever, and so does the ordinary pace, which is a jog.
    const go = Math.hypot(wx, wz); if (go > 0.7 && go < 2.3 && this.grounded && !this.swimming && this.world.onSteps(this.x, this.z, this.y + 0.3)) { const k = Math.min(1.1, Math.max(0.7, go * 0.6)) / go; wx *= k; wz *= k; }
    const n = Math.max(1, Math.ceil(dt / (1 / 90)));
    if (Math.hypot(this.x - this.was.x, this.y - this.was.y, this.z - this.was.z) > 0.01) { this.trail.length = this.pushing = 0; this.climb = null; } // carried or put somewhere since
    const sx = this.x, sz = this.z, y0 = this.y;
    if (this.climb || this.reach(dt, wx, wz, Math.hypot(f, r) > 0.3, input)) this.climbing(dt, f, input);
    else {
      for (let i = 0; i < n; i++) this.step(dt / n, wx, wz, input);
      const wants = (wx * wx + wz * wz) * dt, got = (this.x - sx) * wx + (this.z - sz) * wz; // both with the push squared, or a stick pushed half way would count as held up in open water
      this.held = this.wet && wants > 0 && got < 0.65 * wants ? this.held + dt : 0; // also when one slides along it at an angle
      this.remember(dt, !!(f || r));
    }
    const k = 1 - Math.exp(-18 * dt);
    if (!this.grounded && !this.swimming) { this.eyeY += this.y - y0; this.late -= this.y - y0; }
    this.was = { x: this.x, y: this.y, z: this.z };
    this.eyeY += (this.y + EYE - this.eyeY) * k;
    this.late = Math.max(-0.7, Math.min(0.7, this.late * (1 - k)));
    if (Math.abs(this.eyeY - this.y - EYE) > 0.7) this.eyeY = this.y + EYE + Math.sign(this.eyeY - this.y - EYE) * 0.7;
  }

  /** In the water, swimming or up to the knees. */
  private wet = false;

  /** Is there something to get hold of in the direction one pushes? Out of the water it goes by itself, on land with Space. */
  private reach(dt: number, wx: number, wz: number, pushes: boolean, input: Input): boolean {
    this.look -= dt; this.off -= dt;
    const W = this.world, s = W.surface(this.x, this.z), space = input.held('Space'), v = Math.hypot(wx, wz);
    this.wet = s.water && this.y < s.y - 0.05;
    if (!pushes || !v) {
      this.ahead = false;
      // In the water Space alone does it, too: a ladder or an edge within reach, first of all where one looks.
      if (!this.wet || !space || this.look > 0) return false;
      this.look = 0.1;
      for (const l of this.ladders(this.x, this.z)) if (Math.hypot(l.x - this.x, l.z - this.z) < 1.3 && this.grab(-Math.sin(l.yaw), -Math.cos(l.yaw))) return true;
      for (const k of [0, 1, -1, 2, -2, 3, -3, 4]) { const a = this.yaw + (k * Math.PI) / 4, c = scout(W, this.x, this.y, this.z, -Math.sin(a), -Math.cos(a), 0.9, OUT + s.y - this.y, true); if (c) { this.start(c, 0); return true; } }
      return false;
    }
    const dx = wx / v, dz = wz / v;
    if (this.off <= 0 && this.grab(dx, dz)) return true;
    const now = space && (this.grounded || this.wet);
    if (this.look > 0 && !now) return false;
    this.look = 0.07;
    const pace = Math.hypot(this.vx, this.vz), slow = pace < 0.5 * v;
    if (!this.wet && !space && !(slow && this.grounded)) { this.ahead = false; return false; }
    if (this.wet && !space && this.held < 0.1) return false;
    const air = !this.wet && !this.grounded, far = space ? (this.wet ? 0.9 : 0.4 + pace * 0.11) : 0.3;
    const c = scout(W, this.x, this.y, this.z, dx, dz, far, this.wet ? OUT + s.y - this.y : air ? 2.2 : REACH, this.wet);
    this.ahead = !!c && !this.wet;
    if (!c || (air && c.kind === 'over') || (!space && !this.wet) || (!space && c.dir[0] * dx + c.dir[1] * dz < 0.6)) return false;
    this.start(c, pace);
    return true;
  }

  private start(c: Climb, pace: number) {
    if (c.kind === 'vault') { c.speed = Math.max(1.5, pace * 0.92); c.time = Math.max(0.3, Math.min(0.55, Math.hypot(c.to[0] - c.from[0], c.to[2] - c.from[2]) / Math.max(3.4, pace))); } else c.speed = c.kind === 'step' ? Math.max(1.2, Math.min(2.4, pace * 0.6)) : 1.2;
    if (c.ladder) c.speed = 0;
    else {
      // Not the same picture every time. Fast over something low without hands, fast over the rest in one of two ways, slowly one leg after the other.
      const r = Math.random(); c.side = Math.random() < 0.5 ? 1 : -1;
      c.style = c.kind === 'vault' ? (pace < 2.6 ? (r < 0.75 ? 3 : 0) : c.rise < 0.8 && r < 0.65 ? 2 : pace > 5 && r > 0.55 ? 1 : 0) : c.kind === 'water' ? (r < 0.65 ? 1 : 0) : c.kind === 'pull' && r < 0.45 ? 1 : 0;
    }
    this.climb = c;
    this.ahead = false;
    this.held = this.pushing = 0;
    this.trail.length = 0;
    this.vx = this.vy = this.vz = 0;
    this.grounded = this.swimming = false;
    this.cue = c.kind === 'vault' ? 'swing' : 'grab';
  }

  /** Take hold of a ladder one walks or swims against, or steps back onto from its top. */
  private grab(dx: number, dz: number): boolean {
    for (const l of this.ladders(this.x, this.z)) {
      const fx = -Math.sin(l.yaw), fz = -Math.cos(l.yaw), u = (l.x - this.x) * fx + (l.z - this.z) * fz, w = Math.abs((l.x - this.x) * -fz + (l.z - this.z) * fx);
      if (w > (this.wet ? 1.1 : 0.6)) continue;
      const up = u > 0 && u < 0.85 && this.y < l.y1 - 0.6 && this.y > l.y0 - 1.8 && dx * fx + dz * fz > 0.7, down = u < 0.1 && u > -0.75 && Math.abs(this.y - l.y1) < 0.3 && dx * fx + dz * fz < -0.7 && this.grounded;
      if (!up && !down) continue;
      const x = l.x - fx * 0.42, z = l.z - fz * 0.42;
      this.start({ kind: 'ladder', t: Math.max(0, this.y - l.y0), time: 0, from: [this.x, this.y, this.z], to: [l.x + fx * 0.5, l.y1, l.z + fz * 0.5], edge: [l.x, l.y1, l.z], dir: [fx, fz], rise: l.y1 - l.y0, hands: [[0, 0, 0], [0, 0, 0]], feet: [[0, 0, 0], [0, 0, 0]], hold: [1, 1, 1, 1], speed: 0, side: 1, ladder: l }, 0);
      this.climb!.from = [x, l.y0, z];
      if (down) this.y = l.y1 - 0.9;
      return true;
    }
    return false;
  }

  private climbing(dt: number, f: number, input: Input) {
    const c = this.climb!;
    if (c.ladder) return this.rungs(dt, f, input, c);
    c.t = Math.min(1, c.t + dt / c.time);
    [this.x, this.y, this.z] = follow(c);
    if (c.t < 1) return;
    [this.x, this.y, this.z] = c.to;
    this.vx = c.dir[0] * c.speed; this.vz = c.dir[1] * c.speed; this.vy = 0;
    const s = this.world.surface(this.x, this.z);
    this.on = this.world.floor(this.x, this.z, this.y + 0.3);
    this.grounded = this.y - this.on.y < 0.4 && !(s.water && this.y < s.y - 0.9);
    if (c.kind === 'water') this.cue = 'out';
    // Down from a fence with the speed one has then: the knees give, instead of standing there at once. One picture in the air, the ground is right below.
    if ((c.kind === 'vault' || c.kind === 'over') && this.grounded && !s.water) { this.vy = -Math.min(4.2, 1.4 + 2.2 * Math.max(0, c.edge[1] - this.y)); this.grounded = false; }
    this.climb = null;
  }

  /** Up with forward, down with back, off with Space. */
  private rungs(dt: number, f: number, input: Input, c: Climb) {
    const l = c.ladder!, [fx, fz] = c.dir, k = 1 - Math.exp(-14 * dt), along = -Math.sin(this.yaw) * fx - Math.cos(this.yaw) * fz, way = Math.abs(along) > 0.3 ? Math.sign(along) * f : f, was = Math.floor(this.y / 0.6);
    this.x += (c.from[0] - this.x) * k; this.z += (c.from[2] - this.z) * k;
    c.speed += (way * RUNGS * (this.running ? 1.5 : 1) - c.speed) * k;
    this.y += c.speed * dt;
    c.t = this.y - l.y0;
    if (Math.floor(this.y / 0.6) !== was) this.cue = 'rung';
    if (this.y > l.y1 - 0.75 && way > 0) {
      // Over the top, as over any edge.
      const e: [number, number, number] = [l.x, l.y1, l.z], hand = (q: number): [number, number, number] => [l.x + fx * 0.05 - fz * 0.23 * q, l.y1 + 0.02, l.z + fz * 0.05 + fx * 0.23 * q];
      this.climb = { ...c, ladder: undefined, kind: 'step', t: 0, time: 0.5, from: [this.x, this.y, this.z], edge: e, rise: l.y1 - this.y, hands: [hand(1), hand(-1)], speed: 1 };
      return;
    }
    const s = this.world.surface(this.x, this.z), foot = s.water ? s.y - 1.2 : this.world.floor(this.x, this.z, this.y + 0.3).y;
    if (input.held('Space') || (this.y <= foot + 0.02 && way < 0)) { this.y = Math.max(this.y, foot); this.climb = null; this.off = 0.7; if (input.held('Space')) { this.vx = -fx * 2.5; this.vz = -fz * 2.5; } }
  }

  /** Keep the last places in mind, and step back to one if there is no way on, back or up from here. */
  private remember(dt: number, pushes: boolean) {
    const T = this.trail, l = T[T.length - 1];
    if (!l || Math.hypot(this.x - l[0], this.z - l[1]) > 0.5) { this.pushing = this.urged = 0; this.free = false; if (this.grounded) { T.push([this.x, this.z, this.y]); if (T.length > 16) T.shift(); } return; }
    if (!pushes || this.swimming || (this.pushing += dt) < 1.2) return;
    this.pushing = 0.4;
    if (this.release()) return;
    for (const jump of [false, true]) for (let k = 0; k < 8; k++) if (this.leads(Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4), jump)) return;
    // Held by something one can climb: then Space is the way on, and for whoever does not see that, a step back a little later.
    if (this.ahead && (this.urged += 0.8) < 2.5) return;
    const { x, y, z } = this;
    while (T.length) {
      const [u, w, v] = T.pop()!;
      if (Math.hypot(u - x, w - z) < 0.3 || Math.abs(v - y) > 8) continue;
      Object.assign(this, { x: u, y: v, z: w, vx: 0, vy: 0, vz: 0 });
      if ([0, 2, 4, 6].some((k) => this.leads(Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4), false))) return;
    }
    Object.assign(this, { x, y, z });
    // No way back either: up, wherever that goes.
    const W = this.world, s = W.surface(x, z);
    for (let k = 0; k < 8; k++) { const c = scout(W, x, y, z, Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4), 0.5, REACH, s.water && y < s.y - 0.9); if (c) { this.start(c, 0); return; } }
    this.pushing = -8;
    this.stuck = true;
  }
  /** Out of a slot between houses that holds one: back to where one stood before, or to the nearest place with room. */
  private release(): boolean {
    const W = this.world, { x, y, z } = this; if (!this.grounded || this.free || !caught(W, x, y, z, this.ladders)) { this.free = this.grounded; return false; }
    const stands = ([u, h, v]: [number, number, number]) => { Object.assign(this, { x: u, y: h, z: v, vx: 0, vy: 0, vz: 0, grounded: true }); return [0, 2, 4, 6].filter((k) => this.leads(Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4), false)).length > 1; };
    while (this.trail.length) { const [u, v, h] = this.trail.pop()!; if (Math.abs(h - y) < 14 && !W.collision.narrow(u, v, h, h + HEIGHT, 0.5, STEP) && open(W, x, y, z, [u, h, v]) && stands([u, h, v])) return true; }
    if (beside(W, x, y, z, stands)) return true;
    Object.assign(this, { x, y, z });
    return false;
  }
  /** Would one get anywhere in this direction? */
  private leads(dx: number, dz: number, jump: boolean): boolean {
    const { x, y, z, vx, vy, vz, grounded, swimming, on } = this, keys = { held: (...c: string[]) => jump && c.includes('Space') } as unknown as Input;
    for (let i = 0; i < 20; i++) this.step(1 / 60, dx * WALK, dz * WALK, keys);
    const far = Math.hypot(this.x - x, this.z - z) > 0.35;
    Object.assign(this, { x, y, z, vx, vy, vz, grounded, swimming, on });
    return far;
  }

  private step(h: number, wx: number, wz: number, input: Input) {
    const W = this.world;
    const k = 1 - Math.exp(-(this.grounded ? 14 : this.swimming ? 5 : 2.5) * h);
    this.vx += (wx - this.vx) * k;
    this.vz += (wz - this.vz) * k;
    const s0 = W.surface(this.x, this.z);
    this.swimming = s0.water && this.y < s0.y - 0.9;
    if (this.swimming) {
      const target = s0.y - 1.3;
      this.vy += ((Math.max(target, s0.y - W.depth(this.x, this.z, s0.cls)) - this.y) * 6 - this.vy) * (1 - Math.exp(-6 * h));
    } else this.vy -= GRAVITY * h;
    if (this.grounded && input.held('Space') && !this.swimming) { this.vy = JUMP; this.grounded = false; }

    // Out onto whatever lies low over the water without a pause. Higher edges are climbed, and where that finds no hold for a while, one gets up anyway.
    const wet = this.swimming || (s0.water && this.y < s0.y - 0.05), step = wet ? (this.held > 0.8 ? CLIMB_OUT : Math.max(STEP, s0.y + 0.4 - this.y)) : this.grounded ? STEP : 0.25;
    const move = Math.hypot(this.vx, this.vz) * h, parts = Math.max(1, Math.ceil(move / 0.16));
    for (let i = 0; i < parts; i++) {
      const { x, z } = this;
      this.slide(this.vx * h / parts, 0, step);
      this.slide(0, this.vz * h / parts, step);
      let p = W.collision.resolve(this.x, this.z, this.y, this.y + HEIGHT, RADIUS, step);
      // Squeezed out on the far side of a wall: stay, unless something has just moved onto the player.
      if (Math.hypot(p.x - x, p.z - z) > 0.6) { const q = W.collision.resolve(x, z, this.y, this.y + HEIGHT, RADIUS, step); if (!q.hx && !q.hz) { p = { ...q, hx: p.hx, hz: p.hz }; this.vx = this.vz = 0; } }
      if (p.hx || p.hz) {
        const hl = Math.hypot(p.hx, p.hz) || 1, nx = p.hx / hl, nz = p.hz / hl, d = this.vx * nx + this.vz * nz;
        if (d < 0) { this.vx -= d * nx; this.vz -= d * nz; }
      }
      [this.x, this.z] = W.fence(p.x, p.z);
    }
    const from = this.y;
    this.y += this.vy * h;
    if (this.vy > 0) {
      const c = W.ceiling(this.x, this.z, this.y + 0.9);
      if (this.y + HEIGHT > c) { this.y = c - HEIGHT; this.vy = 0; }
    }
    this.on = W.floor(this.x, this.z, Math.max(from, this.y) + step + 0.02); // from where the fall began, or a fast one would pass through a roof
    const floor = this.on.y;
    if (this.y <= floor) {
      this.y = floor;
      this.vy = Math.max(0, this.vy);
      this.grounded = !this.swimming;
    } else if (this.grounded && this.vy <= 0 && this.y - floor < 0.4) this.y = floor; // stay glued when walking down
    else this.grounded = false;
    // Nobody falls into a crack narrower than they are, as there are between many houses, nor through a small hole in a floor: the edges on both sides carry them, and one walks across.
    // Not when the ground is right below: then the roof one is about to land on would count as such an edge.
    if (!this.grounded && !this.swimming && this.vy <= 0 && this.y - floor > STEP) {
      const { x, z } = this, C = W.collision, low = this.y - 0.26, over = (a: number) => { const u = x + Math.cos(a) * 0.27, v = z + Math.sin(a) * 0.27; return W.floor(u, v, from + 0.12).y > this.y - 0.02; };
      let held = false; for (let k = 0; k < 4 && !held; k++) held = over(k * 0.7854) && over(k * 0.7854 + Math.PI);
      if (held || (C.narrow(x, z, low, low + HEIGHT, RADIUS, 0.25) && !C.narrow(x, z, from, from + HEIGHT, RADIUS, 0.25))) { this.y = from; this.vy = 0; this.grounded = true; }
    }
  }

  /** Move along one axis unless the ground ahead rises more than a step. */
  private slide(dx: number, dz: number, step: number) {
    const x = this.x + dx, z = this.z + dz;
    const s = this.world.surface(x, z), y = s.water ? this.y : Math.max(this.y, s.y); // the head goes up with the ground, or a slope under a bridge would wedge it in
    if ((!s.water && s.y > this.y + step) || this.world.slab(x, z, y + step, y + HEIGHT - 0.1)) { if (dx) this.vx = 0; else this.vz = 0; return; }
    this.x = x;
    this.z = z;
  }
}
