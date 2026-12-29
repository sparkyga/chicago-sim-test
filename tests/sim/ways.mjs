// Ways out. Every place to stand or swim in a stretch of the map, which of them surely lead back to the streets, and a real player who
// looks for a way out of the others. Used by the suite `free` on a random sample and by tests/tools/sweep.mjs on the whole map.
import { C, isWater } from '../../src/world/classes';
import { inPrism, roofY, topAt } from '../../src/world/collision';
import { Player } from '../../src/player/player';

export const CELL = 0.5, VOID = -32000, SKY = 32000;
/** What is known about a cell: its top layer is water, is a street or a sidewalk; it can be played in; there are places under its top; its top is a real place to stand
 *  (not the rim of a wall or a railing one passes over); it lies in an enclosure people are let out of; it lies beyond the line around the map, where one can still go for a while. */
export const WET = 1, STREET = 2, PLAY = 4, MORE = 8, REAL = 16, PEN = 32, OUT = 64;
/** So far beyond the line places are looked at: behind that game/edge.ts turns people around. */
export const BEYOND = 60;
const R = 0.34, BODY = 1.8, ROADS = new Set([C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN, C.SIDEWALK]);

/** Loads the map and the hand-built places around a point, also those a little out of reach: for who comes from there they are still up. */
export async function load(s, x, z, r = 60) {
  const { world: W, game, player: P } = s;
  // Some modules add their places only when data of theirs has arrived, such as the works at the edge of the map.
  if (!s.wide) { s.wide = new Set(); for (let n = -1, t = 0; t < 12; t++) { if (game.sites.list.length !== n) { n = game.sites.list.length; t = 0; } W.update(x, z); await new Promise((f) => setTimeout(f, 60)); } }
  for (const q of game.sites.list) if (typeof q.r === 'number' && !s.wide.has(q)) { s.wide.add(q); q.r += 115; }
  P.x = x; P.z = z; game.landing = null;
  /** Built, but only as a promise: it waits for more ground, as the parts of the zoo do. */
  const waits = () => game.sites.list.some((q) => { const b = game.sites.live.get(q.id); return b && !b.root && !b.solids && b.update && typeof q.r === 'number' && Math.hypot(q.x - x, q.z - z) < q.r - 115 + r; });
  /** Large places reach in here from a middle that lies farther away: a net, a fence. They are built when the ground there has come. */
  const large = game.sites.list.filter((q) => typeof q.r === 'number' && q.r < 420 && Math.hypot(q.x - x, q.z - z) < Math.min(q.r - 115 + r, 300) && Math.hypot(q.x - x, q.z - z) > r - 45), there = () => large.every((q) => W.isReady(q.x, q.z, 30));
  // Groups that were built before all of their ground had come are built again after a few seconds of the game: let those pass once.
  let passed = false;
  for (const t0 = Date.now(), late = (ms) => Date.now() - t0 > ms; !late(15000);) {
    W.update(x, z); game.sites.update(0, x, z); game.ladders?.update(x, z);
    if (W.isReady(x, z, r) && (there() || (late(6000) && (s.blind = (s.blind ?? 0) + 1))) && game.sites.ready(x, z) && !game.ladders?.todo.length && (!waits() || late(4000))) {
      if (!passed) { passed = true; for (let k = 0; k < 9; k++) game.sites.update(0.6, x, z); continue; }
      for (let k = 0; game.ladders && k < 240; k++) game.ladders.update(x, z); return true;
    }
    await new Promise((f) => setImmediate(f));
  }
  s.blind = (s.blind ?? 0) + 1;
  return false;
}

/** All levels one can stand on, by half-metre cells. The highest one of a cell has nothing over it and is kept in `top`, in centimetres; those under it are in lists. */
export class Field {
  constructor(x0, z0, nx, nz) {
    Object.assign(this, { x0, z0, nx, nz });
    this.top = new Int16Array(nx * nz).fill(VOID); this.bits = new Uint8Array(nx * nz);
    /** Places under something, sorted by cell: cell, height, height of what is over them, flags. */
    this.xc = []; this.xh = []; this.xo = []; this.xf = []; this.row = null;
  }
  x(a) { return this.x0 + ((a % this.nx) + 0.5) * CELL; }
  z(a) { return this.z0 + (Math.floor(a / this.nx) + 0.5) * CELL; }
  cell(x, z) { const i = Math.floor((x - this.x0) / CELL), j = Math.floor((z - this.z0) / CELL); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i; }

