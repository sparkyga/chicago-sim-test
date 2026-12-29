// Ballhawk: where the balls come down, what made-up players of different skill get, that nobody gets stuck, that the street opens again, and a round played with keys.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { boot, dice, pause, suite } from './boot.mjs';
import { P as P_ } from '../../src/world/build/props';
import { parsePack } from '../../src/world/format';
import { follow } from '../../src/landmarks/baseball/catch';
import { STEP, step } from '../../src/landmarks/baseball/flight';
import { following, through } from '../../src/landmarks/hawk/ahead';
import { PLACES, within } from '../../src/landmarks/hawk/places';
import { neighbours } from '../../src/landmarks/hawk/props';
import { BALLS, HEAVE, MEDALS, MOST, Round } from '../../src/landmarks/hawk/round';
import { CLOSED, shutIn } from '../../src/landmarks/street/closed';
import { BOARD, fromHome } from '../../src/landmarks/wrigley/plan';
import { FIELDS } from '../../src/landmarks/fields/plan';
import { U } from '../../src/render/materials';

const t = suite('hawk'), rnd = dice(2026), { hypot, max, min, sqrt, log, cos, floor, abs } = Math, gauss = () => sqrt(-2 * log(1 - rnd())) * cos(6.2832 * rnd()), mid = (L, q = 0.5) => [...L].sort((a, b) => a - b)[min(L.length - 1, floor(q * L.length))], f1 = (v) => v.toFixed(1);
const s = await boot({ settings: { life: 2 }, save: { version: 1, best: { putt: 21, wrigley: 3 }, medals: { wrigley: 1 }, counts: {} } }), { game: g, world: W, player: P, input: I, store } = s;

/** Players: `late` how far beside the moment they press, `space` how often they think of it, `sees` seconds until they run after the ball has come into sight, `err` how badly they judge it,
 *  `rail` the same for the people at the rail, `arms` how badly they read them. */
const SKILL = { ring: { late: 0.075, space: 0.5 }, sight: { late: 0.06, space: 0.6, sees: 0.4, err: 0.9 }, rail: { late: 0.05, space: 0.8, sees: 0.35, err: 0.7, rail: 0.6, arms: 3 } };
const clear = (x, z, X, Z) => { const d = hypot(X - x, Z - z), n = Math.ceil(d / 0.8); for (let i = 1; i < n; i++) { const u = x + ((X - x) * i) / n, v = z + ((Z - z) * i) / n, y = W.surface(u, v).y; if (W.collision.blocked(u, v, y + 2.4, y + 2.6)) return false; } return true; };
function play(p, k, fps = 60, r = rnd) {
  const R = new Round(W, p, [6 * (r() - 0.5), 6 * (r() - 0.5)], r), me = R.me, q = SKILL[k], G = () => sqrt(-2 * log(1 - r())) * cos(6.2832 * r()); let time = 0, seen = -1, press = false, e = 0, u = 0, still = 0, stuck = 0, ring = 0, hid = 0, where = [];
  while (!R.prepare());
  while (R.phase !== 'over' && time < 240) {
    const w = { x: 0, z: 0, press: false, ago: 0, hold: false, keep: false }, h = R.hit; let to = null, guess = false;
    if (R.phase === 'lull') { seen = -1; e = G(); u = G(); to = p.start; } else if ((R.phase === 'air' || R.phase === 'loose') && !h.dud) {
      if (seen < 0) seen = R.shown(h.way, me.x, me.z);
      const S = R.grab?.spot ?? h.spot, left = S.t - R.T;
      guess = R.phase === 'air' && left >= (R.grab?.rules.ring ?? 2) - 0.25;
      to = R.phase === 'loose' && (!R.grab || left < 0) ? [R.ball.x, R.ball.z] : left < (R.grab?.rules.ring ?? 2) - 0.25 ? [S.x, S.z] : q.sees && R.T > seen + q.sees ? [S.x + q.err * max(0, left) ** 1.25 * e, S.z + q.err * max(0, left) ** 1.25 * u] : q.rail && R.T > 1.2 + q.rail ? [S.x + q.arms * e, S.z + q.arms * u] : p.start;
      if (R.grab && left < 0.33 && left > 0.02 && !press && me.free) { const [a, b] = me.soon(left), d = hypot(S.x - a, S.z - b); if (d > 1 && d < 2.25 && left < 0.2 + q.late * e && r() < q.space) w.press = press = true; }
      if (left > 0.5) press = false;
    } else if (R.phase === 'throw') { if (R.wind < 0 && !R.flung && R.since > 0.5) { w.press = w.hold = true; e = G(); } else w.hold = R.wind >= 0 && R.wind < HEAVE.wind + q.late * 1.2 * e; }
    if (to) { let [X, Z] = R.block.upTo(me.x, me.z, ...to); /* they see a hedge, and do not run into anybody's yard */ if (!clear(me.x, me.z, X, Z)) [X, Z] = [p.start[0], me.z > p.start[1] && Z < p.start[1] ? p.start[1] - 1 : me.z < p.start[1] && Z > p.start[1] ? p.start[1] + 2 : Z]; const dx = X - me.x, dz = Z - me.z, d = hypot(dx, dz); if (d > 0.3) { const j = min(1, d / 1.2); w.x = (dx / d) * j; w.z = (dz / d) * j; } }
    const x0 = me.x, z0 = me.z; R.step(1 / fps, w); time += 1 / fps;
    if (R.grab && R.left < R.grab.rules.ring) { ring++; const a = p.start[2]; if (R.mates.some((m) => { const dx = m.x - me.x, dz = m.z - me.z, back = dx * Math.sin(a) + dz * cos(a); return back > 0.3 && back < 4.5 && abs(dx * cos(a) - dz * Math.sin(a)) < 0.45; })) hid++; }
    // Whoever runs after a guess may end up at a house. Who knows where to go may not.
    still = !guess && me.free && hypot(w.x, w.z) > 0.7 && hypot(me.x - x0, me.z - z0) < 0.4 / fps ? still + 1 / fps : 0; if (still > stuck) { stuck = still; where = [me.x, me.z, w.x, w.z]; }
  }
  return { R, time, stuck, ring, hid, where };
}

