// One part of what tests/tools/poles.mjs starts: goes over a strip of the map tile by tile and writes down which poles of the alleys stand in something that the finished game has there.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { POLE, tall } from '../../src/world/build/alleys';
import { boot, pause } from './boot.mjs';

const [, , part, parts, file, known] = process.argv, fine = new Set(known && existsSync(known) ? JSON.parse(readFileSync(known, 'utf8')) : []), good = [], s = await boot({ radius: 150, settings: { life: 0 } }), { game: G, world: W } = s, { x0, z0, nx, chunk } = W.man, K = W.collision, bad = [], why = {};
for (let i = 0; i < 200 && !W.lines; i++) await pause(25);
const P = W.lines.all, by = new Map(); for (let i = 0; i < P.n; i++) if (!fine.has(`${P.x[i]},${P.z[i]}`)) { const k = `${Math.floor((P.x[i] - x0) / chunk)}:${Math.floor((P.z[i] - z0) / chunk)}`; if (!by.has(k)) by.set(k, []); by.get(k).push(i); }
for (const q of G.sites.list) if (q.r !== 'chunk' && q.r < 330) q.r = 330;
const T = W.man.chunks.filter(([i, j]) => by.has(`${i}:${j}`)).sort((p, q) => p[0] - q[0] || (p[0] % 2 ? q[1] - p[1] : p[1] - q[1])), mine = T.slice(Math.round((part * T.length) / parts), Math.round(((+part + 1) * T.length) / parts));
const say = (i, what, x = P.x[i], z = P.z[i]) => { bad.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, what === 'cleared away' || what === 'under something' ? 9 : 1.4]); why[what] = (why[what] ?? 0) + 1; if (process.env.SAY) console.log(what, x.toFixed(1), z.toFixed(1)); };
let n = 0;
for (const [i, j] of mine) {
  const x = x0 + (i + 0.5) * chunk, z = z0 + (j + 0.5) * chunk, t0 = Date.now();
  while (Date.now() - t0 < 6000) { W.update(x, z); G.sites.update(0, x, z); if (W.isReady(x, z, 120) && G.sites.ready(x, z)) break; await pause(); }
  const c = W.chunkAt(x, z), q = chunk / 65535, up = []; if (!c) { console.log('no tile', i, j); continue; }
  for (let k = 0; k < (c.raw.pt?.length ?? 0); k++) if (c.raw.pt[k] === POLE) up.push([c.x0 + c.raw.px[k] * q, c.z0 + c.raw.py[k] * q]);
  for (const o of by.get(`${i}:${j}`)) {
    const px = P.x[o], pz = P.z[o], y = P.y[o], h = tall(P.id[o]); n++;
    if (!up.some((u) => Math.hypot(u[0] - px, u[1] - pz) < 0.05)) { say(o, 'cleared away'); continue; }
    // Anything but itself and what moves or is parked: walls, fences, posts, trunks, and what hangs over the alley.
    const own = K.posts.near(px, pz, 0.3, []).filter((p) => Math.hypot(p.x - px, p.z - pz) < 0.03);
    K.remove({ prisms: [], segs: [], posts: own });
    const cars = K.near(px, pz, 0.4).slice().filter((p) => p.style === -1 && p.z1 - p.z0 < 3);
    K.remove({ prisms: cars, segs: [], posts: [] });
    const r = K.resolve(px, pz, y + 0.3, y + 2.5, 0.24, 0.05), over = K.blocked(px, pz, y + 2.5, y + h);
    K.add({ prisms: cars, segs: [], posts: own });
    const shuts = own.some((p) => { p.soft = undefined; return K.closes(p); }); // then it would not be solid
    if (Math.hypot(r.x - px, r.z - pz) > 0.03) { const p = K.posts.near(px, pz, 0.6, []).filter((v) => Math.hypot(v.x - px, v.z - pz) < v.r + 0.26 && Math.hypot(v.x - px, v.z - pz) > 0.03).length, w = K.near(px, pz, 0.3).length; say(o, p ? 'in a post or trunk' : w ? 'in a wall or step' : 'in a fence'); } else if (over) say(o, 'under something'); else if (shuts) say(o, 'closes a gap'); else if (Math.abs(W.surface(px, pz).y - y) > 0.45) say(o, 'not on the ground'); else good.push(`${px},${pz}`);
  }
}
writeFileSync(file, JSON.stringify({ bad, good })); console.log(`part ${part}: ${mine.length} tiles, ${n} poles, ${JSON.stringify(why)}`); process.exit(0);
