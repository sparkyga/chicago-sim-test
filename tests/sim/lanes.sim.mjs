// Every lane and every turn of the traffic, driven by a point: road under the wheels, no step and no gap in the air, nothing solid in the way, room above for a bus.
// By default the places that were mended, all underpasses and a random tenth of the map; SIM_ALL=1 looks at all of it (five minutes), SIM_SEED repeats a choice.
import { STRETCHES } from '../../src/landmarks/exteriors/underpasses.data';
import { UNDER_DRIVE } from '../../src/landmarks/exteriors/viaducts.data';
import { PASSAGES } from '../../src/landmarks/exteriors/passages.data';
import { boot, pause, suite } from './boot.mjs';

const t = suite('lanes'), s = await boot({ settings: { life: 0 }, radius: 240 }), { world: W, game: G } = s, SIDE = 200, seed = Number(process.env.SIM_SEED ?? Date.now() % 100000); let r = seed || 1;
const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647), some = (a) => (a.length ? `: ${a.slice(0, 8).join('; ')}` : '');
for (let i = 0; i < 900 && !G.street.net; i++) await pause(10);
const N = G.street.net, cells = new Map(), key = (x, z) => `${Math.floor(x / SIDE)},${Math.floor(z / SIDE)}`;
/** Points every 1.5 m with the height that the traffic expects there, as in traffic.ts. */
const add = (P, id, kind, up, rough) => { for (let i = 0; i + 1 < P.n; i++) { const l = P.s[i + 1] - P.s[i], n = Math.max(1, Math.ceil(l / 1.5)), h = Math.hypot(P.x[i + 1] - P.x[i], P.z[i + 1] - P.z[i]) || 1; for (let k = 0; k < n; k++) { const f = k / n, x = P.x[i] + (P.x[i + 1] - P.x[i]) * f, z = P.z[i] + (P.z[i + 1] - P.z[i]) * f, c = key(x, z); if (!cells.has(c)) cells.set(c, []); cells.get(c).push([x, z, (P.x[i + 1] - P.x[i]) / h, (P.z[i + 1] - P.z[i]) / h, id, kind, up(P, i, f), rough]); } } };
for (let k = 0; k < N.tracks; k++) { const w = N.way[k]; if (N.sort[k] !== 3 && !N.shut[w] && !N.dead[k]) add(N.path(k), `lane ${k}`, N.kind[w >> 1], (P, i, f) => N.deck(w, P.r[i] + (P.r[i + 1] - P.r[i]) * f), false); }
for (let m = 0; m < N.moves; m++) {
  const a = N.start[m], b = N.out[m]; if (N.sort[a] === 3 || N.shut[N.way[a]] || N.shut[N.way[b]] || N.dead[b] || N.dead[a]) continue;
  const p = N.path(a), from = N.deck(N.way[a], p.r[p.n - 1]), to = N.deck(N.way[b], N.path(b).r[0]);
  add(N.curve(m), `turn ${m}`, N.kind[N.way[a] >> 1], (P, i, f) => (from !== null && to !== null ? from + ((to - from) * (P.s[i] + (P.s[i + 1] - P.s[i]) * f)) / P.len : from ?? to), from === null || to === null);
}
const height = (x, z, up, rough) => { const g = W.top(x, z); if (up === null) return g.water ? 0 : g.y; const tol = rough ? 2.2 : 1.1; let top = !g.water && Math.abs(g.y - up) < tol ? g.y : -1e9; const take = (h) => { if (Math.abs(h - up) < tol && h > top) top = h; }; W.chunkAt(x, z)?.decks?.each(x, z, take); W.walks.each(x, z, take); return top > -1e8 ? top : rough && !g.water ? g.y : up; };

