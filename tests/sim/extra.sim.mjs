// Extra wanted: the scenes with every kind of actor, and the scissors. The lot and the theatre are in `extraday`.
import { dice, suite } from './boot.mjs';
import { cut } from '../../src/landmarks/extra/cutter';
import { NONE, STEP } from '../../src/landmarks/extra/plan';
import { ORDER, pack, Player, Recorder, REELS, review, titleOf, unpack, VERSION } from '../../src/landmarks/extra/takes';

const t = suite('extra'), LOOK = { skin: 'tan', hair: 'short', hairColor: 'brown', top: 'red', bottom: 'jeans', hat: 'none', glasses: 'none', walk: 'plain' };
/** Play a scene with a bot and keep its keys. */
const act = (id, bot) => { const R = REELS[id](), rec = new Recorder(); let n = 0; while (!R.over && n++ < 6000) { const k = { ...NONE, ...bot(R.t, R) }; rec.add(k); R.step(k); } return { R, take: { id, keys: rec.keys } }; };
const what = (R, w) => R.log.filter((e) => e[1] === w), wild = (seed) => { const d = dice(seed); let k = NONE, until = 0; return (q) => { if (q > until) { until = q + 0.05 + d() * 1.2; k = { left: d() < 0.3, right: d() < 0.4, duck: d() < 0.35, jump: d() < 0.25 }; } return k; }; };

