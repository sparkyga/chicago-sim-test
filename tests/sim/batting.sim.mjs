// Bat and ball at Wrigley Field: the flight against known numbers, what a swing is worth, the odds of made-up players, and whether bat, ball, hands and camera are where they should be.
// The rounds themselves are in atbat.sim.mjs.
import { boot, dice, suite, THREE } from './boot.mjs';
import { ballgame, rest, step as stepUp, swing, until } from './bat.mjs';
import { FEET, MPH, STEP, carry, halved, launch, step, tamed } from '../../src/landmarks/baseball/flight';
import { LENGTH, MOVES, play as pose, span } from '../../src/landmarks/baseball/moves';
import { Body, B as BONE } from '../../src/anim/rig';
import { pose as solve } from '../../src/anim/solve';
import { Sketch } from '../../src/anim/modes';
import { MARK, SPEED, contact, off, say, verdict } from '../../src/landmarks/baseball/swing';
import { Park } from '../../src/landmarks/wrigley/game/park';
import { corner } from '../../src/landmarks/wrigley/game/corners';
import { Derby, Practice } from '../../src/landmarks/baseball/rounds';
import { AIM, HOME, SHEFFIELD_X, YAW_OUT, diamondY, fence, fieldY, fromHome } from '../../src/landmarks/wrigley/plan';

const t = suite('batting'), D = Math.PI / 180, rnd = dice(20261), gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const out = (mph) => [Math.sin(AIM) * mph * MPH, -Math.cos(AIM) * mph * MPH], share = (a, n) => `${((100 * a) / n).toFixed(1)}%`;

// Exit speed against distance, in still air. Measured home runs: 90 mph at 28 degrees carry about 345 ft, 100 about 400, 110 about 445.
const far = (mph, deg, wind = [0, 0]) => carry(launch(0, 6.9, 0, AIM, mph * MPH, deg * D, 0, 230), 5.95, wind).d * FEET, table = [80, 90, 100, 110].map((v) => far(v, 28));
t.ok(Math.abs(table[1] - 345) < 12 && Math.abs(table[2] - 400) < 12 && Math.abs(table[3] - 445) < 14, `a ball hit at 28 degrees carries ${table.map((v, i) => `${v.toFixed(0)} ft at ${80 + i * 10} mph`).join(', ')}`);
t.ok(far(100, 28) > far(100, 15) && far(100, 28) > far(100, 45) && far(100, 60) < 300, `the best angle is in between: ${[10, 20, 28, 35, 45, 60].map((a) => `${a}° ${far(100, a).toFixed(0)}`).join(', ')} ft at 100 mph`);
const w = [-20, -10, 10, 20].map((m) => far(100, 28, tamed(out(m))) - far(100, 28));
t.ok(w[1] < -15 && w[1] > -45 && w[2] > 12 && w[2] < 40 && w[0] < w[1] && w[3] > w[2], `the wind is worth ${w.map((v, i) => `${v > 0 ? '+' : ''}${v.toFixed(0)} ft at ${[-20, -10, 10, 20][i]} mph`).join(', ')}`);

const s = await boot(), { game, player: P, store } = s;
s.conditions.wind = [0, 0];
await s.put(...fromHome(-1.4, 1.3), YAW_OUT);
s.run(0.6);
const G = ballgame(s), B = G.batting, park = new Park(s.world);
/** Hit it and follow it in the real park. */
const follow = (b, wind) => { park.reset(); park.wind = wind; for (let i = 0; i < 13 / STEP && b.state !== 'rest'; i++) step(b, park); return park; };
const hit = (mph, deg, side, wind = [0, 0]) => { const [x, z] = fromHome(0.75, 0); return follow(launch(x, fieldY(x, z) + 0.9, z, AIM, mph * MPH, deg * D, side * D, 230), wind); };

