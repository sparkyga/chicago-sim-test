// The stations of the L: what they draw stays out of the trains, off the half metre along the edge of a platform and off the way in; people walk up and back
// down again; pedestrians get past the fronts at Diversey and Wellington; the legs of the elevated track still stand there; and a station is
// built within a frame.
import { loadPack } from '../../src/world/format';
import { P as PROP } from '../../src/world/build/props';
import { besideLanes } from '../../src/world/build/legs';
import { boot, suite, work } from './boot.mjs';

const t = suite('stations'), s = await boot({ settings: { life: 0 } }), { player: P, world: W, game: g, input } = s, T = g.trains, C = W.collision, f = (v) => +v.toFixed(2);
const drawn = [], stuck = [], slow = [], q = {};
let tris = 0, ways = 0;

/** Walk through points like someone who holds W and steers. Gives the place where it went no further, or null. */
const bot = (pts, near = 0.45) => {
  input.set('KeyW', true);
  let bad = null;
  for (const [x, , z] of pts) {
    let best = 1e9, still = 0;
    for (let n = 0; n < 1500; n++) {
      const d = Math.hypot(x - P.x, z - P.z);
      if (d < near) break;
      if (d < best - 0.05) { best = d; still = 0; } else if (++still > 60) { bad = [P.x, P.y, P.z]; break; }
      s.face(x, z); s.frame(1 / 30);
    }
    if (bad) break;
  }
  input.set('KeyW', false); s.run(0.3, undefined, 1 / 30);
  return bad;
};

/** Every 20 cm of whatever a station draws. */
const each = (root, look) => {
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const at = o.geometry?.getAttribute?.('position');
    if (!at) return;
    const E = o.matrixWorld.elements, I = o.geometry.index.array, V = (j) => { const a = at.getX(j), b = at.getY(j), c = at.getZ(j); return [E[0] * a + E[4] * b + E[8] * c + E[12], E[1] * a + E[5] * b + E[9] * c + E[13], E[2] * a + E[6] * b + E[10] * c + E[14]]; }, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    for (let i = 0; i < I.length; i += 3) {
      const A = V(I[i]), B = V(I[i + 1]), D = V(I[i + 2]), n = Math.max(1, Math.min(90, Math.ceil(Math.max(far(A, B), far(A, D), far(B, D)) / 0.2)));
      tris++;
      for (let a = 0; a <= n; a++) for (let b = 0; b <= n - a; b++) { const u = a / n, v = b / n, w = 1 - u - v; look(A[0] * w + B[0] * u + D[0] * v, A[1] * w + B[1] * u + D[1] * v, A[2] * w + B[2] * u + D[2] * v); }
    }
  });
};