// ------------------------------------------------------------------ the scenes
{
  const good = act('plank', (q) => ({ duck: (q > 5.2 && q < 6) || (q > 7.75 && q < 8.6) || (q > 17.7 && q < 18.7), jump: q > 12.35 && q < 12.5 })).R, none = act('plank', () => ({})).R, low = act('plank', () => ({ duck: true })).R;
  t.ok(what(good, 'hit').length === 0 && what(good, 'law').length === 1, `whoever ducks, ducks, jumps and ducks is never hit, and the law is (${what(good, 'miss').length} misses)`);
  t.ok(what(none, 'hit').length === 4 && !what(none, 'law').length, `whoever does nothing is hit four times, and the law never (${what(none, 'hit').map((e) => e[0].toFixed(2)).join(', ')} s)`);
  t.ok(what(low, 'hit').length >= 2, `staying down all the time does not help: ${what(low, 'hit').length} hits`);
  // How early and how late one may duck and jump: from the shout there is more than a second.
  const room = (n, at, key) => { let a = null, b = null; for (let q = at - 1.6; q < at + 0.3; q += STEP) { const { R } = act('plank', (u) => ({ [key]: u > q && u < q + (key === 'duck' ? 0.7 : 0.1) })); if (what(R, 'hit').every((e) => e[2] !== n)) { a ??= q; b = q; } } return [a - at, b - at]; };
  const at = what(none, 'whoosh').map((e) => e[0]), rooms = [room(0, at[0], 'duck'), room(2, at[2], 'jump')]; t.ok(rooms.every(([a, b]) => b - a > 0.4), `one may duck from ${rooms[0].map((v) => v.toFixed(2)).join(' to ')} s, jump from ${rooms[1].map((v) => v.toFixed(2)).join(' to ')} s before the plank`);
}
{
  const fit = act('house', (_, R) => ({ right: R.z < 0.88 })).R, wrong = act('house', (_, R) => ({ right: R.z < -1.1 })).R, idle = act('house', () => ({})).R;
  t.ok(fit.fits && what(fit, 'pot').length === 1, `under the window: it fits, and then the geranium (${fit.t.toFixed(1)} s)`); t.ok(wrong.fits === false && idle.fits === false && what(wrong, 'hole').length === 1, `on the other cross, or nowhere: a hole at ${wrong.z.toFixed(2)} (${wrong.t.toFixed(1)} s)`);
  let edge = 0; for (let z = 0.3; z < 1.5; z += 0.02) if (act('house', (_, R) => ({ right: R.z < z - 0.09 })).R.fits) edge++; t.ok(edge >= 34 && edge <= 44, `the window forgives ${(edge * 0.02).toFixed(2)} m`);
}
{
  const calm = (q) => !(q >= 2.95 && q < 4.75) && !(q >= 6.75 && q < 8.45) && !(q >= 9.95 && q < 11.95) && !(q >= 14.15 && q < 15.75), good = act('africa', (q) => ({ right: calm(q) })).R, rash = act('africa', () => ({ right: true })).R, none = act('africa', () => ({})).R;
  t.ok(good.scares === 0 && what(good, 'met')[0][2] === 1, `whoever stands still while it looks gets to the lion (${what(good, 'met')[0][0].toFixed(1)} s)`); t.ok(rash.scares >= 2 && what(rash, 'met').length === 1, `whoever does not is frightened ${rash.scares} times, and then it comes by itself`); t.ok(!none.scares && what(none, 'met')[0][2] === 0 && none.t < 40, `it also comes to somebody who does nothing (${none.t.toFixed(0)} s)`);
}
// ---------------------------------------------------------------- the scissors
{
  const bad = [], long = []; let most = 0;
  for (let i = 0; i < 200; i++) {
    const takes = ORDER.map((id) => act(id, wild(i * 7 + id.length)).take), p = { v: VERSION, look: LOOK, snow: i % 2, takes }, q = unpack(pack(p)), c = cut(q); most = Math.max(most, pack(p).length); long.push(c.length);
    if (c.length < 45 || c.length > 75) bad.push(`${i}: ${c.length.toFixed(1)} s`); if (c.shots.some((s, k) => Math.abs(s.at + s.s - (c.shots[k + 1]?.at ?? c.length)) > 1e-6 || !(s.s > 0))) bad.push(`${i}: a gap`);
    if (c.shots[0].card?.[0] !== 'THE RED TEE' || c.shots.at(-1).card?.[0] !== 'The End' || c.shots.filter((s) => s.card).length < 2 * ORDER.length + 2) bad.push(`${i}: a card is missing`);
    for (const [k, tk] of takes.entries()) { const r = review(tk), a = act(tk.id, wild(i * 7 + tk.id.length)).R; if (JSON.stringify(r.log) !== JSON.stringify(a.log)) bad.push(`${i}: ${tk.id} plays differently`); for (const e of r.log.filter((e) => ['hit', 'law', 'down', 'pot', 'hole', 'met', 'yawn', 'chin'].includes(e[1]))) if (!c.shots.some((s) => s.take === k && e[0] >= s.from && e[0] < s.from + s.s * 1.12 + 1e-6)) bad.push(`${i}: ${tk.id} ${e[1]} at ${e[0].toFixed(1)} is cut out`); }
    if (c.jokes.length < 3 || c.jokes.some(([a], k) => k && a <= c.jokes[k - 1][0])) bad.push(`${i}: jokes`);
  }
  t.ok(!bad.length, `200 films of ${Math.min(...long).toFixed(0)} to ${Math.max(...long).toFixed(0)} s, all with their cards and everything that happened${bad.length ? `: ${bad.slice(0, 5).join('; ')}` : ''}`); t.ok(most < 3000, `the longest takes ${most} letters in the save`);
  t.ok([null, '', '{}', '[]', '{"v":99}', JSON.stringify({ v: VERSION, look: LOOK, takes: [{ id: 'none', keys: '' }] }), 'x'.repeat(50)].every((s) => unpack(s ?? '') === null), 'what is no film is no film'); { const p = new Player('zz..4a.!.200'); let n = 0; for (let i = 0; i < 50; i++) if (p.next().duck) n++; t.ok(n === 10, 'damaged keys are left out'); }
  t.ok(titleOf({ top: 'goat' }) === 'THE GOAT TEE' && titleOf({ top: 'parka' }) === 'THE JANUARY PARKA' && titleOf({ top: '606' }) === 'THE 606 TEE' && titleOf({ top: 'nothing' }).startsWith('THE '), 'titles are what one has on');
}

t.done();
