// A player who presses everything, all over the city. Nothing may break, and nobody may fall out of the world.
//   SIM_SECONDS=300 SIM_SEED=5 node tests/sim/run.mjs soak      for a longer or a different run
import { boot, dice, suite } from './boot.mjs';
import { PLACES } from '../../src/game/places';
import { VEHICLES } from '../../src/game/vehicles';

const seed = Number(process.env.SIM_SEED ?? 1), limit = Number(process.env.SIM_SECONDS ?? 45) * 1000, rnd = dice(seed), t = suite('soak');
const s = await boot({ save: { xp: rnd() < 0.5 ? 1e5 : 0, door: rnd() < 0.5 }, radius: 200 }), { game, garage: G, player: P, world: W, input, said } = s;
const pick = (l) => l[Math.floor(rnd() * l.length)], WALK = ['KeyW', 'KeyW', 'KeyW', 'KeyA', 'KeyD', 'KeyS', 'ShiftLeft', 'Space', 'KeyC'], ONCE = ['KeyE', 'KeyE', 'KeyE', 'KeyV', 'KeyR', 'KeyX', 'KeyF', 'KeyH', 'KeyT', 'Digit1', 'Digit2', 'Digit3', 'Backspace', 'Mouse0', 'Space'];
const sites = game.sites.list, costs = new Map();
for (const q of sites) { const f = q.build; q.build = () => { const a = performance.now(), r = f(); costs.set(q.id, Math.max(costs.get(q.id) ?? 0, performance.now() - a)); return r; }; }
const t0 = Date.now(), bad = [], did = {}, log = [];
let frames = 0, places = 0, slow = 0;
const note = (w) => { did[w] = (did[w] ?? 0) + 1; };
const check = () => {
  if (![P.x, P.y, P.z, P.vx, P.vy, P.vz, P.yaw, P.pitch].every(Number.isFinite)) return 'a position is not a number';
  if (W.past(P.x, P.z)[0] > 100.5 && !game.act) return 'past the last fence';
  const g = W.surface(P.x, P.z);
  // Whoever climbs out of the water hangs at the edge that is drawn. The raster of the ground may begin up to half a metre before it.
  const y = P.climb ? Math.min(g.y, ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => W.surface(P.x + 0.6 * Math.cos(k * 0.785), P.z + 0.6 * Math.sin(k * 0.785)).y)) : g.y;
  if (P.y < y - (g.water ? 5 : 1.5) && W.isReady(P.x, P.z, 20)) return `${(g.y - P.y).toFixed(1)} m under the ground`;
  if (P.y > 420) return 'above the ceiling';
  return null;
};
while (Date.now() - t0 < limit) {
  const q = rnd(), site = q > 0.55 ? pick(sites) : null, p = site ? { n: `site ${site.id}`, x: site.x, z: site.z } : q < 0.4 ? pick(PLACES) : { n: 'a street', x: -3000 + rnd() * 5000, z: -3700 + rnd() * 5700 };
  if (!(await s.go(p.x, p.z))) { bad.push(`no landing at ${p.n}`); break; }
  if (site) { // somewhere in or around it, on any of its floors
    const r = Math.min(typeof site.r === 'number' ? site.r * 0.5 : 25, 25), x = p.x + (rnd() - 0.5) * 2 * r, z = p.z + (rnd() - 0.5) * 2 * r;
    if (W.inPlay(x, z) && W.isReady(x, z, 20)) { P.x = x; P.z = z; P.y = W.floor(x, z, W.surface(x, z).y + rnd() * 14).y; P.vx = P.vy = P.vz = 0; P.eyeY = P.y + 1.66; }
  }
  places++;
  if (rnd() < 0.35) { const v = pick(VEHICLES); G.summon(v.id); note(`called ${v.name}`); }
  const from = said.length;
  for (let k = 0; k < 26; k++) {
    const hold = [pick(WALK), pick(WALK)], key = pick(ONCE);
    if (rnd() < 0.5) { input.turn((rnd() - 0.5) * 1400, (rnd() - 0.5) * 240); }
    for (const h of hold) input.set(h, true);
    if (rnd() < 0.45) { input.set(key, true); note(key); }
    // Take whatever is on offer, most of the time.
    if (game.prompts.current && rnd() < 0.6) { note(`did: ${game.prompts.current.label.replace(/\d+/g, '#')}`); input.set('KeyE', true); }
    if (game.asking) { const a = `Digit${1 + Math.floor(rnd() * 5)}`; input.set(a, true); s.frame(); input.set(a, false); }
    const n = 10 + Math.floor(rnd() * 50), dt = rnd() < 0.2 ? 1 / 15 : 1 / 60;
    let e = null;
    for (let i = 0; i < n && !e; i++) { const f0 = performance.now(); s.frame(dt); slow = Math.max(slow, performance.now() - f0); frames++; if (i === 2) { input.set(key, false); input.set('KeyE', false); } if (frames % 12 === 0) await new Promise((r) => setImmediate(r)); e = check(); }
    for (const h of [...hold, key, 'KeyE']) input.set(h, false);
    if (e) { bad.push(`${e} near ${p.n} at (${P.x.toFixed(1)}, ${P.z.toFixed(1)}, ${P.y.toFixed(1)}), ${G.def?.name ?? (game.act ? 'busy' : 'on foot')}, holding ${hold.join('+')} ${key}`); game.goTo(p.x, p.z); break; }
  }
  log.push(...said.slice(from));
  if (bad.length > 5) break;
}
const heavy = [...costs].filter(([, ms]) => ms > 60).sort((a, b) => b[1] - a[1]);
const acts = Object.entries(did).filter(([k]) => k.startsWith('did: ')).sort((a, b) => b[1] - a[1]);
console.log(`     seed ${seed}: ${places} places, ${frames} frames, ${s.store.data.xp} XP, ${acts.length} different things done; slowest frame ${slow.toFixed(0)} ms`);
if (heavy.length) console.log(`     sites that take long to build: ${heavy.map(([id, ms]) => `${id} ${ms.toFixed(0)} ms`).join(', ')}`);
if (process.env.SIM_LOG) console.log(acts.map(([k, n]) => `     ${n} x ${k.slice(5)}`).join('\n') + '\n' + [...new Set(log)].map((l) => `     "${l}"`).join('\n'));
t.ok(places > 5, 'got around');
t.ok(!bad.length, `nothing odd happened${bad.length ? `:\n     ${bad.join('\n     ')}` : ''}`);
t.done();
