// One part of what tests/tools/fences.mjs starts: builds a strip of the map tile by tile, as the browser does, and writes down where a fence, a gate or a garden wall stands in something.
import { writeFileSync } from 'node:fs';
import { boot, pause } from './boot.mjs';
import { C } from '../../src/world/classes';
import { STOOP } from '../../src/world/collision';
import { fencesOf } from '../../src/world/build/fences';
import { Laid } from '../../src/world/build/ground';
import { WANT } from '../../src/world/build/grow';
import { K } from '../../src/world/build/plot';
import { loadPack } from '../../src/world/format';

const [, , part, parts, file, near] = process.argv, s = await boot({ radius: 0, settings: { life: 0 } }), { world: W } = s, { x0, z0, chunk } = W.man, bad = [], sum = {}, dump = [];
for (let i = 0; i < 20; i++) await pause(25); // some modules add their places only when their data has come
const FENCE = new Set([K.IRON, K.LINK, K.BOARDS, K.PICKET, K.RAILS, K.SLATS, K.PLANKS, K.GUARD, K.PLY, K.PIPE]), WALLS = new Set([K.WALL, K.STONE]), NAME = Object.fromEntries(Object.entries(K).map(([a, b]) => [b, a.toLowerCase()]));
const PUBLIC = new Set([C.STREET, C.ALLEY, C.SERVICE, C.SIDEWALK, C.PATH, C.TRAIL, C.STEPS, C.CURB, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]), HARD = new Set([...PUBLIC, C.PLAZA, C.PAVED, C.PARKING]);
const NEAR = near ? near.split(',').map(Number) : null, lines = await loadPack(W.abs('fences.bin'));
const T = W.man.chunks.filter(([i, j]) => { const x = x0 + (i + 0.5) * chunk, z = z0 + (j + 0.5) * chunk; return NEAR ? Math.hypot(Math.max(0, Math.abs(x - NEAR[0]) - 128), Math.max(0, Math.abs(z - NEAR[1]) - 128)) < NEAR[2] : W.past(x, z)[0] < chunk * 0.71; }).filter((_, k) => k % parts === +part);
const w = new Worker('x'), wait = new Map(); let id = 1e6; w.onmessage = (e) => { wait.get(e.data.id)(e.data); wait.delete(e.data.id); };
const ask = (i, j, want) => new Promise((done) => { wait.set(++id, done); w.postMessage({ ...W.job(i, j, want), id }); });
/** Where the way from A to B lies in a turned box: from and to as shares of it, or null. */
const through = (A, B, x, z, a, u0, u1, w0, w1) => { const c = Math.cos(a), n = Math.sin(a), P = [A, B].map(([p, q]) => [(p - x) * c - (q - z) * n, (p - x) * n + (q - z) * c]); let lo = 0, hi = 1; for (const [k, m, M] of [[0, u0, u1], [1, w0, w1]]) { const d = P[1][k] - P[0][k]; if (Math.abs(d) < 1e-6) { if (P[0][k] < m || P[0][k] > M) return null; continue; } const p = (m - P[0][k]) / d, q = (M - P[0][k]) / d; lo = Math.max(lo, Math.min(p, q)); hi = Math.min(hi, Math.max(p, q)); } return hi > lo ? [lo, hi] : null; };

