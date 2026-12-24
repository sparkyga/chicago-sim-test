// The North Branch: every crossing is walked on both sides and driven in the middle, boats have a free lane from one end to the other, and
// whoever falls in gets out again.
import { boot, suite } from './boot.mjs';
import { along, RIVER } from '../../src/landmarks/exteriors/banks';
import { WAY } from '../../src/landmarks/exteriors/river';
import { long, spot, top } from '../../src/landmarks/exteriors/crossings';
import { HEEL, P as FIELD, RAIL } from '../../src/landmarks/exteriors/bascule';

const t = suite('river'), s = await boot({ settings: { life: 0 } }), { player: P, world: W, game: G } = s, some = (a) => (a.length ? `: ${a.slice(0, 8).join('; ')}` : '');
for (let i = 0; i < 400 && !G.street.net; i++) await new Promise((r) => setTimeout(r, 10));

// Crossings, from street to street. The parked cars go: their hoods would count as steps.
W.clearing([[-6000, -6000], [6000, -6000], [6000, 6000], [-6000, 6000]], { trees: false, furniture: false });
const steps = [], holes = [], low = [], shut = [], fell = []; let metres = 0;
for (const [n, w] of Object.entries(WAY)) {
  const l = long(w), E = w.ends ?? [[], []], S = [...E[0].map((q) => [q[0], q[2], q[3]]).reverse(), [w.deck?.[0] ?? 0, ...w.road], [w.deck?.[1] ?? l, ...w.road], ...E[1].map((q) => [q[0], q[2], q[3]])], rail = n === 'swing', [a, b] = w.ends ? [S[0][0] - 1.5, S[S.length - 1][0] + 1.5] : rail ? [0, l] : [-12, l + 12] /* the streets run on in line with the bridge */, [lc, rc] = w.road, curb = (d, j) => { let i = 0; while (i < S.length - 2 && S[i + 1][0] < d) i++; const f = Math.max(0, Math.min(1, (d - S[i][0]) / (S[i + 1][0] - S[i][0]))); return S[i][j] + (S[i + 1][j] - S[i][j]) * f; };
  for (const e of [-12, l + 12]) await s.put(...spot(w, e, 0)); // the map has to be in as far as both ends: put() waits for 60 m around only
  const [mx, mz] = spot(w, l / 2, 0); await s.put(mx, mz, 0, top(w, l / 2) + 1); s.run(0.5);
  // The roadway is whole and even, with room for a truck.
  for (const lane of w.ends ? [(d) => curb(d, 1) + 1.3, () => -2.6, () => 2.6, (d) => curb(d, 2) - 1.3] : rail ? [() => 0, () => -2, () => 2] : [lc + 2.2, -2.6, ...(n === 'west' ? [] : [0]) /* a truss stands there */, 2.6, rc - 2.2].map((o) => () => o)) { let last = NaN; for (let d = a; d <= b; d += 0.25) { const o = lane(d), [x, z] = spot(w, d, o), f = W.floor(x, z, top(w, d) + 0.7), at = `at ${d.toFixed(1)}, ${o.toFixed(1)}`; metres += 0.25; if (f.kind === 'water') { holes.push(`${n} ${at}`); break; } if (Math.abs(f.y - last) > 0.16) steps.push(`${n} ${(f.y - last).toFixed(2)} ${at}`); last = f.y; const c = W.ceiling(x, z, f.y + 1.5) - f.y; if (c < 4.1) { low.push(`${n} ${c.toFixed(1)} ${at}`); break; } } }
  // On foot along both walks, there on one side and back on the other. Whoever meets a post or a corner steps aside.
  for (const side of rail ? [0] : [0, 1]) {
    const o = rail ? 0 : (w.road[side] + w.edge[side]) / 2, [d0, d1] = n === 'cortland' ? [9, l - 6] : [1, l - 1], from = side ? d1 : d0, to = side ? d0 : d1, [x, z] = spot(w, from, o), [u, v] = spot(w, to, o); // a house stands on Cortland's north walk, west of the bridge
    Object.assign(P, { x, z, vx: 0, vy: 0, vz: 0, y: W.floor(x, z, top(w, from) + 0.8).y, grounded: true, swimming: false }); let best = l, turn = 0; const left = () => Math.hypot(P.x - u, P.z - v), down = () => P.y < Math.min(...w.y.map((q) => q[1])) - 1.5;
    for (let i = 0; i < 26 && left() > 2 && !down(); i++) { let calm = 0; best = left(); s.hold(['KeyW', 'ShiftLeft'], 14, () => { s.face(u, v); const d = left(); if (d < best - 0.05) { best = d; calm = 0; } else calm++; return d < 2 || calm > 20 || down(); }); if (left() > 2) { s.face(u, v); s.hold([(turn++ >> 1) % 2 ? 'KeyA' : 'KeyD', 'KeyS'], 0.16 + (turn % 5) * 0.1); s.face(u, v); s.hold([(turn >> 1) % 2 ? 'KeyA' : 'KeyD'], 0.2 + (turn % 4) * 0.12); } }
    if (down()) fell.push(`${n} side ${side} at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`); else if (left() > 2.5) shut.push(`${n} side ${side} stops ${left().toFixed(0)} m short at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`);
  }
}
t.ok(!holes.length, `${Object.keys(WAY).length} crossings, ${metres.toFixed(0)} m of lanes without a hole${some(holes)}`);
t.ok(!steps.length, `and without a step${some(steps)}`);
t.ok(!low.length, `a truck fits under everything above them${some(low)}`);
t.ok(!shut.length && !fell.length, `both walks lead across, and nobody falls off${some([...shut, ...fell])}`);

