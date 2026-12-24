// Do solid things of one place stand in solid things of another, or in trees, lamps and furniture of the map?
import { boot, pause, suite } from './boot.mjs';
import { inPrism } from '../../src/world/collision';
const t = suite('clash'), s = await boot({ radius: 200, save: { xp: 1e5, door: true }, settings: { life: 0 }, time: process.env.SIM_TIME }), { game: G, player: P, world: W } = s, S = G.sites, C = W.collision;
const seen = new Set(), hits = new Map(), list = [...S.list].filter((q) => W.inPlay(q.x, q.z)).sort((a, b) => Math.floor(a.x / 300) - Math.floor(b.x / 300) || a.z - b.z);
const owner = new Map(); // solid object -> site id
const add = (a, b, x, z, how) => { const k = [a, b].sort().join(' x '); const e = hits.get(k) ?? { n: 0, at: `${x.toFixed(1)}, ${z.toFixed(1)}`, how }; e.n++; hits.set(k, e); };
let places = 0; const done = new Set();
for (const q of list) {
  if (done.has(q.id)) continue;
  await s.go(q.x, q.z); for (let i = 0; i < 600 && !(S.live.has(q.id) || S.broken.has(q.id)); i++) { s.frame(); await pause(1); }
  owner.clear(); for (const [id, b] of S.live) for (const k of ['prisms', 'segs', 'posts']) for (const o of b.solids?.[k] ?? []) owner.set(o, id);
  for (const [id, b] of S.live) {
    if (done.has(id)) continue; done.add(id); places++;
    const own = id.split(':')[0].split('-')[0];
    for (const p of b.solids?.posts ?? []) {
      if (p.y1 - p.y0 < 0.3) continue;
      for (const o of C.posts.near(p.x, p.z, p.r + 0.6, [])) { if (o === p) continue; const who = owner.get(o) ?? 'map'; if (who.split(':')[0].split('-')[0] === own) continue; if (o.y0 < p.y1 && o.y1 > p.y0 && Math.hypot(o.x - p.x, o.z - p.z) < o.r + p.r - 0.05) add(id, who === 'map' ? 'a post of the map' : who, p.x, p.z, 'post in post'); }
      for (const o of C.near(p.x, p.z, 0.05, [])) { const who = owner.get(o) ?? 'map'; if (who.split(':')[0].split('-')[0] === own) continue; if (o.z0 < p.y1 - 0.2 && o.z1 > p.y0 + 0.3 && inPrism(o, p.x, p.z)) add(id, who === 'map' ? 'a block of the map' : who, p.x, p.z, 'post in block'); }
    }
    for (const p of b.solids?.prisms ?? []) {
      if (p.z1 - p.z0 < 0.35) continue; const cx = (p.minX + p.maxX) / 2, cz = (p.minZ + p.maxZ) / 2; if (!inPrism(p, cx, cz)) continue;
      for (const o of C.posts.near(cx, cz, Math.max(p.maxX - p.minX, p.maxZ - p.minZ) / 2, [])) { const who = owner.get(o) ?? 'map'; if (who.split(':')[0].split('-')[0] === own) continue; if (o.y0 < p.z1 - 0.2 && o.y1 > p.z0 + 0.2 && inPrism(p, o.x, o.z)) add(id, who === 'map' ? 'a post of the map' : who, o.x, o.z, 'post in block'); }
      for (const o of C.near(cx, cz, 0.05, [])) { if (o === p) continue; const who = owner.get(o) ?? 'map'; if (who.split(':')[0].split('-')[0] === own) continue; if (o.z0 < p.z1 - 0.25 && o.z1 > p.z0 + 0.35 && inPrism(o, cx, cz)) add(id, who === 'map' ? 'a block of the map' : who, cx, cz, 'block in block'); }
    }
  }
}
const all = [...hits].sort((a, b) => b[1].n - a[1].n);
console.log(`     ${places} of ${list.length} places built; ${all.length} pairs meet`); for (const [k, e] of all) console.log(`     ${k}: ${e.n} times, ${e.how}, first at ${e.at}`);
t.ok(true, 'looked'); t.done();
