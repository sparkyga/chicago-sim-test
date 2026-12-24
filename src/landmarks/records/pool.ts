import * as THREE from 'three';
import { sitDown, Sketch } from '../../anim/modes';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import type { Fauna } from '../animals';
import type { Draw } from '../animals/band';
import { BUILDS, LOOKS } from '../animals/kinds';
import { Bird, heading } from '../animals/moves';
import { show, type Showing } from '../shows/cues';
import { ease } from '../shows/kit';
import type { Book } from './book';
import { record } from './disc';
import type { Glint } from './glint';
import { SPOTS } from './spots';
import { free, takeRecord } from './take';
import { flat } from './things';

/** Number 6: a raft in the Lily Pool. A turtle lies on it in the sun and turns with it, once every 33⅓ seconds. While the pond is frozen it is a mallard, who has less patience. */
const S = SPOTS.pool, { sin, cos, min, max, hypot, floor, PI, exp } = Math, OMEGA = (PI * 2 * 3) / 100;
/** Seconds of sitting there: it stretches, looks at you, gets off; the record is at your feet; over. */
export const T = { tell: 5.5, stretch: 12, look: 15.4, off: 18.6, drift: 19.6, here: 23.2, over: 24 };
/** The pond has water of its own, a little over that of the map: see exteriors/lilypool.ts. */
const LEVEL = 0.06;
/** Where the record comes ashore, and the pad it gives way to. */
const SHORE = { x: 1338.12, z: -505.35 }, PAD = { x: S.rx - 0.75, z: S.rz + 0.95, r: 0.3 };

/** A pond slider: shell, a head on a neck, front feet, hind feet. Ahead is +x, its belly at y = 0. */
class Turtle {
  readonly root = new THREE.Group(); private head = new THREE.Group(); private fore: THREE.Mesh; private hind: THREE.Mesh; private t = 0;
  /** 0 to 1: neck out, legs stretched; and where the head looks, in radians to the left. */
  out = 0.35; stretch = 0; face = 0; private f = 0;
  constructor() {
    const B = new Shape(), H = new Shape(), F = new Shape(), L = new Shape(), SKIN = 0x47563a, YEL = 0xd9b94a;
    B.ball(0, 0.030, 0, 0.128, 0.022, 0.098, 16, 0xd2b04e); B.ball(0, 0.036, 0, 0.134, 0.012, 0.104, 18, 0x3b4227); B.ball(0, 0.034, 0, 0.122, 0.068, 0.093, 16, 0x4c5730, 0, 0.02);
    for (const [x, z, a, b] of [[0.078, 0, 0.026, 0.030], [0.028, 0, 0.026, 0.033], [-0.024, 0, 0.026, 0.033], [-0.074, 0, 0.026, 0.028], [0.055, 0.052, 0.028, 0.020], [0.003, 0.060, 0.026, 0.020], [-0.050, 0.052, 0.028, 0.020], [0.055, -0.052, 0.028, 0.020], [0.003, -0.060, 0.026, 0.020], [-0.050, -0.052, 0.028, 0.020]]) { const y = 0.034 + 0.068 * Math.sqrt(max(0, 1 - (x / 0.122) ** 2 - (z / 0.093) ** 2)); B.ball(x, y - 0.004, z, a, 0.008, b, 8, 0x63713a); B.ball(x + 0.004, y - 0.0005, z, a * 0.35, 0.006, b * 0.3, 6, 0x9a8f42); }
    for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; B.ball(cos(a) * 0.127, 0.037, sin(a) * 0.098, 0.009, 0.006, 0.009, 5, i % 2 ? YEL : 0x3b4227); } B.tube([[-0.12, 0.028, 0], [-0.155, 0.02, 0.006], [-0.175, 0.014, 0.012]], [0.010, 0.006, 0.002], 5, SKIN);
    H.tube([[-0.05, 0, 0], [0, 0.004, 0], [0.034, 0.012, 0]], [0.023, 0.020, 0.018], 8, SKIN); H.ball(0.052, 0.017, 0, 0.030, 0.020, 0.022, 10, 0x4f6040); H.ball(0.079, 0.013, 0, 0.010, 0.009, 0.010, 6, 0x586a48);
    for (const s of [1, -1]) { H.ball(0.046, 0.018, s * 0.0185, 0.018, 0.0055, 0.0055, 6, 0xc8321f); H.ball(0.066, 0.025, s * 0.0150, 0.0058, 0.0058, 0.0040, 7, 0xe2c65a); H.ball(0.0675, 0.0255, s * 0.0178, 0.0030, 0.0034, 0.0025, 5, 0x0e0d0c, M.GLOSS); H.tube([[-0.04, 0.010, s * 0.020], [0.0, 0.012, s * 0.0185], [0.04, 0.007, s * 0.019], [0.07, 0.007, s * 0.012]], [0.0018, 0.002, 0.002, 0.0014], 4, YEL); }
    for (const s of [1, -1]) {
      F.tube([[0, 0, s * 0.02], [0.018, -0.006, s * 0.055], [0.030, -0.018, s * 0.078]], [0.017, 0.014, 0.012], 6, SKIN); F.ball(0.040, -0.022, s * 0.086, 0.020, 0.006, 0.014, 7, 0x55663f); for (const k of [-1, 0, 1]) F.ball(0.058, -0.022, s * 0.086 + k * 0.007, 0.006, 0.002, 0.002, 4, 0xe6dfc6);
      L.tube([[0, 0, s * 0.02], [-0.030, -0.006, s * 0.052], [-0.052, -0.018, s * 0.066]], [0.018, 0.016, 0.012], 6, SKIN); L.ball(-0.068, -0.022, s * 0.072, 0.024, 0.006, 0.016, 7, 0x55663f); for (const k of [-1, 0, 1]) L.ball(-0.090, -0.022, s * 0.072 + k * 0.007, 0.006, 0.002, 0.002, 4, 0xe6dfc6);
    }
    this.fore = solid(F); this.hind = solid(L); this.head.add(solid(H)); this.root.add(solid(B), this.head, this.fore, this.hind); this.root.scale.setScalar(1.12); this.root.name = 'turtle';
  }
  update(dt: number) {
    this.t += dt; const t = this.t; this.f += (this.face - this.f) * (1 - exp(-2.4 * dt)); const o = this.out + 0.03 * sin(t * 0.9) * (1 - this.stretch);
    this.head.position.set(0.078 + 0.062 * o, 0.034 + 0.020 * o + 0.022 * this.stretch, 0); this.head.rotation.set(0, this.f, 0.10 + 0.30 * o + 0.20 * this.stretch + 0.04 * sin(t * 0.6), 'YZX');
    const k = this.stretch, shake = k * 0.05 * sin(t * 24) * max(0, sin(t * 1.4)); this.fore.position.set(0.060 + 0.020 * k, 0.026, 0); this.fore.rotation.set(0, 0, 0.25 * k + 0.04 * sin(t * 0.7)); this.hind.position.set(-0.058 - 0.030 * k, 0.026 + 0.014 * k, 0); this.hind.rotation.set(shake, 0, -0.35 * k);
  }
}