for (const p of PLACES) {
  await s.put(p.start[0], p.start[1], 0);
  const own = neighbours(W, p); if (own) W.collision.add(own.solids); // as when a round begins
  W.collision.moving.length = 0; // and the street is closed then: a car that happens to drive by would stand in the way of all these rounds
  // Real launches, one after the other, until there are 200.
  const balls = []; let asks = 0, wait = 0;
  for (let n = 0; balls.length < 200 && n < 30; n++) { const R = new Round(W, p, [9 * (rnd() - 0.5), 9 * (rnd() - 0.5)], rnd); for (let i = 1, a = R.block.asked; !R.prepare(); i++) { asks = max(asks, R.block.asked - a); a = R.block.asked; if (!R.next.length) wait = max(wait, i); } for (const h of R.next) if (!h.dud) balls.push([h, R]); }
  const out = balls.filter(([h]) => !within(p.zone, h.spot.x, h.spot.z)), T = balls.map(([h]) => h.spot.t), mph = balls.map(([h]) => hypot(h.ball.vx, h.ball.vy, h.ball.vz) / 0.44704);
  t.ok(balls.length >= 200 && !out.length, `${p.name}: ${balls.length} balls come down in the zone, after ${f1(min(...T))} to ${f1(max(...T))} s, hit at ${min(...mph).toFixed(0)} to ${max(...mph).toFixed(0)} mph`);
  // On a phone a whole flight at once would hold up the picture. Six slices in a frame until the first ball is there, and 3.2 s before anybody hits it.
  const alike = balls.slice(0, 12).every(([h, R]) => { const go = (f) => f(h.ball, R.block.reset(), R.block.under_, 9, (q) => q.hits > 1, () => ++n % 3 === 0); let n = 0; const a = go(follow), b = through(go(following)); return a.n === b.n && a.n > 60 && a.pts.every((v, i) => v === b.pts[i]) && JSON.stringify([a.down, a.hands, a.end]) === JSON.stringify([b.down, b.hands, b.end]); });
  t.ok(alike && asks <= 80 && wait / 6 / 30 < 3.2, `balls are worked out in slices, ${asks} questions at most in one, with the same result as at once; the first is ready after ${f1(wait / 6 / 30)} s at worst, at 30 pictures a second`);
  // The ball itself does what was worked out for it.
  let off = 0; for (const [h, R] of balls.slice(0, 25)) { const b = { ...h.ball }, B = R.block.reset(); while (b.t < h.spot.t - STEP / 2) step(b, B); off = max(off, hypot(b.x - h.spot.x, b.y - h.spot.y, b.z - h.spot.z)); }
  t.ok(off < 0.02, `the ball agrees with its forecast (${(off * 100).toFixed(1)} cm off at most)`);
  const L = {}; let stuck = 0, ring = 0, hid = 0, where = []; const times = []; for (const [k, n] of [['ring', 14], ['sight', 12], ['rail', 12]]) { L[k] = []; for (let i = 0; i < n; i++) { const q = play(p, k); L[k].push(q.R.points); if (q.stuck > stuck) { stuck = q.stuck; where = q.where; } ring += q.ring; hid += q.hid; times.push(q.time); if (q.R.n !== BALLS || q.R.points > MOST) t.ok(false, `a round of ${q.R.n} balls and ${q.R.points} points`); } }
  // What each of them gets in the middle of 72 rounds, give or take what 12 rounds may be off. On Sheffield the ball shows so late that seeing it helps little; in the park one sees it from the bat on.
  const read = p.park ? 'who judges it from the bat' : 'who follows the people at the rail', want = { waveland: [13, 23, 26], sheffield: [13, 16, 27], lincoln: [12, 23, 24] }[p.id], got = [mid(L.ring), mid(L.sight), mid(L.rail)];
  t.ok(got.every((v, k) => abs(v - want[k]) <= 4) && got[2] >= got[0] + 8, `medians: ${mid(L.ring)} for who waits for the ring, ${mid(L.sight)} for who runs when the ball shows, ${mid(L.rail)} for ${read} (medals ${MEDALS.join(', ')} of ${MOST})`);
  t.ok(stuck < 1.4, `nobody stands before an obstacle for long (${f1(stuck)} s at most${stuck > 1.4 ? `, at ${where.map(f1).join(' ')}` : ''}), a round takes ${mid(times).toFixed(0)} s`);
  t.ok(hid < ring * 0.03, `behind whoever waits under a ring, where the picture is taken from, one of the regulars stands ${((100 * hid) / ring).toFixed(1)}% of the time`);
  if (p === PLACES[0]) { const same = [30, 60, 144].map((f) => mid(Array.from({ length: 9 }, (_, i) => play(p, 'sight', f, dice(900 + i)).R.points))); t.ok(max(...same) - min(...same) <= 5, `about the same at 30, 60 and 144 pictures a second: ${same.join(', ')}`); }

  // Running about without any plan, everywhere, for five minutes: one always gets on.
  { const R = new Round(W, p, [0, 0], rnd), m = R.me; let a = 0, n = 0, still = 0, worst = 0, vaults = 0, was = 'run', x = m.x, z = m.z; for (let i = 0; i < 18000; i++) { if (n-- <= 0) { a = rnd() * 6.2832; n = 20 + rnd() * 90; } m.step(1 / 60, cos(a), Math.sin(a)); if (m.doing === 'vault' && was !== 'vault') vaults++; was = m.doing; if (hypot(m.x - x, m.z - z) > 0.8) { x = m.x; z = m.z; still = 0; } else worst = max(worst, still += 1 / 60); }
    for (let i = 0; i < 180 && m.doing !== 'run'; i++) m.step(1 / 60, 0, 0); // whoever is over a hood when the time is up comes down first
    t.ok(worst < 9 && (p.park ? !R.block.cars.some((c) => p.field.some((b) => within(b, c.x, c.z))) : vaults > 2 && R.block.cars.length > 7 && R.block.cars.every((c) => c.cabin && c.top > c.hood + 0.4)) && !W.collision.blocked(m.x, m.z, m.y + 0.8, m.y + 1.6), `five minutes of running about: never longer than ${f1(worst)} s in one place, ${vaults} jumps over ${R.block.cars.length} cars`); }
  if (own) W.collision.remove(own.solids);
}

