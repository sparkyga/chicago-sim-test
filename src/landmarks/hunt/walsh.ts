import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { M, solid } from '../../game/art';
import { ANKLE, type Pose } from '../../game/avatar';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { WEAR } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { found, Lure, take } from './keys';

/** Middle of the mapped playground. Local axes run east (x) and south (z). */
const AT = { x: -1549, z: 676 };
const BLUE = 0x2f6f9f, YELLOW = 0xf0b32e, RED = 0xd4432f, GREEN = 0x3c8262, STEEL = 0x9aa3a8, DARK = 0x2c3236;
/** Tower with the slide, its deck height; swings; climbing dome; bucket; bench. */
const TOWER = { x: -2.4, z: -1.6, h: 2 }, SWINGS = { x: -1.5, z: -14, gap: 1.65, top: 2.5, l: 1.98 }, DOME = { x: -2.2, z: 14.3 }, BUCKET = { x: 3.35, z: -0.35 }, BENCH = { x: 17.1, z: 0.4 };

/** Side view of the chute: metres out from the deck, metres up. */
const CHUTE: [number, number][] = [[0, 2], [0.25, 1.985], [0.55, 1.87], [0.95, 1.64], [1.5, 1.3], [2.1, 0.93], [2.7, 0.6], [3.15, 0.41], [3.55, 0.31], [4.0, 0.28], [4.45, 0.27]];
const RUN = CHUTE.slice(1).map(([x, y], i) => Math.hypot(x - CHUTE[i][0], y - CHUTE[i][1])), LONG = RUN.reduce((a, b) => a + b, 0);
/** Point and slope at a distance along the chute. */
function along(d: number): [number, number, number] {
  let i = 0;
  while (i < RUN.length - 1 && d > RUN[i]) d -= RUN[i++];
  const [ax, ay] = CHUTE[i], [bx, by] = CHUTE[i + 1], t = Math.min(1, d / RUN[i]);
  return [ax + (bx - ax) * t, ay + (by - ay) * t, Math.atan2(by - ay, bx - ax)];
}

export function walsh(g: Game) {
  const W = g.world;
  W.clearing([[-1560, 684], [-1543, 684], [-1543, 700], [-1560, 700]], { furniture: false, cars: false });

  g.sites.add({ id: 'hunt-walsh', x: AT.x, z: AT.z, r: 170, build() {
    const y = W.surface(AT.x, AT.z).y, B = new Builder(AT.x, y, AT.z), h = (u: number, v: number) => W.surface(AT.x + u, AT.z + v).y - y;
    tower(B, h);
    const seats = swings(B, h);
    dome(B, h);
    bench(B, h);
    const { groups, reset, lift } = buckets(h);
    let step = found(g, 'walsh') ? 3 : 0, t = 9;
    reset(step);
    const bx = AT.x + BUCKET.x, bz = AT.z + BUCKET.z, by = y + h(BUCKET.x, BUCKET.z), lure = new Lure(g, bx, by + 0.2, bz, 0.35);
    const top = { x: AT.x + TOWER.x + 0.5, y: y + h(TOWER.x, TOWER.z) + TOWER.h, z: AT.z + TOWER.z };

    return B.built({ extra: [...groups, ...seats.map((s) => s.o)], update(dt, dist) {
      if (dist > 90) return;
      const P = g.player, idle = g.garage.walking && !g.act;
      for (const s of seats) s.rest(dt, g);
      if (t < 1) { t = Math.min(1, t + dt / 0.75); lift(step - 1, t); }
      if (idle) {
        const d = Math.hypot(P.x - top.x, P.z - top.z);
        if (d < 1.15 && Math.abs(P.y - top.y) < 0.4) g.prompts.offer({ label: 'Slide down', dist: d, act: () => slide(g, AT.x + TOWER.x + 0.75, y + h(TOWER.x, TOWER.z), AT.z + TOWER.z) });
        for (const s of seats) { const [sx, sy, sz] = s.at(), q = Math.hypot(P.x - sx, P.z - sz); if (q < 1.5 && Math.abs(P.y + 0.5 - sy) < 0.9) g.prompts.offer({ label: 'Sit on the swing', dist: q + 0.2, act: () => s.ride(g) }); }
      }
      if (step >= 3) return;
      const d = Math.hypot(P.x - bx, P.z - bz);
      lure.update(dt, d);
      if (idle && d < 2 && t >= 1 && Math.abs(P.y - by) < 1.2) g.prompts.offer({ label: ['Lift the bucket', 'Lift that one too', 'And that one'][step], dist: d, act: () => {
        step++; t = 0;
        audio.play('mount'); audio.tone(190 + step * 70, 0.09, 0.16, 'triangle', 0.02, 0.005, 260 + step * 90);
        if (step < 3) g.hud.say(step === 1 ? 'A smaller bucket.' : 'An even smaller bucket.', 3); else take(g, 'walsh', bx, by + 0.1, bz);
      } });
    } });
  } });

  g.locals.add({
    id: 'marta', name: 'Marta', job: 'parent', x: AT.x + BENCH.x - 0.02, z: AT.z + BENCH.z, yaw: Math.PI / 2, mode: 'sit', seat: 0.41, does: 'minding', hours: [7, 22], folk: { skin: 0xe3ad88, hair: 0x4e3020, top: 0x7b6a7d, low: 0x3f4a57, accent: 0x8c8f86, wear: WEAR.longHair },
    lines: [
      (q) => (found(q, 'walsh') ? 'Buckets all the way down. He told me so. I said eat your lunch.' : 'Somebody left a red bucket by the slide. Upside down. Every kid walks around it and nobody touches it.'),
      'The 606 ends right behind you. It was a freight line until 2001, and a park since 2015.',
      (q) => (found(q, 'walsh') ? 'A key? Then somewhere there is a door that has been waiting a long time.' : 'My son says there is a bucket under the bucket. He is four. He is usually right.'),
      'Grown-ups fit on the swings. I have seen it. Hold on until the top.',
      (q) => (q.stage.conditions.snowCover > 0.25 ? 'Slide is faster in snow. That is physics, or possibly the snow pants.' : 'The dog park is on the other side of the hill. That is why it is so quiet here. It is never quiet there.'),
    ],
  });
}

