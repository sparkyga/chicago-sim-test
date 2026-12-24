// Hand-made moves (src/anim/moves.ts, made.ts, and keys.ts, which is the same for the game plans): feet that stand do not move, hands go where they are told and never flip, tools point where the
// keys say, left-handers are the mirror image.
import './env.mjs';
import { suite } from './boot.mjs';
import { ready } from '../../src/anim/clips';
import { climb, getUp, laugh, sitDown, standUp } from '../../src/anim/made';
import { Keyed } from '../../src/anim/keys';
import { both, mirrored, move, put } from '../../src/anim/moves';
import { Mover } from '../../src/anim/mover';
import { B, BONES, Body, N } from '../../src/anim/rig';
import { pose } from '../../src/anim/solve';
import { STANDS } from '../../src/anim/company';
import * as HABITS from '../../src/anim/habits';
import { CLAP } from '../../src/anim/gestures';
import { Faults } from './faults.mjs';
import { RISE, RISE_LYING, RISE_PRONE } from '../../src/anim/gestures';
import { sitDown as onTheGround, Sketch } from '../../src/anim/modes';

const S = suite('made'), ok = (v, t) => S.ok(v, t), D = 180 / Math.PI;
await ready;
const at = (b, bone, x, y, z = 0) => { const i = B[bone] * 4, q = b.w, o = B[bone] * 3, p = b.p, [X, Y, Z, W] = [q[i], q[i + 1], q[i + 2], q[i + 3]], tx = 2 * (Y * z - Z * y), ty = 2 * (Z * x - X * z), tz = 2 * (X * y - Y * x); return [p[o] + x + W * tx + Y * tz - Z * ty, p[o + 1] + y + W * ty + Z * tx - X * tz, p[o + 2] + z + W * tz + X * ty - Y * tx]; };
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), angle = (q, p, i) => { let d = 0; for (let e = 0; e < 4; e++) d += q[i * 4 + e] * p[i * 4 + e]; return 2 * Math.acos(Math.min(1, Math.abs(d))); };

/** A tennis forehand and a swing with a bat, shortened from the plans for the games. */
const READY = { hip: [-0.02, 0.85, 0], hl: 10, cl: 17, look: [0, 4], R: [0.34, 1.02, 0.09], L: [0.38, 1.13, -0.05], eR: [-0.8, -0.5, 0.6], eL: [-0.6, -0.6, -0.7], rf: [0.03, 0.29, -16, 14], lf: [0.03, -0.29, 16, 14] };
const FOREHAND = [
  { ...READY, t: -0.72 },
  { t: -0.32, hip: [-0.08, 0.78, 0.12], hy: -55, cy: -92, hl: 5, cl: 7, look: [-6, 2], R: [-0.34, 1.26, 0.46], L: [0.36, 1.22, 0.3], eR: [-0.6, -0.5, 0.6], eL: [0.2, -0.9, -0.2], rf: [-0.08, 0.42, -75, 0], lf: [0.12, -0.18, -35, 35], pR: [0, -1, 0] },
  { t: -0.05, hip: [0.05, 0.8, 0.06], hy: -6, cy: -38, hl: 6, cl: 9, look: [-14, -6], R: [0.05, 0.86, 0.5], L: [0.26, 1.2, -0.12], eR: [-0.5, -0.5, 0.6], eL: [-0.1, -0.8, -0.6], rf: [-0.08, 0.42, -60, 32], lf: [0.32, -0.16, -10, 0], pR: [1, 0, 0], late: 1.6 },
  { t: 0, snap: true, hip: [0.08, 0.84, 0.03], hy: 12, cy: -8, hl: 5, cl: 7, look: [-16, -8], R: [0.36, 1.01, 0.36], L: [0.14, 1.22, -0.24], eR: [-0.4, -0.7, 0.5], eL: [-0.4, -0.7, -0.6], rf: [-0.08, 0.42, -45, 46], lf: [0.32, -0.16, 0, 0], pR: [1, 0.2, 0], ball: [0.46, 1.0, 0.8] },
  { t: 0.2, hip: [0.12, 0.88, -0.02], hy: 45, cy: 58, hl: 4, cl: 4, look: [0, 4], R: [0.3, 1.5, -0.12], L: [0.18, 1.3, -0.36], eR: [0.6, -0.5, 0.5], eL: [-0.6, -0.6, -0.4], rf: [-0.08, 0.42, -15, 60], lf: [0.32, -0.16, 10, 0], pR: [0, -1, 0.3] },
  { ...READY, t: 0.72, hip: [0.1, 0.85, 0], rf: [0.13, 0.28, -14, 10], lf: [0.17, -0.27, 14, 10] },
];
const BAT = [[-0.95, [-0.05, 0.83, 0.05], -14, 0.15, 1.33, 0.27, 122, 57], [-0.24, [-0.04, 0.81, 0.07], -32, 0.09, 1.34, 0.4, 130, 60], [-0.08, [0, 0.8, -0.03], 6, 0.22, 1.17, 0.22, 112, 16], [0, [0.02, 0.82, -0.05], 44, 0.42, 1.0, 0.02, 20, -8], [0.25, [0.02, 0.86, -0.08], 78, 0.2, 1.3, -0.3, -110, 30]].map(([t, hip, cy, x, y, z, a, u]) => ({ t, hip, cy, hy: cy * 0.6, cl: 11, look: [70, -6], ...both([x, y, z], a, u), rf: [0.095, 0.338, -4, 0], lf: [0.145, -0.4, 20, 0] }));
/** Palm up, palm down, fingers up: directions between which there is no straight way. */
const PALMS = [[0, 1, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1]].map((p, i) => ({ t: i * 0.3, hip: [0, 0.92, 0], R: [0.4, 1.1, 0.15], L: [0.4, 1.1, -0.15], pR: p, pL: [p[0], p[1], -p[2]], rf: [0.1, 0.11], lf: [0.1, -0.11] }));

