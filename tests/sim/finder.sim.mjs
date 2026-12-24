// Finding one's way: a walker who only does what the arrow says gets there, distances and times in words, saved pins, last places, the parked bike, trains, search, and the sets of what is on the screen.
import { existsSync, readFileSync } from 'node:fs';
import { boot, dice, suite } from './boot.mjs';
import { PLACES } from '../../src/game/places';
import { blocks, wait } from '../../src/game/finder';
import { code, gridAt, pair } from '../../src/game/grid';
import { span } from '../../src/game/route';
import { DX, DZ } from '../../src/game/scout';
import { RAMP } from '../../src/landmarks/street/net';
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
async function walk(a, b, way = 'foot', from = null) {
  const f = FRONTS[a], p = place(a), q = place(b); await s.go(from ? from[0] : f ? f[0] : p.x, from ? from[1] : f ? f[1] : p.z, f && !from ? { face: [f[2], f[3]] } : {}); s.run(0.3); if (s.garage.riding) s.garage.forget();
  if (way === 'bike') { s.tap('Digit1'); s.run(0.6); }
  const goal = front({ x: q.x, z: q.z, place: b }); G.waypoint = { x: q.x, z: q.z, label: q.n, place: b };
  for (let i = 0; i < 900 && !F.course; i++) { s.run(1 / 30, null, 1 / 30); if (i % 20 === 0) await new Promise((r) => setTimeout(r, 1)); }
  if (!F.course) { G.waypoint = null; return { ok: false, why: 'no way' }; }
  if (from) { P.x = from[2]; P.z = from[3]; P.y = W.floor(P.x, P.z, W.surface(P.x, P.z).y + 0.5).y; P.vx = P.vy = P.vz = 0; s.run(0.1); }
  /** A rider sees a tree or a parked car and steers round it: of all ways to turn, the one nearest to the arrow that is free for the next few metres. */
  const look = (d, v) => {
    const free = (turn) => { const yaw = v.yaw + turn, far = Math.min(9, 3.5 + Math.abs(v.speed) * 0.7); for (let q = 0.8; q <= far; q += 0.4) { const x = P.x - Math.sin(yaw) * q, z = P.z - Math.cos(yaw) * q, y = W.floor(x, z, P.y + 0.9).y, r = W.collision.resolve(x, z, y, y + 1.8, 0.5, 0.4); if (r.hx || r.hz || Math.abs(y - P.y) > 0.45 + q * 0.5) return q; } return 99; };
    let best = d, least = Infinity; for (let e = -12; e <= 12; e++) { const turn = d + e * 0.13; if (Math.abs(turn) > 1.7) continue; const q = free(turn), c = Math.abs(e) * 0.13 + (q < 99 ? 3 + (9 - q) * 0.4 : 0) + Math.abs(turn) * 0.05; if (c < least) { least = c; best = turn; } } return best;
  };
  const total = F.course.total, air = Math.hypot(P.x - goal.x, P.z - goal.z), first = F.course; let time = 0, still = 0, last = [P.x, P.z], m = 0, held = 0, slow = 0;
  while (G.waypoint && time < total / 3 + 60) {
    const { to } = F.ahead(goal.x, goal.z), v = way === 'bike' ? s.garage.current : null; let d = Math.atan2(P.x - to[0], P.z - to[1]) - (v ? v.yaw : P.yaw); d = Math.atan2(Math.sin(d), Math.cos(d));
    if (v) { d = look(d, v); const quick = Math.abs(d) > 0.7 && Math.abs(v.speed) > 2.6; s.input.set('KeyW', !quick); s.input.set('KeyS', quick); s.input.set('KeyA', d > 0.07); s.input.set('KeyD', d < -0.07); }
    else {
      P.yaw += Math.max(-0.4, Math.min(0.4, d)); s.input.set('KeyW', true); s.input.set('ShiftLeft', Math.abs(d) < 0.5 && Math.hypot(to[0] - P.x, to[1] - P.z) > 5);
      // Held up at a bench or a parked car one goes round it.
      if (still > 1) { s.input.set('KeyA', (time | 0) % 4 < 2); s.input.set('KeyD', (time | 0) % 4 >= 2); s.input.set('Space', (time * 2 | 0) % 2 === 0); } else for (const k of ['KeyA', 'KeyD', 'Space']) s.input.set(k, false);
    }
    const t0 = performance.now(); s.run(0.1, null, 1 / 30); slow = Math.max(slow, performance.now() - t0); time += 0.1;
    // Here a second takes a blink, so the map may be behind: nobody walks where there are no walls yet.
    for (let q = 0; q < 3000 && !W.isReady(P.x, P.z, 60); q++) { W.update(P.x, P.z); await new Promise((r) => setTimeout(r, 2)); }
    if (++m % 10 === 0) { still = Math.hypot(P.x - last[0], P.z - last[1]) < 0.8 ? still + 1 : 0; last = [P.x, P.z]; if (still === 2) held++; }
  }
  for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ShiftLeft', 'Space']) s.input.set(k, false);
  const ok = !G.waypoint, end = Math.hypot(P.x - goal.x, P.z - goal.z); G.waypoint = null; s.run(0.1); const done = F.course === null; s.run(0.2);
  return { ok, total, k: total / air, time, held, end, done, same: first };
}
// The survey of the map comes soon after the start. In a game that takes a blink, here twenty seconds of walking would go by.
await s.go(-459, -3018, {}); if (s.garage.riding) s.garage.forget();
for (let i = 0; i < 1000 && !F.router.surveyed; i++) { s.run(1 / 30, null, 1 / 30); await new Promise((r) => setTimeout(r, 5)); }
{ const R = F.router; let n = 0, m = 0; for (; n < 3000 && !(R.maps.size && R.idle && !R.busy); n++) s.run(1 / 60, null, 1 / 60); const early = !G.waypoint; G.waypoint = { x: -900, z: -1900, label: 'Anywhere' }; for (; m < 3000 && !F.course; m++) s.run(1 / 60, null, 1 / 60); const l = F.course?.total ?? 0; G.waypoint = null; s.run(0.2);
  t.ok(early && n < 3000 && m < 150 && l > 1000, `the map for routes is made while nobody needs it, over ${n} frames, and the first line is there ${m} frames after the waypoint is set`); }
