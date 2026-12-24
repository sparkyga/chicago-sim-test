// Finding one's way: a walker who only does what the arrow says gets there, distances and times in words, saved pins, last places, the parked bike, trains, search, and the sets of what is on the screen.
import { existsSync, readFileSync } from 'node:fs';
import { boot, dice, suite } from './boot.mjs';
import { PLACES } from '../../src/game/places';
import { blocks, wait } from '../../src/game/finder';
import { code, pair } from '../../src/game/grid';
import { DEFAULTS } from '../../src/core/settings';
import { front, FRONTS } from '../../src/landmarks/exteriors/fronts';
import { PRESETS, preset, SHOWN } from '../../src/ui/screen';

const t = suite('finder'), s = await boot({ radius: 200, settings: { life: 0 } }), G = s.game, P = s.player, F = G.finder, W = s.world, place = (id) => PLACES.find((p) => p.id === id);
for (let i = 0; i < 300 && !G.street.net; i++) await new Promise((r) => setTimeout(r, 20));

// ---- words
t.ok(blocks(0, 0, 0, -1207) === '6 blocks north' && /^\d blocks? south, \d+ east$/.test(blocks(-600, -400, 900, 300)) && blocks(0, 0, 20, 10) === '' && wait(3) === 'now' && wait(33) === 'in 35 s' && wait(140) === 'in 2 min', `distances and times in words (${blocks(-600, -400, 900, 300)})`);
{ const rnd = dice(3); let worst = 0; for (let i = 0; i < 400; i++) { const x = -3400 + rnd() * 5600, z = -3800 + rnd() * 6000, p = pair(`#${code(x, z)}`); worst = Math.max(worst, p ? Math.hypot(p[0] - x, p[1] - z) : 1e9); }
  t.ok(worst < 3, `a code for a spot leads back to it, everywhere (${worst.toFixed(1)} m at most)`); }

// ---- on foot, where the arrow points
/** Teleports to a place, sets the other one as waypoint, looks where the arrow points and holds W and Shift. */
async function walk(a, b, way = 'foot') {
  const f = FRONTS[a], p = place(a), q = place(b); await s.go(f ? f[0] : p.x, f ? f[1] : p.z, f ? { face: [f[2], f[3]] } : {}); s.run(0.3); if (s.garage.riding) s.garage.forget();
  if (way === 'bike') { s.tap('Digit1'); s.run(0.6); }
  const goal = front({ x: q.x, z: q.z, place: b }); G.waypoint = { x: q.x, z: q.z, label: q.n, place: b };
  for (let i = 0; i < 900 && !F.course; i++) { s.run(1 / 30, null, 1 / 30); if (i % 20 === 0) await new Promise((r) => setTimeout(r, 1)); }
  if (!F.course) { G.waypoint = null; return { ok: false, why: 'no way' }; }
  const total = F.course.total, air = Math.hypot(P.x - goal.x, P.z - goal.z), first = F.course; let time = 0, still = 0, last = [P.x, P.z], m = 0, held = 0, slow = 0;
  while (G.waypoint && time < total / 3 + 60) {
    const { to } = F.ahead(goal.x, goal.z), v = way === 'bike' ? s.garage.current : null; let d = Math.atan2(P.x - to[0], P.z - to[1]) - (v ? v.yaw : P.yaw); d = Math.atan2(Math.sin(d), Math.cos(d));
    if (v) { const quick = Math.abs(d) > 0.7 && Math.abs(v.speed) > 2.6; s.input.set('KeyW', !quick); s.input.set('KeyS', quick); s.input.set('KeyA', d > 0.07); s.input.set('KeyD', d < -0.07); }
    else {
      P.yaw += Math.max(-0.4, Math.min(0.4, d)); s.input.set('KeyW', true); s.input.set('ShiftLeft', Math.abs(d) < 0.5 && Math.hypot(to[0] - P.x, to[1] - P.z) > 5);
      // Held up at a bench or a parked car one goes round it.
      if (still > 1) { s.input.set('KeyA', (time | 0) % 4 < 2); s.input.set('KeyD', (time | 0) % 4 >= 2); s.input.set('Space', (time * 2 | 0) % 2 === 0); } else for (const k of ['KeyA', 'KeyD', 'Space']) s.input.set(k, false);
    }
    const t0 = performance.now(); s.run(0.1, null, 1 / 30); slow = Math.max(slow, performance.now() - t0); time += 0.1; if (!W.isReady(P.x, P.z, 40)) await new Promise((r) => setTimeout(r, 2));
    if (++m % 10 === 0) { still = Math.hypot(P.x - last[0], P.z - last[1]) < 0.8 ? still + 1 : 0; last = [P.x, P.z]; if (still === 2) held++; }
  }
  for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ShiftLeft', 'Space']) s.input.set(k, false);
  const ok = !G.waypoint, end = Math.hypot(P.x - goal.x, P.z - goal.z); G.waypoint = null; s.run(0.1); const done = F.course === null; s.run(0.2);
  return { ok, total, k: total / air, time, held, end, done, same: first };
}
// The survey of the map comes with the first waypoint. In a game that takes a blink, here twenty seconds of walking would go by.
G.waypoint = { x: 0, z: 0, label: 'Anywhere' }; for (let i = 0; i < 1000 && !F.router.surveyed; i++) { s.run(1 / 30, null, 1 / 30); await new Promise((r) => setTimeout(r, 5)); } G.waypoint = null; s.run(0.2);
for (const [a, b, way] of [['grant', 'northbeach'], ['massacre', 'oldtownschool'], ['hamlin', 'alphonsus'], ['musicbox', 'wrigley', 'bike']]) {
  const r = await walk(a, b, way), [from, to] = [place(a).n, place(b).n];
  t.ok(r.ok && r.k < 2.2 && r.done, `${way === 'bike' ? 'by bike' : 'on foot'} from ${from} to ${to}, following the arrow: ${r.why ?? `${Math.round(r.total)} m (${r.k.toFixed(2)} times the straight line) in ${r.time.toFixed(0)} s, held up ${r.held} times${r.ok ? '' : `, ends ${r.end.toFixed(0)} m away`}`}`);
}
t.ok(existsSync('public/data/ways.bin') && F.router.surveyed && F.router.worst < 25, `the survey of the map is in use, and no slice of the work took longer than ${F.router.worst.toFixed(1)} ms`);

