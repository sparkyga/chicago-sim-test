// One part of what tests/tools/trunks.mjs starts: goes over a strip of the map tile by tile and writes down what every trunk of the finished game stands in, and how much room it leaves on a walk.
import { readFileSync, writeFileSync } from 'node:fs';
import { C } from '../../src/world/classes';
import { inPrism, topAt } from '../../src/world/collision';
import { P } from '../../src/world/build/props';
import { STEM, drives } from '../../src/world/build/trunks';
import { rims } from '../../src/world/build/rims';
import { closeSlivers } from '../../src/world/build/slivers';
import { parsePack, unzip } from '../../src/world/format';
import { NAMES, BROAD, LIMBED, STATE, T as KIND, crownOf, variantOf } from '../../src/render/species';
import { boot, pause } from './boot.mjs';

const [, , part, parts, file, every] = process.argv, s = await boot({ radius: 135, settings: { life: 0 } }), { game: G, world: W } = s, { x0, z0, chunk } = W.man, K = W.collision, rows = [], own_ = (kind, q) => { for (const c of W.chunks.values()) { let S = kept.get(c); if (!S) kept.set(c, S = { prisms: new Set(c.solids.prisms), segs: new Set(c.solids.segs), posts: new Set(c.solids.posts) }); if (S[kind].has(q)) return true; } return false; }, kept = new WeakMap(), set = (...k) => new Set(k);
for (const q of G.sites.list) if (q.r !== 'chunk' && q.r < 330) q.r = 330;
const ROAD = set(C.STREET, C.HIGHWAY, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN, C.ALLEY), DRIVE = set(C.ALLEY, C.SERVICE, C.PARKING, C.LOT_PAINT), WALK = set(C.SIDEWALK, C.PLAZA, C.PAVED, C.CURB, C.TACTILE), PATHS = set(C.PATH, C.TRAIL, C.STEPS, C.PIER, C.BOARDWALK), ODD = set(C.LAKE, C.RIVER, C.POND, C.POOL, C.COURT, C.TRACK, C.TIES, C.PLATFORM, C.DECK, C.WALL, C.COURT_PAINT, C.INFIELD), SOFT = set(C.LAWN, C.GRASS, C.MEADOW, C.WOODS, C.FLOWERS, C.DIRT), ROSE = Array.from({ length: 32 }, (_, i) => [Math.cos(i * Math.PI / 16), Math.sin(i * Math.PI / 16)]);
const called = Object.fromEntries(Object.entries(P).map(([k, v]) => [v, k.toLowerCase()]));
const all = W.man.chunks.filter(([i]) => i % Number(every || 1) === 0).sort((p, q) => p[0] - q[0] || (p[0] % 2 ? q[1] - p[1] : p[1] - q[1])), mine = all.slice(Math.round((part * all.length) / parts), Math.round(((+part + 1) * all.length) / parts));
for (const [i, j] of mine) {
  const x = x0 + (i + 0.5) * chunk, z = z0 + (j + 0.5) * chunk, t0 = Date.now();
  while (Date.now() - t0 < 6000) { W.update(x, z); G.sites.update(0, x, z); if (W.isReady(x, z, 120) && G.sites.ready(x, z)) break; await pause(); }
  const c = W.chunkAt(x, z); if (!c) continue;
  const q = chunk / 65535, M = c.trees, key = W.key(i, j), kinds = W.grove.kinds(key), lifts = W.grove.lifts(key), state = W.grove.lots.get(key)?.state, cls = (a, b) => W.classAt(a, b);
  const things = [], mouths = drives(c.raw, chunk); for (let k = 0; k < (c.raw.pt?.length ?? 0); k++) if (STEM[c.raw.pt[k]]) things.push([c.x0 + c.raw.px[k] * q, c.z0 + c.raw.py[k] * q, STEM[c.raw.pt[k]], called[c.raw.pt[k]]]);
  // The edges of paths to the centimetre: the raster knows them to half a metre.
  const raw = parsePack(await unzip(new Uint8Array(readFileSync(`${process.env.SIM_ROOT}/public/data/c/${i}_${j}.bin`)).buffer)).a; closeSlivers(raw, chunk); const L = rims(raw, q), grid = new Map(); for (let k = 0; k < L.length; k += 4) for (let v = Math.floor((Math.min(L[k + 1], L[k + 3]) - 1) / 4); v <= (Math.max(L[k + 1], L[k + 3]) + 1) / 4; v++) for (let u = Math.floor((Math.min(L[k], L[k + 2]) - 1) / 4); u <= (Math.max(L[k], L[k + 2]) + 1) / 4; u++) { const o = v * 99 + u; if (grid.has(o)) grid.get(o).push(k); else grid.set(o, [k]); }
  const edge = (x, z) => { let d = 9; for (const k of grid.get(Math.floor(z / 4) * 99 + Math.floor(x / 4)) ?? []) { const ex = L[k + 2] - L[k], ez = L[k + 3] - L[k + 1], t = Math.max(0, Math.min(1, ((x - L[k]) * ex + (z - L[k + 1]) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - L[k] - ex * t, z - L[k + 1] - ez * t)); } return d; };
  for (let k = 0; k * 16 < M.length; k++) {
    const h = M[k * 16 + 5], is = state?.[k] ?? 0, X = c.x0 + M[k * 16 + 12], Z = c.z0 + M[k * 16 + 14], y = M[k * 16 + 13]; if (!(h > 0) || is > STATE.YOUNG) continue;
    const r = is ? 0.09 : Math.min(0.42, 0.1 + h * 0.018), R = Math.hypot(M[k * 16], M[k * 16 + 2]), at = cls(X, Z), why = [];
    if (ROAD.has(at) && !DRIVE.has(at)) why.push('street'); else if (DRIVE.has(at)) why.push('drive'); else if (ODD.has(at)) why.push('odd ground');
    // The room on a walk: from the trunk towards the street and away from it, until something else than pavement comes, or something solid.
    let road = 9, way = null, free = null;
    for (const [u, v] of ROSE) for (let d = 0.2; d < road; d += 0.2) if (ROAD.has(cls(X + u * d, Z + v * d)) && cls(X + u * d, Z + v * d) !== C.ALLEY) { road = d; way = [u, v]; break; }
    const own = K.posts.near(X, Z, 0.4, []).filter((p) => Math.hypot(p.x - X, p.z - Z) < 0.03); K.remove({ prisms: [], segs: [], posts: own });
    if (WALK.has(at) || PATHS.has(at)) {
      const [u, v] = way ?? [1, 0], room = (S, a, b) => { let d = 0.1; for (; d < 8; d += 0.1) { const g = cls(X + a * d, Z + b * d); if (!S.has(g) || K.blocked(X + a * d, Z + b * d, y + 0.4, y + 1.6)) break; } return d - 0.1; };
      if (at === C.SIDEWALK && way) { const f = room(WALK, u, v), b = room(WALK, -u, -v); free = Math.max(f, b) - r; if (free < 1.5) why.push('walk shut'); else if (road > 1.55) why.push('middle of the walk'); }
      else if (PATHS.has(at)) why.push('path'); else { const w = ROSE.map(([a, b]) => room(WALK, a, b)); free = Math.max(...w) - r; if (way && road < 4.5 && road > 1.55 || free < 1.5) why.push('paved ground'); }
    }
    if (SOFT.has(at) && ROSE.some(([a, b]) => { const g = cls(X + a * (r + 0.1), Z + b * (r + 0.1)); return g !== C.CURB && (WALK.has(g) || PATHS.has(g)); })) why.push('touches paving');
    if (SOFT.has(at) && edge(X - c.x0, Z - c.z0) < r + 0.3) why.push('hard by a path');
    if (kinds[k] === KIND.SPRUCE && !is) { // boughs lower than a head over ground where somebody walks: how deep they hang into it
      const low = (variantOf(W.grove.lots.get(key).tone[k]) === LIMBED ? 0.17 : 0.05) * h, out = R; let over = 0;
      if (low < 2) for (const [a, b] of ROSE) for (let d = 0.2; d < out - 0.25; d += 0.2) { const g = cls(X + a * d, Z + b * d); if (WALK.has(g) && g !== C.CURB || PATHS.has(g) || DRIVE.has(g)) { over = Math.max(over, out - d); break; } }
      if (over) why.push('fir over a way'); if (over > 1) why.push('fir more than 1 m over a way');
    }
    if (WALK.has(at) && way && road < 7) { let wall = 9; for (const [u, v] of ROSE) for (let d = 0.2; d < Math.min(wall, road); d += 0.2) if (K.blocked(X + u * d, Z + v * d, y + 0.8, y + 1.6)) wall = d; if (wall < road - 0.2) why.push('at a front'); }
    for (const p of K.near(X, Z, r, [])) {
      if (p.z0 > y + 2.2 || topAt(p, X, Z) < y + 0.25) continue;
      let d = inPrism(p, X, Z) ? -1 : 1e9; if (d > 0) for (const g of p.rings) for (let a = 0, b = g.length - 2; a < g.length; b = a, a += 2) { const ex = g[a] - g[b], ez = g[a + 1] - g[b + 1], t = Math.max(0, Math.min(1, ((X - g[b]) * ex + (Z - g[b + 1]) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(X - g[b] - ex * t, Z - g[b + 1] - ez * t)); }
      if (d < r - 0.03) why.push(!own_('prisms', p) ? 'made by hand' : p.b !== undefined ? 'house' : 'steps or car');
    }
    for (const g of K.fences(X, Z, r)) { const ex = g.bx - g.ax, ez = g.bz - g.az, t = Math.max(0, Math.min(1, ((X - g.ax) * ex + (Z - g.az) * ez) / (ex * ex + ez * ez || 1))); if (g.y0 < y + 2 && g.y1 > y + 0.2 && Math.hypot(X - g.ax - ex * t, Z - g.az - ez * t) < r - 0.02) why.push(own_('segs', g) ? 'fence' : 'made by hand'); }
    const T = things.find((t) => Math.hypot(t[0] - X, t[1] - Z) < t[2] + r + 0.05); if (T) why.push(T[3]);
    else for (const p of K.posts.near(X, Z, r, [])) if (p.y0 < y + 2 && p.y1 > y + 0.2 && Math.hypot(p.x - X, p.z - Z) < r + p.r - 0.03) why.push(own_('posts', p) ? 'post' : 'made by hand');
    { let lid = null; c.decks?.each(X, Z, (Y) => { if (Y > y + 2 && Y < y + h * 0.8) lid = 'through a deck'; }); // and not through what is over it: a bridge, the tracks of the L, a balcony, a canopy
      if (!lid) for (const p of K.near(X, Z, r, [])) if (p.b === undefined && p.z0 > y + 2.2 && p.z0 < y + h * 0.75 && inPrism(p, X, Z)) { lid = own_('prisms', p) ? 'through a balcony' : 'through something over it'; break; }
      if (lid) why.push(lid); }
    K.add({ prisms: [], segs: [], posts: own });
    for (let d = 0; d < c.doors.length; d += 4) { if (!c.doors[d + 3]) continue; const ux = Math.cos(c.doors[d + 2]), uz = -Math.sin(c.doors[d + 2]), ex = X - c.x0 - c.doors[d], ez = Z - c.z0 - c.doors[d + 1], l = ex * ux + ez * uz; if (l > -0.3 && l < Math.min(5, Math.max(2.5, c.doors[d + 3])) && Math.abs(ex * uz - ez * ux) < r + 0.5) { why.push('before a door'); break; } }
    for (let d = 0; d < mouths.length; d += 6) { const ex = X - c.x0 - mouths[d], ez = Z - c.z0 - mouths[d + 1], l = ex * mouths[d + 2] + ez * mouths[d + 3]; if (l > 0 && l < mouths[d + 5] && Math.abs(ex * mouths[d + 3] - ez * mouths[d + 2]) < mouths[d + 4] + r * 0.8) { why.push('before a garage'); break; } }
    // How far the crown reaches into a house: measured at half of the height of the crown, in eight directions.
    let deep = 0; if (!is) { const low = y + crownOf(kinds[k], lifts[k], is)[0] * h, mid = low + (y + h - low) * 0.5; for (let a = 0; a < 8; a++) { const [u, v] = ROSE[a * 4]; for (let d = 0.4; d < R; d += 0.4) if (K.blocked(X + u * d, Z + v * d, mid - 0.2, mid + 0.2)) { deep = Math.max(deep, R - d); break; } } }
    rows.push([+X.toFixed(2), +Z.toFixed(2), +h.toFixed(1), +R.toFixed(2), at, +road.toFixed(1), free === null ? -1 : +free.toFixed(1), +deep.toFixed(1), [...new Set(why)].join('+'), kinds[k] < BROAD ? 0 : 1]);
  }
}
writeFileSync(file, JSON.stringify(rows)); process.exit(0);