// The tunnel to Belmont Harbor, the ramp in the trench, the two walkways over streets, Ashland and Elston Avenue, all crossings of the river, the railroad over North and Division.
const ALWAYS = [[1161, -2041], [2178, 1940], [-3012, 1888], [995, -1566], [-1475, 352], [-1336, 244], [-2333, -895], [-565, 1022], [166, 2000], [-1535, -245], [-1482, -175], [-615, 1832], [44, 1820], [-2024, -563], [-2712, -1359], [-1185, 337], [-1155, 1033], [-867, 1839], [-1888, -848]].map(([x, z]) => key(x, z));
// Whatever lowers a sidewalk must not take the street above with it: all underpasses, in every run.
for (const { runs: [q] } of PASSAGES) for (const [x, z] of q.at) ALWAYS.push(key(x, z)); // and the tunnels for walkers
for (const L of [...STRETCHES.map((q) => q[1]), UNDER_DRIVE.map((u) => u.at)]) for (const [x, z] of L) for (const [u, v] of [[0, 0], [22, 0], [-22, 0], [0, 22], [0, -22]]) ALWAYS.push(key(x + u, z + v));
const list = [...cells.keys()].filter((k) => process.env.SIM_ALL || ALWAYS.includes(k) || rnd() < 0.1).sort((a, b) => { const [i, j] = a.split(',').map(Number), [k, l] = b.split(',').map(Number); return i - k || (i % 2 ? l - j : j - l); });
/** Wait until the whole square is there, with the hand-made roads on it, which are built one by one: half a map would look like a hole. */
const settle = async (x, z) => { let calm = 0, was = -1; for (let k = 0; k < 600 && calm < 12; k++) { s.frame(); await pause(); const n = W.stats.built, all = [-1, 0, 1].every((a) => [-1, 0, 1].every((b) => W.isReady(x + a * 97, z + b * 97, 9) && G.sites.ready(x + a * 97, z + b * 97))); calm = all && n === was ? calm + 1 : 0; was = n; } };
const wet = [], step = [], air = [], wall = [], low = []; let n = 0; const late = [];
for (const c of list) {
  const [i, j] = c.split(',').map(Number), last = new Map(); await s.put((i + 0.5) * SIDE, (j + 0.5) * SIDE, 0, 30); await settle((i + 0.5) * SIDE, (j + 0.5) * SIDE);
  if (!W.inPlay((i + 0.5) * SIDE, (j + 0.5) * SIDE)) continue; // road works stand in the last lanes
  for (const [x, z, ux, uz, id, kind, up, rough] of cells.get(c)) {
    if (!W.inPlay(x, z)) continue; if (!W.isReady(x, z, 5)) { late.push(`${x.toFixed(0)}, ${z.toFixed(0)}`); continue; } n++;
    const y = height(x, z, up, rough), was = last.get(id), at = `${id} at ${x.toFixed(0)}, ${z.toFixed(0)}`; last.set(id, [x, z, y]);
    if (was && Math.hypot(x - was[0], z - was[1]) < 2.2 && Math.abs(y - was[2]) > 0.35) step.push(`${at} ${(y - was[2]).toFixed(2)} m`);
    const f = W.floor(x, z, y + 0.6); if (f.kind === 'water') wet.push(at); else if (y - f.y > 0.25) air.push(`${at} ${(y - f.y).toFixed(2)} m`);
    // Alleys are narrow: there a car keeps to the middle.
    for (const o of kind < 4 ? [-0.8, 0, 0.8] : [0]) if (W.collision.blocked(x - uz * o, z + ux * o, y + 0.5, y + 1.6)) { wall.push(at); break; }
    const h = W.ceiling(x, z, y + 1.2) - y; if (h < (kind < 4 ? 3.2 : 2.4)) low.push(`${at} ${h.toFixed(1)} m`);
  }
}
const seeded = `(SIM_SEED=${seed})`;
t.ok(!late.length, `every square was there in full when it was looked at${some(late)}`);
t.ok(n > 30000 && wet.length === 0, `${n} points in ${list.length} squares, all of them on a road ${seeded}${some(wet)}`);
t.ok(step.length <= 2, `the road has no steps${some(step)}`); // a hairline where two pieces of the map meet can swallow a point
t.ok(air.length <= 2, `nobody drives on air${some(air)}`);
t.ok(!wall.length, `nothing solid stands in a lane${some(wall)}`);
// The pit of the tunnel to Belmont Harbor lies across the border of two blocks: seen from the north, when only one of them has come, the Drive runs over it all the same. And no gap where the bridge over LaSalle Drive ends.
{ await s.put(1100, -2302, 0); await settle(1100, -2302); const y = W.floor(1160, -2055, 7).y; t.ok(W.chunkAt(1160, -2055) && !W.chunkAt(1161, -2041) && Math.abs(y - 6.1) < 0.2, `the Drive runs over the tunnel from afar too, at ${y.toFixed(1)} m`);
  await s.put(1990, 830, 0); await settle(1990, 830); const gaps = []; for (let z = 788; z < 810; z += 0.2) for (let x = 1957; x < 1978; x += 0.2) if (W.classAt(x, z) === 2 && W.floor(x, z, 9.9).y < 8.5 && W.floor(x + 0.9, z, 9.9).y > 8.7 && W.floor(x - 0.9, z, 9.9).y > 8.7) gaps.push(`${x.toFixed(1)}, ${z.toFixed(1)}`); t.ok(!gaps.length, `nor a gap where its bridge over LaSalle Drive ends${some(gaps)}`); }
t.ok(!low.length, `a bus fits under everything on the streets, a car in the alleys${some(low)}`);