function check(name, m, { flick = 420, fast = 5000, wrist = 0.06, more = '' } = {}) {
  const b = new Body(), R = { slip: 0, under: 0, wrist: 0, flick: 0, fast: 0, knee: 99 }, hz = 120; let q0 = null, q1 = null, fine = true, stand = [null, null], fa = '', fl = '';
  for (let t = m.from; t <= m.to + 1e-6; t += 1 / hz) {
    m.pose(t, b);
    const w = m.wish(t); b.solve();
    fine &&= [...b.q, ...b.hips].every(Number.isFinite);
    for (const [i, s] of [[0, 'R'], [1, 'L']]) {
      const f = i ? w.lf : w.rf, ball = at(b, `foot${s}`, 0.115, -0.045), ground = w.nailed[i] ? f[4] : 0;
      if (w.nailed[i]) { stand[i] ??= [f[0], f[1]]; if (Math.hypot(stand[i][0] - f[0], stand[i][1] - f[1]) > 1e-6) stand[i] = [f[0], f[1]]; R.slip = Math.max(R.slip, Math.hypot(ball[0] - stand[i][0], ball[2] - stand[i][1])); } else stand[i] = null;
      for (const p of [at(b, `foot${s}`, -0.062, -0.075), at(b, `foot${s}`, 0.115, -0.075), at(b, `toe${s}`, 0.07, -0.03)]) R.under = Math.max(R.under, ground - p[1]);
      if (!(i ? w.barL : w.barR)[3]) R.wrist = Math.max(R.wrist, far(b.p.subarray(B[`hand${s}`] * 3), i ? w.L : w.R));
      const k = B[`shin${s}`] * 4, g = Math.sign(b.q[k + 3]) || 1; R.knee = Math.min(R.knee, -2 * Math.atan2(b.q[k + 2] * g, b.q[k + 3] * g) * D);
    }
    if (q0) for (let j = 0; j < N; j++) { const v = angle(b.q, q0, j) * D * hz; if (v > R.fast) { R.fast = v; fa = `${BONES[j]} at ${t.toFixed(2)}`; } if (q1) { const f = ((angle(q1, q0, j) + angle(q0, b.q, j) - angle(q1, b.q, j)) / 2) * hz * D; if (f > R.flick) { R.flick = f; fl = `${BONES[j]} at ${t.toFixed(2)}`; } } }
    q1 = q0; q0 = Float32Array.from(b.q);
  }
  ok(fine && R.slip < 0.002 && R.under < 0.006 && R.wrist < wrist && R.flick < flick && R.fast < fast && R.knee > -1, `${name}: feet that stand move ${(R.slip * 1000).toFixed(1)} mm, in the ground ${(R.under * 1000).toFixed(1)} mm, hands ${(R.wrist * 100).toFixed(1)} cm from where they are told, knee ${R.knee.toFixed(0)}, fastest ${R.fast.toFixed(0)} (${fa}), flick ${R.flick.toFixed(0)} (${fl})${more}`);
}
check('forehand', move(FOREHAND), { wrist: 0.08 }); // the plan asks for a little more than an arm
check('forehand of a left-hander', move(FOREHAND, { mirror: true }), { wrist: 0.08 });
check('bat', move(BAT), { fast: 7000 });
check('palms', move(PALMS), { fast: 2600, flick: 60 });
for (const h of [0.36, 0.45, 0.7]) { check(`sitting down on ${h} m`, sitDown(h), { fast: 900, flick: 60 }); check(`standing up from ${h} m`, standUp(h), { fast: 900, flick: 90 }); }
for (const h of [0.5, 0.85, 1.1]) check(`climbing ${h} m`, climb(h), { fast: 2000, flick: 260 });
check('getting up from the ground', getUp(), { fast: 1000, flick: 120, wrist: 0.07 });
{ // It goes on from where `sitDown` of modes.ts ends.
  const a = new Body(), b = new Body(), k = new Sketch(); k.rest(); onTheGround(k, 1.25, 0.13, 0); pose(a, k.p); a.solve(); getUp().sample(0, b); b.solve(); let d = 0, w = ''; for (let i = 0; i < N; i++) { const e = far(a.p.subarray(i * 3), b.p.subarray(i * 3)); if (e > d) { d = e; w = BONES[i]; } }
  ok(d < 0.09, `it begins where sitting down ends (${(d * 100).toFixed(1)} cm, ${w})`);
}
check('laughing', laugh(), { fast: 700, flick: 90, wrist: 0.08 });
{ const m = move(FOREHAND), n = move(BAT), b = new Body(), run = (k) => { const t0 = performance.now(); for (let i = 0; i < k; i++) { m.pose(-0.7 + (i % 140) / 100, b); n.pose(-0.9 + (i % 110) / 100, b); } return ((performance.now() - t0) / k / 2) * 1000; }; const us = Math.min(...Array.from({ length: 100 }, () => run(60))); /* the best of many short stretches: others work on this machine, too */ ok(us < 60, `a pose takes ${us.toFixed(0)} µs`); }

