// The gap at Cortland Street: the numbers of the jump, the rules of the bridge, and no way to be left on it, under it or in it.
import { boot, suite, pause } from './boot.mjs';
import { angle, CAB, DEG, ENGINES, FT, gapAt, Leap } from '../../src/landmarks/gap/model';
import { MEDALS, TOP } from '../../src/landmarks/gap/sign';
import { WAY } from '../../src/landmarks/exteriors/river';
import { spot, top } from '../../src/landmarks/exteriors/crossings';

const t = suite('gap'), feet = (l) => (l.gap - gapAt(0)) * FT, list = (a) => (a.length ? `: ${a.slice(0, 6).join('; ')}` : '');
const fly = (w, how, e = CAB, slick = 0) => { const l = new Leap(w, e, slick); for (let i = 0; i < 12000 && !l.done; i++) { if (how && l.part === 'air' && i % 6 === 0) { const f = l.ahead(); l.nose = how === 'best' ? (f.miss > 0.06 ? -1 : f.miss < -0.06 ? 1 : 0) : how; } l.step(); } return l; };
// The whole range of waits in steps of a tenth of a second.
{ const odd = [], raw = []; let best = 0, at = 0, plain = 0, last = -1, lands = true, stuck = 0, flat = 0;
  for (let w = 0; w <= 40; w += 0.1) { const l = fly(w, 'best'), q = fly(w, 0); if (!l.done || !q.done) stuck++; if (l.landed) { if (!lands) odd.push(`lands again at ${w.toFixed(1)}`); if (feet(l) <= last) odd.push(`less air at ${w.toFixed(1)}`); last = feet(l); best = last; at = w; if (l.past > 14.4 * Math.cos(angle(l.t)) - 0.5) flat++; } else lands = false; if (q.landed) plain = feet(q); raw.push(l); }
  t.ok(!odd.length && !stuck, `401 waits: every tenth of a second is worth more air, up to one last moment, and all of them end${list(odd)}`);
  t.ok(best > TOP + 0.5 && best < TOP + 4, `the most the cab can do is ${best.toFixed(1)} ft after ${at.toFixed(1)} s; medals at ${MEDALS} and ${TOP}`);
  t.ok(plain > MEDALS[1] && plain < MEDALS[2], `with the button alone ${plain.toFixed(1)} ft: silver, but not gold`);
  t.ok(flat === 0, 'whoever lands, lands on the leaf and not in the street behind it');
  const ends = new Set(raw.map((l) => l.end)); t.ok(ends.has('short') && ends.has('back') && raw.at(-1).end === 'back', `too late is the river, far too late is back down the leaf (${[...ends]})`);
  t.ok(fly(12, 1).end === 'tail' && fly(12, -1).end === 'nose', 'a nose held up or down all the way ends in the river');
  let snow = 0; for (let w = 0; w < 25; w += 0.1) { const l = fly(w, 'best', CAB, 4); if (l.landed) snow = feet(l); } t.ok(snow > MEDALS[2] && snow <= best, `on snow ${snow.toFixed(1)} ft are possible, gold as well`);
  const own = Object.entries(ENGINES).map(([k, e]) => { let b = 0; for (let w = 0; w < 30; w += 0.1) { const l = fly(w, 'best', e); if (l.landed) b = Math.max(b, feet(l)); } return [k, b]; }); t.ok(own.every(([, b]) => b > 8), `others: ${own.map(([k, b]) => `${k} ${b.toFixed(0)} ft`).join(', ')}`);
}