type Rise = (u: number, v: number) => number;

/** Deck on four posts under a small roof, steps on the west side and a yellow chute to the east. */
function tower(B: Builder, h: Rise) {
  const D = B.draw, T = B.thin, { x, z } = TOWER, g0 = h(x, z), H = g0 + TOWER.h, q = 0.75;
  for (const sx of [1, -1]) for (const sz of [1, -1]) { const e = h(x + sx * q, z + sz * q); D.cyl(x + sx * q, z + sz * q, e - 0.1, H + 1.55, 0.055, 0.055, 10, BLUE, M.GLOSS); B.post(x + sx * q, z + sz * q, 0.06, e - 0.3, H + 1.5); }
  D.box(x, H - 0.05, z, 1.62, 0.1, 1.62, STEEL); D.box(x, H - 0.12, z, 1.7, 0.06, 1.7, DARK);
  B.floors.quad(B.world(x - q - 0.06, H, z - q - 0.06), B.world(x + q + 0.06, H, z - q - 0.06), B.world(x + q + 0.06, H, z + q + 0.06), B.world(x - q - 0.06, H, z + q + 0.06), 0.15, C.PLATFORM);
  // Side panels with round windows, and a low arch over the way onto the slide.
  for (const s of [1, -1]) {
    const pz = z + s * (q + 0.0);
    panelWithHole(D, x - q + 0.06, x + q - 0.06, H + 0.08, H + 0.95, pz, s > 0 ? GREEN : YELLOW);
    B.fence(x - q, pz, x + q, pz, H - 0.2, H + 1.05);
    D.box(x + q, H + 0.5, z + s * 0.52, 0.05, 0.9, 0.42, RED); D.box(x - q, H + 0.5, z + s * 0.58, 0.05, 0.9, 0.3, RED);
    B.fence(x + q, z + s * 0.32, x + q, z + s * q, H - 0.2, H + 1.0); B.fence(x - q, z + s * 0.43, x - q, z + s * q, H - 0.2, H + 1.0);
  }
  D.box(x + q, H + 1.2, z, 0.05, 0.16, 1.45, BLUE); D.box(x - q, H + 1.45, z, 0.05, 0.1, 1.45, BLUE);
  // Roof.
  const e = 0.98, r0 = H + 1.5, r1 = H + 2.15, tip = [x, r1, z], k = [[x + e, r0, z + e], [x + e, r0, z - e], [x - e, r0, z - e], [x - e, r0, z + e]];
  for (let i = 0; i < 4; i++) { const a = k[i], b = k[(i + 1) % 4]; D.quad(a, b, tip, tip, i % 2 ? RED : 0xc23a28); D.quad(b, a, [x, r1 - 0.05, z], [x, r1 - 0.05, z], 0x8f2c1e); D.beam(a, b, 0.05, 0xb63322); }
  D.ball(x, r1 + 0.05, z, 0.09, 0.09, 0.09, 12, YELLOW, M.GLOSS);
  // Steps.
  const run = 2.65, sx0 = x - q - 0.06 - run, f = h(sx0, z);
  B.stairs(sx0, f, z, x - q - 0.06, H, z, 0.84, STEEL, 0, C.PLATFORM);
  for (const s of [1, -1]) B.rail(sx0 + 0.1, f + 0.05, z + s * 0.46, x - q, H, z + s * 0.46, 0.9, BLUE);
  // Chute: bed, sides and rounded rims.
  const cx = (i: number) => x + q + CHUTE[i][0], cy = (i: number) => g0 + CHUTE[i][1], hw = 0.26, up = 0.17;
  for (let i = 0; i + 1 < CHUTE.length; i++) {
    const [ax, ay, bx, by] = [cx(i), cy(i), cx(i + 1), cy(i + 1)];
    T.quad([ax, ay, z + hw], [bx, by, z + hw], [bx, by, z - hw], [ax, ay, z - hw], YELLOW, M.GLOSS);
    for (const s of [1, -1]) T.quad([ax, ay, z + s * hw], [bx, by, z + s * hw], [bx, by + up, z + s * (hw + 0.035)], [ax, ay + up, z + s * (hw + 0.035)], 0xe3a527, M.GLOSS);
    B.floors.quad(B.world(ax, ay, z - hw), B.world(bx, by, z - hw), B.world(bx, by, z + hw), B.world(ax, ay, z + hw), 0.05, C.PLATFORM);
  }
  for (const s of [1, -1]) D.tube(CHUTE.map((_, i) => [cx(i), cy(i) + up, z + s * (hw + 0.035)]), CHUTE.map(() => 0.024), 7, 0xe3a527, M.GLOSS);
  for (const i of [4, 9]) { const px = cx(i), e2 = h(px, z); for (const s of [1, -1]) D.cyl(px, z + s * 0.2, e2 - 0.1, cy(i), 0.028, 0.028, 8, BLUE, M.GLOSS); D.box(px, cy(i) - 0.03, z, 0.05, 0.05, 0.5, BLUE); }
}

