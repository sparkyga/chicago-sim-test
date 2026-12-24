// The real player and the real boats all over the harbors.   harbor-sweep.mjs belmont|diversey swim|boat|dock [step m]
import { boot, dice, pause } from '@/tests/sim/boot.mjs';
import { BELMONT, DIVERSEY } from '@/src/landmarks/exteriors/harbors';
import { C } from '@/src/world/classes';
let past = 0; const [where, what, step = 12] = process.argv.slice(2), s = await boot({ radius: 200, settings: { life: 0 }, save: { xp: 99999 } }), { world: W, player: P, garage: G, input } = s, rnd = dice(5), bel = where === 'belmont';
const box = bel ? [820, -2930, 1290, -2440] : [1220, -1440, 1540, -740], bad = []; let n = 0; const T0 = Date.now(), f = (v) => v.toFixed(1);
const load = async (x, z) => { await s.put(x, z); };
const keys = (...k) => { for (const c of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft']) input.set(c, k.includes(c)); };
const cells = []; for (let z = box[1]; z < box[3]; z += +step) for (let x = box[0]; x < box[2]; x += +step) cells.push([x + rnd() * step, z + rnd() * step]);
// The way along open water to a goal, on a grid, for boats: a field of distances from the open.
if (what === 'swim') for (const [x, z] of cells) {
  if (W.chunkAt(x, z) === undefined || Math.hypot(P.x - x, P.z - z) > 60) await load(x, z);
  const c = W.surface(x, z); if (!c.water) continue;
  let a = null, r = 1; for (; r < 9 && a === null; r += 0.5) for (let i = 0; i < 16; i++) if (!W.surface(x + Math.cos(i * 0.3927) * r, z + Math.sin(i * 0.3927) * r).water) { a = i * 0.3927; break; }
  if (a === null || W.floor(x, z, 3).kind !== 'water') continue;
  P.climb = null; P.x = x; P.z = z; P.y = -1.3; P.vx = P.vy = P.vz = 0; P.grounded = false; n++;
  P.yaw = Math.atan2(-Math.cos(a), -Math.sin(a)); keys('KeyW'); let out = -1; s.run(9, (t) => { if (P.grounded && P.y > 0.2) { out = t; return true; } }); keys();
  if (out < 0) { const u = P.x, w = P.z; keys('KeyW'); s.run(2, () => P.grounded && P.y > 0.2); keys(); if (P.grounded || Math.hypot(P.x - u, P.z - w) > 1) { past = (globalThis.past ?? 0) + 1; globalThis.past = past; continue; } } if (out < 0) bad.push(`(${f(x)}, ${f(z)}) ends (${f(P.x)}, ${f(P.y)}, ${f(P.z)})`);
}
if (what === 'dock') { let id = 0; for (const [ax, az, bx, bz] of bel ? BELMONT : DIVERSEY) { id++; for (const t of [0.95, 0.4]) { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; await load(x, z); P.y = 0.6; n++; s.face(ax, az); keys('KeyW', 'ShiftLeft'); const L = Math.hypot(bx - ax, bz - az); s.run(4 + L * t / 7, () => { const u = (P.x - ax) * (bx - ax) + (P.z - az) * (bz - az); if (u < 60) P.yaw = Math.atan2(bx - ax, bz - az); else s.face(ax, az); return P.y > 1.9 && !W.surface(P.x, P.z).water; }); keys(); if (P.y < 1.9) bad.push(`dock ${id} from ${t}: ends (${f(P.x)}, ${f(P.y)}, ${f(P.z)})`); } } }
if (what === 'boat') {
  const goal = bel ? [1360, -2440] : [1552, -1420], R = 1.5, times = []; // steer along the shortest water way
  await load(bel ? 1050 : 1400, bel ? -2700 : -1100);
  for (const id of (process.env.BOATS ?? 'boat,jetski,swan').split(',')) {
    const v0 = new (await import('@/src/game/vehicles')).Vehicle((await import('@/src/game/vehicles')).byId(id), W), key = (i, j) => (i + 4000) * 8192 + j + 4000, dist = new Map();
    // Distances by breadth-first search from the goal; chunks are loaded along the way.
    const N = []; for (let z = box[1] - 40; z <= box[3] + 60; z += 100) for (let x = box[0] - 40; x <= box[2] + 120; x += 100) N.push([x, z]);
    s.game.settled = false; const cx = (box[0] + box[2] + 60) / 2, cz = (box[1] + box[3]) / 2; W.radius = 480; P.x = cx; P.z = cz; for (let i = 0; i < 6000 && !W.isReady(cx, cz, 460); i++) { s.frame(); await pause(); } s.game.settled = true; s.run(0.5);
    // First along water with 3 m to spare on all sides, then into the narrow places, as a careful skipper would.
    const free = (x, z) => { if (!v0.afloat(x, z)) return false; const p = W.collision.resolve(x, z, -0.4, 2, v0.def.r, 0); return !p.hx && !p.hz; }, wide = (x, z) => [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].every(([a, b]) => free(x + a, z + b));
    let q = [[Math.round(goal[0] / R), Math.round(goal[1] / R)]]; dist.set(key(...q[0]), 0);
    for (const fits of [wide, free]) { for (let h = 0; h < q.length; h++) { const [i, j] = q[h], d = dist.get(key(i, j)); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const k = key(i + a, j + b), x = (i + a) * R, z = (j + b) * R; if (dist.has(k) || x < box[0] - 60 || x > box[2] + 130 || z < box[1] - 60 || z > box[3] + 60) continue; if (fits(x, z)) { dist.set(k, d + Math.hypot(a, b)); q.push([i + a, j + b]); } } } }
    let m = 0, ok = 0;
    for (const [x, z] of cells.filter((_, i) => i % (+(process.env.PARTS ?? 1)) === +(process.env.PART ?? 0))) {
      if (!W.surface(x, z).water) continue;
      // Called from here, as a player in the water or on the dock would.
      G.forget(); P.climb = null; P.x = x; P.z = z; P.y = -1.2; P.yaw = rnd() * 6.28;
      if (!G.summon(id)) { bad.push(`${id}: none comes at (${f(x)}, ${f(z)})`); m++; continue; }
      m++; const v = G.current; v.age = 1; let t = 0, stuck = 0; const x0 = v.x, z0 = v.z;
      const lim = id === 'swan' ? 420 : 170; let good = false, lx = v.x, lz = v.z, la = v.yaw, still = 0, worst = 0, back = 0;
      while (t < lim) {
        const i = Math.round(v.x / R), j = Math.round(v.z / R); let b = null, bd = dist.get(key(i, j)) ?? 1e9;
        // Look a few cells down the slope.
        let ci = i, cj = j; for (let k = 0; k < 7; k++) { let e = null, ed = 1e9; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const g = dist.get(key(ci + a, cj + c)); if (g !== undefined && g < ed) { ed = g; e = [ci + a, cj + c]; } } if (!e) break; [ci, cj] = e; b = e; }
        if (bd < 12) { good = true; break; }
        let da = 0; if (b) { const w = Math.atan2(v.x - b[0] * R, v.z - b[1] * R); da = Math.atan2(Math.sin(w - v.yaw), Math.cos(w - v.yaw)); }
        const k = []; if (back > 0) { back -= 0.1; k.push('KeyS'); } else { if (da > 0.12) k.push('KeyA'); if (da < -0.12) k.push('KeyD'); if (Math.abs(da) < 0.9) { if (Math.abs(v.speed) < (Math.abs(da) > 0.35 ? 2.5 : 7)) k.push('KeyW'); } }
        keys(...k); s.run(0.1); t += 0.1; W.radius = 480;
        if (Math.hypot(v.x - lx, v.z - lz) > 1 || Math.abs(v.yaw - la) > 0.4) { la = v.yaw; lx = v.x; lz = v.z; still = 0; } else still += 0.1;
        worst = Math.max(worst, still);
      }
      keys(); if (good) { ok++; times.push(t); } else bad.push(`${id}: from (${f(x)}, ${f(z)}), called at (${f(x0)}, ${f(z0)}), ends (${f(v.x)}, ${f(v.z)})`);
      if (worst > 5) bad.push(`${id}: still for ${f(worst)} s on the way from (${f(x)}, ${f(z)})`);
      if (Date.now() - T0 > 540000) break;
    }
    console.log(`${where}, ${id}: ${ok} of ${m} reach the open lake; median ${f(times.sort((a, b) => a - b)[times.length >> 1] ?? 0)} s`); n += m; times.length = 0;
    v0.dispose();
  }
}
console.log(`${where} ${what}: ${n} tried, ${bad.length} remarks, ${past} swam past, ${((Date.now() - T0) / 1000).toFixed(0)} s`); for (const b of bad.slice(0, 40)) console.log('  ' + b);
process.exit(0);
