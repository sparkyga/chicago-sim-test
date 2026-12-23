// The way of the trains: nothing solid and nothing that is only drawn (porches, girders, lamps, tree crowns, banks) reaches into
// the space of a car on any of the six routes, or into the room above a platform.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ save: { tutorial: true } });
  const t = suite('trains-clear');
  const way = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, W = sim.world, q = {}, bad = [], seen = new Set(), done = new WeakSet(), out = { n: 0, tris: 0, trees: 0, bad, drawn: [] };
    W.radius = 300; g.settled = false; // hold the player still
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    // Cars entering a tunnel mouth are meant to disappear in it.
    const ends = (l) => [l.from > 20 ? l.from + 17 : l.from, l.till < l.length - 20 ? l.till - 17 : l.till];

    // Where cars go, metre by metre, in cells of 4 m, each with the cells around it.
    const cells = new Map(), key = (x, z) => (Math.floor(x / 4) + 4096) * 8192 + Math.floor(z / 4) + 4096;
    for (const l of T.lines) { const [a, e] = ends(l); for (let s = a; s < e; s++) { l.car(s, q); const o = { x: q.x, y: q.y, z: q.z, c: Math.cos(q.a), s: Math.sin(q.a), l }; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const k = key(q.x, q.z) + i * 8192 + j, c = cells.get(k); if (c) { c.at.push(o); c.lo = Math.min(c.lo, q.y); c.hi = Math.max(c.hi, q.y); } else cells.set(k, { at: [o], lo: q.y, hi: q.y }); } } }
    const inCar = (x, y, z) => { const c = cells.get(key(x, z)); if (!c || y < c.lo + 0.45 || y > c.hi + 3.55) return null; for (const o of c.at) { const dx = x - o.x, dz = z - o.z; if (Math.abs(dx * o.c - dz * o.s) < 0.55 && Math.abs(dx * o.s + dz * o.c) < 1.4 && y > o.y + 0.45 && y < o.y + 3.55) return `a car to ${o.l.route.to}`; } return null; };
    const above = (st, x, y, z) => { const [u, v] = st.local(x, z); for (const [i, pl] of st.plan.plats.entries()) { if (u < pl.from + 0.1 || u > pl.to - 0.1) continue; const [a, e] = st.span(pl, u), h = st.height(pl, u, v); if (v > a + 0.05 && v < e - 0.1 && y > h + 0.08 && y < h + 2.4) return `platform ${i} at ${st.plan.name}`; } return null; };
    /** Look at one drawn triangle, every 30 cm of it, if it is anywhere near. */
    const look = (A, B, C, what, sts) => {
      const x0 = Math.min(A[0], B[0], C[0]), x1 = Math.max(A[0], B[0], C[0]), z0 = Math.min(A[2], B[2], C[2]), z1 = Math.max(A[2], B[2], C[2]), y0 = Math.min(A[1], B[1], C[1]), y1 = Math.max(A[1], B[1], C[1]);
      let hit = sts.length > 0;
      for (let x = Math.floor(x0 / 4); x <= x1 / 4 && !hit; x++) for (let z = Math.floor(z0 / 4); z <= z1 / 4 && !hit; z++) { const c = cells.get((x + 4096) * 8192 + z + 4096); hit = !!c && y1 > c.lo + 0.45 && y0 < c.hi + 3.55; }
      if (!hit) return;
      out.tris++;
      const n = Math.min(80, Math.ceil(Math.max(Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), Math.hypot(C[0] - A[0], C[1] - A[1], C[2] - A[2]), Math.hypot(C[0] - B[0], C[1] - B[1], C[2] - B[2])) / 0.3)) || 1;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
        const u = i / n, v = j / n, w = 1 - u - v, x = A[0] * w + B[0] * u + C[0] * v, y = A[1] * w + B[1] * u + C[1] * v, z = A[2] * w + B[2] * u + C[2] * v;
        let where = inCar(x, y, z); for (const st of sts) where ??= above(st, x, y, z);
        if (where) { const k = `${what} in ${where} at (${Math.round(x / 6) * 6}, ${Math.round(z / 6) * 6})`; if (!seen.has(k)) { seen.add(k); out.drawn.push(k); } return; }
      }
    };
    const scan = (ch) => {
      ch.group.updateMatrixWorld(true);
      const near = T.stations.filter((s) => s.plan.x > ch.x0 - 95 && s.plan.x < ch.x0 + 351 && s.plan.z > ch.z0 - 95 && s.plan.z < ch.z0 + 351);
      ch.group.traverse((o) => {
        const at = o.geometry?.getAttribute('position'), name = o.geometry && Object.keys(o.geometry.attributes).join();
        if (!o.isMesh || !at || done.has(o)) return;
        done.add(o);
        const E = o.matrixWorld.elements, I = o.geometry.index?.array, N = I ? I.length : at.count, crown = /crown/.test(name), what = /wuv/.test(name) ? 'a building' : /pcol/.test(name) ? 'something on the street' : 'the ground';
        if (o.isInstancedMesh || crown) return; // parked cars; trees come below
        const put = (M, i) => { const x = at.getX(i), y = at.getY(i), z = at.getZ(i); return [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]]; };
        for (let i = 0; i < N; i += 3) { const V = [0, 1, 2].map((k) => put(E, I ? I[i + k] : i + k)), top = Math.max(V[0][1], V[1][1], V[2][1]), low = Math.min(V[0][1], V[1][1], V[2][1]), sts = near.filter((s) => { const h = s.height(s.plan.plats[0], 0, 0); if (top < h - 0.5 || low > h + 3) return false; const [u, v] = s.local(V[0][0], V[0][2]); return Math.abs(u) < 95 && Math.abs(v) < 26; }); look(V[0], V[1], V[2], what, sts); }
      });
      // Crowns, taken as wide as they get in any season.
      if (done.has(ch)) return;
      done.add(ch);
      const M = ch.trees ?? ch.lod.find((k) => k[3] === 'crown')?.[0].instanceMatrix.array ?? [];
      for (let o = 0; o < M.length; o += 16) {
        const x = ch.x0 + M[o + 12], z = ch.z0 + M[o + 14], r = Math.hypot(M[o], M[o + 2]) * 1.28, low = M[o + 13] + M[o + 5] * 0.24, high = M[o + 13] + M[o + 5] * 1.06, say = (k) => { if (!seen.has(k)) { seen.add(k); out.drawn.push(k); } };
        if (!r) continue;
        out.trees++;
        for (const l of T.lines) { const k = l.nearest(x, z), [a, e] = ends(l); if (k.d > r + 1.4 || k.s < a || k.s > e) continue; const y = l.at(k.s, {}).y; if (high > y + 0.45 && low < y + 3.55) say(`a tree in a car to ${l.route.to} at (${x.toFixed(0)}, ${z.toFixed(0)})`); }
        for (const st of near) { const [u, v] = st.local(x, z); if (Math.abs(u) > 90 || Math.abs(v) > 26) continue; for (const [i, pl] of st.plan.plats.entries()) for (let k = -4; k <= 4; k++) { const X = Math.max(pl.from, Math.min(pl.to, u + k)), [a, e] = st.span(pl, X), h = st.height(pl, X, a); if (Math.hypot(u - X, Math.max(0, a - v, v - e)) < r && high > h + 0.1 && low < h + 2.4) say(`a tree over platform ${i} at ${st.plan.name}, (${x.toFixed(0)}, ${z.toFixed(0)})`); } }
      }
    };

    for (const pair of [[0, 1], [2, 3], [4, 5]]) {
      const A = T.lines[pair[0]];
      for (let s = 90; s < A.length; s += 330) {
        A.car(s, q); const c = W.clampToPlay(q.x, q.z);
        if (Math.hypot(c[0] - q.x, c[1] - q.z) > 140) continue;
        [P.x, P.z] = c;
        for (let i = 0; i < 6000 && !W.isReady(c[0], c[1], 215); i++) { W.update(c[0], c[1]); await wait(3); }
        for (let i = 0; i < 12; i++) g.sites.update(1 / 30, c[0], c[1]);
        const X = q.x, Z = q.z;
        // A car's outline against everything solid.
        for (const i of pair) {
          const l = T.lines[i], m = l.nearest(X, Z).s, [a0, a1] = ends(l);
          for (let u = Math.max(a0, m - 172); u <= Math.min(a1, m + 172); u += 5) {
            l.car(u, q); if (!W.chunkAt(q.x, q.z)) continue;
            out.n++;
            const cos = Math.cos(q.a), sin = Math.sin(q.a); let hit = '';
            for (let x = -5.9; x <= 5.9 && !hit; x += 1.18) {
              const cx = q.x + x * cos, cz = q.z - x * sin, y = q.y + Math.sin(q.p) * x, r = W.collision.resolve(cx, cz, y + 0.55, y + 3.6, 1.41, 0);
              if (r.hx || r.hz) hit = 'solid';
              for (const z of [-1.35, 0, 1.35]) { const fx = cx + z * sin, fz = cz + z * cos; if (W.ceiling(fx, fz, y + 1) < y + 3.68) hit = 'roof'; if (W.floor(fx, fz, y + 3).y > y + 0.35) hit = 'floor'; }
            }
            if (hit) { const k = `${i}|${Math.round(u / 15)}`; if (!seen.has(k)) { seen.add(k); bad.push(`${l.route.line} to ${l.route.to} at ${u.toFixed(0)} m (${q.x.toFixed(1)}, ${q.z.toFixed(1)}): ${hit}`); } }
          }
        }
        for (const ch of W.chunks.values()) if (Math.abs(ch.x0 + 128 - X) < 300 && Math.abs(ch.z0 + 128 - Z) < 300) scan(ch);
      }
    }
    g.settled = true;
    return out;
  });
  const list = (a) => (a.length ? `: ${a.slice(0, 12).join(' | ')}${a.length > 12 ? ` and ${a.length - 12} more` : ''}` : '');
  t.ok(way.n > 5000 && !way.bad.length, `${way.n} places along all six routes are free of walls, roofs and floors${list(way.bad)}`);
  t.ok(way.tris > 5000 && way.trees > 1000 && !way.drawn.length, `nothing drawn reaches into a car or over a platform, ${way.tris} triangles and ${way.trees} trees looked at${list(way.drawn)}`);
  t.end(errs);
  await b.close();
})();