{ // The mirror image, exactly.
  const a = move(FOREHAND), c = move(FOREHAND.map(mirrored)), x = new Body(), y = new Body(); let d = 0;
  for (let t = -0.7; t < 0.7; t += 0.05) { a.pose(t, x); x.solve(); x.mirror(); c.pose(t, y); y.solve(); for (let i = 0; i < N * 3; i++) d = Math.max(d, Math.abs(x.p[i] - y.p[i])); }
  ok(d < 0.002, `a left-hander is the mirror image (${(d * 1000).toFixed(2)} mm)`);
}
{ // Both fists on the bat, and the bat where it should point.
  const m = move(BAT), b = new Body(); let off = 0, turn = 0;
  for (let t = m.from; t <= m.to; t += 1 / 60) { m.pose(t, b); const w = m.wish(t); b.solve(); for (const [i, s] of [[0, 'R'], [1, 'L']]) { const bar = i ? w.barL : w.barR, l = Math.hypot(...bar.subarray(0, 3)), h = at(b, `hand${s}`, 0.004, -0.064, i ? 0.032 : -0.032), o = b.p.subarray(B[`hand${s}`] * 3), x = at(b, `hand${s}`, 1, 0).map((v, e) => v - o[e]); off = Math.max(off, far(h, i ? w.L : w.R)); turn = Math.max(turn, Math.acos(Math.min(1, (x[0] * bar[0] + x[1] * bar[1] + x[2] * bar[2]) / l)) * D); } }
  ok(off < 0.02 && turn < 2, `fists stay on the bat (${(off * 100).toFixed(1)} cm, ${turn.toFixed(1)} degrees)`);
}
{ // A racket goes from straight up to straight down behind the back and out again. Mixing the two arrows would turn the hand round within one picture.
  const F = { rf: [-0.1, 0.1, -80, 10], lf: [0.2, -0.05, -40, 10] }, K = [{ t: -0.8, hip: [0, 0.88, 0], hy: -60, cy: -80, R: [-0.36, 1.12, 0.38], tool: [-0.55, 0.8, 0.2], ...F }, { t: -0.45, hip: [0.07, 0.8, 0], hy: -58, cy: -80, cl: -12, R: [-0.36, 1.4, 0.26], eR: [-0.8, -0.3, 0.4], tool: [0.1, 0.98, 0.1], ...F },
    { t: -0.22, hip: [0.12, 0.9, 0], hy: -28, cy: -54, cl: -12, R: [-0.28, 1.6, 0.26], eR: [-0.3, 0.5, 0.8], tool: [-0.25, -0.94, 0.1], ...F }, { t: 0, hip: [0.18, 0.92, 0], hy: 10, cy: 0, cs: -8, R: [0.16, 1.92, 0.2], eR: [0.3, 0.3, 0.9], tool: [0.25, 0.95, 0], ...F }, { t: 0.4, hip: [0.2, 0.88, 0], hy: 30, cy: 30, cl: 16, R: [0.36, 0.9, -0.1], ...F }];
  for (const holds of ['R', 'both']) {
    const m = new Keyed(holds === 'R' ? K : K.map((k) => ({ ...k, L: [k.R[0] + (k.tool?.[0] ?? 0) * -0.1, k.R[1] + (k.tool?.[1] ?? 0) * -0.1, k.R[2] + (k.tool?.[2] ?? 0) * -0.1] })), { holds }), b = new Body(); let off = 0, worst = 0, apart = 0, q0 = null;
    const deg = (a, b) => Math.acos(Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / Math.hypot(...a) / Math.hypot(...b))) * D, x = () => { const h = at(b, 'handR', 1, 0), o = at(b, 'handR', 0, 0); return h.map((v, e) => v - o[e]); };
    for (const k of K) if (k.tool) { m.sample(m.at(k.t), b); b.solve(); off = Math.max(off, deg(m.tool, k.tool)); }
    for (let t = 0; t <= m.length; t += 1 / 120) { m.sample(t, b); b.solve(); if (m.tool && t < 0.8) apart = Math.max(apart, deg(m.tool, x())); if (q0 && holds === 'R') worst = Math.max(worst, angle(b.q, q0, B.handR) * D * 120); q0 = Float32Array.from(b.q); }
    ok(off < (holds === 'R' ? 6 : 2) && apart < 3 && worst < 2500, /* `reach` lets a wrist bend only so far: that is up to 5 degrees */ `held in ${holds}: the tool points where the keys say (${off.toFixed(1)} degrees) and where the fist does (${apart.toFixed(1)})${holds === 'R' ? `, the hand turns at ${worst.toFixed(0)} degrees a second at most` : ''}`);
  }
  const m = new Keyed(K, { holds: 'R' }), b = new Body(), bare = { hips: new Float32Array(3), q: new Float32Array(N * 4) }; m.sample(m.at(-0.45), b); const closed = m.grips[0]; m.sample(m.at(9), bare); m.sample(m.at(9), b);
  ok(closed > 0.9 && m.grips[0] < 0.4 && m.tool === null && m.ball === null && bare.q.every((v, i) => Math.abs(v - b.q[i]) < 1e-6), 'the fist opens when the tool is gone, and a pose can be asked for without a whole body');
}
{ // An arm by its angle, and a foot that is in the air at a key.
  const m = move([-50, 0, 60, 120].map((a, i) => ({ t: i * 0.25, hip: [0, 0.9, 0], aR: [a, 4, 0.97] }))), b = new Body(); let off = 0, short = 1;
  for (let t = 0; t <= 0.75; t += 0.01) { m.pose(t, b); b.solve(); const s = b.p.subarray(B.upperR * 3), h = b.p.subarray(B.handR * 3), l = far(s, h); short = Math.min(short, l / 0.52); for (const [i, a] of [-50, 0, 60, 120].entries()) if (Math.abs(t - i * 0.25) < 1e-6) off = Math.max(off, Math.abs(Math.atan2(h[0] - s[0], s[1] - h[1]) * D - a)); }
  ok(off < 2 && short > 0.88, `an arm by its angle is ${off.toFixed(1)} degrees off at most and stays long on the way (${(short * 100).toFixed(0)} %)`);
  check('a foot in the air at a key', move([{ t: 0, hip: [0, 0.86, 0], lf: [-0.38, -0.09, 0, 55, 0.08] }, { t: 0.18, hip: [0, 0.84, 0], lf: [0.05, -0.1, 0, 30, 0.22] }, { t: 0.36, hip: [0, 0.84, 0], lf: [0.4, -0.08, 0, -8] }]), { flick: 200, fast: 1800 });
}
{ // Loops close, also in their speed.
  const m = move([{ t: 0, hip: [0, 0.9, 0], cy: 10, R: [0.3, 1, 0.2] }, { t: 0.4, hip: [0, 0.86, 0.04], cy: -10, R: [0.4, 1.2, 0.1] }, { t: 1, hip: [0, 0.9, 0], cy: 10, R: [0.3, 1, 0.2] }], { loop: true }), v = (t) => { const a = m.wish(t - 0.004).v.slice(), b = m.wish(t + 0.004).v; return [...a].map((x, i) => (b[i] - x) / 0.008); }, all = Array.from({ length: 40 }, (_, i) => v(0.02 + i * 0.024)), top = all[0].map((_, i) => Math.max(...all.map((x) => Math.abs(x[i])))), a = v(0.99), b = v(1.01);
  ok(a.every((x, i) => Math.abs(x - b[i]) <= 0.25 * top[i] + 1e-6), 'a loop goes on without a seam');
}
{ // A step by itself, a thing that is let go, a change on the way.
  const m = move([{ t: 0, hip: [0, 0.9, 0], ball: [0.4, 1, 0] }, { t: 0.5, ball: [0.5, 1, 0], rf: [0.4, 0.11] }, { t: 1, rf: [0.4, 0.11] }]), up = m.wish(0.25).rf[4], b = new Body();
  ok(up > 0.03 && m.wish(0.5).ball[3] === 1 && m.wish(0.52).ball[3] === 0, `a foot that changes its place takes a step (${(up * 100).toFixed(0)} cm high), and the ball is gone after the key that has it last`);
  const w = m.wish(0.8); w.R[0] = 0.35; w.R[1] = 1.3; w.R[2] = 0.2; put(b, w); b.solve(); ok(far(b.p.subarray(B.handR * 3), [0.35, 1.3, 0.2]) < 0.005, 'a hand can be sent somewhere else on the way');
  ok(move([{ t: 0, hip: [0, 0.9, 0], R: [1.4, 1, 0.2] }, { t: 1 }]).faults().some((s) => s.includes('right hand')), 'the tool says so when a hand is told to go too far');
}
{ // With the engine: down on a chair, and up again, feet where they were.
  const m = new Mover(3), b = m.body; let t = 0; const run = (s) => { let slip = 0; const foot = () => ['R', 'L'].map((x) => at(b, `foot${x}`, 0.115, -0.045)); let was = null; for (const e = t + s; t < e; t += 1 / 60) { m.update(1 / 60); const f = foot(); if (was) for (const i of [0, 1]) if (m.feet[i].down && m.raw[i] < 0.05) slip = Math.max(slip, Math.hypot(f[i][0] - was[i][0], f[i][2] - was[i][2])); was = f; } return slip; };
  run(1); m.play(sitDown(), { hold: true, fade: 0.25 }); const a = run(2.4), low = b.hips[1], back = b.hips[0]; m.play(standUp(), { fade: 0.2 }); const c = run(2.2);
  ok(low < 0.6 && back < -0.3 && b.hips[1] > 0.88 && Math.max(a, c) < 0.004, `sits on a chair (${low.toFixed(2)} m) and stands up again (${b.hips[1].toFixed(2)} m), feet move ${(Math.max(a, c) * 1000).toFixed(1)} mm a frame at most`);
  const o = [0, 0, 0]; climb().root(climb().length, o); climb().sample(climb().length, b); b.solve(); ok(Math.abs(o[0] - 0.62) < 1e-6 && Math.abs(b.hips[0]) < 0.02, `climbing says where it goes (${o[0].toFixed(2)} m ahead)`);
}
{ // With the meter of strip.mjs --faults: what somebody at work and somebody who claps does not do.
  const bad = [];
  for (const [name, m] of [['a broom', HABITS.SWEEP], ['hands behind the back, then in front', HABITS.DOME], ['a look at a sign', STANDS.study()], ['applause', CLAP]]) {
    const F = new Faults(1 / 60), b = new Body(); for (let t = 0; t < m.length; t += 1 / 60) { m.sample(t, b); b.solve(); F.look(b); }
    for (const [what, e] of F.seen) if (/in the trunk|in the head|pop/.test(what) && e.much > (what === 'pop' ? 14 : 2.9)) bad.push(`${name}: ${what} ${e.much.toFixed(1)} ${e.more} at ${e.t.toFixed(2)}`);
  }
  ok(!bad.length, `no arm goes through the body, no knee snaps${bad.length ? `: ${bad.join('; ')}` : ''}`);
}
S.done();
