import { audio } from '../../../core/audio';
import { key } from '../../../core/input';
import { Rest } from '../../../anim/rest';
import { ANKLE, type Pose } from '../../../game/avatar';
import type { Game } from '../../../game/game';
import { EYE } from '../../../player/player';
import type { Carry } from '../../wieners/food';
import { dugoutAt, dugoutLength } from '../field';
import { BLOCKS, TOP, boardAt } from '../outfield';
import { BOARD, DUGOUTS, HOME, TIERS, locate, type P2 } from '../plan';
import { pieces, rowY, seat, seatsIn } from '../seats';
import { bench, free, frontOf } from './crowd';

/** Any seat in the park: in the stands, on the bleachers, on the bench of a dugout. Sit, look around, get up again. */
interface Spot { x: number; /** Floor in front of it. */ y: number; z: number; yaw: number; /** Metres from the middle of the seat to where one stands in front of it. */ step?: number; /** Metres higher than on an ordinary seat. */ up?: number }
const { hypot, abs, floor, round, min, max, atan2 } = Math;
const POSE: Pose = { hip: [-0.02, 0.52, 0], lean: -0.06, twist: 0, look: 0.03, hands: [[0.27, 0.575, 0.14], [0.27, 0.575, -0.14]], feet: [[0.36, ANKLE, 0.12], [0.36, ANKLE, -0.12]], toe: [0, 0], bend: [[-1, -0.3, 0.6], [-1, -0.3, -0.6]], palm: [[0, -1, 0], [0, -1, 0]], tips: [[1, -0.12, -0.12], [1, -0.12, 0.12]], seat: true };

/** The seat closest to somebody who stands at x, y, z, within reach. */
export function seatNear(x: number, y: number, z: number): Spot | null {
  let best: Spot | null = null, d = 0.95;
  const take = (s: Spot, [a, b]: P2 = [s.x, s.z]) => { const e = hypot(a - x, b - z); if (e < d && abs(s.y - y) < 0.4) { d = e; best = s; } };
  const { k, s } = locate(x, z);
  if (s > -25 && s < 18 && k > -1 && k < 53) for (const t of TIERS) {
    const i = floor((s - t.s0) / t.tread);
    if (i < 0 || i >= t.rows || abs(rowY(t, i, k) - y) > 0.4) continue;
    for (const p of pieces(t, i)) if (k > p[0] - 0.25 && k < p[1] + 0.25) { const n = seatsIn(t, i, p); take(seat(t, i, p, min(n - 1, max(0, round(((k - p[0]) / (p[1] - p[0])) * n - 0.5))))); }
  }
  if (hypot(x - HOME.x, z - HOME.z) > 100) {
    for (const b of BLOCKS) { const row = round((y - b.y0) / b.rise); if (row >= 0 && row < b.rows) for (let e = 0.45, L = frontOf(b); e < L; e += 0.5) if (free(b, e, row)) take({ ...bench(b, e, row), step: 0.33 }); }
    // Under the scoreboard the benches run straight.
    const dx = x - BOARD.x, dz = z - BOARD.z, e = dx * BOARD.nz - dz * BOARD.nx, deep = (TOP.p0 - TOP.p1) / TOP.rows, row = round((y - TOP.y0) / TOP.rise);
    if (row >= 0 && row < TOP.rows && [[-TOP.half + 0.5, -5], [-3.2, 3.2], [5, TOP.half - 0.5]].some(([a, b]) => e > a - 0.3 && e < b + 0.3)) { const q = boardAt(e, TOP.p0 - (row + 1) * deep + 0.24); take({ x: q[0], y: TOP.y0 + row * TOP.rise, z: q[1], yaw: atan2(-BOARD.nx, -BOARD.nz), step: 0.33 }); }
  }
  // In a dugout one sits on the back of the bench with the feet on it, or there would be nothing to see but the wall.
  for (const u of DUGOUTS) if (abs(y - u.floor) < 0.3) for (let a = 1.2, L = dugoutLength(u); a < L - 1; a += 0.55) { const p = dugoutAt(u, a, u.depth - 0.33); take({ x: p[0], y: u.floor, z: p[1], yaw: atan2(u.n[0], u.n[1]), step: 0.88, up: 0.5 }, dugoutAt(u, a, u.depth - 0.64)); }
  return best;
}

/** In third person the camera sits this much higher than the head, and looks down this much more than the player. */
const OVER = 0.62, DOWN = 0.24;

export class Seats {
  private near: Spot | null = null; private look = 0;
  /** `taken` says whether somebody sits there already. */
  constructor(private g: Game, private taken: (x: number, z: number) => boolean, private lunch: Carry) {}

