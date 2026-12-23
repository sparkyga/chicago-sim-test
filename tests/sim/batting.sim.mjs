// Batting practice: the flight of the ball against known numbers, the odds of a home run in the real park, and the round itself.
import { boot, dice, suite, THREE } from './boot.mjs';
import { FEET, MPH, STEP, carry, launch, step, tamed } from '../../src/landmarks/wrigley/game/flight';
import { Park } from '../../src/landmarks/wrigley/game/park';
import { SWING } from '../../src/landmarks/wrigley/game/stance';
import { LENGTH } from '../../src/landmarks/wrigley/game/draw';
import { LOFT, RIGHT, contact, off, round, verdict } from '../../src/landmarks/wrigley/game/swing';
import { AIM, HOME, YAW_OUT, fence, fieldY, fromHome } from '../../src/landmarks/wrigley/plan';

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
const G = s.stage.scene.children.find((o) => o.name === 'ballgame').userData, B = G.batting, park = new Park(s.world);
/** Hit it and follow it in the real park. */
const follow = (b, wind) => { park.reset(); park.wind = wind; for (let i = 0; i < 13 / STEP && b.state !== 'rest'; i++) step(b, park); return park; };
const hit = (mph, deg, side, wind = [0, 0]) => { const [x, z] = fromHome(0.75, 0); return follow(launch(x, fieldY(x, z) + 0.9, z, AIM, mph * MPH, deg * D, side * D, 230), wind); };

// Against the fences: 355 and 353 ft on the lines, 400 in centre.
const least = [-40, -25, 0, 25, 40].map((a) => { let v = 85; while (v < 125 && !hit(v, 28, a).homer) v++; return [a, v, fence(a * D).d * FEET, far(v, 28)]; });
t.ok(least.every(([, v]) => v > 88 && v < 106) && least[2][1] > least[1][1] + 4, `out of the park from ${least.map(([a, v, f, d]) => `${v} mph at ${a}° (wall ${f.toFixed(0)} ft, carries ${d.toFixed(0)})`).join(', ')}`);
t.ok(hit(108, 28, -32).street && !hit(97, 28, -32).street, 'a very good one to left lands on Waveland Avenue, an ordinary home run does not');
const nets = []; for (let v = 90; v < 100; v += 0.15) { const p = hit(v, 28, -25); if (p.homer && !p.gone) nets.push(v); }
t.ok(nets.length > 0 && nets.length < 25, `some drop into the basket (${nets.length} of 67 speeds around the edge)`);
{ let lost = 0; for (let i = 0; i < 260; i++) { const [x, z] = fromHome(0.75, 0), b = launch(x, fieldY(x, z) + 0.9, z, AIM, (40 + rnd() * 75) * MPH, (-10 + rnd() * 75) * D, (-95 + rnd() * 190) * D, 200 * rnd()); follow(b, out(20 * rnd() - 10)); if (!Number.isFinite(b.x + b.y + b.z) || b.y < s.world.surface(b.x, b.z).y - 0.3) lost++; } t.ok(!lost, `260 hits in all directions end on something solid${lost ? `, ${lost} do not` : ''}`); }

// Odds. Somebody new is about 65 ms off, somebody who has the timing 32.
const odds = (sigma, n, wind, help) => { let homers = 0, fouls = 0, miss = 0; for (let i = 0; i < n; i++) { const p = round(rnd, false)[Math.floor(rnd() * 10)], h = contact(sigma * gauss(), { up: LOFT.start, side: 0 }, p, help, rnd); if (!h) { miss++; continue; } if (Math.abs(h.side) > 60 * D) { fouls++; continue; } const b = off(h, p); if (carry(b, 5.95, wind).d * FEET < 325) { if (Math.abs(h.side) > 45 * D) fouls++; continue; } const q = follow(b, wind); if (q.homer) homers++; else if (q.ruling === 'foul') fouls++; } return { homers: homers / n, fouls: fouls / n, miss: miss / n }; };
const good = odds(0.032, 700, [0, 0], 0), fresh = odds(0.065, 900, [0, 0], 0.03), two = 1 - (1 - fresh.homers) ** 20;
t.ok(good.homers > 1 / 9 && good.homers < 1 / 4, `with the timing 1 swing in ${(1 / good.homers).toFixed(1)} is a home run, ${share(good.fouls, 1)} are foul`);
t.ok(two > 0.8 && fresh.miss < 0.12, `somebody new hits one within two rounds ${share(two, 1)} of the time and misses ${share(fresh.miss, 1)} of the pitches`);
const face = odds(0.032, 500, tamed(out(-15)), 0.04), back = odds(0.032, 500, tamed(out(15)), 0);
t.ok(face.homers > 1 / 16 && back.homers < 0.4 && back.homers > face.homers, `at 15 mph: 1 in ${(1 / face.homers).toFixed(1)} against the wind, 1 in ${(1 / back.homers).toFixed(1)} with it`);

