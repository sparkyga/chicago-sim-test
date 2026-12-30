// The plain city, away from the landmarks: ground under every canopy and posts to carry it, front steps one can climb with nothing
// growing in them, and no two walls in one plane, which would flicker.
import { boot, pause, suite } from './boot.mjs';
import { inPrism } from '../../src/world/collision';

const t = suite('city'), s = await boot({ radius: 200, settings: { life: 0 } }), { world: W, player: P } = s;
const AT = [[-566, -3230], [1424, 850], [-725, 1015], [202, 1870], [-2449, -650], [950, 1100], [-2300, 1500], [500, -2400], [-350, -2156], [-2770, -800], [-1700, -1450], [-1450, 1950], [-453, 1930]]; // many houses of the first ten are drawn by hand by now and have stairs of their own
const bare = [], lone = [], low = [], full = [], twice = [];
let roofs = 0, spots = 0, stoops = 0, climbed = 0, walls = 0;

/** Triangles of one kind of a chunk in world coordinates, nine numbers each. */
const faces = (c, kind) => {
  const m = c.group.children.find((o) => [o.material].flat().some((m) => m?.name === kind)); // walls have two materials if (!m) return [];
  const p = m.geometry.attributes.position, I = m.geometry.index, out = [], x = c.x0 + m.position.x, z = c.z0 + m.position.z;
  for (let k = 0; k < I.count; k += 3) { const f = []; for (let q = 0; q < 3; q++) { const i = I.getX(k + q); f.push(p.getX(i) + x, p.getY(i), p.getZ(i) + z); } out.push(f); }
  return out;
};
const over = (f, x, z) => { const d = (f[5] - f[8]) * (f[0] - f[6]) + (f[6] - f[3]) * (f[2] - f[8]), a = ((f[5] - f[8]) * (x - f[6]) + (f[6] - f[3]) * (z - f[8])) / d, b = ((f[8] - f[2]) * (x - f[6]) + (f[0] - f[6]) * (z - f[8])) / d; return Math.abs(d) > 1e-6 && a > -1e-3 && b > -1e-3 && a + b < 1.001; };

