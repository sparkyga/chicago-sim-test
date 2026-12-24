// Not in service, what there is to do on it: the bell, the rod, the pool, one bar of a waltz, a lawn, and where the sleigh goes.
import { pause, suite } from './boot.mjs';
import { at, C, DAY, dt, errors, flat, g, H, L, meet, R, ride, s, time } from './flatcarkit.mjs';

const t = suite('flatcar-months');
// ---- what there is to do ----
const peek = () => flat.now.rig.month.peek(), press = (k) => { s.input.set(k, true); s.frame(dt); s.input.set(k, false); };
/** Aboard at a stop, seconds after it, on a seat or on the feet. */
const sitDown = async (m, h, seat) => { time(at(m, DAY[m], 19)); await meet(h); s.tap('KeyE'); ride(0.2); if (seat >= 0) R.take(seat); };
{ // the bell
  await sitDown(12, 6, 0); for (let k = 0; k < 400 && !(R.trip.tr.halt < 0 && L.next(R.trip.tr.t) === 7 && H[7].from - R.trip.tr.t < 11); k++) { ride(0.2); if (k % 5 === 0) await pause(); } if (g.asks) { g.answer(0); await pause(); }
  const was = C.hail; press('KeyE'); ride(5.5); const w = C.walkers.filter((q) => q.state === 'wait'), wave = [...C.cast.values()].filter((c) => c.p.look === C.hail).length;
  t.ok(!was && C.hail && peek().bell, `the bell is heard on the platform: ${wave} of ${w.length} who wait there look`); R.end(); ride(0.2); t.ok(!C.hail || !g.act, 'and no longer when one has gone');
}
{ // the rod: whoever pulls when it bites gets everything, and the trout at Armitage
  await sitDown(1, 7, 0); let n = 0; for (let k = 0; k < 1500 && R.trip && peek().caught.length < 4; k++) { if (peek().bite) { n++; press('KeyE'); } ride(0.1); if (k % 8 === 0) await pause(); }
  const c = R.trip ? peek().caught : []; t.ok(c.includes('trout') && c.length >= 2 && n >= 2, `fishing through the floor: ${c.join(', ')} with ${n} pulls`); R.end();
}
{ // the pool leans outward in the curves before Sedgwick and comes back, and is empty at the end
  await sitDown(7, 8, 0); let last = 9, lo = 0, hi = 0, bad = 0; for (let k = 0; k < 2600 && R.trip; k++) { ride(0.1); if (k % 8 === 0) await pause(); if (!R.trip) break; const p = peek(); last = p.level; lo = Math.min(lo, p.tilt); hi = Math.max(hi, p.tilt); if (p.floats.some((z) => Math.abs(z) > 0.72) || !Number.isFinite(p.tilt)) bad++; }
  ride(3); t.ok(lo < -0.15 && hi > 0.15 && !bad && last < 0.1, `the pool tips by ${(Math.atan(-lo) * 57.3).toFixed(0)} and ${(Math.atan(hi) * 57.3).toFixed(0)} degrees, nobody goes over the edge, and at the last stop it is empty`);
}
{ // one bar for the twelfth chair: they wait for it, and go on by themselves after a while
  await sitDown(10, 8, 0); ride(12); let held = 0, gaze = 0, b = 0; const until = async (f) => { for (let k = 0; k < 900 && !f(); k++) { ride(0.1); if (k % 8 === 0) await pause(); held = Math.max(held, peek().held); gaze = Math.max(gaze, peek().gaze); } };
  await until(() => peek().beat > 89 && peek().beat < 92.9); await until(() => peek().beat > 93.2 || peek().beat < 20); const slow = held; await until(() => peek().beat < 3); await until(() => peek().beat > 90.3); held = 0; press('KeyE'); const hit = peek().struck; await until(() => (b = peek().beat) > 93.4 || b < 20);
  t.ok(slow > 3 && slow < 4 && gaze > 0.8 && hit && held < 0.1, `eleven people wait ${slow.toFixed(1)} s for the triangle and look up; when it comes in time they do not have to`); if (R.trip) R.end();
}
{ // he is done at Armitage, and turns round
  await sitDown(5, 7, -1); R.trip.x = -5.6; R.trip.z = 0; for (let k = 0; k < 1200 && R.trip.tr.t < H[8].from + 8; k++) { ride(0.1); if (k % 8 === 0) await pause(); } const p = peek(); t.ok(R.trip && p.x > 4.2, `the lawn is done at Armitage: he stands at ${p.x.toFixed(1)}`); R.end();
}
{ // the table: dishes stay on it, go to both ends and both sides, and a hand at the cloth brings them to the free chair
  const seen = [9, -9, 9, -9]; let off = 0, best = 0, idle = 0; for (const how of ['idle', 'pull']) { await sitDown(11, 7, 0); for (let k = 0; k < 2600 && R.trip; k++) { const p = peek(); if (how === 'pull') { s.input.set('KeyS', p.near < 0 && k % 40 < 24); if (p.near >= 0 && k % 16 === 0 && R.trip.tr.halt < 0) press('KeyE'); } ride(0.1); if (k % 8 === 0) await pause(); if (!R.trip) break; const q = peek(); if (q.x.some((v) => !(Math.abs(v) < 2.3)) || q.z.some((v) => !(Math.abs(v) < 0.4))) off++; seen[0] = Math.min(seen[0], ...q.x); seen[1] = Math.max(seen[1], ...q.x); seen[2] = Math.min(seen[2], ...q.z); seen[3] = Math.max(seen[3], ...q.z); if (how === 'pull') best = Math.max(best, q.tasted); else idle = Math.max(idle, q.near >= 0 ? 1 : 0); } s.input.set('KeyS', false); if (R.trip) R.end(); }
  t.ok(!off && seen[0] < -1.8 && seen[1] > 1.8 && seen[2] < -0.22 && seen[3] > 0.22 && best >= 5, `dinner: the dishes go from ${seen.map((v) => v.toFixed(2)).join(' ')} and stay on the table; ${best} of 8 tasted with a hand at the cloth, ${idle ? 'some' : 'none'} come by themselves`);
}
{ // the wedding: two washers, somebody who runs along down there, a bouquet; the best man is at Sedgwick before the train
  await sitDown(6, 8, 0); let ran = 0, fast = 0, low = 1e9, o = null, washers = false, got = false; for (let k = 0; k < 1700 && R.trip; k++) { const T1 = R.trip.tr.t; if (T1 > 684 && T1 < 685) press('KeyE'); if (T1 > 789 && T1 < 789.4) press('KeyE'); ride(0.1); if (k % 8 === 0) await pause(); if (!R.trip) break; const p = peek(); washers ||= p.washers > 0; got ||= p.caught; if (T1 > 736 && T1 < 750 && !p.late[3]) { if (o) { const v = Math.hypot(p.late[0] - o[0], p.late[2] - o[1]) / 0.1; fast = Math.max(fast, v); ran += v * 0.1; } o = [p.late[0], p.late[2]]; low = Math.min(low, Math.abs(p.late[1] - g.world.surface(p.late[0], p.late[2]).y)); } }
  ride(6); const L2 = peek().late, d = Math.hypot(L2[0] - g.player.x, L2[2] - g.player.z); t.ok(washers && got && ran > 45 && fast < 8 && low < 0.05 && !L2[3] && Math.abs(L2[1] - g.player.y) < 0.15 && d < 12, `married: somebody ran ${ran.toFixed(0)} m along at ${fast.toFixed(1)} m/s at most, and stands ${d.toFixed(0)} m away at Sedgwick`);
}
{ // the sleigh: it goes up when the train has left the last stop
  time(at(12, 10, 19)); await meet(9, 12); ride(12); const y0 = peek().y, e = []; for (let k = 0; k < 6; k++) { ride(2); e.push(Math.round(peek().y - y0)); } ride(24); t.ok(e[5] > 14 && !peek().flying, `after Sedgwick the sleigh leaves the train: ${e.join(' ')} m up, and is gone in the end`);
}

t.ok(!errors.length, `no errors ${errors.slice(0, 3).join(' / ')}`);
t.done();
