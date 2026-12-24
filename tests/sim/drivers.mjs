// Land vehicles and aircraft: called anywhere, driven into whatever is there, left, taken again, and then driven away as a person would do it.
import { keys } from './afloat.mjs';
import { VEHICLES } from '../../src/game/vehicles';

export const WHEELS = VEHICLES.filter((d) => d.kind === 'ground' || d.kind === 'hover').map((d) => d.id), WINGS = VEHICLES.filter((d) => d.kind === 'air').map((d) => d.id);
const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Throttle down with an unsteady hand for some seconds. */
export function rush(s, rnd, seconds) {
  let side = 0;
  for (let t = 0; t < seconds && s.garage.riding; t += 0.2) { if (rnd() < 0.3) side = rnd() < 0.34 ? 0 : rnd() < 0.5 ? 1 : -1; keys(s, 'KeyW', 'ShiftLeft', ...(side ? [side > 0 ? 'KeyA' : 'KeyD'] : [])); s.run(0.2); }
  keys(s);
}

/** Does the throttle move it, forward or back, within four seconds and a half each? That is long enough to notice that it is wedged, and to turn on the spot. Gives the seconds until it had moved a metre, or null. */
export function budge(s) {
  const G = s.garage, v = G.current;
  let t = 0;
  for (const k of ['KeyW', 'KeyS']) {
    const x = v.x, z = v.z; let ok = false;
    keys(s, k); s.run(4.5, () => { t += 1 / 60; return (ok = G.current !== v || !G.riding || Math.hypot(v.x - x, v.z - z) > 1); }); keys(s);
    if (ok) return t;
  }
  return null;
}

/** Drive to where one gets some 28 m away on the shortest way that is wide enough, with throttle, brake and wheel: a turn in three moves where it is tight. `shut` when no such way exists. */
export function home(s, rnd, limit = 75) {
  const G = s.garage, v = G.current, W = s.world, d = v.def, x0 = v.x, z0 = v.z, K = (i, j) => i * 4096 + j, i0 = Math.round(x0), j0 = Math.round(z0), from = new Map([[K(0, 0), -1]]), q = [[0, 0, v.y]];
  let end = null;
  for (let h = 0; h < q.length && !end; h++) {
    const [i, j, y] = q[h];
    if (Math.hypot(i, j) > 28) { end = h; break; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = K(i + a, j + b); if (from.has(k)) continue; from.set(k, h);
      const x = i0 + i + a, z = j0 + j + b, f = W.floor(x, z, y + d.step), w = W.surface(x, z), e = f.kind === 'water' ? w.y : f.y;
      if ((f.kind === 'water' && d.kind !== 'hover') || !W.inPlay(x, z) || (!w.water && w.y > y + d.step + 0.05) || W.ceiling(x, z, Math.max(e, y - 1) + 0.6) < e + d.h) continue;
      const c = W.collision.resolve(x, z, e, e + d.h, d.r, d.step * 0.9); if (c.hx || c.hz) { if (Math.hypot(i + a, j + b) > d.r + 0.5) continue; }
      q.push([i + a, j + b, e]);
    }
  }
  if (!end) return { shut: true, ok: false, t: 0, still: 0, eased: 0 };
  const path = []; for (let h = end; h >= 0; h = from.get(K(q[h][0], q[h][1]))) path.unshift([i0 + q[h][0], j0 + q[h][1]]);
  const look = Math.max(4, Math.max(...d.off) + 3.5);
  let t = 0, still = 0, worst = 0, eased = 0, back = 0, on = 0, turn = 1, mark = [v.x, v.z, v.yaw], most = 0, since = 0, wild = 0, play = [];
  while (t < limit) {
    if (!G.riding || G.current !== v) { keys(s); return { ok: true, t, still: worst, eased, gone: true }; }
    let n = 0, nd = 1e9; path.forEach(([x, z], i) => { const e = Math.hypot(x - v.x, z - v.z); if (e < nd) { nd = e; n = i; } });
    if (n > path.length - 4 || Math.hypot(v.x - x0, v.z - z0) > 24) { keys(s); return { ok: true, t, still: worst, eased }; }
    // No headway for a while: something else for a moment, as anybody would.
    if (n > most) { most = n; since = 0; } else if ((since += 0.1) > 4 && wild <= 0) { wild = 2.4; since = 0; play = [rnd() < 0.5 ? 'KeyW' : 'KeyS', ['KeyA', 'KeyD', ''][Math.floor(rnd() * 3)]]; }
    const to = path[Math.min(path.length - 1, n + Math.round(look))], e = norm(Math.atan2(v.x - to[0], v.z - to[1]) - v.yaw), k = [];
    if (wild > 0) { wild -= 0.1; k.push(...play.filter(Boolean)); } else if (back > 0) { back -= 0.1; on = 0; if (still > 1.2) back = 0; k.push('KeyS'); if (Math.abs(e) > 0.1) k.push(turn > 0 ? 'KeyD' : 'KeyA'); } else {
      if (Math.abs(e) > 0.08) k.push(e > 0 ? 'KeyA' : 'KeyD');
      if (v.speed < (Math.abs(e) > 0.5 ? 3 : 6)) k.push('KeyW');
      on += 0.1;
      if (on > 1 && ((Math.abs(e) > 1.4 && still > 0.2) || still > 0.7)) { back = 1.6; turn = Math.sign(e) || 1; }
    }
    keys(s, ...k); s.run(0.1); t += 0.1; if (v.adrift) eased += 0.1;
    if (Math.hypot(v.x - mark[0], v.z - mark[1]) > 0.8 || Math.abs(norm(v.yaw - mark[2])) > 0.35) { mark = [v.x, v.z, v.yaw]; still = 0; } else worst = Math.max(worst, still += 0.1);
  }
  keys(s);
  return { ok: false, t, still: worst, eased, at: [v.x, v.y, v.z, v.yaw] };
}