// Against the fences: 355 and 353 ft on the lines, 400 in centre.
const least = [-40, -25, 0, 25, 40].map((a) => { let v = 85; while (v < 125 && !hit(v, 28, a).homer) v++; return [a, v, fence(a * D).d * FEET, far(v, 28)]; });
t.ok(least.every(([, v]) => v > 88 && v < 106) && least[2][1] > least[1][1] + 4, `out of the park from ${least.map(([a, v, f, d]) => `${v} mph at ${a}° (wall ${f.toFixed(0)} ft, carries ${d.toFixed(0)})`).join(', ')}`);
t.ok(hit(108, 28, -32).street && !hit(97, 28, -32).street, 'a very good one to left lands on Waveland Avenue, an ordinary home run does not');
// The camera on the street: for every ball that comes down there a place outside the park, near enough, that sees it land and has no wall in the way.
{ let n = 0, none = 0, bad = 0, roofs = 0; const near = [];
  for (let side = -44; side <= 44; side += 4) for (const v of [106, 111, 116]) for (const up of [26, 32]) {
    const [x, z] = fromHome(0.75, 0), b = launch(x, fieldY(x, z) + 0.9, z, AIM, v * MPH, up * D, side * D, 230), way = []; park.reset(); park.wind = [0, 0];
    for (let i = 0; i < 9 / STEP && b.state === 'fly' && !b.hits; i++) { if (i % Math.round(0.05 / STEP) === 0) way.push({ x: b.x, y: b.y, z: b.z }); step(b, park); }
    if (!park.street) continue;
    if (b.y - s.world.surface(b.x, b.z).y > 4.5) { roofs++; if (corner(s.world, way)) bad++; continue; } // nobody in the street sees that
    n++; const c = corner(s.world, way);
    if (!c) { none++; continue; }
    const e = way.at(-1), l = Math.hypot(e.x - c.eye.x, e.z - c.eye.z); near.push(l); let wall = false;
    for (let k = 0.05; k < 1 - 1.4 / l; k += 0.05) wall ||= s.world.collision.blocked(c.eye.x + (e.x - c.eye.x) * k, c.eye.z + (e.z - c.eye.z) * k, c.eye.y + (e.y + 0.6 - c.eye.y) * k - 0.05, c.eye.y + (e.y + 0.6 - c.eye.y) * k + 0.05);
    if (e.y - s.world.surface(e.x, e.z).y < 2 && wall || (c.eye.z > -3221 && c.eye.x < SHEFFIELD_X + 0.5)) bad++;
  }
  t.ok(n > 25 && none < n * 0.12 && !bad && Math.max(...near) < 33, `the camera finds a place on the street for ${n - none} of ${n} balls, ${Math.min(...near).toFixed(0)} to ${Math.max(...near).toFixed(0)} m from where they land; ${roofs} more hit a house${bad ? `, but ${bad} with something in the way` : ''}`); }
const nets = []; for (let v = 90; v < 100; v += 0.15) { const p = hit(v, 28, -25); if (p.homer && !p.gone) nets.push(v); }
t.ok(nets.length > 0 && nets.length < 25, `some drop into the basket (${nets.length} of 67 speeds around the edge)`);
{ let lost = 0; for (let i = 0; i < 260; i++) { const [x, z] = fromHome(0.75, 0), b = launch(x, fieldY(x, z) + 0.9, z, AIM, (40 + rnd() * 75) * MPH, (-10 + rnd() * 75) * D, (-95 + rnd() * 190) * D, 200 * rnd()); follow(b, out(20 * rnd() - 10)); if (!Number.isFinite(b.x + b.y + b.z) || b.y < s.world.surface(b.x, b.z).y - 0.3) lost++; } t.ok(!lost, `260 hits in all directions end on something solid${lost ? `, ${lost} do not` : ''}`); }