// The sidewalks below the railroad and the expressways lie level, with room for the tallest (1.8 m at the edge of a slab, else more than 2.1), and the bank stays behind its wall.
{ const bad = [], stuck = []; let m = 0; const P = s.player; for (const [side, L] of STRETCHES) {
    const mid = L[L.length >> 1]; if (!W.inPlay(mid[0], mid[1])) continue; await s.put(mid[0], mid[1], 0, mid[2] + 1); s.run(0.2); let was = null;
    for (let i = 0; i + 1 < L.length; i++) for (let f = 0; f < 1; f += 0.2) { const x = L[i][0] + (L[i + 1][0] - L[i][0]) * f, z = L[i][1] + (L[i + 1][1] - L[i][1]) * f, y = W.surface(x, z).y, want = L[i][2] + (L[i + 1][2] - L[i][2]) * f, at = `${x.toFixed(0)}, ${z.toFixed(0)}`; m += 0.6; if (was !== null && Math.abs(y - was) > 0.3) bad.push(`step at ${at}`); was = y; if (y > want + 0.35) bad.push(`bank at ${at}`); if (W.ceiling(x, z, y + 1) - y < 1.8) bad.push(`low at ${at}`); }
    // And through it on foot, from one end to the other. Whoever meets a post or a sign steps aside.
    const [u, , ] = L[L.length - 1], v = L[L.length - 1][1]; await s.put(L[0][0], L[0][1], 0, L[0][2] + 0.6); const left = () => Math.hypot(P.x - u, P.z - v);
    for (let k = 0; k < 9 && left() > 1.2; k++) { let best = left(), calm = 0; s.hold(['KeyW'], 30, () => { s.face(u, v); const d = left(); if (d < best - 0.05) { best = d; calm = 0; } else calm++; return d < 1.2 || calm > 25; }); if (left() > 1.2) { s.face(u, v); s.hold([k % 2 ? 'KeyA' : 'KeyD'], 0.3 + k * 0.12); } }
    if (left() > 1.2) stuck.push(`${P.x.toFixed(0)}, ${P.z.toFixed(0)}, ${left().toFixed(0)} m short`);
  }
  // The same below Lake Shore Drive and at the mouth of Diversey Harbor: in the middle between wall and curb, both ways. The narrow ledges are no walks.
  const ways = [[[1463, -1380.4], [1497, -1380.4], [1518.6, -1380.2], [1523, -1377.4], [1529, -1373]]]; for (const u of UNDER_DRIVE) for (const S of [u.left, u.right]) if (!S.curb) ways.push(S.line.map(([q, o], i) => { const c = (o + (typeof S.walk === 'number' ? S.walk : S.walk[i])) / 2; return [u.at[0] + u.dir[0] * q - u.dir[1] * c, u.at[1] + u.dir[1] * q + u.dir[0] * c]; }));
  for (const L of ways.flatMap((w) => [w, [...w].reverse()])) {
    await s.put(L[0][0], L[0][1], 0, 30); await s.put(L[0][0], L[0][1], 0, W.surface(...L[0]).y + 0.6);
    for (const [u, v] of L.slice(1)) { const left = () => Math.hypot(P.x - u, P.z - v); let y = P.y; for (let k = 0; k < 9 && left() > 1.6; k++) { let best = left(), calm = 0; s.hold(['KeyW'], 30, () => { s.face(u, v); const d = left(); if (Math.abs(P.y - y) > 0.5) bad.push(`step at ${P.x.toFixed(0)}, ${P.z.toFixed(0)}`); y = P.y; if (d < best - 0.05) { best = d; calm = 0; } else calm++; return d < 1.6 || calm > 25; }); if (left() > 1.6) { s.face(u, v); s.hold([k % 2 ? 'KeyA' : 'KeyD'], 0.3 + k * 0.12); } } if (left() > 1.6) { stuck.push(`${P.x.toFixed(0)}, ${P.z.toFixed(0)}, ${left().toFixed(0)} m short`); break; } }
  }
  t.ok(m > 500 && !bad.length, `${m.toFixed(0)} m of sidewalk pass level under the railroad and the expressways${some(bad)}`); t.ok(!stuck.length, `and one walks through all of them${some(stuck)}`); }

// On foot and by eye through the tunnel under the Drive.
{ const P = s.player, a = [1138, -2017.8], b = [1185, -2065.7]; await s.put(...a, 0); let under = 0; s.hold(['KeyW', 'ShiftLeft'], 20, () => { s.face(...b); if (W.ceiling(P.x, P.z, P.y + 1.8) - P.y < 4) under++; return Math.hypot(P.x - b[0], P.z - b[1]) < 1.5; }); t.ok(under > 120 && Math.hypot(P.x - b[0], P.z - b[1]) < 2 && P.y < 3.6, `one walks through the tunnel from the park to the harbor (${P.x.toFixed(0)}, ${P.z.toFixed(0)})`); }
t.done();