  /** Fill the square [tx, tx + s) x [tz, tz + s). Everything around it must be loaded. */
  tile(W, tx, tz, s) {
    const { nx, x0, z0 } = this, i0 = Math.max(0, Math.round((tx - x0) / CELL)), j0 = Math.max(0, Math.round((tz - z0) / CELL)), i1 = Math.min(nx, Math.round((tx + s - x0) / CELL)), j1 = Math.min(this.nz, Math.round((tz + s - z0) / CELL)), n = i1 - i0, m = j1 - j0;
    if (n <= 0 || m <= 0) return;
    const N = n * m, X = (i) => x0 + (i0 + i + 0.5) * CELL, Z = (j) => z0 + (j0 + j + 0.5) * CELL, g = new Float32Array(N), bits = new Uint8Array(N), head = new Int32Array(N).fill(-1), next = [], lo = [], hi = [], sure = [], lids = [];
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const x = X(i), z = Z(j), q = W.surface(x, z), o = j * n + i;
      let b = 0;
      if (q.water) b |= WET; else if (ROADS.has(q.cls)) b |= STREET;
      if (W.inPlay(x, z)) b |= PLAY; else if (W.within?.(x, z, BEYOND)) b |= PLAY | OUT;
      if (W.enclosed(x, z)) b |= PEN;
      g[o] = q.water ? q.y - Math.min(1.3, W.depth(x, z, q.cls)) : q.y; bits[o] = b;
      const u = W.top?.(x, z); if (u && u.y > q.y + 0.5) lids.push([o, W.ceiling(x, z, q.y + 0.5), u.y]);
    }
    const push = (o, a, b, real) => { if (b > g[o] + 0.02) { next.push(head[o]); lo.push(a); hi.push(b); sure.push(real); head[o] = next.length - 1; } };
    for (const [o, a, b] of lids) push(o, a, b, true); // the ground over a tunnel for walkers
    const box = (a, b, c, d, f) => { // cells whose middle is in [a, c] x [b, d]
      const ia = Math.max(0, Math.ceil((a - x0) / CELL - 0.5) - i0), ib = Math.min(n - 1, Math.floor((c - x0) / CELL - 0.5) - i0), ja = Math.max(0, Math.ceil((b - z0) / CELL - 0.5) - j0), jb = Math.min(m - 1, Math.floor((d - z0) / CELL - 0.5) - j0);
      for (let j = ja; j <= jb; j++) for (let i = ia; i <= ib; i++) f(j * n + i, X(i), Z(j));
    };
    const ax = X(0) - 1, az = Z(0) - 1, bx = X(n - 1) + 1, bz = Z(m - 1) + 1, mx = (ax + bx) / 2, mz = (az + bz) / 2, rad = Math.max(bx - ax, bz - az) / 2;
    for (const p of W.collision.prisms.near(mx, mz, rad, [])) box(p.minX - R, p.minZ - R, p.maxX + R, p.maxZ + R, (o, x, z) => {
      if (inPrism(p, x, z)) { push(o, p.z0, topAt(p, x, z), true); return; }
      let bd = R * R, px = 0, pz = 0, close = false;
      for (const r of p.rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const ex = r[i] - r[j], ez = r[i + 1] - r[j + 1], t = Math.max(0, Math.min(1, ((x - r[j]) * ex + (z - r[j + 1]) * ez) / (ex * ex + ez * ez || 1))), qx = r[j] + ex * t, qz = r[j + 1] + ez * t, d = (x - qx) ** 2 + (z - qz) ** 2; if (d < bd) { bd = d; px = qx; pz = qz; close = true; } }
      if (close) push(o, p.z0, p.roof ? roofY(p.roof, px, pz) : p.z1, false);
    });
    for (const q of W.collision.segs.near(mx, mz, rad, [])) box(q.minX - R, q.minZ - R, q.maxX + R, q.maxZ + R, (o, x, z) => { const ex = q.bx - q.ax, ez = q.bz - q.az, t = Math.max(0, Math.min(1, ((x - q.ax) * ex + (z - q.az) * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(x - q.ax - ex * t, z - q.az - ez * t) < R) push(o, q.y0, q.y1, false); });
    for (const q of W.collision.posts.near(mx, mz, rad, [])) if (!W.collision.closes?.(q)) box(q.x - q.r - R, q.z - q.r - R, q.x + q.r + R, q.z + q.r + R, (o, x, z) => { if (Math.hypot(x - q.x, z - q.z) < R + q.r) push(o, q.y0, Math.min(q.y1, 300), false); });
    const tri = (T, o, dx, dz, walk) => { // decks: x z y, floors of hand-built places: x y z
      const [a, b, c] = [0, 3, 6].map((k) => (walk ? [T[o + k] + dx, T[o + k + 1], T[o + k + 2] + dz] : [T[o + k] + dx, T[o + k + 2], T[o + k + 1] + dz])), th = T[o + 9], d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
      if (Math.abs(d) < 1e-9) return;
      box(Math.min(a[0], b[0], c[0]), Math.min(a[2], b[2], c[2]), Math.max(a[0], b[0], c[0]), Math.max(a[2], b[2], c[2]), (q, x, z) => { const p = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, w = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d, r = 1 - p - w; if (p < -1e-3 || w < -1e-3 || r < -1e-3) return; const y = p * a[1] + w * b[1] + r * c[1]; push(q, y - th, y, true); });
    };
    for (const c of W.chunks.values()) if (c.decks && c.x0 < bx + 8 && c.x0 + 264 > ax && c.z0 < bz + 8 && c.z0 + 264 > az) { const T = c.decks.d.tri; for (let o = 0; o < T.length; o += 11) tri(T, o, c.x0, c.z0, false); }
    const seen = new Set();
    for (const list of W.walks.cells.values()) for (const e of list) { if (seen.has(e.f)) continue; seen.add(e.f); const T = e.f.tri; for (let o = 0; o < T.length; o += 11) { if (Math.max(T[o], T[o + 3], T[o + 6]) < ax || Math.min(T[o], T[o + 3], T[o + 6]) > bx || Math.max(T[o + 2], T[o + 5], T[o + 8]) < az || Math.min(T[o + 2], T[o + 5], T[o + 8]) > bz) continue; tri(T, o, 0, 0, true); } }
    const A = [], B = [], S = [], order = [];
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const o = j * n + i, q = (j + j0) * nx + i + i0;
      if (head[o] < 0) { this.top[q] = Math.round(g[o] * 100); this.bits[q] = bits[o] | REAL; continue; }
      A.length = B.length = S.length = order.length = 0;
      A.push(-1e9); B.push(g[o]); S.push(true); order.push(0);
      for (let k = head[o]; k >= 0; k = next[k]) { order.push(A.length); A.push(lo[k]); B.push(hi[k]); S.push(sure[k]); }
      order.sort((a, b) => B[b] - B[a] || S[b] - S[a]);
      let above = null, b0 = bits[o] & (PLAY | PEN | OUT), most = true;
      for (const k of order) {
        const t = B[k];
        if (above !== null && above - t < 0.02) continue;
        let over = 1e9;
        for (let e = 0; e < A.length; e++) if (B[e] > t + 0.02 && A[e] < over) over = A[e];
        if (over < t + BODY) continue;
        above = t;
        const f = (S[k] ? REAL : 0) | (k ? 0 : bits[o] & (WET | STREET));
        if (most) { this.top[q] = Math.round(t * 100); b0 |= f; most = false; } else { this.xc.push(q); this.xh.push(Math.round(t * 100)); this.xo.push(Math.min(SKY, Math.round(over * 100))); this.xf.push(f); b0 |= MORE; }
      }
      this.bits[q] = b0;
    }
  }

