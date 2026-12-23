// The rules of fishing without graphics: the table, the odds, the golden fish, three bots, and the log.
// Needs no browser and no server: the game's own modules are loaded through Vite.
const path = require('path');
const { suite } = require('./lib.cjs');
const ROOT = path.resolve(__dirname, '../..'), DT = 1 / 60;

/** Repeatable dice. */
const dice = (seed) => { let q = seed >>> 0 || 1; return () => { q = (q + 0x6d2b79f5) | 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pct = (v) => `${(100 * v).toFixed(0)}%`, sum = (l) => l.reduce((a, b) => a + b, 0), mean = (l) => sum(l) / Math.max(1, l.length);

/** How three people play. Seconds to strike (middle, spread), share of bites they miss by looking elsewhere, how often
 *  they jump at a nibble, when they let go and pull again (share of what the line stands), how late they see it, how
 *  often per second and how long their attention wanders, how often they lean the right way and give line to a jump,
 *  how often they cast beside a sign, how often beside the shadow of a fish (measured with aiming players on the open
 *  water of the test further down), and how long they take between casts. */
const BOTS = {
  careless: { react: [0.8, 0.38], away: 0.1, early: 0.3, hi: 99, lo: 99, lag: 0.6, lapse: 0, nap: 0, lean: 0, leanLag: 9, jump: 0, sign: 0.12, seen: 0.03, idle: 3 },
  average: { react: [0.62, 0.23], away: 0.13, early: 0.12, hi: 0.95, lo: 0.42, lag: 0.38, lapse: 0.17, nap: 0.9, lean: 0.55, leanLag: 0.8, jump: 0.6, sign: 0.45, seen: 0.1, idle: 3 },
  good: { react: [0.42, 0.1], away: 0.05, early: 0.02, hi: 0.87, lo: 0.5, lag: 0.26, lapse: 0.05, nap: 0.7, lean: 0.9, leanLag: 0.45, jump: 0.94, sign: 0.75, seen: 0.16, idle: 3.2 },
};

(async () => {
  const t = suite('fishing-odds'), t0 = Date.now(), { createServer } = await import('vite');
  const s = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] }, cacheDir: path.join(ROOT, 'node_modules/.vite-odds') });
  const load = (f) => s.ssrLoadModule(`/src/landmarks/fishing/${f}.ts`), [K, O, A, L, F, W] = [await load('kinds'), await load('odds'), await load('angler'), await load('log'), await load('forms'), await load('water')];
  const DAY = { water: 'lake', month: 6.5, hour: 'day', gilded: false, rain: 0, snow: 0, cloud: 0.2, wind: 3, white: false };

  /** One bot at one place. `on` puts a certain fish on every hook. */
  function play(who, { env = DAY, rod = 'spin', casts = 1, rnd, on = null, past = { casts: 0, kinds: {} } }) {
    const B = BOTS[who], r = K.rod(rod), a = new A.Angler({ env: () => env, rod: () => r, past, rnd, reach: () => [2, 60], sign: () => (rnd() < B.sign ? 1 : 0), seen: () => shown, free: () => true });
    const out = { casts: 0, bites: 0, landed: [], fights: [], time: 0, lost: {} };
    let shown = null;
    let hold = false, lean = 0, idle = 0, want = 0, react = 0, jab = 0, nap = 0, leap = 0, side = 0, seen = [];
    while (out.casts < casts || a.phase !== 'ready') {
      out.time += DT;
      if (a.phase !== 'fight') { seen = []; side = nap = leap = 0; lean = 0; }
      if (a.phase === 'ready') { hold = (idle += DT) > B.idle; if (hold) want = 0.35 + 0.6 * rnd(); } else if (a.phase === 'load') { idle = 0; if (a.power >= want || a.t > 1.4) hold = false; } else if (a.phase === 'wait') {
        if (on && a.plan && a.plan.what.kind !== on.kind) { a.plan.what = { junk: null, ...O.sizeOf(on.kind, rnd), ...on }; a.plan.window = on.kind.window * r.feel; }
        if (a.biting) { react ||= Math.max(0.17, B.react[0] + B.react[1] * O.bell(rnd)) + (rnd() < B.away ? 0.9 : 0); hold = a.t - a.plan.at > react; } else { react = 0; hold = jab > 0; jab -= DT; }
      } else if (a.phase === 'fight') {
        react = 0;
        seen.push([a.tension, a.fish.dir, a.fish.move.name, a.limit]);
        const ago = (sec) => seen[Math.max(0, seen.length - 1 - Math.round(sec / DT))], n = ago(B.lag), m = ago(B.leanLag);
        if (B.hi > 9) hold = true; else if (nap <= 0) { leap = n[2] !== 'jump' ? 0 : leap || (rnd() < B.jump ? 1 : 2); if (leap === 1 || n[0] > n[3] - 1 + B.hi) hold = false; else if (n[0] < Math.min(B.lo, n[3] - 0.32)) hold = true; }
        if (nap > 0) nap -= DT; else if (rnd() < B.lapse * DT) nap = B.nap;
        if (B.lean && m[1] !== side) { side = m[1]; lean = rnd() < B.lean ? -side : 0; }
        if (B.lean && m[2] === 'sulk' && rnd() < B.lean * 0.1) lean = 1;
      } else hold = false;
      const age = a.fish?.age ?? 0;
      a.step(DT, { hold, lean });
      for (const c of a.cues) {
        if (c === 'cast') { out.casts++; past.casts++; } else if (c === 'plop') shown = !on && rnd() < B.seen ? O.passer(env, r, rnd) : null; else if (c === 'bite') out.bites++; else if (c === 'nibble' && rnd() < B.early) jab = 0.1; else if (c === 'land') { out.landed.push(a.got); out.fights.push(age); if (a.got.kind) past.kinds[a.got.kind.id] = 1; } else if (['late', 'early', 'snap', 'free'].includes(c)) out.lost[c] = (out.lost[c] ?? 0) + 1;
      }
      a.cues.length = 0;
      if (out.time > casts * 220) break;
    }
    return out;
  }

  // ------------------------------------------------------------------ the table --
  const fish = K.KINDS.filter((q) => !q.turtle);
  t.ok(fish.length >= 20 && new Set(K.ALL.map((q) => q.id)).size === K.ALL.length, `${fish.length} fish, ${K.KINDS.length - fish.length} turtles, ${K.JUNK.length} bits of junk and one more`);
  t.ok(K.ALL.every((q) => q.in.length === 5 && q.months.length === 12 && q.hours.length === 4 && [...q.months, ...q.hours].every((v) => v >= 0 && v <= 9) && q.len[0] < q.len[1] && q.len[1] < q.len[2] && q.lb > 0 && q.xp > 0 && q.window >= 0.8 && q.hint), 'every row of the table is complete');
  t.ok(K.ALL.every((q) => (q.turtle ? F.SHELLS : F.FORMS)[q.id]), 'every kind has a drawing');
  const best = new Map(), months = Array.from({ length: 12 }, () => ({}));
  for (const water of K.WATERS) for (let m = 0; m < 12; m++) for (const hour of K.HOURS) for (const [q, v] of O.table({ ...DAY, water, month: m + 0.5, hour })) { if (v > (best.get(q)?.[0] ?? 0)) best.set(q, [v, `${water}, ${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m]}, ${hour}`]); if (v > 0.01) (months[m][water] ??= new Set()).add(q.id); }
  t.ok(K.KINDS.every((q) => (best.get(q)?.[0] ?? 0) > 1 / 1500), `every kind bites somewhere, sometime; rarest at their best: ${[...best].sort((a, b) => a[1][0] - b[1][0]).slice(0, 4).map(([q, [v, w]]) => `${q.name} 1 in ${Math.round(1 / v)} (${w})`).join('; ')}`);
  t.ok(months.every((m) => K.WATERS.every((w) => m[w]?.size >= 5)), `at least five kinds in every water in every month (fewest: ${Math.min(...months.flatMap((m) => K.WATERS.map((w) => m[w].size)))})`);

  // -------------------------------------------------- 50,000 casts per water and season --
  const N = 50000, rnd = dice(11), HOURS = [['dawn', 1], ['day', 4], ['dusk', 1.6], ['night', 2]], hourOf = () => { let u = rnd() * 8.6; for (const [h, w] of HOURS) if ((u -= w) <= 0) return h; return 'day'; };
  const SEASONS = [['winter', 0.6], ['spring', 3.9], ['summer', 6.7], ['fall', 9.6]], every = Object.fromEntries(K.KINDS.map((q) => [q.id, 1])), seen = {}, hauls = [], waits = [];
  let gold = 0, junk = 0, worst = 0;
  for (const water of K.WATERS) for (const [season, month] of SEASONS) {
    const haul = {};
    for (let i = 0; i < N; i++) {
      // One cast in ten lands beside a fish that shows, the others anywhere the spinning rod reaches.
      const e = { ...DAY, water, month: month + (rnd() - 0.5) * 2, hour: hourOf(), wind: 1 + 7 * rnd(), rain: rnd() < 0.12 ? 0.5 : 0, cloud: rnd() }, r = K.RODS[1], c = (rnd() < 0.085 && O.passer(e, r, rnd)) || O.draw(e, r, { casts: 0, kinds: {} }, rnd, rnd() < 0.45 ? 1 : 0, O.deep(3.5 + (r.cast - 3.5) * (0.35 + 0.6 * rnd()))), id = c.kind?.id ?? 'junk';
      haul[id] = (haul[id] ?? 0) + 1;
      if (c.kind === K.GOLDEN) gold++; else if (!c.kind) junk++; else if (c.len < c.kind.len[0] - 0.01 || c.len > c.kind.len[2] + 0.01) worst++;
      if (i % 10 === 0) waits.push(O.patience(e, K.RODS[1], rnd, i % 20 ? 0 : 1));
    }
    for (const id in haul) seen[id] = (seen[id] ?? 0) + haul[id];
    hauls.push([water, season, haul]);
    if (month < 1 || (month > 6 && month < 7)) console.log(`     ${`${water}, ${season}`.padEnd(15)} ${Object.entries(haul).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([id, n]) => `${id} ${(100 * n / N).toFixed(0)}%`).join(', ')}, ${Object.keys(haul).length - 1} kinds`);
  }
  const total = N * 20;
  t.ok(K.KINDS.every((q) => seen[q.id] > 0), `${total.toLocaleString('en-US')} casts brought up all ${K.KINDS.length} kinds; fewest: ${K.KINDS.map((q) => [q.id, seen[q.id] ?? 0]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(([a, b]) => `${a} ${b}`).join(', ')}`);
  t.ok(worst === 0 && junk / total > 0.02 && junk / total < 0.08, `sizes stay inside the table, ${(100 * junk / total).toFixed(1)}% junk`);
  waits.sort((a, b) => a - b);
  const usual = waits.filter((w) => w >= 4 && w <= 15).length / waits.length;
  t.ok(usual > 0.72 && waits.at(-1) <= 25, `a bite takes 4 to 15 s in ${pct(usual)} of casts, ${waits[waits.length >> 1].toFixed(1)} s in the middle, never more than ${waits.at(-1).toFixed(0)} s`);

  // ------------------------------------------------ farther out, and fish that show --
  { const big = (dist) => mean(K.WATERS.flatMap((water) => [0.6, 3.9, 6.7, 9.6].map((month) => sum(O.table({ ...DAY, water, month }, K.RODS[1], 0, O.deep(dist)).filter(([q]) => q.lb >= 2).map((p) => p[1]))))), [a, b, c] = [5, 15, 25].map(big);
    t.ok(b > 2 * a && c > 1.4 * b && c < 0.25, `bigger fish keep farther out: over 2 pounds are ${(100 * a).toFixed(1)}% of bites 5 m out, ${(100 * b).toFixed(1)}% at 15 m, ${(100 * c).toFixed(1)}% at 25 m`); }
  { const rows = K.WATERS.map((water) => { let big = 0, short = 0, n = 0; for (let i = 0; i < 1500; i++) { const c = O.passer({ ...DAY, water, month: rnd() * 12, hour: hourOf() }, K.RODS[1], rnd); if (!c) continue; n++; if (c.kind.xp >= 15) big++; if (c.len < 8 || c.kind.turtle || c.kind === K.GOLDEN) short++; } return [water, big / n, n / 1500, short]; });
    t.ok(rows.every((r) => r[1] > 0.2 && r[1] < 0.7 && r[2] > 0.75 && !r[3]), `a shadow is a fish worth the cast in ${rows.map(([w, v]) => `${pct(v)} (${w})`).join(', ')}`); }
  { // the signs on open water, for three hours: how many shadows, whether they stay within reach, and how they answer
    const open = { surface: () => ({ water: true, y: 0 }), floor: () => ({ kind: 'water', y: 0 }) }, S = new W.Shoal(open, dice(21)), seen = new Set(), leaps = []; S.who = () => O.passer(DAY, K.RODS[1], rnd); S.onLeap = (x, z, s) => { if (s) leaps.push(s); }; S.clear();
    let two = 0, off = 0, n = 0, first = 0;
    for (let i = 0; i < 3 * 3600 * 30; i++) { S.update(1 / 30, 0, 0, 0, 2, 20, 0); const l = S.spots.filter((q) => q.who); if (l.length > 1) two++; for (const q of l) { seen.add(q.who); first ||= i / 30; n++; const d = Math.hypot(q.x, q.z); if (d < 2.5 || d > 20.5) off++; } }
    const per = seen.size / 3; t.ok(per > 20 && per < 36 && !two && off / n < 0.03 && first < 20 && leaps.length > per * 0.6, `a shadow comes ${per.toFixed(0)} times an hour, one at a time, the first after ${first.toFixed(0)} s, and ${pct(leaps.length / seen.size)} of them jump`);
    const one = () => { S.clear(); let q; for (let i = 0; i < 9000 && !(q = S.spots.find((e) => e.who)); i++) S.update(1 / 30, 0, 0, 0, 2, 20, 0); for (let i = 0; i < 45; i++) S.update(1 / 30, 0, 0, 0, 2, 20, 0); return q; }; let near = 0, gone = 0, taken = 0;
    for (let i = 0; i < 40; i++) { let q = one(); const x = q.x + 4, z = q.z; for (let j = 0; j < 3; j++) { S.lure(x, z); for (let k = 0; k < 60; k++) S.update(1 / 30, 0, 0, 0, 2, 20, 0); } if (S.at(x, z) === q.who || Math.hypot(q.x - x, q.z - z) < 2) near++; S.scare(q.x + 1, q.z); for (let k = 0; k < 60; k++) S.update(1 / 30, 0, 0, 0, 2, 20, 0); if (!S.spots.includes(q)) gone++; q = one(); if (S.take(q.who) === q && !S.spots.includes(q)) taken++; }
    t.ok(near > 34 && gone === 40 && taken === 40, `a twitch brings ${near} of 40 over from 4 m away, too many scare them off`); }

  // -------------------------------------------------------------- the golden fish --
  const life = (casts, rod, light) => { let p = 0, top = 0; for (let i = 0; i < casts; i++) { const hour = light ? 'dawn' : hourOf(), kinds = {}, n = Math.min(26, Math.round(3 + 15 * (1 - Math.exp(-i / 260)))); for (let j = 0; j < n; j++) kinds[K.KINDS[j].id] = 1; const c = O.goldenChance({ ...DAY, hour, gilded: light || ((hour === 'dawn' || hour === 'dusk') && rnd() < 0.55), wind: light ? 1 : 1 + rnd() * 7 }, K.rod(rod), { casts: i, kinds }); p += c; top = Math.max(top, c); } return [casts / p, 1 / top]; };
  const [ordinary] = life(700, 'spin'), [keen, peak] = life(3000, 'gold', true);
  t.ok(ordinary > 340 && ordinary < 460, `the golden fish comes to an ordinary player once in ${ordinary.toFixed(0)} casts over the first 700`);
  t.ok(peak >= 99.9 && keen < 200, `at best once in ${peak.toFixed(0)}, for someone who does everything right once in ${keen.toFixed(0)}`);
  t.ok(gold / total > 1 / 1100 && gold / total < 1 / 550, `a stranger with no log meets it once in ${(total / gold).toFixed(0)}`);

  // --------------------------------------------------------------------- the bots --
  // Landed after the bite. Ordinary fish count as often as they bite over a year, big ones all the same.
  const share = {}, per = {}, runs = 90, result = {};
  for (const [, , h] of hauls) for (const id in h) share[id] = (share[id] ?? 0) + h[id];
  for (const who in BOTS) {
    let a = 0, w = 0, big = 0, n = 0;
    per[who] = {};
    for (const q of K.ALL) {
      const r = play(who, { rnd: dice(q.id.length * 991 + 17), casts: runs, on: { kind: q }, past: { casts: A.GREEN, kinds: {} } }), v = r.landed.length / Math.max(1, r.bites);
      per[who][q.id] = { land: r.landed.length / r.casts, time: r.time / r.casts, fight: mean(r.fights), v };
      if (q === K.GOLDEN) continue;
      if (q.lb < 7) { a += v * share[q.id]; w += share[q.id]; } else { big += v; n++; }
      if (['carp', 'catfish', 'laker', 'brown', 'steelhead'].includes(q.id)) { const g = play(who, { rnd: dice(q.id.length * 77 + 3), casts: runs, on: { kind: q, len: q.len[1] * (10 / q.lb) ** (1 / 3.1), lb: 10 }, past: { casts: A.GREEN, kinds: {} } }); big += g.landed.length / Math.max(1, g.bites); n++; }
    }
    result[who] = [a / w, big / n, per[who].golden.v];
  }
  const C = result.careless, M = result.average, G = result.good, line = (r) => `${pct(r[0])} of ordinary fish, ${pct(r[1])} of big ones, ${pct(r[2])} of golden ones`;
  t.ok(C[0] > 0.36 && C[0] < 0.55 && C[1] > 0.01 && C[1] < 0.1, `careless bot lands ${line(C)}`);
  t.ok(M[0] > 0.62 && M[0] < 0.78 && M[1] > 0.26 && M[1] < 0.44, `average bot lands ${line(M)}`);
  t.ok(G[0] > 0.84 && G[0] < 0.96 && G[1] > 0.62 && G[1] < 0.8, `good bot lands ${line(G)}`);
  t.ok(M[2] < M[1] && G[2] < 0.9 && G[2] > 0.5 && C[2] < 0.05, 'the golden fish fights hardest, but fairly');
  const small = K.KINDS.filter((q) => q.lb < 0.5 && !q.turtle).map((q) => per.good[q.id].fight), long = K.KINDS.filter((q) => q.lb > 12).map((q) => per.good[q.id].fight);
  t.ok(mean(small) > 3 && mean(small) < 7 && Math.max(...long) > 25 && Math.max(...long) < 75, `small fish take ${Math.min(...small).toFixed(1)} to ${Math.max(...small).toFixed(1)} s, the heaviest ${Math.max(...long).toFixed(0)} s`);

  // --------------------------------------------------------------------- XP an hour --
  const hourly = (who) => hauls.map(([water, season, h]) => { let xp = 0, time = 0; for (const id in h) { const p = per[who][id] ?? { land: 0.9, time: 22 }, q = K.kind(id); if (q === K.GOLDEN) continue; xp += h[id] * p.land * (q ? q.xp * 1.04 : 1); time += h[id] * p.time; } return [water, season, (xp / time) * 3600]; });
  const xp = Object.fromEntries(Object.keys(BOTS).map((w) => [w, hourly(w).map((r) => r[2])])), lows = hourly('average').sort((a, b) => a[2] - b[2]);
  t.ok(mean(xp.average) > 400 && mean(xp.average) < 700 && lows[0][2] > 400 && lows.at(-1)[2] < 750, `an average player earns ${mean(xp.average).toFixed(0)} XP an hour (${lows[0][2].toFixed(0)} at the ${lows[0][0]} in ${lows[0][1]} to ${lows.at(-1)[2].toFixed(0)} at the ${lows.at(-1)[0]} in ${lows.at(-1)[1]})`);
  t.ok(mean(xp.careless) < mean(xp.average) * 0.75 && mean(xp.good) > mean(xp.average) * 1.2, `a careless one ${mean(xp.careless).toFixed(0)}, a good one ${mean(xp.good).toFixed(0)}`);
  { // the very first hour, with the bonus for new kinds
    const first = K.WATERS.map((water) => { const past = { casts: 0, kinds: {} }, met = {}, r = play('average', { rnd: dice(5), rod: 'cane', casts: 130, env: { ...DAY, water, month: 11.7 }, past }); let v = 0; for (const c of r.landed) { const f = !!c.kind && !met[c.kind.id]; if (f) met[c.kind.id] = 1; v += O.worth(c, f); } return [water, (v / r.time) * 3600, Object.keys(met).length]; });
    t.ok(first.every((f) => f[2] >= 5), `first hour in late December with the cane pole: ${first.map(([w, v, n]) => `${w} ${v.toFixed(0)} XP, ${n} kinds`).join('; ')}`);
  }

  { // every new rod is worth having
    const all = Object.fromEntries(K.KINDS.map((q) => [q.id, 1])), get = Object.fromEntries(['cane', 'spin', 'surf', 'gold'].map((rod) => { let v = 0, big = 0, time = 0; for (const [i, [water, month, hour]] of [['lake', 11.7, 'day'], ['harbor', 9.6, 'dusk'], ['river', 6.6, 'day'], ['lake', 3.6, 'dawn'], ['lagoon', 6.6, 'day']].entries()) { const r = play('average', { rnd: dice(31 + i), rod, casts: 260, env: { ...DAY, water, month, hour }, past: { casts: 300, kinds: { ...all } } }); time += r.time; for (const c of r.landed) if (c.kind !== K.GOLDEN) { v += O.worth(c, false); if (c.kind && c.lb >= 2) big++; } } return [rod, [(v / time) * 3600, (big / time) * 3600]]; })), tell = (id) => `${K.rod(id).name.toLowerCase()} ${get[id][0].toFixed(0)} XP and ${get[id][1].toFixed(1)} big fish an hour`;
    t.ok(get.spin[0] > get.cane[0] && get.gold[0] > get.spin[0] && get.spin[1] > get.cane[1] * 1.15 && get.surf[1] > get.spin[1] * 1.3, `every rod is a step up: ${['cane', 'spin', 'surf', 'gold'].map(tell).join('; ')}`); }

  // --------------------------------------------------------------------- the rules --
  const still = (o = {}) => { const past = { casts: 0, kinds: {} }, r = dice(o.seed ?? 3), a = new A.Angler({ env: () => DAY, rod: () => K.rod(o.rod ?? 'spin'), past, rnd: r, reach: () => (o.dry ? null : [2, 60]), sign: () => 0, seen: o.seen, free: () => true }), cues = []; const go = (sec, hold = false, lean = 0, until = null) => { for (let i = 0; i < sec / DT; i++) { a.step(DT, { hold, lean }); cues.push(...a.cues.splice(0)); if (until?.()) return true; } return false; }; const out = () => { go(1, true); go(3, false, 0, () => a.phase === 'wait'); }; const with_ = (id, at = 3, nib = []) => { const q = K.kind(id); a.plan = { what: { kind: q, junk: null, len: q.len[1], lb: q.lb }, at: a.t + at, nibbles: nib.map((n) => a.t + n), window: q.window, again: false }; }; return { a, cues, go, out, with_ }; };
  let x = still(); x.go(0.5, true); const far = x.a.aim; x.go(0.9, true); t.ok(x.a.aim > far && x.a.aim <= 21, `holding longer casts farther (${far.toFixed(0)} m, then ${x.a.aim.toFixed(0)} m)`);
  x = still({ dry: true }); x.go(0.5, true); x.go(1); t.ok(x.a.phase === 'ready' && x.cues.includes('dry') && !x.cues.includes('cast'), 'no cast without water ahead');
  x = still(); x.out(); x.with_('perch'); x.go(6); t.ok(x.cues.includes('late') && x.a.phase !== 'fight', 'a bite nobody answers is over after a moment');
  x = still(); x.out(); x.with_('perch', 5, [2]); x.go(2.15); x.go(0.1, true); t.ok(x.cues.includes('early') && x.a.phase === 'wait' && !!x.a.plan, 'striking at a nibble scares it, and somebody comes later');
  let back = 0; for (let i = 0; i < 200; i++) { const y = still({ seed: i * 7 + 1 }); y.out(); y.with_('perch', 5, [2]); const w = y.a.plan.what; y.go(2.15); y.go(0.1, true); if (y.a.plan.what === w) back++; } t.ok(back > 90 && back < 150, `the same fish comes back in ${pct(back / 200)} of cases`);
  x = still(); x.out(); x.with_('golden', 5, [2]); x.go(2.15); x.go(0.1, true); t.ok(x.a.plan.what.kind === K.GOLDEN, 'the golden fish always gives a second chance');
  { // a fish one can see beside the bobber takes the bait before anybody else, but never the place of the golden one
    let took = 0, soon = 0, gold = 0; const n = 200;
    for (let i = 0; i < n; i++) { const k = K.kind('coho'), fish = { kind: k, junk: null, len: 22, lb: 3.6 }; let show = null; const y = still({ seed: i * 5 + 2, seen: () => show }); y.out(); y.with_('goby', 14); show = fish; y.go(5.2, false, 0, () => y.a.biting); if (y.a.plan?.what === fish) { took++; if (y.a.biting) soon++; } const w = still({ seed: i + 1, seen: () => show }); show = null; w.out(); w.with_('golden', 14); show = fish; w.go(3); if (w.a.plan?.what.kind === K.GOLDEN) gold++; }
    let more = 0, shy = 0; for (let i = 0; i < n; i++) { const fish = { kind: K.kind('carp'), junk: null, len: 22, lb: 5 }; let show = null; const y = still({ seed: i * 3 + 7, seen: () => show }); y.out(); y.with_('goby', 20); show = fish; y.go(1); if (y.a.plan.what === fish) continue; shy++; y.go(3); y.go(0.1, true); y.go(1); if (y.a.plan.what === fish) more++; }
    t.ok(took / n > 0.75 && took / n < 0.95 && soon === took && gold === n && shy > 10 && more / shy > 0.6, `a fish that shows beside the bobber bites within seconds in ${pct(took / n)} of cases, and ${more} of ${shy} that did not want to do after a tug`); }
  x = still(); x.out(); x.with_('goby', 12); const at = x.a.plan.at; x.go(0.1, true); x.go(3); const helped = x.a.plan.at; for (let i = 0; i < 6; i++) { x.go(0.1, true); x.go(0.2); } t.ok(helped < at && x.a.plan.at > helped && x.cues.includes('wary'), `one twitch brings the bite ${(at - helped).toFixed(1)} s closer, six in a row scare the fish`);
  x = still(); x.out(); x.with_('goby', 20); const d0 = x.a.dist; x.go(1.2, true); const d1 = x.a.dist; x.go(9, true, 0, () => x.a.phase === 'ready'); t.ok(d1 < d0 - 1 && x.a.phase === 'ready' && x.cues.includes('home'), 'holding the button reels in for another cast');
  x = still(); x.out(); x.with_('chinook', 1); x.go(1.3); x.go(30, true, 0, () => x.a.phase !== 'fight'); t.ok(x.cues.includes('snap') || x.cues.includes('free'), 'a salmon breaks away from someone who only pulls');
  { // somebody who has never done this hangs on to a heavy carp with the cane pole
    const snap = (casts) => mean(Array.from({ length: 40 }, (_, i) => { const past = { casts, kinds: {} }, a = new A.Angler({ env: () => DAY, rod: () => K.rod('cane'), past, rnd: dice(i + 1), reach: () => [2, 60], sign: () => 0, free: () => true }), go = (c, h) => { let s = 0; while (c() && s < 60) { a.step(DT, { hold: h(), lean: 0 }); s += DT; } return s; }; go(() => a.t < 1.2 || a.phase === 'ready', () => true); go(() => a.phase !== 'wait', () => false); const k = K.kind('carp'); a.plan = { what: { kind: k, junk: null, len: 26, lb: 9 }, at: a.t + 0.2, nibbles: [], window: 1, again: false }; go(() => a.phase === 'wait', () => a.biting); a.cues.length = 0; return go(() => a.phase === 'fight', () => true); })), a = snap(0), b = snap(A.GREEN);
    t.ok(a > 2.3 && a > b * 1.4, `someone who only pulls has ${a.toFixed(1)} s to notice on the first cast, ${b.toFixed(1)} s later on`);
  }
  { // a canal 14 m wide with a dock across part of it: a running fish stays in the water
    let out = 0, n = 0, got = 0;
    for (let i = 0; i < 40; i++) { const q = dice(i + 50), wet = (d, s) => d < 14 && !(d > 7 && d < 9 && s > 0.2), a = new A.Angler({ env: () => DAY, rod: () => K.rod('spin'), past: { casts: 0, kinds: {} }, rnd: q, reach: () => [2, 14], sign: () => 0, free: wet }); const go = (c, h, l = 0) => { for (let j = 0; j < 60 * 90 && c(); j++) a.step(DT, { hold: h(), lean: l }); }; go(() => a.t < 1.2 || a.phase === 'ready', () => true); go(() => a.phase !== 'wait', () => false); const k = K.kind('carp'); a.plan = { what: { kind: k, junk: null, len: k.len[1], lb: k.lb }, at: a.t + 0.2, nibbles: [], window: 1, again: false }; go(() => a.phase === 'wait', () => a.biting); let s = 0; while (a.phase === 'fight' && s++ < 60 * 90) { n++; if (!wet(a.dist, a.side)) out++; a.step(DT, { hold: a.tension < 0.8, lean: -a.fish.dir }); } if (a.phase === 'land') got++; }
    t.ok(out === 0 && got > 25, `in a narrow canal with a dock no fish leaves the water in ${n} steps, ${got} of 40 are landed`);
  }
  { // a boat has drifted up to a dock with a fish on: it still comes in
    let wall = false; const a = new A.Angler({ env: () => DAY, rod: () => K.rod('spin'), past: { casts: 0, kinds: {} }, rnd: dice(8), reach: () => [2, 60], sign: () => 0, free: (d) => !(wall && d > 4 && d < 6) }), go = (c, h) => { for (let j = 0; j < 60 * 90 && c(); j++) a.step(DT, { hold: h(), lean: 0 }); }; go(() => a.t < 1.2 || a.phase === 'ready', () => true); go(() => a.phase !== 'wait', () => false); const k = K.kind('perch'); a.plan = { what: { kind: k, junk: null, len: k.len[1], lb: k.lb }, at: a.t + 0.2, nibbles: [], window: 1, again: false }; go(() => a.phase === 'wait', () => a.biting); wall = true; go(() => a.phase === 'fight', () => a.tension < 0.8); t.ok(a.phase === 'land', 'a dock that drifts in between does not hold a fish forever');
  }
  { // bringing the bobber beside a sign after the cast pays
    const past = { casts: 0, kinds: {} }, a = new A.Angler({ env: () => DAY, rod: () => K.rod('spin'), past, rnd: dice(4), reach: () => [2, 60], sign: (d) => (d < 9 ? 1 : 0), free: () => true }), go = (s, h) => { for (let j = 0; j < s / DT; j++) a.step(DT, { hold: h, lean: 0 }); }; go(1.4, true); go(2.2, false); a.plan.at = a.t + 14; a.plan.nibbles = []; const w = a.plan.at - a.t; while (a.dist > 8.5) a.step(DT, { hold: true, lean: 0 }); go(0.1, false); t.ok(a.phase === 'wait' && a.plan.at - a.t < w * 0.75, 'reeling the bobber beside a sign brings the bite closer');
  }
  x = still({ seed: 9 }); x.out(); x.with_('carp', 1); x.go(1.3); x.go(0.3, true); const f = x.a.fish; let n = 0; while (x.a.phase === 'fight' && n++ < 60 * 40) { f.move = { name: 'rest', t: 9, e: 0.1, out: 0, swim: 0 }; f.left = 9; x.go(DT); } t.ok(x.cues.includes('free') && n * DT > 2 && n * DT < 6, `a slack line frees the fish after ${(n * DT).toFixed(1)} s`);
  x = still(); let same = true; const y = still(); x.go(1, true); y.a.step(0.25, { hold: true, lean: 0 }); y.a.step(0.25, { hold: true, lean: 0 }); y.a.step(0.25, { hold: true, lean: 0 }); y.a.step(0.25, { hold: true, lean: 0 }); same = Math.abs(x.a.power - y.a.power) < 0.03; t.ok(same, 'slow frames give the same cast as fast ones');

  // ----------------------------------------------------------------------- the log --
  const fresh = () => ({ casts: 0, landed: 0, lost: 0, days: 0, day: '', kinds: {}, junk: {}, got: {}, rod: 'cane', view: 'third' }), one = (id, len, lb) => { const q = K.kind(id); return { kind: q, junk: null, len: len ?? q.len[1], lb: lb ?? q.lb }; }, noon = Date.UTC(2026, 6, 1, 18), dry = { white: false };
  let g = fresh(), e = L.enter(g, one('perch'), dry, noon); t.ok(e.first && e.xp === K.kind('perch').xp * 3 && g.kinds.perch.n === 1 && !e.marks.length, 'the first of a kind counts three times');
  e = L.enter(g, one('perch', 7), dry, noon); t.ok(!e.first && !e.record && g.kinds.perch.len === 8.5 && g.kinds.perch.n === 2, 'a smaller one is no record'); e = L.enter(g, one('perch', 12, 0.8), dry, noon); t.ok(e.record && e.marks.includes('three') && g.kinds.perch.len === 12 && g.kinds.perch.at === noon, 'a longer one is, and three fish earn a hat');
  L.enter(g, one('goby'), dry, noon); e = L.enter(g, one('bluegill'), dry, noon); t.ok(e.marks.join() === 'five', 'five fish unlock the spinning rod'); L.enter(g, one('carp', 27, 10.4), dry, noon); t.ok(g.got.ten, 'ten pounds unlock the surf rod'); e = L.enter(g, one('rockbass'), { white: true }, noon); t.ok(e.marks.includes('snow') && e.marks.includes('kinds5'), 'snow and five kinds count');
  for (const q of K.KINDS) L.enter(g, one(q.id), dry, noon); e = L.enter(g, one('golden'), dry, noon); const needs = K.RODS.filter((r) => r.need).map((r) => r.need); t.ok(e.xp === 2000 && needs.every((k) => g.got[k]) && ['salmon', 'burbot', 'turtle', 'kinds10', 'golden'].every((k) => g.got[k]) && L.known(g) === K.ALL.length, 'the whole table unlocks every rod, and the golden fish is worth 2,000 XP'); t.ok(L.enter(g, one('golden'), dry, noon).xp === 250, 'meeting it again is worth less');
  e = L.enter(g, { kind: null, junk: K.JUNK[0], len: 0, lb: 1 }, dry, noon); t.ok(e.xp === 1 && g.junk.boot === 1, 'a boot is worth 1 XP');
  g = fresh(); L.cast(g, noon); L.cast(g, noon + 1000); L.cast(g, noon + 86400000); t.ok(g.casts === 3 && g.days === 2, 'days are counted once');
  const bad = L.tidy({ casts: 'x', landed: -4, lost: null, days: 2.7, day: 5, kinds: { perch: { n: 'a' }, goby: { n: 3, len: 5, lb: NaN, at: 0 }, unicorn: { n: 1 } }, junk: [1, 2], got: 'yes', rod: 'gold', view: 7 }); t.ok(bad.casts === 0 && bad.landed === 0 && bad.days === 2 && bad.rod === 'cane' && bad.view === 'third' && Object.keys(bad.kinds).join() === 'goby' && bad.kinds.goby.lb === 0 && bad.kinds.goby.at > 0 && Object.keys(bad.junk).length === 0, 'a damaged log is repaired');

  await s.close();
  console.log(`     ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  t.end([]);
})().catch((e) => { console.error(e); process.exit(1); });