// What a swing is worth: 50 ms for a home run with the bat in the right place, nothing beyond 135, and left-handers get the mirror image.
const over = (h, p = { y: 0.84, r: 0 }, wind = [0, 0]) => { if (!h || Math.abs(h.side) > 45) return false; const [x, z] = fromHome(0.75, p.r); return follow(off(h, x, fieldY(x, z) + p.y, z, AIM), wind).homer; };
{ const at = (late, dy = 0.03) => { let n = 0; for (let i = 0; i < 40; i++) if (over(contact(late, 0, dy, 0, SPEED, rnd))) n++; return n / 40; }, L = [0, 0.012, 0.022, 0.035, 0.05, 0.07].map((q) => [q, (at(q) + at(-q)) / 2]);
  t.ok(L[0][1] > 0.95 && L[2][1] > 0.6 && L[4][1] < 0.35 && L[5][1] === 0 && !contact(0.14, 0, 0.03, 0, SPEED, rnd) && !!contact(-0.13, 0, 0.03, 0, SPEED, rnd), `home runs by timing: ${L.map(([q, v]) => `${Math.round(q * 1000)} ms ${Math.round(100 * v)}%`).join(', ')}; none beyond 135`);
  const H = [-0.06, -0.02, 0.01, 0.03, 0.05, 0.08].map((q) => [q, at(0, q)]);
  t.ok(H[0][1] === 0 && H[3][1] > 0.95 && H[5][1] === 0, `home runs by height, ball over bat: ${H.map(([q, v]) => `${Math.round(q * 100)} cm ${Math.round(100 * v)}%`).join(', ')}`);
  const mean = (side, late, r) => { let q = 0; for (let i = 0; i < 60; i++) q += contact(late, 0, 0.03, r, SPEED, rnd, 'hard', side).side; return q / 60; };
  t.ok(mean(1, -0.03, 0) < mean(1, 0, 0) - 10 && Math.abs(mean(1, -0.03, 0.1) + mean(-1, -0.03, -0.1)) < 2.5, `early pulls: ${mean(1, -0.03, 0).toFixed(0)}° against ${mean(1, 0, 0).toFixed(0)}° right-handed, ${mean(-1, -0.03, 0).toFixed(0)}° left-handed`); }

// Odds: made-up players with the timing (s), the habit of aiming (share) and the hand (m) they have, in the game's own rounds.
{ const WHO = { new: [0.060, 0, 0], okay: [0.037, 0.7, 0.08], good: [0.025, 0.88, 0.055], ace: [0.017, 0.97, 0.04] }, stub = { games: { best: () => 0 } }, field = new Park(null), HAND = [17.2, 1.62, -0.45]; let air = [0, 0];
  const gone = (h, p) => { const [x, z] = fromHome(0.75, p.r), b = off(h, x, fieldY(x, z) + p.y, z, AIM); if (Math.abs(h.side) > 45) return [false, 0]; const d = carry(b, 5.95, air).d * FEET; if (d < 320) return [false, d]; field.reset(); field.wind = air; for (let i = 0; i < 9 / STEP && b.state !== 'rest' && !field.gone; i++) step(b, field); return [field.homer, d]; };
  const play = ([ms, aims, hand], make) => { const d = make(); for (let k = 0; !d.over && k < 200; k++) { if (d.mode === 'derby') d.golden = d.outs >= 9; const p = d.next(HAND), on = rnd() < aims, A = d.assist, tough = d.mode === 'derby' ? 1 + 0.5 * Math.min(1, d.t.homers / 25) : 1, x = on ? p.r + hand * gauss() : MARK.x, y = on ? p.y - 0.05 + hand * gauss() : MARK.y, h = contact(ms * tough * gauss(), (p.r - x) * (1 - A), (p.y - y) * (1 - A), p.r, SPEED, rnd); if (!h) { d.idle({ kind: 'miss', pitch: p }, true); continue; } const [ok, ft] = gone(h, p); d.landed({ mark: ok ? 'homer' : 'hit', bases: ok ? 4 : 1, feet: ft, mph: h.v, up: h.up, caught: false, f: 0, r: 0, gold: !!p.gold }); } return d; };
  const mid = (L) => L.sort((x, y) => x - y)[Math.floor(L.length / 2)], R = Object.fromEntries(Object.entries(WHO).map(([n, w]) => [n, { derby: mid(Array.from({ length: 71 }, () => play(w, () => new Derby(stub, rnd)).score)), long: mid(Array.from({ length: 41 }, () => play(w, () => new Practice(stub, rnd, false, true)).score)) }]));
  t.ok(R.new.derby <= 2 && R.okay.derby >= 2 && R.okay.derby <= 4 && R.good.derby >= 6 && R.good.derby <= 10 && R.ace.derby >= 13 && R.ace.derby <= 23, `home runs in a derby: ${Object.entries(R).map(([n, v]) => `${n} ${v.derby}`).join(', ')}`);
  t.ok(R.new.long > 370 && R.new.long < R.good.long && R.ace.long > 425 && R.ace.long < 460, `longest of ten in practice: ${Object.entries(R).map(([n, v]) => `${n} ${Math.round(v.long)} ft`).join(', ')}`);
  // Somebody new gets the quest soon, and the wind matters without deciding everything: against the batter only half of it counts.
  { const fresh = () => new Practice(stub, rnd, true, false), N = 160; let one = 0, miss = 0, n = 0; for (let i = 0; i < N; i++) { const a = play(WHO.new, fresh), b = play(WHO.new, fresh); if (a.t.homers + b.t.homers) one++; for (const q of [a, b]) for (const m of q.marks) { n++; if (m === 'miss') miss++; } }
    const share15 = (mph) => { air = halved(out(mph), AIM); let q = 0; for (let i = 0; i < 60; i++) q += play(WHO.good, () => new Practice(stub, rnd, false, true)).t.homers; air = [0, 0]; return q / 600; }, still = share15(0), face = share15(-15), back = share15(15);
    t.ok(one / N > 0.8 && miss / n < 0.12, `somebody new hits one within two rounds ${share(one, N)} of the time and misses ${share(miss, n)} of the pitches`);
    t.ok(face > still * 0.4 && face < still && back > still && back < 0.8, `a good player hits ${share(still, 1)} of the pitches out in still air, ${share(face, 1)} at 15 mph against the wind, ${share(back, 1)} with it`); } }

