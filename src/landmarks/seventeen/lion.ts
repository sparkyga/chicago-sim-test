import { POSTURES, Sealion, type PostureId } from '../../anim/sealion';
import { turnBy } from '../../anim/steps';
import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import { RADIUS } from '../../player/player';
import { coarse, DARK, FINE, GONE, Herd, PLAIN, type Beast, type Model } from '../zoo/rig';
import { sealion, type Look } from './body';
import { ork, snore, type Bark } from './voice';

const { cos, sin, hypot, min, max, atan2 } = Math;
/** Every bark, for whoever keeps count: the suite. */
export const heard: { on: ((midi: number, loud: number) => void) | null } = { on: null };

/** Sea lions drawn together. Each is a place in the world, a heading and a body; whoever owns it says where it is and what it holds. */
export class Pack {
  readonly herd: Herd; readonly all: Lion[];
  private frame = 0;
  constructor(readonly g: Game, looks: { look: Look; midi: number }[], x: number, y: number, z: number, reach = 60) {
    const near = looks.map((l) => sealion(l.look)), far = looks.map((l) => coarse(0.55, () => sealion(l.look, 0.75)).model);
    this.herd = new Herd(near.map((m) => m.model), [x, y, z], reach, far as Model[]);
    this.all = looks.map((l, i) => new Lion(g, l.midi, l.look, this.herd.beasts[i], new Sealion(near[i].bones, l.look.size)));
    for (const l of this.all) { l.x = x; l.y = y; l.z = z; }
  }
  /** Bones, every frame close by and less often farther off, and how finely each is drawn. */
  update(dt: number) {
    const c = this.g.stage.camera.position, few = this.g.input.touch, f = ++this.frame;
    let best = 1e9, first = -1, i = 0;
    for (const l of this.all) {
      l.far = hypot(l.x - c.x, l.y - c.y, l.z - c.z); l.owed += dt; if (l.shown && l.far < best) { best = l.far; first = i; }
      const every = l.far < 22 || l.v > 0.1 ? 1 : l.far < 55 ? 2 : 5; if (l.shown && (f + i) % every === 0) { l.pose(l.owed); l.owed = 0; } i++;
      l.beast.x = l.x; l.beast.y = l.y; l.beast.z = l.z; l.beast.size = l.shown ? l.look.size : 0;
    }
    const lots = this.all.length > 4;
    this.herd.detail((k) => { const l = this.all[k]; return !l.shown ? GONE : (l.far < (few ? 9 : lots ? 13 : 26) || k === first ? FINE : PLAIN) | (l.far < (few ? 25 : 60) ? DARK : 0); });
    this.herd.sync();
  }
  dispose() { this.herd.dispose(); }
}

export class Lion {
  x = 0; y = 0; z = 0; a = 0; v = 0; shown = true; far = 0; owed = 0;
  /** Height of the ground around it, against its own place, or null where it is level. */ floor: ((x: number, z: number) => number) | null = null;
  /** Pitch of its rising or falling through the air. */ private fly: { t: number; long: number; from: number[]; to: number[]; high: number; then?: () => void } | null = null;
  constructor(readonly g: Game, readonly midi: number, readonly look: Look, readonly beast: Beast, readonly body: Sealion) { beast.puppet = body.P; }
  hold(id: PostureId, haste = 4) { this.body.want = POSTURES[id]; this.body.haste = haste; }
  pose(dt: number) { this.body.update(dt, this.x, this.z, this.a, this.v, this.floor ?? undefined); }
  put(x: number, y: number, z: number, a = this.a) { this.x = x; this.y = y; this.z = z; this.a = a; this.fly = null; this.body.settle(); }

