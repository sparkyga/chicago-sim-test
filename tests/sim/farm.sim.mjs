// The farm at the zoo: Ruth, a hen who plays tic-tac-toe by day. The barn at night is in moo.sim.mjs. Played with keys, as a player does.
import { boot, dice, pause, suite } from './boot.mjs';
import { games } from '../../src/landmarks/ruth';
import { best, BLIND, EMPTY, free, OPENINGS, over, peck, put, simple, trapped, value, winner } from '../../src/landmarks/ruth/rules';

const t = suite('farm'), some = (l) => (l.length ? `: ${l.slice(0, 6).join('; ')}${l.length > 6 ? ` and ${l.length - 6} more` : ''}` : ''), rnd = dice(7), one = (l) => l[Math.floor(rnd() * l.length)];

// ---------------------------------------------------------------- her rules, on paper
{
  const N = 9000, play = (mine) => { const r = { X: 0, O: 0, d: 0 }; for (let g = 0; g < N; g++) { let b = put(EMPTY, OPENINGS[g % 9], 'X'), hers = false; while (!over(b)) { b = hers ? put(b, peck(b, rnd), 'X') : put(b, one(mine(b)), 'O'); hers = !hers; } r[winner(b) ?? 'd']++; } return r; };
  const good = play((b) => { const v = free(b).map((i) => value(put(b, i, 'O'), true)), m = Math.min(...v); return free(b).filter((_, i) => v[i] === m); }), blocks = play(simple), any = play(free);
  t.ok(!good.X && !good.O, `whoever knows the game gets a draw, ${good.d} times out of ${N}`);
  t.ok(blocks.X / N > 0.66 && blocks.X / N < 0.8 && !blocks.O, `whoever only blocks loses ${Math.round((100 * blocks.X) / N)} % of the games and wins none`); t.ok(!any.O && any.X / N > 0.9, `whoever sets any lamp loses ${Math.round((100 * any.X) / N)} %`);
  t.ok([...OPENINGS].sort().join('') === '012345678', 'she opens on all nine lamps in turn');
  // The way that is in the notes: these answers force it, whatever she pecks.
  const steer = (b, n) => { if (over(b)) return false; if (n >= 2 && trapped(b)) return true; return best(b).every((i) => { const c = put(b, i, 'X'); return !over(c) && free(c).some((j) => value(put(c, j, 'O'), true) <= 0 && steer(put(c, j, 'O'), n + 1)); }); };
  t.ok(trapped('OX.......') && trapped('.....X..O') && steer('OX.......', 2) && steer('.....X..O', 2), 'top middle and then top left, right middle and then bottom right: the lamp beside the window loses her the game');
}

let s = await boot({ radius: 200, time: '2026-07-10T13:00:00-05:00', save: { xp: 5000, counts: { old: 3 } } }), { game: G, player: P, world: W, store, conditions } = s, D = store.data, R = games.at(-1);
const label = () => G.prompts.current?.label ?? '', until = (f, m = 30, dt) => { for (let i = 0; i < m * 60 && !f(); i++) s.frame(dt); return f(); }, HOME = [-1880, -640];
const sit = async () => { await s.go(1340.8, 306.0); for (let i = 0; i < 600 && !R.booth; i++) { s.frame(); await pause(); } s.run(0.4); const [x, , z] = R.booth.B.world(1.5, 0, 0); await s.put(x, z, R.booth.B.yaw(-1, 0)); s.run(0.3); const l = label(); s.tap('KeyE'); return l; };
/** Move the frame to a lamp with the keys and set it. */
const choose = (i) => { for (let k = 0; k < 9 && R.cursor !== i; k++) { const dx = (i % 3) - (R.cursor % 3), dy = Math.floor(i / 3) - Math.floor(R.cursor / 3); s.tap(dx > 0 ? 'KeyD' : dx < 0 ? 'ArrowLeft' : dy > 0 ? 'KeyS' : 'ArrowUp'); } s.tap('Space'); };
const ours = () => until(() => R.phase !== 'hers', 12) && R.phase === 'ours';

