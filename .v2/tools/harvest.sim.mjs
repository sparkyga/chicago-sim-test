import { boot, suite, pause } from './boot.mjs';
import { writeFileSync } from 'node:fs';
import { QUESTS } from '../../src/game/quests';
const part = Number(process.env.PART ?? 0), of = Number(process.env.OF ?? 1);
const t = suite('harvest'), s = await boot({ settings: { life: 0 }, save: { xp: 1e5, door: true } }), { game, player: P, world: W } = s, found = new Map();
const sites = [...game.sites.list, ...game.games.list.filter((q) => q.x !== undefined).map((q) => ({ id: 'game ' + q.id, x: q.x, z: q.z, r: 25 })), ...QUESTS.filter((q) => q.x !== undefined).map((q) => ({ id: 'quest ' + q.id, x: q.x, z: q.z, r: 25 }))].sort((a, b) => Math.floor(a.x / 500) - Math.floor(b.x / 500) || a.z - b.z);
const mine = sites.filter((_, i) => Math.floor(i * of / sites.length) === part), t0 = Date.now(), seen = new Set();
for (const q of mine) {
  const r = Math.min(typeof q.r === 'number' ? q.r : 45, 45);
  if (!(await s.go(q.x, q.z))) { console.log('no landing', q.id); continue; }
  game.garage.forget();
  s.run(0.1);
  for (let x = q.x - r; x <= q.x + r; x += 2.2) for (let z = q.z - r; z <= q.z + r; z += 2.2) {
    const k = `${Math.round(x / 2.2)},${Math.round(z / 2.2)}`;
    if (seen.has(k) || Math.hypot(x - q.x, z - q.z) > r) continue; seen.add(k);
    if (W.surface(x, z).water) continue;
    const ys = new Set([W.surface(x, z).y, W.floor(x, z, W.surface(x, z).y + 2.6).y]);
    for (const y of ys) {
      if (W.collision.blocked(x, z, y + 0.6, y + 1.7)) continue;
      P.x = x; P.z = z; P.y = y; P.eyeY = y + 2.26; P.vx = P.vy = P.vz = 0; P.grounded = true; s.was = null;
      game.frame(1 / 60); s.input.endFrame();
      const c = game.prompts.current;
      if (c) { const l = c.label.replace(/\d+/g, '#'); const e = found.get(l) ?? found.set(l, { n: 0, site: q.id, x, z, y, hold: c.hold ?? 0 }).get(l); e.n++; }
    }
    if (seen.size % 100 === 0) await pause();
  }
}
writeFileSync(`/tmp/v2out/scratch/prompts${part}.json`, JSON.stringify([...found], null, 1));
console.log(mine.length, 'sites', seen.size, 'points', found.size, 'prompts', ((Date.now() - t0) / 1000).toFixed(0), 's');
t.ok(true, 'x'); t.done();