  /** After the last tile: put the lists in order. */
  done() {
    const n = this.xc.length, o = Uint32Array.from({ length: n }, (_, i) => i).sort((a, b) => this.xc[a] - this.xc[b] || this.xh[b] - this.xh[a]);
    this.xc = Uint32Array.from(o, (i) => this.xc[i]); this.xh = Int16Array.from(o, (i) => this.xh[i]); this.xo = Int16Array.from(o, (i) => this.xo[i]); this.xf = Uint8Array.from(o, (i) => this.xf[i]);
    this.index();
    return this;
  }
  index() {
    this.N = this.nx * this.nz; this.row = new Uint32Array(this.nz + 1);
    for (let i = 0, j = 0; j <= this.nz; j++) { while (i < this.xc.length && this.xc[i] < j * this.nx) i++; this.row[j] = i; }
    this.vis = new Uint8Array(this.N); this.dist = new Uint16Array(this.N); this.xv = new Uint8Array(this.xc.length); this.xd = new Uint16Array(this.xc.length);
  }
  /** Where the list of a cell begins. */
  first(a) { const j = Math.floor(a / this.nx); let l = this.row[j], h = this.row[j + 1]; while (l < h) { const m = (l + h) >> 1; if (this.xc[m] < a) l = m + 1; else h = m; } return l; }

  // A place is a number: the cell for its top, N and more for the ones in the lists.
  at(p) { return p < this.N ? p : this.xc[p - this.N]; }
  height(p) { return (p < this.N ? this.top[p] : this.xh[p - this.N]) / 100; }
  over(p) { return p < this.N ? SKY : this.xo[p - this.N]; }
  flags(p) { return p < this.N ? this.bits[p] : this.xf[p - this.N] | (this.bits[this.xc[p - this.N]] & (PLAY | PEN | OUT)); }
  state(p) { return p < this.N ? this.vis[p] : this.xv[p - this.N]; }
  mark(p, v, d = 0) { if (p < this.N) { this.vis[p] = v; this.dist[p] = d; } else { this.xv[p - this.N] = v; this.xd[p - this.N] = d; } }
  steps(p) { return p < this.N ? this.dist[p] : this.xd[p - this.N]; }
  /** All places of a cell. */
  *all(a) { if (a < 0 || this.top[a] === VOID) return; yield a; if (this.bits[a] & MORE) for (let k = this.first(a); k < this.xc.length && this.xc[k] === a; k++) yield this.N + k; }
  /** The place somebody with the feet at y stands on, or -1. */
  find(x, y, z, off = 0.65) { let b = -1, d = off; for (const p of this.all(this.cell(x, z))) { const e = Math.abs(this.height(p) - y); if (e < d) { d = e; b = p; } } return b; }

  /** Spread from the marked places in `seeds` against the direction of walking: every place from which one surely gets to them is marked with `v`.
   *  Heights in cm: how far up a jump goes for certain, and how far up out of the water one gets for certain from the feet. Falls are free. */
  spread(seeds, v = 1, LAND = 108, WATER = 165) {
    const { nx, N, top, bits, vis, dist } = this, BIT = seeds.length > 5000 ? 1 << 20 : 1 << 12, q = [new Uint32Array(BIT)], D = [1, -1, nx, -nx], body = BODY * 100;
    let h = 0, t = 0, n = 0;
    const push = (p) => { if (t === BIT) { q.push(new Uint32Array(BIT)); t = 0; } q[q.length - 1][t++] = p; };
    for (const p of seeds) push(p);
    while (q.length > 1 || h < t) {
      const p = q[0][h++];
      if (h === BIT && q.length > 1) { q.shift(); h = 0; }
      n++;
      const b = p < N ? p : this.xc[p - N], yb = p < N ? top[p] : this.xh[p - N], cb = p < N ? SKY : this.xo[p - N], d = Math.min(65000, (p < N ? dist[p] : this.xd[p - N]) + 1), i = b % nx;
      for (let k = 0; k < 4; k++) {
        if ((k === 0 && i === nx - 1) || (k === 1 && !i)) continue;
        const a = b + D[k];
        if (a < 0 || a >= N || top[a] === VOID) continue;
        const ya = top[a];
        if (!vis[a] && yb - ya <= (bits[a] & WET ? WATER : LAND) && Math.max(ya, yb) + body <= cb) { vis[a] = v; dist[a] = d; push(a); }
        if (bits[a] & MORE) for (let e = this.first(a); e < this.xc.length && this.xc[e] === a; e++) {
          const y = this.xh[e], m = Math.max(y, yb) + body;
          if (!this.xv[e] && yb - y <= (this.xf[e] & WET ? WATER : LAND) && m <= cb && m <= this.xo[e]) { this.xv[e] = v; this.xd[e] = d; push(N + e); }
        }
      }
    }
    return n;
  }

