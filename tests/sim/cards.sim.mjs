// Think of a card: the orders, the way in, the trick from the first word to the last, the wrong answer.
import { readFileSync } from 'node:fs';
import { pause, suite } from './boot.mjs';
import { B, cardroom, some } from './cardroom.mjs';
import { QUESTS } from '../../src/game/quests';
import { COUNT } from '../../src/landmarks/cards/act';
import { card, called, ends, ORDERS, walk, word } from '../../src/landmarks/cards/orders';
import { inWords, NEW, nth, read, READINGS } from '../../src/landmarks/cards/palm';
import { DOOR, HOUSE, ROOM, SPOT_, TABLES, TOP } from '../../src/landmarks/cards/plan';
import { CHAIRS } from '../../src/landmarks/cards/room';
import { FRESH } from '../../src/core/save';

const t = suite('cards');

// ---------------------------------------------------------------- the orders
{
  const wrong = [];
  ORDERS.forEach((o, i) => { if (o.length !== 28 || new Set(o).size !== 28 || o.some((c) => !(c >= 0 && c < 52))) wrong.push(`order ${i} has cards twice`); for (let k = 0; k < 7; k++) if (walk(o, k) !== ends[i]) wrong.push(`order ${i} from ${k}: ${called(o[walk(o, k)])}`); if (ends[i] < 7) wrong.push(`order ${i} ends in the first row`); });
  const last = ORDERS.map((o, i) => o[ends[i]]); t.ok(ORDERS.length === 9 && !wrong.length && new Set(last).size === 9, `nine orders, from every card of the first row the same end, nine different ones: ${last.map(called).join(', ')}${some(wrong)}`);
  const want = JSON.parse(readFileSync(`${process.env.SIM_ROOT}/.v2/briefs/w3-cards/decks.json`, 'utf8').toString()).decks; t.ok(want.every((d, i) => card(d.card) === last[i] && d.cards.every((c, k) => card(c) === ORDERS[i][k])), 'they are those that were checked beforehand');
  t.ok(Array.from({ length: 13 }, (_, c) => word(c).length).join('') === '3354435543454', 'three to five letters in every word');
}
// ---------------------------------------------------------------- what is in a hand
{
  t.ok(inWords(412) === 'four hundred and twelve' && inWords(31) === 'thirty-one' && nth(32) === 'thirty-second' && nth(20) === 'twentieth' && nth(12) === 'twelfth' && inWords(1005) === 'one thousand and five', `${inWords(412)}, ${nth(32)}, ${nth(20)}, ${inWords(1005)}`);
  const now = { hour: 14, rain: false, night: false }, none = read(structuredClone(FRESH), now), full = structuredClone(FRESH);
  Object.assign(full, { xp: 9000, door: true, places: Array.from({ length: 31 }, (_, i) => `p${i}`), quests: { movie: 1, hotdog: 1, dibs: 1, dryer: 1 }, best: { homer: 412.3, hoops: 11 }, far: { water: 12 } }); full.fish.junk.boot = 2; full.look.hat = 'hotdog'; full.look.glasses = 'round';
  t.ok(none.lines.join() === NEW.join(), `a new save: "${none.lines[0]}"`);
  const seen = new Set(), bad = []; let last = 0, same = 0; for (let i = 0; i < 400; i++) { const r = read(full, { hour: i % 24, rain: i % 5 === 0, night: i % 3 === 0 }, last); if (r.mask === last) same++; last = r.mask; if (r.lines.length !== 3 || new Set(r.lines).size !== 3) bad.push(r.lines.length); for (const l of r.lines) { seen.add(l); if (/undefined|NaN|null|\bno (feet|places)/.test(l) || l.length > 95) bad.push(l); } }
  t.ok(!bad.length && !same, `400 hands: three things each, never the same three twice running${some(bad)}`);
  const all = READINGS.map((r) => r.line(full, { hour: 3, rain: true, night: true })); t.ok(all.every((l) => typeof l === 'string'), `all ${READINGS.length} can come true: ${all.filter((_, i) => i > 5).join(' / ')}`);
  t.ok([...seen].some((l) => l.startsWith('Four hundred and twelve feet')) && [...seen].some((l) => l.includes('thirty-second twice')), `${seen.size} different lines were heard`);
}

