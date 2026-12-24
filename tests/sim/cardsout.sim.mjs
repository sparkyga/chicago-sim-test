// Think of a card, the rest: walking out at any moment, the notes under the tables, and three cards on the wall.
import { dice, pause, suite, THREE, work } from './boot.mjs';
import { cardroom, some } from './cardroom.mjs';
import { COUNT, NOTES, ROUND } from '../../src/landmarks/cards/act';
import { MARK, ROOM, TABLES, TAKEN } from '../../src/landmarks/cards/plan';
import { CHAIRS } from '../../src/landmarks/cards/room';
import { flight, RULE, scatter, speedOf, strength } from '../../src/landmarks/cards/wall';

const t = suite('cardsout'), { s, G, P, store, me, L, offered, K, stand, chair, until, go, calm } = await cardroom();

// ---------------------------------------------------------------- out of it at any moment
{
  const wrong = []; let n = 0; const steps = new Set();
  const out = async (at, first) => { if (first) { delete store.data.quests.cards; delete store.data.counts['cards:met']; } else { store.data.quests.cards = 1; store.data.counts[COUNT.note] = 1; } await chair(); if (offered() !== 'Sit down') { wrong.push(`${at}: "${offered()}"`); return; } s.tap('KeyE'); let got = false, said = false; await until(() => { if (K().state === 'count' && !got) { got = true; s.tap('KeyE'); } if (G.asks && !said) { said = true; s.tap(n % 2 ? 'Digit1' : 'Digit2'); } return !G.act; }, at, 1 / 15); steps.add(`${K().state}/${K().shot}`); if (G.act) { s.tap('KeyE'); if (G.act) s.tap('KeyX'); } await go(0.4); const c = calm(); if (c.length) wrong.push(`after ${at.toFixed(1)} s: ${c.join(', ')}`); n++; };
  for (let at = 0.2; at < 62; at += 3.1) await out(at, true); for (let at = 1; at < 64; at += 3.7) await out(at, false);
  t.ok(!wrong.length && steps.size >= 7, `left at ${n} different moments (${[...steps].join(', ')})${some(wrong)}`);
  store.data.quests.cards = 1; await chair(); s.tap('KeyE'); await until(() => K().state === 'count', 60); s.tap('KeyX'); const c = calm(); t.ok(!c.length, `X leaves him under his napkin${some(c)}`);
}
{
  await chair(); await go(1); const free = work(() => { for (let i = 0; i < 300; i++) K().update(1 / 60, K().at); }) / 300; s.tap('KeyE'); await until(() => K().star, 60).catch(() => {}); await until(() => K().state === 'count', 60); const wait1 = work(() => { for (let i = 0; i < 300; i++) K().update(1 / 60, K().at); }) / 300; s.tap('KeyX'); t.ok(free < 1 && wait1 < 1, `he costs ${free.toFixed(2)} ms a picture, under his napkin ${wait1.toFixed(2)}`);
}