/** Board across x at depth z, with a round window in it. */
function panelWithHole(D: Shape, x0: number, x1: number, y0: number, y1: number, z: number, color: number) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + 0.05, r = 0.17, n = 20, t = 0.02;
  const rim = (a: number): [number, number] => { const c = Math.cos(a), s = Math.sin(a), k = Math.min(c > 0 ? (x1 - cx) / c : c < 0 ? (x0 - cx) / c : 9, s > 0 ? (y1 - cy) / s : s < 0 ? (y0 - cy) / s : 9); return [cx + c * k, cy + s * k]; };
  // Corners have to be among the directions, or the board would lose them.
  const A = [...Array.from({ length: n }, (_, i) => (i / n) * 2 * Math.PI - Math.PI), ...[[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => Math.atan2(y - cy, x - cx))].sort((p, q) => p - q);
  for (let i = 0; i < A.length; i++) {
    const a = A[i], b = i + 1 < A.length ? A[i + 1] : A[0] + 2 * Math.PI, [ox, oy] = rim(a), [px, py] = rim(b), ia = [cx + Math.cos(a) * r, cy + Math.sin(a) * r], ib = [cx + Math.cos(b) * r, cy + Math.sin(b) * r];
    if (b - a < 1e-6) continue;
    D.quad([ia[0], ia[1], z + t], [ox, oy, z + t], [px, py, z + t], [ib[0], ib[1], z + t], color); D.quad([ib[0], ib[1], z - t], [px, py, z - t], [ox, oy, z - t], [ia[0], ia[1], z - t], color);
    D.quad([ib[0], ib[1], z + t], [ib[0], ib[1], z - t], [ia[0], ia[1], z - t], [ia[0], ia[1], z + t], 0xf3f1ea); D.quad([ox, oy, z + t], [ox, oy, z - t], [px, py, z - t], [px, py, z + t], color);
  }
}

