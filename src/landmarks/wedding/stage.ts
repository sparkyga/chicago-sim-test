import * as THREE from 'three';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import type { Fauna } from '../animals';
import { Critter } from '../animals/moves';
import { FRAMES, LOOKS as KINDS } from '../animals/kinds';
import { RAT } from '../exteriors/parks';
import { Flesh, type V3 } from './flesh';
import { ALL, BONE, Cloths, props, slab, Sparks } from './props';
import { Body, BONES, rat, ry, rx, rz, mul, turn, type Pose } from './rat';
import { BRIDE, CAST, COIN, GIFT, GROOM, GUEST, GUESTS, HARP, leaving, LOOKS, ORGANIST, play, PRIEST, PUP, SHOE, SIZE, T, TRIP, type Props } from './plot';
import { GLOW, Skin } from './skin';
import { at, AISLE, DOWNWARD, during, EASTWARD, ease, lerp, UPWARD } from './walk';

const { sin, cos, max, min, hypot, PI, exp } = Math;
/** From when on somebody is there at all: before that they would stand about in the gangway. */
const FROM: Record<number, number> = { [GROOM]: 21.4, [BRIDE]: T.bride - 0.2, [PRIEST]: 43.9, [ORGANIST]: 12.4, [PUP]: T.bride - 0.2, [PUP + 1]: T.bride - 0.2, [PUP + 2]: T.bride - 0.2 };

/** Candles that people left beside the print, as in exteriors/parks.ts: place and height. */
const LEFT = [[-0.62, -0.36, 0.16], [-0.74, -0.2, 0.11], [-0.86, 0.3, 0.2], [-0.98, 0.16, 0.2], [-0.5, -0.56, 0.12]];

/** The way of the cat: metres up the aisle and to the side, by seconds. It is the only one that keeps no time. */
const WAY: [number, number, number][] = [[T.eyes - 3, 4.1, 0.0], [T.eyes + 0.1, 3.42, 0.0], [T.cat, 3.4, 0], [T.gift - 0.2, 0.86, 0], [T.nod + 0.9, 0.855, 0], [T.nod + 1.7, 0.72, 0.09], [T.nod + 2.5, 0.60, 0.36], [T.nod + 3.4, 0.53, 0.80], [T.nod + 5.6, 0.40, 2.0], [T.nod + 9, 0.2, 4.2]];
export function catAt(t: number) {
  const f = (u: number): [number, number] => { let i = 1; while (i < WAY.length - 1 && WAY[i][0] < u) i++; const p = WAY[max(0, i - 2)], a = WAY[i - 1], b = WAY[i], q = WAY[min(WAY.length - 1, i + 1)], d = b[0] - a[0], k = min(1, max(0, (u - a[0]) / d)), h = (e: 1 | 2) => { const still = (x: number[], y: number[]) => hypot(x[1] - y[1], x[2] - y[2]) / max(0.1, Math.abs(x[0] - y[0])) < 0.05, m0 = still(p, a) || a === p ? 0 : ((b[e] - p[e]) / (b[0] - p[0])) * d, m1 = still(b, q) || b === q ? 0 : ((q[e] - a[e]) / (q[0] - a[0])) * d, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * a[e] + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * b[e] + (k3 - k2) * m1; }; return [h(1), h(2)]; };
  const [s, q] = f(t), [s0, q0] = f(t - 0.12), [s1, q1] = f(t + 0.12), a = at(s, q), b = at(s0, q0), c = at(s1, q1); let dx = c[0] - b[0], dz = c[1] - b[1]; const pace = hypot(dx, dz) / 0.24;
  if (pace < 0.03 || t < T.nod + 0.9) { dx = -AISLE.gx; dz = -AISLE.gz; }
  return { x: a[0], z: a[1], yaw: Math.atan2(-dx, -dz), pace: pace < 0.03 ? 0 : pace };
}