  /** Which places that are still open questions can anybody get to? Those with nothing over them, from the air or off a roof; the others only from beside, and then up to `up` cm higher.
   *  Marks the rest with 8: closed rooms and hollows nobody ever sees from the inside. */
  reached(up = 350) {
    const { nx, N, top, bits, vis, xv, xc } = this, q = [], D = [1, -1, nx, -nx], body = BODY * 100, seen = new Uint8Array(xc.length);
    const from = (p) => {
      const b = this.at(p), y = p < N ? top[p] : this.xh[p - N], o = p < N ? SKY : this.xo[p - N];
      for (const d of D) { const a = b + d; if (a < 0 || a >= N || !(bits[a] & MORE)) continue; for (let e = this.first(a); e < xc.length && xc[e] === a; e++) if (!xv[e] && !seen[e]) { const h = this.xh[e], m = Math.max(y, h) + body; if (h - y <= up && m <= this.xo[e] && (h <= y || m <= o)) { seen[e] = 1; q.push(N + e); } } }
    };
    for (let e = 0; e < xc.length; e++) if (!xv[e]) for (const d of [0, ...D]) for (const p of this.all(xc[e] + d)) if (this.state(p) || p < N) from(p);
    for (let h = 0; h < q.length; h++) from(q[h]);
    let n = 0;
    for (let e = 0; e < xc.length; e++) if (!xv[e] && !seen[e]) { xv[e] = 8; n++; }
    return n;
  }

  /** The largest piece of street and sidewalk that hangs together: where everybody wants to get back to. Marks it and returns its places. */
  streets() {
    const { nx, N, top, bits } = this, seen = new Uint8Array(N), D = [1, -1, nx, -nx], ok = (a) => (bits[a] & (STREET | REAL)) === (STREET | REAL);
    let best = [];
    for (let s = 0; s < N; s += 5) if (!seen[s] && ok(s)) {
      const l = [s]; seen[s] = 1;
      for (let h = 0; h < l.length; h++) for (const d of D) { const b = l[h] + d; if (b >= 0 && b < N && !seen[b] && ok(b) && Math.abs(top[l[h]] - top[b]) < 50) { seen[b] = 1; l.push(b); } }
      if (l.length > best.length) best = l;
    }
    for (const a of best) this.mark(a, 1);
    return best;
  }
}

/** Somebody who can be put anywhere and told where to push. No picture, no traffic: only the real player and the real map. */
export class Walker {
  constructor(s) { this.s = s; this.W = s.world; this.P = new Player(s.world); this.door = (x, y, z) => !!s.game.ladders?.door?.(x, y, z); this.doors = (x, z) => { const c = s.world.chunkAt(x, z); return (c && s.game.ladders?.exits?.get(`${c.i},${c.j}`)) ?? []; }; if (s.game.ladders) this.P.ladders = s.game.ladders.around; this.keys = new Set(); this.fwd = 1; this.input = { move: () => [this.fwd, 0], held: (...c) => c.some((k) => this.keys.has(k)) }; }
  put(x, y, z) {
    const P = this.P, q = this.W.surface(x, z), wet = q.water && y < q.y - 0.9;
    Object.assign(P, { x, y, z, vx: 0, vy: 0, vz: 0, grounded: !wet, swimming: wet, climb: null, ahead: false, stuck: false, held: 0, look: 0, off: 0, pushing: 0 });
    P.trail.length = 0; P.was = { x, y, z };
  }
  /** One step toward a direction. Space is pressed when something is in the way. */
  step(yaw, run, dt = 1 / 30) {
    const P = this.P, k = this.keys, x = P.x, z = P.z;
    P.yaw = yaw; if (run) k.add('ShiftLeft'); else k.delete('ShiftLeft');
    if (this.slow > 0.14 && !P.climb) k.add('Space'); else k.delete('Space');
    P.update(dt, this.input);
    this.slow = P.climb || Math.hypot(P.x - x, P.z - z) > 0.9 * dt ? 0 : this.slow + dt;
  }
  slow = 0;
  get firm() { const P = this.P; return (P.grounded || P.swimming) && !P.climb; }
}

/** Let a real player look for a way from a place to one that is marked as open. Gives { path, time } or null when every way has been tried. `most` limits the search.
 *  `good` may ask for something else than an open place, `from` is an exact spot to start at. `known`: the places around lead to the street, so go by their steps and not as the crow flies. */