for (const [i, j] of T) {
  const X = x0 + i * chunk, Z = z0 + j * chunk, base = (await ask(i, j, WANT.BASE)).res, lot = (await ask(i, j, WANT.GREEN)).res?.yards?.geo; if (!base || !lot) continue;
  const { pos, col, ext, idx } = lot, F = [], cls = base.keep.cls, at = (x, z) => (x < 0 || z < 0 || x >= chunk || z >= chunk ? -1 : cls[((z * 2) | 0) * 512 + ((x * 2) | 0)]);
  // The sheets: two triangles a stretch, the first of them begins with its two feet.
  for (let p = 0; p < lot.parts.length; p += 6) for (let v = lot.parts[p + 3], q = lot.parts[p + 4], e = lot.parts[p + 5]; q + 5 < e; q += 3) {
    const a = v + idx[q], b = v + idx[q + 1], c = v + idx[q + 2], k = col[a * 4 + 3]; if (!FENCE.has(k) && !WALLS.has(k)) continue;
    if (v + idx[q + 3] !== a || v + idx[q + 4] !== c || lot.nrm[a * 4 + 1] > 5) continue; const l = Math.hypot(pos[b * 3] - pos[a * 3], pos[b * 3 + 2] - pos[a * 3 + 2]); q += 3; if (l < 0.03 || Math.abs(pos[c * 3] - pos[b * 3]) > 0.01 || Math.abs(pos[c * 3 + 2] - pos[b * 3 + 2]) > 0.01 || pos[c * 3 + 1] <= pos[b * 3 + 1] + 0.2) continue;
    if (WALLS.has(k) && l < 0.45 || k === K.BOARDS && Math.abs(pos[c * 3 + 1] - pos[b * 3 + 1] - 2) < 0.02 || pos[c * 3 + 1] - pos[b * 3 + 1] < 0.6) continue; // the low hoops round a tree pit belong on the walk, blocks beside a gate and sheds are no fence
    F.push({ k, A: [pos[a * 3] - X, pos[a * 3 + 2] - Z], B: [pos[b * 3] - X, pos[b * 3 + 2] - Z], ya: pos[a * 3 + 1], yb: pos[b * 3 + 1], h: pos[c * 3 + 1] - pos[b * 3 + 1], l, tone: ext[a * 4 + 1] });
  }
  if (!F.length) continue;
  const map = fencesOf(lines, chunk, X, Z).flatMap((f) => f.line.slice(1).map((b, e) => [f.line[e], b]));
  for (const f of F) { const m = [(f.A[0] + f.B[0]) / 2, (f.A[1] + f.B[1]) / 2]; f.map = map.some(([a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((m[0] - a[0]) * dx + (m[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - m[0], a[1] + dz * t - m[1]) < 0.2; }); }
  const say = (what, f, t, much = 0) => { const n = `${what} ${f.map ? 'map' : 'yard'}`; (sum[n] ??= [0, 0])[0]++; sum[n][1] += much; bad.push([what, f.map ? 'map' : 'yard', NAME[f.k], Math.round((X + f.A[0] + (f.B[0] - f.A[0]) * t) * 10) / 10, Math.round((Z + f.A[1] + (f.B[1] - f.A[1]) * t) * 10) / 10, Math.round(much * 100) / 100, Math.round(f.l * 100) / 100, Math.round(f.h * 100) / 100]); };
  sum.metres = (sum.metres ?? 0) + F.reduce((n, f) => n + f.l, 0); sum.stretches = (sum.stretches ?? 0) + F.length;
  const cells = new Map(), put = (map_, k, v) => { const l = map_.get(k); l ? l.push(v) : map_.set(k, [v]); }, key = (x, z) => Math.floor(z / 4) * 1000 + Math.floor(x / 4);
  /** Walls and what is on them, and steps with their railings: every upright triangle, seen from above a line. */
  for (const [g, what] of [[base.facades, 'wall'], [base.props, 'trim']]) if (g) for (let q = 0, n = g.idx.length; q < n; q += 3) {
    const V = [g.idx[q] * 3, g.idx[q + 1] * 3, g.idx[q + 2] * 3], P = g.pos, ax = P[V[0]], az = P[V[0] + 2], bx = P[V[1]], bz = P[V[1] + 2], cx = P[V[2]], cz = P[V[2] + 2]; if (Math.abs((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) > 0.004) continue;
    let [p, r] = [[ax, az], [bx, bz]], L = Math.hypot(bx - ax, bz - az); for (const [u, v] of [[[ax, az], [cx, cz]], [[bx, bz], [cx, cz]]]) { const l = Math.hypot(u[0] - v[0], u[1] - v[1]); if (l > L) { L = l; p = u; r = v; } } if (L < 0.05) continue;
    const o = what === 'wall' ? chunk / 2 : 0, S = { p: [p[0] + o, p[1] + o], r: [r[0] + o, r[1] + o], y0: Math.min(P[V[0] + 1], P[V[1] + 1], P[V[2] + 1]), y1: Math.max(P[V[0] + 1], P[V[1] + 1], P[V[2] + 1]), what }, done = new Set();
    for (let t = 0, m = Math.ceil(L / 2); t <= m; t++) { const k = key(S.p[0] + ((S.r[0] - S.p[0]) * t) / m, S.p[1] + ((S.r[1] - S.p[1]) * t) / m); if (!done.has(k)) { done.add(k); put(cells, k, S); } }
  }
  const lay = new Laid(base.ground, base.ground.idx.length, { at: () => 0 }), trees = new Set(), M = base.trees.m; for (let o = 0; o < base.trees.n * 16; o += 16) for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) trees.add(`${Math.round(M[o + 12] * 4) + a},${Math.round(M[o + 14] * 4) + b}`);
  const pins = new Map(), Q = base.posts; for (let o = 0; o < Q.length; o += 5) put(pins, key(Q[o], Q[o + 1]), [Q[o], Q[o + 1], Q[o + 2], Q[o + 3], Q[o + 4]]);
  const lineOf = new Map(); F.forEach((f, n) => { const done = new Set(); for (let t = 0; t <= 4; t++) { const k = key(f.A[0] + ((f.B[0] - f.A[0]) * t) / 4, f.A[1] + ((f.B[1] - f.A[1]) * t) / 4); if (!done.has(k)) { done.add(k); put(lineOf, k, n); } } });
  const around = (g, f) => { const out = new Set(), x = [Math.min(f.A[0], f.B[0]) - 0.7, Math.max(f.A[0], f.B[0]) + 0.7], z = [Math.min(f.A[1], f.B[1]) - 0.7, Math.max(f.A[1], f.B[1]) + 0.7]; for (let b = Math.floor(z[0] / 4); b <= Math.floor(z[1] / 4); b++) for (let a = Math.floor(x[0] / 4); a <= Math.floor(x[1] / 4); a++) for (const v of g.get(b * 1000 + a) ?? []) out.add(v); return out; };
  if (process.env.DUMP && NEAR) { const q = (v) => Math.round(v * 100) / 100, seen = new Set(), S = []; for (const l of cells.values()) for (const g of l) if (!seen.has(g)) { seen.add(g); if (g.y0 < lay.y(...g.p.map((v) => Math.max(0, Math.min(255.9, v)))) + 1.2) S.push([q(X + g.p[0]), q(Z + g.p[1]), q(X + g.r[0]), q(Z + g.r[1]), g.what === 'wall' ? 0 : 1]); } dump.push({ X, Z, S, F: F.map((f) => [q(X + f.A[0]), q(Z + f.A[1]), q(X + f.B[0]), q(Z + f.B[1]), NAME[f.k], f.map ? 1 : 0, q(f.h)]), P: [...pins.values()].flat().map((p) => [q(X + p[0]), q(Z + p[1]), q(p[2]), trees.has(`${Math.round(p[0] * 4)},${Math.round(p[1] * 4)}`) ? 1 : 0]), steps: Array.from(base.steps), pads: Array.from(base.pads), doors: Array.from(base.doors), cls: Buffer.from(cls).toString('base64') }); }
  { // scraps shorter than five metres that touch neither a wall nor another fence
    const up = F.map((_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, far = ([x, z], f) => { const dx = f.B[0] - f.A[0], dz = f.B[1] - f.A[1], t = Math.max(0, Math.min(1, ((x - f.A[0]) * dx + (z - f.A[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(f.A[0] + dx * t - x, f.A[1] + dz * t - z); }, sum_ = new Map(), held = new Set();
    F.forEach((f, i) => { for (const p of [f.A, f.B]) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) for (const n of lineOf.get(key(p[0] + a * 0.5, p[1] + b * 0.5)) ?? []) if (n !== i && far(p, F[n]) < 0.45) up[root(i)] = root(n); });
    F.forEach((f, i) => { const r = root(i); sum_.set(r, (sum_.get(r) ?? 0) + f.l); for (const p of [f.A, f.B]) if (Math.min(p[0], p[1], chunk - p[0], chunk - p[1]) < 1.5 || [0, 1, -1, 1000, -1000].some((d) => (cells.get(key(...p) + d) ?? []).some((g) => far(p, { A: g.p, B: g.r }) < 0.8))) held.add(r); });
    F.forEach((f, i) => { if (root(i) === i && !held.has(i) && sum_.get(i) < 5) say('lone', f, 0.5, sum_.get(i)); });
  }
  const garages = [], mouths = base.keep.gates ?? []; for (let k = 0; k < mouths.length; k += 5) { // the way out of every garage door, as look.ts has settled them: middle, turn, how far, half of its width
    const [x, z, nx, nz, w] = mouths.subarray(k, k + 5); let to = 0.25; while (to < 6 && !PUBLIC.has(at(x + nx * to, z + nz * to))) to += 0.25; if (to < 6) garages.push([x, z, Math.atan2(-nz, nx), to, w]);
  }
  F.forEach((f, n) => {
    const { A, B, l } = f, ux = (B[0] - A[0]) / l, uz = (B[1] - A[1]) / l, P = (t) => [A[0] + ux * t * l, A[1] + uz * t * l];
    const WL = [...around(cells, f)]; let hit = false;
    for (let k = 0; k < base.steps.length; k += STOOP.n) { const [x, z, a, , , m, D, t, w] = base.steps.slice(k, k + STOOP.n); if (Math.abs(x - A[0]) + Math.abs(z - A[1]) > 14) continue; const r = through(A, B, x, z, a, 0, D + (m - 1) * t - 0.03, 0.05 - w / 2, w / 2 - 0.05); if (r && (r[1] - r[0]) * l > 0.04) { say('steps', f, (r[0] + r[1]) / 2, (r[1] - r[0]) * l); hit = true; } }
    if (!hit) for (let k = 0; k < base.pads.length; k += 9) { const [x, z, a, u0, u1, w0, w1] = base.pads.slice(k, k + 9); if (Math.abs(x - A[0]) + Math.abs(z - A[1]) > 14) continue; const r = through(A, B, x, z, a, u0, u1 - 0.05, w0 + 0.05, w1 - 0.05); if (r && (r[1] - r[0]) * l > 0.04) { say('porch', f, (r[0] + r[1]) / 2, (r[1] - r[0]) * l); hit = true; break; } }
    const ways = []; for (let k = 0; k < base.doors.length; k += 4) if (base.doors[k + 3] > 0) ways.push([base.doors[k], base.doors[k + 1], base.doors[k + 2], Math.max(0.2, base.doors[k + 3] - 0.75)]);
    for (const [x, z, a, foot] of ways) { if (Math.abs(x - A[0]) + Math.abs(z - A[1]) > 16) continue; const c = Math.cos(a), e = Math.sin(a); let to = foot; while (to < 8 && !HARD.has(at(x + c * to, z - e * to))) to += 0.25; const r = through(A, B, x, z, a, foot, to + 0.2, -0.45, 0.45); if (r && (r[1] - r[0]) * l > 0.1) say('door', f, (r[0] + r[1]) / 2, (r[1] - r[0]) * l); }
    if ((f.k === K.BOARDS || f.k === K.PLANKS) && f.h > 1.4) { const [mx, mz] = P(0.5); if (ways.some(([x, z, a]) => { const c = Math.cos(a), e = Math.sin(a), d = (mx - x) * c - (mz - z) * e, w = (mx - x) * e + (mz - z) * c; return d > 0.6 && d < 6.5 && Math.abs(w) < 3.5; })) say('boards before a front', f, 0.5, l); }
    for (const [x, z, a, to, w] of garages) { if (Math.abs(x - A[0]) + Math.abs(z - A[1]) > 16) continue; const r = through(A, B, x, z, a, 0.05, to, -w, w); if (r && (r[1] - r[0]) * l > 0.15) say('garage', f, (r[0] + r[1]) / 2, (r[1] - r[0]) * l); }
    const got = new Set(); for (const g of WL) { // through it, not only up to it
      if (got.has(g.what)) continue; const dx = g.r[0] - g.p[0], dz = g.r[1] - g.p[1], D = ux * dz - uz * dx; if (Math.abs(D) < 0.15 * Math.hypot(dx, dz)) continue;
      const t = ((g.p[0] - A[0]) * dz - (g.p[1] - A[1]) * dx) / D, q = ((g.p[0] - A[0]) * uz - (g.p[1] - A[1]) * ux) / D, y = f.ya + ((f.yb - f.ya) * t) / l; if (q < 0 || q > 1 || t < 0.13 || t > l - 0.13 || g.y1 < y + 0.1 || g.y0 > y + f.h - 0.05) continue;
      got.add(g.what); if (!(g.what === 'trim' && hit)) say(g.what, f, t / l);
    }
    if (!f.map && l > 0.9) { let n = 0; for (const t of [0.2, 0.5, 0.8]) { const [x, z] = P(t), side = [9, 9]; for (const g of WL) { if (g.what !== 'wall') continue; const dx = g.r[0] - g.p[0], dz = g.r[1] - g.p[1], D = -uz * dz - ux * dx; if (Math.abs(D) < 1e-6) continue; const v = ((g.p[0] - x) * dz - (g.p[1] - z) * dx) / D, q = ((g.p[0] - x) * ux + (g.p[1] - z) * uz) / D; if (q >= 0 && q <= 1) side[v > 0 ? 1 : 0] = Math.min(side[v > 0 ? 1 : 0], Math.abs(v)); } if (side[0] + side[1] < 1.8) n++; } if (n > 1 && !(f.h > 1.7 && (f.k === K.IRON || f.k === K.RAILS)) /* the gate between two houses */) say('squeeze', f, 0.5, l); }
    for (const [x, z, r, y0, y1] of around(pins, f)) { const t = Math.max(0, Math.min(l, (x - A[0]) * ux + (z - A[1]) * uz)), d = Math.hypot(A[0] + ux * t - x, A[1] + uz * t - z); if (d < r - 0.01 && y1 > Math.min(f.ya, f.yb) + 0.15 && y0 < Math.max(f.ya, f.yb) + f.h) say(trees.has(`${Math.round(x * 4)},${Math.round(z * 4)}`) ? 'trunk' : 'post', f, t / l); }
    let on = 0, low = 9, high = -9, where = 0, m = Math.max(2, Math.ceil(l / 0.25)); for (let q = 0; q < m; q++) { const t = (q + 0.5) / m, [x, z] = P(t); if ([0, 0.3, -0.3].every((o) => PUBLIC.has(at(x - uz * o, z + ux * o)))) { on += l / m; where = t; } const g = f.ya + (f.yb - f.ya) * t - lay.y(x, z); if (g > high) high = g; if (g < low) low = g; }
    if (on > 0.3) say('walk', f, where, on);
    if (!WALLS.has(f.k)) { if (low > 0.4) { high -= 0.52; low -= 0.52; } /* on top of its wall */ if (high > 0.17) say('floats', f, 0.5, high); if (low < -0.25) say('sinks', f, 0.5, -low); }
    for (const q of around(lineOf, f)) { if (q <= n) continue; const g = F[q]; if (WALLS.has(f.k) || WALLS.has(g.k)) { if (WALLS.has(f.k) && WALLS.has(g.k)) continue; }
      const a = (g.A[0] - A[0]) * ux + (g.A[1] - A[1]) * uz, b = (g.B[0] - A[0]) * ux + (g.B[1] - A[1]) * uz, da = (g.A[1] - A[1]) * ux - (g.A[0] - A[0]) * uz, db = (g.B[1] - A[1]) * ux - (g.B[0] - A[0]) * uz, lo = Math.max(0, Math.min(a, b)), hi = Math.min(l, Math.max(a, b));
      if (Math.abs(f.ya - g.ya) > 0.35 || WALLS.has(f.k) !== WALLS.has(g.k) && Math.abs(da) < 0.16) continue; // iron on its own wall
      if (hi - lo > 0.4 && Math.abs(db - da) < 0.35 * Math.abs(b - a) && Math.max(Math.abs(da), Math.abs(db)) < 0.8) say('double', f, (lo + hi) / 2 / l, hi - lo);
      else if (da * db < 0 && Math.min(Math.abs(da), Math.abs(db)) > 0.15) { const t = a + ((b - a) * da) / (da - db); if (t > 0.15 && t < l - 0.15) say('cross', f, t / l); }
    }
  });
}
writeFileSync(file, JSON.stringify({ bad, sum })); if (process.env.DUMP) writeFileSync(`${process.env.DUMP}.${part}`, JSON.stringify(dump)); process.exit(0);
