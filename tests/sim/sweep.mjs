// The parts of the full sweep. tests/tools/sweep.mjs bundles this and runs it, several at a time:   sweep.mjs PHASE FILES PART PARTS [more]
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { boot, dice } from './boot.mjs';
import { answers, keys, off, ram, sail, Water } from './afloat.mjs';
import { png } from './draw.mjs';
import { budge, home, rush, WHEELS, WINGS } from './drivers.mjs';
import { BEYOND, CELL, doorway, entered, enters, fallsIn, Field, follow, load, MORE, OUT, PEN, PLAY, REAL, rungs, search, slots, straight, STREET, VOID, Walker, WET } from './ways.mjs';

const [phase, file, part, parts, ...more] = process.argv.slice(2).map((a, i) => (i > 1 && a !== '' && !isNaN(a) ? Number(a) : a));
/** The outline of the map, least x, greatest x, least z, greatest z. */
const SPAN = [-3207, 3000, -3903, 2304];
// --shift 0.25,0.25 moves the grid: a gap between two houses that is hardly wider than a person may lie between two rows of cells.
const [DX, DZ] = (process.env.SWEEP_SHIFT || '0,0').split(',').map(Number);
const X0 = -3290 + DX, Z0 = -3986 + DZ, NX = 12120, NZ = 12732, T = 160, t0 = Date.now(), sec = () => ((Date.now() - t0) / 1000).toFixed(0);
/** Rows of tiles, cut into as many strips as there are parts, about equal in work. */
const strip = (k) => { const rows = Math.ceil((NZ * CELL) / T); return [Math.floor((rows * k) / parts), Math.floor((rows * (k + 1)) / parts)]; };
const NAMES = [['top', Int16Array], ['bits', Uint8Array], ['xc', Uint32Array], ['xh', Int16Array], ['xo', Int16Array], ['xf', Uint8Array]];
const read = (f, A) => { const b = readFileSync(f); return new A(b.buffer, b.byteOffset, b.byteLength / A.BYTES_PER_ELEMENT); };
/** The whole field from its strips, with what the flood found out. */
function whole(state = true) {
  const n = JSON.parse(readFileSync(`${file}.strips.json`)), F = Object.create(Field.prototype);
  Object.assign(F, { x0: X0, z0: Z0, nx: NX, nz: NZ });
  for (const [k, A] of NAMES) {
    const l = n.map((_, i) => read(`${file}.${i}.${k}`, A));
    if (k === 'xc') l.forEach((a, i) => { for (let e = 0; e < a.length; e++) a[e] += n[i].from * NX; });
    const o = new A(l.reduce((s, a) => s + a.length, 0)); let at = 0; for (const a of l) { o.set(a, at); at += a.length; }
    F[k] = o;
  }
  F.index();
  if (state) for (const [k, A] of [['vis', Uint8Array], ['dist', Uint16Array], ['xv', Uint8Array], ['xd', Uint16Array]]) F[k].set(read(`${file}.${k}`, A));
  return F;
}

/** The next lot of work, from the tool that started all parts. */
const GROUP = 12, next = () => new Promise((ok) => { process.once('message', ok); process.send('next'); });

if (phase === 'scan') {
  const s = await boot({ radius: 350, settings: { life: 0 }, time: process.env.SIM_TIME || undefined }), W = s.world, [r0, r1] = strip(part), j0 = (r0 * T) / CELL, j1 = Math.min(NZ, (r1 * T) / CELL), F = new Field(X0, Z0 + j0 * CELL, NX, j1 - j0);
  let n = 0;
  for (let r = r0; r < r1; r++) {
    const xs = []; for (let x = X0; x < X0 + NX * CELL; x += T) xs.push(x);
    for (const x of (r - r0) % 2 ? xs.reverse() : xs) {
      const z = Z0 + r * T;
      if (![0, 0.5, 1].some((a) => [0, 0.5, 1].some((b) => (W.within ? W.within(x + a * T, z + b * T, BEYOND) : W.inPlay(x + a * T, z + b * T))))) continue;
      if (!(await load(s, x + T / 2, z + T / 2, T * 0.72))) console.log(`did not load: ${x}, ${z}`);
      F.tile(W, x, z, T); n++;
    }
  }
  F.done();
  for (const [k] of NAMES) writeFileSync(`${file}.${part}.${k}`, F[k]);
  writeFileSync(`${file}.${part}.json`, JSON.stringify({ from: j0, rows: j1 - j0 }));
  console.log(`scan ${part}: ${n} tiles, ${F.xc.length} places under something, ${s.blind ?? 0} times not all was there, ${sec()} s, ${(process.memoryUsage().rss / 1e6).toFixed(0)} MB`);
}

