// The player in traffic: stepping out in front of cars, leaving a vehicle in the lane, switching street life off, and the
// plates that cover holes in the road next to bridges. Without a browser.
import { boot, dice, suite } from './boot.mjs';

const rnd = dice(Number(process.env.SIM_SEED ?? 1));
Math.random = rnd; // the same traffic every time
const t = suite('street-player'), s = await boot({ radius: 200, settings: { life: 1 }, save: { xp: 50000 } }), { game: g, player: P, world: W, input } = s, L = g.street;
for (let i = 0; i < 400 && !L.ready; i++) { s.frame(); await new Promise((r) => setTimeout(r, 5)); }
const T = L.traffic, F = L.walkers, N = L.net, DT = 1 / 30, run = (sec, f) => s.run(sec, f, DT);
/** Close by, without it counting as a jump, which would bring new traffic. */
const shift = (x, z) => { P.x = x; P.z = z; P.y = W.surface(x, z).y; P.vx = P.vz = P.vy = 0; L.last = [x, z]; };
const near = (r) => T.cars.filter((c) => Math.hypot(c.x - P.x, c.z - P.z) < r);
const on = (Q, d) => { let i = 0; while (i < Q.n - 2 && Q.s[i + 1] < d) i++; const f = (d - Q.s[i]) / (Q.s[i + 1] - Q.s[i] || 1); return [Q.x[i] + (Q.x[i + 1] - Q.x[i]) * f, Q.z[i] + (Q.z[i + 1] - Q.z[i]) * f]; };
const box = (c) => { const l = c.len / 2, w = c.hw; return [[l, w], [l, -w], [-l, -w], [-l, w]].map(([a, b]) => [c.x + c.hx * a - c.hz * b, c.z + c.hz * a + c.hx * b]); };
const touch = (a, b) => {
  const A = box(a), B = box(b);
  for (const c of [a, b]) for (const [ux, uz] of [[c.hx, c.hz], [-c.hz, c.hx]]) { const f = (Q) => { const d = Q.map(([x, z]) => x * ux + z * uz); return [Math.min(...d), Math.max(...d)]; }, [a0, a1] = f(A), [b0, b1] = f(B); if (a1 < b0 || b1 < a0) return false; }
  return true;
};

// Step out in front of cars.
let honks = 0; const honk = T.onHonk; T.onHonk = (c) => { honks++; honk(c); };
await s.put(-51.5, -2226.8, 0.9);
const gaps = []; let pushed = 0;
for (const ahead of [34, 24, 15, 10]) {
  let c = null;
  for (let i = 0; i < 300 && !c; i++) { run(0.2); c = near(130).find((q) => q.kind < 4 && q.v > 7 && !q.crossing && q.path.len - q.s > ahead + 20 && N.kind[N.way[q.track] >> 1] === 2 && !T.cars.some((o) => o !== q && o.track === q.track && o.s > q.s && o.s < q.s + ahead + 12)); }
  if (!c) continue;
  const [x, z] = on(c.path, c.s + ahead); let min = 99;
  shift(x, z);
  run(8, () => { min = Math.min(min, (P.x - c.x) * c.hx + (P.z - c.z) * c.hz - c.len / 2); });
  gaps.push(+min.toFixed(1)); pushed = Math.max(pushed, Math.hypot(P.x - x, P.z - z));
  shift(P.x - c.hz * 12, P.z + c.hx * 12); run(3);
}
t.ok(gaps.length > 2 && Math.min(...gaps) > 0.8 && pushed < 0.05, `cars stop ${gaps.join(', ')} m short of someone who steps out, and push nobody`);
t.ok(honks >= 2 && honks <= gaps.length + 1, `they honk once each (${honks})`);