const s = await boot({ settings: { life: 0 } }), { player: P, world: W, game: G, garage } = s, w = WAY.cortland, at = (q, o) => spot(w, q, o);
const stand = async (q, o, yaw = 0) => { const [x, z] = at(q, o); await s.put(x, z, yaw, 9); s.run(0.3); }, X = () => G.gap, label = () => G.prompts.current?.label ?? '', whole = () => [10, 18, 26.3, 34, 42].every((q) => [-5, 5].every((o) => { const [x, z] = at(q, o); return Math.abs(W.floor(x, z, 9).y - top(w, q)) < 0.1; }));
const until = (f, max = 90) => { for (let i = 0; i < max * 30; i++) { if (f()) return true; s.frame(1 / 30); } return false; };
// Since September 2025 no car crosses it: barricades from curb to curb on both sides, nobody on wheels turns in there, and whoever walks gets past them.
{ for (let i = 0; i < 400 && !G.street.net; i++) { s.frame(); await pause(5); } const N = G.street.net, ways = N.near(...at(26, 0), 40, []).flatMap((l) => [l * 2, l * 2 + 1]).filter((v) => { const k = N.first(v); return k >= 0 && [0, N.path(k).n - 1].some((i) => { const q = X().S.at(N.path(k).x[i], N.path(k).z[i]); return q[0] > 8 && q[0] < 45 && Math.abs(q[1]) < 12; }); }), gaps = [], shut = [];
  for (const [q, a, b, walk] of [[-46, -5, 7.2, 9], [79, -3.5, 10.2, 12]]) { await stand(q - Math.sign(q) * 9, walk); const y = W.surface(...at(q, walk)).y, free = (o) => { const r = W.collision.resolve(...at(q, o), y, y + 1.8, 0.34, 0.55); return !r.hx && !r.hz; }; for (let o = a; o <= b; o += 0.1) if (free(o)) gaps.push(`${q} ${o.toFixed(1)}`); if (!free(walk)) shut.push(q); }
  t.ok(ways.length > 1 && ways.every((v) => N.shut[v]) && !gaps.length && !shut.length, `closed to cars: ${ways.length} ways end there, the street is barred, the walk is open${list([...gaps, ...shut])}`); }
// Closed it is a bridge.
await stand(41.8, -11.4); t.ok(whole() && X().S.ready, 'shut, the street lies there from bank to bank');
t.ok(label() === 'Ring the bridge bell' && !G.gap.drive, 'at the bell there is a bell, and no cab yet');
// The first time.
s.said.length = 0; s.tap('KeyE'); const xp = s.store.data.counts['ext:bell']; t.ok(xp === 1 && X().act, 'ringing it pays as before, and starts something');
G.races.open('bridges'); t.ok(s.said.some((l) => /came first/.test(l)) && !G.races.card, 'no race begins under it now');
t.ok(until(() => X().S.a > 0.3, 40), 'after the lamps and the gates it opens'); { const [x, z] = at(26.3, 5); t.ok(W.floor(x, z, 9).kind === 'water', 'there is a river where the street was'); }
{ const [x, z] = at(41.6, -12); P.x = x; P.z = z; s.face(...at(20, -12)); s.hold(['KeyW', 'ShiftLeft'], 2.5); t.ok(P.y > 6 && X().S.at(P.x, P.z)[0] > 40.4, 'one cannot walk over the edge'); }
t.ok(until(() => X().ducks.on, 40), 'and a duck swims through'); { s.run(0.3); const on = !!G.act, x = P.x; s.run(3); s.tap('KeyE'); s.run(0.3); t.ok(on && !G.act && P.x === x && X().ducks.on, 'the first one is looked at from the river, until one looks away'); } t.ok(until(() => !X().act, 60) && X().S.a === 0 && whole() && X().S.gate[0] === 0, 'then it is shut again, gates up');
t.ok(G.quests.at('gap') === 1 && !G.quests.has('gap') && G.claims.free('cortland', 'x'), 'the journal knows about the cab, the place is free');
// Somebody on the deck.
{ s.run(0.2); s.tap('KeyE'); const ok = X().act; await stand(20, 5); s.said.length = 0; s.run(8); t.ok(ok && X().S.a === 0 && s.said.some((l) => W2(l)), `with somebody on it nothing moves (${s.said.join(' / ')})`); await stand(-6, 5); t.ok(until(() => X().S.a > 0.2, 20), 'and once they are off, it does');
  const [x, z] = at(18, 5); P.x = x; P.z = z; P.y = top(w, 18) + 6; P.grounded = false; s.run(0.1); t.ok(X().act?.part === 'down', 'whoever comes down on it from above is let down'); await stand(-6, 5); until(() => !X().act, 60); t.ok(X().S.a === 0 && whole(), 'and it is a bridge again'); }