// Hedges grow anew with every map (once two of them on Sheffield Avenue left half a metre between them, too little for anybody). Whoever runs into the end of any hedge within reach, or along it,
// gets on, or at least back out again.
{
  const out = [];
  for (const p of PLACES.slice(0, 2)) {
    await s.put(p.start[0], p.start[1], 0); const R = new Round(W, p, [0, 0], rnd), m = R.me, near = (x, z) => p.field.some(([a, b, c, d]) => within([a - 1, b + 1, c - 1, d + 1], x, z));
    for (const f of R.block.hedges) for (const [ax, az, bx, bz] of [[f.ax, f.az, f.bx, f.bz], [f.bx, f.bz, f.ax, f.az]]) for (const o of [-0.45, 0, 0.45]) {
      const l = hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, q = W.collision, sx = ax - ux * 1.6 - uz * o, sz = az - uz * 1.6 + ux * o, sy = W.surface(sx, sz).y, { x, z } = q.resolve(sx, sz, sy, sy + 1.75, 0.34, 0.55); /* a tree may stand there: beside its trunk, then */ if (!near(ax, az) || !p.field.some((q) => within(q, x, z)) || W.collision.blocked(x, z, W.surface(x, z).y + 0.3, W.surface(x, z).y + 1.6)) continue;
      m.stand(); m.x = x; m.z = z; m.y = W.surface(x, z).y; for (let i = 0; i < 150; i++) m.step(1 / 60, ux, uz); const on = hypot(m.x - x, m.z - z), u = m.x, v = m.z; for (let i = 0; i < 150; i++) m.step(1 / 60, -ux, -uz); out.push(max(on, hypot(m.x - u, m.z - v)));
    }
  }
  t.ok(out.length > 3 && min(...out) > 4, `nobody is wedged at the end of a hedge: ${out.length} runs, ${f1(min(...out))} m at least after 2.5 s`);
}

