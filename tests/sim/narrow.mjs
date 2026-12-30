// One part of what tests/tools/narrow.mjs starts: walks along lines of points and measures how wide the way is there.
import { readFileSync, writeFileSync } from 'node:fs';
import { boot, pause } from './boot.mjs';
import { roofY } from '../../src/world/collision';

const [, , part, parts, list, file] = process.argv, all = JSON.parse(readFileSync(list, 'utf8')), mine = all.slice(Math.round((part * all.length) / parts), Math.round(((+part + 1) * all.length) / parts)), s = await boot({ radius: 150, settings: { life: 0 } }), { game: G, world: W } = s, K = W.collision, bad = [], lawn = [];
/** Paving beside the roadway: what one walks round something on. */
const PAVED = new Set([3, 4, 5, 6, 7, 8, 9, 10, 18, 25, 33, 37, 43, 45, 46, 47, 48]);
/** The widest free way between two places across, in steps of 15 cm: nothing solid, and no step or slope of more than 2 in 3. Where the line of the map lies on the edge of a bank, the level walk beside it counts. */
function widest(x, z, nx, nz, r, g, only) {
  let run = 0, most = 0, was = NaN;
  for (let o = -r; o <= r + 0.001; o += 0.15) {
    const X = x + nx * o, Z = z + nz * o, h = W.surface(X, Z).y, e = K.resolve(X, Z, h + 0.35, h + 1.8, 0.07, 0.05), flat = Math.abs(h - was) < 0.1 || run === 0 || Math.abs(Math.abs(h - was) - 0.12) < 0.03; was = h;
    if (Math.hypot(e.x - X, e.z - Z) > 0.01 || Math.abs(h - g) > 1.5 || (only && !only.has(W.classAt(X, Z)))) run = 0; else most = Math.max(most, run = flat ? run + 0.15 : 0.15);
  }
  return most;
}
/** What stands in the way at a point, as a word: a rule's thing by its kind, one made by hand by the name of its place. */
const hand = (o, k) => { for (const [id, n] of G.sites.live) if (n.solids?.[k]?.includes(o)) return `${id} `; return ''; };
function what(x, z, y0, y1) {
  const o = [], b = [x, z];
  for (const p of K.near(x, z, 0.07)) if (p.z0 < y1 && (p.roof ? roofY(p.roof, x, z) : p.z1) > y0 + 0.05 && K.blocked(x, z, y0 + 0.05, y1) ) { const l = p.rings[0], w = Math.max(p.maxX - p.minX, p.maxZ - p.minZ); o.push(`${hand(p, 'prisms')}${p.steps ? 'steps' : p.b !== undefined ? 'building' : 'block'} ${w.toFixed(1)}x${Math.min(p.maxX - p.minX, p.maxZ - p.minZ).toFixed(1)}x${(p.z1 - y0 + 0.35).toFixed(1)}`); }
  for (const s of K.fences(x, z, 0.07)) if (s.y0 < y1 && s.y1 > y0 + 0.05) o.push(`${hand(s, 'segs')}fence ${(s.y1 - y0 + 0.35).toFixed(1)}`);
  for (const p of K.columns(x, z, 0.07)) if (!p.soft && p.y0 < y1 && p.y1 > y0 + 0.05) o.push(`${hand(p, 'posts')}post r${p.r.toFixed(2)}`);
  return o;
}
let at = [1e9, 1e9];
for (const [x, z, nx, nz] of mine) {
  if (Math.hypot(x - at[0], z - at[1]) > 45) { at = [x, z]; const t0 = Date.now(); while (Date.now() - t0 < 6000) { W.update(x, z); G.sites.update(0, x, z); if (W.isReady(x, z, 120) && G.sites.ready(x, z)) break; await pause(); } }
  const y = W.surface(x, z).y; const g = W.ground ? W.ground(x, z) : y;
  if (!K.near(x, z, 1.6).length && !K.fences(x, z, 1.6).length && !K.columns(x, z, 1.6).length && [-1.2, -0.6, 0, 0.6, 1.2].every((o) => Math.abs(W.surface(x + nx * o, z + nz * o).y - g) < 0.4)) continue; // nothing near by: most of the map
  const best = widest(x, z, nx, nz, 1.5, g);
  if (best >= 1.05) { const w = widest(x, z, nx, nz, 3, g, PAVED); if (w > 0.1 && w < 0.7) lawn.push([x, z, Math.round(w * 100) / 100]); }
  if (best < 1.05) { // the line of the map may be off by a metre or two: how wide is the paving beside it?
    const wide = widest(x, z, nx, nz, 4.5, g, PAVED);
    const why = {}; for (let o = -1.5; o <= 1.501; o += 0.15) { const X = x + nx * o, Z = z + nz * o, h = W.surface(X, Z).y; for (const k of [...(Math.abs(h - g) >= 0.4 ? [`ground ${h > g ? 'up' : 'down'}`] : []), ...what(X, Z, h + 0.35, h + 1.8)]) why[k] = (why[k] ?? 0) + 1; }
    const near = [...G.sites.live.keys()].map((k) => [k, G.sites.list.find((q) => q.id === k)]).filter(([, q]) => q && Math.hypot(q.x - x, q.z - z) < 25).sort((a, b) => Math.hypot(a[1].x - x, a[1].z - z) - Math.hypot(b[1].x - x, b[1].z - z)).slice(0, 3).map(([k]) => k); bad.push([x, z, Math.round(best * 100) / 100, Math.round((y - g) * 100) / 100, near.join(' '), Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${k} (${n})`).join(', '), Math.round(wide * 100) / 100]); }
}
writeFileSync(file, JSON.stringify([bad, lawn])); console.log(`part ${part}: ${mine.length} points, ${bad.length} narrow`); process.exit(0);
