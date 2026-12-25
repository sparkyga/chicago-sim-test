// One part of what tests/tools/things.mjs starts: goes over a strip of the map tile by tile and writes down which things along the streets stand in something that the finished game has there, or before a door.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { parsePack } from '../../src/world/format';
import { THINGS as T } from '../../src/world/build/street';
import { boot, pause } from './boot.mjs';

const [, , part, parts, file, known] = process.argv, fine = new Set(known && existsSync(known) ? JSON.parse(readFileSync(known, 'utf8')) : []), good = [], id = (t, x, z) => `${t}:${Math.round(x * 8)}:${Math.round(z * 8)}`, s = await boot({ radius: 150, settings: { life: 0 } }), { game: G, world: W } = s, { x0, z0, chunk } = W.man, K = W.collision, bad = [], why = {}, R = { [T.PAY]: 0.28, [T.SIGN]: 0.12, [T.PLANTER]: 0.46, [T.NEWS]: 0.24, [T.BOARD]: 0.28, [T.WAND]: 0.2, [T.HUMP]: 0.2 };
for (const q of G.sites.list) if (q.r !== 'chunk' && q.r < 330) q.r = 330;
const b = gunzipSync(readFileSync(`${process.env.SIM_ROOT}/public/data/street.bin`)), { a: A, m: M } = parsePack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), open = new Set(); // tiles with something that no run has found good yet
for (let i = 0; i < A.x.length; i++) { const x = M.x0 + A.x[i] / 8, z = M.z0 + A.z[i] / 8; if (R[A.t[i]] && !fine.has(id(A.t[i], x, z))) open.add(`${Math.floor((x - x0) / chunk)}:${Math.floor((z - z0) / chunk)}`); }
const all = W.man.chunks.filter(([i, j]) => open.has(`${i}:${j}`)).sort((p, q) => p[0] - q[0] || (p[0] % 2 ? q[1] - p[1] : p[1] - q[1])), mine = all.slice(Math.round((part * all.length) / parts), Math.round(((+part + 1) * all.length) / parts));
let n = 0; const mean = Object.fromEntries(Object.entries(T).map(([k, v]) => [v, k]));
for (const [i, j] of mine) {
  const x = x0 + (i + 0.5) * chunk, z = z0 + (j + 0.5) * chunk, t0 = Date.now();
  while (Date.now() - t0 < 6000) { W.update(x, z); G.sites.update(0, x, z); if (W.isReady(x, z, 120) && G.sites.ready(x, z)) break; await pause(); }
  const c = W.chunkAt(x, z), q = chunk / 65535; if (!c?.raw.pt) continue;
  for (let k = 0; k < c.raw.pt.length; k++) {
    const t = c.raw.pt[k], r = R[t], X = c.x0 + c.raw.px[k] * q, Z = c.z0 + c.raw.py[k] * q; if (!r || fine.has(id(t, X, Z))) continue; n++;
    const a = (c.raw.pa[k] / 256) * Math.PI * 2, half = t === T.HUMP ? c.raw.pv[k] / 20 - 0.4 : 0, y = c.H.at(X - c.x0, Z - c.z0) + (t === T.HUMP || t === T.WAND ? 0 : 0.12);
    const own = K.posts.near(X, Z, 0.4, []).filter((p) => Math.hypot(p.x - X, p.z - Z) < 0.03); K.remove({ prisms: [], segs: [], posts: own });
    const say = (what) => { bad.push([Math.round(X * 10) / 10, Math.round(Z * 10) / 10, 0.8]); why[`${mean[t]} ${what}`] = (why[`${mean[t]} ${what}`] ?? 0) + 1; if (process.env.SAY) console.log(mean[t], what, X.toFixed(1), Z.toFixed(1)); };
    let hit = '';
    for (const [u, w] of t === T.WAND ? [[-2, 0], [0, 0], [2.2, 0]] : half ? [[0, -half], [0, -half / 2], [0, 0], [0, half / 2], [0, half]] : [[0, 0]]) {
      const px = X + u * Math.cos(a) + w * Math.sin(a), pz = Z - u * Math.sin(a) + w * Math.cos(a), e = K.resolve(px, pz, y + 0.3, y + 2, r, 0.05);
      if (Math.hypot(e.x - px, e.z - pz) > 0.03) hit ||= 'in something'; if (Math.abs(W.surface(px, pz).y - y) > 0.35) hit ||= 'not on the ground';
    }
    // Two walkers' widths straight out of every door stay free.
    if (!hit && c.doors && t !== T.WAND && t !== T.HUMP) for (let d = 0; d < c.doors.length; d += 4) { const ux = Math.cos(c.doors[d + 2]), uz = -Math.sin(c.doors[d + 2]), ex = X - c.x0 - c.doors[d], ez = Z - c.z0 - c.doors[d + 1], l = ex * ux + ez * uz; if (l > -0.3 && l < Math.min(5, Math.max(2.5, c.doors[d + 3])) && Math.abs(ex * uz - ez * ux) < r + 0.4) { hit = 'before a door'; break; } }
    if (hit) say(hit); else good.push(id(t, X, Z));
    K.add({ prisms: [], segs: [], posts: own });
  }
}
writeFileSync(file, JSON.stringify({ bad, good })); console.log(`part ${part}: ${mine.length} tiles, ${n} things, ${JSON.stringify(why)}`); process.exit(0);