if (phase === 'flood') {
  writeFileSync(`${file}.strips.json`, JSON.stringify(Array.from({ length: parts }, (_, i) => JSON.parse(readFileSync(`${file}.${i}.json`)))));
  const F = whole(false), S = F.streets(), n = F.spread(S), { N, top, bits, vis, xc, xv, xf } = F;
  console.log(`streets: ${((S.length * CELL * CELL) / 1e6).toFixed(2)} km2; ${n} places lead there for certain, ${sec()} s`);
  console.log(`${F.reached()} places are closed in all around, so that nobody gets there`);
  // What is left, in pieces that hang together.
  const nx = NX, D = [1, -1, nx, -nx, nx + 1, nx - 1, -nx + 1, -nx - 1], list = [], ok = PLAY | REAL;
  let all = 0, left = 0;
  const each = (p) => {
    if (F.state(p)) return;
    const f = F.flags(p); if ((f & ok) !== ok) return;
    const q = [p]; let sx = 0, sz = 0, wet = 0, pen = 0, up = 0, y0 = 1e9, y1 = -1e9, i0 = 1e9, i1 = -1, j0 = 1e9, j1 = -1;
    F.mark(p, 9);
    for (let h = 0; h < q.length; h++) {
      const a = q[h], c = F.at(a), y = F.height(a), fl = F.flags(a), i = c % nx, j = Math.floor(c / nx);
      sx += i; sz += j; if (fl & WET) wet++; if (fl & PEN) pen++; if (a >= N) up++; if (y < y0) y0 = y; if (y > y1) y1 = y; if (i < i0) i0 = i; if (i > i1) i1 = i; if (j < j0) j0 = j; if (j > j1) j1 = j;
      for (const d of D) { const b = c + d; if (b < 0 || b >= N || top[b] === VOID) continue; if (!vis[b] && (bits[b] & ok) === ok && Math.abs(top[b] / 100 - y) < 0.6) { vis[b] = 9; q.push(b); } if (bits[b] & MORE) for (let e = F.first(b); e < xc.length && xc[e] === b; e++) if (!xv[e] && xf[e] & REAL && bits[b] & PLAY && Math.abs(F.xh[e] / 100 - y) < 0.6) { xv[e] = 9; q.push(N + e); } }
    }
    left += q.length;
    list.push({ p, n: q.length, m2: +(q.length * CELL * CELL).toFixed(1), x: +(X0 + (sx / q.length + 0.5) * CELL).toFixed(1), z: +(Z0 + (sz / q.length + 0.5) * CELL).toFixed(1), y: [y0, y1], wet: +(wet / q.length).toFixed(2), pen: +(pen / q.length).toFixed(2), under: +(up / q.length).toFixed(2), box: [i0, j0, i1, j1] });
  };
  for (let a = 0; a < N; a++) { if (top[a] === VOID) continue; if ((bits[a] & ok) === ok) { all++; if (!vis[a]) each(a); } }
  for (let e = 0; e < xc.length; e++) if (xf[e] & REAL && bits[xc[e]] & PLAY) { all++; if (!xv[e]) each(N + e); }
  for (let a = 0; a < N; a++) if (vis[a] === 9) vis[a] = 0; for (let e = 0; e < xv.length; e++) if (xv[e] === 9) xv[e] = 0;
  // In the order of a walk over the map, so that little has to be loaded anew.
  const row = (e) => Math.floor((e.z - Z0) / T); list.sort((a, b) => row(a) - row(b) || (row(a) % 2 ? b.x - a.x : a.x - b.x));
  for (const k of ['vis', 'dist', 'xv', 'xd']) writeFileSync(`${file}.${k}`, F[k]);
  writeFileSync(`${file}.pieces.json`, JSON.stringify({ all, left, list }));
  console.log(`${all} places in play; ${left} (${((left / all) * 100).toFixed(2)} %) in ${list.length} pieces are left for the player to try, ${sec()} s`);
}

if (phase === 'try') {
  rmSync(`${file}.gaps.${part}.json`, { force: true });
  const s = await boot({ radius: 350, settings: { life: 0 }, time: process.env.SIM_TIME || undefined }), F = whole(), w = new Walker(s), { list } = JSON.parse(readFileSync(`${file}.pieces.json`)), ok = PLAY | REAL, D = [1, -1, NX, -NX, NX + 1, NX - 1, -NX + 1, -NX - 1];
  const closed = [], how = {}, slow = [], found = [];
  let at = [1e9, 1e9], n = 0, tried = 0, sealed = 0;
  for (let k = await next(); k * GROUP < list.length; k = await next()) for (const e of list.slice(k * GROUP, (k + 1) * GROUP)) {
    if (Math.hypot(e.x - at[0], e.z - at[1]) > 45) { await load(s, e.x, e.z, 120); at = [e.x, e.z]; }
    n++;
    // All of the piece, then a way out from one place after the other until none is left.
    const q = [e.p], has = new Set(q);
    for (let h = 0; h < q.length; h++) { const c = F.at(q[h]), y = F.height(q[h]); for (const d of D) for (const p of F.all(c + d)) if (!has.has(p) && (F.flags(p) & ok) === ok && F.state(p) !== 1 && Math.abs(F.height(p) - y) < 0.6) { has.add(p); q.push(p); } }
    for (const p of q) {
      if (F.state(p)) { found.push(p, F.state(p)); continue; }
      // Off a roof into a pen is a way out as well: a keeper shows people to the street from there.
      const free = !(F.flags(p) & PEN), r = search(F, w, p, e.n > 4000 ? 6000 : 2500, free ? (q) => F.state(q) === 1 || !!(F.flags(q) & PEN) : undefined);
      tried++;
      if (r.path) {
        { const m = r.path.at(-1), i = F.find(m.x, m.y, m.z); if (free && i >= 0 && F.flags(i) & PEN) m.how = 'keeper'; }
        const seeds = [p, ...r.path.map((m) => F.find(m.x, m.y, m.z))].filter((i) => i >= 0 && !F.state(i) && (!free || !(F.flags(i) & PEN))); for (const i of new Set(seeds)) F.mark(i, 1); F.spread([...new Set(seeds)]);
        const k = r.path.reduce((m, v) => (v.how ? new Set([...m, v.how]) : m), new Set()); const name = [...k].sort().join('+') || 'on foot'; how[name] = (how[name] ?? 0) + 1;
        found.push(p, 1);
        if (r.time > 20) slow.push([+F.x(F.at(p)).toFixed(1), +F.z(F.at(p)).toFixed(1), +F.height(p).toFixed(1), +r.time.toFixed(0)]);
      } else {
        // Nobody gets out of here, nor of anything one can get to from here.
        found.push(p, 3);
        const c = [p]; F.mark(p, 3); let y0 = F.height(p);
        for (const m of r.nodes) { const i = F.find(m.x, m.y, m.z); if (i >= 0 && !F.state(i)) { F.mark(i, 3); c.push(i); } }
        for (let h = 0; h < c.length; h++) { const a = F.at(c[h]), y = F.height(c[h]); y0 = Math.min(y0, y); for (const d of D) for (const i of F.all(a + d)) if (!F.state(i) && F.flags(i) & REAL && F.height(i) - y < 0.5 && y - F.height(i) < 3) { F.mark(i, 3); c.push(i); } }
        if (c.every((i) => i >= F.N) ? !entered(F, w, c) : c.length < 5 && !c.some((i) => fallsIn(w, F.x(F.at(i)), F.height(i), F.z(F.at(i))))) { sealed++; for (const i of c) F.mark(i, 8); continue; }
        const f = c.map((i) => F.flags(i)), X = c.map((i) => F.x(F.at(i))), Z = c.map((i) => F.z(F.at(i))), mid = (a) => a.reduce((m, v) => m + v, 0) / a.length, m = mid(X), o = mid(Z), near = c.reduce((b, i) => { const d = Math.hypot(F.x(F.at(i)) - m, F.z(F.at(i)) - o); return d < b[0] ? [d, i] : b; }, [1e9, p])[1];
        closed.push({ x: +F.x(F.at(near)).toFixed(2), z: +F.z(F.at(near)).toFixed(2), y: +F.height(near).toFixed(2), m2: +(c.length * CELL * CELL).toFixed(1), w: +(Math.max(...X) - Math.min(...X) + CELL).toFixed(1), d: +(Math.max(...Z) - Math.min(...Z) + CELL).toFixed(1), under: c.every((i) => i >= F.N), wet: f.filter((v) => v & WET).length > c.length / 2, pen: f.filter((v) => v & PEN).length > c.length / 2, out: f.filter((v) => v & OUT).length > c.length / 2, sure: !!r.all, cells: c.length > 4000 ? c.filter((_, i) => i % 9 === 0) : c });
      }
    }
  }
  writeFileSync(`${file}.try.${part}.state`, Uint32Array.from(found));
  writeFileSync(`${file}.try.${part}.json`, JSON.stringify({ closed, how, slow, tried, sealed }));
  console.log(`try ${part}: ${n} pieces, ${tried} searches, ${closed.length} without a way out, ${sealed} sealed rooms nobody gets into, ${sec()} s`);
}