/** All that is small in the street that night: made a little at a time, set to any second, looked at from very near. */
export class Stage {
  readonly root = new THREE.Group(); readonly at: V3;
  /** Triangles and draw calls of all of it. */ triangles = 0;
  readonly P: Pose[] = []; readonly bodies: Body[] = []; now!: Props;
  private skin!: Skin; private cloths!: Cloths; private flames = new Sparks(80, false); private shades = new Sparks(40, true); private patch!: ReturnType<typeof slab>;
  readonly level: (x: number, z: number) => number;
  private cat: Critter | null = null; private last = -99; private guest: { draw(d: { beast(c: Critter, k: 'cat', g: number, s: number): void }): void } | null = null;
  /** Everybody stands as they are, and looks at whoever got up. */ frozen = 0;

  constructor(private g: Game & { animals?: Fauna }) {
    const y = g.world.surface(RAT[0], RAT[1]).y; this.at = [RAT[0], y, RAT[1]]; this.root.position.set(RAT[0], y, RAT[1]); this.root.name = 'wedding';
    this.level = (x, z) => g.world.surface(RAT[0] + x, RAT[1] + z).y - y + 0.026 + 0.032 * ease(x, 0.1, 0.55) * ease(-z, 0.7, 1.2) + g.world.snow(RAT[0] + x, RAT[1] + z); // the walk to the door is a little higher
  }
  /** Bit by bit, on the way there. */
  *making(): Generator<void, void> {
    const S = new Flesh(); for (let i = 0; i < CAST; i++) { rat(S, i * BONES, LOOKS[i]); yield; }
    props(S); yield;
    this.skin = new Skin(S, ALL); for (let i = 0; i < CAST; i++) this.bodies.push(new Body(this.skin.table, i * BONES, SIZE[i]));
    this.skin.thing(BONE.one, [1, 0, 0, 0, 1, 0, 0, 0, 1], 0, 0, 0); this.cloths = new Cloths(this.skin); yield; this.patch = slab(this.level, [-1.5, -1.72, 2.3, 0.92]); yield;
    this.root.add(this.patch.mesh, this.shades.mesh, this.skin.mesh, this.cloths.mesh, this.flames.mesh);
    this.triangles = S.triangles + 15 * 13 * 2 + 30 * 3 * 2 + 14 * 6 * 4 + 80;
  }
  get seat() { return this.skin; }