export function search(F, w, p0, most = 4000, good = (p) => F.state(p) === 1, from = null, known = false) {
  const P = w.P, [x0, y0, z0] = from ?? [F.x(F.at(p0)), F.height(p0), F.z(F.at(p0))], key = (x, y, z) => `${Math.round(x / 0.6)},${Math.round(y / 0.7)},${Math.round(z / 0.6)}`;
  // Toward a ladder or a door if there is one on this level, else toward the nearest open place.
  let goal = null, gd = 60;
  for (const l of P.ladders?.(x0, z0) ?? []) { const d = Math.hypot(l.x - x0, l.z - z0); if (Math.abs(l.y0 - y0) < 1.6 && d < gd) { gd = d; goal = [l.x, l.z]; } }
  for (const l of w.doors(x0, z0)) { const d = Math.hypot(l.x - x0, l.z - z0); if (Math.abs(l.y - y0) < 1.6 && d < gd) { gd = d; goal = [l.x, l.z]; } }
  for (let r = 1; r < 60 && !goal; r += r < 8 ? 0.5 : 2) for (let i = 0; i < 24; i++) { const u = x0 + Math.cos(i * 0.2618) * r, v = z0 + Math.sin(i * 0.2618) * r; for (const p of F.all(F.cell(u, v))) if (good(p)) { goal = [u, v]; break; } if (goal) break; }
  const far = (x, z, y, d = 0) => { if (!known) return goal ? Math.hypot(goal[0] - x, goal[1] - z) : 0; let b = d + 1; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) for (const p of F.all(F.cell(x + u * CELL, z + v * CELL))) if (F.state(p) === 1 && Math.abs(F.height(p) - y) < 0.7) b = Math.min(b, F.steps(p) * CELL); return b; };
  const nodes = [{ x: x0, y: y0, z: z0, from: -1, t: 0, d: far(x0, z0, y0, known ? F.steps(p0) * CELL : 0) }], open = [0], seen = new Set([key(x0, y0, z0)]);
  let tried = 0;
  while (open.length && tried < most) {
    let b = 0; for (let i = 1; i < open.length; i++) if (nodes[open[i]].d + nodes[open[i]].t < nodes[open[b]].d + nodes[open[b]].t) b = i;
    const id = open.splice(b, 1)[0], n = nodes[id], a0 = goal ? Math.atan2(n.x - goal[0], n.z - goal[1]) : 0;
    tried++;
    for (let k = 0; k < 8; k++) {
      const yaw = a0 + Math.ceil(k / 2) * (k % 2 ? 1 : -1) * (Math.PI / 4);
      w.put(n.x, n.y, n.z); w.slow = 0;
      let t = 0, out = false, how = '';
      while (t < 26) {
        w.step(yaw, false); t += 1 / 30;
        if (P.climb) how = P.climb.ladder ? 'ladder' : how || P.climb.kind;
        const far2 = Math.hypot(P.x - n.x, P.z - n.z);
        if (w.firm) { const p = F.find(P.x, P.y, P.z); if (p >= 0 && good(p)) { out = true; break; } if (P.grounded && w.door(P.x, P.y, P.z)) { out = true; how = 'door'; break; } if (far2 > 0.85) break; }
        if (!P.climb && t > (P.swimming ? 2 : 1.1) && w.slow > 0.4) break;
        if (!P.climb && t > 5) break;
      }
      const m = { x: P.x, y: P.y, z: P.z, from: id, t: n.t + t, d: far(P.x, P.z, P.y, n.d), how };
      if (out) { const path = [m]; for (let i = id; i >= 0; i = nodes[i].from) path.unshift(nodes[i]); return { path, time: m.t, tried }; }
      if (!w.firm) continue;
      const q = key(P.x, P.y, P.z);
      if (seen.has(q)) continue;
      seen.add(q); nodes.push(m); open.push(nodes.length - 1);
    }
  }
  return open.length ? { path: null, tried, nodes } : { path: null, tried, all: true, nodes };
}

/** Follow the way to the streets with the real player, running, as a person would who knows it. Ends there, or after so many metres of it. */
export function follow(F, w, p0, metres = 90) {
  const P = w.P, d0 = F.steps(p0), body = 180;
  w.put(F.x(F.at(p0)), F.height(p0), F.z(F.at(p0))); w.slow = 0;
  /** One step on: the neighbor that is nearest to the street and can be walked, jumped or dropped to. */
  const next = (p) => {
    const c = F.at(p), y = F.height(p) * 100, o = F.over(p), wet = F.flags(p) & WET; let b = -1, d = F.steps(p);
    for (const k of [1, -1, F.nx, -F.nx]) for (const q of F.all(c + k)) { const e = F.steps(q), h = F.height(q) * 100, m = Math.max(y, h) + body; if (F.state(q) === 1 && e < d && h - y <= (wet ? 165 : 108) && m <= F.over(q) && (h <= y || m <= o)) { d = e; b = q; } }
    return b;
  };
  /** Nothing in the way on the straight line between two places? */
  const free = (x, y, z, q) => { const u = F.x(F.at(q)), v = F.z(F.at(q)), n = Math.ceil(Math.hypot(u - x, v - z) / 0.2); let h = y; for (let i = 1; i <= n; i++) { let b = null; for (const p of F.all(F.cell(x + ((u - x) * i) / n, z + ((v - z) * i) / n))) { const e = F.height(p); if (e <= h + 0.5 && Math.max(e, h) * 100 + body <= F.over(p) && (b === null || e > b)) b = e; } if (b === null) return false; h = b; } return Math.abs(h - F.height(q)) < 0.6; };
  let t = 0, still = 0, worst = 0, yaw = 0, last = [P.x, P.z], here = p0;
  while (t < 150) {
    let p = F.find(P.x, P.y, P.z, 1.3);
    if (p < 0 || F.state(p) !== 1) { // close to a corner: the nearest place beside it
      p = -1; let d = 1.2;
      for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) for (const q of F.all(F.cell(P.x + u * CELL, P.z + v * CELL))) { const e = Math.hypot(F.x(F.at(q)) - P.x, F.z(F.at(q)) - P.z) + Math.abs(F.height(q) - P.y); if (F.state(q) === 1 && F.flags(q) & REAL && e < d) { d = e; p = q; } }
      if (p >= 0) yaw = Math.atan2(P.x - F.x(F.at(p)), P.z - F.z(F.at(p)));
    } else {
      here = p;
      if (F.steps(p) <= 1 || F.steps(p) < d0 - metres * 2) return { ok: true, t, still: worst };
      const way = []; for (let q = p, i = 0; i < 12 && q >= 0; i++) { q = next(q); if (q >= 0) way.push(q); }
      let k = way.length - 1; while (k > 0 && !free(P.x, P.y, P.z, way[k])) k--;
      if (k >= 0) yaw = Math.atan2(P.x - F.x(F.at(way[k])), P.z - F.z(F.at(way[k])));
    }
    w.step(yaw, true); t += 1 / 30;
    if (Math.hypot(P.x - last[0], P.z - last[1]) > 0.6) { last = [P.x, P.z]; still = 0; } else worst = Math.max(worst, still += 1 / 30);
    if (still > 8) break;
  }
  return { ok: false, t, still: worst, at: [P.x, P.y, P.z], left: F.steps(here), here };
}

