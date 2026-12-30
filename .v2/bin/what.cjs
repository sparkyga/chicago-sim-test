// what is drawn at a place: every mesh with a corner or a triangle within R metres of a point, by the site that made it.   node .v2/bin/what.cjs x,z[,R] …
if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require('../../tests/browser/lib.cjs');
(async () => {
  const { b, p } = await open({ w: 320, h: 200, settings: { time: 'noon', weather: 'clear', season: 'summer', life: 0, viewRadius: 200 }, save: { tutorial: true } });
  for (const a of process.argv.slice(2)) {
    const [x, z, R = 1] = a.split(',').map(Number);
    console.log(`== ${a}\n` + await p.evaluate(async ([x, z, R]) => {
      const W = sim.world, at = W.clampToPlay(x, z); await sim.teleport(at[0], at[1], 0, 0); sim.advance(0.3, 0.1); const y0 = W.surface(x, z).y, out = [`ground ${y0.toFixed(2)} class ${W.classAt(x, z)}`];
      const id = new Map(); for (const [k, s] of sim.game.sites.live) { const r = s.root ?? s.built?.root ?? s; if (r && r.traverse) r.traverse((o) => id.set(o, k)); }
      sim.stage.scene.updateMatrixWorld(true);
      sim.stage.scene.traverse((o) => {
        if (!o.isMesh || !o.geometry?.attributes?.position || o.isInstancedMesh || o.isBatchedMesh && !o.geometry) return; let v = o; while (v) { if (!v.visible) return; v = v.parent; }
        const P = o.geometry.attributes.position, I = o.geometry.index, m = o.matrixWorld.elements, n = I ? I.count : P.count, C = o.geometry.attributes.color; if (n > 3e6) return; let hit = 0, lo = 1e9, hi = -1e9, col = new Set();
        const g = (i) => { const k = I ? I.getX(i) : i, a = P.getX(k), b = P.getY(k), c = P.getZ(k); return [m[0] * a + m[4] * b + m[8] * c + m[12], m[1] * a + m[5] * b + m[9] * c + m[13], m[2] * a + m[6] * b + m[10] * c + m[14], k]; };
        for (let i = 0; i + 2 < n; i += 3) { const T = [g(i), g(i + 1), g(i + 2)]; let x0 = Math.min(T[0][0], T[1][0], T[2][0]), x1 = Math.max(T[0][0], T[1][0], T[2][0]), z0 = Math.min(T[0][2], T[1][2], T[2][2]), z1 = Math.max(T[0][2], T[1][2], T[2][2]); if (x1 < x - R || x0 > x + R || z1 < z - R || z0 > z + R) continue;
          const y = Math.min(T[0][1], T[1][1], T[2][1]), Y = Math.max(T[0][1], T[1][1], T[2][1]); if (y > y0 + 12) continue;
          const S = (p, q, u, w) => (q[0] - p[0]) * (w - p[2]) - (q[2] - p[2]) * (u - p[0]), s = [S(T[0], T[1], x, z), S(T[1], T[2], x, z), S(T[2], T[0], x, z)], inside = s.every((e) => e >= 0) || s.every((e) => e <= 0), near = T.some((t) => Math.hypot(t[0] - x, t[2] - z) < R); if (!inside && !near) continue;
          hit++; lo = Math.min(lo, y); hi = Math.max(hi, Y); if (C && col.size < 4) col.add([0, 1, 2].map((c) => Math.round(255 * Math.min(1, C.array instanceof Uint8Array ? C.array[T[0][3] * C.itemSize + c] / 255 : C.getComponent(T[0][3], c))).toString(16).padStart(2, '0')).join('')); }
        let par = o, names = []; while (par) { if (par.name) names.push(par.name); par = par.parent; }
        if (hit) out.push(`${id.get(o) ?? '-'}  ${names.join('/')} ${o.material?.name ?? ''} tri ${hit} y ${(lo - y0).toFixed(2)}..${(hi - y0).toFixed(2)} ${[...col]}`);
      }); return out.join('\n');
    }, [x, z, R]));
  }
  await b.close();
})();
