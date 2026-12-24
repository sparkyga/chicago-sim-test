// node feel.mjs   The table in numbers: speeds, times, stuck places, places where no ball should be, what each moment of a flip hits.
import { Field, ball, STEP } from '../../../src/landmarks/pinball/ball';
import { BLOCKS, FIELD } from '../../../src/landmarks/pinball/table';
import { spots, sweep, dice, cradle, PLUNGE } from '../../../tests/sim/pinbot.mjs';
const mm = 1e-3;
{ const f = new Field(1), b = ball(); f.bats[0].on = true; let n = 0; while (f.bats[0].a < 20.9 * Math.PI / 180) { f.step(); n++; } console.log('stroke ms', (n * STEP * 1000).toFixed(0)); f.bats[0].on = false; n = 0; while (f.bats[0].a > -29.9 * Math.PI / 180) { f.step(); n++; } console.log('back ms', (n * STEP * 1000).toFixed(0)); }
{ // fastest shots
  let best = 0; const base = cradle(0); base.bats[0].on = false; for (let k = 0; k < 1200; k++) { base.step(); if (k % 4) continue; const f = base.copy(); f.bats[0].on = true; for (let i = 0; i < 100; i++) f.step(); const v = Math.hypot(f.balls[0].vx, f.balls[0].vy); if (v > best) best = v; } console.log('fastest shot m/s', best.toFixed(2)); }
{ const f = new Field(1), b = ball(); Object.assign(b, { at: 'play', x: 0.234, y: 0.6, vx: 0, vy: 0 }); for (const s of [0, 1, 2, 3]) f.set(`star${s}`, false); f.balls.push(b); f.set('steeple', false); while (b.y > 0.172 && b.at === 'play') f.step(); console.log('free roll from 0.60 to flippers s', f.t.toFixed(2), 'speed', Math.hypot(b.vx, b.vy).toFixed(2)); }
for (const i of [0, 1]) { const l = sweep(i, { by: 2 }), out = []; for (let a = 0, k = 1; k <= l.length; k++) if (k === l.length || l[k].got !== l[a].got) { out.push(`${l[a].got || '-'} ${(k - a) * 2}ms@${l[a].dir.toFixed(0)}..${l[k - 1].dir.toFixed(0)}`); a = k; } console.log(i ? 'right' : 'left', out.join('  ')); }
// Balls from everywhere with any speed: where do they lie still, do they get where they should not be?
const inside = (at, x, y) => { let c = false; for (let i = 0, j = at.length - 1; i < at.length; j = i++) if ((at[i][1] > y) !== (at[j][1] > y) && x < ((at[j][0] - at[i][0]) * (y - at[i][1])) / (at[j][1] - at[i][1]) + at[i][0]) c = !c; return c; };
const P = spots(6), still = {}, stray = {}, lost = {}, rnd = dice(3); let n = 0, long = 0, sum = 0;
const T0 = Date.now();
for (const held of [0, 1]) for (let q = held; q < P.length; q += 2) {
  const [x, y] = P[q], f = new Field(q + 1), b = ball(), a = rnd() * 6.283, v = rnd() * 7; Object.assign(b, { at: 'play', x: x * mm, y: y * mm, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); f.balls.push(b); if (rnd() < 0.5) f.set('gate', false); for (let i = 0; i < 4; i++) if (rnd() < 0.5) f.set(`star${i}`, false);
  f.heard = (w, id) => { const k = `${Math.round(b.x * 100)},${Math.round(b.y * 100)}`; if (w === 'still') { still[k] = (still[k] ?? 0) + 1; f.shove(rnd() < 0.5 ? 0.8 : -0.8, 0.9); } if (w === 'lost') lost[k] = 1; };
  let t = 0, hold = 0; n++;
  while (t < 90 && b.at !== 'gone' && b.at !== 'rest') { if (b.at === 'cup' && (hold += STEP) > 1) { hold = 0; f.eject(); } f.step(); t += STEP; if (held && (f.n % 240) === 0) f.bats.forEach((g) => { g.on = !g.on; }); if (b.at === 'play' && f.n % 4 === 0) for (const B of BLOCKS) if (inside(B.at, b.x / mm, b.y / mm)) { const k = `${B.id} ${Math.round(b.x * 100)},${Math.round(b.y * 100)}`; stray[k] = (stray[k] ?? 0) + 1; } }
  sum += t; if (t >= 90) { long++; console.log('never ends', x, y, b.at, b.x.toFixed(3), b.y.toFixed(3)); }
}
console.log('balls', n, 'seconds each', (sum / n).toFixed(1), 'cost us/step', ((Date.now() - T0) * 1000 / (sum / STEP)).toFixed(2), 'never', long); console.log('still', still); console.log('stray', stray, 'lost', lost); console.log('plunge', PLUNGE);
