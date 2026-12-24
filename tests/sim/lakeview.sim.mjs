// The landmarks of Lake View and of the park beside it: what they cost, that the statues are finished before one stands in front of them, and that every
// porch, terrace, bridge and beach built by hand can be walked, up and down again.
import { boot, pause, suite, work } from './boot.mjs';
import { FRONTS } from '../../src/landmarks/exteriors/fronts';

const t = suite('lakeview'), s = await boot({ settings: { life: 0 } }), { player: P, world: W, game: g, input } = s, f = (v) => +v.toFixed(1), some = (l) => (l.length ? `: ${l.slice(0, 6).join('; ')}` : '');
const settle = () => s.run(0.3, undefined, 1 / 30);

/** Walk through world points like someone who holds W and steers. Gives the heights at the points, or says where it went no further. */
const walk = async (pts, y) => {
  await s.put(...pts[0], 0, y); s.run(0.2); const h = [f(P.y)]; input.set('KeyW', true); let stop = null;
  for (const [i, [x, z]] of pts.entries()) {
    if (!i) continue; let best = 1e9, still = 0;
    for (let n = 0; n < 1500; n++) { const d = Math.hypot(x - P.x, z - P.z); if (d < 0.5) break; if (d < best - 0.05) { best = d; still = 0; } else if (++still > 70) { stop = `point ${i} (${x.toFixed(1)}, ${z.toFixed(1)}), ${d.toFixed(1)} m short at height ${f(P.y)}`; break; } s.face(x, z); s.frame(1 / 30); }
    if (stop) break; h.push(f(P.y));
  }
  input.set('KeyW', false); settle(); return { h, stop };
};
/** Frame of a hand-built place: local x and z to the world. */
const frame = (x0, z0, a) => (x, z) => [x0 + x * Math.cos(a) + z * Math.sin(a), z0 - x * Math.sin(a) + z * Math.cos(a)];
const way = async (what, pts, good) => { const r = await walk(pts), b = r.stop ? r : await walk([...pts].reverse(), r.h.at(-1) + 0.3); const ok = !r.stop && !b.stop && good(r.h, b.h); t.ok(ok, `${what}: up through ${r.h.join(', ')} m${r.stop ? `, stuck at ${r.stop}` : ''}${r.stop ? '' : b.stop ? `; on the way back stuck at ${b.stop}` : ', and back'}`); };

// --------------------------------------------------------------- statues, modelled on the way ----
for (const [id, dx, dz] of [['ext:signal', -1, 0.1], ['ext:alarm', 0.2, 1], ['ext:oglesby', -0.64, 0.77]]) {
  const q = g.sites.list.find((e) => e.id === id), l = Math.hypot(dx, dz), at = (d) => [q.x + (dx / l) * d, q.z + (dz / l) * d]; await s.put(...at(300), 0); s.run(0.3); const slices = []; let d = 215, done = 0, before = 0, seen = false;
  while (d > 40) { [P.x, P.z] = at(d); P.y = Math.max(W.surface(P.x, P.z).y, 0.2); P.vy = 0; s.frame(1 / 30); await pause(); const b = g.sites.live.get(id); if (b && !seen) { seen = true; before = b.root.children.length; const u = b.update; b.update = (e, r) => { slices.push(work(() => u(e, r))); }; } if (b && !done && b.root.children.length > before) done = d; d -= 0.3; }
  // What counts is that the work is cut into small pieces, on any machine: the first few may be longer, while the engine warms up.
  slices.sort((a, b) => b - a); const all = slices.reduce((a, b) => a + b, 0), part = (n) => (slices[n] ?? 0) / all;
  t.ok(seen && done > 60 && part(0) < 0.15 && part(5) < 0.05, `${id.slice(4)}: ${done ? `finished ${done.toFixed(0)} m away` : seen ? 'never finished' : 'never built'}, ${all.toFixed(0)} ms of work in ${slices.filter((v) => v > 0.5).length} slices, the longest ${(part(0) * 100).toFixed(0)}% of it and after warming up ${(part(5) * 100).toFixed(0)}%`);
}

