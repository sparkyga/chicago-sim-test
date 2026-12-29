// One part of the survey that tests/tools/ways.mjs starts, walked tile by tile: a strip of the map, or some tiles (`near`, as i,j) with the ones around them.
import { writeFileSync } from 'node:fs';
import { RAMP } from '../../src/landmarks/street/net';
import { DX, DZ } from '../../src/game/scout';
import { C } from '../../src/world/classes';
import { boot, pause } from './boot.mjs';
import { PASSAGES } from '../../src/landmarks/exteriors/passages.data';
import { long, through } from '../../src/landmarks/exteriors/passages.ways';

const [, , part, parts, file, near] = process.argv, inner = near ? near.split(' ').map((t) => t.split(',').map(Number)) : null, s = await boot({ radius: 230, settings: { life: 0 } }), { game: G, world: W, player: P } = s, S = G.finder.router.scout, { x0, z0, nx, nz, chunk } = W.man;
Object.defineProperty(S, 'base', { get: () => null, set() {} }); // not with the help of the last survey
for (let i = 0; i < 500 && !G.street.net; i++) await pause(20);
// Only tiles one can get to: the map goes on for a while behind the road works.
const N = G.street.net, has = new Set(W.man.chunks.filter(([i, j]) => W.past(x0 + (i + 0.5) * chunk, z0 + (j + 0.5) * chunk)[0] < chunk * 0.71 + 40).map(([i, j]) => j * nx + i));
if (part === '0') console.log(`${has.size} of ${W.man.chunks.length} tiles`);
// Strips with about the same number of tiles.
const each = Array.from({ length: nx }, (_, i) => { let n = 0; for (let j = 0; j < nz; j++) if (has.has(j * nx + i)) n++; return n; }), sum = each.reduce((a, b) => a + b, 0), edge = (p) => { let n = 0, i = 0; while (i < nx && n < (sum * p) / parts - 0.5) n += each[i++]; return i; };
const a = edge(+part), b = +part === +parts - 1 ? nx : edge(+part + 1), tiles = [];
const take = inner ? (i, j) => inner.some(([u, v]) => Math.max(Math.abs(u - i), Math.abs(v - j)) < 2) : (i) => i >= a - 1 && i < b + 1;
for (let i = 0; i < nx; i++) { const col = []; for (let j = 0; j < nz; j++) if (has.has(j * nx + i) && take(i, j)) col.push([i, j]); tiles.push(...(i % 2 ? col.reverse() : col)); }
// A square has one level. Whoever comes first decides which, so streets and sidewalks are walked first: else somebody on the bank below a
// bridge takes its squares, and no route goes over the river any more.
const road = new Set(), trail = new Set(), flat = [], lay = (to = road) => { for (let i = 0; i + 3 < flat.length; i += 2) { const dx = flat[i + 2] - flat[i], dz = flat[i + 3] - flat[i + 1], m = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 3)); for (let e = 0; e <= m; e++) { const k = S.at(flat[i] + (dx * e) / m, flat[i + 1] + (dz * e) / m); if (k >= 0) to.add(k); } } };
for (let q = 0; q < N.links; q++) if (N.kind[q] > RAMP) { N.street(q, flat); lay(); }
for (let q = 0; q < N.walks; q++) { N.trace(q, flat); lay(); }
// Then the trails: the one along the lake has bridges too, and other paths go below them. The 606 is a deck four or five metres above the yards on both sides, from end to end.
const trails = G.atlas.lines.filter((l) => /Trail|606/.test(G.atlas.names[l[0]])).map((l) => Object.assign(l.slice(1), { high: /606|Bloomingdale/.test(G.atlas.names[l[0]]) }));
for (const l of trails) { flat.length = 0; flat.push(...l); lay(trail); }
// Hand-built places are there only near the player, some at eighty metres. Here all of them stand as soon as there is ground below them.
for (const q of G.sites.list) if (q.r !== 'chunk' && q.r < 330) q.r = 330;
/** Walk along the trails: a place on them for every square they cross. The middle of the square would do for a street, but a footbridge is narrower than that. */
function along(wide) {
  const seats = new Map();
  for (const l of trails) {
    let at = null;
    for (let i = 0; i + 3 < l.length; i += 2) { const dx = l[i + 2] - l[i], dz = l[i + 3] - l[i + 1], m = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 1.5)); for (let e = 0; e <= m; e++) {
      const x = l[i] + (dx * e) / m, z = l[i + 1] + (dz * e) / m, g = W.surface(x, z);
      if (!g.loaded || !wide(S.at(x, z))) { at = null; continue; }
      if (at) at = S.walk(at, x, z, 0.7);
      else { const p = W.collision.resolve(x, z, g.y, g.y + 1.8, 0.34, 0.55); if (l.high) { const f = W.floor(x, z, g.y + 6.5), y = f.y, q = W.collision.resolve(x, z, y, y + 1.8, 0.34, 0.55); if (f.kind !== 'roof' && !q.hx && !q.hz) at = [x, y, z]; } else if (!g.water && W.floor(x, z, 60).y < g.y + 0.6 && !p.hx && !p.hz) at = [x, g.y, z]; } // on open ground, with no bridge above
      if (!at) continue;
      const k = S.at(at[0], at[2]), d = Math.hypot(S.x(k) - at[0], S.z(k) - at[2]); if (!seats.has(k) || d < seats.get(k)[0]) seats.set(k, [d, at]);
    } }
  }
  return seats;
}
let n = 0, told = 0;
const { w, h, res } = S, deck = new Set(), under = new Set(); // squares where one stands on a bridge, or below one: the map of the ground shows only what is on top
// No route goes over squares that are mostly house. What is known about the passages between houses would only make the file bigger.
const { w: ow, res: ores } = W.man.overview, n3 = Math.round(res / ores), house = (k) => { const i = (k % w) * n3, j = ((k / w) | 0) * n3; let n = 0; for (let v = 0; v < n3; v++) for (let u = 0; u < n3; u++) if (W.overview[(j + v) * ow + i + u] === C.BUILDING) n++; return n > (n3 * n3) / 2 + 1 && !deck.has(k) && !under.has(k); };
// Nor over what the router takes for impassable without the survey, water and tracks for example.
const plain = (() => { const it = G.finder.router.map('foot'); let r = it.next(); while (!r.done) r = it.next(); return r.value; })(), top = (k) => W.overview[(((k / w) | 0) * n3 + 1) * ow + (k % w) * n3 + 1], rail = (c) => c === C.BALLAST || c === C.TIES, way = (k) => (plain[k] > 0 || under.has(k) || (deck.has(k) && !rail(top(k)))) && !house(k), on = (k) => S.spots.has(k) && way(k); // on: as the router goes, which does not squeeze past a corner either
/** Where a step fails only because somebody stands on another level there: follow the level that lost, under the bridge or over it, and link the squares it would have
 *  joined if one can walk straight from one to the other. Those that hang together close by need none. Gives places it came to where nobody has been yet. */
