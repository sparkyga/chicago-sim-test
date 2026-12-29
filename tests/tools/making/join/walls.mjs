// Finds where the bank lies on a sidewalk below a bridge and no wall of the map holds it, and writes the line where one has to stand:
//   node tests/tools/making/go.mjs tests/tools/making/join/walls.mjs OUT.json [PART OF]     then walls.py. With an empty WALLS in src/landmarks/exteriors/viaducts.walls.ts.
import { boot, pause } from '/tests/sim/boot.mjs'; import { writeFileSync } from 'node:fs';
const part = +(process.argv[3] ?? 0), of = +(process.argv[4] ?? 1), s = await boot({ settings: { life: 0 }, radius: 170 }), { world: W, game: G } = s; for (let i = 0; i < 900 && !G.street.net; i++) await pause(10);
const N = G.street.net, list = [], out = [], WALK = new Set([6, 8, 9]), PAVE = new Set([6, 8, 9, 1, 2, 3, 41]), { hypot, min, max, abs } = Math;
for (let w = 0; w < N.walks; w++) { if (N.off[w]) continue; const q = [], P = []; N.trace(w, q); for (let i = 0; i + 3 < q.length; i += 2) { const l = hypot(q[i + 2] - q[i], q[i + 3] - q[i + 1]), n = max(1, Math.round(l)); for (let k = 0; k < n; k++) P.push([q[i] + ((q[i + 2] - q[i]) * k) / n, q[i + 1] + ((q[i + 3] - q[i + 1]) * k) / n]); } P.push(q.slice(-2)); for (let i = 0; i < P.length - 6; i += 90) { const R = P.slice(i, i + 130); if (R.some((p) => W.inPlay(...p))) list.push([w, R]); } }
list.sort((a, b) => Math.floor(a[1][0][0] / 250) - Math.floor(b[1][0][0] / 250) || a[1][0][1] - b[1][0][1]);
/** A wall of the map between two points? */
const shut = (ax, az, bx, bz, y) => W.collision.fences((ax + bx) / 2, (az + bz) / 2, hypot(bx - ax, bz - az) / 2 + 0.3).some((s) => { if (s.y0 > y || s.y1 < y + 0.5) return false; const c = (px, pz, qx, qz, x, z) => (qx - px) * (z - pz) - (qz - pz) * (x - px); return c(ax, az, bx, bz, s.ax, s.az) * c(ax, az, bx, bz, s.bx, s.bz) <= 0 && c(s.ax, s.az, s.bx, s.bz, ax, az) * c(s.ax, s.az, s.bx, s.bz, bx, bz) <= 0; });
const over = (x, z, y) => { let on = false; for (const [u, v] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) W.chunkAt(x + u, z + v)?.decks?.each(x + u, z + v, (h, t) => { if (h - t > y + 2.2 && h < y + 9) on = true; }); return on; };
for (const [w, P] of list.filter((_, i, a) => Math.floor((i * of) / a.length) === part)) {
  const m = P[P.length >> 1]; if (!P.every(([x, z]) => W.isReady(x, z, 3))) { await s.put(m[0], m[1], 0, 30); if (!P.every(([x, z]) => W.isReady(x, z, 3))) continue; for (let k = 0; k < 12; k++) { s.frame(); await pause(); } }
  const g = P.map(([x, z]) => W.surface(x, z)); if (!P.some(([x, z], i) => over(x, z, g[i].y))) continue;
  // The grade the walk should have: the lowest that is reached from anywhere along it at 7 %.
  const low = g.map((_, i) => min(...g.map((q, k) => (q.water ? 99 : q.y - 0.12 + 0.07 * abs(k - i)))));
  // Better the roadway beside it, whose grade is right.
  const road = P.map(([x, z], i) => { const [ax, az] = P[max(0, i - 2)], [bx, bz] = P[min(P.length - 1, i + 2)], l = hypot(bx - ax, bz - az) || 1; let y = Infinity; for (const e of [1, -1]) for (let o = 1; o < 8; o += 0.5) { const f = W.surface(x - ((bz - az) / l) * e * o, z + ((bx - ax) / l) * e * o); if ((f.cls === 1 || f.cls === 2) && f.y < y && f.y > low[i] - 0.6) y = f.y; } return y + 0.04; });
  const y0 = low.map((y, i) => { const v = road.slice(max(0, i - 2), i + 3).filter((r) => r < y + 1.2).sort((p, q) => p - q); return v.length ? v[v.length >> 1] : y; });
  for (const e of [1, -1]) {
    const at = P.map(([x, z], i) => {
      const [ax, az] = P[max(0, i - 2)], [bx, bz] = P[min(P.length - 1, i + 2)], l = hypot(bx - ax, bz - az) || 1, nx = (-(bz - az) / l) * e, nz = ((bx - ax) / l) * e, f = (o) => W.surface(x + nx * o, z + nz * o); let o = 0; while (o < 4.6 && PAVE.has(f(o + 0.25).cls) && f(o + 0.25).cls !== 1 && f(o + 0.25).cls !== 2) o += 0.25;
      if (f(o + 0.25).cls === 1 || f(o + 0.25).cls === 2) { // roadway: only where it is a bank that the map takes for one
        if (f(o + 1.2).y - y0[i] < 1.2) return null; }
      let hi = 0; for (let u = -1; u <= o + 0.8; u += 0.25) hi = max(hi, f(u).y - 0.12 - y0[i]); const bank = max(f(o + 1.5).y, f(o + 2.5).y) - y0[i];
      return { x, z, nx, nz, o: max(1, o), hi, bank, near: over(x, z, y0[i]), wall: shut(x, z, x + nx * (o + 1.6), z + nz * (o + 1.6), y0[i] + 0.6) };
    });
    const need = at.map((a) => !!a && a.near && a.hi > 0.35 && a.bank > 0.7 && !a.wall);
    for (let i = 0; i < need.length;) {
      if (!need[i]) { i++; continue; } let last = i, k = i; while (k < need.length && k - last < 5) { if (need[k]) last = k; k++; }
      // On to where the bank ends or a wall of the map begins.
      let a = i, b = last; while (a > 0 && i - a < 9 && at[a - 1] && at[a - 1].bank > 0.45 && !at[a - 1].wall) a--; while (b < at.length - 1 && b - last < 9 && at[b + 1] && at[b + 1].bank > 0.45 && !at[b + 1].wall) b++; a = max(0, a - 1); b = min(at.length - 1, b + 1); i = last + 1;
      const R = []; for (let k = a; k <= b; k++) if (at[k]) R.push(k); if (R.length < 3) continue;
      const o = R.map((k) => { const v = R.filter((q) => abs(q - k) <= 3).map((q) => at[q].o).sort((p, q) => p - q); return v[v.length >> 1]; });
      out.push({ w, side: e, hi: +max(...R.map((k) => at[k].hi)).toFixed(2), line: R.map((k, n) => [+(at[k].x + at[k].nx * (o[n] + 0.1)).toFixed(2), +(at[k].z + at[k].nz * (o[n] + 0.1)).toFixed(2), +y0[k].toFixed(2), +(o[n] + 1.4).toFixed(1)]) });
    }
  }
}
writeFileSync(process.argv[2], JSON.stringify(out)); console.log(out.length, 'walls', out.reduce((s, o) => s + o.line.length, 0), 'm'); process.exit(0);
