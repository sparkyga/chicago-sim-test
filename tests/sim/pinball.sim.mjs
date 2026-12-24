// NORTH SIDE without the game around it: speeds as at a real table, no ball that gets stuck or goes where it should not, aim by timing alone, the rules and
// the raid. Whole games are in `pinballgames`, the shop around it in `barber`.
import './env.mjs';
import { suite } from './boot.mjs';
import { ball, Field, STEP } from '../../src/landmarks/pinball/ball';
import { BLOCKS, LANES, PULL } from '../../src/landmarks/pinball/table';
import { RAID, RERUN, Round } from '../../src/landmarks/pinball/rules';
import { cradle, dice, spots, sweep } from './pinbot.mjs';

const t = suite('pinball'), DEG = Math.PI / 180, some = (l) => (l.length ? `: ${l.slice(0, 5).join('; ')}` : '');
// ---------------------------------------------------------------- numbers
{
  const f = new Field(1); f.bats[0].on = true; let up = 0, back = 0; while (f.bats[0].a < 20.9 * DEG && up < 400) { f.step(); up++; } f.bats[0].on = false; while (f.bats[0].a > -29.9 * DEG && back < 400) { f.step(); back++; }
  t.ok(up * STEP < 0.055 && back * STEP < 0.09, `an empty flipper is up in ${(up * STEP * 1000).toFixed(0)} ms and down in ${(back * STEP * 1000).toFixed(0)} ms`);
  f.bats[0].on = true; f.step(); t.ok(f.bats[0].w > 0, 'it moves in the very step of the press');
  let best = 0, soon = 9; const base = cradle(0); base.bats[0].on = false;
  for (let k = 0; k < 1200; k++) { base.step(); if (k % 8) continue; const g = base.copy(), b = g.balls[0]; g.bats[0].on = true; let s = 0, v = 0; while (b.y < 0.75 && s < 900 && b.at === 'play') { g.step(); s++; v = Math.max(v, Math.hypot(b.vx, b.vy)); } if (b.y >= 0.75) soon = Math.min(soon, s * STEP); best = Math.max(best, v); }
  t.ok(best > 2.2 && best < 4.5 && soon < 0.5, `a full shot has ${best.toFixed(1)} m/s and is 60 cm up the table after ${soon.toFixed(2)} s`);
  const h = new Field(1), b = ball(); Object.assign(b, { at: 'play', x: 0.234, y: 0.6 }); for (let i = 0; i < 4; i++) h.set(`star${i}`, false); h.set('steeple', false); h.balls.push(b); while (b.y > 0.172 && h.t < 5) h.step(); t.ok(h.t > 0.95 && h.t < 1.3, `a ball let go below the flag needs ${h.t.toFixed(2)} s to the flippers`);
  const c = cradle(1), q = c.balls[0]; t.ok(q.at === 'play' && Math.hypot(q.vx, q.vy) < 0.01 && q.y > 0.18, 'a ball comes to rest on a raised flipper');
}
// ---------------------------------------------------------------- aim
for (const [i, want] of [[0, { l: 24, star0: 60, star1: 60, star2: 40, star3: 40, orbit: 10 }], [1, { park: 30, gate: 30, star0: 40, star1: 40, star2: 60, star3: 60 }]]) {
  const l = sweep(i, { by: 2 }), got = {}; for (let a = 0, k = 1; k <= l.length; k++) if (k === l.length || l[k].got !== l[a].got) { got[l[a].got] = Math.max(got[l[a].got] ?? 0, (k - a) * 2); a = k; }
  t.ok(Object.entries(want).every(([k, ms]) => (got[k] ?? 0) >= ms), `${i ? 'right' : 'left'} flipper, by timing alone: ${Object.keys(want).map((k) => `${k} ${got[k] ?? 0} ms`).join(', ')}`);
}
// ---------------------------------------------------------------- everywhere, at any speed
{
  const inside = (at, x, y) => { let c = false; for (let i = 0, j = at.length - 1; i < at.length; j = i++) if ((at[i][1] > y) !== (at[j][1] > y) && x < ((at[j][0] - at[i][0]) * (y - at[i][1])) / (at[j][1] - at[i][1]) + at[i][0]) c = !c; return c; };
  const P = spots(13), rnd = dice(3), stray = [], stuck = [], nan = []; let still = 0, n = 0;
  for (const [x, y] of P) {
    const f = new Field(++n), b = ball(), a = rnd() * 6.283, v = rnd() * 7.4; Object.assign(b, { at: 'play', x: x / 1000, y: y / 1000, vx: Math.cos(a) * v, vy: Math.sin(a) * v, wz: (rnd() - 0.5) * 400 }); f.balls.push(b); f.set('gate', rnd() < 0.5); for (let i = 0; i < 4; i++) f.set(`star${i}`, rnd() < 0.5);
    f.heard = (w) => { if (w === 'still') { still++; f.shove(rnd() < 0.5 ? 0.8 : -0.8, 0.9); } if (w === 'lost') stray.push(`lost from ${x}, ${y}`); }; const flips = n % 2; let hold = 0;
    while (f.t < 60 && b.at !== 'gone' && b.at !== 'rest') { if (b.at === 'cup' && (hold += STEP) > 1) { hold = 0; f.eject(); } if (flips && f.t < 20 && rnd() < 0.006) { const q = f.bats[rnd() < 0.5 ? 0 : 1]; q.on = !q.on; } else if (f.t >= 20) f.bats[0].on = f.bats[1].on = false; f.step(); if (b.at === 'play' && f.n % 3 === 0) { const o = BLOCKS.find((B) => inside(B.at, b.x * 1000, b.y * 1000)); if (o && stray.length < 9) stray.push(`in ${o.id} at ${(b.x * 1000).toFixed(0)}, ${(b.y * 1000).toFixed(0)} from ${x}, ${y}`); } if (!Number.isFinite(b.x + b.y + b.vx + b.wz)) { nan.push(`${x}, ${y}`); break; } }
    if (f.t >= 60) stuck.push(`${x}, ${y} is at ${(b.x * 1000).toFixed(0)}, ${(b.y * 1000).toFixed(0)}`);
  }
  t.ok(n > 1000 && !stray.length, `${n} balls thrown from every place, up to 7.4 m/s, half of them among flippers that beat about: none is where no ball belongs${some(stray)}`);
  t.ok(!stuck.length && !nan.length, `every one of them comes down again within a minute${some(stuck)}${some(nan)}`); t.ok(still < n * 0.01, `an old man has to kick the leg ${still} times`);
}
// ---------------------------------------------------------------- plunger
{ const f = PULL.exits.map((T) => { const r = new Round(4), tell = r.tell; let lane = -1; r.tell = (m) => { tell(m); if ((m.what === 'lane' || m.what === 'exit') && lane < 0) lane = m.i; }; r.press('P', true); for (let i = 0; i < Math.round(T / STEP); i++) r.step(); r.press('P', false); for (let i = 0; i < 4000 && lane < 0; i++) r.step(); return lane; }); t.ok(f.every((l, i) => l === i), `let go at each of the four marks and the ball drops at ${LANES.map((l) => l[1]).join(', ')}: ${f}`); }
// ---------------------------------------------------------------- rules
{
  const bad = []; let n = 0;
  for (let k = 0; k < 36; k++) { // a tilt at any moment
    const r = new Round(k + 1), note = []; r.tell = (m) => note.push(m.what); for (let i = 0; i < k * 37; i++) r.step(); r.press('P', true); for (let i = 0; i < 900 + k; i++) r.step(); r.press('P', false); for (let i = 0; i < k * 90; i++) r.step(); if (r.phase !== 'play') continue; n++;
    const was = r.score, no = r.ball; for (let i = 0; i < 3; i++) { r.press('P', true); r.press('P', false); } if (r.phase !== 'raid') bad.push(`${k}: ${r.phase}`); r.press('L', true); if (r.field.bats[0].on) bad.push(`${k}: a flipper during the raid`); r.press('L', false); for (let i = 0; i < RAID / STEP + 2000; i++) r.step(); if (r.ball !== no + 1 || r.phase !== 'serve' || r.score !== was) bad.push(`${k}: ball ${r.ball}, ${r.phase}`);
  }
  t.ok(n > 20 && !bad.length, `${n} raids at all moments: the ball is gone, no bonus, and the next one waits on the plunger${some(bad)}`);
  const r = new Round(2); const over = () => { r.press('P', true); for (let i = 0; i < 900; i++) r.step(); r.press('P', false); for (let i = 0; i < 300; i++) r.step(); for (let i = 0; i < 3; i++) { r.press('P', true); r.press('P', false); } }; over(); const a = r.raid; for (let i = 0; i < 12000; i++) r.step(); over(); for (let i = 0; i < 12000; i++) r.step(); over(); t.ok(a === RAID && r.raid === RERUN, `the first raids take ${a} s, the third ${r.raid} s`); for (let i = 0; i < 12000; i++) r.step(); t.ok(r.phase === 'over', 'and after the third ball it is over');
  const s = new Round(3); s.press('P', true); for (let i = 0; i < 900; i++) s.step(); s.press('P', false); for (let i = 0; i < 100; i++) s.step(); s.press('P', true); s.press('P', false); s.press('P', true); s.press('P', false); t.ok(s.phase === 'play' && s.spare === 0, 'two shoves are free'); for (let i = 0; i < 5.1 / STEP && s.phase === 'play'; i++) s.step(); t.ok(s.spare === 2 || s.phase !== 'play', 'after five seconds they are free again');
}
t.done();