/** Can anybody get into these places (all under something) from beside or from above? The real player pushes at them from every open place around, walking and at a run. */
export function entered(F, w, places) {
  const inside = new Set(places), P = w.P, tried = new Set(), from = [];
  for (const p of places) {
    const a = F.at(p), i = a % F.nx, j = Math.floor(a / F.nx);
    for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { if (i + u < 0 || j + v < 0 || i + u >= F.nx || j + v >= F.nz || Math.hypot(u, v) > 5) continue; for (const q of F.all((j + v) * F.nx + i + u)) if (F.state(q) === 1 && !tried.has(q) && (F.flags(q) & REAL) && Math.abs(F.height(q) - F.height(p)) < 9) { tried.add(q); from.push([q, p]); } }
  }
  const step = Math.max(1, Math.floor(from.length / 400));
  for (let k = 0; k < from.length; k += step) {
    const [q, p] = from[k], x = F.x(F.at(p)), z = F.z(F.at(p));
    for (const run of [false, true]) {
      w.put(F.x(F.at(q)), F.height(q), F.z(F.at(q))); w.slow = run ? 1 : 0; // at a run with a leap at once
      for (let t = 0; t < 2.6; t += 1 / 30) { w.step(Math.atan2(P.x - x, P.z - z), run); if (w.firm) { const e = F.find(P.x, P.y, P.z); if (e >= 0 && inside.has(e)) return [P.x, P.y, P.z]; } }
    }
  }
  return null;
}

/** Is something drawn in this box, though nobody bumps into it, such as a wooden back porch? Looks through the furniture of the map block. */
function drawn(W, x0, x1, y0, y1, z0, z1) {
  const c = W.chunkAt((x0 + x1) / 2, (z0 + z1) / 2), G = c?.props?.geometry;
  if (!G) return false;
  if (!c.drawn) { // triangles by 8 m squares
    const P = G.attributes.position.array, I = G.index.array, m = (c.drawn = new Map());
    for (let i = 0; i < I.length; i += 3) { const t = [0, 1, 2].map((k) => I[i + k] * 3), X = t.map((o) => P[o]), Y = t.map((o) => P[o + 1]), Z = t.map((o) => P[o + 2]), b = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y), Math.min(...Z), Math.max(...Z)]; for (let u = Math.floor(b[0] / 8); u <= Math.floor(b[1] / 8); u++) for (let v = Math.floor(b[4] / 8); v <= Math.floor(b[5] / 8); v++) { const k = u * 100 + v; if (m.has(k)) m.get(k).push(b); else m.set(k, [b]); } }
  }
  const a = [x0 - c.x0, x1 - c.x0, y0, y1, z0 - c.z0, z1 - c.z0];
  for (let u = Math.floor(a[0] / 8); u <= Math.floor(a[1] / 8); u++) for (let v = Math.floor(a[4] / 8); v <= Math.floor(a[5] / 8); v++) for (const b of c.drawn.get(u * 100 + v) ?? []) if (b[0] < a[1] && b[1] > a[0] && b[2] < a[3] && b[3] > a[2] && b[4] < a[5] && b[5] > a[4]) return true;
  return false;
}

/** Walls around a closed place where a ladder would lead out, the best first: the foot in the place, the top on something that is open. `most` is the longest that is any good. */
export function rungs(F, W, places, most = 16) {
  const out = [], step = Math.max(1, Math.floor(places.length / 1500));
  for (let k = 0; k < places.length; k += step) {
    const p = places[k], a = F.at(p), y = F.height(p), x = F.x(a), z = F.z(a);
    if (!(F.flags(p) & REAL)) continue;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      // Is there a wall within a step of here?
      if ([...F.all(F.cell(x + dx * 0.5, z + dz * 0.5))].some((q) => Math.abs(F.height(q) - y) < 0.6 && F.flags(q) & REAL)) continue;
      let hit = null;
      for (let t = 0; t < 0.9 && !hit; t += 0.05) { const h = W.collision.resolve(x + dx * t, z + dz * t, y + 0.6, y + 2.2, R, 0); if (h.hx || h.hz) hit = h; }
      if (!hit) continue;
      const l = Math.hypot(hit.hx, hit.hz) || 1, nx = hit.hx / l, nz = hit.hz / l;
      if (-(nx * dx + nz * dz) < 0.7) continue;
      const ex = hit.x - nx * R, ez = hit.z - nz * R, at = (d, s = 0) => [ex - nx * d - nz * s, ez - nz * d + nx * s], y1 = W.floor(...at(0.5), 1e4).y, y0 = W.floor(...at(-0.42), y + 0.4).y, rise = y1 - y0;
      if (rise < 1.8 || rise > most || Math.abs(y0 - y) > 0.6 || y1 - W.floor(...at(0.08), 1e4).y > 0.5) continue;
      const q = F.find(...((v) => [v[0], y1, v[1]])(at(0.6)), 0.7);
      if (q < 0 || F.state(q) !== 1) continue;
      // The wall itself, a hand to both sides, all the way up; air before it; room to stand on top.
      if ([0.24, -0.24].some((s) => [0.25, 0.6, 0.95].some((f) => !W.collision.blocked(...at(0.1, s), y0 + rise * f - 0.1, y0 + rise * f)))) continue;
      const [u, v] = at(-0.42), [m, o] = at(0.5);
      if (W.ceiling(u, v, y0 + 0.5) < y1 + 2 || W.slab(u, v, y0 + 0.6, y1 + 1.8) || W.enclosed(m, o)) continue;
      const free = (x2, z2, lo, hi, r) => { const h = W.collision.resolve(x2, z2, lo, hi, r, 0); return !h.hx && !h.hz; };
      if (!free(m, o, y1 + 0.4, y1 + 1.8, 0.24)) continue;
      const tight = free(u, v, y0 + 0.4, y1 + 1.8, 0.36) ? 0 : free(u, v, y0 + 0.4, y1 + 1.8, 0.28) ? 2 : free(u, v, y0 + 0.4, y1 + 1.8, 0.16) ? 5 : 99;
      if (tight > 9) continue;
      // Not in a corner if there is another place.
      const side = [0.5, 0.9, 1.4].reduce((n, d) => n + [d, -d].filter((s) => !free(...at(-0.42, s), y0 + 0.6, y0 + 2, 0.2)).length, 0);
      const porch = drawn(W, u - 0.45, u + 0.45, y0 + 0.3, y1 + 1, v - 0.45, v + 0.45) ? 7 : 0;
      out.push({ x: ex, z: ez, y0, y1, yaw: Math.atan2(nx, nz), cost: rise + tight + side * 0.8 + porch, p });
    }
  }
  return out.sort((a, b) => a.cost - b.cost);
}