for (const [cx, cz] of AT) {
  await s.go(cx, cz); s.game.settled = true;
  for (let i = 0; i < 400 && !W.isReady(cx, cz, 150); i++) { W.update(cx, cz); await pause(); }
  const near = W.collision.near(cx, cz, 130), here = [...W.chunks.values()].filter((c) => cx > c.x0 - 130 && cx < c.x0 + 386 && cz > c.z0 - 130 && cz < c.z0 + 386), ground = here.flatMap((c) => faces(c, 'ground')), posts = here.flatMap((c) => c.solids.posts);
  for (const p of near.filter((q) => q.style === 15)) {
    roofs++;
    const under = ground.filter((f) => Math.max(f[0], f[3], f[6]) > p.minX && Math.min(f[0], f[3], f[6]) < p.maxX && Math.max(f[2], f[5], f[8]) > p.minZ && Math.min(f[2], f[5], f[8]) < p.maxZ);
    let gap = 0;
    for (let x = p.minX + 0.5; x < p.maxX; x += 1.5) for (let z = p.minZ + 0.5; z < p.maxZ; z += 1.5) if (inPrism(p, x, z) && !near.some((q) => q !== p && q.style !== 16 && inPrism(q, x, z)) && !W.surface(x, z).water) { spots++; if (!under.some((f) => over(f, x, z))) gap++; }
    if (gap) bare.push(`${p.minX.toFixed(0)},${p.minZ.toFixed(0)}: ${gap}`);
    const area = (p.maxX - p.minX) * (p.maxZ - p.minZ), wall = near.some((q) => q !== p && q.style >= 0 && q.style !== 15 && q.maxX > p.minX - 1 && q.minX < p.maxX + 1 && q.maxZ > p.minZ - 1 && q.minZ < p.maxZ + 1);
    if (!wall && area > 12 && p.z0 - W.surface((p.minX + p.maxX) / 2, (p.minZ + p.maxZ) / 2).y < 8 && !posts.some((q) => q.x > p.minX && q.x < p.maxX && q.z > p.minZ && q.z < p.maxZ && Math.abs(q.y1 - p.z0) < 0.1)) lone.push(`${p.minX.toFixed(0)},${p.minZ.toFixed(0)}`);
  }
  for (const p of near.filter((q) => q.style === 16 && q.roof)) {
    const r = p.roof, ox = -r.sa, oz = -r.ca, len = (p.z1 - r.min - 0.2) / r.slope, x = r.cx + ox * (len + 1.1), z = r.cz + oz * (len + 1.1), y = W.floor(x, z, r.min + 1.2).y;
    stoops++;
    for (const q of posts) { const dx = q.x - r.cx, dz = q.z - r.cz, d = dx * ox + dz * oz; if (q.r > 0.17 && d > -1 && d < len && Math.abs(dx * oz - dz * ox) < 0.85) full.push(`${q.x.toFixed(1)},${q.z.toFixed(1)}`); }
    const h = W.collision.resolve(x, z, y, y + 1.8, 0.34, 0.55); if (h.hx || h.hz) continue; // a car or a lamp stands there
    Object.assign(P, { x, z, y, vx: 0, vy: 0, vz: 0, grounded: true, yaw: Math.atan2(ox, oz) }); s.hold(['KeyW'], 1.5);
    if (P.y > r.top - 0.02) climbed++; else low.push(`${x.toFixed(1)},${z.toFixed(1)}`);
  }
  // Walls that look the same way in the same plane. Points on every face are held against the faces around them.
  const grid = new Map(), all = [];
  for (const c of here) for (const g of faces(c, 'facade')) {
    const f = g.map((v, i) => (i % 3 === 0 ? v - cx : i % 3 === 2 ? v - cz : v)), a = [f[3] - f[0], f[4] - f[1], f[5] - f[2]], b = [f[6] - f[0], f[7] - f[1], f[8] - f[2]], n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n);
    if (l < 0.6 || Math.abs(n[1]) > 0.01 * l) continue;
    walls++;
    const o = { f, a, b, n: n.map((v) => v / l), l }; all.push(o);
    for (let x = Math.floor(Math.min(f[0], f[3], f[6]) / 4); x <= Math.floor(Math.max(f[0], f[3], f[6]) / 4); x++) for (let z = Math.floor(Math.min(f[2], f[5], f[8]) / 4); z <= Math.floor(Math.max(f[2], f[5], f[8]) / 4); z++) { const k = x * 4096 + z, q = grid.get(k); if (q) q.push(o); else grid.set(k, [o]); }
  }
  /** Where a point lies in a triangle, or null if it is not on it. */
  const on = (o, p) => {
    const d = [p[0] - o.f[0], p[1] - o.f[1], p[2] - o.f[2]]; if (Math.abs(d[0] * o.n[0] + d[1] * o.n[1] + d[2] * o.n[2]) > 0.004) return false;
    const side = (u, v) => (u[1] * v[2] - u[2] * v[1]) * o.n[0] + (u[2] * v[0] - u[0] * v[2]) * o.n[1] + (u[0] * v[1] - u[1] * v[0]) * o.n[2], w = side(o.a, d) / o.l, u = side(d, o.b) / o.l;
    return u > 0.01 && w > 0.01 && u + w < 0.99;
  };
  for (const o of all) for (const [p, q, r] of [[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4]]) {
    const w = p + q + r, at = [0, 1, 2].map((i) => (o.f[i] * p + o.f[i + 3] * q + o.f[i + 6] * r) / w);
    if ((grid.get(Math.floor(at[0] / 4) * 4096 + Math.floor(at[2] / 4)) ?? []).some((m) => m !== o && m.n[0] * o.n[0] + m.n[2] * o.n[2] > 0.999 && on(m, at))) { twice.push(`${(at[0] + cx).toFixed(1)},${(at[2] + cz).toFixed(1)} y ${at[1].toFixed(1)}`); break; }
  }
}
const some = (l) => (l.length ? `: ${l.slice(0, 5).join('; ')}` : '');
t.ok(roofs > 7 && spots > 2000 && !bare.length, `ground under ${roofs} canopies, at ${spots} spots${some(bare)}`);
t.ok(!lone.length, `free-standing canopies have posts${some(lone)}`);
t.ok(stoops > 200 && climbed > stoops * 0.9 && low.length < stoops * 0.01, `${climbed} of ${stoops} front steps can be climbed, ${low.length} cannot${some(low)}`);
t.ok(full.length < stoops * 0.02, `${full.length} trees grow in the steps, where house and tree belong to different pieces of the map${some(full)}`);
t.ok(walls > 40000 && twice.length < walls / 5000, `${twice.length} of ${walls} wall faces lie on another${some(twice)}`);
t.done();
