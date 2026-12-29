// One part of what tests/tools/rails.mjs starts: every upright piece of railing on the ordinary houses of a strip of the map, and whether there is a floor under it, a rail on top of it and a wall that it meets.
import { writeFileSync } from 'node:fs';
import { boot, pause } from './boot.mjs';

const [, , part, parts, file, only] = process.argv, near = only ? only.split(',').map(Number) : null, seen = new Map(), send = Worker.prototype.postMessage;
Worker.prototype.postMessage = function (m) {
  if (m.type === 'near' && m.at) (this.want ??= new Map()).set(m.id, m.at.join());
  const f = this.onmessage; if (f && !f.rails) { const g = (e) => { const k = this.want?.get(e.data.id); if (k && e.data.res?.props) seen.set(k, e.data.res); f.call(this, e); }; g.rails = true; this.onmessage = g; }
  send.call(this, m);
};
const { world: W, game: G } = await boot({ radius: 140, settings: { life: 0 } }), { x0, z0, chunk } = W.man, bad = [], t1 = Date.now(); let count = 0;
const all = W.man.chunks.filter(([i, j]) => !near || Math.hypot(x0 + (i + 0.5) * chunk - near[0], z0 + (j + 0.5) * chunk - near[1]) < near[2] + 182).sort((p, q) => p[0] - q[0] || (p[0] % 2 ? q[1] - p[1] : p[1] - q[1])), mine = all.filter((_, k) => Math.floor((k * parts) / all.length) === +part);
for (const [ci, cj] of mine) {
  const X0 = x0 + ci * chunk, Z0 = z0 + cj * chunk, X = X0 + chunk / 2, Z = Z0 + chunk / 2, t0 = Date.now();
  while (Date.now() - t0 < 9000) { W.update(X, Z); if (seen.has(`${X},${Z}`) && W.isReady(X, Z, 100)) break; await pause(); }
  const R = seen.get(`${X},${Z}`); for (const k of seen.keys()) { const [x, z] = k.split(',').map(Number); if (Math.hypot(x - X, z - Z) > 700) seen.delete(k); }
  if (!R?.keep.bstyle) { if (R) continue; console.log('not loaded', ci, cj); continue; }
  const H = W.chunkAt(X, Z).H, { pos, idx, col, houses: own } = R.props, a = R.keep, V = (k) => [pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]];
  // The triangles of each house. What is drawn from near by only stands at the end of the list, so the place in it says nothing.
  const of = Array.from({ length: own.length - 1 }, () => []); for (let i = 0; i < idx.length; i += 3) { const k = idx[i]; if (k < own[0] || k >= own[own.length - 1]) continue; let lo = 0, hi = own.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (own[m] <= k) lo = m; else hi = m; } of[lo].push(i); }
  for (let b = 0; b + 1 < own.length; b++) {
    // By what they can be: bars, something flat to stand on, something thin that lies on the bars.
    const bars = [], flat = [], top = []; for (const i of of[b]) {
      const T = [V(idx[i]), V(idx[i + 1]), V(idx[i + 2])], m = col[idx[i] * 4 + 3], ys = T.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
      if (m === 40) { if (hi - lo > 0.3 && idx[i + 1] === idx[i] + 1 && idx[i + 2] === idx[i] + 2) bars.push([0, 1, 2, 3].map((n) => V(idx[i] + n))); else if (hi - lo < 0.02) flat.push(T); } else if (hi - lo < 0.02 || m === 61) flat.push(T); else if (hi - lo < 0.45) top.push(T);
    }
    // Posts of a canopy in the middle of the sidewalk, more than 1.3 m from the roadway.
    const kind = (x, z) => (x < 0 || z < 0 || x >= chunk || z >= chunk ? 0 : a.cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)]), post = new Set();
    for (const i of of[b]) { const k = idx[i]; if (col[k * 4] !== 0xb4 || col[k * 4 + 1] !== 0x90 || col[k * 4 + 2] !== 0x3e) continue; const [x, y, z] = V(k), id = `${Math.round(x)},${Math.round(z)}`; if (post.size || Array.from({ length: 16 }, (_, t) => [Math.cos(t * 0.3927), Math.sin(t * 0.3927)]).some(([u, w]) => kind(x + u * 0.4, z + w * 0.4) !== 6 || [0.7, 1.3].some((r) => { const q = kind(x + u * r, z + w * r); return q >= 1 && q <= 4; }))) continue; post.add(id); bad.push({ what: 'post of a canopy in the walk', x: +(X0 + x).toFixed(1), z: +(Z0 + z).toFixed(1), y: 0, l: 0, h: 0, b, id: `${ci}.${cj}.${b}`, year: 1800 + (a.byear?.[b] ?? 0), style: a.bstyle[b], page: a.page?.[b] ? 1 : 0 }); }
    if (!bars.length) continue;
    const on = (T, x, z, r) => { let s = 0, d = 9; for (let k = 0; k < 3; k++) { const p = T[k], q = T[(k + 1) % 3], ux = q[0] - p[0], uz = q[2] - p[2], c = ux * (z - p[2]) - uz * (x - p[0]), l = ux * ux + uz * uz || 1, t = Math.max(0, Math.min(1, ((x - p[0]) * ux + (z - p[2]) * uz) / l)); d = Math.min(d, Math.hypot(x - p[0] - ux * t, z - p[2] - uz * t)); s += Math.sign(c); } return Math.abs(s) === 3 || d < r; };
    // Balconies on the lowest block only, on one or two floors, while the building goes on above it: they hang there alone.
    const q0 = a.bp0[b], up = [...new Set(bars.map((Q) => Math.min(...Q.map((p) => p[1]))).filter((y) => y > a.bgmed[b] / 100 + 2.6).map((y) => y.toFixed(1)))];
    if (up.length && up.length < 3 && bars.length > 5 && a.bstyle[b] >= 6 && a.pz1[q0] - a.bgmed[b] < 1250 && Array.from({ length: a.bp0[b + 1] - q0 - 1 }, (_, k) => a.pz1[q0 + 1 + k]).some((t) => t > a.pz1[q0] + 250)) { const Q = bars.find((Q) => Math.min(...Q.map((p) => p[1])) > a.bgmed[b] / 100 + 2.6), [x, y, z] = Q[0]; bad.push({ what: 'alone on the lowest block', x: +(X0 + x).toFixed(1), z: +(Z0 + z).toFixed(1), y: +(y - H.at(x, z)).toFixed(1), l: 0, h: 0, b, id: `${ci}.${cj}.${b}`, year: 1800 + (a.byear?.[b] ?? 0), style: a.bstyle[b], page: a.page?.[b] ? 1 : 0 }); }
    const done = new Set();
    for (const Q of bars) { // a panel: two corners at the foot, each with one above it
      const P = Q[1][1] - Q[0][1] < 0.3 && Q[2][1] > Q[1][1] + 0.3 ? [Q[0], Q[1], Q[3], Q[2]] : [Q[3], Q[2], Q[0], Q[1]], [p, q, r] = P, l = Math.hypot(p[0] - q[0], p[2] - q[2]), h = r[1] - p[1]; if (l < 0.1 || h < 0.3 || h > 1.4 || Math.abs(p[1] - q[1]) > 0.05) continue; // beside stairs it slopes, and what is higher is a grating before the cars
      const x = (p[0] + q[0]) / 2, z = (p[2] + q[2]) / 2, y = (p[1] + q[1]) / 2, k = `${x.toFixed(2)},${z.toFixed(2)},${y.toFixed(2)}`, say = []; if (done.has(k)) continue; done.add(k); count++;
      if (!flat.some((F) => Math.abs(F[0][1] - y) < 0.4 && on(F, x, z, 0.15)) && y - H.at(x, z) > 0.8) say.push('no floor');
      if (!top.some((F) => F.some((p) => Math.abs(p[1] - y - h) < 0.12) && on(F, x, z, 0.12))) say.push('no rail on top');
      for (const s of say) bad.push({ what: s, x: +(X0 + x).toFixed(1), z: +(Z0 + z).toFixed(1), y: +(y - H.at(x, z)).toFixed(1), l: +l.toFixed(2), h: +h.toFixed(2), b, id: `${ci}.${cj}.${b}`, year: 1800 + (a.byear?.[b] ?? 0), style: a.bstyle[b], page: a.page?.[b] ? 1 : 0 });
    }
  }
}
writeFileSync(file, JSON.stringify({ count, bad: bad.filter((q) => !near || Math.hypot(q.x - near[0], q.z - near[1]) < near[2]) })); console.log(`part ${part}: ${mine.length} tiles, ${count} pieces of railing, ${bad.length} remarks, ${((Date.now() - t1) / 1000).toFixed(0)} s`); process.exit(0);