const { s, G, P, store, me, body, L, offered, K, stand, chair, until, go, calm } = await cardroom({ counts: { 'kit:old': 2 } });

// ---------------------------------------------------------------- the way in
{
  const pin = QUESTS.find((q) => q.id === 'cards'), [lx, , lz] = B.local(pin.x, 0, pin.z); t.ok(Math.abs(lx - DOOR.x) < 0.6 && lz > HOUSE.deep + 0.8 && lz < HOUSE.deep + 3.2, `the pin is on the sidewalk at the side door (${(lz - HOUSE.deep).toFixed(1)} m out)`);
  await stand(DOOR.x + 0.1, HOUSE.deep + 2, 0, -1); const out = G.inside; s.hold(['KeyW'], 1.6); const [, y, z] = L(); t.ok(!out && z < ROOM.z1 - 0.6 && G.inside && Math.abs(y) < 0.05, `straight ahead from there one stands in the room (${(ROOM.z1 - z).toFixed(1)} m behind the door)`);
  const [cx, , cz] = B.world(CHAIRS[0].x + 0.6, 0, CHAIRS[0].z); s.face(cx, cz); s.hold(['KeyW'], 6, () => offered() === 'Sit down'); t.ok(offered() === 'Sit down', `and straight on to the only chair at his table: "${offered()}"`);
  const wrong = []; let n = 0; for (const [x, z2] of [[17.0, 6.2], [20.3, 5.4], [20.3, 2.2], [22.2, 7.2], [25.0, 2.4], [26.8, 5.0]]) for (let k = 0; k < 12; k++) { await stand(x, z2, Math.cos(k * 0.5236), Math.sin(k * 0.5236)); let door = false; s.hold(['KeyW'], 1.7, () => { const [a, , b] = L(); if (b > ROOM.z1 && Math.abs(a - DOOR.x) < 0.7) door = true; }); const [a, h, b] = L(); n++; if ((!door && (a < ROOM.x0 || a > ROOM.x1 + 0.1 || b < ROOM.z0 || b > ROOM.z1 + 0.1)) || h > 1) wrong.push(`from ${x},${z2} to ${a.toFixed(1)},${b.toFixed(1)},${h.toFixed(1)}`); }
  t.ok(!wrong.length, `${n} walks through the room end in the room or on the street, and nobody is on a table${some(wrong)}`);
}

