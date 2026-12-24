// Drives boats and courses for tests/tools/race.mjs, which explains what for.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { boot, dice } from './boot.mjs';
import { PEOPLE, Pilot, plain, race } from './pilot.mjs';
import { crossing, layout } from '../../src/game/race';
import { byId, IDLE, Vehicle } from '../../src/game/vehicles';
import { LANES, lane } from '../../src/landmarks/races/birds';

const root = process.env.SIM_ROOT, [what, ...args] = process.argv.slice(2), lines = JSON.parse(readFileSync(`${root}/tests/sim/lines.json`, 'utf8')), median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

/** Thousands of runs with only the boat, the water and the buoys, and no game around it. Every run changes the line or the habits a little; what is faster stays. */
async function tune(id, sec) {
  const rnd = dice(id.length * 77 + (Date.now() % 1000)), gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.2, s = await boot({ radius: 200, settings: { life: 0 } }), W = s.world, c = s.game.races.find(id), P = [c.start, ...c.gates];
  const x0 = Math.min(...P.map((p) => p.x)), x1 = Math.max(...P.map((p) => p.x)), z0 = Math.min(...P.map((p) => p.z)), z1 = Math.max(...P.map((p) => p.z)), span = Math.hypot(x1 - x0, z1 - z0) / 2 + 160, big = span > 1700; // too long to have all of it loaded: open lake, then
  // Whatever is built by hand along the course has to stand there from the beginning.
  if (!big) for (const q of s.game.sites.list) if (typeof q.r === 'number' && P.some((p) => Math.hypot(p.x - q.x, p.z - q.z) < Math.min(260, q.r))) q.r = 1e5;
  W.radius = big ? 300 : span; await s.put((x0 + x1) / 2, (z0 + z1) / 2);
  if (!big) for (let i = 0; i < 6000 && !(s.game.sites.ready(P[0].x, P[0].z) && P.every((p) => W.isReady(p.x, p.z, 60))); i++) { s.frame(); await new Promise((r) => setImmediate(r)); }
  const v = new Vehicle(byId(c.rides[0]), W), h = v.hull, plan = layout(c), total = plan.length * (c.laps ?? 1), dt = 1 / 60, birds = c.scene?.name === 'birds';
  if (big) v.afloat = () => true;
  v.pose = () => {}; v.wind = c.sea ?? 3; h.over = c.over ?? null;
  const posts = plan.flatMap((l) => (l.mark === 'pair' ? [l.a, l.b].map((k) => [l.x + l.rx * k, l.z + l.rz * k]) : l.mark === 'left' || l.mark === 'right' ? [[l.x, l.z]] : [])), reach = v.def.r + 0.7;
  const touch = () => posts.some(([x, z]) => Math.abs(x - v.x) < 6 && Math.abs(z - v.z) < 6 && v.def.off.some((o) => { const [a, b] = v.forward(o); return Math.hypot(a - x, b - z) < reach; }));
  const run = (line, most) => {
    const pilot = new Pilot(c, line); v.place(c.start.x, W.surface(c.start.x, c.start.z).y, c.start.z, c.start.yaw); h.ready(); v.kick(1);
    let t = 0, pay = 0, n = 0, sore = 0, was = { x: v.x, y: 0, z: v.z }, miss = 0;
    while (t < most) {
      v.update(dt, pilot.drive(v, dt, n)); t += dt;
      if (birds) for (let i = 0; i < LANES.length; i++) { const q = lane(i, t), [x, z] = v.forward(0); if (Math.hypot(x - q.x, z - q.z) < 2.6) pay += 0.15; }
      if ((sore -= dt) <= 0 && touch()) { v.slow(0.84); sore = 0.5; }
      if (v.bump > 0.05) { pay += v.bump * 2; v.bump = 0; }
      const now = { x: v.x, y: v.y, z: v.z };
      for (let k = 0; k < 3 && n < total; k++) {
        const l = plan[n % plan.length], r = crossing(l, was, now); if (!r || r.off > (l.b - l.a) * 2 + 60) break;
        if (r.off > 0 && l.must) { pay += 2; break; } if (l.g.rule?.(v)) { miss++; pay += 4; }
        if (r.off > 0) { miss++; pay += 3 + (r.off * 2) / v.def.fast; }
        n++; if (n >= total) return { t: t - dt * (1 - r.s) + pay, clean: t - dt * (1 - r.s), miss, n };
      }
      was = now; if (pay + t > most + 40) break;
    }
    return { t: most + 40 + (total - n) * 20, miss, n };
  };
  let line = { ...plain(c), ...(lines[id]?.at?.length === plan.length ? lines[id] : {}) }, best = run(line, 900), tries = 0, step = 1; const t0 = Date.now(), first = best.t;
  while (Date.now() - t0 < sec * 1000) {
    const q = structuredClone(line), many = rnd() < 0.3, i = Math.floor(rnd() * q.at.length); tries++;
    for (let k = 0; k < q.at.length; k++) if (many ? rnd() < 0.4 : k === i || (k === (i + 1) % q.at.length && rnd() < 0.4)) { const l = plan[k]; q.at[k] = Math.max(l.a + 1.2, Math.min(l.b - 1.2, q.at[k] + gauss() * step * (l.b - l.a) * 0.14)); }
    if (rnd() < 0.3) for (const [k, lo, hi, d] of [['ahead', 0.25, 1.3, 0.08], ['sharp', 1, 8, 0.4], ['corner', 0.7, 2.2, 0.1], ['slew', 5, 22, 1.5], ['big', 0.35, 2.6, 0.15]]) q[k] = Math.max(lo, Math.min(hi, q[k] + gauss() * d));
    const r = run(q, Math.min(900, best.t + 5)); if (r.t < best.t) { best = r; line = q; step = Math.min(1.2, step * 1.15); } else step = Math.max(0.12, step * 0.995);
  }
  line.at = line.at.map((a) => Math.round(a * 100) / 100); for (const k of ['ahead', 'sharp', 'corner', 'slew', 'big']) line[k] = Math.round(line[k] * 1000) / 1000;
  best = run(line, 900); console.log(`${id}: ${first.toFixed(1)} -> ${best.t.toFixed(2)} s (${best.clean?.toFixed(2)} on the clock, ${best.miss} missed) after ${tries} runs\nLINE ${JSON.stringify(line)}`);
}