for (const st of T.stations) {
  const { plan } = st, G = plan.floor;
  await s.go(...st.world(...plan.door));
  s.run(1.5, undefined, 1 / 30);
  // Where cars go, in cells of 4 m, each with the cells around it.
  const cars = new Map(), key = (i, j) => (i + 4096) * 8192 + j + 4096, cell = (v) => Math.floor(v / 4);
  for (const l of T.lines) { const n = l.nearest(plan.x, plan.z); if (n.d > 30) continue; for (let u = Math.max(8, n.s - 95); u < Math.min(l.length - 8, n.s + 95); u += 0.8) { l.car(u, q); const o = { x: q.x, y: q.y, z: q.z, c: Math.cos(q.a), s: Math.sin(q.a) }; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const k = key(cell(q.x) + i, cell(q.z) + j), c = cars.get(k); if (c) c.push(o); else cars.set(k, [o]); } } }
  const inCar = (x, y, z) => (cars.get(key(cell(x), cell(z))) ?? []).some((o) => { const dx = x - o.x, dz = z - o.z; return Math.abs(dx * o.c - dz * o.s) < 0.55 && Math.abs(dx * o.s + dz * o.c) < 1.4 && y > o.y + 0.45 && y < o.y + 3.55; }); // as in trains-clear
  const lane = (u, v, y) => plan.plats.some((p) => { if (u < p.from + 0.2 || u > p.to - 0.2) return false; const [a, b] = st.span(p, u), h = st.height(p, u, v); return y > h + 0.14 && y < h + 2 && ((p.lo !== undefined && v > a + 0.05 && v < a + 0.5) || (p.hi !== undefined && v < b - 0.05 && v > b - 0.5)); });
  const legs = plan.walk.flatMap((w) => w.slice(1).map((b, i) => [w[i], b])), way = (u, v, y) => y > G + 0.15 && y < G + 1.9 && legs.some(([a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((u - a[0]) * dx + (v - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(u - a[0] - dx * k, v - a[1] - dz * k) < 0.36; });
  const ms = [], found = new Set();
  st.shell(); // the copy that was built ahead on the way here
  for (let i = 0; i < 9; i++) { ms.push(work(() => st.shell())); }
  slow.push([Math.min(...ms), plan.id]); // the least of them: other programs disturb the rest
  const near = st.detail(g, () => 0);
  for (const root of [st.shell().root, near.root]) each(root, (x, y, z) => { const [u, v] = st.local(x, z), what = inCar(x, y, z) ? 'a car' : lane(u, v, y) ? 'the edge' : way(u, v, y) ? 'the way in' : null; if (what && !found.has(`${what} ${Math.round(u / 2)}`)) { found.add(`${what} ${Math.round(u / 2)}`); drawn.push(`${plan.id}: ${what} at ${f(u)}, ${f(v)}, ${f(y - G)} up`); } });
  near.dispose?.();
  // Up to each platform and back to the pavement, with no train about.
  for (const i of plan.plats.keys()) {
    await s.put(...st.world(...plan.door), 0, G + 0.5);
    const up = T.crowd.wayUp(st, i);
    for (const pts of [up.slice(1), up.slice(0, -1).reverse()]) { ways++; T.fleet.clock = 1e6 + 20; const bad = bot(pts); if (bad) { stuck.push(`${plan.id} platform ${i} ${pts === up.slice(1) ? 'up' : ''} at ${st.local(bad[0], bad[2]).map(f)}, ${f(bad[1] - G)} up`); break; } const [u, v] = st.local(P.x, P.z), on = st.on(u, v); if (pts[0] === up[1] ? !on || plan.plats.indexOf(on) !== i : Math.abs(P.y - W.surface(P.x, P.z).y) > 0.6) stuck.push(`${plan.id} platform ${i} ends at ${f(u)}, ${f(v)}, ${f(P.y - G)} up`); }
  }
}
t.ok(tris > 100000 && !drawn.length, `${tris} drawn triangles of ${T.stations.length} stations stay out of the cars, off the half metre along the edge and off the way in${drawn.length ? `; not ${drawn.slice(0, 8).join('; ')}` : ''}`);
t.ok(ways >= 54 && !stuck.length, `${ways} walks from the pavement up to a platform and back down${stuck.length ? `; not ${stuck.slice(0, 6).join('; ')}` : ''}`);
slow.sort((a, b) => b[0] - a[0]);
t.ok(slow[0][0] < 25, `the slowest station is built in ${slow[0][0].toFixed(1)} ms (${slow[0][1]})`);

// Sidewalks past the two fronts that reach out to the kerb: walkers of the street, sent along both ways. And the legs of the track beside them.
const L = g.street, held = [], gone = [];
s.settings.life = 1;
let past = 0, legs = 0;
for (const [id, side] of [['diversey', 8.6], ['wellington', -24.4], ['wellington', -7]]) {
  const st = T.stations.find((k) => k.plan.id === id);
  await s.put(...st.world(side, 34), 0);
  for (let i = 0; i < 800 && !L.ready; i++) { s.frame(); await new Promise((r) => setTimeout(r, 5)); }
  // Every leg that the map has under the tracks, wherever a new map puts it.
  for (const c of W.chunks.values()) {
    const { a } = await loadPack(`data/c/${c.i ?? Math.round((c.x0 - W.man.x0) / W.man.chunk)}_${c.j ?? Math.round((c.z0 - W.man.z0) / W.man.chunk)}.bin`), k = W.man.chunk / 65535; besideLanes(a, W.man.chunk); // beside the alleys, as the worker puts them
    for (let i = 0; i < (a.pt?.length ?? 0); i++) { if (a.pt[i] !== PROP.COLUMN) continue; const X = c.x0 + a.px[i] * k, Z = c.z0 + a.py[i] * k, [x, z] = st.local(X, Z); if (Math.abs(x) > 45 || Math.abs(z) > 12) continue; legs++; if (!c.solids.posts.some((p) => Math.hypot(p.x - X, p.z - Z) < 0.1)) gone.push(`${id} ${f(x)}, ${f(z)}`); }
  }
  const N = L.net, at = (l, u) => { let i = 0, a = 0; for (;;) { const d = Math.hypot(l.x[i + 1] - l.x[i], l.z[i + 1] - l.z[i]) || 1e-6; if (a + d >= u || i + 2 >= l.n) { const k = Math.min(1, (u - a) / d); return st.local(l.x[i] + (l.x[i + 1] - l.x[i]) * k, l.z[i] + (l.z[i + 1] - l.z[i]) * k); } a += d; i++; } };
  for (let w = 0; w < N.walks; w++) {
    const l = N.line(w), [u0] = st.world(side, 0); if (Math.abs(l.x[0] - u0) > 260) continue;
    let mid = -1; for (let u = 0; u < l.len; u += 0.5) { const [a, b] = at(l, u); if (Math.abs(b) < 0.5 && Math.abs(a - side) < 1.6) { mid = u; break; } }
    if (mid < 0 || mid < 21 || mid > l.len - 21) continue;
    // The street takes people away again now and then: then somebody else goes.
    for (const forth of [true, false]) for (let go = 0, done = false; go < 6 && !done; go++) {
      const k = L.walkers.add(w, mid + (forth ? -20 : 20), forth);
      if (!k) { s.run(3, undefined, 1 / 30); continue; }
      const z0 = st.local(k.p.x, k.p.z)[1]; let far = 0, wall = 0, walked = 0; // 52 m of their own walking, as much as 45 s used to be: some are old and slow, and some stop for a window or to talk
      s.run(200, () => { if (Math.hypot(k.vx, k.vz) > 0.1) walked += k.pace / 30; const own = C.moving.splice(0), r = C.resolve(k.p.x, k.p.z, k.p.y, k.p.y + 1.7, 0.12, 0.35); C.moving.push(...own); if (Math.hypot(r.x - k.p.x, r.z - k.p.z) > 0.03) wall++; far = Math.max(far, Math.abs(st.local(k.p.x, k.p.z)[1] - z0)); return far > 38 || walked > 52 || !L.walkers.all.includes(k); }, 1 / 30);
      if (far > 38 && !wall) { past++; done = true; } else if (L.walkers.all.includes(k)) { held.push(`${id} walk ${w}: ${f(far)} m, ${wall} times in a wall`); done = true; }
      if (L.walkers.all.includes(k)) L.walkers.remove(k);
    }
  }
}
t.ok(past === 6 && !held.length, `${past} pedestrians get past the fronts at Diversey and Wellington${held.length ? `; not ${held.slice(0, 5).join('; ')}` : ''}`);
t.ok(legs > 60 && !gone.length, `${legs} legs of the elevated track beside them stand${gone.length ? `; not ${gone.join('; ')}` : ''}`);
t.done();