for (const [a, b, way] of [['grant', 'northbeach'], ['massacre', 'oldtownschool'], ['hamlin', 'alphonsus'], ['musicbox', 'wrigley', 'bike'], ['steppenwolf', 'kostka', 'bike'], ['brewster', 'diverseyharbor']]) {
  const r = await walk(a, b, way), [from, to] = [place(a).n, place(b).n];
  t.ok(r.ok && r.k < 2.2 && r.done, `${way === 'bike' ? 'by bike' : 'on foot'} from ${from} to ${to}, following the arrow: ${r.why ?? `${Math.round(r.total)} m (${r.k.toFixed(2)} times the straight line) in ${r.time.toFixed(0)} s, held up ${r.held} times${r.ok ? '' : `, ends ${r.end.toFixed(0)} m away`}`}`);
}
// Slanted walls at the mouth of a tunnel cut squares of the map in two. Whoever gets behind one of them while the route is already there, over the wall or
// from another direction, is led out again round its end.
{ const r = await walk('signal', 'hamilton', 'foot', [1195, -2048, 1178.6, -2052.25]); t.ok(r.ok, `out of the corner behind a wall that the route goes round: ${r.why ?? `${Math.round(r.total)} m in ${r.time.toFixed(0)} s, held up ${r.held} times${r.ok ? '' : `, ends ${r.end.toFixed(0)} m away`}`}`); }
// One pause of the garbage collector may fall into a slice, with other suites beside this one also two or three.
t.ok(existsSync('public/data/ways.bin') && F.router.surveyed && F.router.late < 5, `the survey of the map is in use, and ${F.router.late} slices of the work took longer than a frame has, the longest ${F.router.worst.toFixed(1)} ms`);