/** Three kinds of people in the whole game. */
async function people(id, runs) {
  const s = await boot({ settings: { life: 0, raceAgainst: 'off' } }), R = s.game.races, c = R.find(id), own = plain(c), out = []; R.locked = () => null;
  const best = await race(s, id, new Pilot(c, lines[id]), { most: 420 });
  for (const [k, h] of Object.entries(PEOPLE)) {
    const t = [];
    for (let i = 0; i < runs; i++) { const l = k === 'good' ? { ...lines[id], at: lines[id].at.map((a, j) => (a + own.at[j]) / 2) } : k === 'careful' ? { ...own, at: own.at.map((a) => a * 1.5) } : own; t.push(await race(s, id, new Pilot(c, l, h, dice(i * 31 + k.length)), { most: 700 })); }
    const ok = t.filter(Boolean).map((r) => r.time);
    out.push(`${k}: ${ok.length < runs ? `${runs - ok.length} never arrived, ` : ''}${ok.length ? `${Math.min(...ok).toFixed(1)} to ${Math.max(...ok).toFixed(1)}, median ${median(ok).toFixed(1)} (x${(median(ok) / best.time).toFixed(2)}), missed ${t.filter(Boolean).map((r) => r.misses).join(' ')}` : ''}`);
  }
  console.log(`${id}: bot ${best?.time.toFixed(2)}${best?.misses ? ` (${best.misses} missed)` : ''}, medals ${c.medals.join(' ')}\n    ${out.join('\n    ')}`);
}

async function ghosts(ids) {
  const file = `${root}/src/landmarks/races/ghosts.json`, s = await boot({ settings: { life: 0, raceAgainst: 'off' }, save: { xp: 0 } }), R = s.game.races, out = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}; R.locked = () => null;
  for (const c of R.list.filter((q) => (ids.length ? ids.includes(q.id) : !!lines[q.id]))) {
    const r = await race(s, c.id, new Pilot(c, lines[c.id]), { most: 420 });
    if (!r || r.misses) console.log(`${c.id}: ${r ? `${r.misses} missed` : 'did not finish'}, not written`); else { const { at, ...run } = R.shelf.get(c.id); out[c.id] = run; console.log(`${c.id.padEnd(14)} ${r.time.toFixed(2)} s, ${(run.d.length / 1024).toFixed(1)} KB, medals ${c.medals.join(' ')}`); }
    R.on?.stop(); s.garage.forget();
  }
  writeFileSync(file, `{\n${Object.keys(out).sort().map((k) => `${JSON.stringify(k)}: ${JSON.stringify(out[k])}`).join(',\n')}\n}\n`);
}

