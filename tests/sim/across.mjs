// One part of what tests/tools/across.mjs starts: the ground across a sidewalk at a few places, as letters.
import { readFileSync, writeFileSync } from 'node:fs';
import { boot, pause } from './boot.mjs';
import { roofY } from '../../src/world/collision';

const [, , part, parts, list, file] = process.argv, all = JSON.parse(readFileSync(list, 'utf8')), mine = all.map((p, i) => [i, ...p]).filter(([i]) => i % parts === +part), s = await boot({ radius: 150, settings: { life: 0 } }), { game: G, world: W } = s, K = W.collision, out = [];
const GROUND = { 1: '.', 2: '.', 3: 'a', 4: 'v', 5: 'p', 6: '_', 7: '-', 8: '-', 9: '-', 11: ',', 12: ',', 13: ',', 14: ',', 24: ',', 25: '-', 30: ':', 31: ':', 32: ':', 45: '=', 48: '-' };
const name = (o, k) => { for (const [id, n] of G.sites.live) if (n.solids?.[k]?.includes(o)) return id; return ''; };
for (const [i, x, z, nx, nz] of mine) {
  const t0 = Date.now(); while (Date.now() - t0 < 9000) { W.update(x, z); G.sites.update(0, x, z); if (W.isReady(x, z, 120) && G.sites.ready(x, z)) break; await pause(); }
  const ux = -nz, uz = nx, rows = [], who = new Map(), g = W.surface(x, z).y;
  for (let a = -8; a <= 8; a++) {
    let row = '';
    for (let o = -6; o <= 6.01; o += 0.3) {
      const X = x + ux * a + nx * o, Z = z + uz * a + nz * o, y = W.surface(X, Z).y, y0 = y + 0.4, y1 = y + 1.8; let c = GROUND[W.classAt(X, Z)] ?? '?';
      const hit = (l, n) => { c = l; const k = `${l} ${n}`; who.set(k, (who.get(k) ?? 0) + 1); }; let built = false;
      for (const p of K.near(X, Z, 0.07)) if (p.z0 < y1 && (p.roof ? roofY(p.roof, X, Z) : p.z1) > y0 && K.blocked(X, Z, y0, y1)) { const h = name(p, 'prisms'), w = Math.max(p.maxX - p.minX, p.maxZ - p.minZ), d = Math.min(p.maxX - p.minX, p.maxZ - p.minZ), t = p.z1 - y; if (built) continue; if (h) { hit('H', h); built = true; } else if (p.steps) hit('S', 'steps'); else if (p.b !== undefined) { hit('B', `house ${((p.minX + p.maxX) / 2).toFixed(0)},${((p.minZ + p.maxZ) / 2).toFixed(0)} ${w.toFixed(0)}x${d.toFixed(0)}`); built = true; } else hit(t < 2.6 && w < 6.6 ? 'C' : 'X', `${w.toFixed(1)}x${d.toFixed(1)}x${t.toFixed(1)}`); }
      for (const f of K.fences(X, Z, 0.07)) if (f.y0 < y1 && f.y1 > y0) hit('F', name(f, 'segs') || 'fence');
      for (const p of K.columns(X, Z, 0.12)) if (!p.soft && p.y0 < y1 && p.y1 > y0 && Math.hypot(p.x - X, p.z - Z) < p.r + 0.12) hit(p.r > 0.15 ? 'T' : 'P', `${name(p, 'posts')} ${p.x.toFixed(1)},${p.z.toFixed(1)} r${p.r.toFixed(2)}`);
      if (c === '_' && Math.abs(y - g) > 0.6) c = '^';
      row += c;
    }
    rows.push(`${String(a).padStart(3)} ${row}`);
  }
  out.push([i, x, z, nx, nz, rows, [...who].sort((p, q) => q[1] - p[1]).slice(0, 8).map(([k, n]) => `${k} (${n})`)]);
}
writeFileSync(file, JSON.stringify(out)); process.exit(0);
