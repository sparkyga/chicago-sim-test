import * as THREE from 'three';
import { Fowl, fowlManner } from '../../anim/fowl';
import { bearing, type FowlAct } from '../../anim/poise';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import { Floors } from '../../world/walk';
import { BUILDS, LOOKS } from '../animals/kinds';
import { lookOf } from '../animals/looks';
import { FAN, LOOK, NUMS, OPEN, SIZE, Troupe, WHO, X, Y, Z } from '../animals/skin';
import { along, back, END, GEESE, HALF, HEADING, LIFT, NEXT, RISE, spot, TEN, TOP, TOWER } from './plan';
import { clack } from './sound';

const { sin, cos, min, max, PI, hypot, atan2, exp, random, floor } = Math, TAU = PI * 2;
/** Top of a back above the place of a goose in the air, and the eye of the gull above its own. */
const LOIN = 0.405, SEES = 0.20, /** It looks at you with one eye. */ ASIDE = 0.62;
/** Seconds until they have seen enough. */
export const CROWD = 6.6;
const wrap = (a: number) => atan2(sin(a), cos(a)), ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/** `lawn`: asleep, grazing. `up`: on their way into the line. `still`: in it. `look`: round, and what was that. `off`: away. */
export type Part = 'lawn' | 'up' | 'still' | 'look' | 'off' | 'gone';

interface Goose {
  f: Fowl; p: Float32Array; act: FowlAct; t: number; left: number; side: number;
  /** Where it stood, and the way it stood there. */ x0: number; z0: number; y0: number; a0: number;
  /** Its place in the line, and how many seconds it needs to get there. */ x1: number; y1: number; z1: number; long: number;
  /** Where in the beat it is caught. */ beat: number;
  x: number; y: number; z: number; a: number; v: number; bank: number; wait: number; prints: boolean;
  /** Where it stops in the air in front of the tower and looks round, and how long it takes to get there. */ x2: number; y2: number; z2: number; far: number;
}

/** The key of a tower clock: a hollow square at one end, two wings at the other. Its middle is at the origin, the wings towards +x. */
export function key() {
  const S = new Shape(), brass = 0xc99b45, dark = 0x7d5b22;
  S.tube([[-0.105, 0, 0], [0.05, 0, 0]], [0.0095, 0.008], 10, brass, M.METAL); S.tube([[-0.112, 0, 0], [-0.075, 0, 0]], [0.0150, 0.0145], 10, brass, M.METAL); S.box(-0.1125, 0, 0, 0.003, 0.013, 0.013, 0x1c1610);
  S.tube([[0.028, 0, 0], [0.040, 0, 0]], [0.0145, 0.0145], 10, dark, M.METAL);
  for (const s of [1, -1]) { const ring: number[][] = []; for (let i = 0; i <= 14; i++) { const a = -PI * 0.5 + (i / 14) * TAU; ring.push([0.082 + 0.034 * cos(a) - 0.006, 0, s * (0.036 + 0.033 * sin(a) )]); } S.tube(ring, ring.map(() => 0.0062), 7, brass, M.METAL, false); }
  S.tube([[0.05, 0, 0], [0.118, 0, 0]], [0.008, 0.006], 8, brass, M.METAL);
  const o = solid(S); o.castShadow = false; o.name = 'winding key'; return o;
}

/** Eighteen geese and a gull. */
export class Flock {
  readonly root = new THREE.Group();
  readonly all: Goose[] = []; readonly gull: Goose;
  readonly key = key();
  readonly floors = new Floors();
  part: Part = 'lawn';
  /** Seconds since this part began. */ t = 0;
  /** Does the gull have the key? */ held = true;
  /** Height of the lawn at the foot of the line. */ readonly base: number;
  private birds: Troupe; private prints: THREE.InstancedMesh; private up = false; private m = new THREE.Matrix4(); private solid = false; private owes = 0; private skips = 0;