// The word about a swing fits what becomes of it.
{ let gone = 0; const n = 160, p = { kind: 'fastball', time: 0.66, y: 0.85, r: 0 }; for (let i = 0; i < n; i++) { const h = contact(RIGHT * (2 * rnd() - 1), { up: LOFT.start, side: 0 }, p, 0, rnd); if (follow(off(h, p), [0, 0]).homer) gone++; }
  t.ok(gone > n * 0.8 && verdict(0.003) === 'Right on it' && verdict(-0.01) === 'A hair early' && verdict(0.06) === 'Too late', `"Right on it" is a home run ${share(gone, n)} of the time`); }

// A round as a player has it. The bot presses when the ring closes, more or less.
s.said.length = 0;
t.ok(game.prompts.current?.label === 'Step up to the plate', 'at the plate one is asked to step up');
const swing = (late) => { let n = 0; while (B.peek().phase !== 'pitch' && n++ < 400) s.frame(); const q = B.peek().pitch; n = 0; while (B.peek().phase === 'pitch' && B.peek().t < q.time - SWING + 0.02 + late - 1 / 120 && n++ < 200) s.frame(); s.tap('Space'); n = 0; const k = B.peek().n; while (B.peek().n === k && n++ < 1200) s.frame(); return B.peek(); };
s.tap('KeyE');
t.ok(game.act?.title === 'Batting practice' && game.act.keys.some((k) => k.code === 'Space') && game.act.keys.some((k) => k.code === 'KeyE') && !!game.avatar.root.children.find((o) => o.name === 'bat'), 'the bat is in the hands, Swing and Leave are on the buttons');
s.conditions.wind = out(12);
for (let i = 0; i < 10; i++) swing([0, 0.03, -0.04, 0, 0.2, 0.005, -0.03, 0.05, 0, 0.02][i]);
let q = B.peek();
t.ok(q.phase === 'over' && q.score.marks.length === 10 && q.score.marks[4] === 'miss' && q.score.hits > 2, `ten pitches: ${q.score.marks.join(' ')}, ${game.act.note}`);
t.ok(s.said.filter((m) => /wind/i.test(m)).length === 1 && /blows out at 12 mph/.test(s.said.join()), 'one line about the wind, once');
t.ok(store.data.best.homer === q.score.longest && store.data.counts['rounds:homer'] === 1, `the longest hit is kept (${store.data.best.homer} ft)`);
t.ok(game.quests.has('homerun') === q.score.homers > 0, `the quest is done with a home run (${q.score.homers})`);
const xp = store.data.xp;
s.run(1); s.tap('Space'); s.run(0.2);
t.ok(B.peek().phase !== 'over' && B.peek().n === 0, 'Space starts another round');
for (let i = 0; i < 10; i++) swing(0.4); // never swings at the right moment
t.ok(store.data.xp === xp && B.peek().score.hits === 0, 'ten misses give nothing');
s.tap('KeyE');
const a0 = new THREE.Vector3(), gone = () => !game.act && !game.avatar.root.children.find((o) => o.name === 'bat') && s.stage.scene.children.find((o) => o.name === 'batting').visible === false && s.stage.zoom === 0;
t.ok(gone() && Math.hypot(P.x - HOME.x, P.z - HOME.z) < 1.5, 'E puts everything away');
s.run(0.5); const x0 = P.x; s.hold('KeyW', 1);
t.ok(Math.hypot(P.x - x0) > 1, 'and one walks on');