/** Down the chute in about two seconds. */
function slide(g: Game, x0: number, y0: number, z: number) {
  const P = g.player, down = -Math.PI / 2;
  let d = 0.05, v = 0.9, t = 0;
  audio.play('mount');
  const at = () => { const [u, h, p] = along(d); P.x = x0 + u; P.z = z; P.y = y0 + h; P.eyeY = P.y + 0.82; P.vx = P.vy = P.vz = 0; P.grounded = true; P.swimming = false; return p; };
  const off = (x: number, zz: number) => { g.act = null; P.x = x; P.z = zz; P.vx = v * 0.5; P.vy = P.vz = 0; P.grounded = false; };
  at();
  g.act = {
    title: 'Slide', keys: [key('KeyE', 'E', 'Get off')],
    update(dt) {
      t += dt;
      let q = (down - P.yaw) % (Math.PI * 2);
      if (q > Math.PI) q -= Math.PI * 2; else if (q < -Math.PI) q += Math.PI * 2;
      if (t < 0.5) { P.yaw += q * (1 - Math.exp(-11 * dt)); P.pitch += (-0.3 - P.pitch) * (1 - Math.exp(-8 * dt)); }
      if (g.input.hit('KeyE')) { g.input.eat('KeyE'); off(P.x, z + 0.85); return; }
      const [, , p] = along(d);
      v = Math.max(0.5, v + (-9.8 * Math.sin(p) - (d > LONG - 1 ? 4.2 : 1.9)) * dt);
      const was = d;
      d += v * dt;
      if (was < 0.6 && d >= 0.6) audio.hiss(500, 0.6, 0.09, 1.1, 0, 0.25, 'bandpass', 1500);
      if (d >= LONG) { d = LONG; at(); off(P.x + 0.55, z); audio.play('land', 0.5); return; }
      at();
    },
    // From outside the tower would be in the way, so watch from the side.
    view(_dt, cam) {
      if (g.first) return false;
      const [u, h] = along(d), cx = x0 + 1.6 + u * 0.45, cy = y0 + 2.1, cz = z + 4.4;
      cam.position.set(cx, cy, cz);
      cam.rotation.set(Math.atan2(y0 + h + 0.5 - cy, Math.hypot(x0 + u - cx, 4.4)), Math.atan2(cx - x0 - u, 4.4), 0);
      return true;
    },
    pose(dt) {
      const [u, h, p] = along(d), R = g.avatar.root;
      R.position.set(x0 + u - 0.12, y0 + h, z); R.rotation.set(0, 0, p);
      g.avatar.update(dt, 'ride', 0, { pose: SLIDING });
    },
  };
}
const SLIDING: Pose = { hip: [0, 0.11, 0], lean: -0.3, hands: [[0.12, 0.34, 0.3], [0.12, 0.34, -0.3]], feet: [[0.8, 0.02 + ANKLE, 0.09], [0.78, 0.02 + ANKLE, -0.09]], toe: [0.9, 0.9], look: 0.3 };

/** A seat on two chains that behaves like a pendulum, with or without someone on it. */
class Swing {
  readonly o = new THREE.Group();
  /** Angle from hanging straight, positive toward -z, and how fast it changes. */
  private q = 0; private w = 0;
  private busy = false;
  private clock = Math.random() * 10;

  constructor(private x: number, private y: number, private z: number) {
    const S = new Shape(), l = SWINGS.l, n = 6;
    for (const s of [1, -1]) S.beam([s * 0.26, 0, 0], [s * 0.225, -l + 0.12, 0], 0.017, STEEL, M.GLOSS);
    for (const s of [1, -1]) S.beam([s * 0.225, -l + 0.13, 0], [s * 0.22, -l + 0.005, 0], 0.035, DARK);
    for (let i = 0; i < n; i++) { const f = (k: number) => { const u = (k / n) * 2 - 1; return [u * 0.225, -l - 0.05 * (1 - u * u)]; }, [ax, ay] = f(i), [bx, by] = f(i + 1); S.quad([ax, ay, 0.085], [bx, by, 0.085], [bx, by, -0.085], [ax, ay, -0.085], 0x24282b); S.quad([bx, by - 0.02, 0.085], [ax, ay - 0.02, 0.085], [ax, ay - 0.02, -0.085], [bx, by - 0.02, -0.085], 0x24282b); for (const s of [1, -1]) { const c = [[ax, ay - 0.02, s * 0.085], [bx, by - 0.02, s * 0.085], [bx, by, s * 0.085], [ax, ay, s * 0.085]]; if (s < 0) c.reverse(); S.quad(c[0], c[1], c[2], c[3], 0x3a4045); } }
    this.o.add(solid(S));
  }
  /** Hang it at a point of the parent, `base` being the parent's height. */
  hang(px: number, py: number, pz: number) { this.o.position.set(px, py, pz); return this; }