// ---------------------------------------------------------------- once, from the first word to the last
{
  await chair(); const xp = store.data.xp, from = s.said.length; s.tap('KeyE'); t.ok(!!G.act && G.act.music === 'none' && body.contains('attable'), 'sitting down begins it, without music');
  const palm = await until(() => K().shot === 'palm', 30), dealt = await until(() => K().state === 'count', 90), C = K().cards.all, order = K().order, face = C.slice(0, 28).map((l) => l.face), flat = C.slice(0, 28).filter((l) => l.on && Math.abs(l.p.y - TOP) < 0.01).length;
  t.ok(palm && dealt && flat === 28 && face.join() === ORDERS[order].join() && C.slice(28).every((l) => !l.on), `he reads the hand and deals ${flat} cards, order ${order}`);
  const lines = s.said.slice(from).filter((l) => l.startsWith('Leopold')); t.ok(lines.length >= 10 && lines.some((l) => /Say I take the/.test(l)) && lines.some((l) => /Do not tell me/.test(l)), `${lines.length} lines, the longest has ${Math.max(...lines.map((l) => l.length - 9))} letters`);
  s.frame(); const keys = G.act.keys.map((k) => k.label).join(); t.ok(keys === 'Got it,View,Leave' && K().leo.napkin.mesh.visible, `he waits under his napkin (${keys})`);
  await go(130, 1 / 15); t.ok(K().state === 'count' && G.act, 'for more than two minutes, if need be');
  P.yaw += 0.3; s.input.set('KeyV', true); s.frame(); s.input.set('KeyV', false); await go(1); t.ok(me.side && store.data.camera.foot === 'first', 'V looks up from the table and leaves the usual view as it is');
  s.tap('KeyE'); const thrown = await until(() => K().star, 20), l = K().star; await until(() => K().state === 'ask', 20); const down = C.filter((q) => q.on && q !== l && (Math.abs(q.p.y) < 0.02 || Math.abs(q.p.y - TOP) < 0.02)).length, head = C.filter((q) => q.on && q.p.y > 1.4 && q !== l).length;
  t.ok(thrown && l.face === ORDERS[order][ends[order]] && Math.hypot(l.p.x - SPOT_.x, l.p.y - SPOT_.y, l.p.z - SPOT_.z) < 0.01, `on the wall stays ${called(l.face)}`); t.ok(down + head === 27 && head <= 1, `${down} lie on floor and table, ${head} on his head`);
  await go(2); t.ok(G.asks, 'and he asks'); s.tap('Digit1'); await pause(); const done = await until(() => G.quests.has('cards'), 30); s.run(0.1); t.ok(done && store.data.xp - xp >= 200 && store.data.counts[COUNT.card] === l.face + 1 && Date.now() - store.data.counts[COUNT.date] < 60000, `"That is mine": quest done, ${store.data.xp - xp} XP, the card and the day are kept`);
  const over = await until(() => !G.act, 12); await go(1); let kept = 0; for (const id of ['cards-room', 'cards-house']) G.sites.live.get(id).root.traverse((o) => { if (o.isMesh && o.material.map?.image?.width === 226) kept++; });
  const c = calm(); t.ok(over && !c.length, `after that one stands in the room again${some(c)}`); t.ok(kept === 2, `the card hangs on the ceiling and on the brick outside (${kept})`);
  s.run(12, null, 1 / 30); const [hx, hz] = [K().leo.x, K().leo.z]; t.ok(Math.hypot(hx - (TABLES[0].x - 0.74), hz - TABLES[0].z) < 0.05 && K().leo.napkin.mesh.visible, 'and he is back behind his table, wiping his hands');
}
// ---------------------------------------------------------------- not mine, three times
{
  await chair(); s.tap('KeyE'); const orders = [], bad = []; await until(() => K().state === 'count', 60);
  for (let i = 0; i < 4; i++) {
    orders.push(K().order); const O = ORDERS[K().order], C = K().cards.all; if (C.slice(0, 28).some((l, k) => !l.on || l.face !== O[k] || Math.abs(l.p.y - TOP) > 0.01)) bad.push(`round ${i}: other cards on the table`); await go(0.5); s.tap('KeyE'); await until(() => K().state === 'ask', 30); if (K().star.face !== O[ends[K().order]]) bad.push(`round ${i}: the wrong card`); await go(0.3); s.tap(i < 3 ? 'Digit2' : 'Digit1'); await pause(); if (i < 3 && !(await until(() => K().state === 'count', 40))) bad.push(`round ${i}: nothing new on the table`);
  }
  await until(() => !G.act, 40); const c = calm(); t.ok(!bad.length && new Set(orders).size === 4 && !c.length, `COUNT AGAIN three times, each time another order (${orders}), then it is mine${some([...bad, ...c])}`);
}
// ---------------------------------------------------------------- all nine
{
  const got = [], T0 = Date.now(); for (let i = 0; i < 9; i++) { store.data.counts[COUNT.order] = i; await chair(); s.tap('KeyE'); await until(() => K().state === 'count', 60, 1 / 15); s.tap('Space'); await until(() => K().state === 'ask', 30, 1 / 15); got.push(K().star?.face); s.tap('KeyE'); s.tap('Backspace'); await pause(); s.run(0.2); if (G.act) { s.tap('KeyE'); } }
  t.ok(got.every((f, i) => f === ORDERS[i][ends[i]]) && store.data.counts[COUNT.order] === 0, `all nine orders played: ${got.map((f) => called(f ?? 0).slice(4)).join(', ')} (${((Date.now() - T0) / 1000).toFixed(0)} s)`);
}
await pause(); t.done();