function W2(l) { return /bridge|standing|middle/i.test(l); }

// Into the cab.
const line = async () => { const D = X().drive, [x, z] = D.car.forward(0.2, -1.7); await s.put(x, z, 0, 9); s.run(0.3); }, board = async () => { await line(); if (label() !== 'Get in') return false; s.tap('KeyE'); await pause(); s.run(0.2); return !!X().drive.act; };
await stand(-34, 1.5); t.ok(await board(), 'at the line one gets into the cab');
const jump = (wait, nose, dt = 1 / 60) => { const D = X().drive; s.input.set('Space', true); s.frame(dt); s.input.set('Space', false); while (D.T < wait - dt * 0.51) s.frame(dt); D.T = wait; D.press(0); for (let i = 0; i < 40 / dt && D.phase !== 'over'; i++) { const l = D.leap, air = l.part === 'air', f = air && nose === 'best' ? (l.ahead().miss > 0.05 ? 1 : -1) : 0; s.input.set('KeyW', f > 0); s.input.set('KeyS', f < 0); s.frame(dt); } s.input.set('KeyW', false); s.input.set('KeyS', false); return { ...D.outcome, xp: s.store.data.best.gap }; };
{ const l = fly(8), o = jump(8, 0); t.ok(Math.abs(o.feet - feet(l)) < 0.06 && o.end === l.end && G.quests.has('gap') && G.quests.at('gapbus') === 0 && s.store.data.counts['hint:gapbus'] === 1 && s.store.data.best.gap === o.feet, `eight seconds: ${o.feet} ft as in the model, the quest is done, and the journal has a hint what else could do it`); }
{ const r = [1 / 30, 1 / 60, 1 / 144].map((dt) => { s.run(0.5); s.tap('Space'); const o = jump(11, 0, dt); return `${o.feet} ${o.miss.toFixed(2)}`; }); t.ok(new Set(r).size === 1, `the same at 30, 60 and 144 frames a second: ${[...new Set(r)].join(', ')}`); }
{ const D = X().drive; s.run(0.5); const t0 = D.phase; s.input.set('Space', true); s.frame(); s.input.set('Space', false); t.ok(t0 === 'over' && D.phase === 'line' && X().S.a === 0, 'Space, and in the next frame the cab is back on its line'); }
{ const b = s.store.data.best.gap, o = jump(19, 0); t.ok(o.end === 'short' && o.feet === 0 && s.store.data.best.gap === b, 'the river does not count'); s.run(3); t.ok(X().drive.car.y < 0.2 && X().drive.car.y > -2.5, `it floats (${X().drive.car.y.toFixed(1)} m)`); s.tap('Space'); const q = jump(26, 0); t.ok(q.end === 'back', 'far too late it comes back down'); s.tap('Space'); }
// A landing counts from the moment it is one, for people in a hurry as well.
{ const D = X().drive, kept = s.store.data.best.gap; for (const k of ['Space', 'KeyE']) { delete s.store.data.best.gap; if (!D.act) await board(); if (D.phase !== 'line') { s.run(0.5); s.tap('Space'); } D.press(0); for (let i = 0; i < 9000 && D.phase !== 'down'; i++) { if (D.phase === 'wait' && D.T >= 7) D.press(0); s.frame(1 / 60); } s.run(0.4); s.tap(k); s.run(0.2); t.ok(s.store.data.best.gap > 10 && (k === 'Space' ? D.phase === 'line' : !D.act), `${k} right after the wheels touch: ${s.store.data.best.gap} ft are kept`); } s.store.data.best.gap = kept; s.run(5); }
// Out of it at every moment, by E, by a jump on the map and by another act.
{ const bad = [], D = X().drive; let n = 0;
  for (const how of ['KeyE', 'go', 'cancel']) for (const when of [0, 3, 14, 18.5, 19.4, 20.6, 22, 25]) {
    if (!D.act && !(await board())) { bad.push(`${how} at ${when}: no way in`); break; } n++; if (D.phase !== 'line') { s.run(0.5); s.tap('Space'); }
    if (when) { D.press(0); for (let i = 0; i < when * 30; i++) { if (D.phase === 'wait' && D.T >= 14) D.press(0); s.frame(1 / 30); } }
    if (how === 'KeyE') { s.tap('KeyE'); if (D.act) { s.run(4); s.tap('KeyE'); } } else if (how === 'cancel') G.leaveAct(); else await s.go(-1240, 372);
    s.run(9); const [q, o] = X().S.at(P.x, P.z), y = W.floor(P.x, P.z, P.y + 0.5).y; if (D.act || G.act || X().S.a !== 0 || !whole() || (q > 8 && q < 44) || P.swimming || Math.abs(P.y - y) > 0.3) bad.push(`${how} at ${when}: ${q.toFixed(0)}, ${o.toFixed(0)}, ${P.y.toFixed(1)}, leaf ${X().S.a.toFixed(2)}`); if (!G.claims.free('cortland', 'x')) bad.push(`${how} at ${when}: place still taken`);
  }
  t.ok(!bad.length, `left ${n} times at eight moments in three ways: on dry ground beside the line, bridge shut${list(bad)}`); }