// --------------------------------------------------------------- walks ----
const M = frame(1247.26, -742.76, 0.6007), X = (o, q) => M(-43.2 - 0.2235 * o + 0.9747 * q, 14.7 + 0.9747 * o + 0.2235 * q), BW = (o, q) => M(-14.3 - 0.8928 * o + 0.4505 * q, 41.3 - 0.4505 * o - 0.8928 * q);
await way('Nature museum, from the path to the terrace', [X(8.6, -2.3), X(6.3, -2.2), X(0.8, -2.2), X(0.75, -0.7), X(0.75, 1.3), M(-30, 25)], (h) => h.at(-1) > 8.4 && h.at(-1) < 8.8);
await way('and on to the birdwalk, its point over the pond and the deck', [X(0.75, -0.9), X(1.3, -0.78), X(7.9, -0.78), BW(38.2, 1.6), BW(45, 1.2), BW(30, 1.3), BW(8, 1.3), BW(2.4, 1.2), M(-16.6, 30.5)], (h) => h[4] > 12.5 && h.at(-1) > 12.5);
await way('the ravine from the lobby to the shore, under the bridge', [M(-19, 8), M(-29, 4.6), M(-40, 3.7), M(-47, 3.7), M(-53.5, 3.7)], (h) => Math.max(...h) < 4.8);
await way('the bridge over it', [M(-48.6, 18), M(-47.6, 12.4), M(-46.2, 3.4), M(-44.6, -6), M(-43.7, -10)], (h) => h[2] > 6.6);
await way('the forecourt from the drive to the doors', [M(25, 26.4), M(15, 20.4), M(7, 16), M(1.4, 15.2)], (h) => h.at(-1) > 4.7 && h.at(-1) < 5.1);
const D = (x, z) => [696.14 - 0.394 * x + 0.919 * z, -1162.085 - 0.919 * x - 0.394 * z]; await way('Dewes mansion, nine steps to the door', [D(7.4, 0), D(4.6, 0), D(1.7, 0), D(0.95, 0)], (h) => h.at(-1) - h[0] > 1.7);
await way('the porch of 1048 Oakdale', [[-484.86, -1711.2], [-484.86, -1714.4], [-484.86, -1718], [-484.9, -1718.4]], (h) => h.at(-1) - h[0] > 1.9);
const A = frame(-1155.45, -1762.95, 0.0245); await way('St. Alphonsus, over the terrace from end to end', [A(3.6, 19), A(3.6, 14), A(3.6, 0), A(3.6, -14), A(3.6, -19)], (h) => h[2] > 7.8 && h[0] < 7);
const L = frame(1605, -788.3, Math.atan2(-61.3, 44.5)); await way('Theater on the Lake, veranda and patio', [L(-2, -18.4), L(-2, -13.2), L(12, -13.2), L(35.4, -13.2), L(38.6, -10.6), L(42.4, -4)], (h) => h.at(-1) > h[0] + 0.1);
const R = frame(1034.305, -1084.705, Math.atan2(-0.8302, -0.5574)); await way('North Pond, from the path over the terrace to the door of the restaurant, and along the front to the other path', [[1018.4, -1080], R(9.5, 5), R(4, 5.6), R(1.8, 5.6), R(1.75, 0.7), R(1.75, -5.2), R(4.5, -7.6), [1040.6, -1075.6]], (h) => h[3] - h[1] > 0.6);
const Y0 = frame(1316.135, -919.155, Math.atan2(0.2095, 0.978)); await way('Diversey Yacht Club, from the quay onto the terrace', [Y0(6.5, 8), Y0(4.9, 8), Y0(3.2, 7.4), Y0(3.3, 11.6)], (h) => h.at(-1) > h[0] - 0.4);
await way('the platform in the bird sanctuary', [[849.4, -3221.6], [847, -3221.8], [844.2, -3222.1]], (h) => h.at(-1) - h[0] > 0.4);
await way('the dog beach, through both gates and into the water', [[793.6, -2810.3], [796.5, -2809.1], [798.4, -2807], [797.2, -2805.7], [796.5, -2804.5], [796.9, -2802.4], [803, -2801], [806.6, -2796.4], [808, -2794]], (h) => h.at(-1) < 0.9);

