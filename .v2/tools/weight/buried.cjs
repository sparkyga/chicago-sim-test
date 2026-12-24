// Which triangles of the ballpark nobody can see: without size, or wholly inside one closed box of the same mesh. By the line that draws them.   URL=… node .v2/tools/weight/buried.cjs
process.argv[1] = 'batting.cjs'; const { open } = require('../../../tests/browser/lib.cjs');
(async () => {
  const { b, p } = await open({ w: 640, h: 360, save: { tutorial: true }, before: require('./noop.cjs') });
  const r = await p.evaluate(async () => {
    const { Shape } = await import('/src/world/build/shape.ts'), Q = Shape.prototype, box = Q.box, quad = Q.quad, tri = Q.tri, done = Q.done, by = {}, tot = {};
    const from = () => { const l = new Error().stack.split('\n').filter((s) => /wrigley\//.test(s) && !/wrigley\/kit\.ts/.test(s)); return l[0]?.replace(/.*wrigley\//, '').replace(/\?.*?:/, ':').replace(')', '') ?? ''; };
    Q.box = function (cx, cy, cz, sx, sy, sz, h, m = 0, skip = '') { (this.B ??= []).push([this.ox, this.oy, this.oz, this.c, this.s, cx, cy, cz, sx / 2, sy / 2, sz / 2, skip]); return box.call(this, cx, cy, cz, sx, sy, sz, h, m, skip); };
    const mark = (S, a, f) => { const n = S.idx.n / 3, r = f(), k = S.idx.n / 3; if (k > n && !S.busy) (S.L ??= []).push([n, k, from()]); return r; };
    Q.quad = function (...a) { if (this.busy) return quad.apply(this, a); return mark(this, a, () => quad.apply(this, a)); }; Q.tri = function (...a) { return mark(this, a, () => tri.apply(this, a)); };
    Q.done = function () {
      if (this.L && this.L.some((l) => l[2])) { const P = this.pos.a, I = this.idx.a, B = (this.B ?? []).filter((q) => q[11] === '' || q[11] === 'b');
        for (const [n, k, w] of this.L) for (let t = n; t < k; t++) { const V = [0, 1, 2].map((e) => { const i = I[t * 3 + e] * 3; return [P[i], P[i + 1], P[i + 2]]; }), [a, b, c] = V, u = b.map((x, e) => x - a[e]), v = c.map((x, e) => x - a[e]), N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...N), g = (tot[w] ??= [0, 0, 0]); g[0]++; if (l < 2e-7) { g[1]++; continue; }
          const m = [0, 1, 2].map((e) => (a[e] + b[e] + c[e]) / 3);
          if (B.some(([ox, oy, oz, co, si, cx, cy, cz, hx, hy, hz]) => V.every((q) => { const p = q.map((x, e) => x + (N[e] / l) * 0.003 + (m[e] - x) * 0.01), X = p[0] - ox, Z = p[2] - oz, x = X * co - Z * si - cx, z = X * si + Z * co - cz, y = p[1] - oy - cy; return Math.abs(x) < hx && Math.abs(y) < hy && Math.abs(z) < hz; }))) g[2]++; } }
      return done.call(this); };
    const plan = await import('/src/landmarks/wrigley/plan.ts'), P = sim.player, [x, z] = plan.fromHome(-1.2, 1.5); await sim.teleport(x, z, 0); sim.advance(1.5); return tot;
  });
  const L = Object.entries(r).sort((a, b) => b[1][1] + b[1][2] - a[1][1] - a[1][2]); console.log('all, without size, buried:', L.reduce((s, [, v]) => s.map((q, i) => q + v[i]), [0, 0, 0]).join(' ')); L.sort((a, b) => b[1][0] - a[1][0]); for (const [k, v] of L.slice(0, 40)) console.log(k, v.join(' ')); await b.close();
})();