// The words about a swing fit it.
{ const w = (late, dx, dy) => say(verdict(late, dx, dy, contact(late, dx, dy, 0, SPEED, rnd))), L = [w(0, 0, 0.02), w(-0.02, 0, 0.08), w(0.05, 0, -0.04), w(0.2, 0, 0), w(0, 0.3, 0), w(0.008, 0, 0.03)];
  t.ok(L.join('|') === 'Flush|A hair early, under it|A little late, on top of it|Way too late|On time, out of reach|On time', `words: ${L.join(' / ')}`); }

// Bat and ball touch, early or late, high or low, from both sides; the pitch begins in the hand; the camera follows without a jolt and does not lose the ball.
for (const left of [0, 1]) {
  s.store.data.counts['bat:left'] = left;
  await stepUp(s, 'practice', 77 + left);
  const cam = s.stage.camera, a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Vector3(), was = new THREE.Quaternion(), far = [], hand = [], turn = [], R = left ? -1 : 1; let lost = 0, all = 0, feet = 0;
  for (const [kind, time, y, r, late] of [['fastball', 0.66, 0.85, 0, 0], ['fastball', 0.66, 1.05, 0.1, -0.07], ['fastball', 0.66, 0.6, -0.1, 0.07], ['curveball', 0.97, 0.7, 0.05, 0.05], ['changeup', 0.85, 0.9, 0.12, -0.05], ['fastball', 0.66, 0.85, 0, 0.004]]) {
    // The ball in the hand, just before it lets go.
    until(s, () => G.crew.arm !== null && G.crew.arm > -0.02, 30, 1 / 120); until(s, () => G.crew.arm > -0.001, 1, 1 / 2000);
    const white = G.crew.white; white.updateWorldMatrix(true, false); white.getWorldPosition(a);
    until(s, () => B.phase === 'pitch', 2, 1 / 240); { const f = B.plate.pitch.from, [x, z] = fromHome(f[0], f[2]); hand.push(Math.hypot(a.x - x, a.y - diamondY(x, z) - f[1], a.z - z)); }
    swing(s, B, { late, dy: 0.02, pitch: { kind, time, y, r: r * R }, dt: 1 / 240 });
    until(s, () => B.phase !== 'pitch', 2, 1 / 240);
    if (B.phase !== 'play') { rest(s, B); continue; }
    const bat = game.avatar.root.children.find((o) => o.name === 'bat'), ball = B.peek().ball; game.avatar.root.updateMatrixWorld(true);
    a.set(0, 0, 0).applyMatrix4(bat.matrixWorld); b.set(0, LENGTH, 0).applyMatrix4(bat.matrixWorld).sub(a); q.set(ball.x, ball.y, ball.z).sub(a);
    far.push(q.distanceTo(b.clone().multiplyScalar(Math.min(1, Math.max(0, q.dot(b) / b.lengthSq())))));
    let w0 = 0; was.copy(cam.quaternion);
    while (B.phase === 'play') { const cut = B.peek().cut; s.frame(); if (B.phase !== 'play') break; if (B.peek().cut !== cut) { was.copy(cam.quaternion); w0 = 0; continue; } const w = (was.angleTo(cam.quaternion) / D) * 60; turn.push([w, Math.abs(w - w0) * 60]); w0 = w; was.copy(cam.quaternion); const k = B.peek().ball; if (k && !B.peek().fly.held) { all++; cam.updateMatrixWorld(); a.set(k.x, k.y, k.z).sub(cam.position).normalize(); cam.getWorldDirection(q); if (a.angleTo(q) > 32 * D) lost++; } }
    rest(s, B); feet++;
  }
  s.tap('KeyE');
  const most = (i) => Math.max(...turn.map((v) => v[i])), side = left ? 'left' : 'right';
  t.ok(hand.length === 6 && Math.max(...hand) < 0.04, `${side}: the pitch begins in the hand, at most ${(100 * Math.max(...hand)).toFixed(0)} cm beside the ball in it`);
  t.ok(far.length > 4 && Math.max(...far) < 0.10, `${side}: the bat meets the ball ${far.length} times, at most ${(100 * Math.max(...far)).toFixed(0)} cm from its middle line`);
  t.ok(most(0) < 170 && most(1) < 1500 && lost < all * 0.03, `${side}: the camera turns at most ${most(0).toFixed(0)}° a second, its hardest start is ${most(1).toFixed(0)}°/s², and it has the ball ${share(all - lost, all)} of the time`);
}
s.store.data.counts['bat:left'] = 0;