// --------------------------------------------------------------- what they cost ----
const ids = ['schubas', 'tiedhouse', 'briar', 'athenaeum', 'terracotta', 'lathrop', 'lathropnorth', 'lathropfar', 'lathropsouth', 'lathropplay', 'pawnshop', 'haring', 'theateronthelake', 'notebaert', 'prairie', 'goethe', 'hamilton', 'alarm', 'signal', 'kwanusila', 'dewes', 'brewster', 'birds', 'dogbeach', 'yachtclub', 'northpond', 'warminghouse', 'oglesby', 'harborhouses', 'diverseyclub'].map((i) => `ext:${i}`), sites = g.sites.list, gone = ids.filter((i) => !sites.some((q) => q.id === i)), heavy = [], slow = [], many = []; let sum = 0;
for (const id of ids.filter((i) => !gone.includes(i))) {
  const q = sites.find((e) => e.id === id); await s.put(q.x, q.z, 0); for (let n = 0; n < 80; n++) { s.run(0.1); await pause(4); if (n > 6 && g.sites.live.get(id)) break; } // a group is built again when the map around it has arrived
  let best = 1e9; for (let i = 0; i < 6; i++) best = Math.min(best, work(() => q.build()));
  let tri = 0, calls = 0; g.sites.live.get(id)?.root.traverse((o) => { if (o.geometry) { calls++; tri += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; } });
  sum += tri; if (tri > 90000 || !tri) heavy.push(`${id.slice(4)} ${Math.round(tri / 1000)}k`); if (calls > 12) many.push(`${id.slice(4)} ${calls}`); if (best > 40) slow.push(`${id.slice(4)} ${best.toFixed(0)} ms`);
}
t.ok(!gone.length && !g.sites.broken.size, `${ids.length} landmarks stand${some([...gone, ...g.sites.broken])}`);
t.ok(!heavy.length && !many.length, `none has more than 90,000 triangles or 12 draw calls, ${Math.round(sum / ids.length / 1000)}k triangles on average${some([...heavy, ...many])}`);
t.ok(!slow.length, `none takes longer than 40 ms to build, even here${some(slow)}`);

// --------------------------------------------------------------- arriving ----
// A jump ends in front of finished buildings: nothing near the player is taken away and built again while they look at it.
const twice = [], never = []; let looked = 0;
for (const id of ['notebaert', 'northpond', 'lathrop', 'dewes', 'athenaeum', 'schubas', 'totl', 'diverseyharbor', 'terracotta', 'dogbeach']) {
  await s.go(1793, 214); s.run(0.2); g.goTo(FRONTS[id][0], FRONTS[id][1]); let n0 = 0; for (; n0 < 3000 && !g.settled; n0++) { g.frame(0); await pause(1); } if (n0 === 3000) never.push(id); // time stands still on the way, as in the game
  const was = sites.filter((q) => q.id.startsWith('ext:') && Math.hypot(q.x - P.x, q.z - P.z) < 150).map((q) => [q.id, g.sites.live.get(q.id)]); looked += was.length;
  for (let n = 0; n < 60; n++) { s.frame(1 / 30); await pause(4); } for (const [k, b] of was) if (b && g.sites.live.get(k) !== b) twice.push(`${k.slice(4)}, seen from ${id}`);
}
t.ok(looked > 15 && !twice.length && !never.length, `after a jump ${looked} groups near ten arrivals stay as they are${some([...twice, ...never.map((i) => `no landing at ${i}`)])}`);

// --------------------------------------------------------------- Lathrop Homes ----
await s.put(-2430, -1165, 0); let earth = 0; for (let x = -2520; x <= -2362; x += 2) for (let z = -1345; z <= -985; z += 2) if (W.chunkAt(x, z) && W.classAt(x, z) === 24) earth++;
t.ok(earth < 60, `Lathrop is no building site any more (${earth} spots of bare earth left)`);
t.done();
