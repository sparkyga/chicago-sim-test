// Boats: where each of them can be, and drivers who ram the nearest wall at full speed, get off, get on again and then want to get away.
import { byId, Vehicle } from '../../src/game/vehicles';

export const GRID = 1.5;
const TURN = Math.PI * 2, norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** The water a boat of this kind can have its middle on, in a box: x0, z0, x1, z1. Everything in it must be loaded. */
export class Water {
  constructor(s, id, [x0, z0, x1, z1], grid = GRID) {
    Object.assign(this, { W: s.world, x0, z0, grid, nx: Math.ceil((x1 - x0) / grid), nz: Math.ceil((z1 - z0) / grid) });
    const v = new Vehicle(byId(id), s.world), W = s.world, d = v.def;
    this.free = new Uint8Array(this.nx * this.nz);
    for (let a = 0; a < this.free.length; a++) {
      const x = this.x(a), z = this.z(a);
      if (!W.classAt(x, z) || !W.surface(x, z).water || !(W.within ? W.within(x, z, 40) : W.inPlay(x, z)) || W.enclosed(x, z) || !v.afloat(x, z)) continue;
      const y = W.surface(x, z).y, p = W.collision.resolve(x, z, y - 0.4, y + d.h, d.r, 0);
      if (!p.hx && !p.hz) this.free[a] = 1;
    }
    v.dispose();
  }
  x(a) { return this.x0 + ((a % this.nx) + 0.5) * this.grid; }
  z(a) { return this.z0 + (Math.floor(a / this.nx) + 0.5) * this.grid; }
  cell(x, z) { const i = Math.floor((x - this.x0) / this.grid), j = Math.floor((z - this.z0) / this.grid); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i; }
  *next(a) { const i = a % this.nx; for (const [d, l] of [[1, 1], [-1, 1], [this.nx, 1], [-this.nx, 1], [this.nx + 1, 1.41], [this.nx - 1, 1.41], [1 - this.nx, 1.41], [-1 - this.nx, 1.41]]) { const b = a + d; if (b >= 0 && b < this.free.length && Math.abs((b % this.nx) - i) < 2) yield [b, l]; } }
  /** Metres by water from a place, first with room to spare on all sides, then through the narrows, as a careful skipper goes. */
  ways(from) {
    const D = new Float32Array(this.free.length).fill(1e9), q = [from]; D[from] = 0;
    const wide = (a) => this.free[a] && [...this.next(a)].every(([b]) => this.free[b]);
    for (const ok of [wide, (a) => this.free[a]]) for (let h = 0; h < q.length; h++) for (const [b, l] of this.next(q[h])) if (D[b] > 1e8 && ok(b)) { D[b] = D[q[h]] + l * this.grid; q.push(b); }
    return D;
  }
  /** Nearest place that is free, within r metres. */
  near(x, z, r = 9) { let b = -1, d = r; for (let v = -r; v <= r; v += this.grid) for (let u = -r; u <= r; u += this.grid) { const a = this.cell(x + u, z + v), e = Math.hypot(u, v); if (a >= 0 && this.free[a] && e < d) { d = e; b = a; } } return b; }
}

