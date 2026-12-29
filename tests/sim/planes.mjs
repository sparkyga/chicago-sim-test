// One part of what tests/tools/planes.mjs starts: goes over a strip of the map tile by tile and looks for two surfaces in one plane.
import { writeFileSync } from 'node:fs';
import { THREE, boot, pause } from './boot.mjs';

const [, , part, parts, file, gapMm = '3', at = '', every = '1'] = process.argv, GAP = gapMm / 1000, CELL = 2;
const s = await boot({ radius: 120, /* one tile at a time, or every house would be built five times */ time: '2026-01-14T12:00:00-06:00', settings: { life: 0, season: 'winter' } }), { game: G, world: W } = s, scene = G.stage.scene, { x0, z0, chunk } = W.man;
const all = W.man.chunks.slice().sort((p, q) => p[0] - q[0] || (p[0] % 2 ? q[1] - p[1] : p[1] - q[1])), want = at && at.split(' ').map((v) => v.split(',').map(Number)).map(([x, z]) => `${Math.floor((x - x0) / chunk)}:${Math.floor((z - z0) / chunk)}`);
const list = want ? all.filter(([i, j]) => want.includes(`${i}:${j}`)) : all.filter((_, k) => k % every === 0);
// As much work for everybody: what a tile costs is what stands on it, about.
const load = list.map(([i, j]) => 1 + 0.4 * G.sites.list.filter((q) => Math.floor((q.x - x0) / chunk) === i && Math.floor((q.z - z0) / chunk) === j).length), sum = load.reduce((a, b) => a + b, 0); let done = 0; const mine = list.filter((_, k) => { const p = Math.floor((done / sum) * parts); done += load[k]; return p === +part; });

