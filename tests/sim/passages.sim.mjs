// The tunnels for walkers: on foot and on a bicycle through each of them and up every way that leads out, a clear view from end to end, the road above it as whole as before, and
// nobody who falls through or stays stuck.
import { boot, suite } from './boot.mjs';
import { CELL, entered, Field, load, PEN, PLAY, REAL, search, Walker, WET } from './ways.mjs';
import { PASSAGES } from '../../src/landmarks/exteriors/passages.data';
import { AS_PASSAGE } from '../../src/landmarks/exteriors/roadtunnel.data';
import { through } from '../../src/landmarks/exteriors/passages.ways';
import { cells } from '../../src/landmarks/exteriors/passages.plan';

const t = suite('passages'), s = await boot({ settings: { life: 0 }, radius: 140 }), { world: W, player: P, game: G } = s, only = process.env.SIM_ONLY?.split(',');
const long = (a) => a.slice(1).reduce((l, p, i) => l + Math.hypot(p[0] - a[i][0], p[1] - a[i][1]), 0);
const walker = new Walker(s);
/** Hold W and turn toward the next point. Gives where it stopped, or null. */
function follow(path, limit, step) {
  let i = 1, best = 1e9, still = 0, low = null;
  for (let q = 0; q < limit * 60; q++) {
    while (i < path.length && Math.hypot(path[i][0] - P.x, path[i][1] - P.z) < 0.9) { i++; best = 1e9; }
    if (i >= path.length) return low;
    const d = Math.hypot(path[i][0] - P.x, path[i][1] - P.z); if (d < best - 0.05) { best = d; still = 0; } else if (++still > 240) return `stuck at ${P.x.toFixed(1)}, ${P.y.toFixed(2)}, ${P.z.toFixed(1)}`;
    s.face(path[i][0], path[i][1]); step();
    const want = path[i][2], from = path[i - 1][2]; if (P.y < Math.min(want, from) - 1 || P.y > Math.max(want, from) + 1.2) low ??= `at ${P.y.toFixed(2)} instead of ${from} to ${want} near ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`;
  }
  return 'too slow';
}
/** The same by bicycle, as in the suite `bloomingdale`. */
function ride(path) {
  const { input, garage } = s; let i = 1, best = 1e9, stuck = 0, bad = null;
  for (let q = 0; q < 200 * 20 && i < path.length && !bad; q++) {
    const [x, z] = path[i], d = Math.hypot(P.x - x, P.z - z), want = Math.atan2(P.x - x, P.z - z);
    if (d < 2) { if (Math.abs(P.y - path[i][2]) > 1) bad = 'at the wrong height'; i++; best = 1e9; stuck = 0; continue; }
    if (d < best - 0.05) { best = d; stuck = 0; } else if ((stuck += 1 / 20) > 4) bad = 'stuck';
    let e = want - garage.current.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); const v = Math.hypot(P.vx, P.vz), slow = Math.abs(e) > 0.35;
    input.set('KeyA', e > 0.05); input.set('KeyD', e < -0.05); input.set('KeyW', v < (slow ? 1.8 : d < 9 ? 3.2 : 7)); input.set('KeyS', v > (slow ? 3 : d < 9 ? 4.2 : 9)); s.run(1 / 20, null, 1 / 40);
  }
  for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) input.set(k, false);
  const at = `${P.x.toFixed(1)}, ${P.y.toFixed(2)}, ${P.z.toFixed(1)}`; garage.leave?.(true); return bad ? `${bad} ${at}` : i < path.length ? `too slow ${at}` : null;
}
for (const w of [...PASSAGES, AS_PASSAGE]) {
  if (only && !only.includes(w.id)) continue;
  const S = cells(w), list = through(w).map((l) => { // from two metres before one end to two metres behind the other: nothing may stand across the mouth
    const out = (a, b) => { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); return [a[0] + ((a[0] - b[0]) / d) * 2.2, a[1] + ((a[1] - b[1]) / d) * 2.2, a[2], a[3]]; }; return [out(l[0], l[1]), ...l, out(l[l.length - 1], l[l.length - 2])];
  }), bad = [];
  await s.put(w.at[0], w.at[1], 0);
  for (const path of list) {
    await s.put(path[0][0], path[0][1], 0, path[0][2] + 0.4); s.input.set('KeyW', true);
    const r = follow(path, long(path) / 2.4 + 12, () => s.frame()); s.input.set('KeyW', false); if (r) bad.push(`${path[0].slice(0, 2)} to ${path[path.length - 1].slice(0, 2)}: ${r}`);
  }
  t.ok(list.length && !bad.length, `${w.id}: ${list.length} ways through on foot${bad.length ? `: ${bad.join('; ')}` : ''}`);
  // Level paths also by bicycle.
  const flat = list.filter((p) => !p.some((q) => q[3])), off = [];
  for (const path of flat) {
    await s.put(path[0][0], path[0][1], 0, path[0][2] + 0.4); s.face(path[1][0], path[1][1]); G.garage.summon('bike'); s.run(0.5);
    if (!G.garage.current) { off.push('no bicycle'); continue; }
const r = ride(path); if (r) off.push(`${path[0].slice(0, 2)} to ${path[path.length - 1].slice(0, 2)}: ${r}`);
  }
  if (flat.length) t.ok(!off.length, `${w.id}: ${flat.length} by bicycle${off.length ? `: ${off.join('; ')}` : ''}`);
  // One sees from one end of the tunnel to the other, has room above the head, and the ground above is where it was.
  const roofs = S.filter((c) => c.roof && c.run === w.runs[0]), a = roofs[0], b = roofs[roofs.length - 1], mid = (c, e) => [(c.q[e ? 2 : 0][0] + c.q[e ? 3 : 1][0]) / 2, (c.q[e ? 2 : 0][1] + c.q[e ? 3 : 1][1]) / 2, c.q[e ? 2 : 0][2]], A = mid(a, 0), B = mid(b, 1);
  if (!w.bent) t.ok(!W.hidden(A[0], A[2] + 1.6, A[1], B[0], B[2] + 1.6, B[1]), `${w.id}: one sees through`);
  const room = Math.min(...roofs.flatMap((c) => [0, 0.25, 0.5, 0.75, 1].map((f) => { const p = mid(c, 0), q = mid(c, 1), x = p[0] + (q[0] - p[0]) * f, z = p[1] + (q[1] - p[1]) * f; return W.ceiling(x, z, W.surface(x, z).y + 0.5) - W.surface(x, z).y; })));
  t.ok(room > 2.15 && room < (w === AS_PASSAGE ? 5 : 4), `${w.id}: ${room.toFixed(2)} m of room above the floor`);
  const holes = []; for (const c of roofs) for (let f = 0.02; f < 1; f += 0.02) for (const g of [0.1, 0.5, 0.9]) { const e = (i, j) => c.q[i][j] + (c.q[(i + 3) % 4][j] - c.q[i][j]) * f, x = e(0, 0) + ((c.q[1][0] + (c.q[2][0] - c.q[1][0]) * f) - e(0, 0)) * g, z = e(0, 1) + ((c.q[1][1] + (c.q[2][1] - c.q[1][1]) * f) - e(0, 1)) * g, h = W.floor(x, z, c.roof[0] + 4).y; if (h < Math.min(...c.roof) + 0.25) holes.push(`${x.toFixed(1)},${z.toFixed(1)} at ${h.toFixed(2)}`); }
  t.ok(!holes.length, `${w.id}: the ground above is whole${holes.length ? `: ${holes.length}, ${holes.slice(0, 3).join('; ')}` : ''}`);
  // In third person the camera stays in there with the player, whichever way they look.
  { const out = [], cam = s.stage.camera.position, was = s.store.data.camera.foot, M = mid(a, 0), N = mid(a, 1); s.store.data.camera.foot = 'third'; await s.put((M[0] + N[0]) / 2, (M[1] + N[1]) / 2, 0, (M[2] + N[2]) / 2 + 0.3);
    for (let k = 0; k < 8; k++) { P.yaw = Math.atan2(M[0] - N[0], M[1] - N[1]) + (k * Math.PI) / 4; s.run(0.6); const q = [cam.x, cam.y, cam.z].map((v) => v.toFixed(2)), top = W.floor(cam.x, cam.z, 99).y; if (cam.y > Math.max(...a.roof) + 0.02 || cam.y < P.y + 0.1 || W.surface(cam.x, cam.z).y > cam.y || top < cam.y) out.push(`${k * 45} degrees: ${q}`); }
    s.store.data.camera.foot = was; t.ok(!out.length, `${w.id}: the camera stays below the ceiling${out.length ? `, but not at ${out.slice(0, 3).join('; ')}` : ''}`); }
  // From every level one can stand on around it there is a way back to the paths and streets, as in the suite `free`.
  { const X = S.flatMap((c) => c.p.map((q) => q[0])), Z = S.flatMap((c) => c.p.map((q) => q[1])), x0 = Math.floor(Math.min(...X)) - 14, z0 = Math.floor(Math.min(...Z)) - 14, nx = Math.ceil((Math.max(...X) + 14 - x0) / CELL), nz = Math.ceil((Math.max(...Z) + 14 - z0) / CELL), shut = [], open = []; let places = 0, tried = 0;
    await load(s, x0 + (nx * CELL) / 2, z0 + (nz * CELL) / 2, 60); const F = new Field(x0, z0, nx, nz); F.tile(W, x0, z0, Math.max(nx, nz) * CELL); F.done(); F.spread(F.streets()); F.reached();
    const near = (p) => { const a = F.at(p), x = F.x(a), z = F.z(a), i = a % F.nx, j = Math.floor(a / F.nx); return i > 12 && j > 12 && i < F.nx - 12 && j < F.nz - 12 && S.some((c) => c.p.some((q) => Math.hypot(q[0] - x, q[1] - z) < 9)); };
    for (let a = 0; a < F.N; a++) for (const p of F.all(a)) { const g = F.flags(p); if ((g & (REAL | PLAY)) !== (REAL | PLAY)) continue; places++; if (!F.state(p) && !(g & (PEN | WET)) && near(p)) open.push(p); }
    for (let k = 0; k < open.length && tried < 25; k += Math.max(1, Math.floor(open.length / 40))) { const p = open[k]; if (F.state(p)) continue; const r = search(F, walker, p, 700); tried++; if (r.path) { F.mark(p, 1); F.spread([p]); } else if (r.all && !(p >= F.N && !entered(F, walker, [p]))) shut.push(`${F.x(F.at(p)).toFixed(1)}, ${F.z(F.at(p)).toFixed(1)}, ${F.height(p).toFixed(1)}`); }
    t.ok(places > 3000 && !shut.length, `${w.id}: ${places} places around it, ${open.length} of them doubtful, ${tried} tried, everybody gets back${shut.length ? `, but not from ${shut.slice(0, 6).join('; ')}` : ''}`); }
  // Nothing of the map stands in the cut.
  const things = []; for (const c of S) if (!c.run.lawn) for (const f of [0.1, 0.3, 0.5, 0.7, 0.9]) for (const g of [0.25, 0.5, 0.75]) { const x = (c.q[0][0] * (1 - f) + c.q[3][0] * f) * (1 - g) + (c.q[1][0] * (1 - f) + c.q[2][0] * f) * g, z = (c.q[0][1] * (1 - f) + c.q[3][1] * f) * (1 - g) + (c.q[1][1] * (1 - f) + c.q[2][1] * f) * g, y = W.surface(x, z).y; if (W.collision.blocked(x, z, y + 0.6, y + 1.7)) things.push(`${x.toFixed(1)},${z.toFixed(1)}`); }
  t.ok(!things.length, `${w.id}: nothing stands in the way${things.length ? `: ${things.slice(0, 6).join('; ')}` : ''}`);
}
// The people of the streets take them too, with their dogs: from one mouth to the other, on the floor of the way and out of its walls.
if (!only) {
  s.game.settings.life = 2; const L = G.street, bad = []; for (let i = 0; i < 400 && !L.ready; i++) { s.frame(); await new Promise((r) => setTimeout(r, 5)); }
  const N = L.net, F = L.walkers, C = W.collision, low = []; for (let w = 0; w < N.walks; w++) if (N.low(w)) low.push(w); let went = 0, all = 0;
  for (const k of low.filter((w) => N.line(w).len < 40)) {
    const l = N.line(k); await s.put(l.x[0], l.z[0], 0, W.surface(l.x[0], l.z[0]).y + 0.5); s.run(0.3, null, 1 / 30); F.clear();
    const mine = [[1, true], [l.len - 1, false]].map(([d, forth]) => F.add(k, d, forth)).filter(Boolean), dogs = mine.map((w) => { w.since = -99; const d = G.animals.dogs.join(w); G.animals.dogs.all.push(d); return d; }); all += mine.length;
    s.run(l.len / 0.8 + 10, () => { mine.forEach((w, i) => { if (w.through) return; if (w.walk !== k || !F.all.includes(w)) { w.through = true; went++; return; } const p = w.p, own = C.moving.splice(0), r = C.resolve(p.x, p.z, p.y, p.y + 1.7, 0.12, 0.35); C.moving.push(...own); if (Math.abs(p.y - W.surface(p.x, p.z).y) > 0.35 || Math.hypot(r.x - p.x, r.z - p.z) > 0.03 || Math.abs(dogs[i].c.y - p.y) > 0.9) bad.push(`${p.x.toFixed(1)}, ${p.z.toFixed(1)}`); }); return mine.every((w) => w.through); }, 1 / 30);
  }
  t.ok(low.length > 8 && all > 9 && went >= all - 1 && !bad.length, `${went} of ${all} people with dogs come through the short ones; ${low.length} tunnels have such a way${bad.length ? `; wrong at ${bad.slice(0, 5).join('; ')}` : ''}`);
}
t.done();