  /** Look at a point of the world. */
  watch(x: number, y: number, z: number) {
    const b = this.body, dx = x - this.x, dz = z - this.z, a = turnBy(this.a, atan2(-dz, dx)), up = atan2(y - this.y - b.nose[1], max(0.8, hypot(dx, dz)));
    b.eye = max(-2, min(2, a)); b.eyeUp = max(-0.5, min(0.9, up));
  }
  watchPlayer() { const P = this.g.player; this.watch(P.x, P.y + 1.5, P.z); }
  /** Nothing in particular. */
  idle() { this.body.eye = null; this.body.eyeUp = 0; }

  /** Its note. `reach` metres is how far it carries. */
  bark(o: Bark & { level?: number; reach?: number } = {}) {
    const near = audio.near(this.x, this.z, o.reach ?? 115), hard = 0.6 + 0.4 * (o.level ?? 1);
    this.body.bark(o.long ?? 0.26, hard); heard.on?.(this.midi, near); ork(this.midi, near * (o.level ?? 1), { size: this.look.size, side: this.side(), ...o });
  }
  /** On which side of the player it is, -1 left to 1 right: one goes where the bark comes from. */
  private side() { const P = this.g.player, dx = this.x - P.x, dz = this.z - P.z, d = hypot(dx, dz); return d < 1 ? 0 : (0.85 * min(1, d / 6) * (dx * cos(P.yaw) - dz * sin(P.yaw))) / d; }
  snore() { snore(this.midi, audio.near(this.x, this.z, 32)); }

  turnTo(a: number, dt: number, rate = 2.6) { const d = turnBy(this.a, a); this.a += max(-rate * dt, min(rate * dt, d)); return Math.abs(d) < 0.12; }
  /** Through the air to a place: a hop down from something. */
  leap(to: number[], high: number, long: number, then?: () => void) { this.fly = { t: 0, long, from: [this.x, this.y, this.z], to, high, then }; }
  get flying() { return !!this.fly; }
  air(dt: number) {
    const f = this.fly; if (!f) return false; f.t += dt; const k = min(1, f.t / f.long), [a, b] = [f.from, f.to];
    this.x = a[0] + (b[0] - a[0]) * k; this.z = a[2] + (b[2] - a[2]) * k; this.y = a[1] + (b[1] - a[1]) * k * k + f.high * 4 * k * (1 - k) * (1 - k * 0.5);
    if (k >= 1) { this.fly = null; f.then?.(); } return true;
  }
  /** On along a line of points at a walk or a gallop; true once it is there. */
  follow(way: (readonly [number, number])[], at: { i: number }, speed: number, dt: number) {
    const p = way[at.i]; if (!p) { this.v += (0 - this.v) * min(1, dt * 6); return true; }
    const dx = p[0] - this.x, dz = p[1] - this.z, d = hypot(dx, dz), ok = this.turnTo(atan2(-dz, dx), dt), to = ok ? speed : speed * 0.45; this.v += (to - this.v) * min(1, dt * 3);
    this.x += cos(this.a) * this.v * dt; this.z -= sin(this.a) * this.v * dt; if (d < 0.4 + this.v * 0.16) at.i++; return false;
  }
  /** Nobody walks through a sea lion, and nobody is held by one: it only pushes. */
  shove() {
    const P = this.g.player, { size } = this.look, s = sin(this.a), c = cos(this.a), h = this.body.height + 0.9 * size; if (P.y > this.y + h || P.y + 1.7 < this.y) return;
    // A capsule from its hips to its chest.
    const dx = P.x - this.x, dz = P.z - this.z, k = max(-0.5 * size, min(0.35 * size, dx * c - dz * s)), ex = dx - c * k, ez = dz + s * k, d = hypot(ex, ez), r = 0.3 * size + RADIUS;
    if (d >= r || d < 1e-4) return; const nx = ex / d, nz = ez / d, x = P.x + nx * (r - d), z = P.z + nz * (r - d); if (this.g.world.collision.tight(x, z, P.y + 0.6, P.y + 1.6, RADIUS)) return;
    P.x = x; P.z = z; const v = P.vx * nx + P.vz * nz; if (v < 0) { P.vx -= v * nx; P.vz -= v * nz; }
  }
}