const links = new Map(); let bent = 0;
function lost(cx, cz) {
  const done = new Set(), fresh = [];
  const far = (a, b) => Math.hypot(S.x(a) - S.x(b), S.z(a) - S.z(b));
  // What ten metres of it cost the router, or 0 if nobody should be sent there: never over rails, over an expressway only for a few steps beside a trail.
  const price = (a, b) => { const p = S.spots.get(a), q = S.spots.get(b), n = Math.ceil(far(a, b) / 2); let y = p[1], fast = 0; for (let i = 0; i <= n; i++) { const f = W.floor(p[0] + ((q[0] - p[0]) * i) / n, p[2] + ((q[2] - p[2]) * i) / n, y + 0.6); y = f.y; if (rail(f.cls)) return 0; if (f.cls === C.HIGHWAY) fast++; } return fast < n / 3 ? 14 : far(a, b) < 26 ? 250 : 0; };
  const go = (s, t) => { const there = S.spots.get(t); return there ? [S.walk(s, there[0], there[2], 0.35), there] : [W.surface(S.x(t), S.z(t)).loaded ? S.walk(s, S.x(t), S.z(t), 2.4) : null, null]; }, ij = (k) => [k % w, (k / w) | 0];
  for (const [k, s] of S.spots) {
    if (Math.abs(S.x(k) - cx) > chunk / 2 || Math.abs(S.z(k) - cz) > chunk / 2) continue;
    for (let d = 0; d < 8; d++) {
      const t = k + DX[d] + DZ[d] * w, o = S.spots.get(t);
      if (!o || S.open(k, d) || Math.abs(o[1] - s[1]) < 1.2 || done.has(t)) continue;
      const [e] = go(s, t); if (!e || Math.abs(e[1] - o[1]) < 1.5) continue;
      const ends = new Set([k]), all = [t], open = [[t, e]]; done.add(t);
      while (open.length && all.length < 400) { const [q, p] = open.pop(); for (let c = 0; c < 8; c++) { const r = q + DX[c] + DZ[c] * w, [f, there] = go(p, r); if (!f) continue; if (!there) { const c = W.floor(f[0], f[2], f[1] + 0.5).cls; if (!rail(c) && c !== C.HIGHWAY && Math.abs(S.x(r) - cx) < chunk / 2 + 12 && Math.abs(S.z(r) - cz) < chunk / 2 + 12) fresh.push(f); } else if (Math.abs(f[1] - there[1]) < 1.5) ends.add(r); else if (!done.has(r)) { done.add(r); all.push(r); open.push([r, f]); } } }
      const I = [...all, ...ends].map(ij), box = [Math.min(...I.map((q) => q[0])) - 3, Math.max(...I.map((q) => q[0])) + 3, Math.min(...I.map((q) => q[1])) - 3, Math.max(...I.map((q) => q[1])) + 3], group = new Map(); let groups = 0;
      for (const a of ends) { if (group.has(a) || !way(a)) { if (!way(a)) ends.delete(a); continue; } const l = [a]; group.set(a, ++groups); while (l.length) { const q = l.pop(); for (let c = 0; c < 8; c++) { const r = q + DX[c] + DZ[c] * w, [u, v] = ij(r); if (u < box[0] || u > box[1] || v < box[2] || v > box[3] || group.has(r) || !on(r) || !S.open(q, c) || (c & 1 && !(on(q + DX[c]) && on(q + DZ[c] * w)))) continue; group.set(r, groups); l.push(r); } } }
      if (groups < 2) continue;
      let some = 0;
      for (const a of ends) { const sat = new Set(); for (const b of [...ends].sort((p, q) => far(a, p) - far(a, q))) { if (group.get(b) === group.get(a) || sat.has(group.get(b)) || far(a, b) > 90) continue; const q = S.spots.get(b), f = S.walk(S.spots.get(a), q[0], q[2], 0.5, 480); if (f && Math.abs(f[1] - q[1]) < 1.5) { const c = price(a, b); if (c) links.set(a < b ? `${a} ${b}` : `${b} ${a}`, c); sat.add(group.get(b)); some++; } } }
      if (!some) { bent++; if (process.env.BENT) console.log(`no straight way over ${all.length} squares at (${S.x(t)}, ${S.z(t)}), y ${e[1].toFixed(1)}, ${groups} sides`); }
    }
  }
  return fresh;
}
/** The tunnels for walkers: narrow, with bends, below squares that belong to the street. One link for each way through, from the square before one end to the one before the other. */
function tunnels() {
  const by = (p) => { let best = null, d = 12; for (const [k, q] of S.spots) { const l = Math.hypot(q[0] - p[0], q[2] - p[1]); if (l < d && on(k) && Math.abs(q[1] - p[2]) < 1.6 && (l < 0.6 || S.walk(q, p[0], p[1], 0.7))) { d = l; best = k; } } return best; };
  for (const w of PASSAGES) for (const l of through(w)) { const [a, b] = [l[0], l[l.length - 1]].map(by); if (a !== null && b !== null && a < b) links.set(`${a} ${b}`, Math.max(1, Math.round((10 * (long(l) + 2)) / Math.hypot(S.x(a) - S.x(b), S.z(a) - S.z(b))))); else if (process.env.BENT && (a === null || b === null)) console.log(`${w.id}: no square before ${a === null ? l[0] : l[l.length - 1]}`); }
}
/** Which of the new places are on a bridge, and which below one. */
function mark() { let q = 0; for (const [k, [x, y, z]] of S.spots) if (q++ >= told) { if (y > W.surface(x, z).y + 1) deck.add(k); else if (W.ceiling(x, z, y + 1.7) < y + 14) under.add(k); } told = q; }
for (const [i, j] of tiles) {
  const cx = x0 + (i + 0.5) * chunk, cz = z0 + (j + 0.5) * chunk, within = (half) => (k) => Math.abs(S.x(k) - cx) < half && Math.abs(S.z(k) - cz) < half, near = within(chunk / 2 + 12), wide = within(chunk / 2 + 80), first = (k) => road.has(k) && wide(k);
  await s.put(cx, cz, 0);
  // With the tiles around it, or a bridge over the seam would be missing.
  for (let q = 0; q < 6000 && !(W.isReady(cx, cz, chunk / 2 + 95) && G.sites.ready(cx, cz)); q++) { s.frame(); await pause(); }
  // Everybody begins at the corners of the sidewalks. A bridge may end beyond the edge of the tile, so the streets are followed some way into the next one.
  // Corners below something wait until the others are done: one that is really on a bridge has been reached by then, up there.
  for (const clear of [true, false]) {
    for (let q = 0; q < N.fx.length; q++) { const x = N.fx[q], z = N.fz[q]; if (!wide(S.at(x, z))) continue; const y = W.floor(x, z, W.surface(x, z).y + 0.6).y, p = W.collision.resolve(x, z, y, y + 1.8, 0.34, 0.55); if (W.ceiling(x, z, y + 1.7) > y + 14 === clear && !p.hx && !p.hz && W.floor(x, z, y + 0.1).kind !== 'water') S.begin([x, y, z]); }
    S.lookT = 0; while (S.work(400, P, false, 1, first)) await pause();
  }
  for (const [, p] of along(wide).values()) S.begin(p);
  S.lookT = 0; while (S.work(400, P, false, 1, (k) => trail.has(k) && wide(k))) await pause();
  for (let go = 0, next = []; go < 4 && (!go || next.length); go++) { for (const p of next) S.begin(p); S.lookT = 0; while (S.work(400, P, false, 1, near)) await pause(); mark(); next = lost(cx, cz); }
  if (PASSAGES.some(({ at: [x, z] }) => Math.abs(x - cx) < chunk && Math.abs(z - cz) < chunk)) tunnels();
  if (++n % 40 === 0) console.log(`part ${part}: ${n} of ${tiles.length} tiles, ${S.spots.size} squares`);
}
const out = new Uint8Array(w * h);
const H = Uint8Array.from(out, (_, k) => (house(k) ? 1 : 0));
for (let k = 0; k < out.length; k++) if (!H[k]) [1, 1 + w, w, w - 1].forEach((d, e) => { if (S.bits[k] & (16 << e) && !H[k + d]) out[k] |= 16 << e; });
for (const k of S.spots.keys()) if (!H[k]) out[k] |= 1 | (deck.has(k) ? 2 : 0) | (under.has(k) ? 4 : 0);
// Only what this part is there for goes into the file: 255 says that somebody else knows, or nobody.
const at = (i) => Math.round((i * chunk) / res), mine = inner ? (k) => inner.some(([u, v]) => k % w >= at(u) && k % w < at(u + 1) && k >= at(v) * w && k < at(v + 1) * w) : (k) => k % w >= at(a) && k % w < (b === nx ? w : at(b));
for (let k = 0; k < out.length; k++) if (!mine(k)) out[k] = 255;
writeFileSync(file, out);
writeFileSync(`${file}.json`, JSON.stringify({ w, h, res, bent, links: [...links].map(([l, c]) => [...l.split(' ').map(Number), c]).filter(([k]) => mine(k)) }));
process.exit(0);
