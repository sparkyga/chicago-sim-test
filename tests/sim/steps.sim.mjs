// Walking, running, stopping, turning, jumping: nothing slides, nothing bends the wrong way, nothing jumps.
import './env.mjs';
import { suite } from './boot.mjs';
import { clip, clipNames } from '../../src/anim/clips';
import { STYLES } from '../../src/anim/gait';
import { Mover } from '../../src/anim/mover';
import { B, BONES, N } from '../../src/anim/rig';
import { ready, PATHS, Walker } from './walker.mjs';

const S = suite('steps'), ok = (v, t) => S.ok(v, t), D = 180 / Math.PI, only = process.env.PATHS_ONLY?.split(',');
await ready;

/** The three points a shoe touches the ground with, in the frame of the body. */
function sole(b, s) {
  const out = [], put = (bone, x, y) => { const i = B[bone] * 4, q = b.w, p = b.p, o = B[bone] * 3, [X, Y, Z, W] = [q[i], q[i + 1], q[i + 2], q[i + 3]], tx = 2 * (-Z * y), ty = 2 * (Z * x), tz = 2 * (X * y - Y * x); out.push([p[o] + x + W * tx + Y * tz - Z * ty, p[o + 1] + y + W * ty + Z * tx - X * tz, p[o + 2] + W * tz + X * ty - Y * tx]); };
  put(`foot${s}`, -0.062, -0.075); put(`foot${s}`, 0.115, -0.075); put(`toe${s}`, 0.07, -0.03);
  return out;
}
const angle = (q, p, i) => { let d = 0; for (let e = 0; e < 4; e++) d += q[i * 4 + e] * p[i * 4 + e]; return 2 * Math.acos(Math.min(1, Math.abs(d))); };
/** Is a point of the arm inside the trunk? Depth in metres. */
function inside(b, x, y, z) {
  let worst = 0;
  for (const [bone, y0, y1, a, c] of [['chest', -0.05, 0.16, 0.1, 0.15], ['spine', 0, 0.15, 0.095, 0.135], ['hips', -0.06, 0.1, 0.095, 0.135]]) {
    const o = B[bone] * 3, i = B[bone] * 4, dx = x - b.p[o], dy = y - b.p[o + 1], dz = z - b.p[o + 2], X = -b.w[i], Y = -b.w[i + 1], Z = -b.w[i + 2], W = b.w[i + 3], tx = 2 * (Y * dz - Z * dy), ty = 2 * (Z * dx - X * dz), tz = 2 * (X * dy - Y * dx), u = dx + W * tx + Y * tz - Z * ty, v = dy + W * ty + Z * tx - X * tz, w = dz + W * tz + X * ty - Y * tx;
    if (v > y0 && v < y1) { const r = Math.hypot(u / a, w / c); if (r < 1) worst = Math.max(worst, (1 - r) * Math.min(a, c)); }
  }
  return worst;
}

function measure(w, seconds, from = 0, hz = 60) {
  const dt = 1 / hz, R = { slip: 0, slipAt: 0, knee: 9, elbow: 9, fast: 0, fastAt: '', pop: 0, popAt: '', under: 0, through: 0, thrAt: 0, trunk: 0, trunkAt: 0, hi: -9, lo: 9, frames: 0, stretch: 0, steps: 0 };
  let was = null, stand = [null, null], q0 = null, w1 = null, w0 = null;
  for (let i = 0; i < seconds * hz; i++) {
    const m = w.step(dt), b = m.body, t = w.t, foot = [sole(b, 'R'), sole(b, 'L')].map((f) => f.map((p) => w.world(...p)));
    if (t >= from) {
      R.frames++;
      const h = b.hips[1] - (w.o.floor ? 0 : 0); R.hi = Math.max(R.hi, h); R.lo = Math.min(R.lo, h);
      for (const s of [0, 1]) {
        const F = m.feet[s];
        if (was && F.down && stand[s]) { const up = (p) => (F.tilt ? p[1] - floorAt(w, p) : p[1]), k = was[s].reduce((a, p, j, l) => (up(p) < up(l[a]) ? j : a), 0), a = was[s][k], c = foot[s][k]; stand[s][0] += c[0] - a[0]; stand[s][1] += c[2] - a[2]; const d = Math.hypot(...stand[s]); if (d > R.slip) { R.slip = d; R.slipAt = t; } }
        if (!F.down) for (const p of foot[s]) { const d = floorAt(w, p) - p[1]; if (d > R.through) { R.through = d; R.thrAt = t; } }
        if (F.down) { if (!stand[s]) stand[s] = [0, 0]; for (const p of foot[s]) R.under = Math.max(R.under, floorAt(w, p) - p[1]); } else stand[s] = null;
      }
      for (const s of 'RL') { { const k = B[`shin${s}`] * 4, g = Math.sign(b.q[k + 3]) || 1; R.knee = Math.min(R.knee, -2 * Math.atan2(b.q[k + 2] * g, b.q[k + 3] * g) * D); } R.elbow = Math.min(R.elbow, 2 * Math.atan2(b.q[B[`fore${s}`] * 4 + 2], Math.hypot(b.q[B[`fore${s}`] * 4 + 3], b.q[B[`fore${s}`] * 4 + 1])) * D); const e = B[`fore${s}`] * 3, c = B[`hand${s}`] * 3; for (const k of [0.35, 0.7, 1]) { const d = inside(b, ...[0, 1, 2].map((x) => b.p[e + x] * (1 - k) + b.p[c + x] * k)); if (d > R.trunk) { R.trunk = d; R.trunkAt = t; } } }
      if (q0) {
        const v = BONES.map((_, j) => (angle(b.q, q0, j) * D) / dt);
        v.forEach((x, j) => { if (x > R.fast) { R.fast = x; R.fastAt = `${BONES[j]} at ${t.toFixed(2)}`; } });
        if (w1 && w0) for (let j = 0; j < N; j++) { const p = w1[j] - Math.max(w0[j], v[j]); if (p > R.pop) { R.pop = p; R.popAt = `${BONES[j]} at ${(t - dt).toFixed(2)}`; } }
        w0 = w1; w1 = v;
      }
    }
    was = foot; q0 = Float32Array.from(b.q);
  }
  R.steps = w.steps.length; R.cost = (w.cost / (seconds * hz)) * 1000;
  return R;
}
const floorAt = (w, p) => { const f = w.o.floor; if (!f) return 0; return Math.min(f(p[0], p[2]), f(p[0] + 0.012, p[2]), f(p[0], p[2] + 0.012), f(p[0] - 0.012, p[2]), f(p[0], p[2] - 0.012)); };
const line = (n, R) => `${n}: slip ${(R.slip * 100).toFixed(1)} cm at ${R.slipAt.toFixed(2)}, under ${(R.under * 100).toFixed(1)} cm, in the air ${(R.through * 100).toFixed(1)} cm at ${R.thrAt.toFixed(2)}, knee ${R.knee.toFixed(0)}, elbow ${R.elbow.toFixed(0)}, fastest ${R.fast.toFixed(0)} (${R.fastAt}), pop ${R.pop.toFixed(0)} (${R.popAt}), arm in trunk ${(R.trunk * 100).toFixed(1)} cm at ${R.trunkAt.toFixed(2)}, bob ${((R.hi - R.lo) * 100).toFixed(1)} cm, ${R.steps} steps, ${R.cost.toFixed(0)} µs`;