  /** The state of everything at a second. `dt` only moves the cat, which has a mind of its own. */
  set(t: number, dt: number, clock: number) {
    const { skin: K, P, bodies, flames: F, shades: D } = this, N = (this.now = play(t, P)), L = this.level, dark = during(t, T.eyes, T.light + 0.6, 0.05, 1.2), flat = (x: number, z: number) => L(x, z);
    F.begin(); D.begin();
    const flick = (n: number) => 1 + 0.10 * sin(clock * 9.1 + n * 2.3) + 0.07 * sin(clock * 17.3 + n) + 0.05 * sin(clock * 31 + n * 5), sum = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
    // Whoever has climbed onto something keeps that height on top of the ground.
    for (let i = 0; i < CAST; i++) {
      const p = P[i], b = bodies[i], up = (p.x * AISLE.gx + p.z * AISLE.gz), gone = t < (FROM[i] ?? 0) || (t > T.leave && up > 3.62);
      if (gone) { b.hide(); continue; }
      if (this.frozen > 0) { p.jaw = 0; p.ears = [-0.1, -0.1]; p.eyes = 1.25; const d = Math.atan2(-(this.eye[2] - p.z), this.eye[0] - p.x) - p.yaw, e = Math.atan2(sin(d), cos(d)); p.head = [0.35, lerp(p.head[1], max(-1.25, min(1.25, e)), min(1, this.frozen * 5)), 0]; }
      const lift = flat(p.x, p.z); p.y += lift; for (const e of [0, 1]) { const w = p.paws[e]; if ('w' in w) p.paws[e] = { w: [w.w[0], w.w[1] + lift, w.w[2]] }; } b.put(p); const f = p.feet[0], g = p.feet[1], x = f && g ? (f.x + g.x) / 2 : p.x, z = f && g ? (f.z + g.z) / 2 : p.z, k = SIZE[i] * 0.034; D.put(x, flat(x, z) + 0.001, z, k * 1.35, 0.62, 0.85, p.yaw);
    }
    // Candles: in two paws, on the way to the ground, or standing.
    N.candles.forEach((c, j) => {
      const b = bodies[GUEST + j], p = P[GUEST + j], [h0, h1] = b.palm, held: V3 = [(h0[0] + h1[0]) / 2, (h0[1] + h1[1]) / 2 - 0.026, (h0[2] + h1[2]) / 2], away = t > T.leave && (p.x * AISLE.gx + p.z * AISLE.gz) > 3.62, d = this.down(j), g = flat(c.x, c.z);
      const k = t < T.leave ? ease(t, d - 0.18, d + 0.06) : 1 - ease(t, this.up(j) - 0.1, this.up(j) + 0.15), x = lerp(held[0], c.x, k), y = lerp(held[1], g, k), z = lerp(held[2], c.z, k), lit = this.frozen > 0.25 ? 0 : c.lit, s = lit * flick(j);
      if (away) { K.gone(BONE.candle + j); b.flame(0, 0, 0, 0); return; }
      const own = [x, y + 0.078, z, 0.0042 * s]; K.thing(BONE.candle + j, [1, 0, 0, 0, 1, 0, 0, 0, 1], x, y, z, 0.01, own); b.flame(own[0], own[1], own[2], own[3] * 0.8);
      if (lit > 0) { F.put(x, y + 0.078, z, 0.056 * (0.4 + 0.6 * lit), 0, lit, j, clock); const q = sum[(j >> 1 > 2 ? 2 : 0) + (j % 2)]; q[0] += x * s; q[1] += (y + 0.085) * s; q[2] += z * s; q[3] += s; }
      const u = t - T.eyes; if (u > 0 && u < 2.2) for (let e = 0; e < 2; e++) F.put(x + 0.004 * sin(clock * 3 + j + e * 2) * (1 + u * 3), y + 0.075 + u * 0.05 * (1 + e * 0.5), z, 0.010 + u * 0.014, 2, 0.5 * exp(-u * 1.7), j);
      if (k > 0.5) D.put(x, g + 0.001, z, 0.013, 0.5, 1);
    });
    sum.forEach((q, i) => { const n = q[3] || 1; GLOW.uCand.value[i].set(q[0] / n, q[1] / n + 0.02, q[2] / n, q[3] * 0.0072); });
    GLOW.uCand.value[4].set(-0.46, 0.17 + 0.01 * sin(clock * 5), 0.18, 0.035 * flick(20) * (1 - dark) * (this.frozen > 0.25 ? 0 : 1)); { const used = ease(t, T.eyes + 1.6, T.cat + 2.5); GLOW.uDim.value = 1 - dark * lerp(0.75, 0.35, used); GLOW.uCold.value = 0.10 + dark * lerp(-0.04, 0.22, used); } if (t > 16 && t < T.groom - 0.2) { const [x, z] = at(HARP.s + 0.2, HARP.q + 0.24); GLOW.uCand.value[4].set(x, 0.20, z, 0.022 * flick(20)); } if (t > T.vows - 0.1 && t < T.tears) { const [x, z] = at(0.10, -0.16); GLOW.uCand.value[4].set(x, 0.19, z, 0.020 * flick(20)); } if (t > TRIP - 1 && t < TRIP + 2.4) { const b = P[BRIDE]; GLOW.uCand.value[4].set(b.x + 0.16, 0.17, b.z - 0.02, 0.03); } if (t > T.shoe - 0.5) { const [x, z] = at(SHOE.s - 0.25, SHOE.q - 0.25); GLOW.uCand.value[4].set(x, 0.30, z, 0.07); GLOW.uCold.value = 0.3; }

    const left = (1 - dark) * (this.frozen > 0.25 ? 0 : 1); LEFT.forEach(([x, z, h], i) => { const [a, b] = [x * cos(0.3) + z * sin(0.3), -x * sin(0.3) + z * cos(0.3)]; F.put(a, h + 0.012, b, 0.085, 0, left, 30 + i, clock); });

    // The harmonica, the ribbon and its roll, bottle caps.
    { const [x, z] = at(HARP.s, HARP.q), y = flat(x, z); K.thing(BONE.harp, ry(UPWARD), x, y - 0.0035, z); D.put(...this.put(at(HARP.s + HARP.long / 2, HARP.q), 0.001), HARP.long * 0.56, 0.85, 0.22, UPWARD); }
    const R = N.ribbon, cx = -AISLE.gz, cz = AISLE.gx; { const lay: V3[] = []; for (let i = 0; i <= 30; i++) { const s = lerp(R.from, R.to, i / 30), [x, z] = at(s, 0); lay.push([x, t < T.ribbon ? -1 : flat(x, z) + 0.0025, z]); } this.cloths.ribbon(lay, [cx, cz]); }
    if (t > T.there && t < T.flat + 0.15) { const [x, z] = at(R.to, 0), r = 0.7 + 1.9 * Math.sqrt(R.roll), spin = R.spin; K.thing(BONE.roll, mul(ry(DOWNWARD), rz(-spin)), x, flat(x, z) + r * 0.01, z, 0.01); this.scale(BONE.roll, r); } else K.gone(BONE.roll);
    N.caps.forEach((c, i) => { const j = GUEST + 12 + i, h = bodies[j].skull, a = c[3], top = turn(h.r, [-0.35, 5.0, 0]), up = flat(c[0], c[2]); if (t > T.leave + 14) { K.gone(BONE.cap + i); return; } const k = SIZE[12 + GUEST] * 0.01, x = lerp(h.at[0] + top[0] * k, c[0], a), y = lerp(h.at[1] + top[1] * k, up, a) + sin(a * PI) * 0.01, z = lerp(h.at[2] + top[2] * k, c[2], a); K.thing(BONE.cap + i, a < 1 ? mul(h.r, [1, 0, 0, 0, 1, 0, 0, 0, 1]) : [1, 0, 0, 0, 1, 0, 0, 0, 1], x, y, z); });
    // The coin: on its edge it rolls, then it lies and turns.
    if (N.coin.on) { const c = N.coin; K.thing(BONE.coin, mul(ry(DOWNWARD - (c.show * PI) / 2 * (t < T.dance - 1 ? 1 : 0)), mul(rx((c.up * PI) / 2), ry(c.roll * -1 + c.turn))), c.x, flat(c.x, c.z) + c.y, c.z); D.put(c.x, flat(c.x, c.z) + 0.001, c.z, 0.034, 0.6, lerp(1, 0.4, c.up), DOWNWARD); } else K.gone(BONE.coin);
    this.veil(t, clock);
    N.rice.forEach((r, j) => { if (!r.on) { K.gone(BONE.rice + j); return; } K.thing(BONE.rice + j, mul(ry(j * 1.3), rz(r.y > 0.004 ? r.spin : 0)), r.x, flat(r.x, r.z) + r.y, r.z); });
    if (N.cap.on) { K.thing(BONE.gift, ry(0.4), N.cap.x, flat(N.cap.x, N.cap.z) + N.cap.y, N.cap.z); } else K.gone(BONE.gift);
    this.beast(t, dt, N);
    F.end(); D.end(); K.flush();
  }
  /** Where the sitter's eyes are, on the plan. */ eye: V3 = [2.2, 0.9, -1.8];
  private put([x, z]: [number, number], up: number): [number, number, number] { return [x, this.level(x, z) + up, z]; }
  private down(j: number) { return T.there + 0.55 + (j % 5) * 0.09; }
  private up(j: number) { return leaving(j) - 0.75; }
  /** Thicker across, as long as before. */
  private scale(b: number, r: number) { const T0 = this.skin.table, o = b * 16; for (const e of [0, 4, 8]) { T0[o + e] *= r; T0[o + e + 1] *= r; } }

