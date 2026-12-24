// Bodies with a racket: nothing jumps, the strings are where the ball is and face it, nobody kneels, and feet that stand stay where they are.
//   The moves by themselves (src/landmarks/courts/strokes.ts), then figures in real points of tennis and pickleball.
import './env.mjs';
import { suite } from './boot.mjs';
import { ready } from '../../src/anim/clips';
import { B, Body } from '../../src/anim/rig';
import { Athlete } from '../../src/landmarks/courts/figure';
import { PICKLE, Rally, skill, TENNIS } from '../../src/landmarks/courts/rally';
import { bend, MOVES, PADDLE, racket, row } from '../../src/landmarks/courts/strokes';
import { dice, Hand, median, PEOPLE } from './rackets.mjs';

await ready;
const t = suite('strokes'), { abs, acos, cos, hypot, max, min, sin, PI } = Math, deg = 180 / PI;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l); }, turn = (a, b) => acos(max(-1, min(1, dot(a, b)))) * deg, bone = (b, i) => [b.p[i * 3], b.p[i * 3 + 1], b.p[i * 3 + 2]], apart = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

{ // Every move by itself, looked at four times as finely as it is shown: how far things go in one picture of sixty a second.
  const b = new Body(), w = row(), top = { racket: [0, ''], elbow: [0, ''], fist: [0, ''], head: [0, ''] }, face = {};
  for (const [n, M] of Object.entries(MOVES)) {
    const h = racket(); let was = null;
    for (let u = M.from; u <= M.to + 1e-6; u += 1 / 240) {
      M.at(u, w); bend(b, w, h);
      const now = { racket: unit([...h.r]), elbow: bone(b, B.foreR), fist: [...h.g], head: bone(b, B.head) };
      if (was) for (const k in top) { const v = 4 * (k === 'racket' ? turn(was[k], now[k]) : 100 * apart(was[k], now[k])); if (v > top[k][0]) top[k] = [v, `${n} at ${u.toFixed(2)}`]; }
      if (abs(u) < 1 / 480 && n !== 'ready') { const a = turn(unit([...h.n]), [1, 0, 0]); face[n] = min(a, 180 - a); }
      was = now;
    }
  }
  t.ok(top.racket[0] < 45 && top.elbow[0] < 22 && top.fist[0] < 25 && top.head[0] < 9, `in one picture at most: ${Object.entries(top).map(([k, [v, at]]) => `${k} ${v.toFixed(0)}${k === 'racket' ? ' degrees' : ' cm'} (${at})`).join(', ')}`);
  t.ok(Object.entries(face).every(([n, a]) => a < (/soft/.test(n) ? 45 : 30)), `at the ball the strings look forward, off by: ${Object.entries(face).map(([n, a]) => `${n} ${a.toFixed(0)}`).join(', ')}`);
}

/** Points played by a model player and somebody from the city, with both figures. `each` sees every frame, `hit` every meeting of strings and ball, at the very moment. */
function points(K, games, s, each, hit, who = PEOPLE.ordinary) {
  const g = { world: (x, z) => [x, z], local: (x, z) => [x, z], y: () => 0, yaw: (f) => (f > 0 ? -PI / 2 : PI / 2) }, dt = 1 / 60;
  for (let i = 0; i < games; i++) {
    const rnd = dice(i * 7 + 3), r = new Rally(rnd, 'points', K), h = new Hand({ ...who, soft: 0.15, drop: 0.4 }, rnd), A = [new Athlete(1), new Athlete(2)], P = [r.near, r.far];
    r.skill = skill(s, K, 0.12, 0.1); r.begin(i & 1 ? 1 : -1); if (K === PICKLE) for (const a of A) a.long = PADDLE;
    for (let time = 0; time < 70 && !r.done; time += dt) {
      const [x, z] = h.act(r, (q) => r.press(q), () => r.release(), dt), due = [r.near.stroke, r.far.stroke].filter((q) => q && (q.hit || q.kind === 'serve') && q.at > r.t && q.at <= r.t + dt).map((q) => q.at)[0], step = due ? due - r.t + 1e-7 : dt;
      r.step(step, x, z); if (step < 1e-4) continue;
      const hits = r.events.filter((e) => e.k === 'hit'); r.events.length = 0;
      A.forEach((a, k) => { a.update(step, r, P[k], g); for (const e of hits) if ((e.who === 1) === (k === 0)) hit(a, P[k], e, r); each(a, P[k], r, step, `${i}.${k}`); });
    }
  }
}
const world = (a, p, v) => { const c = cos(a.yaw + PI / 2), s = sin(a.yaw + PI / 2); return [a.x + v[0] * c + v[2] * s, v[1], a.z - v[0] * s + v[2] * c]; };

