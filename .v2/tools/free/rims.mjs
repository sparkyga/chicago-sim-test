// What closes the places of a sweep that have no way out: the lowest rim around each, and what it is made of.   rims.mjs SWEEPFILE [min m2]
import { readFileSync, writeFileSync } from 'node:fs';
import { boot } from '@/tests/sim/boot.mjs';
import { CELL, Field, load, REAL } from '@/tests/sim/ways.mjs';
import { inPrism } from '@/src/world/collision';
const [file, min = 0] = process.argv.slice(2), J = JSON.parse(readFileSync(`${file}.json`)), s = await boot({ radius: 200, settings: { life: 0 } }), W = s.world, out = [];
const list = J.closed.filter((c) => !c.pen && c.m2 >= +min).sort((a, b) => Math.floor(a.z / 160) - Math.floor(b.z / 160) || a.x - b.x);
for (const c of list) {
  await load(s, c.x, c.z, 60);
  const S = Math.min(120, Math.max(24, Math.max(c.w, c.d) * 1.3 + 12)), F = new Field(Math.floor(c.x - S / 2), Math.floor(c.z - S / 2), Math.ceil(S / CELL), Math.ceil(S / CELL)); F.tile(W, F.x0, F.z0, S + 1); F.done();
  const p0 = F.find(c.x, c.y, c.z, 1); if (p0 < 0) { out.push({ ...c, rim: null }); continue; }
  const q = [p0], has = new Set(q); let best = [1e9, null], roofed = 0;
  for (let h = 0; h < q.length && h < 40000; h++) { const a = F.at(q[h]), y = F.height(q[h]); for (const d of [1, -1, F.nx, -F.nx]) for (const p of F.all(a + d)) { if (has.has(p)) continue; const e = F.height(p); if (Math.abs(e - y) < 0.6 && F.flags(p) & REAL) { has.add(p); q.push(p); } else if (e > y + 0.6 && e - c.y < best[0]) best = [e - c.y, p]; } }
  let what = '?';
  if (best[1] !== null) { const x = F.x(F.at(best[1])), z = F.z(F.at(best[1])), r = 0.6, y = c.y + best[0]; const P = W.collision.prisms.near(x, z, r, []).filter((p) => Math.abs((p.roof ? y : p.z1) - y) < 0.06 || p.roof), G = W.collision.segs.near(x, z, r, []).filter((g) => Math.abs(g.y1 - y) < 0.06), O = W.collision.posts.near(x, z, r, []).filter((g) => Math.abs(g.y1 - y) < 0.06); what = P.length ? `prism ${P[0].style}` : G.length ? 'seg' : O.length ? 'post' : 'floor or deck'; }
  const f = W.floor(c.x, c.z, c.y + 0.4);
  out.push({ x: c.x, z: c.z, y: c.y, m2: c.m2, on: f.kind, style: f.prism?.style, cls: f.cls, under: c.under, rim: best[1] === null ? null : +best[0].toFixed(2), what });
}
writeFileSync(`${file}.rims.json`, JSON.stringify(out));
const H = {}; for (const o of out) { const k = o.rim === null ? 'none' : o.rim < 1.2 ? 'a <1.2' : o.rim < 2.4 ? 'b <2.4' : o.rim < 3.4 ? 'c <3.4' : o.rim < 6 ? 'd <6' : o.rim < 12 ? 'e <12' : 'f 12+'; const g = `${k} | on ${o.on} | ${o.what}${o.under ? ' | under' : ''}`; (H[g] ??= []).push(o); }
for (const [k, v] of Object.entries(H).sort((a, b) => a[0] < b[0] ? -1 : 1)) console.log(k.padEnd(52), String(v.length).padStart(4), `${v.reduce((a, o) => a + o.m2, 0).toFixed(0)} m2`.padStart(9), v.sort((a, b) => b.m2 - a.m2).slice(0, 3).map((o) => `(${o.x}, ${o.z}, ${o.y}) ${o.m2} m2 rim ${o.rim}`).join('  '));
process.exit(0);