export const keys = (s, ...k) => { for (const c of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyC', 'Space', 'ShiftLeft']) s.input.set(c, k.includes(c)); };

/** Does she answer? A few seconds each of forward, back and the rudder alone, from where she lies: metres made with the better of the two, and the smaller of the turns to both sides. */
export function answers(s) {
  const v = s.garage.current, at = [v.x, v.z, v.yaw], put = () => { v.place(at[0], s.world.surface(at[0], at[1]).y, at[1], at[2]); v.grounded = true; v.age = 1; }, go = [], turns = [];
  for (const k of ['KeyW', 'KeyS']) { put(); keys(s, k); let far = 0; s.run(8, () => (far = Math.max(far, Math.hypot(v.x - at[0], v.z - at[1]))) > 3); go.push(far); }
  for (const k of ['KeyA', 'KeyD']) { put(); keys(s, k); let turn = 0; s.run(7, () => (turn = Math.max(turn, Math.abs(v.yaw - at[2]))) > 0.8); turns.push(turn); }
  keys(s); put();
  return { go: Math.max(...go), turn: Math.min(...turns) };
}

/** Drive the boat one is in by water to where `D` is zero, or until so many metres of the way are done. Careful, but with nothing a player does not have: throttle and rudder. */
export function sail(s, w, D, far = 1e9, limit = 60) {
  const v = s.garage.current, at = () => { const a = w.cell(v.x, v.z); return a >= 0 && D[a] < 1e8 ? a : w.near(v.x, v.z, 6); };
  let a0 = at(), t = 0, still = 0, worst = 0, mark = [v.x, v.z, v.yaw], eased = 0, turn = 0, best = 1e9, since = 0, back = 0, side = 1;
  const d0 = a0 < 0 ? 1e9 : D[a0];
  while (t < limit) {
    let a = at();
    if (a >= 0 && (D[a] < 7 || D[a] < d0 - far)) { keys(s); return { ok: true, t, still: worst, eased }; }
    // No headway for a while: back out and turn, as anybody would. The grid is coarse and may lead over the tip of a dock.
    if (a >= 0 && D[a] < best - 2) { best = D[a]; since = 0; } else if ((since += 0.1) > 8 && back <= 0) { back = 2.5; since = 0; side = -side; }
    if (back > 0) { back -= 0.1; keys(s, 'KeyS', side > 0 ? 'KeyA' : 'KeyD'); s.run(0.1); t += 0.1; continue; }
    // Look some 9 m down the way.
    for (let k = 0; k < 9 / w.grid && a >= 0; k++) { let b = a; for (const [c] of w.next(a)) if (D[c] < D[b]) b = c; if (b === a) break; a = b; }
    const e = a < 0 ? 0 : norm(Math.atan2(v.x - w.x(a), v.z - w.z(a)) - v.yaw), k = [];
    if (Math.abs(e) < 0.6) turn = 0; else if (!turn || Math.abs(e) < 2) turn = Math.sign(e); // once round, not to and fro
    if (turn ? turn > 0 : e > 0.12) k.push('KeyA'); else if (turn ? turn < 0 : e < -0.12) k.push('KeyD');
    if (Math.abs(e) < 0.9 && v.speed < (Math.abs(e) > 0.35 ? 2.5 : 7)) k.push('KeyW');
    if (Math.abs(e) > 0.9 && v.speed > 1.5) k.push('KeyS');
    keys(s, ...k); s.run(0.1); t += 0.1;
    if (v.adrift) eased += 0.1;
    if (Math.hypot(v.x - mark[0], v.z - mark[1]) > 1 || Math.abs(norm(v.yaw - mark[2])) > 0.4) { mark = [v.x, v.z, v.yaw]; still = 0; } else worst = Math.max(worst, still += 0.1);
  }
  keys(s);
  { const a = at(); return { ok: false, t, still: worst, eased, at: [v.x, v.z], left: a < 0 ? -1 : D[a] }; }
}

/** Throttle down, straight at whatever is nearest, with a hand that is not steady. */
export function ram(s, rnd, seconds = 4) {
  const v = s.garage.current, W = s.world;
  let best = 1e9, yaw = rnd() * TURN;
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TURN; for (let r = 2; r < 45; r += 1) { const x = v.x - Math.sin(a) * r, z = v.z - Math.cos(a) * r; if (!v.afloat(x, z) || W.collision.blocked(x, z, v.y, v.y + 1)) { if (r < best) { best = r; yaw = a; } break; } } }
  yaw += (rnd() - 0.5) * 1.2;
  for (let t = 0; t < seconds; t += 0.1) { const e = norm(yaw - v.yaw), k = ['KeyW']; if (Math.abs(e) < 0.5) k.push('ShiftLeft'); if (e > 0.1) k.push('KeyA'); if (e < -0.1) k.push('KeyD'); keys(s, ...k); s.run(0.1); }
  keys(s);
}

/** Get off. Says what one stands on, and whether there would have been something dry closer than an arm and a step from the side of the boat. */
export function off(s) {
  const G = s.garage, v = G.current, P = s.player, W = s.world, d = v.def;
  let dry = null;
  for (let u = -3.6; u <= 3.6 && !dry; u += 0.3) for (let r = 0; r <= 1; r += 0.25) for (const k of [1, -1]) {
    const f = Math.max(-1, Math.min(1, u / 3.6)) * (Math.max(...d.off) + d.r), [x, z] = v.forward(f, k * (d.r + 0.4 + r));
    // Dry ground with a little room on it: a strip a few centimetres wide in front of a wall does not count.
    const stand = (a, b) => { const q = W.floor(a, b, v.y + 1.4); if (q.kind === 'water' || Math.abs(q.y - v.y) >= 1.4 || W.surface(a, b).water || !W.inPlay(a, b) || W.enclosed(a, b)) return false; const p = W.collision.resolve(a, b, q.y, q.y + 1.8, 0.37, 0.5); return !p.hx && !p.hz && W.ceiling(a, b, q.y + 0.5) > q.y + 1.8; };
    if (stand(x, z) && [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].filter(([a, b]) => stand(x + a, z + b)).length > 1) { dry = [x, z]; break; }
  }
  const left = G.leave();
  s.run(0.3);
  return { left, dry, on: left ? (P.swimming || W.floor(P.x, P.z, P.y + 0.3).kind === 'water' ? 'water' : 'land') : 'boat' };
}