/** Add what the parts of `try` have found out to the state of the flood. Places without a way out stay at 0, so that what opens one of them spreads. */
function tried(F) { for (let i = 0; i < parts; i++) { const a = read(`${file}.try.${i}.state`, Uint32Array); for (let e = 0; e < a.length; e += 2) if (a[e + 1] !== 3 && !F.state(a[e])) F.mark(a[e], a[e + 1], 60000); } }

/** Spots in gaps that hang together, as one closed place. */
function strings(l) {
  const left = new Set(l), out = [];
  for (const a of l) { if (!left.delete(a)) continue; const q = [a]; for (let h = 0; h < q.length; h++) for (const b of left) if (Math.hypot(b.x - q[h].x, b.z - q[h].z) < 1.7 && Math.abs(b.y - q[h].y) < 0.8) { left.delete(b); q.push(b); } const m = q[q.length >> 1], X = q.map((c) => c.x), Z = q.map((c) => c.z); out.push({ ...m, m2: +(q.length * 0.3).toFixed(1), w: +(Math.max(...X) - Math.min(...X) + 0.7).toFixed(1), d: +(Math.max(...Z) - Math.min(...Z) + 0.7).toFixed(1), sure: q.every((c) => c.sure), spots: q.map((c) => [c.x, c.y, c.z]) }); }
  return out;
}

if (phase === 'gaps') {
  // What the cells miss: gaps hardly wider than a person. The real player from each that has no open place beside it.
  const s = await boot({ radius: 350, settings: { life: 0 }, time: process.env.SIM_TIME || undefined }), W = s.world, F = whole(), w = new Walker(s), closed = [], tiles = [], LOT = 6, sum = { cells: 0, room: 0, slots: 0, tried: 0, sealed: 0 }, how = {};
  tried(F);
  for (let r = 0; r * T < NZ * CELL; r++) { const row = []; for (let c = 0; c * T < NX * CELL; c++) if ([0, 0.5, 1].some((a) => [0, 0.5, 1].some((b) => W.within(X0 + (c + a) * T, Z0 + (r + b) * T, BEYOND)))) row.push([c, r]); tiles.push(...(r % 2 ? row.reverse() : row)); }
  for (let k = await next(); k * LOT < tiles.length; k = await next()) for (const [c, r] of tiles.slice(k * LOT, (k + 1) * LOT)) {
    await load(s, X0 + (c + 0.5) * T, Z0 + (r + 0.5) * T, T * 0.72);
    const n = T / CELL, l = slots(F, W, c * n, r * n, (c + 1) * n, (r + 1) * n), fine = []; sum.cells += l.cells; sum.room += l.room; sum.slots += l.length;
    let away = false;
    for (const e of l) {
      if (fine.some((q) => Math.hypot(q.x - e.x, q.z - e.z) < 1.3 && Math.abs(q.y - e.y) < 0.55 && straight(W, e, q))) { fine.push(e); continue; }
      const good = (q) => F.state(q) === 1 || !!(F.flags(q) & PEN), at = [e.x, e.y, e.z]; sum.tried++;
      let o = search(F, w, -1, 2500, good, at); if (!o.path) { await load(s, e.x, e.z, 120); away = true; o = search(F, w, -1, 2500, good, at); }
      if (o.path) { fine.push(e, ...o.path); const name = [...new Set(o.path.map((m) => m.how).filter(Boolean))].sort().join('+') || 'on foot'; how[name] = (how[name] ?? 0) + 1; } else if (W.ceiling(e.x, e.z, e.y + 0.9) < 1e6 ? !enters(F, w, at) : !fallsIn(w, ...at)) sum.sealed++; else closed.push({ x: +e.x.toFixed(3), z: +e.z.toFixed(3), y: +e.y.toFixed(2), m2: 0.1, w: 0.5, d: 0.5, gap: true, pen: false, out: !W.inPlay(e.x, e.z), wet: W.surface(e.x, e.z).water, sure: !!o.all, cells: [] });
      if (away) { away = false; await load(s, X0 + (c + 0.5) * T, Z0 + (r + 0.5) * T, T * 0.72); }
    }
  }
  writeFileSync(`${file}.gaps.${part}.json`, JSON.stringify({ closed, sum, how }));
  console.log(`gaps ${part}: ${sum.cells} cells beside something, ${sum.room} with room next to it, ${sum.slots} spots in gaps the cells miss, ${sum.tried} searches, ${closed.length} without a way out, ${sum.sealed} where nobody gets in, ${sec()} s`);
}