export function pool(g: Game & { animals?: Fauna }, book: Book, glint: Glint) {
  const P = g.player, W = g.world; let on: { rec: THREE.Mesh; turtle: Turtle | null; duck: Bird | null; y: number } | null = null, t = 0, sat = -1, gone = 0, dive = -1, turn = 0, hand = false;
  const pos = new THREE.Vector3(S.rx, 0, S.rz), ice = () => U.uIce.value > 0.4, done = () => book.has(6), ashore = () => gone >= 1;
  g.world.clearing([[S.rx - 1.3, S.z - 2.6], [S.x + 0.4, S.z - 2.1], [S.x + 0.4, S.z + 1.7], [S.rx - 1.3, S.z + 1.9]], { trees: false, furniture: false, cars: false, plants: true }); // reeds would stand between the two
  glint.add(6, () => (on && !done() ? [pos.x, on.y + 0.04, pos.z] : null));
  const ring = (x: number, z: number, k: number) => { if (ice()) return; g.fx.foam.add(x, on!.y + 0.015, z, 0.10 * k, 1.8, 0.35 * k, 0.4); };

  g.sites.add({ id: 'records-pool', x: S.rx, z: S.rz, r: 100, build() {
    const y = W.surface(S.rx, S.rz).y + LEVEL, root = new THREE.Group(), pad = new Shape(), n = 22, frozen = ice(), { mesh: rec } = record(6, {}, { uDust: { value: 0.35 } });
    // One leaf more than the pond has by itself, with a dent in its edge and room for somebody.
    for (let i = 0; i < n; i++) { const a = 0.22 + (i / n) * (PI * 2 - 0.44), b = 0.22 + ((i + 1) / n) * (PI * 2 - 0.44), r = PAD.r; pad.tri([0, 0.004, 0], [cos(b) * r, 0.012, sin(b) * r], [cos(a) * r, 0.012, sin(a) * r], i % 2 ? 0x5f8f3c : 0x588738); }
    if (!frozen) { const m = solid(pad, true); m.position.set(PAD.x, y + 0.012, PAD.z); m.castShadow = false; root.add(m); }
    let turtle: Turtle | null = null, duck: Bird | null = null; if (!frozen) { turtle = new Turtle(); root.add(turtle.root); } else { duck = new Bird(BUILDS.mallard, LOOKS.mallard, 1); duck.put(S.rx, y + 0.012, S.rz, 1.2); duck.act = 'sleep'; }
    root.add(rec); rec.visible = !done(); if (!done()) { gone = 0; pos.set(S.rx, y, S.rz); } dive = -1; sat = -1;
    const s = (on = { rec, turtle, duck, y }), guest = { draw: (d: Draw) => { if (duck) d.bird(duck, 'mallard', duck.y, 0.7); } }; g.animals?.guests.push(guest);
    return { root, update: (dt, d) => { if (d < 80) step(dt); }, dispose: () => { const l = g.animals?.guests, i = l?.indexOf(guest) ?? -1; if (i >= 0) l!.splice(i, 1); if (on === s) on = null; } };
  } });

  const step = (dt: number) => {
    const s = on!, { turtle, duck, rec } = s; if (!(dt > 0)) return; t += dt; const bob = ice() ? 0 : 0.004 * sin(t * 1.3), free_ = done() || gone > 0; if (!ice()) turn += OMEGA * dt;
    // Adrift, or on its way to the shore.
    if (gone > 0 && gone < 1) { gone = min(1, gone + dt / (T.here - T.drift)); const k = gone * gone * (3 - 2 * gone); pos.set(S.rx + (SHORE.x - S.rx) * k, 0, S.rz + (SHORE.z - S.rz) * k + 0.12 * sin(k * PI)); if (floor(t * 1.4) !== floor((t - dt) * 1.4)) ring(pos.x, pos.z, 1.2); }
    rec.position.set(pos.x, s.y + 0.012 + bob + (ashore() ? 0.012 : 0), pos.z); const tip = dive >= 0 && dive < 0.9 ? 0.22 * sin(dive / 0.9 * PI) : 0; rec.rotation.set(tip * sin(turn), turn, tip * cos(turn), 'YXZ');
    if (turtle) {
      const o = turtle.root;
      if (dive >= 0) { dive += dt; const u = min(1, dive / 0.75), a = turn; if (dive < 0.75) { o.position.set(pos.x + cos(a) * 0.30 * u * u, s.y + 0.014 + 0.02 * sin(u * PI) - 0.13 * u * u, pos.z - sin(a) * 0.30 * u * u); o.rotation.set(0, a, -0.55 * u * u, 'YZX'); } else { o.visible = false; if (dive - dt < 0.75) { const x = pos.x + cos(a) * 0.32, z = pos.z - sin(a) * 0.32, l = audio.near(x, z, 28); audio.hiss(1100, 0.5, 0.20 * l, 0.28, 0, 0.006, 'bandpass', 380); audio.tone(240, 0.13 * l, 0.12, 'sine', 0.02, 0.004, 520); ring(x, z, 2); g.fx.burst(x, s.y + 0.04, z, 9, 0.6, { life: 0.5, size: 0.04, color: 0xe4f1f3, up: 1.4, alpha: 0.7 }); } } if (dive > 9) { dive = -1; gone = max(gone, 0.001); } }
      if (dive < 0) { const k = free_, x = k ? PAD.x : pos.x, z = k ? PAD.z : pos.z; if (k && !o.visible) ring(x, z, 1.4); o.visible = true; o.position.set(x, s.y + (k ? 0.026 : 0.016) + bob, z); o.rotation.set(0.05 * (k ? sin(t * 0.8) : 0), k ? 0.9 + 0.25 * sin(t * 0.05) : turn, k ? -0.04 : 0, 'YZX'); }
      if (sat < 0) { turtle.stretch += (0 - turtle.stretch) * min(1, dt); turtle.out += (0.45 - turtle.out) * min(1, dt); turtle.face = 0.4 * sin(t * 0.23) * max(0, sin(t * 0.11)); }
      turtle.update(dt);
    }
    if (duck) {
      if (!free_ && dive < 0) { duck.put(pos.x, s.y + 0.014, pos.z); if (sat < 0) duck.act = 'sleep'; duck.ground(dt, sat > 3 ? heading(P.x - pos.x, P.z - pos.z) : null); } else {
        // It stands up, gives the thing a push with its foot, and walks off as if nothing had been.
        if (dive >= 0) dive += dt; const far = hypot(duck.x - PAD.x, duck.z - PAD.z), go = (dive > 1.2 || dive < 0) && far > 0.2; duck.act = 'stand'; if (go) duck.turn(heading(PAD.x - duck.x, PAD.z - duck.z), 3, dt); duck.pace = go ? 0.35 : 0; duck.put(duck.x - sin(duck.yaw) * duck.pace * dt, s.y + 0.006, duck.z - cos(duck.yaw) * duck.pace * dt); if (!go && dive < 0) duck.act = floor(t / 6) % 3 ? 'stand' : 'preen'; duck.ground(dt); if (dive > 8) dive = -1;
      }
    }
    if (!free(g)) return;
    if (hand) { hand = false; if (!done() && ashore() && hypot(P.x - S.x, P.z - S.z) < 3) { take(); return; } }
    const d = hypot(P.x - S.x, P.z - S.z);
    if (!done() && ashore()) { const q = hypot(P.x - SHORE.x, P.z - SHORE.z); if (q < 2) g.prompts.offer({ label: 'Take the record', dist: q * 0.4, act: take }); } else if (d < 2 && dive < 0) g.prompts.offer({ label: 'Sit down', dist: d, act: sit });
  };
  const take = () => { const s = on; if (!s) return; const y = s.y + 0.024; takeRecord(g, book, { n: 6, lies: flat(SHORE.x, y, SHORE.z, turn), from: { x: SHORE.x + 0.56, z: SHORE.z + 0.05 }, dust: 0.4, color: 0xcfe3e6, grab: () => { s.rec.visible = false; } }); };

  const K = new Sketch(), eye = new THREE.Vector3(), to = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
  const sit = () => {
    const s = on!, y = W.floor(S.x, S.z, W.surface(S.x, S.z).y + 0.8).y, yaw = Math.atan2(S.x - S.rx, S.z - S.rz), waits = !done() && !gone, quack = !!s.duck, cues: NonNullable<Showing['cues']> = []; sat = 0;
    if (waits) cues.push([T.tell, () => g.hud.say(quack ? 'A mallard sits on it. It looks like something a mallard would sit on.' : 'It turns. Once every 33⅓ seconds, if one counts.', 5)], [T.off, () => { if (dive < 0) dive = 0; if (quack) audio.play('honk', 0.12); }], [T.drift, () => { gone = max(gone, 0.001); if (quack) audio.hiss(2600, 0.8, 0.07, 0.9, 0, 0.1, 'bandpass', 1500); }]);
    show(g, {
      x: S.x, y, z: S.z, yaw, h: 0.10, title: 'The Lily Pool', length: waits ? T.over : 600, cues, leave: 'Get up',
      pose: (q) => { K.rest(); sitDown(K, q + 2, 0.021, 0); return K.p; },
      update: (_dt, q) => {
        sat = q; const u = s.turtle; if (!u || !waits) return;
        u.stretch = ease(q, T.stretch, T.stretch + 1.4) * (1 - ease(q, T.look - 0.6, T.look + 0.2)); u.out = 0.4 + 0.6 * ease(q, T.stretch + 0.3, T.stretch + 1.8);
        // It looks round for the one who has been sitting there all the time.
        if (q > T.look && dive < 0) { const a = Math.atan2(-(P.z - pos.z), P.x - pos.x) - turn; u.face = max(-1.9, min(1.9, Math.atan2(sin(a), cos(a)))); }
      },
      view: (_dt, cam, q) => {
        const up = cam.aspect < 0.8 ? 1 : 0, k = ease(q, 1, waits ? 9 : 14) , w = waits ? pos : B.set(PAD.x, 0, PAD.z), sx = S.x, sz = S.z, fx = -sin(yaw), fz = -cos(yaw);
        // From behind one's own shoulder down to the water.
        eye.set(sx - fx * (1.5 + up) - fz * 0.62, y + 1.28, sz - fz * (1.5 + up) + fx * 0.62); A.set(w.x - fx * (0.62 + 0.4 * up) - fz * 0.2, s.y + 0.27 + 0.12 * up, w.z - fz * (0.62 + 0.4 * up) + fx * 0.2); eye.lerp(A, k);
        // And with the record back to the shore.
        const back = waits ? ease(q, T.drift - 0.4, T.drift + 1.2) : 0; if (back) { A.set(sx - fx * (0.35 + 0.5 * up) - fz * 0.55, y + 1.0 + 0.3 * up, sz - fz * (0.35 + 0.5 * up) + fx * 0.55); eye.lerp(A, back); }
        to.set(sx + (w.x - sx) * (0.72 + 0.28 * k), s.y + 0.12 * (1 - k) + 0.05, sz + (w.z - sz) * (0.72 + 0.28 * k)); cam.position.copy(eye); cam.lookAt(to); return true;
      },
      done: (full) => { sat = -1; if (full && waits && ashore() && !done()) hand = true; },
    });
  };
}