  constructor(private g: Game) {
    const W = g.world, k = lookOf(LOOKS.goose), q = lookOf(LOOKS.gull), y = (x: number, z: number) => W.surface(x, z).y;
    this.birds = new Troupe('fowl', [k, q], GEESE + 1, GEESE + 1);
    this.base = y(...spot(0));
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < GEESE; i++) {
      const s = -4 - 14 * ((i + rnd()) / GEESE), o = (((i * 7) % GEESE) / (GEESE - 1) - 0.5) * 10 + rnd() * 3 - 1.5, [x0, z0] = spot(s, o), [x1, z1] = spot(along(i)), y0 = y(x0, z0), a0 = rnd() * TAU;
      this.all.push({ f: new Fowl(k.bones as never, fowlManner(BUILDS.goose.how), 1), p: new Float32Array(NUMS), act: i % 4 ? 'sleep' : 'stand', t: rnd() * 9, left: 2 + rnd() * 6, side: i % 2 ? 1 : -1, x0, z0, y0, a0, x1, z1, y1: this.base + back(i) - LOIN, long: 2.5 + 0.23 * i,
        // Never with the wings straight up: somebody has to get past them.
        beat: [2.2, 3.6, 1.5, 4.6, 2.9, 1.75, 4.2, 3.2, 1.6, 2.5, 4.75, 3.9, 1.9, 3.0, 4.4, 2.35, 1.55, 3.4][i], x: x0, y: y0, z: z0, a: a0, v: 0, bank: 0, wait: rnd() * 0.4, prints: false, x2: 0, y2: 0, z2: 0, far: 0 });
    }
    { const [x1, z1] = spot(TOP + 0.52, -0.10), [x0, z0] = spot(END + 24, 7), y1 = this.base + back(GEESE - 1) + 1.66 + 0.04 - SEES; this.gull = { f: new Fowl(q.bones as never, fowlManner(BUILDS.gull.how), 1), p: new Float32Array(NUMS), act: 'stand', t: 0, left: 0, side: 1, x0, z0, y0: y1 + 5, a0: HEADING + PI, x1, z1, y1, long: 3.4, beat: 5.45, x: x0, y: y1 + 5, z: z0, a: HEADING + PI, v: 0, bank: 0, wait: 0.1, prints: false, x2: 0, y2: 0, z2: 0, far: 0 }; }
    // A loose crowd between the benches and the tower, the gull before all the others.
    for (const [i, b] of [...this.all, this.gull].entries()) { const u = i === GEESE ? 0 : ((i * 0.618) % 1) * 11 - 5.5, v = i === GEESE ? -3.2 : (i % 3) * 1.7 - 1; b.x2 = 719.6 + 0.72 * v + 0.69 * u; b.z2 = -3539.4 - 0.69 * v + 0.72 * u; b.y2 = this.base + (i === GEESE ? 4.4 : 4.6 + ((i * 0.382) % 1) * 4.4); b.far = hypot(b.x2 - b.x1, b.z2 - b.z1) / 12.5 + 0.7; }
    for (const [i, b] of [...this.all, this.gull].entries()) { b.p[LOOK] = i < GEESE ? 0 : 1; b.p[SIZE] = 1; b.p[WHO] = (i * 0.37) % 1; b.f.place(0, 0, 0, b.a); }
    // Two soft webbed prints on a back.
    const F = new Shape(); for (const [x, z] of [[-0.05, 0.05], [0.06, -0.045]]) { F.disc(0, 0, 0, 0.01, 3, 0); const c = [x, 0, z]; for (let e = 0; e < 12; e++) { const r = (h: number) => { const a = (h / 12) * TAU; return [x + cos(a) * 0.062, 0, z + sin(a) * 0.026]; }; F.tri(c, r(e + 1), r(e), 0xe9edf2); } }
    const one = solid(F); this.prints = new THREE.InstancedMesh(one.geometry, one.material as THREE.Material, GEESE); this.prints.count = 0; this.prints.frustumCulled = false;
    this.birds.near.mesh.castShadow = this.birds.far.mesh.castShadow = false;
    this.root.add(this.birds.root, this.prints, this.key); this.key.visible = false;
    // One walks on a slope, and the feet find the backs.
    const ramp = (a: number, n: number) => { const s0 = along(a) - NEXT / 2, s1 = s0 + n * NEXT, [ax, az] = spot(s0), [bx, bz] = spot(s1), y0 = this.base + RISE * a + LIFT; this.floors.ramp(ax, y0, az, bx, y0 + RISE * n, bz, HALF * 2, 0.12, undefined, n); this.floors.flights.at(-1)!.y -= LIFT; };
    ramp(0, TEN); ramp(TEN, GEESE - TEN);
  }

  /** Stairs only while they hang still. */
  private stairs(on: boolean) { if (on === this.solid) return; this.solid = on; const w = this.g.world.walks; if (on) w.add(this.floors); else w.remove(this.floors); }

  go(part: Part) {
    this.part = part; this.t = 0; this.stairs(part === 'still');
    if (part === 'still') for (const b of [...this.all, this.gull]) { b.x = b.x1; b.y = b.y1; b.z = b.z1; }
    if (part === 'look') this.up = false;
  }
  /** Begin again where they stood. */
  settle() { this.go('lawn'); this.held = true; for (const b of this.all) { b.x = b.x0; b.y = b.y0; b.z = b.z0; b.a = b.a0; b.v = 0; b.prints = false; b.f.place(0, 0, 0, b.a); } this.prints.count = 0; }

  /** Somebody stands on this one. */
  tread(i: number) { this.all[i].prints = true; }

  private standing(b: Goose, dt: number, awake: boolean) {
    b.t += dt;
    if (awake) b.act = 'alert'; else if ((b.left -= dt) < 0) { b.left = 4 + random() * 8; if (b.act !== 'sleep') b.act = random() < 0.55 ? 'peck' : random() < 0.5 ? 'preen' : 'stand'; }
    const f = b.f; f.rests = b.act === 'sleep'; f.want = bearing(b.act, b.t, f.k, b.side, true); f.rate = 6; f.quick = b.act === 'peck' ? 8 : 5;
    f.eye = awake ? wrap(atan2(b.z - TOWER.z, TOWER.x - b.x) - b.a) : null;
    f.update(dt, 0, 0, 0, b.a); b.y = b.y0;
  }

  /** `left` are the seconds to the thirteenth stroke, `awake` when the clock has begun. */
  update(dt: number, left = Infinity, awake = false) {
    const P = this.g.player, cam = this.g.stage.camera.position, foot = this.all[0];
    // Standing geese far away move in every third picture.
    if (this.part === 'lawn' && left > 9 && hypot(foot.x - cam.x, foot.z - cam.z) > 38 && this.root.visible) { this.owes += dt; if (++this.skips % 3) return; dt = this.owes; } this.owes = 0;
    this.t += dt;
    if (this.part === 'gone') { this.root.visible = false; return; }
    this.root.visible = true;
    const line = left < 9;
    for (const b of this.part === 'still' && this.up ? [] : [...this.all, this.gull]) {
      const gull = b === this.gull, f = b.f;
      if (this.part === 'lawn' || this.part === 'up') {
        const u = 1 - left / b.long;
        if (u <= 0) { if (gull) { b.x = b.x0; b.y = b.y0; b.z = b.z0; continue; } if (line) f.ready = u > -0.06; this.standing(b, dt, awake || u > -0.6); continue; }
        this.climb(b, dt, min(1, u), max(0, left));
      } else if (this.part === 'still') { this.climb(b, 1 / 60, 1, 0); }
      else if (this.part === 'look') this.wonder(b, dt, P, gull);
      else this.leave(b, dt, gull);
    }
    if (this.part === 'still') this.up = true;
    this.draw(cam);
  }

  /** On the way to its place in the line, `u` from 0 to 1. The wings are at the right point of their beat when it gets there. */
  private climb(b: Goose, dt: number, u: number, left: number) {
    const gull = b === this.gull, e = gull ? 1 - (1 - u) ** 1.35 : u ** 1.55, h = gull ? 1 - (1 - u) ** 1.7 : u ** 1.45, dx = b.x1 - b.x0, dz = b.z1 - b.z0, way = gull ? HEADING + PI + ASIDE : HEADING, a = way + wrap(atan2(-dz, dx) - way) * (1 - ease(u));
    b.x = b.x0 + dx * e; b.z = b.z0 + dz * e; b.y = b.y0 + (b.y1 - b.y0) * h; b.a += wrap(a - b.a) * (1 - exp(-7 * dt)); if (u >= 1) b.a = way;
    const hz = b.f.m.beat * 1.12, end = b.beat - left * TAU * hz; b.f.wingAt = end - TAU * floor(end / TAU) - (dt * TAU * hz); b.f.eye = null;
    if (gull) { b.f.want = { jaw: 0.16 }; b.f.q.jaw = 0.16; }
    b.f.fly(dt, 0, 0, 0, b.a, 1, 0, 1, 0, 1, 0.02); b.v = 5; b.bank = 0;
  }

  /** The world goes on. They fly on over the bench, and then it occurs to them: they stop, turn round in the air and look at whoever it was. */
  private wonder(b: Goose, dt: number, P: { x: number; y: number; z: number }, gull: boolean) {
    const u = min(1, this.t / b.far), e = u < 1 ? 1 - (1 - u) ** 1.7 : 1, x = b.x, z = b.z, t = this.t - b.far - b.wait;
    b.x = b.x1 + (b.x2 - b.x1) * e; b.z = b.z1 + (b.z2 - b.z1) * e; b.y = b.y1 + (b.y2 - b.y1) * ease(u) + 0.09 * sin(this.t * 2.6 + b.wait * 20) * ease(u);
    const to = t > 0 ? atan2(b.z - P.z, P.x - b.x) : u < 0.85 ? atan2(z - b.z, b.x - x) : b.a, d = wrap(to - b.a), w = d * (1 - exp(-(t > 0 ? 6.5 : 4) * dt)), brake = ease((u - 0.62) / 0.38);
    b.a += w; b.bank += ((dt > 0 ? max(-0.8, min(0.8, (-w / dt) * 0.2)) : 0) - b.bank) * (1 - exp(-9 * dt)); b.v = 1.5;
    b.f.eye = t > -0.2 ? wrap(atan2(b.z - P.z, P.x - b.x) - b.a) : null; if (gull) { b.f.want = { jaw: this.shutAt >= 0 && this.t > this.shutAt ? 0 : 0.16 }; b.f.quick = 34; }
    b.f.fly(dt, 0, 0, 0, b.a, 0, b.bank, 0.95, 0.5 * brake, 1, 0);
    if (this.t > CROWD) this.go('off');
  }
  /** When the gull closes its beak. */
  shutAt = 3.3;

  /** Away, each a moment after the other, over the roofs and the golf course. */
  private leave(b: Goose, dt: number, gull: boolean) {
    const t = this.t - b.wait * 2.2; if (t < 0) { b.f.fly(dt, 0, 0, 0, b.a, 0.3, 0, 0.9, 0.3, 1, 0); return; }
    const to = gull ? 0.35 : 2.2 + (b.wait - 0.2) * 0.6, d = wrap(to - b.a), w = max(-1.9 * dt, min(1.9 * dt, d)); b.a += w; b.v += (11 - b.v) * (1 - exp(-0.8 * dt)); b.bank += (max(-0.7, min(0.7, -d * 0.8)) - b.bank) * (1 - exp(-4 * dt));
    b.x += cos(b.a) * b.v * dt; b.z -= sin(b.a) * b.v * dt; b.y += (1.1 + 0.8 * b.wait) * dt * ease(t); b.f.eye = null; b.f.want = {};
    b.f.fly(dt, 0, 0, 0, b.a, 1.2, b.bank, 0.85, 0.3 * (1 - ease(t)), 1, 0.06);
    if (this.t > 17) this.go('gone');
  }

  private draw(cam: THREE.Vector3) {
    const T = this.birds; T.begin(); let n = 0;
    for (const b of [...this.all, this.gull]) {
      const p = b.p, gull = b === this.gull; if (gull && this.part === 'lawn') continue;
      p[X] = b.x; p[Y] = b.y; p[Z] = b.z; p[OPEN] = b.f.open; p[FAN] = b.f.fan;
      T.put(p, b.f.P, hypot(b.x - cam.x, b.y - cam.y, b.z - cam.z) < 26, 1);
      if (b.prints) { const J = b.f.P, k = b.f.k; this.m.fromArray(this.frame(J.m, k.body, b)); this.prints.setMatrixAt(n++, this.m); }
    }
    T.end(); this.prints.count = n; this.prints.visible = n > 0; if (n) this.prints.instanceMatrix.needsUpdate = true;
    // The key lies across the beak.
    const b = this.gull, J = b.f.P, K = b.f.k; this.key.visible = this.held && this.part !== 'lawn' && this.part !== 'gone';
    if (this.key.visible) { J.at(K.head, K.mouth[0] - 0.012, K.mouth[1] - 0.003, 0); this.key.position.set(b.x + J.x, b.y + J.y - 0.082, b.z + J.z); this.key.rotation.set(0, b.a + 0.9, -PI / 2 - 0.05); }
  }
  private f = new Float32Array(16);
  /** Frame of a body, moved to the top of its back. */
  private frame(m: ArrayLike<number>, j: number, b: Goose) {
    const o = j * 12, f = this.f, up = 0.414, x = -0.02; for (let r = 0; r < 3; r++) { f[r] = m[o + r * 4]; f[4 + r] = m[o + r * 4 + 1]; f[8 + r] = m[o + r * 4 + 2]; f[12 + r] = m[o + r * 4 + 3] + m[o + r * 4] * x + m[o + r * 4 + 1] * up; }
    f[12] += b.x; f[13] += b.y; f[14] += b.z; f[15] = 1; return f;
  }

  /** The gull has had it taken away. */
  take() { this.held = false; }
  snap(x: number, z: number) { clack(audio.near(x, z, 50)); }
  dispose() { this.stairs(false); this.root.removeFromParent(); for (const s of [this.birds.near, this.birds.far]) { s.mesh.geometry.dispose(); (s.mesh.material as THREE.Material).dispose(); } this.birds.table.dispose(); this.prints.geometry.dispose(); this.prints.dispose(); this.key.geometry.dispose(); }
}