/** How boats answer, on open water. */
async function feel(ids) {
  const s = await boot({ settings: { life: 0 } }), G = s.garage, X = 2600, Z = 1300; await s.put(X, Z);
  for (const id of ids.length ? ids : ['boat', 'jetski', 'swan']) {
    const v = G.board(id, X, Z, 0), q = (o) => ({ ...IDLE, fwd: 1, boost: true, ...o }), run = (sec, o, each) => { for (let i = 0; i < sec * 60; i++) { v.update(1 / 60, typeof o === 'function' ? o(i / 60) : q(o)); each?.(i / 60); } }, reset = (sp = 0) => { v.place(X, 0, Z, 0); v.hull.ready(); if (sp) v.push(sp); };
    v.wind = 3; reset(); const at = {}; run(12, {}, (t) => { for (const m of [5, 10, 15, 18, 20, 25]) if (v.speed >= m) at[m] ??= t.toFixed(1); });
    console.log(`\n${id}: ${v.speed.toFixed(1)} m/s, ${Object.entries(at).map(([m, t]) => `${m} after ${t} s`).join(', ')}`);
    reset(v.def.fast); const w = [], r = []; for (let i = 0; i < 300; i++) { v.update(1 / 120, q({ side: 1 })); w.push(v.hull.w); r.push(-v.roll); } const half = (l) => (l.findIndex((k) => k > Math.max(...l) / 2) / 120).toFixed(2);
    reset(v.def.fast); for (let i = 0; i < 180; i++) v.update(1 / 120, q({ side: i < 18 ? 1 : 0 }));
    console.log(`  half of a turn after ${half(w)} s, half of the lean after ${half(r)} s; a tap of 0.15 s turns ${(v.yaw * 57.3).toFixed(1)}°`);
    reset(v.def.fast); run(9, { side: 1 }); { const sp = Math.hypot(v.vx, v.vz); console.log(`  round and round: ${sp.toFixed(1)} m/s on ${(sp / v.hull.w).toFixed(0)} m, slides ${(Math.atan2(v.hull.slide, v.speed) * 57.3).toFixed(0)}°, leans ${(v.roll * 57.3).toFixed(0)}°`); }
    for (const brake of v.def.jump ? [false] : [false, true]) for (const deg of [90, 180]) { reset(v.def.fast); let t = 0, wide = 0, done = 0, z = 0; for (; t < 20; t += 1 / 60) { const on = (deg * Math.PI) / 180 - v.yaw > 0.12 + v.hull.w * 0.16; v.update(1 / 60, q({ side: on ? 1 : 0, brake: brake && on })); wide = Math.max(wide, X - v.x); if (!on && !done) { done = t; z = Math.hypot(v.vx, v.vz); } if (deg === 180 ? v.z > Z : done && t > done + 2) break; } console.log(`  ${deg}° ${brake ? 'with Space' : 'by wheel  '}: ${done.toFixed(1)} s, then ${z.toFixed(1)} m/s; ${deg === 180 ? `back after ${t.toFixed(1)} s, ${wide.toFixed(0)} m wide` : `two seconds later ${v.speed.toFixed(1)} m/s`}`); }
    // What must not pay: weaving on a straight, and hopping.
    const far = (f) => { reset(v.def.fast); run(20, f); return Z - v.z; }, best = [0, '']; for (const T of [0.6, 0.9, 1.2, 1.6, 2, 2.6, 3.2, 4]) for (const p of [0, 0.15, 0.3, 0.5, 0.7]) { const d = far((t) => { const k = t < T / 2 ? 0 : Math.floor((t + T / 2) / T), u = ((t + T / 2) % T) / T; return q({ side: u < 1 - p ? (k % 2 ? -1 : 1) : 0 }); }); if (d > best[0]) { best[0] = d; best[1] = `${T} s, rest ${p}`; } }
    console.log(`  straight on for 20 s: ${far({}).toFixed(0)} m; best weaving ${best[0].toFixed(0)} m (${best[1]})${v.def.jump ? `; hopping ${far({ jump: true }).toFixed(0)} m` : ''}`);
  }
}

if (what === 'tune') await tune(args[0], Number(args[1])); else if (what === 'people') await people(args[0], Number(args[1])); else if (what === 'ghosts') await ghosts(args); else await feel(args);
process.exit(0);