// A lane for boats down the middle, 9 m wide and 2.6 m high.
const stuck = []; let wet = 0;
for (const L of RIVER) for (const q of along(L, 4)) {
  if (!W.isReady(q.x, q.z, 30)) await s.put(q.x, q.z, 0);
  if (!W.inPlay(q.x, q.z) || q.z < -1700) continue; wet++; // north of that the river is outside
  for (const o of [-3.5, 0, 3.5]) { const x = q.x - q.uz * o, z = q.z + q.ux * o; if (!W.surface(x, z).water || W.collision.blocked(x, z, 0.1, 2.6)) { stuck.push(`${x.toFixed(0)}, ${z.toFixed(0)}`); break; } }
}
t.ok(wet > 1500 && !stuck.length, `${wet} places on the river and the canal let a boat through${some(stuck)}`);

// Out of the water. Every 60 m on both banks: swim to it, along it if need be.
let out = 0, tried = 0; const kept = [];
for (const L of RIVER) for (const q of along(L, 60, 30)) for (const side of [1, -1]) {
  if (!W.inPlay(q.x, q.z)) continue; const nx = -q.uz * side, nz = q.ux * side; await s.put(q.x, q.z, 0); let d = 0; while (d < 80 && W.surface(q.x + nx * d, q.z + nz * d).water) d += 0.5; if (d >= 80 || d < 5 || !W.inPlay(q.x + nx * (d + 6), q.z + nz * (d + 6))) continue;
  tried++; Object.assign(P, { x: q.x + nx * (d - 3), z: q.z + nz * (d - 3), vx: 0, vy: 0, vz: 0, swimming: true, grounded: false }); P.y = -1.3; const dry = () => !W.surface(P.x, P.z).water && P.y > -0.2; let ok = false;
  for (const lean of [0, 0.9, -0.9, 1.25, -1.25]) { P.yaw = Math.atan2(-nx, -nz) + lean; s.hold(['KeyW', 'Space'], lean ? 14 : 4, dry); if (dry()) { ok = true; break; } }
  if (ok) out++; else kept.push(`${P.x.toFixed(0)}, ${P.z.toFixed(0)}`);
}
t.ok(tried > 100 && out > tried * 0.97, `${out} of ${tried} places on the banks let a swimmer out within 35 m, before there were stairs 169${some(kept)}`);

// What it costs.
const dear = [], lost = []; let n = 0; for (const q of G.sites.list.filter((q) => /quay|shore|bridge|road$|cortland|division|works|concreteyard|saltshed|hideout/.test(q.id) && q.id.startsWith('ext:'))) { await s.put(q.x, q.z, 0); const b = q.build(); let tri = 0, calls = 0; b.root.traverse((o) => { if (o.isMesh) { calls++; tri += (o.geometry.index ?? o.geometry.attributes.position).count / 3; } }); n++; if (tri > 60000 || calls > (q.id === 'ext:cortland' ? 12 : 6)) dear.push(`${q.id} ${Math.round(tri)} triangles, ${calls} calls`); const F = b.floors?.tri ?? []; for (let o = 0; o < F.length; o += 11) if (Math.hypot(F[o] - q.x, F[o + 2] - q.z) > 320) { lost.push(`${q.id} at ${F[o].toFixed(0)}, ${F[o + 2].toFixed(0)}`); break; } }
t.ok(n > 90 && !dear.length, `${n} sites along the river stay small${some(dear)}`);
t.ok(!lost.length, `their floors lie where they are drawn${some(lost)}`);