// ---- where there is no way, and other ways of travel
await s.go(1493, -700, {}); s.run(0.3); let got; F.probe({ x: 3000, z: 0, label: 'Out on the lake' }, (l) => { got = l; }); for (let i = 0; i < 900 && got === undefined; i++) s.run(1 / 30, null, 1 / 30);
const [min, mbike] = /^(\d+) min on foot, (\d+) min by bike$/.exec(F.tell(3000, 0)[1])?.slice(1).map(Number) ?? [0, 9];
t.ok(got === null && /^\d+ blocks/.test(F.tell(3000, 0)[0]) && min > mbike && F.tell(P.x, P.z)[0] === 'You are here', `nobody walks out on the lake (${F.tell(3000, 0).join('; ')})`);

// ---- pins, last places, the parked bike
const D = s.store.data; for (const k of Object.keys(D.pins)) F.forget(k); F.forgetLast();
const a = F.save({ x: 100, z: 200, label: 'Tacos' }), again = F.save({ x: 101, z: 200, label: 'Other' }), b = F.save({ x: -900, z: 40, label: 'x'.repeat(60) }, '#0a6fb3'); F.change(a.id, { label: '  Best tacos ', color: '#00693e' }); F.change(a.id, { label: '   ' });
t.ok(again.id === a.id && F.saved().length === 2 && F.savedAt(100, 200).label === 'Best tacos' && F.savedAt(100, 200).color === '#00693e' && b.label.length === 40 && JSON.parse(JSON.stringify(D)).pins[a.id].label === 'Best tacos', 'pins have names and colors, one per spot, and are part of the save');
const list = F.saved(); t.ok(list === F.saved() && (F.forget(b.id), F.saved() !== list) && F.saved().length === 1, 'the list is kept until something changes');
for (let i = 0; i < 60; i++) F.save({ x: i * 50, z: -900, label: `Pin ${i}` }); t.ok(F.saved().length === 40 && F.save({ x: 9, z: 9, label: 'One more' }) === null, 'forty pins and no more'); for (const p of [...F.saved()]) if (p.id !== a.id) F.forget(p.id);
for (let i = 0; i < 12; i++) F.went({ x: i * 200, z: 0, label: `Place ${i}` }); F.went({ x: 2005, z: 3, label: 'Place 10 again' });
t.ok(F.last().length === 8 && F.last()[0].label === 'Place 10 again' && F.last()[1].label === 'Place 11' && !F.last().some((q) => q.label === 'Place 10'), `the last eight places, the latest first, each once (${F.last().map((q) => q.label.slice(6)).join(', ')})`);
s.garage.forget(); s.tap('Digit1'); s.run(0.5); const none = F.parked(); s.tap('KeyE'); s.run(0.5); const bike = F.parked();
t.ok(none === null && bike?.label === 'Your bike' && F.quick()[0].hits.some((q) => q.kind === 'ride') && F.search('your bike')[0]?.sub === 'Parked', `the bike is found again where it stands (${F.quick().map((q) => `${q.title || 'Now'}: ${q.hits.length}`).join(', ')})`);