// Two hedges that leave half a metre between them, too little for anybody, as there once were on Sheffield Avenue. Whoever runs into that from either end comes out again on the side where it goes on.
{
  const p = PLACES[1], out = []; await s.put(p.start[0], p.start[1], 0); const y = W.surface(-357, -3145).y, seg = (ax, az, bx, bz) => ({ ax, az, bx, bz, y0: y - 0.3, y1: y + 1.3, minX: min(ax, bx), maxX: max(ax, bx), minZ: min(az, bz), maxZ: max(az, bz) });
  const own = { prisms: [], segs: [seg(-356.05, -3117.96, -356.6, -3146.3), seg(-357.1, -3143.74, -357.12, -3151.94)], posts: [] }; W.collision.add(own); const R = new Round(W, p, [0, 0], rnd), m = R.me, near = R.block.hedges.filter((f) => own.segs.includes(f));
  for (const [x, z, dz] of [[-356.75, -3147.5, 1], [-356.9, -3142.9, -1]]) { m.stand(); m.x = x; m.z = z; m.y = W.surface(x, z).y; for (let i = 0; i < 150; i++) m.step(1 / 60, 0, dz); out.push((m.z - z) * dz); }
  W.collision.remove(own); t.ok(near.length === 2 && min(...out) > 4, `between two hedges nobody is wedged: ${out.map(f1).join(' and ')} m on after 2.5 s`);
}