for (const [K, games, s, floor] of [[TENNIS, 6, 0.7, 0.45], [PICKLE, 6, 0.5, 0.55]]) {
  const miss = [], face = [], low = [], slip = [], was = {}, kinds = new Set(), eyes = [], apartS = []; let jumps = 0, frames = 0, worst = '', back = 0, last = {}, head = 0, legs = 0;
  points(K, games, s, (a, p, r, step, id) => {
    frames++;
    const b = a.body, now = { feet: [B.toeR, B.toeL].map((i) => world(a, p, bone(b, i))), elbow: bone(b, B.foreR), knees: [B.shinR, B.shinL].map((i) => bone(b, i)), at: a.at, move: a.move, x: p.x, z: p.z, run: a.run, racket: unit([...a.hold.r]) }, q = was[id];
    low.push(b.hips[1]);
    if (q && hypot(now.x - q.x, now.z - q.z) < 0.4) {
      if (!a.run && !q.run) for (let i = 0; i < 2; i++) if (now.feet[i][1] < 0.036 && q.feet[i][1] < 0.036) slip.push(hypot(now.feet[i][0] - q.feet[i][0], now.feet[i][2] - q.feet[i][2]) / step);
      if (step > 0.008 && now.knees.some((v, i) => apart(v, q.knees[i]) > 0.33)) { legs++; }
      if (step > 0.008 && (apart(now.elbow, q.elbow) > 0.26 || (abs(a.at) > 0.3 && turn(now.racket, q.racket) > 50))) { jumps++; worst = `${a.move} at ${a.at.toFixed(2)}`; }
      if (a.move === q.move && a.move !== 'ready' && a.move !== 'stand' && q.at > 0.05 && a.at < q.at - 0.02 && a.at > -0.02) back++; // a stroke that runs backwards
    }
    // The racket never goes through the head.
    { const c = world(a, p, bone(b, B.head)); c[1] += 0.1; const g = world(a, p, a.hold.g), e = world(a, p, a.hold.g.map((v, i) => v + a.hold.r[i] * a.long * 1.3)), d = e.map((v, i) => v - g[i]), u = max(0, min(1, dot(c.map((v, i) => v - g[i]), d) / dot(d, d))); if (apart(c, g.map((v, i) => v + d[i] * u)) < 0.1) head++; }
    if (r.phase === 'live' && r.turn === p.face && r.path && p.meet && p.meet.t - r.t < 0.8 && p.meet.t - r.t > 0.16) { const l = r.ball({}), c = world(a, p, bone(b, B.head)), o = b.w.slice(B.head * 4, B.head * 4 + 4), f = [1 - 2 * (o[1] * o[1] + o[2] * o[2]), 2 * (o[0] * o[1] + o[3] * o[2]), 2 * (o[0] * o[2] - o[3] * o[1])], n = world(a, p, f).map((v, i) => v - [a.x, 0, a.z][i]); eyes.push(turn(unit(n), unit([l.x - c[0], l.y - c[1] - 0.1, l.z - c[2]]))); }
    was[id] = now;
  }, (a, p, e) => {
    const S = world(a, p, a.hold.g.map((v, i) => v + a.hold.r[i] * a.long)); miss.push(apart(S, [e.x, e.y, e.z])); kinds.add(a.move);
    const n = world(a, p, a.hold.n).map((v, i) => v - [a.x, 0, a.z][i]), f = abs(dot(unit(n), [1, 0, 0])); face.push(acos(min(1, f)) * deg); if (!e.stroke?.volley) apartS.push(a.body.hips[1]); last = e;
  });
  const p9 = (l) => median(l, 0.9);
  t.ok(miss.length > 150 && median(miss) < 0.02 && p9(miss) < 0.12, `${K.id}: ${miss.length} hits with ${kinds.size} strokes, strings and ball meet to ${(100 * median(miss)).toFixed(1)} cm (${(100 * p9(miss)).toFixed(0)} cm in the worst tenth), and the strings face it to ${median(face).toFixed(0)} degrees (${p9(face).toFixed(0)})`);
  const deep = low.filter((v) => v < 0.55).length / low.length;
  t.ok(p9(face) < 45 && min(...low) > floor && deep < 0.004, `${K.id}: nobody kneels, hips never below ${min(...low).toFixed(2)} m and under 0.55 in ${(100 * deep).toFixed(1)}% of the pictures, at the hit ${median(apartS).toFixed(2)}`);
  t.ok(jumps / frames < 0.0006 && back === 0 && head / frames < 0.006, `${K.id}: ${jumps} jumps of an elbow or a racket in ${frames} pictures${jumps ? ` (${worst})` : ''}, ${back} strokes played backwards, racket in the head ${((100 * head) / frames).toFixed(1)}% of the time`);
  t.ok(median(slip, 0.95) < 0.05 && median(eyes) < 12 && legs < 12, `${K.id}: ${legs} knees that jump, a foot that stands stands (${median(slip, 0.95).toFixed(2)} m/s in the worst twentieth), eyes ${median(eyes).toFixed(0)} degrees off the ball that comes`);
  void last;
}
t.done();