if (phase === 'ladders') {
  // Out of a closed place: a ladder on its lowest wall, tried by the real player. What stays closed is said.
  const s = await boot({ radius: 350, settings: { life: 0 }, time: process.env.SIM_TIME || undefined }), W = s.world, F = whole(), w = new Walker(s), J = JSON.parse(readFileSync(`${file}.json`)), all = J.closed.filter((c) => !c.pen), out = [], doors = [], shut = [], old = s.game.ladders.around;
  tried(F);
  const row = (e) => Math.floor((e.z - Z0) / T); all.sort((a, b) => row(a) - row(b) || (row(a) % 2 ? b.x - a.x : a.x - b.x));
  let at = [1e9, 1e9];
  let near = []; w.P.ladders = () => near;
  /** The part of the places that hangs together with the first one. */
  const basin = (l) => { const has = new Set(l), q = [l[0]]; has.delete(l[0]); for (let h = 0; h < q.length; h++) { const a = F.at(q[h]), y = F.height(q[h]); for (const d of [1, -1, NX, -NX, NX + 1, NX - 1, -NX + 1, -NX - 1]) for (const p of F.all(a + d)) if (has.has(p) && Math.abs(F.height(p) - y) < 0.6) { has.delete(p); q.push(p); } } return q; };
  const open = (p) => { F.mark(p, 1); F.spread([p]); };
  for (let k = await next(); k * GROUP < all.length; k = await next()) for (let turn = 0, from = shut.length; turn < 2; turn++) for (const c of turn ? shut.splice(from) : all.slice(k * GROUP, (k + 1) * GROUP)) { // the second time around, what the first one opened may help
    if (Math.hypot(c.x - at[0], c.z - at[1]) > 30) { await load(s, c.x, c.z, 90); at = [c.x, c.z]; }
    if (c.gap) {
      // The same for a gap: from each of its spots by what is there already, or by a ladder or a door right there.
      const lost = [];
      for (const [x, y, z] of c.spots) {
        const there = [...old(x, z), ...out.filter((l) => Math.hypot(l.x - x, l.z - z) < 60)], go = (most) => search(F, w, -1, most, undefined, [x, y, z]).path; near = there;
        if (go(300)) continue;
        const one = Object.assign(Object.create(F), { at: (p) => (p === -9 ? p : F.at(p)), x: (a) => (a === -9 ? x : F.x(a)), z: (a) => (a === -9 ? z : F.z(a)), height: (p) => (p === -9 ? y : F.height(p)), flags: (p) => (p === -9 ? PLAY | REAL : F.flags(p)) });
        let ok = false, tries = 0; for (const l of rungs(one, W, [-9], 16)) { near = [...there, l]; if (go(24)) { out.push(l); ok = true; break; } if (++tries > 8) break; }
        if (!ok) { const d = doorway(one, W, [-9]); if (d) { doors.push(d); ok = true; } }
        if (!ok) lost.push([x, y, z]);
      }
      if (lost.length) shut.push({ ...c, spots: lost });
      continue;
    }
    const mine = [], still = () => (left = left.filter((p) => !F.state(p))), put = (l) => { near = [...old(l.x, l.z), ...mine, l]; const r = search(F, w, l.p, 24); if (r.path) { mine.push(l); out.push(l); open(l.p); } return !!r.path; };
    let left = c.cells.filter((p) => !F.state(p)), lost = 0;
    near = [...old(c.x, c.z), ...out.filter((l) => Math.hypot(l.x - c.x, l.z - c.z) < 60)];
    while (left.length && lost < 12) {
      const b = basin(left);
      if (mine.length || turn) { const r = search(F, w, b[0], 160); if (r.path) { open(b[0]); still(); continue; } }
      let ok = false, tries = 0; const bad = [];
      for (const l of rungs(F, W, b, 16)) { if (bad.some((m) => Math.hypot(m.x - l.x, m.z - l.z) < 0.7)) continue; if (put(l)) { ok = true; break; } bad.push(l); if (++tries > 8) break; }
      if (!ok) { const d = doorway(F, W, b); if (d) { doors.push(d); open(d.p); ok = true; } }
      if (!ok) { lost++; for (const p of b) F.mark(p, 4); }
      still();
    }
    if (lost) { for (const p of c.cells) if (F.state(p) === 4) F.mark(p, 0); shut.push(c); }
    // A wide court gets more than one, about every 40 m.
    else if (Math.max(c.w, c.d) > 45) for (const q of rungs(F, W, c.cells.filter((_, i) => i % 3 === 0), 16)) if (!mine.some((m) => Math.hypot(m.x - q.x, m.z - q.z) < 38)) put(q);
  }
  writeFileSync(`${file}.ladders.${part}.json`, JSON.stringify({ out: out.map(({ x, z, y0, y1, yaw }) => ({ x, z, y0, y1, yaw })), doors: doors.map(({ x, y, z, yaw, x1, z1 }) => ({ x, y, z, yaw, x1, z1 })), shut: shut.map(({ cells, ...c }) => c) }));
  console.log(`ladders ${part}: ${out.length} put up, ${doors.length} doors, ${shut.length} places still closed, ${sec()} s`);
}