// A stop sign is drawn and nothing else: no camera can know that it looks at the back of one. So none may stand where balls come down but those that are taken down.
{
  const D = `${process.env.SIM_ROOT ?? process.cwd()}/public/data/`, { x0, z0, chunk } = JSON.parse(readFileSync(`${D}manifest.json`, 'utf8')), left = []; let all = 0;
  for (const p of PLACES) for (let i = floor((p.zone[0] - x0) / chunk); i <= floor((p.zone[1] - x0) / chunk); i++) for (let j = floor((p.zone[2] - z0) / chunk); j <= floor((p.zone[3] - z0) / chunk); j++) {
    const f = readFileSync(`${D}c/${i}_${j}.bin`), a = parsePack(new Uint8Array(f[0] === 0x1f ? gunzipSync(f) : f).buffer).a;
    for (let k = 0; k < (a.px?.length ?? 0); k++) { const x = x0 + i * chunk + (a.px[k] / 65535) * chunk, z = z0 + j * chunk + (a.py[k] / 65535) * chunk; if (a.pt[k] !== P_.STOP || !within(p.zone, x, z, 5)) continue; all++; if (!(p.signs ?? []).some(([u, v]) => abs(u - x) < 1.4 && abs(v - z) < 1.4)) left.push(`${p.id} ${f1(x)} ${f1(z)}`); }
  }
  t.ok(!left.length, `${all} stop sign where balls come down, and it is taken down${left.length ? `; not: ${left.join(', ')}` : ''}`);
}

// The street, with cars and people in it that would like to go on.
{
  const p = PLACES[0]; await s.put(p.start[0], p.start[1] - 10, 0); for (let i = 0; i < 300 && !g.street.ready; i++) await pause(5); s.frame();
  const { traffic: C, net: N, walkers: F } = g.street, own = [], near = []; N.near(p.start[0], p.start[1], 90, near);
  for (const l of near) for (const w of [l * 2, l * 2 + 1]) { const k = N.first(w); if (k < 0) continue; const Q = N.path(k); let n = 0; for (let i = 0; i < Q.n; i++) if (shutIn(p.shut, Q.x[i], Q.z[i])) n++; if (n) own.push(w); }
  const feed = []; for (let k = 0; k < N.tracks; k++) for (let m = N.m0[k]; m < N.m0[k + 1]; m++) if (own.includes(N.way[N.out[m]]) && !own.includes(N.way[k]) && !feed.includes(k)) feed.push(k);
  for (const w of own) for (const f of [0.25, 0.5, 0.75]) g.street.dress(C.put(N.first(w), N.path(N.first(w)).len * f, 0));
  const inside = () => [C.cars.filter((c) => shutIn(p.shut, c.x, c.z)).length, F.all.filter((w) => shutIn(p.shut, w.p.x, w.p.z)).length], was = inside();
  await s.put(p.chair[0] - 1.3, p.chair[1] - 0.6, 0); s.run(0.3);
  t.ok(g.prompts.current?.label === 'Pick up the glove', 'at the chair one is asked to pick up the glove');
  s.tap('KeyE'); s.frame(); let most = [0, 0], sent = 0;
  for (let i = 0; i < 12; i++) { for (const k of feed) if (g.street.dress(C.put(k, N.path(k).len * 0.55, 0))) sent++; s.run(1, () => { most = most.map((v, j) => max(v, inside()[j])); }); }
  t.ok(was[0] > 1 && !most[0] && !most[1] && sent > 8, `${was[0]} cars are gone from the street, none of ${sent} more turns into it, nobody strolls through`);
  s.tap('KeyE'); s.run(0.3);
  t.ok(!CLOSED.box && !C.shut.size && !g.act && !g.stage.scene.children.find((o) => o.name === 'hawk').visible, 'E opens it again and puts everything away');
}

// Leaving at any moment, by key or by a jump on the map.
{
  const p = PLACES[0], H = g.hawk; let bad = 0; const seen = [];
  for (let i = 0; i < 14; i++) {
    await s.put(p.chair[0] - 1.3, p.chair[1] - 0.6, 0); s.run(0.2); s.tap('KeyE'); if (!g.act) { bad++; continue; }
    s.run(0.2 + i * 0.9); const R = H.peek().round; seen.push(R.phase); if (i % 3 === 1) { I.set('Space', true); s.run(0.05); I.set('Space', false); }
    if (i % 2) g.arrive(p.start[0] + 30, p.start[1]); else { for (let n = 0; g.act && n < 3; n++) s.tap('KeyE'); }
    s.run(0.2); if (g.act || CLOSED.box || H.peek().round || g.stage.zoom || !g.avatar.part('head').visible || g.avatar.hand(1).children.some((o) => o.name === 'glove') || H.peek().live.rail.length) bad++;
  }
  t.ok(!bad, `left ${seen.length} times, in ${[...new Set(seen)].join(', ')}: nothing stays behind`);
  const x = P.x, z = P.z; s.hold('KeyW', 1); t.ok(hypot(P.x - x, P.z - z) > 0.8, 'and one walks on');
}