// Bat and ball touch, early or late, high or low. The camera follows without a jolt and does not lose the ball.
{
  await s.put(...fromHome(-1.4, 1.3), YAW_OUT); s.run(0.4); s.tap('KeyE');
  const cam = s.stage.camera, a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Vector3(), was = new THREE.Quaternion(), far = [], turn = []; let lost = 0, all = 0;
  for (const [kind, time, y, late] of [['fastball', 0.66, 0.85, 0], ['fastball', 0.66, 1.1, -0.07], ['fastball', 0.66, 0.6, 0.07], ['curveball', 0.97, 0.7, 0.09], ['changeup', 0.85, 0.9, -0.1], ['fastball', 0.66, 0.85, 0.004]]) {
    while (B.peek().phase !== 'pitch') s.frame();
    const n = B.peek().n; Object.assign(B.peek().pitch, { kind, time, y, r: 0 });
    while (B.peek().t < time - SWING + 0.02 + late - 1 / 200) s.frame(1 / 240);
    s.input.set('Space', true); s.frame(1 / 240); s.input.set('Space', false);
    while (B.peek().phase === 'pitch') s.frame(1 / 240);
    const bat = game.avatar.root.children.find((o) => o.name === 'bat'), ball = B.peek().ball; game.avatar.root.updateMatrixWorld(true);
    a.set(0, 0, 0).applyMatrix4(bat.matrixWorld); b.set(0, LENGTH, 0).applyMatrix4(bat.matrixWorld).sub(a); q.set(ball.x, ball.y, ball.z).sub(a);
    far.push(q.distanceTo(b.clone().multiplyScalar(Math.min(1, Math.max(0, q.dot(b) / b.lengthSq())))));
    let w0 = 0; was.copy(cam.quaternion);
    while (B.peek().n === n) { s.frame(); if (B.peek().n !== n) break; const w = (was.angleTo(cam.quaternion) / D) * 60; turn.push([w, Math.abs(w - w0) * 60]); w0 = w; was.copy(cam.quaternion); const k = B.peek().ball; if (k) { all++; cam.updateMatrixWorld(); a.set(k.x, k.y, k.z).sub(cam.position).normalize(); cam.getWorldDirection(b); if (a.angleTo(b) > 26 * D) lost++; } }
  }
  s.tap('KeyE');
  const most = (i) => Math.max(...turn.map((v) => v[i]));
  t.ok(Math.max(...far) < 0.13, `the bat meets the ball, at most ${(100 * Math.max(...far)).toFixed(0)} cm off`);
  t.ok(most(0) < 170 && most(1) < 1400 && lost < all * 0.03, `the camera turns at most ${most(0).toFixed(0)}° a second, its hardest start is ${most(1).toFixed(0)}°/s², and it has the ball ${share(all - lost, all)} of the time`);
}

// Leaving at any moment puts everything away.
{ const at = { ready: () => s.run(0.3), windup: () => { while (B.peek().phase !== 'windup') s.frame(); s.run(0.4); }, pitch: () => { while (B.peek().phase !== 'pitch') s.frame(); s.run(0.3); }, swing: () => { while (B.peek().phase !== 'pitch') s.frame(); while (B.peek().t < B.peek().pitch.time - SWING) s.frame(); s.tap('Space'); }, flight: () => { at.swing(); s.run(1.4); }, view: () => { s.tap('KeyV'); s.run(0.4); } }, left = [];
  for (const m of Object.keys(at)) for (const way of ['E', 'map']) { await s.put(...fromHome(-1.4, 1.3), YAW_OUT); s.run(0.4); s.tap('KeyE'); at[m](); if (way === 'E') s.tap('KeyE'); else await s.go(-470, -3120); s.run(0.3); if (!gone() || G.scores.score || !game.avatar.part('head').visible || s.stage.camera.position.distanceTo(a0.set(P.x, P.y + 1.6, P.z)) > 4.2) left.push(`${m} by ${way}`); }
  t.ok(!left.length, `one can leave at any moment, with E or by the map${left.length ? `, but not ${left.join(', ')}` : ''}`); }

// In the middle of things: a menu, a vehicle, a teleport.
await s.put(...fromHome(-1.4, 1.3), YAW_OUT); s.run(0.3); s.tap('KeyE');
while (B.peek().phase !== 'pitch') s.frame();
s.run(0.2); s.input.active = false; s.run(1); s.input.active = true; s.frame(); s.frame();
t.ok(B.peek().phase === 'ready' && B.peek().n === 0, 'a menu during a pitch: he throws it again');
s.tap('Digit1'); t.ok(!s.garage.riding && game.act?.title === 'Batting practice', 'no bicycle in the batter\'s box');
swing(0); while (B.peek().phase !== 'pitch') s.frame(); s.run(0.1); s.tap('Space');
await s.go(-620, -3060);
t.ok(gone() && !game.act, 'a teleport in the middle of a swing leaves nothing behind');
s.run(3);
await s.put(...fromHome(-1.4, 1.3), YAW_OUT); s.run(0.4); s.tap('KeyE'); s.run(0.5);
s.hold('KeyS', 2); const low = B.peek().aim.up; s.hold('KeyW', 3); const high = B.peek().aim.up;
t.ok(low < 0 && high > 38 * D, `the direction keys move the aim from ${(low / D).toFixed(0)} to ${(high / D).toFixed(0)} degrees`);
s.tap('KeyV'); s.run(0.3); t.ok(B.peek().first && store.data.camera.foot === 'first', 'V changes the view here only'); s.tap('KeyE');
t.done();