if (phase === 'boats') {
  // All water with a shore, in squares of 160 m: every boat is called there, rammed into the nearest wall, left, boarded again and driven away.
  const [per = 2, seed = 1, only = '', box = ''] = more, s = await boot({ radius: 350, settings: { life: 0 }, save: { xp: 1e6 } }), { world: W, garage: G, player: P, game } = s, S = 160, B = box ? box.split(',').map(Number) : [SPAN[0], SPAN[2], 2700, SPAN[3]], tiles = [], bad = [], sum = {}, note = (id, k, v = 1) => { sum[id] ??= {}; sum[id][k] = (sum[id][k] ?? 0) + v; };
  for (let j = 0, z = B[1]; z < B[3]; z += S, j++) { const row = []; for (let x = B[0]; x < B[2]; x += S) { let wet = 0, dry = 0; for (let v = 0; v < S; v += 8) for (let u = 0; u < S; u += 8) if (W.inPlay(x + u, z + v)) W.surface(x + u, z + v).water ? wet++ : dry++; if (wet > 3 && dry) row.push([x, z]); } tiles.push(...(j % 2 ? row.reverse() : row)); }
  const LOT = 2, boats = only ? only.split('+') : ['boat', 'jetski', 'swan'];
  for (let k = await next(); k * LOT < tiles.length; k = await next()) for (const [x0, z0] of tiles.slice(k * LOT, (k + 1) * LOT)) {
    const rnd = dice(seed * 7919 + Math.round(x0 * 31 + z0)), cx = x0 + S / 2, cz = z0 + S / 2, spots = [];
    G.forget(); await load(s, cx, cz, 230); game.settled = true;
    for (let i = 0; i < 4000 && spots.length < per * 3; i++) { const x = x0 + rnd() * S, z = z0 + rnd() * S; if (!W.inPlay(x, z) || !W.surface(x, z).water || W.enclosed(x, z)) continue; let near = false; for (let a = 0; a < 12 && !near; a++) near = !W.surface(x + Math.cos(a * 0.5236) * 14, z + Math.sin(a * 0.5236) * 14).water || W.collision.blocked(x + Math.cos(a * 0.5236) * 7, z + Math.sin(a * 0.5236) * 7, 0, 1); if (near) spots.push([x, z]); }
    for (const [b, id] of boats.entries()) {
      const w = new Water(s, id, [x0 - 90, z0 - 90, x0 + S + 90, z0 + S + 90]);
      for (let i = b; i < spots.length; i += boats.length) {
        const [x, z] = spots[i], say = (what, more = '') => { note(id, what); bad.push({ id, what, from: [+x.toFixed(1), +z.toFixed(1)], at: G.current ? [+G.current.x.toFixed(1), +G.current.z.toFixed(1), +G.current.yaw.toFixed(2)] : null, more }); };
        keys(s); G.forget(); game.arrive(x, z, rnd() * 6.28); note(id, 'called');
        if (!G.summon(id)) { note(id, 'none came'); const a = w.near(x, z, 45); if (a >= 0) { const D = w.ways(a); let n = 0; for (const d of D) if (d < 1e8) n++; if (n * 2.25 > 1200) say('none came though there is water', `${(n * 2.25).toFixed(0)} m2`); } continue; }
        G.current.age = 1; s.run(0.2); ram(s, rnd);
        const o = off(s); note(id, `off onto ${o.on}`);
        if (!o.left) say('cannot get off'); else { if (o.on === 'water' && o.dry) say('into the water beside something dry', o.dry.map((v) => v.toFixed(1)).join()); s.run(0.3); const near = game.prompts.current?.label ?? ''; if (!/^Ride/.test(near)) say('no way back in', `${near} from ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`); G.mount(); }
        if (rnd() < 0.5) ram(s, rnd, 3);
        s.run(0.5); { const q = answers(s); note(id, 'asked'); if (q.go < 3) say('does not get going', `${q.go.toFixed(1)} m`); if (q.turn < 0.8) say('does not turn on the spot', q.turn.toFixed(2)); }
        // Away again, some 60 m by water or as far as this water goes.
        const v = G.current, a = w.near(v.x, v.z, 9); if (a < 0) { say('sits where no boat belongs'); continue; }
        const D = w.ways(a), far = []; for (let e = 0; e < D.length; e++) if (D[e] < 1e8 && D[e] > 45 && D[e] < 95) far.push(e);
        let to = -1; if (far.length) to = far[Math.floor(rnd() * far.length)]; else for (let e = 0, m = 0; e < D.length; e++) if (D[e] < 1e8 && D[e] > m) { m = D[e]; to = e; }
        if (to < 0) { note(id, 'in a tight spot'); continue; } // the grid is coarse: it answers, so it gets away
        let r = sail(s, w, w.ways(to), 1e9, id === 'swan' ? 110 : 70); note(id, 'driven'); note(id, 'seconds', r.t); note(id, 'eased', r.eased);
        if (!r.ok) { // between a dock and a moored boat the grid is too coarse to see the gap: once more with a fine one
          const c = G.current, f = new Water(s, id, [c.x - 45, c.z - 45, c.x + 45, c.z + 45], 0.5), D2 = f.ways(f.near(c.x, c.z, 3)), l = []; for (let e = 0; e < D2.length; e++) if (D2[e] > 25 && D2[e] < 40) l.push(e);
          if (l.length) { r = sail(s, f, f.ways(l[Math.floor(rnd() * l.length)]), 1e9, 70); if (r.ok) note(id, 'on the second try'); }
        }
        if (!r.ok) say('did not get away', `${r.left.toFixed(0)} m left of ${D[to].toFixed(0)}, still for ${r.still.toFixed(1)} s, to ${w.x(to).toFixed(1)}, ${w.z(to).toFixed(1)}`); else if (r.still > 3.5) say('stood still for long', `${r.still.toFixed(1)} s`);
      }
    }
  }
  writeFileSync(`${file}.boats.${part}.json`, JSON.stringify({ sum, bad }));
  console.log(`boats ${part}: ${Object.entries(sum).map(([k, v]) => `${k} ${v.driven ?? 0} of ${v.called}`).join(', ')} driven, ${bad.length} remarks, ${sec()} s`);
}