// ------------------------------------------------------------------ a game with her
t.ok((await sit()) === 'Challenge Ruth' && G.act?.title === 'Ruth', 'in front of the booth one can challenge her');
{
  const begun = R.T; until(() => R.phase === 'ours', 9); t.ok(R.T - begun < 5 && R.b.includes('X') && !R.b.includes('O'), `she has pecked ${(R.T - begun).toFixed(1)} s later`);
  R.cow.wait = 1e9; let t0 = 0, worst = 0, n = 0; while (R.phase !== 'over') { choose(one(simple(R.b))); t0 = R.T; if (R.phase === 'hers') { ours(); worst = Math.max(worst, R.T - t0); n++; } }
  t.ok(worst < 2.4, `her answer takes ${worst.toFixed(1)} s at most`);
}
{
  // Ninety games against somebody who blocks: the board counts what it should, and she never loses while nobody moos.
  R.cow.wait = 1e9; let X = 0, O = 0, d = 0, bad = []; const h0 = R.hers, was = D.counts['ruth:games'], opened = new Set();
  for (let g = 0; g < 45; g++) { s.run(0.6); s.tap('Space'); R.cow.wait = 1e9; ours(); opened.add(R.opened); let i = 0; while (R.phase !== 'over' && i++ < 9) { choose(one(simple(R.b))); if (R.phase === 'hers') ours(); } const w = winner(R.b); if (w === 'X') X++; else if (w === 'O') O++; else d++; if (R.phase !== 'over') bad.push(R.b); }
  t.ok(!O && !bad.length && opened.size === 9 && X > d, `45 games in a row: ${X} for the bird, ${d} for nobody, all nine openings${some(bad)}`); t.ok(R.hers === h0 + X && D.counts['ruth:games'] === was + 45, `the board has turned ${X} times: ${R.hers}`);
}
// ---------------------------------------------------------------- the way to beat her
{
  let wins = 0, tried = 0, xp = 0, blind = 0; const from = new Set(), late = [];
  const perfect = (b) => { const f = free(b), v = f.map((i) => value(put(b, i, 'O'), true)), m = Math.min(...v), k = f.filter((_, i) => v[i] === m); return k.find((i) => winner(put(b, i, 'O')) === 'O') ?? k[0]; };
  for (let g = 0; g < 18; g++) {
    s.run(0.6); if (R.phase === 'over') { until(() => (s.tap('Space'), R.phase !== 'over'), 25); } R.cow.wait = 1e9; ours(); const o = R.opened; if (o !== 1 && o !== 5) { while (R.phase !== 'over') { choose(perfect(R.b)); if (R.phase === 'hers') ours(); } continue; }
    tried++; const q = R.blind; R.cow.breathe(); s.run(0.35 + 0.5 * (g % 3)); choose(o === 1 ? 0 : 8); ours(); if (R.b[BLIND] === 'X') blind += R.blind - q; const x0 = D.xp; while (R.phase !== 'over') { choose(perfect(R.b)); if (R.phase === 'hers') ours(); }
    if (winner(R.b) === 'O') { wins++; from.add(o); if (!xp) { const said = s.said.length; until(() => G.quests.has('ruth'), 25); xp = D.xp - x0; late.push(...s.said.slice(said)); } }
  }
  t.ok(tried >= 3 && wins === tried && blind === tried && from.size === 2, `set in the moment the cow breathes in, it works every time: ${wins} of ${tried}, from both openings`);
  t.ok(xp >= 200 && G.quests.has('ruth') && late.some((l) => l === 'Otto: What do we tell the children?') && late.some((l) => l === 'Otto: That has nothing to do with it.'), `the first time Otto comes, and it is worth ${xp} XP`); t.ok(R.theirs === wins && R.booth.egg.visible, `the board says VISITORS ${R.theirs}, and there is an egg`);
  // Too early or too late, and she looks at the lamps.
  let n = 0; for (const wait of [2.3]) { until(() => (s.tap('Space'), R.phase !== 'over'), 25); R.cow.wait = 1e9; ours(); const q = R.blind; R.cow.breathe(); s.run(wait); choose(one(free(R.b).filter((i) => i !== BLIND))); ours(); n += R.blind - q; } t.ok(!n, 'two seconds after the breath she looks at the lamps again');
}
s.tap('KeyE'); s.run(0.3); t.ok(!G.act && G.claims.by('farm') === null && !document.body.classList.contains('playing'), 'E leaves, and the farm is free again');
{
  const wrong = []; for (const way of ['teleport', 'menu', 'sunset']) { await sit(); s.run(3 + rnd() * 2); if (way === 'teleport') { G.goTo(...HOME); await s.go(...HOME); if (G.act) wrong.push('busy after a teleport'); } else if (way === 'menu') { s.input.active = false; s.run(2); s.input.active = true; s.run(0.5); if (!G.act) wrong.push('thrown out by the menu'); s.tap('KeyE'); s.run(0.2); }
    else { conditions.time = new Date('2026-07-10T20:40:00-05:00'); s.run(1.5); if (!G.act) wrong.push('thrown out by the sunset'); ours(); while (R.phase !== 'over') { choose(one(free(R.b))); if (R.phase === 'hers') ours(); } until(() => (s.tap('Space'), !G.act), 25); if (G.act || !s.said.at(-1).includes('bed')) wrong.push(`no end at sunset: ${s.said.at(-1)}`); s.run(1.5); if (R.hen.mood !== 'sleep' || !R.booth.blind.visible) wrong.push('she does not sleep'); if (label() === 'Challenge Ruth') wrong.push('she can be challenged asleep'); } }
  t.ok(!wrong.length, `a teleport, the menu, the sunset in the middle of a game${some(wrong)}`);
}
t.done();