  /** World position of the seat. */
  at(): [number, number, number] { return [this.x, this.y - Math.cos(this.q) * SWINGS.l, this.z - Math.sin(this.q) * SWINGS.l]; }

  rest(dt: number, g: Game) {
    if (!this.busy) {
      this.clock += dt;
      const wind = Math.hypot(...g.stage.conditions.wind);
      this.step(dt, Math.sin(this.clock * 1.9) * Math.min(0.32, wind * 0.022), 0.35);
    }
    this.o.rotation.x = this.q;
  }
  private step(dt: number, push: number, drag: number) { const n = Math.max(1, Math.ceil(dt / 0.01)); for (let i = 0; i < n; i++) { this.w += (-(9.8 / SWINGS.l) * Math.sin(this.q) - drag * this.w + push) * (dt / n); this.q += this.w * (dt / n); } }

  ride(g: Game) {
    const P = g.player, dir = Math.cos(P.yaw) >= 0 ? 1 : -1, face = dir > 0 ? 0 : Math.PI, L = SWINGS.l;
    let creak = 0, legs = 0;
    this.busy = true;
    audio.play('mount');
    if (Math.abs(this.w) < 0.4) this.w = 0.55 * dir;
    const sit = () => { const e = L - 0.78; P.x = this.x; P.z = this.z - Math.sin(this.q) * e; P.eyeY = this.y - Math.cos(this.q) * e; P.y = P.eyeY - 1.66; P.vx = P.vy = P.vz = 0; P.grounded = false; P.swimming = false; };
    const free = () => { this.busy = false; };
    P.yaw = face;
    sit();
    g.act = {
      title: 'Swing', keys: [key('Space', 'Space', 'Pump'), key('KeyE', 'E', 'Hop off')],
      update: (dt) => {
        const pump = g.input.held('Space', 'KeyW', 'ArrowUp') || g.input.stick[1] > 0.4, was = this.w;
        // Leaning only helps along with the motion, as on a real one, and gets nobody higher than about 65 degrees.
        this.step(dt, pump && Math.abs(this.q) < 0.8 ? Math.sign(this.w) * 0.5 : 0, 0.08 + Math.max(0, Math.abs(this.q) - 0.9) * 10);
        legs += ((this.w * dir > 0 ? 1 : -1) * Math.min(1, Math.abs(this.w) / 1.2) - legs) * (1 - Math.exp(-5 * dt));
        if (was * this.w < 0 && (creak = 1 - creak)) audio.tone(520 + Math.random() * 80, 0.014 + 0.02 * Math.min(1, Math.abs(this.q)), 0.22, 'triangle', 0, 0.05, 700);
        if (g.input.hit('KeyE')) {
          g.input.eat('KeyE');
          const v = this.w * L, [, sy, sz] = this.at();
          g.act = null;
          free();
          P.z = sz; P.y = Math.max(sy - 0.45, g.world.surface(this.x, sz).y); P.eyeY = Math.min(P.eyeY, P.y + 1.9);
          P.vx = 0; P.vz = -v * Math.cos(this.q); P.vy = Math.max(0, v * Math.sin(this.q)) + (Math.abs(v) > 1.5 ? 1.2 : 0); P.grounded = false;
          if (Math.abs(v) < 0.8) P.z -= dir * 0.45;
          return;
        }
        sit();
      },
      pose: (dt) => {
        const R = g.avatar.root, [sx, sy, sz] = this.at();
        R.position.set(sx, sy, sz); R.rotation.set(0, face + Math.PI / 2, dir * this.q);
        const f = legs;
        g.avatar.update(dt, 'ride', 0, { pose: { hip: [0.01, 0.09, 0], lean: -0.2 * f - 0.05, look: 0.1, hands: [[0.01, 0.31, 0.25], [0.01, 0.31, -0.25]], bar: [[0, 1, 0], [0, 1, 0]], seat: true, feet: [[0.5 + 0.2 * f, -0.2 + 0.18 * f, 0.09], [0.48 + 0.2 * f, -0.2 + 0.18 * f, -0.09]], toe: [0.3 * f, 0.3 * f], bend: [[-1, -0.35, 0.35], [-1, -0.35, -0.35]] } });
      },
      cancel: free,
    };
  }
}