  /** The train of the bride, and what it does to the last one who carries it. */
  private veil(t: number, clock: number) {
    const on = t > T.bride - 0.2 && t < T.vows - 0.05 && this.bodies[BRIDE] !== undefined, B = this.bodies[BRIDE], n = B.back, d = turn(n.r, [-1, 0, 0]), a = P3(n.at, turn(n.r, [-3.4, 1.0, 0]), 0.0102), line: V3[] = [a], wide = [0.018], side: [number, number][] = [], b = this.now.bundle;
    line.push([a[0] + d[0] * 0.03, a[1] - 0.012, a[2] + d[2] * 0.03]); wide.push(0.030);
    for (let k = 0; k < 3; k++) { const [p, q] = this.bodies[PUP + k].palm, m: V3 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], low = k === 2 ? ease(b, 0, 0.3) : 0; line.push([m[0], lerp(m[1], this.level(m[0], m[2]) + 0.02, low), m[2]]); wide.push([0.038, 0.042, lerp(0.045, 0.025, low)][k]); }
    const e = line[line.length - 1], f = line[line.length - 2], l = hypot(e[0] - f[0], e[2] - f[2]) || 1, out = lerp(0.03, 0.012, b); line.push([e[0] + ((e[0] - f[0]) / l) * out, max(this.level(e[0], e[2]) + 0.004, e[1] - 0.025), e[2] + ((e[2] - f[2]) / l) * out]); wide.push(lerp(0.05, 0.02, b));
    for (let i = 0; i < line.length; i++) { const p = line[max(0, i - 1)], q = line[min(line.length - 1, i + 1)], x = q[0] - p[0], z = q[2] - p[2], h = hypot(x, z) || 1; side.push([-z / h, x / h]); }
    this.cloths.train(line, wide, side, clock, on);
    const w = this.P[PUP + 2]; if (b > 0.02 && on) { const k = 0.01 * SIZE[PUP + 2], c = this.bodies[PUP + 2].skull; this.skin.thing(BONE.bundle, mul(ry(w.yaw), rx(w.twist)), c.at[0], c.at[1] - 0.004, c.at[2], k * (0.75 + 0.25 * b)); } else this.skin.gone(BONE.bundle);
  }

  /** The cat, its parcel, and what is in there. */
  private beast(t: number, dt: number, N: Props) {
    const g = this.g, K = this.skin, F = this.flames, there = t > T.eyes - 0.5 && t < T.nod + 8.6, A = g.animals; let c = this.cat;
    if (!there) { this.away(); } else {
      const w = catAt(t), [ox, oy, oz] = this.at, x = ox + w.x, z = oz + w.z, y = oy + this.level(w.x, w.z) - 0.006;
      if (!c || t < this.last || t - this.last > 1) { this.away(); c = this.cat = new Critter(FRAMES.cat, KINDS.cat, 1.12); c.put(x, y, z, w.yaw); if (A) { this.guest = { draw: (d) => d.beast(this.cat!, 'cat', this.cat!.y, 0) }; A.guests.push(this.guest as never); } }
      const give = during(t, T.gift - 0.5, T.gift + 1.5, 0.7, 0.8), nod = during(t, T.nod, T.nod + 0.95, 0.35, 0.45), carry = t < T.gift + 0.1 ? 1 : 0;
      c.put(x, y, z, w.yaw); c.pace = w.pace; c.mood = 'stand'; c.up = -0.25; c.mind = w.pace ? null : Math.atan2(-(-AISLE.gx), -(-AISLE.gz)); c.also = { sho: 0.10 + 0.30 * give, dip: give > 0.05 ? 1 : 0, mouth: 0.052, neck: -0.10 - 0.30 * nod, head: -0.12 - 0.55 * nod, jaw: 0.22 * carry, tail: 0.30 + 0.25 * during(t, T.nod, 200, 0.5), curl: -0.18, tyaw: 0.22 * sin(t * 1.3) }; c.live(dt || 1e-3); if (!A) c.pose(null);
      const q = c.body, k = q.k, [mx, my] = k.mouth; q.P.at(k.head, mx + 0.004, my - 0.004, 0); const m: V3 = [x + q.P.x - ox, y + q.P.y - oy, z + q.P.z - oz];
      if (N.gift.held) { N.gift.y = m[1] - 0.056 * (1 - ease(t, T.gift - 0.35, T.gift)); this.parcel(N, m[0], 0, m[2], max(this.level(m[0], m[2]), m[1] - 0.058)); }
      // From far off its eyes are all one sees of it.
      q.P.at(k.head, k.joints[k.eyes].x + 0.021, k.joints[k.eyes].y - 0.002, 0); const e: V3 = [x + q.P.x - ox, y + q.P.y - oy, z + q.P.z - oz], C = g.stage.camera.position, far = hypot(C.x - ox - e[0], C.y - oy - e[1], C.z - oz - e[2]), lit = ease(t, T.eyes + 0.35, T.eyes + 0.8), near = 1 - ease(far, 1.0, 2.4), blink = 1 - max(during(t, T.eyes + 1.35, T.eyes + 1.6, 0.08), during(t, T.nod + 0.35, T.nod + 1.15, 0.3)), cs = cos(w.yaw + PI / 2), sn = -sin(w.yaw + PI / 2), front = ease(((C.x - ox - e[0]) * cs + (C.z - oz - e[2]) * sn) / max(0.01, far), 0.25, 0.7);
      for (const s of [1, -1]) F.put(e[0] - sn * s * 0.0265, e[1], e[2] + cs * s * 0.0265, lerp(0.026, 0.017, near), 1, lit * blink * front * lerp(1, 0.62, near));
      this.shades.put(w.x, this.level(w.x, w.z) + 0.001, w.z, 0.24, 0.5, 0.45, w.yaw + PI / 2);
    }
    this.last = t;
    if (N.gift.on && !N.gift.held) { const [x, z] = at(GIFT.s, GIFT.q); this.parcel(N, x, 0, z, this.level(x, z)); } else if (!N.gift.on) for (const b of [BONE.box, BONE.lid, BONE.bow, BONE.rind]) K.gone(b);
  }
  private parcel(N: Props, x: number, _y: number, z: number, y: number) {
    const K = this.skin, G = N.gift, h = EASTWARD, R = ry(h), k = 0.0095; K.thing(BONE.box, R, x, y, z, k);
    const l = G.lid, b = G.bow, side = turn(R, [1, 0, 0]); K.thing(BONE.lid, mul(R, rz(-l * 2.0)), x + side[0] * (0.05 * l), y + 0.034 * k * 100 * (1 - l * 0.55) + 0.02 * sin(l * PI), z + side[2] * (0.05 * l), k);
    K.thing(BONE.bow, mul(R, ry(b * 1.8)), x - side[0] * 0.055 * b, y + 0.0395 * k * 100 * (1 - b) + 0.03 * sin(b * PI) + 0.001, z - side[2] * 0.055 * b, k * (1 - 0.15 * b));
    if (G.rind > 0) { const e = G.rind; K.thing(BONE.rind, mul(ry(UPWARD + 0.3), rz(1.25 * e)), x + 0.0, y + 0.012 + 0.032 * e, z, k * 0.9); } else K.gone(BONE.rind);
    this.shades.put(x, this.level(x, z) + 0.001, z, 0.045, 0.6, 0.8, h);
  }
  private away() { if (this.guest && this.g.animals) { const l = this.g.animals.guests as unknown[], i = l.indexOf(this.guest); if (i >= 0) l.splice(i, 1); } this.guest = null; this.cat = null; }
  /** Everything put away; the lights as they were. */
  dispose() { this.away(); this.patch?.free(); this.skin?.tex.dispose(); GLOW.uCand.value.forEach((v) => v.set(0, 0, 0, 0)); void U; }
  hideCat() { this.away(); }
}
const P3 = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
void GUESTS; void COIN;
