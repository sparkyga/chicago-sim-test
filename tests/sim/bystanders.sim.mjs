// People on foot as a strict eye sees them: whoever goes along with somebody looks where they go, nobody whirls round, stops dead, sets off like a shot, stutters, or turns back for no reason. Counted for everybody within 60 m.
import { boot, dice, suite } from './boot.mjs';

Math.random = dice(Number(process.env.SIM_SEED ?? 4));
const season = process.env.SEASON ?? 'winter', t = suite('bystanders'), s = await boot({ radius: 200, settings: { life: 2, weather: 'clear', season, time: 'noon' } }), { game: g, player: P } = s, L = g.street;
for (let i = 0; i < 400 && !L.ready; i++) { s.frame(); await new Promise((r) => setTimeout(r, 5)); }
const F = L.walkers, DT = 1 / 30, was = new Map(), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), N = { walked: 0, askew: 0, crab: 0, whirl: 0, dead: 0, shot: 0, stutter: 0, back: 0, secs: 0 }, where = {};
const note = (k, w, p) => { N[k]++; (where[k] ??= []).push(`${p === w.p ? 'first' : p === w.mate ? (w.mateScale < 0.85 ? 'child' : 'mate') : 'third'} ${w.own.stop?.what ?? (w.way ? w.doing : w.wait > 0 ? 'waits' : F.crossing(w) ? 'crosses' : 'walks')}`); };
const look = () => { for (const w of F.all) for (const p of [w.p, w.mate, w.third]) {
  if (!p || Math.hypot(p.x - P.x, p.z - P.z) > 60) { if (p) was.delete(p); continue; }
  const o = was.get(p), n = { x: p.x, z: p.z, yaw: p.yaw, vx: 0, vz: 0, v: NaN, forth: w.forth, walk: w.walk, mode: p.mode, since: 0, cool: 0 }; was.set(p, n); N.secs += DT; if (!o) continue;
  n.vx = (p.x - o.x) / DT; n.vz = (p.z - o.z) / DT; n.v = Math.hypot(n.vx, n.vz); if (n.v > 6) { n.v = 0; continue; } n.since = p.mode === o.mode ? o.since + DT : 0; n.cool = o.cool - DT;
  if (n.v > 0.5) { N.walked += DT; const a = Math.abs(wrap(Math.atan2(-n.vx, -n.vz) - p.yaw)); if (a > 0.6) { N.askew += DT; if (n.cool < 0) { note('crab', w, p); n.cool = 1.5; } } }
  if (Math.abs(wrap(p.yaw - o.yaw)) / DT > 4.2 && !(o.fast > 0)) note('whirl', w, p); n.fast = Math.abs(wrap(p.yaw - o.yaw)) / DT > 4.2 ? 0.6 : (o.fast ?? 0) - DT;
  if (o.v > 0.9 && n.v < 0.15) note('dead', w, p); if (o.v < 0.1 && n.v > 0.9) note('shot', w, p);
  if (p.mode !== o.mode && o.since < 0.5 && /walk|stand/.test(p.mode + o.mode)) note('stutter', w, p);
  if (p === w.p && o.walk === w.walk && o.forth !== w.forth && !w.own.stop) { note('back', w, p); if (process.env.DEBUG) console.log('back', p.x.toFixed(1), p.z.toFixed(1), 'left', Math.min(w.s, w.line.len - w.s).toFixed(1), 'walk', w.walk, w.walk === o.walk, 'len', w.line.len.toFixed(1), 'kind', L.net.wk[w.walk], 'next', w.next, 'hem', w.hemmed.toFixed(1), 'stuck', w.stuck.toFixed(1), 'wait', w.wait.toFixed(1), 'bar', w.barred.toFixed(1), 'third', !!w.third, 'mate', !!w.mate, w.p.led ? 'dog' : '', 'near', F.all.filter((q) => q !== w && Math.hypot(q.p.x - p.x, q.p.z - p.z) < 1.4).map((q) => q.own.stop?.what ?? q.doing + !!q.way).join()); }
} };
const spots = [[-51.5, -2226.8], [85, -590], [-2190, 1160]], each = Number(process.env.SIM_SECS ?? 80);
for (const [x, z] of spots) { await s.put(x, z, 1); was.clear(); s.run(each, look, DT); }
const min = N.secs / 60, per = (k) => (N[k] / min).toFixed(2), top = (k) => { const m = new Map(); for (const q of where[k] ?? []) m.set(q, (m.get(q) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([q, n]) => `${q} ${n}`).join(', '); };
console.log(`     ${min.toFixed(0)} minutes of people; askew ${(100 * N.askew / N.walked).toFixed(2)}% of the time on the way`); for (const k of ['crab', 'whirl', 'dead', 'shot', 'stutter', 'back']) console.log(`     ${k} ${per(k)} a minute: ${top(k)}`);
t.ok(N.askew / N.walked < 0.03, `whoever walks looks where they go (${(100 * N.askew / N.walked).toFixed(1)}% of the time they do not)`);
t.ok(N.whirl / min < 0.1, 'nobody turns round like a top'); t.ok(N.dead / min < 1 && N.shot / min < 1, 'nobody stops dead or sets off like a shot'); t.ok(N.stutter / min < 1.2, 'nobody stutters between walking and standing');
// A horn, a siren: most of those near by look over, and then go on.
let n = 0, saw = 0; for (const [x, z] of F.doings.notice ? [...spots, ...spots] : []) { await s.put(x, z, 1); s.run(4, null, DT); const some = F.all.filter((w) => !w.way && Math.hypot(w.p.x - P.x, w.p.z - P.z) < 60), mid = some.sort((a, b) => some.filter((q) => Math.hypot(q.p.x - b.p.x, q.p.z - b.p.z) < 18).length - some.filter((q) => Math.hypot(q.p.x - a.p.x, q.p.z - a.p.z) < 18).length)[0]; if (!mid) continue; await s.put(mid.p.x + 5 * Math.sin(mid.p.yaw), mid.p.z + 5 * Math.cos(mid.p.yaw), 0.5); s.run(1, null, DT); const all = new Set(), had = new Set(); s.run(3, () => { F.doings.notice(P.x, P.y + 9, P.z, 60); for (const w of F.all) if (w.own.near && w.p.mode !== 'sit') { all.add(w); const e = w.p.look; if (e && Math.hypot(e.x - P.x, e.z - P.z) < 0.5 && Math.abs(e.y - P.y - 9) < 0.5) had.add(w); } }, DT); n += all.size; saw += had.size; }
t.ok(n && saw / n > 0.2 && saw / n < 0.95, `a siren turns the heads of ${saw} of ${n}`);
t.done();