/** Frame with three seats. */
function swings(B: Builder, h: Rise): Swing[] {
  const D = B.draw, { x, z, gap, top } = SWINGS, hw = 2.75, g0 = h(x, z), y = g0 + top;
  D.tube([[x - hw - 0.12, y, z], [x + hw + 0.12, y, z]], [0.05, 0.05], 10, GREEN, M.GLOSS);
  for (const s of [1, -1]) {
    for (const k of [1, -1]) { const fx = x + s * (hw + 0.06), fz = z + k * 1.15, e = h(fx, fz); D.tube([[fx, e - 0.1, fz], [x + s * hw, y, z + k * 0.02]], [0.045, 0.045], 9, GREEN, M.GLOSS); B.post(fx, fz - k * 0.12, 0.09, e - 0.3, e + 0.6); B.post(fx, fz - k * 0.5, 0.06, e - 0.3, e + 1.4); }
    D.tube([[x + s * (hw + 0.035), g0 + 1.15, z + 0.6], [x + s * (hw + 0.035), g0 + 1.15, z - 0.6]], [0.03, 0.03], 8, GREEN, M.GLOSS);
    B.fence(x + s * (hw + 0.03), z - 0.6, x + s * (hw + 0.03), z + 0.6, g0 - 0.3, g0 + 2.2);
  }
  // Worn spots under the seats.
  return [-1, 0, 1].map((i) => {
    const sx = x + i * gap;
    for (const s of [1, -1]) D.tube([[sx + s * 0.26 - 0.02, y - 0.03, z], [sx + s * 0.26 + 0.02, y - 0.03, z]], [0.062, 0.062], 9, DARK);
    return new Swing(B.x + sx, B.y + y - 0.05, B.z + z).hang(sx, y - 0.05, z);
  });
}

/** Half a geodesic ball of pipes. The faces carry whoever climbs it. */
function dome(B: Builder, h: Rise) {
  const D = B.draw, { x, z } = DOME, node = (r: number, y: number, a: number) => { const u = x + Math.cos(a) * r, v = z + Math.sin(a) * r; return [u, h(x, z) + y, v]; };
  const base = Array.from({ length: 10 }, (_, i) => { const n = node(2.55, 0, i * 0.62832); n[1] = h(n[0], n[2]) - 0.03; return n; }), r1 = Array.from({ length: 10 }, (_, i) => node(2.1, 1.08, (i + 0.5) * 0.62832)), r2 = Array.from({ length: 5 }, (_, i) => node(1.2, 1.83, (i * 2 + 1) * 0.62832)), tip = node(0, 2.15, 0);
  const bar = (a: number[], b: number[], c: number) => D.tube([a, b], [0.021, 0.021], 7, c, M.GLOSS), face = (a: number[], b: number[], c: number[]) => { const w = (p: number[]) => B.world(p[0], p[1] + 0.02, p[2]); B.floors.tri3(w(a), w(b), w(c), 0.06, C.PLATFORM); };
  for (let i = 0; i < 10; i++) {
    const j = (i + 1) % 10, p = (i + 9) % 10;
    bar(base[i], base[j], BLUE); bar(base[i], r1[i], YELLOW); bar(base[i], r1[p], YELLOW); bar(r1[i], r1[j], RED);
    face(base[i], base[j], r1[i]); face(base[j], r1[j], r1[i]);
    D.ball(r1[i][0], r1[i][1], r1[i][2], 0.045, 0.045, 0.045, 8, DARK, M.GLOSS); D.ball(base[i][0], base[i][1] + 0.03, base[i][2], 0.05, 0.05, 0.05, 8, DARK, M.GLOSS);
  }
  for (let j = 0; j < 5; j++) {
    const k = (j + 1) % 5, a = r1[2 * j], b = r1[2 * j + 1], c = r1[(2 * j + 2) % 10];
    bar(a, r2[j], BLUE); bar(b, r2[j], BLUE); bar(b, r2[k], YELLOW); bar(c, r2[j === 4 ? 0 : k], BLUE); bar(r2[j], r2[k], RED); bar(r2[j], tip, YELLOW);
    face(a, b, r2[j]); face(b, c, r2[k]); face(b, r2[k], r2[j]); face(r2[j], r2[k], tip);
    D.ball(r2[j][0], r2[j][1], r2[j][2], 0.045, 0.045, 0.045, 8, DARK, M.GLOSS);
  }
  D.ball(tip[0], tip[1], tip[2], 0.05, 0.05, 0.05, 8, DARK, M.GLOSS);
}

