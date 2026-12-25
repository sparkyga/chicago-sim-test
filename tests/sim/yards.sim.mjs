// The playgrounds traced from aerial photos (landmarks/hoods/parks-yards.ts and parks-yards2.ts) and the ball fields beside them: all there, a way in and out of each, up the steps of every tower and down its slide, nobody
// caught behind a backstop. PART=1/3 takes a third.
import { boot, suite } from './boot.mjs';
import { YARDS } from '../../src/landmarks/hoods/parks-yards';
import { YARDS2 } from '../../src/landmarks/hoods/parks-yards2';
import { C } from '../../src/world/classes';

const s = await boot({ radius: 200, settings: { life: 0 } }), { game: g, player: P, world: W } = s, t = suite('yards'), part = process.env.PART ? process.env.PART.split('/').map(Number) : [0, 1];
const R = 0.3, free = (x, z, y) => [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R]].every(([a, b]) => !W.collision.blocked(x + a, z + b, y + 0.35, y + 1.7));
/** Is there a fence, a railing or a backstop between two points? `blocked` knows only what has a volume. */
let stopped = 0;
const side = (ax, az, bx, bz, x, z) => (bx - ax) * (z - az) - (bz - az) * (x - ax), fenced = (x0, z0, x1, z1, y) => W.collision.fences((x0 + x1) / 2, (z0 + z1) / 2, 0.6).some((q) => q.y0 < y + 1 && q.y1 > y + 0.35 && side(q.ax, q.az, q.bx, q.bz, x0, z0) * side(q.ax, q.az, q.bx, q.bz, x1, z1) < 0 && side(x0, z0, x1, z1, q.ax, q.az) * side(x0, z0, x1, z1, q.bx, q.bz) < 0);
/** Everywhere one gets to over the ground from a place, in steps of half a metre: does it lead `far` metres away? */
const out = (x0, z0, far) => { const q = [[0, 0]], been = new Set(['0,0']); while (q.length) { const [i, j] = q.pop(); if (Math.hypot(i, j) * 0.5 > far) return true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${i + a},${j + b}`; if (been.has(k)) continue; been.add(k); const x = x0 + (i + a) * 0.5, z = z0 + (j + b) * 0.5; const y = W.surface(x, z).y; if (free(x, z, y) && !(fenced(x0 + i * 0.5, z0 + j * 0.5, x, z, y) && ++stopped)) q.push([i + a, j + b]); else been.delete(k); } } return false; };
const walk = (q, most = 8) => { for (let n = 0; Math.hypot(P.x - q[0], P.z - q[1]) > 0.35 && n < most; n += 0.05) { s.face(...q); s.hold(['KeyW'], 0.05); } return Math.hypot(P.x - q[0], P.z - q[1]) < 0.5; };
const miss = [], shut = [], up = [], down = [], wet = []; let n = 0, m = 0;
for (const [i, [id, y]] of Object.entries({ ...YARDS, ...YARDS2 }).entries()) {
  if (i % part[1] !== part[0]) continue; n++; await s.go(y.x, y.z); s.run(0.6); const site = g.sites.live.get(`ext:pk-yard-${id}`); if (!site) { miss.push(id); continue; }
  const towers = site.root.userData.towers ?? [], from = [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [4, 3], [-4, -3]].map(([a, b]) => [y.x + a, y.z + b]).find(([x, z]) => free(x, z, W.surface(x, z).y)); if (!from || !out(...from, 45)) shut.push(id);
  for (const [x, z, a, u, h] of towers) {
    m++; const at = (e, f) => [x + e * Math.cos(a) + f * Math.sin(a), z - e * Math.sin(a) + f * Math.cos(a)], c = W.classAt(...at(u + h * 1.55 + 0.6, 0)); if (W.surface(x, z).water || [C.STREET, C.HIGHWAY].includes(c)) wet.push(id);
    await s.put(...at(u, -0.75 - h * 1.25 - 1.4), 0); s.run(0.3); const y0 = P.y, a1 = walk(at(u, -0.1)), top = P.y - y0; if (!a1 || top < h - 0.45) { up.push(`${id} ${x},${z} (${top.toFixed(1)} of ${h} m)`); continue; }
    const b1 = walk(at(u + h * 1.55 + 1.6, 0)); s.run(0.3); if (!b1 || Math.abs(P.y - W.surface(P.x, P.z).y) > 0.35) down.push(`${id} ${x},${z} at ${P.x.toFixed(1)},${P.z.toFixed(1)}`);
  }
}
t.ok(!miss.length, `${n} playgrounds are built when one comes near${miss.length ? `: not ${miss.join(', ')}` : ''}`); t.ok(!shut.length && stopped > 50, `one gets away from each of them, past fences that stopped ${stopped} steps${shut.length ? `: not from ${shut.join(', ')}` : ''}`);
t.ok(!up.length, `${m} towers: up the steps${up.length ? `, except ${up.join('; ')}` : ''}`); t.ok(!down.length, `and down the slide${down.length ? `, except ${down.join('; ')}` : ''}`); t.ok(!wet.length, `none in water or on a street${wet.length ? `: ${wet.join(', ')}` : ''}`);
const caught = [], fields = g.sites.list.filter((q) => /^ext:(pk-field-|nnball|diamond)/.test(q.id)); let k = 0;
for (const [i, f] of fields.entries()) { if (i % part[1] !== part[0]) continue; k++; await s.go(f.x, f.z); s.run(0.4); const from = [[0, 0], [1.5, 0], [0, 1.5], [-1.5, 0]].map(([a, b]) => [f.x + a, f.z + b]).find(([x, z]) => free(x, z, W.surface(x, z).y)); if (!g.sites.live.has(f.id) || !from || !out(...from, 45)) caught.push(f.id); }
t.ok(!caught.length, `${k} diamonds: there, and nobody is caught behind a backstop${caught.length ? `: ${caught.join(', ')}` : ''}`);
t.done();