if (!only) ok(clipNames().length >= 75, `${clipNames().length} clips in the library`);
// Steady speeds.
if (!only) for (const v of [0.3, 0.6, 1, 1.35, 1.6, 2, 2.2, 2.6, 3.2, 3.6, 4.5, 6, 7.5, 9, 9.5]) {
  const R = measure(new Walker(() => ({ f: v }), { seed: 5 }), 5, 1.5);
  ok(R.slip < 0.015 && R.under < 0.01 && R.knee > -1 && R.elbow > -1 && R.trunk < 0.02 && R.through < 0.012 && R.pop < (v > 5 ? 700 : v > 1.9 ? 440 : 300) && R.fast < (v > 7 ? 2200 : 1400) && R.hi - R.lo < (v < 2.3 ? 0.055 : 0.095), line(`${v} m/s`, R));
}
for (const [name, [drive, o]] of Object.entries(PATHS)) {
  if (only && !only.includes(name)) continue;
  const R = measure(new Walker(drive, { ...o, seed: 5 }), name === 'faster' ? 6.5 : name === 'fall' ? 4 : 4.5);
  ok(R.slip < 0.015 && R.under < 0.02 && R.knee > -1 && R.elbow > -1 && R.trunk < 0.03 && R.pop < 420 && R.fast < 2300, line(name, R));
}
if (!only) for (const style of Object.keys(STYLES)) {
  const R = measure(new Walker((t) => ({ f: t < 0.4 || t > 5 ? 0 : 1.2 }), { seed: 9, style }), 6.5);
  ok(R.slip < 0.015 && R.under < 0.015 && R.knee > -1 && R.elbow > -1 && R.trunk < 0.035 && R.pop < 420 && R.fast < 1700, line(`style ${style}`, R));
}
if (!only) {
  // Sixty of them, as a crowd near the player.
  const all = Array.from({ length: 60 }, (_, i) => new Walker(() => ({ f: 0.9 + (i % 10) * 0.35 }), { seed: i + 1 }));
  for (const w of all) for (let i = 0; i < 60; i++) w.step(1 / 60);
  for (const w of all) w.cost = 0;
  for (let i = 0; i < 240; i++) for (const w of all) w.step(1 / 60);
  const us = (all.reduce((a, w) => a + w.cost, 0) / 240 / 60) * 1000;
  ok(us < 25, `a figure takes ${us.toFixed(1)} µs a frame`);
  // No two march in step.
  const ph = all.filter((_, i) => i % 10 === 2).map((w) => w.m.phase), near = ph.filter((a, i) => ph.some((b, j) => j > i && Math.abs(((a - b + 1.5) % 1) - 0.5) < 0.03)).length;
  ok(near < ph.length, `people of one speed are at different parts of the stride (${ph.map((p) => p.toFixed(2)).join(' ')})`);
  // Moves on top.
  const w = new Walker((t) => ({ f: t < 2 ? 1.3 : 0, play: t > 0.8 && t < 1 ? w.wave : t > 3 && t < 3.2 ? w.squat : null }), { seed: 4 });
  w.wave = [clip('wave'), { upper: true }]; w.squat = [clip('squats'), { to: 2.4 }];
  const R = measure(w, 7);
  ok(R.slip < 0.015 && R.pop < 420 && R.lo < 0.6, line('waving while walking, then a squat', R));
  const m = new Mover(1); m.go.look = { yaw: 1.2, pitch: 0.3 };
  for (let i = 0; i < 60; i++) m.update(1 / 60);
  const h = B.head * 4, yaw = Math.atan2(-2 * (m.body.w[h] * m.body.w[h + 2] - m.body.w[h + 3] * m.body.w[h + 1]), 1 - 2 * (m.body.w[h + 1] ** 2 + m.body.w[h + 2] ** 2));
  ok(yaw > 0.6 && yaw < 1.3, `looks to the left when asked to (${(yaw * D).toFixed(0)} degrees)`);
}
S.done();