// Nobody else begins anything where one plays: each place is taken for the round. On the diamond in Lincoln Park that is softball, and its team goes home meanwhile.
{
  const say = []; let bad = 0; const names = PLACES.map((p) => p.claim ?? p.id), team = () => !!g.stage.scene.children.find((o) => o.name === 'softball-people')?.visible;
  for (const [i, p] of PLACES.entries()) {
    await s.put(p.chair[0] - 1.3, p.chair[1] - 0.6, 0); s.run(0.2); const before = g.claims.free(names[i], 'sixteen'); s.tap('KeyE'); s.run(0.2); const on = !!g.act, during = g.claims.free(names[i], 'sixteen'), players = team(); s.tap('KeyE'); s.run(0.3); const after = g.claims.free(names[i], 'sixteen');
    say.push(names[i]); if (!before || !on || during || !after || (p.park && (players || !team()))) bad++;
  }
  t.ok(!bad && FIELDS.some((f) => names.includes(`field:${f.id}`) && hypot(f.x - PLACES[2].bat[0], f.z - PLACES[2].bat[2]) < 1), `a place is taken for a round and given back: ${say.join(', ')}`);
}

// Rounds with keys, seen through the real lens, on a wide and on an upright screen: whoever runs to the ring gets something, it is kept, and Space plays again.
{
  const H = g.hawk, K = ['KeyW', 'KeyS', 'KeyA', 'KeyD'], old = Math.random, cam = g.stage.camera, lens = g.stage.lens, was = cam.aspect, v = cam.position.clone(), see = (x, y, z) => { cam.updateMatrixWorld(); v.set(x, y, z).project(cam); return v.z < 1 && abs(v.x) < 1 && abs(v.y) < 1; };
  g.stage.lens = () => { cam.fov = s.settings.fov + g.stage.zoom; cam.updateProjectionMatrix(); };
  // A single round says little: on an upright screen the share of the ring goes from 83 to 97 in a hundred, and is about 90 over ten rounds; on a wide one a single ball that comes down far beside the figure costs 7. So several of them.
  const earned = [false, false];
  for (const [screen, aspect, p, ringed, seeds] of [['wide', 1.78, PLACES[0], 0.97, [77, 81, 82]], ['upright', 0.46, PLACES[1], 0.85, [78, 79, 80, 81, 82]]]) {
    let turn = 0, jump = 0, held = 0, pole = 0; const n = { ring: [0, 0], me: [0, 0], ball: [0, 0] }, add = (k, on) => { n[k][0]++; if (on) n[k][1]++; }, part = (k) => n[k][1] / n[k][0];
    for (const seed of seeds) {
    // The round keeps the dice it is made with. They are its own: how many numbers the street around it takes meanwhile depends on how fast the map came, and no round would be the same twice.
    cam.aspect = aspect; Math.random = dice(seed + 500); await s.put(p.chair[0] - 1.3, p.chair[1] - 0.6, 0); s.run(0.2); Math.random = dice(seed); s.tap('KeyE'); Math.random = dice(seed + 900); let time = 0, yaw = null, from = null;
    while (H.peek().round.phase !== 'over' && time < 170) {
      const R = H.peek().round, E = H.peek().eye, S = R.grab?.spot, to = R.phase === 'loose' && !S ? [R.ball.x, R.ball.z] : (R.phase === 'air' || R.phase === 'loose') && S && R.T > 1.8 ? [S.x, S.z] : R.phase === 'lull' ? p.start : null, on = [];
      if (to) { const dx = to[0] - R.me.x, dz = to[1] - R.me.z, d = hypot(dx, dz), a = E.yaw + E.off, f = -dx * Math.sin(a) - dz * cos(a), r = dx * cos(a) - dz * Math.sin(a); if (d > 0.45) { if (f > d * 0.38) on.push('KeyW'); if (f < -d * 0.38) on.push('KeyS'); if (r > d * 0.38) on.push('KeyD'); if (r < -d * 0.38) on.push('KeyA'); } }
      for (const k of K) I.set(k, on.includes(k)); I.set('Space', R.phase === 'throw' && R.since > 0.6 && !R.flung && R.wind < HEAVE.wind); s.frame(); time += 1 / 60;
      // Whoever has it is looked at from the front, and not past a street sign.
      if (R.phase === 'mine' && R.since > 0.1) { held++; const [ax, az, bx, bz] = [R.me.x, R.me.z, cam.position.x, cam.position.z], l = hypot(bx - ax, bz - az); if (W.collision.columns(ax, az, 5).some((p) => { const k = ((p.x - ax) * (bx - ax) + (p.z - az) * (bz - az)) / (l * l); return k > 0.12 && k < 0.95 && p.y0 < R.me.y + 1.3 && p.y1 > R.me.y + 1.5 && abs((p.x - ax) * (bz - az) - (p.z - az) * (bx - ax)) / l < p.r + 0.04; })) pole++; }
      if (R.phase !== 'air') { yaw = from = null; continue; }
      const rel = [cam.position.x - R.me.x, cam.position.y - R.me.y, cam.position.z - R.me.z]; if (from) jump = max(jump, hypot(...rel.map((v, k) => v - from[k]))); from = rel;
      const y = cam.rotation.y; if (yaw !== null) turn = max(turn, abs(Math.atan2(Math.sin(y - yaw), cos(y - yaw))) * 60 * 57.3); yaw = y;
      if (R.grab && !R.hit.dud) { add('me', see(R.me.x, R.me.y + 1.2, R.me.z)); if (R.left < R.grab.rules.ring - 0.35 && R.left > 0.05) add('ring', see(S.x, R.me.y, S.z)); if (H.peek().seen) add('ball', see(R.ball.x, R.ball.y, R.ball.z)); }
    }
    for (const k of K) I.set(k, false); const R = H.peek().round, d = store.data;
    t.ok(R.phase === 'over' && R.points > 10 && R.marks.length === BALLS && d.best.hawk >= R.points, `${p.name} with keys on ${screen === 'wide' ? 'a wide' : 'an upright'} screen: ${R.points} points in ${time.toFixed(0)} s, ${R.marks.map((m) => m.how).join(' ')}`);
    if (seed === seeds.at(-1)) t.ok(turn < 62 && jump < 0.5 && held > 100 && pole <= held * 0.01 && part('ring') > ringed && part('me') > 0.95 && part('ball') > 0.88, `the camera turns ${turn.toFixed(0)}° a second at most and never jumps (${(100 * jump).toFixed(0)} cm from one picture to the next); ${seeds.length > 1 ? `in ${seeds.length} rounds ` : ''}the ring is in the picture ${(100 * part('ring')).toFixed(0)}% of the time, oneself ${(100 * part('me')).toFixed(0)}%, the ball ${(100 * part('ball')).toFixed(0)}%; a pole in front of whoever has caught it ${((100 * pole) / held).toFixed(0)}%`);
    if (screen === 'wide') {
      const fly = R.marks.filter((m) => m.how === 'fly').length, back = R.marks.some((m) => m.back); earned[0] ||= fly >= 5; earned[1] ||= back; /* what was earned in a round before stays */ t.ok(g.quests.has('glovework') === earned[0] && g.quests.has('sender') === earned[1], `${fly} on the fly, ${back ? 'one thrown back' : 'none thrown back'}: the quests know`);
      s.run(1.2); s.tap('Space'); s.run(0.3); t.ok(H.peek().round.phase !== 'over' && H.peek().round.points === 0, 'Space plays again');
    }
    s.tap('KeyE'); s.run(0.2);
    }
  }
  Math.random = old; cam.aspect = was; g.stage.lens = lens;
}
// With a controller: the left stick runs, A reaches, Y looks through one's own eyes, X leaves. And a save from before keeps what it had.
{
  const B = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), G = { mapping: 'standard', connected: true, buttons: B, axes: [0, 0, 0, 0] }, had = navigator.getGamepads; Object.defineProperty(navigator, 'getGamepads', { value: () => [G], configurable: true, writable: true });
  const frame = () => { I.poll(1 / 60); s.frame(); }, hit = (i) => { B[i].pressed = true; B[i].value = 1; frame(); B[i].pressed = false; B[i].value = 0; frame(); }, p = PLACES[0], H = g.hawk; await s.put(p.chair[0] - 1.3, p.chair[1] - 0.6, 0); s.run(0.2); hit(2); const on = !!g.act; for (let i = 0; i < 60; i++) frame();
  const R = H.peek().round, z = R.me.z; G.axes[1] = -1; for (let i = 0; i < 60; i++) frame(); const far = R.me.z - z; G.axes[1] = 0; hit(3); const eyes = H.peek().first; hit(3);
  let did = ''; for (let i = 0; i < 9000 && !did; i++) { frame(); if (R.phase === 'air' && !R.hit.dud && R.left < 0.25 && R.left > 0.1 && R.me.free) { R.me.x = R.grab.spot.x + 1.6; R.me.z = R.grab.spot.z; R.me.vx = R.me.vz = 0; hit(0); did = R.me.doing; } }
  for (let i = 0; i < 200 && g.act; i++) { frame(); if (R.phase !== 'throw' && i % 20 === 0) hit(2); } t.ok(on && far > 3 && eyes && ['stretch', 'dive', 'leap'].includes(did) && !g.act, `with a controller: the stick runs ${f1(far)} m, Y is the view, A is a ${did}, X leaves`);
  Object.defineProperty(navigator, 'getGamepads', { value: had, configurable: true, writable: true }); I.poll(0.01); t.ok(store.data.best.putt === 21 && store.data.medals.wrigley === 1, 'a save from before keeps its records');
}
// The secret at home plate: only after dark, only for those who know the driving range, and only a clean drive at the right spot hits the board.
{
  const [x, z] = fromHome(2.1, 0), at = async (dark, range) => { U.uNight.value = dark ? 1 : 0; if (range) store.data.counts['rounds:drive'] = 1; else delete store.data.counts['rounds:drive']; await s.put(x + 0.3, z + 0.3, 0); s.run(0.2); return g.prompts.current?.label; };
  const by = [await at(false, true), await at(true, false), await at(true, true)]; t.ok(by[0] !== 'Tee it up' && by[1] !== 'Tee it up' && by[2] === 'Tee it up', `at home plate one can tee up a golf ball, but not by day (${by[0] ?? 'nothing'}) and not without the driving range (${by[1] ?? 'nothing'})`);
  s.stage.conditions.wind = [0, 0]; s.tap('KeyE'); const Q = () => g.act.peek(), mid = Math.atan2(x - BOARD.x, z - BOARD.z);
  const had = [], hits = [[0.2, 0], [0, -0.16], [0, 0]].map(([off, early]) => { let hit = false; while (Q().phase !== 'aim') s.frame(); P.yaw = mid + off; s.hold('Space', 0.95); const n = Math.round((0.34 + early) * 60) - 1; for (let i = 0; i < n; i++) s.frame(); s.tap('Space'); for (let i = 0; i < 60 * 14 && (i < 30 || Q().phase !== 'aim'); i++) { s.frame(); hit ||= Q().hit; } had.push(g.quests.has('smallball')); return hit; });
  t.ok(hits.join() === 'false,false,true' && had.join() === 'false,false,true', `beside it and tapped too early it flies by, a clean drive hits the scoreboard: ${hits.join(', ')}`);
  s.tap('KeyE'); s.run(0.2); t.ok(!g.act && g.claims.free('wrigley', 'batting') && !g.stage.scene.children.some((o) => o.name === 'tee-club'), 'and E gives the ballpark back'); U.uNight.value = 0;
}
t.done();