// ---- the survey: every street and every sidewalk can be followed from end to end, over the river too
{ const N = G.street.net, R = F.router, S = R.scout, w = S.w, B = W.play, fresh = S.bits.slice(); S.bits.fill(0); // only what the survey says, not what was felt out on the walks above
  const inside = (x, z) => { let c = false; for (let a = 0, b = B.length - 2; a < B.length; b = a, a += 2) if (B[a + 1] > z !== B[b + 1] > z && x < B[a] + ((z - B[a + 1]) * (B[b] - B[a])) / (B[b + 1] - B[a + 1])) c = !c; return c; };
  R.now('foot', [0, 0], [30, 30]); const M = [...R.maps].find(([k]) => k.startsWith('foot'))[1], flat = [];
  /** Is there a way beside this line, at most three squares off, from its first point to its last? Below a bridge it may go by a link, as routes do. */
  const follow = (p) => {
    const line = []; for (let a = 0; a + 3 < p.length; a += 2) { const dx = p[a + 2] - p[a], dz = p[a + 3] - p[a + 1], m = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 2)); for (let e = 0; e <= m; e++) { const x = p[a] + (dx * e) / m, z = p[a + 1] + (dz * e) / m; if (inside(x, z) && W.past(x, z)[0] < -12) line.push([x, z]); } }
    if (line.length < 8) return null;
    const zone = new Set(), [from, to] = [line[0], line[line.length - 1]].map(([x, z]) => S.at(x, z)), near = (k, t) => Math.max(Math.abs((k % w) - (t % w)), Math.abs(((k / w) | 0) - ((t / w) | 0))) <= 2;
    for (const [x, z] of line) { const k = S.at(x, z); if (k >= 0) for (let u = -3; u <= 3; u++) for (let v = -3; v <= 3; v++) zone.add(k + u + v * w); }
    const stack = [...zone].filter((k) => M[k] && near(k, from)), seen = new Set(stack);
    while (stack.length) { const k = stack.pop(); if (near(k, to)) return ''; for (let d = 0; d < 8; d++) { const t = k + DX[d] + DZ[d] * w; if (zone.has(t) && !seen.has(t) && M[t] && S.open(k, d)) { seen.add(t); stack.push(t); } } for (const [t] of S.links.get(k) ?? []) if (zone.has(t) && !seen.has(t) && M[t]) { seen.add(t); stack.push(t); } }
    return gridAt(...line[line.length >> 1]).text;
  };
  const all = (n, take) => { const l = []; for (let q = 0; q < n; q++) if (take(q)) { const e = follow(flat); if (e !== null) l.push(e); } return [l.length, l.filter(Boolean)]; };
  const [streets, shut] = all(N.links, (q) => N.kind[q] > RAMP && (N.street(q, flat), true)), [walks, gone] = all(N.walks, (q) => (N.trace(q, flat), true));
  // A passage through a terrace, and in some versions of the map two skywalks drawn down to the ground. And one path below a bridge that has a bend, so it is no link: 220 m round it instead of 87.
  const known = [['2725 N, 1511 W', 'Greenview Passage'], ['2823 N, 310 W', 'Commonwealth at the hospital'], ['1200 N, 2331 W', 'Division at the school'], ['2743 N, 100 W', 'the path below the bridge at the mouth of Diversey Harbor'], ['2436 N, 2042 W', 'the pool of the Midtown club, where the map has a path under a roof']], odd = [...shut, ...gone].filter((e) => !known.some(([q]) => q === e));
  t.ok(streets > 2000 && walks > 7000 && !odd.length, `${streets - shut.length} of ${streets} streets and ${walks - gone.length} of ${walks} sidewalks can be followed from end to end, the others are known: ${known.filter(([q]) => [...shut, ...gone].includes(q)).map(([, n]) => n).join(', ')}${odd.length ? `; not explained: ${odd.slice(0, 12).join('; ')}` : ''}`);
  // Two levels: a trail beside the expressway bridge, a path below a street bridge, a trail on a deck over a street.
  const two = [['the trail over the mouth of Diversey Harbor', [1514, -1425], [1514, -1350], 130], ['the path below the Damen Avenue Bridge', [-2353, -943], [-2317, -919], 80], ['the 606 over a street', [-2467, 635], [-2515, 650], 80]].map(([n, a, b, most]) => { const l = R.now('foot', a, b), m = l ? Math.round(span(l)) : 9999; return [`${n} ${m} m`, m <= most]; });
  t.ok(two.every(([, ok]) => ok), `where two levels cross: ${two.map(([n]) => n).join(', ')}`);
  // Out of a yard with no gate it goes over the nearest fence and not nowhere.
  const pen = [[-505, -3157], [-1201, -2947]].filter(([x, z]) => R.penned(M, S.at(x, z))), out = pen.map(([x, z]) => R.now('foot', [x, z], [x + 400, z + 300])); t.ok(out.every(Boolean), `out of a closed yard: ${out.map((l) => (l ? `${Math.round(span(l))} m` : 'no way')).join(', ') || 'there is none any more'}`);
  // From one bank of the river to the other, and to the far side of the expressway.
  const door = (id) => { const p = place(id), f = front({ x: p.x, z: p.z, place: id }); return [f.x, f.z]; }, far = PLACES.filter((p) => p.x < -900), here = PLACES.filter((p) => p.x > -300 && p.x < 900), rnd = dice(12), long = []; let most = 0, n = 0;
  for (const way of ['foot', 'bike']) for (let i = 0; i < 10; i++) { const a = far[(rnd() * far.length) | 0], b = here[(rnd() * here.length) | 0], [A, C] = [door(a.id), door(b.id)], l = R.now(way, A, C), k = l ? span(l) / Math.hypot(A[0] - C[0], A[1] - C[1]) : 99; n++; most = Math.max(most, k); if (k > 1.75) long.push(`${way} ${a.id} to ${b.id} ${k.toFixed(2)}`); }
  t.ok(!long.length, `${n} ways across the river, the longest ${most.toFixed(2)} times the straight line${long.length ? `: ${long.join(', ')}` : ''}`);
  S.bits.set(fresh); }

// ---- where there is no way, and other ways of travel
await s.go(1493, -700, {}); s.run(0.3); let got; F.probe({ x: 3000, z: 0, label: 'Out on the lake' }, (l) => { got = l; }); for (let i = 0; i < 900 && got === undefined; i++) s.run(1 / 30, null, 1 / 30);
const [min, mbike] = /^(\d+) min on foot, (\d+) min by bike$/.exec(F.tell(3000, 0)[1])?.slice(1).map(Number) ?? [0, 9];
t.ok(got === null && /^\d+ blocks/.test(F.tell(3000, 0)[0]) && min > mbike && F.tell(P.x, P.z)[0] === 'You are here', `nobody walks out on the lake (${F.tell(3000, 0).join('; ')})`);

// ---- a route to where one stands already has only one point
{ await s.go(-459, -3018, {}); let bad = ''; try { F.seek(P.x + 0.5, P.z); for (let i = 0; i < 90 && F.router.busy; i++) F.router.work(20); s.run(0.3); } catch (e) { bad = String(e); } F.router.stop(); F.course = null; F.key = ''; t.ok(!bad, `a route to one's own feet does no harm${bad && `: ${bad}`}`); }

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