if (phase === 'boatsum' || phase === 'drivesum') {
  const J = Array.from({ length: parts }, (_, i) => JSON.parse(readFileSync(`${file}.${phase.slice(0, -3) === 'boat' ? 'boats' : 'drive'}.${i}.json`))), all = {}, bad = J.flatMap((j) => j.bad);
  for (const j of J) for (const [id, v] of Object.entries(j.sum)) for (const [k, n] of Object.entries(v)) { all[id] ??= {}; all[id][k] = (all[id][k] ?? 0) + n; }
  for (const [id, v] of Object.entries(all)) console.log(`${id}: ${Object.entries(v).map(([k, n]) => `${k} ${Math.round(n)}`).join(', ')}`);
  const kinds = {}; for (const b of bad) (kinds[b.what] ??= []).push(b);
  for (const [k, l] of Object.entries(kinds)) { console.log(`${l.length} x ${k}`); for (const b of l.slice(0, 12)) console.log(`   ${b.id} from ${b.from.join(', ')} at ${b.at?.join(', ')} ${b.more}`); }
}

if (phase === 'drive') {
  // Land vehicles and aircraft at random places all over the map: on streets, in alleys, yards and parks, on roofs.
  const [want = 200, seed = 1, only = ''] = more, s = await boot({ radius: 350, settings: { life: 0 }, save: { xp: 1e6, door: true } }), { world: W, garage: G, player: P, game } = s, rnd = dice(seed * 1009 + part), bad = [], sum = {}, spots = [], ids = only ? only.split('+') : [...WHEELS, 'heli', 'lcar'], note = (id, k, v = 1) => { sum[id] ??= {}; sum[id][k] = (sum[id][k] ?? 0) + v; };
  const [a0, a1, b0, b1] = SPAN; while (spots.length < want) { const x = a0 + rnd() * (a1 - a0), z = b0 + ((part + rnd()) / parts) * (b1 - b0), q = W.surface(x, z); if (W.inPlay(x, z) && !q.water && q.cls) spots.push([x, z]); }
  spots.sort((p, q) => Math.floor(p[1] / 200) - Math.floor(q[1] / 200) || p[0] - q[0]);
  for (const [i, [x, z]] of spots.entries()) {
    const id = ids[i % ids.length], air = WINGS.includes(id);
    keys(s); G.forget(); await load(s, x, z, 130); game.settled = true;
    const up = W.floor(x, z, 1e4), roof = up.kind === 'roof', y = roof && rnd() < 0.5 ? up.y : W.floor(x, z, W.surface(x, z).y + 0.6).y, say = (what, more = '') => { note(id, what); bad.push({ id, what, from: [+x.toFixed(1), +z.toFixed(1), +y.toFixed(1)], at: G.current ? [G.current.x, G.current.z, G.current.y, G.current.yaw].map((v) => +v.toFixed(2)) : null, more }); };
    if (W.collision.blocked(x, z, y + 0.2, y + 1.7) || W.enclosed(x, z)) { note(id, 'inside something'); continue; }
    game.arrive(x, z, rnd() * 6.28); P.y = y; P.grounded = true; note(id, 'called');
    if (!G.summon(id)) { note(id, 'none came'); continue; }
    G.current.age = 1; s.run(0.2);
    if (air) { keys(s, 'Space'); s.run(1 + rnd() * 3); rush(s, rnd, 2 + rnd() * 3); for (let t = 0; t < 40 && G.flying; t += 0.5) { keys(s, 'KeyC'); s.run(0.5); } keys(s); if (G.flying) { say('does not come down'); continue; } } else rush(s, rnd, 3 + rnd() * 3);
    { let calm = 0; s.run(8, () => !G.current || !G.riding || (calm = G.current.grounded && Math.abs(G.current.speed) < 1 ? calm + 1 : 0) > 40); }
    if (!G.riding) { note(id, 'sank'); continue; }
    if (!G.leave()) say('cannot get off', s.said.at(-1)); else { s.run(0.3); if (W.collision.blocked(P.x, P.z, P.y + 0.6, P.y + 1.6)) say('gets off into something', `${P.x.toFixed(1)}, ${P.z.toFixed(1)}, ${P.y.toFixed(1)}`); if (!G.current) { note(id, 'gone'); continue; } if (Math.hypot(G.current.x - P.x, G.current.z - P.z) > 9) { note(id, 'fell far from it'); continue; } G.mount(); }
    if (air) { keys(s, 'Space'); s.run(2.5); keys(s); if (!G.flying) say('does not take off again'); continue; }
    const b = budge(s); if (b === null) say('does not budge'); else note(id, 'seconds to budge', b);
    if (!G.riding) { note(id, 'sank'); continue; }
    const r = home(s, rnd); if (r.shut) { note(id, 'in a yard'); if (G.current.def.r > 0.8) say('no way out for something this wide'); continue; }
    note(id, 'driven'); note(id, 'seconds', r.t); note(id, 'eased', r.eased);
    if (!r.ok) say('did not get away', `still for ${r.still.toFixed(1)} s`);
  }
  writeFileSync(`${file}.drive.${part}.json`, JSON.stringify({ sum, bad }));
  console.log(`drive ${part}: ${spots.length} spots, ${bad.length} remarks, ${sec()} s`);
}