for (const q of G.sites.list) if (q.r !== 'chunk' && q.r !== 205) q.r = 205; // everything on the tile, however near one has to come, and little of the next ones
/** Triangles of a mesh in the world: nine numbers each, and what they look like. */
const BALL = new THREE.Sphere(), gather = (o, box, out) => {
  const g = o.geometry, P = g.attributes.position, I = g.index; if (!P || !P.array.length) return;
  if (!g.boundingSphere) g.computeBoundingSphere(); const B = BALL.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (B.center.x + B.radius < box[0] || B.center.x - B.radius > box[1] || B.center.z + B.radius < box[2] || B.center.z - B.radius > box[3]) return;
  const col = g.attributes.color ?? g.attributes.pcol, cls = g.attributes.cls, mats = [o.material].flat(), A = [0, 1, 2].map(() => new THREE.Vector3()), n = I ? I.count : P.count, from = Math.max(0, g.drawRange.start), to = Math.min(n, from + g.drawRange.count);
  const name = mats[0]?.name || o.name || 'plain', two = mats.some((m) => m.side === THREE.DoubleSide), back = mats[0]?.side === THREE.BackSide; if (mats.every((m) => m.transparent && !m.depthWrite)) return; const bias = mats[0]?.polygonOffset ? mats[0].polygonOffsetFactor : 0;
  for (let k = from; k + 2 < to; k += 3) {
    const v = [0, 1, 2].map((q) => (I ? I.getX(k + q) : k + q)); A.forEach((a, q) => a.fromBufferAttribute(P, v[q]).applyMatrix4(o.matrixWorld)); const [a, b, c] = A;
    const mx = (a.x + b.x + c.x) / 3, mz = (a.z + b.z + c.z) / 3; if (mx < box[0] || mx >= box[1] || mz < box[2] || mz >= box[3]) continue;
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 0.004) continue; nx /= l; ny /= l; nz /= l; if (back) { nx = -nx; ny = -ny; nz = -nz; }
    out.push({ p: [a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z], n: [nx, ny, nz], d: nx * a.x + ny * a.y + nz * a.z, name, two, bias, o, v, look: col ? [col.getX(v[0]), col.getY(v[0]), col.getZ(v[0])].map((q) => q.toFixed(2)).join() : cls ? `c${cls.getX(v[0])}` : '' });
  }
};
/** What the shader of the walls draws at a point of a triangle: the numbers it gets there, rounded. */
const pattern = (t, m) => {
  const p = t.p, sub = (a, b) => [0, 1, 2].map((k) => p[a + k] - (b < 0 ? m[k] : p[b + k])), len = (a, b) => Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]), all = len(sub(3, 0), sub(6, 0)), w = [len(sub(3, -1), sub(6, -1)) / all, len(sub(6, -1), sub(0, -1)) / all, len(sub(0, -1), sub(3, -1)) / all];
  return ['wuv', 'inf', 'lk'].map((k) => { const A = t.o.geometry.attributes[k]; return [0, 1, 2, 3].map((q) => (w[0] * A.getComponent(t.v[0], q) + w[1] * A.getComponent(t.v[1], q) + w[2] * A.getComponent(t.v[2], q)).toFixed(1)); }).join();
};
/** Area that two triangles in one plane share, and its middle. `e`: the axis left out. */
const shared = (s, t, e) => {
  const [i, j] = e === 0 ? [1, 2] : e === 1 ? [0, 2] : [0, 1], T = (q) => [0, 3, 6].map((k) => [q.p[k + i], q.p[k + j]]), turn = (R) => ((R[1][0] - R[0][0]) * (R[2][1] - R[0][1]) - (R[1][1] - R[0][1]) * (R[2][0] - R[0][0]) < 0 ? R.reverse() : R); let R = turn(T(s)); const K = turn(T(t));
  for (let k = 0; k < 3 && R.length; k++) { const [ax, ay] = K[k], [bx, by] = K[(k + 1) % 3], side = (q) => (bx - ax) * (q[1] - ay) - (by - ay) * (q[0] - ax), N = []; R.forEach((q, m) => { const r = R[(m + 1) % R.length], a = side(q), b = side(r); if (a >= 0) N.push(q); if (a * b < 0) { const f = a / (a - b); N.push([q[0] + (r[0] - q[0]) * f, q[1] + (r[1] - q[1]) * f]); } }); R = N; }
  if (R.length < 3) return null; let A = 0; for (let k = 0; k < R.length; k++) { const q = R[k], r = R[(k + 1) % R.length]; A += q[0] * r[1] - q[1] * r[0]; }
  return [Math.abs(A) / 2 / Math.max(0.3, Math.abs(s.n[e])), R.reduce((v, q) => v + q[0], 0) / R.length, R.reduce((v, q) => v + q[1], 0) / R.length];
};
const short = (p) => p.map((v) => +v.toFixed(2)), site = (o) => { for (let q = o; q; q = q.parent) if (q.name) return q.name; return ''; }, found = []; let count = 0;
for (const [i, j] of mine) {
  const X = x0 + i * chunk, Z = z0 + j * chunk, x = X + chunk / 2, z = Z + chunk / 2, t0 = Date.now(); s.player.x = x; s.player.z = z;
  G.stage.camera.position.set(x, 30, z); G.stage.renderer.domElement.height = 2e5; // groups draw what is large enough on the screen: here everything
  while (Date.now() - t0 < 6000) { W.update(x, z); G.sites.update(0, x, z); if (W.isReady(x, z, 120) && G.sites.ready(x, z)) break; await pause(); }
  const t1 = Date.now(); scene.updateMatrixWorld(true); const box = [X - 60, X + chunk + 60, Z - 60, Z + chunk + 60], tris = [];
  scene.traverseVisible((o) => { if (o.isMesh && !o.isInstancedMesh && !o.isBatchedMesh && !o.isSkinnedMesh && !/^(far|farground|farTree|fartree|fardeck|water|sky)/.test([o.material].flat()[0]?.name ?? '')) gather(o, box, tris); });
  count += tris.length; const t2 = Date.now();
  // NEAR=x,metres up,z,radius prints every triangle there.
  if (process.env.NEAR) { const [px, py, pz, r] = process.env.NEAR.split(',').map(Number); for (const t of tris) { if ([px, py + W.surface(px, pz).y, pz].some((v, k) => Math.min(t.p[k], t.p[k + 3], t.p[k + 6]) > v + r || Math.max(t.p[k], t.p[k + 3], t.p[k + 6]) < v - r)) continue; let hit = 1e9; for (let a = 0; a <= 60; a++) for (let b = 0; a + b <= 60; b++) hit = Math.min(hit, Math.hypot(...[0, 1, 2].map((k) => t.p[k] + ((t.p[k + 3] - t.p[k]) * a + (t.p[k + 6] - t.p[k]) * b) / 60 - [px, py + W.surface(px, pz).y, pz][k]))); if (hit < r) console.log(t.name, t.look, 'n', t.n.map((v) => v.toFixed(3)).join(' '), 'd', t.d.toFixed(4), 'p', t.p.map((v, k) => (k % 3 === 1 ? v - W.surface(px, pz).y : v).toFixed(2)).join(' ')); } }
  const grid = new Map();
  for (let q = 0; q < tris.length; q++) {
    const t = tris[q], { n, p } = t, e = Math.abs(n[1]) > 0.7 ? 1 : Math.abs(n[0]) > Math.abs(n[2]) ? 0 : 2, [u, v] = e === 0 ? [1, 2] : e === 1 ? [0, 2] : [0, 1]; t.e = e;
    // Which way it faces, on either side, and the squares of two metres it covers.
    const f = n[e] < 0 ? -1 : 1, a = Math.round(n[u] * f * 25), b = Math.round(n[v] * f * 25), lo = (k) => Math.floor(Math.min(p[k], p[k + 3], p[k + 6]) / CELL), hi = (k) => Math.floor(Math.max(p[k], p[k + 3], p[k + 6]) / CELL);
    if ((hi(u) - lo(u)) * (hi(v) - lo(v)) > 1200) continue;
    for (let c = lo(u); c <= hi(u); c++) for (let d = lo(v); d <= hi(v); d++) { const cu = (c + 0.5) * CELL, cv = (d + 0.5) * CELL, w = (t.d - n[u] * cu - n[v] * cv) / n[e]; // where the plane passes the middle of the square
      const key = `${e}${a},${b},${c},${d}`; let L = grid.get(key); if (!L) { grid.set(key, (L = [])); L.c = c; L.d = d; } L.push([w, q]); }
  }
  // Can one get to see it: is one of four ways out of it free for two and a half metres?
  const px = tris.map((t) => [0, 1, 2].flatMap((k) => [Math.min(t.p[k], t.p[k + 3], t.p[k + 6]), Math.max(t.p[k], t.p[k + 3], t.p[k + 6])]));
  const lots = new Map(), lot = (x, z) => x * 100003 + z; // squares of five metres on the ground, made when the first place asks
  const around = (O) => { if (!lots.size) px.forEach((b, q) => { for (let u = Math.floor(b[0] / 5); u <= Math.floor(b[1] / 5); u++) for (let v = Math.floor(b[4] / 5); v <= Math.floor(b[5] / 5); v++) { const k = lot(u, v), L = lots.get(k); if (L) L.push(q); else lots.set(k, [q]); } });
    const S = new Set(); for (let u = Math.floor((O[0] - 2.5) / 5); u <= Math.floor((O[0] + 2.5) / 5); u++) for (let v = Math.floor((O[2] - 2.5) / 5); v <= Math.floor((O[2] + 2.5) / 5); v++) for (const q of lots.get(lot(u, v)) ?? []) S.add(q); return [...S]; };
  const open = (m, n, sg) => {
    const O = m.map((v, k) => v + n[k] * sg * 0.005), near = around(O).filter((q) => { const b = px[q]; return b[0] < O[0] + 2.5 && b[1] > O[0] - 2.5 && b[2] < O[1] + 2.5 && b[3] > O[1] - 2.5 && b[4] < O[2] + 2.5 && b[5] > O[2] - 2.5; }).map((q) => tris[q]);
    const flat = Math.abs(n[1]) > 0.7, A = flat ? [1, 0, 0] : [0, 1, 0], B = flat ? [0, 0, 1] : [n[2], 0, -n[0]];
    return [[0.1, 0.15], [0.5, 0.7], [0.4, -0.8], [-0.4, 0.3]].some(([a, b]) => {
      let D = n.map((v, k) => v * sg + A[k] * a + B[k] * b); const l = Math.hypot(...D); D = D.map((v) => v / l);
      return !near.some((t) => { const p = t.p, e1 = [p[3] - p[0], p[4] - p[1], p[5] - p[2]], e2 = [p[6] - p[0], p[7] - p[1], p[8] - p[2]], h = [D[1] * e2[2] - D[2] * e2[1], D[2] * e2[0] - D[0] * e2[2], D[0] * e2[1] - D[1] * e2[0]], a = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2]; if (Math.abs(a) < 1e-9) return false;
        const f = 1 / a, S = [O[0] - p[0], O[1] - p[1], O[2] - p[2]], u = f * (S[0] * h[0] + S[1] * h[1] + S[2] * h[2]); if (u < 0 || u > 1) return false; const q = [S[1] * e1[2] - S[2] * e1[1], S[2] * e1[0] - S[0] * e1[2], S[0] * e1[1] - S[1] * e1[0]], v = f * (D[0] * q[0] + D[1] * q[1] + D[2] * q[2]); if (v < 0 || u + v > 1) return false; const d = f * (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]); return d > 1e-4 && d < 2.5; });
    });
  };
  const here = new Map();
  for (const L of grid.values()) { if (L.length < 2) continue; L.sort((a, b) => a[0] - b[0]);
    for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length && L[b][0] - L[a][0] < GAP * 2.5; b++) {
      const q = L[a][1], r = L[b][1], S = tris[q], T = tris[r], bs = px[q], bt = px[r], [U, V] = S.e === 0 ? [2, 4] : S.e === 1 ? [0, 4] : [0, 2], lu = Math.max(bs[U], bt[U]), lv = Math.max(bs[V], bt[V]);
      if (lu >= Math.min(bs[U + 1], bt[U + 1]) || lv >= Math.min(bs[V + 1], bt[V + 1]) || Math.floor(lu / CELL) !== L.c || Math.floor(lv / CELL) !== L.d) continue; // every pair once, in the first square of both
      const dot = S.n[0] * T.n[0] + S.n[1] * T.n[1] + S.n[2] * T.n[2]; if (Math.abs(dot) < 0.9995 || dot < 0 || S.bias !== T.bias) continue; // one of them gives way, see `behind` in src/world/world.ts
      if (S.look === T.look && S.name === T.name && (S.name !== 'facade' || S.e === 1)) continue; // of one colour: nobody sees it
      const h = shared(S, T, S.e); if (!h || h[0] < 0.004) continue; const m = [0, 0, 0], [u, v] = S.e === 0 ? [1, 2] : S.e === 1 ? [0, 2] : [0, 1]; m[u] = h[1]; m[v] = h[2];
      const on = (t) => (t.d - t.n[u] * m[u] - t.n[v] * m[v]) / t.n[S.e]; m[S.e] = on(S); const gap = Math.abs(on(T) - m[S.e]) * Math.abs(S.n[S.e]); if (gap > GAP) continue;
      if (S.name === 'facade' && T.name === 'facade' && S.look === T.look && pattern(S, m) === pattern(T, m)) continue;
      const k = `${[S.name, T.name].sort().join('+')}|${Math.round(m[0] / 1.5)},${Math.round(m[2] / 1.5)}|${S.e === 1 ? 'flat' : 'wall'}`, was = here.get(k), up = m[1] - W.surface(m[0], m[2]).y;
      if (was) { was.area += h[0]; if (h[0] > was.top) Object.assign(was, { top: h[0], x: m[0], y: m[1], z: m[2], up, gap, n: S.n, looks: [S.look, T.look], sites: [site(S.o), site(T.o)], at: [short(S.p), short(T.p)] }); } else here.set(k, { pair: [S.name, T.name].sort().join('+'), lies: S.e === 1 ? 'flat' : 'wall', x: m[0], y: m[1], z: m[2], up, gap, area: h[0], top: h[0], n: S.n, looks: [S.look, T.look], sites: [site(S.o), site(T.o)], at: [short(S.p), short(T.p)] });
    } }
  if (want || t1 - t0 > 3000) console.log(`${i}:${j} ${tris.length} triangles, ready ${t1 - t0} ms, gathered ${t2 - t1}, compared ${Date.now() - t2}`);
  for (const f of here.values()) if (f.area > 0.015 && open([f.x, f.y, f.z], f.n, 1)) found.push(f);
}
writeFileSync(file, JSON.stringify(found)); console.log(`part ${part}: ${mine.length} tiles, ${(count / 1e6).toFixed(2)} M triangles, ${found.length} places`); process.exit(0);