// Far away in the middle of it.
await stand(41.8, -11.4); s.tap('KeyE'); s.run(14); await s.go(1500, -200); s.run(0.5); await stand(-20, 5); t.ok(whole() && X().S.a === 0 && !X().act, 'whoever leaves town while it is open finds a bridge on coming back');
// A race on the river has the right of way.
{ await stand(41.8, -11.4); const real = G.races.update; G.races.update = () => {}; G.races.on = { course: { id: 'bridges' } }; s.said.length = 0; const f = G.races.keys; G.races.keys = () => {}; s.tap('KeyE'); const no = !X().act && s.said.some((l) => /Boats first/.test(l)); G.races.on = null; G.races.keys = f; G.races.update = real; t.ok(no, 'while a race is on, the bell only rings'); }
// One's own bus.
{ await stand(-28, 5); garage.board('bus', ...at(-24, 5.4), P.yaw); s.run(0.3); garage.leave(); s.run(0.3); await line(); s.tap('KeyE'); await pause(); s.run(0.1); if (G.asking) { G.answer(1); await pause(); await pause(); s.run(0.3); } const D = X().drive, on = D.act && D.car.def.id === 'bus', b = s.store.data.best.gap; const o = on ? jump(9, 'best') : null; t.ok(on && o.feet > 5 && G.quests.has('gapbus') && s.store.data.best.gap === b, `that was a bus: ${o?.end} ${o?.feet} ft, and it does not count for the cab`); if (D.act) { s.tap('KeyE'); s.run(4); } }
// With traffic: cars wait at the gates, nobody drives into the river or walks off the edge.
{ G.settings.life = 2; for (let i = 0; i < 600 && !G.street.net; i++) await pause(5); await stand(41.8, -11.4); const T = G.street.traffic, F = G.street.walkers; s.run(20); let wet = [], held = 0, seen = 0, up = 0, rung = 0;
  for (let n = 0; n < 6; n++) { until(() => !X().act, 90); s.run(3); const [x, z] = at(41.8, -11.4); P.x = x; P.z = z; s.run(0.2); s.tap('KeyE'); if (X().act) rung++; for (let i = 0; i < 90 * 30 && X().act; i++) { s.frame(1 / 30); if (X().S.a > 0.02) { up++; for (const c of T.cars) { const [q, o] = X().S.at(c.x, c.z); if (Math.abs(o) < 14 && q > -40 && q < 90) { seen++; if (c.v < 0.2) held++; if (q > 13 && q < 39.5 && c.y > 3) wet.push(`a car at ${q.toFixed(0)}`); } } for (const v of F.all) { const [q, o] = X().S.at(v.p.x, v.p.z); if (Math.abs(o) < 15 && q > 13 && q < 39.5) wet.push(`a walker at ${q.toFixed(0)}`); } } } }
  t.ok(rung === 6 && up > 100 && !wet.length, `opened ${rung} times with traffic: ${seen ? Math.round(100 * held / seen) : 0} % of the cars near by stand and wait, none in the river${list(wet)}`); G.settings.life = 0; s.run(1); }
t.ok(angle(0) === 0 && angle(60) / DEG < 73, 'it never stands upright');
t.done();