if (phase === 'keep') {
  // All ladders into one small file of the map data: x, z, y0, y1 in centimetres, yaw in ten-thousandths.
  const J = Array.from({ length: parts }, (_, i) => JSON.parse(readFileSync(`${file}.ladders.${i}.json`))), old = more[0] === 'add' && existsSync(`${process.env.SIM_ROOT}/public/data/ladders.bin`) ? (await import('../../src/world/format')).parsePack : null, L = J.flatMap((j) => j.out), Q = J.flatMap((j) => j.doors);
  if (old) { const { gunzipSync } = await import('node:zlib'), b = gunzipSync(readFileSync(`${process.env.SIM_ROOT}/public/data/ladders.bin`)), { a } = old(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); for (let i = 0; i < a.yaw.length; i++) L.push({ x: a.xz[i * 2] / 100, z: a.xz[i * 2 + 1] / 100, y0: a.y[i * 2] / 100, y1: a.y[i * 2 + 1] / 100, yaw: a.yaw[i] / 1e4 }); for (let i = 0; i < a.stair.length; i += 2) { const o = i * 2; Q.push({ x: a.door[o] / 100, z: a.door[o + 1] / 100, x1: a.door[o + 2] / 100, z1: a.door[o + 3] / 100, y: a.stair[i] / 100, yaw: a.stair[i + 1] / 1e4 }); } }
  // --drop x,z,r+x,z,r  takes out what stands around these points.
  const gone = String(more[1] ?? '').split('+').filter(Boolean).map((e) => e.split(',').map(Number)); for (const l of [L, Q]) for (let i = l.length - 1; i >= 0; i--) if (gone.some(([x, z, r]) => Math.hypot(l[i].x - x, l[i].z - z) < r)) l.splice(i, 1);
  L.sort((a, b) => Math.floor(a.z / 256) - Math.floor(b.z / 256) || a.x - b.x || a.z - b.z);
  const cm = (v) => Math.round(v * 100), turn = (v) => Math.round(Math.atan2(Math.sin(v), Math.cos(v)) * 1e4);
  const A = { door: ['i4', Int32Array.from(Q.flatMap((d) => [cm(d.x), cm(d.z), cm(d.x1), cm(d.z1)]))], stair: ['i2', Int16Array.from(Q.flatMap((d) => [cm(d.y), turn(d.yaw)]))], xz: ['i4', Int32Array.from(L.flatMap((l) => [Math.round(l.x * 100), Math.round(l.z * 100)]))], y: ['i2', Int16Array.from(L.flatMap((l) => [Math.round(l.y0 * 100), Math.round(l.y1 * 100)]))], yaw: ['i2', Int16Array.from(L.map((l) => turn(l.yaw)))] }, head = {}, body = [];
  let off = 0; for (const [k, [t, a]] of Object.entries(A)) { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - (b.length % 4)) % 4; head[k] = [t, off, a.length]; body.push(b, Buffer.alloc(pad)); off += b.length + pad; }
  let j = JSON.stringify({ a: head, m: {} }); j += ' '.repeat((4 - (j.length % 4)) % 4); const h = Buffer.alloc(8); h.write('CHI1'); h.writeUInt32LE(j.length, 4);
  const z = gzipSync(Buffer.concat([h, Buffer.from(j), ...body]), { level: 9 }); writeFileSync(`${process.env.SIM_ROOT}/public/data/ladders.bin`, z);
  const shut = J.flatMap((e) => e.shut); writeFileSync(`${file}.shut.json`, JSON.stringify(shut));
  const H = L.map((l) => l.y1 - l.y0).sort((a, b) => a - b); console.log(`${L.length} ladders and ${Q.length} doors in public/data/ladders.bin (${(z.length / 1024).toFixed(1)} KB), ${H[0]?.toFixed(1)} to ${H.at(-1)?.toFixed(1)} m, half of them under ${H[H.length >> 1]?.toFixed(1)} m; ${shut.length} places are still closed`);
}

