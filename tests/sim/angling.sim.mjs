// The rules of the two new ways to fish and of the derby, played by made-up people: how often something bites, what it earns, and that hammering the button never pays.
// The bobber has its own suite, tests/browser/fishing-odds.cjs, with the same three players.
import { dice, suite } from './boot.mjs';
import { at, DAY, DT, HANDS, hourly, ICY, jigger, KNOW, mean, mid, visit, WATERS, worker } from './anglers.mjs';
import { Hole } from '../../src/landmarks/fishing/hole';
import * as K from '../../src/landmarks/fishing/kinds';
import { hunts, LURE, Swim } from '../../src/landmarks/fishing/lure';

const t = suite('angling'), near = (v, want, by) => Math.abs(v / want - 1) <= by, TASTES = ['steady', 'stop', 'twitch'];

// ------------------------------------------------------------------ the lure alone --
{
  const want = { 'only reels': 136, newcomer: 81, average: 45, good: 30 }, got = {};
  for (const [n, [knows, sign]] of Object.entries(KNOW)) {
    const rnd = dice(5); let T = 0, hook = 0;
    for (let c = 0; c < 6000; c++) { const s = new Swim(14 + rnd() * 6, rnd, LURE.comes + (rnd() < sign ? LURE.sign : 0), () => ({ what: null, taste: TASTES[Math.floor(rnd() * 3)], keen: 1 })), style = s.who && rnd() < knows ? s.who.taste : 'steady', w = worker(rnd); T += 4.2; while (!s.over) { T += DT; s.step(DT, w(s, style, DT)); } if (s.over === 'hook') hook++; T += 1; }
    got[n] = T / hook;
  }
  t.ok(Object.entries(want).every(([n, v]) => near(got[n], v, 0.2)), `lure: one hooked every ${Object.entries(got).map(([n, v]) => `${v.toFixed(0)} s (${n})`).join(', ')}`);
}

// ------------------------------------------------------------------- the hole alone --
{
  const got = {}, hooks = {};
  for (const who of Object.keys(HANDS)) { const rnd = dice(5); let T = 0, bites = 0, n = 0; for (let g = 0; g < 40; g++) { const H = new Hole(4.6, rnd, () => ({ d: rnd() < 0.7 ? 3.4 + rnd() * 1.1 : 1 + rnd() * 2.5, what: null })), j = jigger(rnd, who); for (let i = 0; i < 180 / DT; i++) { T += DT; if (H.step(DT, ...j(H, DT))) n++; for (const c of H.cues) if (c === 'bite') bites++; H.cues.length = 0; } } got[who] = T / bites; hooks[who] = n / Math.max(1, bites); }
  t.ok(near(got.newcomer, 22, 0.2) && near(got.average, 20, 0.2) && near(got.good, 12, 0.2) && got.masher > 600, `ice: a bite every ${['newcomer', 'average', 'good'].map((n) => `${got[n].toFixed(0)} s (${n}, hooks ${(100 * hooks[n]).toFixed(0)}%)`).join(', ')}; hammering the button brings ${Number.isFinite(got.masher) ? `one in ${got.masher.toFixed(0)} s` : 'none'}`);
}