// ---------------------------------------------------------------- the notes
{
  const HOME = [-1880, -640]; store.data.quests.cards = 1; for (const k of Object.values(COUNT)) delete store.data.counts[k]; await s.go(...HOME); s.run(0.5);
  await stand(21.5, 7.2, 0, -1); await go(0.5); { const l = s.said.findLast((q) => q.startsWith('Leopold')); t.ok(l === 'Leopold: Sit wherever you like.', l); }
  const at = async (i) => { const c = CHAIRS.find((q) => q.table === i); await stand(c.x - Math.cos(c.a) * 0.62, c.z + Math.sin(c.a) * 0.62); };
  await at(5); const lab = offered(); s.tap('KeyE'); await go(1.4); const one = !!G.act; s.tap('KeyE'); await go(1.6); const text = me.notes.get(5)?.text; s.tap('KeyE'); await go(0.4); const c = calm();
  t.ok(lab === 'Sit down' && one && text === 'I KNEW YOU WOULD SIT HERE' && store.data.counts[COUNT.note] === 1 && !c.length, `under the table one has chosen lies "${text}"${some(c)}`);
  const others = TABLES.map((_, i) => i).filter((i) => i && i !== 5 && !TAKEN.includes(i)), read = []; for (const i of others) { await at(i); const l = offered(); s.tap('KeyE'); await go(1); read.push(l === 'Look under the table' ? me.notes.get(i)?.text : l); s.tap('KeyE'); await go(0.3); if (G.act) read.push('stuck'); }
  t.ok(read.join() === NOTES.slice(0, others.length).join(), `under the others: ${read.join(' ')}`);
  await stand(MARK.x, MARK.z); t.ok(offered() !== 'Throw the pack', 'the pack is not lent before the next visit'); await s.go(...HOME); s.run(0.5); await stand(MARK.x, MARK.z); t.ok(offered() === 'Throw the pack' && !me.notes.size, `the next time there is "${offered()}"`);
  await chair(); t.ok(offered() === 'Sit down', 'and he does the trick again');
}
// ---------------------------------------------------------------- the wall
{
  const r = dice(7), N = 10000, H = Array(8).fill(0), G2 = Array(8).fill(0); let sum = 0, good = 0;
  for (let i = 0; i < N; i++) { const n = scatter({ v: speedOf(strength(r() * 2.1)), up: (r() - 0.35) * 0.9, left: (r() - 0.5) * 0.8 }, ROUND.far, r).filter((h) => h.sticks).length; sum += n; H[Math.min(7, n)]++; }
  let best = [0, 0]; for (let p = 0.3; p < 0.9; p += 0.05) for (let u = -0.1; u < 0.5; u += 0.05) { const f = flight({ v: speedOf(p), up: u, left: 0 }, ROUND.far), k = Math.abs(f.v - 8) + Math.hypot(f.fall, f.side) / 12; if (!best[0] || k < best[2]) best = [p, u, k]; }
  for (let i = 0; i < 4000; i++) { const n = scatter({ v: speedOf(best[0]), up: best[1], left: 0 }, ROUND.far, r).filter((h) => h.sticks).length; good += n; G2[Math.min(7, n)]++; } const share = (h, n, k) => (100 * h.slice(k).reduce((a, b) => a + b, 0)) / n;
  t.ok(sum / N > 0.4 && sum / N < 1.4 && share(H, N, 5) < 2, `10,000 throws at random: ${(sum / N).toFixed(2)} cards stay, none ${(100 * H[0] / N).toFixed(0)} %, three or more ${share(H, N, 3).toFixed(1)} %, five or more ${share(H, N, 5).toFixed(2)} %`);
  t.ok(good / 4000 > 2 && good / 4000 < 3.3 && share(G2, 4000, 1) > 85 && share(G2, 4000, 5) > 4 && share(G2, 4000, 5) < 16, `good ones (strength ${best[0].toFixed(2)}, ${(best[1] * 57.3).toFixed(0)} degrees up): ${(good / 4000).toFixed(2)}, at least one ${share(G2, 4000, 1).toFixed(0)} %, three ${share(G2, 4000, 3).toFixed(0)} %, five ${share(G2, 4000, 5).toFixed(1)} %`);
  const hit = scatter({ v: speedOf(0.6), up: 0.2, left: 0 }, ROUND.far, r, 4000); t.ok(hit.every((h) => h.sticks === (h.off < RULE.flat && h.v > RULE.slow && h.v < RULE.fast)), `a card stays within ${RULE.flat} degrees and between ${RULE.slow} and ${RULE.fast} m/s`);
}
{
  const wrong = [], tosses = []; Math.random = dice(11);
  for (let k = 0; k < 6; k++) {
    await stand(MARK.x, MARK.z); s.tap('KeyE'); if (!G.act) { wrong.push('no game'); break; }
    for (let i = 0; i < ROUND.throws; i++) { if (!(await until(() => me.state().st === 'aim', 9))) wrong.push(`throw ${i}: ${me.state().st}`); s.input.set('Space', true); await go(0.5 + 0.05 * k); s.input.set('Space', false); if (!(await until(() => me.state().st === 'fly', 2))) wrong.push('it did not fly'); }
    if (!(await until(() => me.state().st === 'card', 12))) wrong.push('no end'); tosses.push(...me.state().rows); const on = K().cards.all.filter((l) => l.on); if (on.some((l) => !(l.p.x >= ROOM.x0 && l.p.x < ROOM.x1 && l.p.y > -0.01 && l.p.y < ROOM.top))) wrong.push('a card outside of the room'); if (k === 5) { s.tap('Space'); await go(0.3); if (me.state().st !== 'aim' || me.state().rows.length) wrong.push('no second round'); } s.tap('KeyE'); await go(0.3); wrong.push(...calm());
  }
  const best = store.data.best.cards; t.ok(!wrong.length && tosses.length === 18 && best === Math.max(...tosses) && store.data.counts['rounds:cards'] === 6, `six rounds: ${tosses.join(' ')}, best ${best}${some(wrong)}`);
  t.ok(!!store.data.counts[COUNT.visor] === best >= 3, `the visor: ${best >= 3 ? 'three on the wall, it is there' : 'not yet'}`);
  await stand(MARK.x, MARK.z); s.tap('KeyE'); await go(44, 1 / 15); t.ok(me.state().st === 'card', 'whoever only looks at the wall is done after 40 seconds'); s.tap('KeyE'); await go(0.3);
  for (const q of [0.1, 0.4]) { await stand(MARK.x, MARK.z); s.tap('KeyE'); s.input.set('Space', true); await go(q + 0.2); if (q > 0.2) { s.input.set('Space', false); await go(0.4); } s.tap('KeyE'); s.input.set('Space', false); await go(1); const c = calm(); if (c.length || K().cards.all.some((l) => l.on && l.p.y > 0.9 && Math.abs(l.p.x - ROOM.x0) > 0.05 && q < 0.2)) wrong.push(`left in the middle: ${c}`); }
  t.ok(!wrong.length, `left with the arm up and with the cards in the air${some(wrong)}`);
}
// ---------------------------------------------------------------- what it takes
{
  const root = G.sites.live.get('cards-room').root, house = G.sites.live.get('cards-house').root, count = (o) => { let tri = 0, calls = 0; o.traverseVisible((m) => { if (!m.isMesh) return; const g = m.geometry, k = m.isInstancedMesh ? m.count : g.isInstancedBufferGeometry ? g.instanceCount : 1; if (!k) return; tri += ((g.index ? g.index.count : g.attributes.position.count) / 3) * k; calls++; }); return [Math.round(tri), calls]; };
  await chair(); await go(1); const a = count(root), b = count(house); t.ok(a[0] + b[0] < 90000 && a[1] + b[1] <= 30, `${a[0]} triangles in ${a[1]} calls inside, ${b[0]} in ${b[1]} outside`); void THREE;
}
await pause(); t.done();
