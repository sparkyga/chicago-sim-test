// Counts the earth that lies on sidewalks and roadways below bridges: ground of pavement or path steeper than one in two, near a crossing, outside of walls.
//   .venv/bin/python .v2/bin/under.py > under.json; node tests/tools/making/go.mjs tests/tools/heaps.mjs under.json OUT.json [PART OF]     a minute for the whole map in three parts
import { boot, pause } from '/tests/sim/boot.mjs'; import { readFileSync, writeFileSync } from 'node:fs';
const V = JSON.parse(readFileSync(process.argv[2], 'utf8')), part = +(process.argv[4] ?? 0), of = +(process.argv[5] ?? 1), s = await boot({ settings: { life: 0 }, radius: 150 }), W = s.world, G = s.game, STEP = 0.5, SOFT = new Set([1, 2, 3, 4, 6, 8, 9]), seen = new Map(), tiles = new Map();
for (let i = 0; i + 1 < V.length; i += 2) { const x = (V[i][0] + V[i + 1][0]) / 2, z = (V[i][1] + V[i + 1][1]) / 2, k = `${Math.floor(x / 60)},${Math.floor(z / 60)}`; if (!tiles.has(k)) tiles.set(k, []); tiles.get(k).push([x, z, V[i][5]]); }
const T = [...tiles.values()].sort((a, b) => Math.floor(a[0][0] / 300) - Math.floor(b[0][0] / 300) || a[0][1] - b[0][1]), mine = T.filter((_, i) => Math.floor((i * of) / T.length) === part);
/** A wall between two points? */
const shut = (ax, az, bx, bz, y) => W.collision.fences(ax, az, 0.6).some((s) => { if (s.y0 > y || s.y1 < y) return false; const side = (px, pz, qx, qz, x, z) => (qx - px) * (z - pz) - (qz - pz) * (x - px); return side(ax, az, bx, bz, s.ax, s.az) * side(ax, az, bx, bz, s.bx, s.bz) <= 0 && side(s.ax, s.az, s.bx, s.bz, ax, az) * side(s.ax, s.az, s.bx, s.bz, bx, bz) <= 0; });
for (const P of mine) {
  await s.put(P[0][0], P[0][1], 0, 30); if (!W.isReady(P[0][0], P[0][1], 30)) { console.log('late', P[0]); continue; }
  for (let k = 0, calm = 0; k < 200 && calm < 3; k++) { s.frame(); await pause(); calm = P.every(([x, z]) => W.isReady(x, z, 9) && G.sites.ready(x, z)) ? calm + 1 : 0; } // walls that modules build
  for (const [x0, z0] of P) for (let u = -20; u <= 20; u += STEP) for (let v = -20; v <= 20; v += STEP) {
    if (u * u + v * v > 400) continue; const x = Math.round((x0 + u) / STEP) * STEP, z = Math.round((z0 + v) / STEP) * STEP, k = `${x},${z}`; if (seen.has(k)) continue;
    const g = W.surface(x, z); if (g.water || !SOFT.has(g.cls)) { seen.set(k, 0); continue; }
    const a = W.surface(x + STEP, z), b = W.surface(x, z + STEP), d = Math.hypot(a.y - g.y - (a.cls === g.cls ? 0 : 0.12 * Math.sign(a.y - g.y)), b.y - g.y - (b.cls === g.cls ? 0 : 0.12 * Math.sign(b.y - g.y))) / STEP;
    // Steps are cuts with a wall before them, slopes of up to three in one are heaps.
    let on = d > 0.5 && d < 3 && !a.water && !b.water; if (on) { let deck = false; for (const [p, q] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) W.chunkAt(x + p, z + q)?.decks?.each(x + p, z + q, (h, t) => { if (h - t > g.y - 1 && h > g.y + 0.5) deck = true; }); on = deck;
      // Downhill to where it is level: with a wall on the way it lies behind one, where nobody sees it.
      for (let q = 0, X = x, Z = z; on && q < 30; q++) { const y = W.surface(X, Z).y, gx = W.surface(X + 0.5, Z).y - W.surface(X - 0.5, Z).y, gz = W.surface(X, Z + 0.5).y - W.surface(X, Z - 0.5).y, l = Math.hypot(gx, gz); if (l < 0.12) { if ([[5, 0], [-5, 0], [0, 5], [0, -5]].some(([p, q]) => W.surface(X + p, Z + q).water)) on = false; break; } /* the bank of the river below a bridge */ const u = X - (gx / l) * 0.4, v = Z - (gz / l) * 0.4; if (shut(X, Z, u, v, Math.min(y, W.surface(u, v).y) + 0.6)) on = false; X = u; Z = v; } }
    seen.set(k, on ? 1 : 0);
  }
}
const C = new Map(); let n = 0; for (const [k, on] of seen) if (on) { n++; const [x, z] = k.split(',').map(Number), c = `${Math.round(x / 12) * 12},${Math.round(z / 12) * 12}`; C.set(c, (C.get(c) ?? 0) + 1); }
const list = [...C].map(([c, n]) => [...c.split(',').map(Number), n * STEP * STEP]).filter((c) => c[2] >= 2).sort((a, b) => b[2] - a[2]); writeFileSync(process.argv[3], JSON.stringify(list)); console.log(`${(n * STEP * STEP).toFixed(0)} m2 of heaps, ${list.length} places of 12 m, ${mine.length} squares looked at`); process.exit(0);