// Fielders are where the ball is when it is caught, and a grounder is thrown to first.
{ await stepUp(s, 'practice', 5); const at = [], ends = {}, a = new THREE.Vector3(); let n = 0;
  while (B.on && B.phase !== 'over' && n++ < 10) {
    if (!swing(s, B, { late: 0.02 * gauss(), dy: [-0.05, -0.03, 0.05, 0.06, -0.04, 0.045, 0.0, 0.055, -0.045, 0.01][n - 1] })) break;
    until(s, () => B.phase === 'play' || B.phase === 'ready', 3); const f = B.peek().fly;
    if (f?.got && f.on) { until(s, () => f.held || !f.on, 8); if (f.held) { s.frame(); G.crew.people.hand(f.got.who.p, 1, a); at.push(Math.hypot(a.x - f.got.met.x, a.y - (f.got.met.up + fieldY(f.got.met.x, f.got.met.z)), a.z - f.got.met.z)); } }
    rest(s, B); const m = B.round.marks.at(-1); ends[m] = (ends[m] ?? 0) + 1;
  }
  s.tap('KeyE');
  t.ok(at.length >= 4 && Math.max(...at) < 0.25, `${at.length} balls end in a glove, at most ${(100 * Math.max(...at)).toFixed(0)} cm from the hand; ${Object.entries(ends).map(([k, v]) => `${v} ${k}`).join(', ')}`); }

// Every movement, picture by picture: nothing snaps round, nothing goes through the ground, a foot that carries weight stays where it is.
{ const S = new Sketch(), b = new Body(), was = new Body(), bones = Object.keys(BONE).filter((n) => /^(upper|fore|hand|thigh|shin|foot|chest|head)/.test(n)), snap = [0, ''], slip = [0, ''], low = [0, ''], most = (q, v, n) => { if (v > q[0]) { q[0] = v; q[1] = n; } }, names = Object.keys(MOVES);
  for (const n of names) for (const left of [false, true]) { const [a, z] = span(n), feet = []; let first = true;
    for (let k = 0; a + k / 60 <= z; k++) { pose(S, n, a + k / 60, { left }); solve(b, S.p);
      for (const q of bones) { let d = 0; const i = BONE[q] * 4; for (let e = 0; e < 4; e++) d += b.q[i + e] * was.q[i + e]; if (!first) most(snap, 2 * Math.acos(Math.min(1, Math.abs(d))) / D, `${n} ${q} at ${(a + k / 60).toFixed(2)}`); }
      for (const j of [BONE.toeR, BONE.toeL]) { const p = [...b.p.slice(j * 3, j * 3 + 3)], q = feet[j]; most(low, -p[1], n); if (q && p[1] < 0.042 && q[1] < 0.042) most(slip, Math.hypot(p[0] - q[0], p[2] - q[2]), n); feet[j] = p; }
      was.copy(b); first = false; } }
  t.ok(snap[0] < 60 && slip[0] < 0.07 && low[0] < 0.02, `${names.length} movements on both sides: no bone turns by more than ${snap[0].toFixed(0)}° in a picture (${snap[1]}), feet slip ${(100 * slip[0]).toFixed(1)} cm at most (${slip[1]}), toes ${(100 * low[0]).toFixed(1)} cm under the ground`); }
t.done();