// ------------------------------------------------------- a whole visit to the water --
{
  const H = Object.fromEntries(['bobber', 'lure', 'ice'].map((w) => [w, Object.fromEntries(['careless', 'average', 'good'].map((p) => [p, hourly(p, w)]))])), M = Object.fromEntries(['bobber', 'lure', 'ice'].map((w) => [w, Math.max(...[0.12, 0.25, 0.45].map((m) => hourly('average', w, { mash: m })))])), tell = (w) => `${w} ${Object.values(H[w]).map((v) => v.toFixed(0)).join(' / ')}, hammering ${M[w].toFixed(0)}`;
  console.log(`     XP an hour, careless / average / good: ${tell('bobber')}; ${tell('lure')}; ${tell('ice')}`);
  t.ok(['lure', 'ice'].every((w) => H[w].average > 540 && H[w].average < 960), `an average player earns ${H.lure.average.toFixed(0)} XP an hour with the lure and ${H.ice.average.toFixed(0)} on the ice`);
  t.ok(['bobber', 'lure', 'ice'].every((w) => H[w].careless < H[w].average * 0.85 && H[w].good > H[w].average * 1.15), 'and skill pays in all three ways');
  t.ok(['bobber', 'lure', 'ice'].every((w) => M[w] < H[w].careless), `hammering the button never does (${['bobber', 'lure', 'ice'].map((w) => M[w].toFixed(0)).join(', ')} XP an hour)`);
}
{ // who follows, and who comes to the hole
  const tally = (way, l) => { const n = {}; let all = 0, light = 0; for (const [i, e] of l.entries()) for (let k = 0; k < 10; k++) for (const c of visit('good', way, at(e), 1500, i * 31 + k + 3).got) { all++; n[c.kind?.id ?? 'junk'] = (n[c.kind?.id ?? 'junk'] ?? 0) + 1; if (c.lb < 1) light++; } return { n, all, light }; }, L = tally('lure', WATERS), I = tally('ice', ICY.slice(0, 4)), top = (n) => Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${v}`).join(', ');
  t.ok(L.light === 0 && !L.n.carp && !L.n.catfish && !L.n.junk && !L.n.painted && !L.n.snapper && Object.keys(L.n).length >= 8, `with the lure everybody weighs a pound or more: ${top(L.n)}`);
  t.ok(I.n.perch + I.n.shad > I.all * 0.4 && (I.n.burbot ?? 0) > 0 && !I.n.junk && !I.n.sturgeon && ['brown', 'pike', 'laker', 'steelhead'].some((k) => I.n[k]), `through the ice come ${top(I.n)}`);
  t.ok(K.KINDS.filter(hunts).length >= 9, `${K.KINDS.filter(hunts).map((q) => q.id).join(', ')} go after a lure`);
}

// ---------------------------------------------------------------------- the derby --
{
  const ENV = { 'lake Dec day': {}, 'lake Dec night': { hour: 'night' }, 'harbor Dec': { water: 'harbor' }, 'lagoon Dec': { water: 'lagoon' }, 'river Dec': { water: 'river' }, 'lake Apr dawn': { month: 3.4, hour: 'dawn' }, 'harbor Sep dusk': { water: 'harbor', month: 8.6, hour: 'dusk' }, 'lagoon Jul': { water: 'lagoon', month: 6.6 } }, rows = {};
  for (const way of ['bobber', 'lure', 'ice']) for (const who of ['careless', 'average', 'good']) { const m = Object.entries(ENV).filter(([n]) => way !== 'ice' || /harbor Dec/.test(n)).map(([, e]) => mid(Array.from({ length: way === 'ice' ? 120 : 80 }, (_, i) => visit(who, way, { ...DAY, ...e }, 240, i * 77 + 5, { brisk: true }).inches))); rows[`${way} ${who}`] = [Math.min(...m), mean(m), Math.max(...m)]; }
  const say = (w) => ['careless', 'average', 'good'].map((p) => { const [a, , b] = rows[`${w} ${p}`]; return a === b ? a.toFixed(0) : `${a.toFixed(0)} to ${b.toFixed(0)}`; }).join(', '), fits = (k, lo, hi) => rows[k][0] > lo * 0.9 && rows[k][2] < hi * 1.1;
  console.log(`     derby, inches of a careless, an average and a good player: bobber ${say('bobber')}; lure ${say('lure')}; ice ${say('ice')}`);
  t.ok(fits('bobber careless', 27, 46) && fits('bobber average', 62, 92) && fits('bobber good', 81, 118), `with the bobber as planned: careless ${say('bobber')}`);
  t.ok(['lure', 'ice'].every((w) => rows[`${w} average`][1] > 50 && rows[`${w} average`][1] < 100 && rows[`${w} good`][1] > 75 && rows[`${w} good`][1] < 130), 'and neither lure nor ice is the only way to win it');
}
t.done();