if (phase === 'walk') {
  // Places that are said to lead to the street: does the real player get there, without standing still for long?
  const s = await boot({ radius: 350, settings: { life: 0 }, time: process.env.SIM_TIME || undefined }), F = whole(), w = new Walker(s), [want = 300, seed = 1] = more, rnd = dice(seed * 100 + part), [r0, r1] = strip(part), bad = [], spots = [];
  while (spots.length < want) { const i = Math.floor(rnd() * NX), j = Math.floor(((r0 + rnd() * (r1 - r0)) * T) / CELL), a = j * NX + i; if (j >= NZ) continue; const l = [...F.all(a)].filter((p) => F.state(p) === 1 && (F.flags(p) & (REAL | PLAY)) === (REAL | PLAY) && !(F.flags(p) & STREET)); if (l.length) { const p = l[Math.floor(rnd() * l.length)]; if (!(F.flags(p) & WET) || rnd() < 0.12) spots.push(p); } }
  const tile = (p) => [Math.floor((F.z(F.at(p)) - Z0) / T), Math.floor((F.x(F.at(p)) - X0) / T)]; spots.sort((a, b) => { const [i, j] = tile(a), [k, l] = tile(b); return i - k || (i % 2 ? l - j : j - l); });
  let at = [1e9, 1e9], time = 0, helped = 0;
  for (const p of spots) {
    const x = F.x(F.at(p)), z = F.z(F.at(p));
    if (Math.hypot(x - at[0], z - at[1]) > 40) { await load(s, x, z, 150); at = [x, z]; }
    const r = follow(F, w, p, 90);
    time += r.t;
    if (r.ok) continue;
    const [hx, hy, hz] = r.at, f = s.world.floor(hx, hz, hy + 0.1), on0 = `${f.kind} ${f.y.toFixed(2)}${f.prism ? ` of ${f.prism.style} from ${f.prism.z0.toFixed(1)} to ${f.prism.z1.toFixed(1)}` : ''}`;
    // At a loss at a corner: the player looks for a way on from exactly there, ten metres further along it, or for any way to a street, such as a ladder.
    let on = search(F, w, r.here, 400, (q) => F.state(q) === 1 && F.steps(q) < Math.max(3, r.left - 20), r.at, true);
    if (!on.path) { const [u, , v] = r.at, S = 260; await load(s, u, v, 180); at = [u, v]; const G = new Field(Math.floor(u - S / 2), Math.floor(v - S / 2), S / CELL, S / CELL); G.tile(s.world, G.x0, G.z0, S); G.done(); G.spread(G.streets()); on = search(G, w, 0, 6000, undefined, r.at); }
    if (on.path) helped++; else bad.push({ x, z, y: F.height(p), ends: r.at.map((v) => +v.toFixed(2)), left: r.left, on: on0, tried: on.tried, all: !!on.all });
  }
  writeFileSync(`${file}.walk.${part}.json`, JSON.stringify({ n: spots.length, time, helped, bad }));
  console.log(`walk ${part}: ${spots.length} players, ${helped} had to look for the way for a moment, ${bad.length} do not get on, ${(time / spots.length).toFixed(1)} s each on the way, ${sec()} s`);
}

if (phase === 'sum') {
  const F = whole(), { all, left, list } = JSON.parse(readFileSync(`${file}.pieces.json`)), J = Array.from({ length: parts }, (_, i) => JSON.parse(readFileSync(`${file}.try.${i}.json`))), G = Array.from({ length: parts }, (_, i) => `${file}.gaps.${i}.json`).filter((f) => existsSync(f)).map((f) => JSON.parse(readFileSync(f))), closed = [...J.flatMap((j) => j.closed), ...strings(G.flatMap((j) => j.closed))].sort((a, b) => b.m2 - a.m2), how = {}; for (const j of J) for (const [k, v] of Object.entries(j.how)) how[k] = (how[k] ?? 0) + v;
  const pens = closed.filter((c) => c.pen), beyond = closed.filter((c) => !c.pen && c.out), rest = closed.filter((c) => !c.pen && !c.out), kinds = [['100 m2 and more', 100, 1e9], ['10 to 100', 10, 100], ['2 to 10', 2, 10], ['under 2', 0, 2]];
  console.log(`${list.length} pieces tried: ${Object.entries(how).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v} ${k}`).join(', ')}`);
  if (G.length) { const t = (k) => G.reduce((n, j) => n + j.sum[k], 0), by = {}; for (const j of G) for (const [k, v] of Object.entries(j.how)) by[k] = (by[k] ?? 0) + v; console.log(`${t('slots')} spots in gaps hardly wider than a person, ${t('tried')} searches: ${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v} ${k}`).join(', ')}; ${closed.filter((c) => c.gap).length} of these gaps have no way out`); }
  console.log(`${closed.length} places without a way out: ${pens.length} in enclosures, ${beyond.length} beyond the edge of the map, where one is brought back,  ${rest.length} elsewhere (${kinds.map(([n, a, b]) => `${rest.filter((c) => c.m2 >= a && c.m2 < b).length} of ${n}`).join(', ')}), ${rest.reduce((a, c) => a + c.m2, 0).toFixed(0)} m2`);
  for (const c of rest.slice(0, 30)) console.log(`  ${c.m2} m2 at (${c.x}, ${c.z}) y ${c.y}${c.wet ? ' water' : ''}${c.under ? ' under something' : ''}${c.sure ? '' : ' (not all tried)'}`);
  writeFileSync(`${file}.json`, JSON.stringify({ all, left, pieces: list.length, how, sealed: J.reduce((n, j) => n + j.sealed, 0), closed, slow: J.flatMap((j) => j.slow) }));
  // Picture, two metres to a pixel.
  const K = 4, W = NX / K, H = NZ / K, img = new Uint8Array(W * H * 3);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let wet = 0, street = 0, any = 0, hi = 0; for (let v = 0; v < K; v++) for (let u = 0; u < K; u++) { const a = (j * K + v) * NX + i * K + u; if (F.top[a] === VOID || !(F.bits[a] & PLAY)) continue; any++; if (F.bits[a] & WET) wet++; if (F.bits[a] & STREET) street++; if (F.top[a] > 900) hi++; } img.set(!any ? [20, 20, 24] : wet > 7 ? [90, 150, 190] : street > 4 ? [150, 150, 156] : hi > 7 ? [110, 95, 85] : [140, 175, 120], (j * W + i) * 3); }
  const dot = (x, z, r, c) => { const u = Math.round((x - X0) / CELL / K), v = Math.round((z - Z0) / CELL / K); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1 && u + i >= 0 && v + j >= 0 && u + i < W && v + j < H) img.set(c, ((v + j) * W + u + i) * 3); };
  for (const c of closed) dot(c.x, c.z, Math.max(3, Math.min(14, Math.round(Math.sqrt(c.m2) / 3))), c.pen ? [250, 210, 60] : [255, 40, 40]);
  png(`${file}.png`, W, H, img); console.log(`${file}.png ${W}x${H}`);
}
process.exit(0);
