// Bags and skipping stones at all of their eighteen places: somebody who presses everything, everything that can get in between at every stage of a game, and old saves.
// Blocks 1 to 3 are lanes, 4 to 6 piles, 7 interruptions of bags, 8 of stones, 9 the ice, 10 old saves: SIM_ONLY=1,4 runs some of them.
import { pause, suite } from './boot.mjs';
import { field, only, skippers, throwers } from './lawnkit.mjs';
import * as T from '../../src/landmarks/lawn/toss';
import * as K from '../../src/landmarks/lawn/skip';
import { at, LANES } from '../../src/landmarks/lawn/lanes';
import { PILES } from '../../src/landmarks/lawn/piles';

const t = suite('lawn'), want = (process.env.SIM_ONLY ?? '').split(',').filter(Boolean), icy = want.length === 1 && want[0] === '9';
const k = await field({ save: { best: { bags: 12, minigolf: 18, drive: 257, skips: 14 }, counts: { 'rounds:bags': 9, 'rounds:skips': 4, 'rounds:minigolf': 2, 'rounds:drive': 3 } }, ...(icy ? { time: '2026-01-20T17:40:00-06:00', settings: { season: 'winter' } } : {}) }), { s, g, I, P, W, S, rnd, peek, label, traces } = k;
const list = (r) => `${r.length ? `: ${[...new Set(r)].slice(0, 5).join('; ')}` : ''}`, lanes = throwers(k, { at, T }), piles = skippers(k, { PILES, WHIP: K.WHIP, FULL: K.FULL });
/** Free to go: out of the game, nothing left, and at least one way to walk. */
const free = (what) => { const bad = []; s.run(0.3); if (traces()) bad.push(`${what} leaves ${traces()}`); if (!Number.isFinite(P.x + P.y + P.z)) return [`${what}: the player is nowhere`]; const x = P.x, z = P.z, y = P.y; let far = 0; for (let i = 0; i < 6 && far < 1; i++) { k.stand(x, z, i * 1.05, y); s.hold('KeyW', 0.7); far = Math.max(far, Math.hypot(P.x - x, P.z - z)); } if (far < 1) bad.push(`${what}: stuck, ${far.toFixed(1)} m in any direction`); k.stand(x, z, 0, y); s.frame(); return bad; };
const KEYS = ['Space', 'Space', 'Space', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyC', 'KeyV', 'ArrowLeft', 'ArrowUp', 'KeyF', 'KeyX', 'Mouse0', 'KeyR', 'KeyT', 'Digit1', 'Digit2'];
/** Random hands on the keys for so many seconds. Whoever leaves by accident comes back. */
const mash = async (name, seconds, begin) => {
  const bad = []; let clock = 0, games = 0, dt = 1 / 30;
  while (clock < seconds) {
    if (!g.act) { if (g.asking) { s.tap('Digit1'); await pause(1); } if (!g.act) { if (!(await begin())) { bad.push(`${name}: no game, "${label()}"`); break; } games++; } }
    const key = KEYS[Math.floor(rnd() * KEYS.length)], n = 1 + Math.floor(rnd() * rnd() * 40); if (rnd() < 0.3) I.turn((rnd() - 0.5) * 900, (rnd() - 0.5) * 200);
    I.set(key, true); if (rnd() < 0.02) I.set('KeyE', true);
    for (let i = 0; i < n; i++) { s.frame(dt); clock += dt; const q = peek(); if (q && ![P.x, P.y, P.z, P.yaw].every(Number.isFinite)) { bad.push(`${name}: not a number`); clock = 1e9; break; } }
    I.set(key, false); I.set('KeyE', false); s.frame(dt); if (Math.random() < 0.05) await pause();
    dt = rnd() < 0.2 ? 1 / 12 : 1 / 30;
  }
  for (const c of KEYS) I.set(c, false); if (g.act) s.tap('KeyE'); s.run(0.8); if (g.act) s.tap('KeyE'); if (g.garage.riding) g.garage.forget();
  return [...bad, ...free(name)];
};
const unlock = () => { for (const l of LANES) if (!l.last) S().counts[`bags:won:${l.id}`] = 1; };
if (only(10)) { // A save from before, first of all: the games below set records of their own.
  const b = S().best, c = S().counts, line = (id) => { const q = g.games.list.find((e) => e.id === id), n = g.games.best(id); return `${q.name}: ${n === undefined ? 'none' : q.say(n)}${q.also ? `, ${q.also()}` : ''}`; };
  t.ok(b.bags === 12 && b.minigolf === 18 && b.drive === 257 && b.skips === 14 && c['rounds:bags5'] === 9, `an old save keeps all four: ${['bags5', 'minigolf', 'drive', 'skips'].map(line).join('; ')}`);
  const p = PILES.find((q) => q.id === 'lagoon'); await s.put(p.x, p.z, p.a - Math.PI / 2); s.run(0.3); await piles.begin('lagoon'); piles.skip([0.7, 0, 0.45, 0, 0], 1 / 60, { off: null }); s.tap('KeyE'); const kept = S().best.skips;
  t.ok(kept === 14 && S().counts['rounds:skips'] === 5, `a poor round does not touch the old best of ${kept}`);
}
for (const n of [1, 2, 3]) if (only(n)) { // Every lane for a minute.
  unlock(); const bad = [], mine = LANES.filter((_, i) => i % 3 === n - 1);
  for (const l of mine) { await s.put(...at(l, 0, 7), 0); s.run(0.6); let alone = false; bad.push(...await mash(l.id, 60, async () => { alone = !alone; g.act?.cancel?.(); g.garage.forget(); return lanes.begin(l, rnd() < 0.5 ? -5.6 : 5.6, rnd() < 0.5 ? 1.1 : -1.1, alone ? 2 : 1); })); }
  t.ok(!bad.length, `bags, a minute of random keys each at ${mine.map((l) => l.id).join(', ')}: nothing breaks, nothing stays behind, nobody is stuck${list(bad)}`);
}
for (const n of [4, 5, 6]) if (only(n)) { // Every pile.
  const bad = [], mine = PILES.filter((_, i) => i % 3 === n - 4);
  for (const p of mine) { await s.put(p.x, p.z, p.a - Math.PI / 2, p.top); s.run(0.4); bad.push(...await mash(p.id, 60, () => { g.garage.forget(); return piles.begin(p.id); })); }
  t.ok(!bad.length, `stones, a minute of random keys each at ${mine.map((p) => p.id).join(', ')}: nothing breaks, nothing stays behind, nobody is stuck${list(bad)}`);
}

/** What can get in between. */
const WAYS = {
  leave: () => { s.tap('KeyE'); },
  teleport: async () => { await s.go(P.x + 90, P.z - 60); },
  bike: () => { g.garage.summon('bike'); s.run(0.2); },
  menu: () => { I.active = false; s.run(0.2); I.active = true; s.run(0.2); if (!g.act) return 'the menu ended it'; s.tap('KeyE'); s.run(0.7); if (g.act) s.tap('KeyE'); },
  // Somebody calls: a question over the game, as calls will come.
  call: async () => { const q = g.ask('Somebody', 'Have you got a minute?', ['Yes', 'No']); s.run(0.4); s.tap('Digit2'); await pause(1); void q; s.run(0.3); if (!g.act) return 'the call ended it'; s.tap('KeyE'); s.run(0.7); if (g.act) s.tap('KeyE'); },
};
const between = async (what, begin, stages) => {
  const bad = []; let n = 0;
  for (const [stage, reach] of Object.entries(stages)) for (const [way, f] of Object.entries(WAYS)) {
    if (g.act) { g.act.cancel?.(); g.act = null; } g.garage.forget(); if (!(await begin())) { bad.push(`${what}: no game for ${way} at ${stage}`); continue; }
    if (!(await reach())) { bad.push(`${what}: never gets to "${stage}", but ${peek()?.phase}`); continue; }
    n++; const odd = await f(); if (odd) bad.push(`${what} at ${stage}: ${odd}`);
    I.set('Space', false); s.run(0.3); if (g.act && way !== 'bike') bad.push(`${what}, ${way} at ${stage}: the game goes on`); if (g.act) s.tap('KeyE'); if (g.garage.riding) { s.tap('KeyE'); g.garage.forget(); }
    const left = traces(); if (left) bad.push(`${what}, ${way} at ${stage}: leaves ${left}`);
  }
  g.garage.forget(); bad.push(...free(what)); return [n, bad];
};
const to = (phase, most = 40) => () => { for (let c = 0; c < most && peek() && peek().phase !== phase; c += 1 / 60) s.frame(); return peek()?.phase === phase; };
if (only(7)) {
  const l = LANES[7], throwOne = () => { if (!to('aim')()) return false; I.set('Space', true); s.run(0.8); I.set('Space', false); s.frame(); return true; };
  const begin = async () => { await s.put(...at(l, 0, 7), 0); s.run(0.3); return lanes.begin(l); };
  const turn = () => { for (let i = 0; i < 400 && peek() && peek().phase !== 'count'; i++) { if (peek().phase === 'aim') lanes.toss([45, 5], true); else k.press('Space'); } return peek()?.phase === 'count'; };
  const [n, bad] = await between('bags', begin, { aim: to('aim'), hold: () => { const ok = to('aim')(); I.set('Space', true); s.run(0.6); return ok && peek().phase === 'hold'; }, swing: () => throwOne() && peek().phase === 'swing', flight: () => { if (!throwOne()) return false; for (let i = 0; i < 60 && !peek().thrown.some((b) => b.at === 'air'); i++) s.frame(); return peek().thrown.some((b) => b.at === 'air'); }, theirs: () => throwOne() && to('them', 6)(), count: turn, card: () => { for (let i = 0; i < 60 && peek() && peek().phase !== 'over'; i++) { lanes.toss([60, 6], true); if (peek()?.phase === 'count') k.press('Space'); } s.run(0.7); return peek()?.phase === 'over'; } });
  t.ok(!bad.length && n === 35, `bags: ${n} times something gets in between (E, teleport, bike, menu, a call at seven stages) and nothing stays behind${list(bad)}`);
}
if (only(8) || icy) {
  const p = PILES.find((q) => q.id === (icy ? 'north' : 'beach')), throwOne = () => { if (!to('aim')()) return false; I.set('Space', true); s.run(0.75); I.set('Space', false); s.frame(); return true; };
  const begin = async () => { await s.put(p.x, p.z, p.a - Math.PI / 2); s.run(0.3); return piles.begin(p.id); }, all = { picking: () => { s.run(0.5); return peek().phase === 'pick'; }, aim: to('aim'), hold: () => { const ok = to('aim')(); I.set('Space', true); s.run(0.5); return ok && peek().phase === 'hold'; }, swing: () => throwOne() && peek().phase === 'swing', flight: () => throwOne() && to('fly', 2)(), end: () => throwOne() && to('end', 60)() };
  const [n, bad] = await between(icy ? 'stones on the ice' : 'stones', begin, icy ? all : { ...all, shoulder: () => { if (!to('aim')()) return false; s.tap('KeyC'); s.run(0.5); return peek().phase === 'pick' && peek().swaps === 2; }, card: () => { for (let i = 0; i < 12 && peek() && peek().phase !== 'over'; i++) { if (piles.skip([0.7, 0.1, 0.4, 0.1, 0.05]) === null) break; } const on = to('over', 9)(); s.run(0.7); return on; } });
  t.ok(!bad.length && n === (icy ? 30 : 40), `${icy ? 'stones on the ice' : 'stones'}: ${n} times something gets in between (E, teleport, bike, menu, a call at ${n / 5} stages) and nothing stays behind${list(bad)}`);
}
if (icy) { // Nobody counts on the ice, but every hop is heard, and the stones stay where they stop.
  const p = PILES.find((q) => q.id === 'north'), was = S().counts['rounds:skips']; await s.put(p.x, p.z, p.a - Math.PI / 2); s.run(0.4); const offer = label(); await piles.begin('north'); const far = []; for (let i = 0; i < 12; i++) { const q = piles.skip([0.88, 0.05, 0.38, 0.05, 0.03]); if (q) far.push(q.x); } const q = peek(), many = s.stage.scene.children.find((o) => o.name === 'lawn-stones'); let lie = 0; for (let i = 2; i < 12; i++) if (Math.abs(many.instanceMatrix.array[i * 16]) + Math.abs(many.instanceMatrix.array[i * 16 + 2]) > 0.01) lie++;
  s.tap('KeyE'); const bad = await mash('north on ice', 60, () => { g.garage.forget(); return piles.begin('north'); });
  t.ok(offer === 'Throw stones on the ice' && far.length === 12 && q.phase !== 'over' && q.n === 0 && S().counts['rounds:skips'] === was && lie === 10 && Math.min(...far) > 25, `"${offer}": twelve throws from ${Math.min(...far).toFixed(0)} to ${Math.max(...far).toFixed(0)} m, no count, no card, the last ${lie} stones lie there`);
  t.ok(!bad.length, `a minute of random keys on the ice${list(bad)}`);
}
// Whoever jumps to the driving range stands at the foot of the stairs and is told so, until the first ball has been hit.
{ const B = s.store.data.best, keep = { ...B }, told = []; for (const best of [undefined, 200]) { delete B.pins; if (best) B.drive = best; else delete B.drive; s.said.length = 0; await s.go(1239.4, -1553); s.run(0.2); told.push(/upper tier/.test(s.said.join())); } Object.assign(B, keep);
  t.ok(told.join() === 'true,false', `the way up to the tees is told to who has never been there (${told})`); }
t.done();
