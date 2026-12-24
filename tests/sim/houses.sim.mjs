// Ordinary houses beside hand-built places: nothing that the rules put on a wall may stick into something another module hung on it.
//   HUNG=1 node tests/sim/run.mjs houses     writes the buildings that carry hand-made things to src/world/hung.ts. Run it when landmarks have changed.
import { boot, suite, THREE } from './boot.mjs';
import { writeFileSync } from 'node:fs';
import { inRing } from '../../src/world/collision';
import { HUNG } from '../../src/world/hung';

const t = suite('houses'), s = await boot({ radius: 160, settings: { life: 0 } }), { game, world: W } = s, sites = game.sites.list, seen = new Set(), found = new Map(), v = new THREE.Vector3();
/** Outlines of the mapped buildings around a point, as the player bumps into them. */
const near = (x, z, r) => { const out = []; for (const p of W.collision.near(x, z, r, [])) if (p.style >= 0 && p.style < 15 && p.z1 - p.z0 > 3) out.push(p); return out; };
const look = (id) => {
  const b = game.sites.live.get(id); if (!b?.root || seen.has(id)) return; seen.add(id);
  b.root.updateMatrixWorld(true);
  const hits = new Map(), cells = new Map();
  b.root.traverse((o) => {
    const p = o.isMesh && !o.isInstancedMesh && o.geometry?.attributes.position; if (!p) return;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      const k = `${Math.floor(v.x / 8)},${Math.floor(v.z / 8)}`; let L = cells.get(k); if (!L) cells.set(k, (L = near((Math.floor(v.x / 8) + 0.5) * 8, (Math.floor(v.z / 8) + 0.5) * 8, 7)));
      for (const q of L) {
        if (v.y < W.surface(v.x, v.z).y + 0.6 || v.y > q.z1 + 1.2) continue;
        const r = q.rings[0];
        for (let a = r.length - 2, c = 0; c < r.length; a = c, c += 2) {
          const dx = r[c] - r[a], dz = r[c + 1] - r[a + 1], l = Math.hypot(dx, dz); if (l < 1) continue;
          const u = ((v.x - r[a]) * dx + (v.z - r[a + 1]) * dz) / l, d = Math.abs(((v.x - r[a]) * dz - (v.z - r[a + 1]) * dx) / l);
          if (d < 0.7 && u > 0.1 && u < l - 0.1) { const h = hits.get(q) ?? hits.set(q, { n: 0, walls: new Map() }).get(q); h.n++; h.walls.set(c, (h.walls.get(c) ?? 0) + 1); break; }
        }
      }
    }
  });
  for (const [q, h] of hits) if (h.n >= 12) { const e = found.get(q) ?? { n: 0, ids: new Set(), walls: new Set() }; e.n += h.n; e.ids.add(id); for (const [c, k] of h.walls) if (k >= 4) e.walls.add(c); found.set(q, e); }
};
for (const q of [...sites].sort((a, b) => Math.floor(a.x / 500) - Math.floor(b.x / 500) || a.z - b.z)) if (!seen.has(q.id)) { await s.put(...W.clampToPlay(q.x, q.z)); for (const id of game.sites.live.keys()) look(id); }
/** A point well inside an outline. */
const inside = (r) => { let best = [r[0], r[1]], far = -1; const X = [], Z = []; for (let i = 0; i < r.length; i += 2) { X.push(r[i]); Z.push(r[i + 1]); } const x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z); for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const x = x0 + ((x1 - x0) * i) / 12, z = z0 + ((z1 - z0) * j) / 12; if (!inRing(r, x, z)) continue; let d = 1e9; for (let a = r.length - 2, c = 0; c < r.length; a = c, c += 2) { const dx = r[c] - r[a], dz = r[c + 1] - r[a + 1], u = Math.max(0, Math.min(1, ((x - r[a]) * dx + (z - r[a + 1]) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - r[a] - dx * u, z - r[a + 1] - dz * u)); } if (d > far) { far = d; best = [x, z]; } } return best; };
// Beside a platform, a stair to the subway or a fence only the wall next to it has to stay flat. Everything else was made for the whole building.
const beside = (id) => /^(station|mouth|courts|line|guard)/.test(id), round = (c) => Math.round(c * 10) / 10, list = [];
for (const [q, e] of found) {
  const ids = [...e.ids], r = q.rings[0];
  if (!ids.every(beside)) list.push({ at: inside(r).map(round), n: e.n, ids });
  else for (const c of e.walls) { const a = (c + r.length - 2) % r.length; list.push({ at: [round((r[a] + r[c]) / 2), round((r[a + 1] + r[c + 1]) / 2), 1], n: e.n, ids }); }
}
list.sort((a, b) => a.at[0] - b.at[0]);
if (process.env.HUNG) {
  writeFileSync(`${process.env.SIM_ROOT}/src/world/hung.ts`, `/** A spot inside every mapped building that carries hand-made signs, doors or ornament. The rules for ordinary houses leave these alone: nothing\n *  sticks out of their walls. With a 1 behind it, it is the middle of a single wall with something close to it. Made by \`HUNG=1 node tests/sim/run.mjs houses\`; run that again when landmarks have changed. */\nexport const HUNG: number[][] = [\n${list.map((q) => `  [${q.at.join(', ')}], // ${q.ids.join(', ')}`).join('\n')}\n];\n`);
  console.log(`     ${list.length} spots written`);
}
const known = (q) => HUNG.some((h) => (q.at[2] ? Math.hypot(h[0] - q.at[0], h[1] - q.at[1]) < 0.4 : false) || [...found.keys()].some((p) => inRing(p.rings[0], h[0], h[1]) && (inRing(p.rings[0], q.at[0], q.at[1]) || inRing(p.rings[0], q.at[0] + 0.3, q.at[1]) || inRing(p.rings[0], q.at[0] - 0.3, q.at[1])))), open = list.filter((q) => !known(q));
t.ok(process.env.HUNG || !open.length, `buildings with hand-made things on them are known (${list.length} spots at ${seen.size} sites)${open.map((q) => `; ${q.at} ${q.ids}`).join('').slice(0, 1500)}`);
t.done();