// ---- trains
const st = G.atlas.stations.map((q) => [q, F.due(q)]), run = st.filter(([, l]) => l.length), H = G.trains.HEADWAY;
t.ok(run.length >= 10 && run.every(([, l]) => l.every((q) => q.wait >= 0 && q.wait <= H && q.to && q.color) && l.every((q, i) => !i || q.wait >= l[i - 1].wait)), `${run.length} of ${st.length} stations know their next train (${run[0][0].n}: ${run[0][1].map((q) => `${q.line.replace(' Line', '')} to ${q.to} ${wait(q.wait)}`).slice(0, 2).join(', ')})`);
{ const [q] = run.find(([o]) => o.n === 'Belmont') ?? run[0], one = F.due(q)[0], w0 = one.wait; await s.go(q.x, q.z, {}); s.run(0.5); const text = F.here(), t0 = F.due(q).find((l) => l.to === one.to && l.line === one.line).wait; s.run(4); const t1 = F.due(q).find((l) => l.to === one.to && l.line === one.line).wait;
  t.ok(text.startsWith(`${q.n} station, `) && (Math.abs(t0 - t1 - 4) < 0.3 || t1 > t0 || t1 === 0) && w0 >= 0, `beside the platform the HUD names it: "${text}"`); }
t.ok(F.trains().length > 3 && F.trains().every((r) => r.p.length === 3 && r.p.every(([x, z]) => Number.isFinite(x + z))), `${F.trains().length} trains are on the map`);

// ---- search
const find = (q) => F.search(q)[0]?.label ?? 'nothing', S = [['1060 W Addison', /1060/], ['3733 N Southport', /3733/], ['2400 N 800 W', /2400 N, 800 W/], ['Clark and Belmont', /Clark.*Belmont|Belmont.*Clark/], ['wrigley', /^Wrigley Field/], ['best tacos', /^Best tacos/], ['#2436N-912W', /2436 N, 912 W/]], miss = S.filter(([q, re]) => !re.test(find(q)));
t.ok(!miss.length, `search finds ${S.map(([q]) => find(q)).join(' | ')}${miss.length ? `; wrong: ${miss.map(([q]) => `${q} gives ${find(q)}`).join(', ')}` : ''}`);

// ---- what is on the screen
const o = { ...DEFAULTS }; t.ok(preset(o)?.id === 'usual' && SHOWN.every((q) => typeof o[q.key] === 'boolean') && PRESETS.every((q) => (Object.assign(o, q.set), preset(o)?.id === q.id)) && new Set(SHOWN.map((q) => q.key)).size === SHOWN.length, `a new player has the usual screen, and ${PRESETS.length} sets move ${SHOWN.length} switches`);
o.showXp = !o.showXp; t.ok(preset(o) === null, 'a switch of one\'s own is no set any more');
const css = readFileSync('src/ui/style.css', 'utf8'); t.ok(SHOWN.every((q) => css.includes(`.no-${q.key}`)), 'the style sheet knows every switch');
t.done();