/** A wall for a door in a closed place where no ladder will do, near the middle of the wall that is closest to the street, and where in the street its stairs end. */
export function doorway(F, W, places) {
  let best = null; const step = Math.max(1, Math.floor(places.length / 900));
  for (let k = 0; k < places.length; k += step) {
    const p = places[k], a = F.at(p), y = F.height(p), x = F.x(a), z = F.z(a);
    if (!(F.flags(p) & REAL)) continue;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let hit = null;
      for (let t = 0; t < 0.9 && !hit; t += 0.05) { const h = W.collision.resolve(x + dx * t, z + dz * t, y + 0.6, y + 2.2, R, 0); if (h.hx || h.hz) hit = h; }
      if (!hit) continue;
      const l = Math.hypot(hit.hx, hit.hz) || 1, nx = hit.hx / l, nz = hit.hz / l, ex = hit.x - nx * R, ez = hit.z - nz * R, at = (d, s = 0) => [ex - nx * d - nz * s, ez - nz * d + nx * s];
      if (-(nx * dx + nz * dz) < 0.7) continue;
      const wide = [0.58, 0.3, 0, -0.3, -0.58];
      if (wide.some((s) => !W.collision.blocked(...at(0.08, s), y + 0.1, y + 2.4) || W.collision.blocked(...at(-0.06, s), y + 0.1, y + 2.4))) continue; // a flat piece of wall, wide and high enough
      if ([0.5, 0, -0.5].some((s) => Math.abs(W.floor(...at(-0.5, s), y + 0.4).y - y) > 0.25)) continue;
      const [u, v] = at(-0.5), porch = drawn(W, u - 0.5, u + 0.5, y + 0.3, y + 2.3, v - 0.5, v + 0.5) ? 40 : 0, side = [0.9, 1.4, 2].reduce((n, d) => n + [d, -d].filter((s) => !W.collision.blocked(...at(0.08, s), y + 1, y + 1.5) || W.collision.blocked(...at(-0.2, s), y + 1, y + 1.5)).length, 0);
      // The nearest piece of sidewalk that is wide enough to stand on.
      let to = null;
      for (let r = 3; r < 170 && !to; r += 1.5) for (let i = 0; i < 24 && !to; i++) { const X = ex + Math.cos(i * 0.2618) * r, Z = ez + Math.sin(i * 0.2618) * r, ok = (m, o) => { const q = F.cell(m, o); return q >= 0 && F.top[q] !== VOID && (F.bits[q] & (STREET | REAL)) === (STREET | REAL) && F.vis[q] === 1 && !W.enclosed(m, o); }; if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([m, o]) => ok(X + m, Z + o)) && W.classAt(X, Z) === C.SIDEWALK) to = [X, Z, r]; }
      if (!to) continue;
      const cost = to[2] + side * 1.5 + porch;
      if (!best || cost < best.cost) best = { x: ex, y, z: ez, yaw: Math.atan2(nx, nz), x1: to[0], z1: to[1], cost, p };
    }
  }
  return best;
}

/** Room for the body near this point, under the open sky, though something is too close to the point itself: pushed out of the walls as the game does it. */
export function roomy(W, x, z) {
  const C = W.collision, level = (u, v, up) => { const f = W.floor(u, v, up); if (f.kind !== 'water') return f.y; const q = W.surface(u, v); return q.y - Math.min(1.3, W.depth(u, v, q.cls)); }, t = level(x, z, 1e4);
  let c = null;
  for (const [u, v] of [[0, 0], [0.16, 0.16], [-0.16, 0.16], [0.16, -0.16], [-0.16, -0.16]]) { c = { x: x + u, z: z + v }; for (let k = 0; k < 3; k++) { c = C.resolve(c.x, c.z, t, t + BODY, R, 0.55); if (c.n < 4) break; } if (c.n < 4 && Math.abs(c.x - x) < 0.5 && Math.abs(c.z - z) < 0.5) break; c = null; }
  if (!c) return null;
  const y = level(c.x, c.z, t + 0.55); if (Math.abs(y - t) > 0.02 && C.resolve(c.x, c.z, y, y + BODY, R, 0.55).n) return null;
  return W.ceiling(c.x, c.z, y + 0.9) < y + BODY || W.slab(c.x, c.z, y + 0.6, y + BODY) ? null : { x: c.x, y, z: c.z };
}
/** Does the body pass on the straight line between two spots? */
export function straight(W, a, b) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.12);
  for (let i = 1; i < n; i++) { const f = i / n, y = a.y + (b.y - a.y) * f; if (W.collision.resolve(a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f, y, y + BODY, R - 0.02, 0.55).n) return false; }
  return true;
}
/** The gaps the cells miss because no middle of a cell has room in them, such as those between two houses that are hardly wider than a person. Gives spots about a metre apart, and only those
 *  from which no straight step leads to a place the cells know: whether that one is open or not, the spot belongs to it. Cells from i0, j0 up to i1, j1. */
