// Looks for a fast line and good habits for the bot on one course: thousands of runs with only the boat and the world, no game around it.
//   node .v2/tools/race/go.mjs .v2/tools/race/tune.mjs id seconds out.json [start.json]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { boot, dice } from '@/tests/sim/boot.mjs';
import { Pilot, plain } from '@/tests/sim/pilot.mjs';
import { crossing, layout } from '@/src/game/race';
import { LANES, lane } from '@/src/landmarks/races/birds';
import { byId, Vehicle } from '@/src/game/vehicles';
const [id, sec, out, from] = process.argv.slice(2), X = [], rnd = dice(id.length * 77 + Date.now() % 1000), gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.2;
const s0 = await boot({ radius: 200, settings: { life: 0 } }), c = s0.game.races.find(id), P = [c.start, ...c.gates], x0 = Math.min(...P.map((p) => p.x)), x1 = Math.max(...P.map((p) => p.x)), z0 = Math.min(...P.map((p) => p.z)), z1 = Math.max(...P.map((p) => p.z)), span = Math.hypot(x1 - x0, z1 - z0) / 2 + 160, big = span > 1700;
// Whatever is built by hand along the course has to stand there from the beginning.
if (!big) for (const q of s0.game.sites.list) if (typeof q.r === 'number' && P.some((p) => Math.hypot(p.x - q.x, p.z - q.z) < Math.min(260, q.r))) q.r = 1e5;
s0.world.radius = big ? 300 : span; await s0.put((x0 + x1) / 2, (z0 + z1) / 2);
if (!big) for (let i = 0; i < 6000 && !(s0.game.sites.ready(P[0].x, P[0].z) && P.every((p) => s0.world.isReady(p.x, p.z, 60))); i++) { s0.frame(); await new Promise((r) => setImmediate(r)); }
const v = new Vehicle(byId(c.rides[0]), s0.world), plan = layout(c), total = plan.length * (c.laps ?? 1); if (big) v.afloat = () => true;
v.pose = () => {}; v.wind = c.sea ?? 3; v.hull.over = c.over ?? null;
// The buoys one can touch, as in the race itself.
const posts = plan.flatMap((l) => l.mark === 'pair' ? [l.a, l.b].map((k) => [l.x + l.rx * k, l.z + l.rz * k]) : l.mark === 'left' || l.mark === 'right' ? [[l.x, l.z]] : []), reach = v.def.r + 0.7;
const touch = () => posts.some(([x, z]) => Math.abs(x - v.x) < 6 && Math.abs(z - v.z) < 6 && v.def.off.some((o) => { const [a, b] = v.forward(o); return Math.hypot(a - x, b - z) < reach; }));
export const dt = 1 / 60;
function run(line, most) {
  const pilot = new Pilot(c, line), h = v.hull; v.place(c.start.x, s0.world.surface(c.start.x, c.start.z).y, c.start.z, c.start.yaw); h.ready(); v.kick(1);
  let t = 0, pay = 0, n = 0, sore = 0, was = { x: v.x, y: 0, z: v.z }, miss = 0;
  while (t < most) {
    v.update(dt, pilot.drive(v, dt, n)); t += dt;
    if (id === 'swans') for (let i = 0; i < LANES.length; i++) { const q = lane(i, t), [x, z] = v.forward(0); if (Math.hypot(x - q.x, z - q.z) < 2.6) pay += 0.15; }
    if ((sore -= dt) <= 0 && touch()) { v.slow(0.84); sore = 0.5; }
    if (v.bump > 0.05) { pay += v.bump * 2; v.bump = 0; }
    const now = { x: v.x, y: v.y, z: v.z };
    for (let k = 0; k < 3 && n < total; k++) {
      const l = plan[n % plan.length], r = crossing(l, was, now); if (!r || r.off > (l.b - l.a) * 2 + 60) break;
      if (r.off > 0 && l.must) { pay += 2; break; } if (l.g.rule?.(v)) { miss++; pay += 4; }
      if (r.off > 0) { miss++; pay += 3 + (r.off * 2) / v.def.fast; }
      // Leave the width of the hull, or it would touch the buoy.
      const k0 = (was.x + (now.x - was.x) * r.s - l.x) * l.rx + (was.z + (now.z - was.z) * r.s - l.z) * l.rz, need = v.def.r + 0.75; pay += Math.max(0, need - Math.min(l.mark === 'right' ? 9 : k0 - l.a, l.mark === 'left' ? 9 : l.b - k0)) * 0.1;
      n++; if (n >= total) return { t: t - dt * (1 - r.s) + pay, clean: t - dt * (1 - r.s), miss, n };
    }
    was = now; if (pay + t > most + 40) break;
  }
  return { t: most + 40 + (total - n) * 20, miss, n };
}
let line = { ...plain(c), ...(from && existsSync(from) ? JSON.parse(readFileSync(from)) : {}) }; if (process.env.NOSLIDE) line.big = 9;
let best = run(line, 900), tries = 0, step = 1; const t0 = Date.now(), first = best.t;
while (Date.now() - t0 < Number(sec) * 1000) {
  const q = structuredClone(line), many = rnd() < 0.3; tries++;
  const i = Math.floor(rnd() * q.at.length); for (let k = 0; k < q.at.length; k++) if (many ? rnd() < 0.4 : k === i || (k === (i + 1) % q.at.length && rnd() < 0.4)) { const l = plan[k]; q.at[k] = Math.max(l.a + 1.2, Math.min(l.b - 1.2, q.at[k] + gauss() * step * (l.b - l.a) * 0.14)); }
  if (rnd() < 0.3) { q.ahead = Math.max(0.25, Math.min(1.3, q.ahead + gauss() * 0.08)); q.sharp = Math.max(1, Math.min(8, q.sharp + gauss() * 0.4)); q.corner = Math.max(0.7, Math.min(2.2, q.corner + gauss() * 0.1)); q.slew = Math.max(5, Math.min(22, q.slew + gauss() * 1.5)); q.big = process.env.NOSLIDE ? 9 : Math.max(0.35, Math.min(2.6, (q.big ?? 1.1) + gauss() * 0.15)); }
  const r = run(q, Math.min(900, best.t + 5)); if (r.t < best.t) { best = r; line = q; step = Math.min(1.2, step * 1.15); } else step = Math.max(0.12, step * 0.995);
}
line.at = line.at.map((a) => Math.round(a * 100) / 100); for (const k of ['ahead', 'sharp', 'corner', 'slew', 'big']) line[k] = Math.round(line[k] * 1000) / 1000;
best = run(line, 900); writeFileSync(out, JSON.stringify(line)); console.log(`${id}: ${first.toFixed(1)} -> ${best.t.toFixed(2)} s (${best.clean?.toFixed(2)} on the clock, ${best.miss} missed) after ${tries} runs`); process.exit(0);