  update(dt: number) {
    const { g } = this, P = g.player;
    if (g.act || !g.garage.walking || P.swimming || hypot(P.vx, P.vz) > 1.6) { this.near = null; return; }
    if ((this.look -= dt) <= 0) { this.look = 0.15; const s = seatNear(P.x, P.y, P.z); this.near = s && !this.taken(s.x, s.z) ? s : null; }
    const s = this.near;
    if (s) g.prompts.offer({ label: 'Take a seat', dist: 0.9 + hypot(s.x - P.x, s.z - P.z), act: () => this.sit(s) });
  }

  /** How far back the camera can go before a wall comes between it and whoever sits there. */
  private back(pitch: number) {
    const { player: P, world: W } = this.g, bx = Math.sin(P.yaw) * Math.cos(pitch), bz = Math.cos(P.yaw) * Math.cos(pitch), up = -Math.sin(pitch);
    for (let d = 2.7; d > 1; d -= 0.3) {
      let q = 0.3;
      while (q < 1 && !W.collision.blocked(P.x + bx * d * q, P.z + bz * d * q, P.eyeY + (OVER + up * d) * q - 0.05, P.eyeY + (OVER + up * d) * q + 0.05)) q += 0.12;
      if (q >= 1) return d;
    }
    return 1;
  }

  private sit(s: Spot) {
    const { g } = this, P = g.player, fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw), high = s.up ?? 0, x0 = P.x, z0 = P.z, yaw0 = P.yaw;
    const { lunch } = this, food = lunch.dish;
    let t = 0, fed = !food, sat = 0, down = false; const life = new Rest();
    this.near = null;
    P.autoRun = false; P.vx = P.vy = P.vz = 0;
    audio.play('creak', 0.25); audio.play('mount', 0.5);
    // Turn to the field while sitting down, the short way round.
    let turn = (s.yaw - yaw0) % (Math.PI * 2);
    if (turn > Math.PI) turn -= Math.PI * 2; else if (turn < -Math.PI) turn += Math.PI * 2;
    g.act = {
      title: 'Your seat', keys: [key('KeyE', 'E', 'Get up'), key('KeyV', 'V', 'View')], why: 'Get up first',
      update: (dt) => {
        const was = t, up = g.input.hit('KeyE');
        t = min(1, t + dt * 1.8);
        const k = t * t * (3 - 2 * t), a = was * was * (3 - 2 * was);
        P.yaw += turn * (k - a); P.pitch += (-0.04 - P.pitch) * (t < 1 ? 1 - Math.exp(-6 * dt) : 0);
        P.x = x0 + (s.x - x0) * k; P.z = z0 + (s.z - z0) * k; P.y = s.y; P.vx = P.vy = P.vz = 0; P.grounded = true;
        P.eyeY = s.y + EYE + (1.18 + high - EYE) * k;
        // Whoever has brought something eats it here.
        if (t >= 1) sat += dt;
        if (!fed && sat > 0.4 && lunch.eat(dt)) { fed = true; lunch.clear(); g.hud.say('Gone in three bites'); }
        if (!up && !(t >= 1 && (hypot(...g.input.move()) > 0.35 || g.input.hit('Space')))) return;
        g.input.eat('KeyE'); g.input.eat('Space');
        lunch.eating = null;
        // Back on both feet between the rows.
        const f = s.step ?? 0.18; P.x = s.x + fx * f; P.z = s.z + fz * f; P.eyeY = s.y + 1.3 + high * 0.5;
        g.act = null;
      },
      pose: (dt) => { const R = g.avatar.root; R.visible = g.first || !high; R.position.set(P.x, s.y + high * t * t * (3 - 2 * t), P.z); R.rotation.set(0, s.yaw + Math.PI / 2, 0); g.avatar.update(dt, 'ride', 0, { pose: fed || sat < 0.4 ? life.pose(dt, POSE, high ? 'still' : 'tight', null, g.first) : lunch.pose(sat - 0.4, 0.44) }); if (!down) { down = true; g.avatar.change(0.55); } }, // down at the speed of a person
      // From behind, at the usual height, one would see nothing but the backs of the next rows. In a dugout there is a wall behind, so there one always
      // looks through one's own eyes.
      view: (dt) => { if (g.first) return false; if (high) g.rig.first(P.x, P.eyeY, P.z, P.yaw, P.pitch); else g.rig.third(dt, P.x, P.eyeY + OVER, P.z, P.yaw, P.pitch - DOWN, this.back(P.pitch - DOWN)); return true; },
      cancel: () => { lunch.eating = null; },
    };
  }
}