// Up the stairs to the terrace over the yard of the Salt Shed, and along it.
await s.put(-742.9, 1520.6, 0); s.run(0.5); for (const [x, z] of [[-742.6, 1523.4], [-741.5, 1531.7], [-742.3, 1533.4], [-738.9, 1559.6]]) s.hold(['KeyW'], 14, () => { s.face(x, z); return Math.hypot(P.x - x, P.z - z) < 0.6; });
t.ok(P.y > 8.5 && Math.hypot(P.x + 738.9, P.z - 1559.6) < 1.5, `the stairs lead to the terrace over the yard of the Salt Shed (${P.y.toFixed(1)} m high at ${P.x.toFixed(1)}, ${P.z.toFixed(1)})`);
// Beside the walks, on the bridges and 34 m to both sides of them, nobody steps into the depth: whoever goes straight outwards meets a railing, a wall or a bank to walk down.
{ const open = []; for (const [n, w] of Object.entries(WAY)) { if (n === 'swing') continue; const l = long(w); for (const e of [-34, l + 34, l / 2]) await s.put(...spot(w, e, 0));
    for (const d of [-1, 1]) { let from = null, last = 0; const flush = () => { if (from !== null && last - from >= 1) open.push(`${n} ${from} to ${last} m on the ${d < 0 ? 'left' : 'right'}`); from = null; };
      for (let q = -34; q <= l + 34; q += 0.5) { const y0 = top(w, Math.max(0, Math.min(l, q))); let o = (d < 0 ? w.road[0] : w.road[1]) + d * 0.6, [x, z] = spot(w, q, o), y = W.floor(x, z, y0 + 1).y, deep = 0; if (Math.abs(y - y0) > 2.5) { flush(); continue; }
        for (let k = 0; k < 90; k++) { o += d * 0.1; [x, z] = spot(w, q, o); const p = W.collision.resolve(x, z, y, y + 1.7, 0.25, 0.35); if (p.hx || p.hz) break; const f = W.floor(x, z, y + 0.55).y; if (f < y - 0.5) { [x, z] = spot(w, q, o + d * 0.8); deep = y - W.floor(x, z, y + 0.3).y; break; } y = f; }
        if (deep > 1.2) { from ??= q; last = q; } else flush(); }
      flush(); } }
  t.ok(!open.length, `nobody steps off a walk into the depth, on the crossings or before them${some(open)}`); }
// Over the lift bridge of the railroad, along the planks on both sides. Trains and people have room under the frame that carries the slabs.
{ const c = Math.cos(HEEL.a), n = Math.sin(HEEL.a), at = (x, z) => [HEEL.x + c * x + n * z, HEEL.z - n * x + c * z], bad = []; let least = 99;
  for (const [z, from, to] of [[-5.7, -33, 68], [5.95, 68, -33]]) { const [x0, z0] = at(from, z), [x1, z1] = at(to, z); await s.put(x1, z1); await s.put(x0, z0, 0, 8.6); s.run(0.4); Object.assign(P, { x: x0, z: z0, y: W.floor(x0, z0, 9).y, vx: 0, vy: 0, vz: 0, grounded: true }); let low = 99; s.hold(['KeyW', 'ShiftLeft'], 40, () => { s.face(x1, z1); low = Math.min(low, P.y); return Math.hypot(P.x - x1, P.z - z1) < 1.5; }); if (Math.hypot(P.x - x1, P.z - z1) > 2 || low < 7.8) bad.push(`at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}, ${P.y.toFixed(1)} m high`); }
  // Every frame between the trusses and the machine room has to be found: a ceiling that nobody finds would look like plenty of room.
  const over = [1, 2, 3, 4, 5].map((i) => i * FIELD).concat(-23), open = []; for (const x of over) for (const z of [-2.2, 0, 2.2]) { const [X, Z] = at(x, z), room = W.ceiling(X, Z, RAIL + 1) - RAIL; if (room > 15) open.push(`nothing overhead at ${x.toFixed(0)}, ${z}`); least = Math.min(least, room); }
  t.ok(!bad.length && !open.length && least > 5, `the railroad's lift bridge is walked across on both sides, ${least.toFixed(1)} m of room between its rails and what hangs over them${some([...bad, ...open])}`); }
t.done();