// Ride in, stop, get off and walk away.
let bad = [], past = 0;
for (const [name, key, X, Z] of [['bike', 'Digit1', -130, -2224], ['cab', 'Digit7', -2140, 1235], ['hot dog car', 'Digit9', -1020, -1682]]) {
  await s.put(X, Z, 0); run(1);
  let best = null, bd = 1e9;
  for (const l of N.near(X, Z, 120, [])) for (const w of [l * 2, l * 2 + 1]) { const t0 = N.first(w); if (t0 < 0 || N.kind[l] !== 2) continue; const Q = N.path(t0); for (let q = 38; q < Q.len - 45; q += 2) { const [x, z] = on(Q, q), d = Math.hypot(x - X, z - Z); if (d < bd) { bd = d; best = [Q, q]; } } }
  const [Q, q] = best, start = on(Q, q - 34), next = on(Q, q - 30), yaw = Math.atan2(start[0] - next[0], start[1] - next[1]);
  const free = (x, z, r) => !T.cars.some((c) => Math.abs((x - c.x) * c.hx + (z - c.z) * c.hz) < c.len / 2 + r && Math.abs((z - c.z) * c.hx - (x - c.x) * c.hz) < 2.8);
  for (let i = 0; i < 300 && !free(...start, 9); i++) run(0.2);
  shift(...start); P.yaw = yaw; s.tap(key);
  const v = g.garage.current; if (!v) { bad.push(`no ${name}`); continue; }
  let d = q - 34;
  for (let i = 0; i < 1500 && d < q; i++) { // slowly along the lane, and not into anyone
    const [x, z] = on(Q, d), [x1, z1] = on(Q, d + 1), [x5, z5] = on(Q, d + 5);
    v.x = x; v.z = z; v.vx = (x1 - x) * 4; v.vz = (z1 - z) * 4; v.yaw = Math.atan2(x - x1, z - z1);
    if (free(x5, z5, 1.5)) d += 4 * DT; else v.vx = v.vz = 0;
    run(DT);
  }
  const [x, z] = on(Q, d), [x1, z1] = on(Q, d + 1), ux = x1 - x, uz = z1 - z;
  v.vx = v.vz = 0; run(6); s.tap('KeyE');
  const went = new Set(); let wait = 0, n = 0;
  shift(x + ux * 12 - uz * 9, z + uz * 12 + ux * 9);
  run(70, () => {
    for (const c of T.cars) { if (c.aside) went.add(c.id); wait = Math.max(wait, c.stuck); }
    if (n++ % 3) return;
    for (const c of T.cars) {
      if (Math.hypot(c.x - v.x, c.z - v.z) > 40) continue;
      for (const f of v.def.off) { const [px, pz] = v.forward(f), a = Math.abs((px - c.x) * c.hx + (pz - c.z) * c.hz) - c.len / 2, b = Math.abs((pz - c.z) * c.hx - (px - c.x) * c.hz) - c.hw; if (Math.max(a, b) < v.def.r * 0.7 - 0.05) bad.push(`${name} touched`); }
      for (const o of T.cars) if (o.id > c.id && Math.abs(o.x - c.x) < 14 && Math.abs(o.z - c.z) < 14 && touch(c, o)) bad.push(`cars touch at ${c.x.toFixed(0)},${c.z.toFixed(0)}`);
    }
  });
  if (wait > 30) bad.push(`${name}: someone waits ${wait.toFixed(0)} s`);
  past += went.size; shift(v.x, v.z); s.tap(key);
}
t.ok(!bad.length && past > 3, `${past} cars went around a bike, a cab and a hot dog car left in the lane ${[...new Set(bad)].join(', ')}`);

// Off, on, more, and half of it on a phone.
const S = s.settings, set = (n) => { S.life = n; run(DT); return [T.cars.length, F.all.length, W.collision.moving.length]; };
await s.put(-51.5, -2226.8, 0.9); run(1);
const some = set(1), off = set(0), more = set(2); set(1);
input.touch = true; await s.put(-2190, 1160); await s.put(-51.5, -2226.8, 0.9); run(1); const phone = set(1); input.touch = false;
t.ok(off.every((n) => n === 0) && more[0] > some[0] * 1.3 && phone[0] < some[0] * 0.65, `vehicles: ${some[0]}, off ${off[0]}, more ${more[0]}, phone ${phone[0]}`);

// Plates. What stands on one, such as a barrier of the road works at the edge of the map, is not a step in the road.
const steps = []; let looks = 0, things = 0;
for (const p of N.plates) {
  const n = p.y.length, mid = (i) => [(p.x[i * 2] + p.x[i * 2 + 1]) / 2, (p.z[i * 2] + p.z[i * 2 + 1]) / 2];
  await s.put(...mid(n >> 1), 0); run(0.2);
  for (const [i, j] of [[0, 1], [n - 1, n - 2]]) for (const f of [0.2, 0.35, 0.5, 0.65, 0.8]) {
    const x = p.x[i * 2] + (p.x[i * 2 + 1] - p.x[i * 2]) * f, z = p.z[i * 2] + (p.z[i * 2 + 1] - p.z[i * 2]) * f, [a, b] = mid(i), [c, d] = mid(j), l = Math.hypot(a - c, b - d), q = [-0.6, 0.6].map((e) => W.floor(x + ((a - c) / l) * e, z + ((b - d) / l) * e, p.y[i] + 1.2)), h = q.map((f) => f.y);
    looks++; if (q.some((f) => f.prism)) { things++; continue; }
    if (Math.abs(h[1] - h[0]) > 0.4) steps.push(`${x.toFixed(0)},${z.toFixed(0)} ${(h[1] - h[0]).toFixed(1)}`);
  }
}
// Once there were 36 of them. Since the pipeline lays steep streets anew (grade_streets.py), few holes are left to cover.
t.ok(N.plates.length > 0 && !steps.length && things < looks * 0.03, `${N.plates.length} plates over holes meet the road without a step ${steps.join(' ')}(${looks} places, at ${things} something stands on it)`);
t.done();