/** On the paved edge, looking at the slide. */
function bench(B: Builder, h: Rise) {
  const D = B.draw, { x, z } = BENCH, e = h(x, z);
  for (const k of [-0.15, 0, 0.15]) D.box(x + k, e + 0.39, z, 0.13, 0.04, 1.8, 0xa37a50, M.BOARDS);
  for (const k of [0.56, 0.72]) D.box(x + 0.245 + (k - 0.56) * 0.12, e + k + 0.02, z, 0.035, 0.12, 1.8, 0xa37a50, M.BOARDS);
  for (const s of [-0.66, 0.66]) { D.box(x - 0.14, e + 0.18, z + s, 0.05, 0.38, 0.06, DARK); D.beam([x + 0.2, e - 0.02, z + s], [x + 0.27, e + 0.82, z + s], 0.055, DARK); D.box(x + 0.02, e + 0.35, z + s, 0.4, 0.045, 0.06, DARK); }
  B.block([[x - 0.2, z - 0.9], [x + 0.28, z - 0.9], [x + 0.28, z + 0.9], [x - 0.2, z + 0.9]], e - 0.3, e + 0.42);
}

/** Three buckets, each just big enough to hide the next. */
function buckets(h: Rise) {
  const SIZE: [number, number, number][] = [[0.3, 0.165, RED], [0.215, 0.12, BLUE], [0.14, 0.082, YELLOW]], { x, z } = BUCKET;
  const groups = SIZE.map(([H, r, c]) => {
    // Drawn upside down: the open end is at y = 0.
    const S = new Shape(), n = 18, w = r * 0.76;
    S.cyl(0, 0, 0.012, H, r, w, n, c, M.GLOSS); S.tube(Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * 6.2832) * r, 0.012, Math.sin((i / n) * 6.2832) * r]), Array(n + 1).fill(0.0115), 6, c, M.GLOSS, false);
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, k = r - 0.008, q = w - 0.008; S.quad([Math.cos(a) * k, 0.01, Math.sin(a) * k], [Math.cos(b) * k, 0.01, Math.sin(b) * k], [Math.cos(b) * q, H - 0.012, Math.sin(b) * q], [Math.cos(a) * q, H - 0.012, Math.sin(a) * q], dim(c)); S.quad([0, H - 0.013, 0], [Math.cos(a) * q, H - 0.013, Math.sin(a) * q], [Math.cos(b) * q, H - 0.013, Math.sin(b) * q], [0, H - 0.013, 0], dim(c)); }
    // Handle, hanging down one side.
    S.tube(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI; return [Math.sin(a) * r * 1.12, 0.03 + Math.sin(a) * H * 0.55, Math.cos(a) * (r + 0.004)]; }), Array(11).fill(0.0055), 5, 0xe8e6de);
    const o = new THREE.Group();
    o.rotation.order = 'YXZ';
    o.add(solid(S));
    return o;
  });
  const down = h(x, z), spot = SIZE.map(([, r], i): [number, number] => [x + 0.52 + i * 0.05, z - 0.05 + [0, 0.46, 0.82][i] - r * 0]);
  /** Where bucket i is, `t` of the way from hiding something to standing beside it, right side up. */
  const lift = (i: number, t: number) => {
    const o = groups[i], [H] = SIZE[i], e = t * t * (3 - 2 * t), [u, v] = spot[i];
    o.position.set(x + (u - x) * e, down + (h(u, v) + H - down) * e + Math.sin(Math.PI * Math.min(1, t * 1.02)) * 0.42, z + (v - z) * e);
    o.rotation.set(0, i * 1.3, -Math.PI * e);
  };
  return { groups, lift, reset: (step: number) => groups.forEach((_, i) => lift(i, i < step ? 1 : 0)) };
}
const dim = (c: number) => [16, 8, 0].reduce((o, s) => o | (Math.round(((c >> s) & 255) * 0.62) << s), 0);