export function slots(F, W, i0, j0, i1, j1) {
  const { nx, bits, top } = F, out = [], side = [], sum = { cells: 0, room: 0 };
  for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (Math.hypot(u, v) * CELL < 1.05) side.push([u, v]); side.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  for (let j = Math.max(2, j0); j < Math.min(F.nz - 2, j1); j++) for (let i = Math.max(2, i0); i < Math.min(nx - 2, i1); i++) {
    const a = j * nx + i, b = bits[a]; if (b & (REAL | PEN) || !(b & PLAY) || top[a] === VOID) continue;
    sum.cells++; const s = roomy(W, F.x(a), F.z(a)); if (!s) continue;
    sum.room++; let known = false;
    for (const [u, v] of side) {
      const e = a + v * nx + u; let y = null; if (bits[e] & REAL && Math.abs(top[e] / 100 - s.y) < 0.55) y = top[e] / 100; else if (bits[e] & MORE) for (const p of F.all(e)) if (F.flags(p) & REAL && Math.abs(F.height(p) - s.y) < 0.55) { y = F.height(p); break; }
      if (y !== null && straight(W, s, { x: F.x(e), y, z: F.z(e) })) { known = true; break; }
    }
    if (!known && !out.some((q) => Math.hypot(q.x - s.x, q.z - s.z) < 1 && Math.abs(q.y - s.y) < 0.55 && straight(W, s, q))) out.push(s);
  }
  return Object.assign(out, sum);
}

/** Is there a gap between houses or walls at this point into which nobody fits? Then with the height of the lowest edge beside it. */
export function crack(W, x, z) {
  const g = W.floor(x, z, 90); if (g.kind !== 'ground' || W.surface(x, z).water || !W.collision.narrow(x, z, g.y + 0.3, g.y + 2.1, R - 0.04, 0.25)) return null;
  const tops = W.collision.tops(x, z, 0.3, g.y + 2.4, 90); return tops.length ? { x, z, top: Math.min(...tops) } : null;
}
/** The player comes down on such a gap, as from a jump across the roofs, and then wants to get on. Empty when that works, otherwise where it ends. */
export function drop(w, c) {
  const { P } = w, go = (sec, a, stop = () => false) => { w.fwd = a === null ? 0 : 1; for (let t = 0; t < sec && !stop(); t += 1 / 60) { if (a !== null) P.yaw = a; P.update(1 / 60, w.input); } w.fwd = 1; };
  w.put(c.x, c.top + 0.4, c.z); P.grounded = false; P.vx = P.vz = 0; P.vy = -0.5; go(3, null);
  const at = [P.x, P.y, P.z], far = () => Math.hypot(P.x - at[0], P.z - at[2]) > 1.2; c.fell = P.y < c.top - 1.2;
  for (let k = 0; k < 8; k++) { w.put(...at); P.grounded = true; go(2.5, (k * Math.PI) / 4, far); if (far()) return ''; }
  return `${c.x.toFixed(2)}, ${c.z.toFixed(2)} from the edge at ${c.top.toFixed(1)}, ends at ${at.map((v) => v.toFixed(2)).join(', ')}`;
}

/** The same for a single spot under something, such as behind the wall of a bank: does anybody get to it from the open places around? */
export function enters(F, w, [x, y, z]) {
  const P = w.P, from = [];
  for (let v = -8; v <= 8; v++) for (let u = -8; u <= 8; u++) if (Math.hypot(u, v) <= 8) for (const p of F.all(F.cell(x + u * CELL, z + v * CELL))) if (F.state(p) === 1 && F.flags(p) & REAL && F.height(p) > y - 2.4 && F.height(p) < y + 9) from.push(p);
  for (const p of from) for (const run of [false, true]) {
    w.put(F.x(F.at(p)), F.height(p), F.z(F.at(p))); w.slow = run ? 1 : 0;
    for (let t = 0; t < 2.6; t += 1 / 30) { w.step(Math.atan2(P.x - x, P.z - z), run); if (w.firm && Math.hypot(P.x - x, P.z - z) < 0.45 && Math.abs(P.y - y) < 0.6) return true; }
  }
  return false;
}

/** And for a small spot under the open sky: does somebody who comes down right there, standing or walking on, end up in it? The edges around may carry them. */
export function fallsIn(w, x, y, z) {
  const { P, W } = w; let top = y; for (let a = 0; a < 16; a++) for (const r of [0, 0.3, 0.6]) top = Math.max(top, W.floor(x + Math.cos(a * 0.3927) * r, z + Math.sin(a * 0.3927) * r, 1e4).y);
  if (top < y + 0.6) return true; // no edge around it: one just walks in
  for (const u of [0, 0.12, -0.12, 0.24, -0.24]) for (const v of [0, 0.12, -0.12, 0.24, -0.24]) for (const way of [null, 0, 1, 2, 3]) {
    w.put(x + u, top + 0.4, z + v); P.grounded = false; P.swimming = false; P.vy = -0.5; w.fwd = way === null ? 0 : 0.5; let t = 0, hit = false;
    for (; t < 2.6 && !hit; t += 1 / 60) { if (way !== null) P.yaw = (way * Math.PI) / 2; P.update(1 / 60, w.input); hit = Math.abs(P.y - y) < 0.8 && Math.hypot(P.x - x, P.z - z) < 0.8; }
    w.fwd = 1; if (hit) return true;
  }
  return false;
}
