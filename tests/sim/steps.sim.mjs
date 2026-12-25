// Walking, running, stopping, turning, jumping, climbing: nothing slides, nothing bends the wrong way, nothing jumps, nothing goes through the ground.
// PATHS_ONLY=jog,stairs measures only these paths of tests/sim/walker.mjs. See them with `strip.mjs path:jog`.
import './env.mjs';
import { suite } from './boot.mjs';
import { clip, clipNames } from '../../src/anim/clips';
import { STYLES } from '../../src/anim/gait';
import { Mover } from '../../src/anim/mover';
import { B, BONES, Body, N } from '../../src/anim/rig';
import { ready, PATHS, Walker } from './walker.mjs';

const S = suite('steps'), ok = (v, t) => S.ok(v, t), D = 180 / Math.PI, only = process.env.PATHS_ONLY?.split(',');
await ready;

/** A point of a bone, in the frame of the figure. */
function at(b, bone, x, y, z = 0) { const i = B[bone] * 4, q = b.w, o = B[bone] * 3, p = b.p, [X, Y, Z, W] = [q[i], q[i + 1], q[i + 2], q[i + 3]], tx = 2 * (Y * z - Z * y), ty = 2 * (Z * x - X * z), tz = 2 * (X * y - Y * x); return [p[o] + x + W * tx + Y * tz - Z * ty, p[o + 1] + y + W * ty + Z * tx - X * tz, p[o + 2] + z + W * tz + X * ty - Y * tx]; }
/** Where a shoe touches the ground: heel, ball, tip of the toes. */
const sole = (b, s) => [at(b, `foot${s}`, -0.062, -0.075), at(b, `foot${s}`, 0.115, -0.075), at(b, `toe${s}`, 0.07, -0.03)];
const angle = (q, p, i) => { let d = 0; for (let e = 0; e < 4; e++) d += q[i * 4 + e] * p[i * 4 + e]; return 2 * Math.acos(Math.min(1, Math.abs(d))); };
/** How a hinge is bent, degrees. */
const hinge = (b, bone) => { const k = B[bone] * 4, g = Math.sign(b.q[k + 3]) || 1; return 2 * Math.atan2(b.q[k + 2] * g, Math.hypot(b.q[k + 3], b.q[k + 1])) * D; };
/** How deep a point is inside the trunk, metres. */
function inside(b, [x, y, z]) {
  let worst = 0;
  for (const [bone, y0, y1, a, c] of [['chest', -0.05, 0.16, 0.1, 0.15], ['spine', 0, 0.15, 0.095, 0.135], ['hips', -0.06, 0.1, 0.095, 0.135]]) {
    const o = B[bone] * 3, i = B[bone] * 4, dx = x - b.p[o], dy = y - b.p[o + 1], dz = z - b.p[o + 2], X = -b.w[i], Y = -b.w[i + 1], Z = -b.w[i + 2], W = b.w[i + 3], tx = 2 * (Y * dz - Z * dy), ty = 2 * (Z * dx - X * dz), tz = 2 * (X * dy - Y * dx), u = dx + W * tx + Y * tz - Z * ty, v = dy + W * ty + Z * tx - X * tz, w = dz + W * tz + X * ty - Y * tx;
    if (v > y0 && v < y1) { const r = Math.hypot(u / a, w / c); if (r < 1) worst = Math.max(worst, (1 - r) * Math.min(a, c)); }
  }
  return worst;
}
/** How deep a point of the world is in the ground: straight up, or out through the side of a step, whichever is shorter. */
function buried(w, [x, y, z]) {
  const f = w.o.floor;
  if (!f) return Math.max(0, -y);
  const d = f(x, z) - y;
  if (d <= 0) return 0;
  for (let r = 0.005; r < d; r += 0.005) for (let a = 0; a < 8; a++) if (f(x + r * Math.cos(a * 0.785), z + r * Math.sin(a * 0.785)) <= y + 1e-4 /* a shoe on the floor beside a step is beside it, also when its height is off by a hair */) return r;
  return d;
}

/** Lead somebody along and keep the worst of everything. `spoil(w)` may break something after every frame, to see whether it is noticed. */
function measure(w, seconds, from = 0, spoil = null, hz = 60) {
  const dt = 1 / hz, R = { slip: 0, slipAt: 0, knee: 99, elbow: 99, fast: 0, fastAt: '', pop: 0, popAt: '', flick: 0, flickAt: '', under: 0, underAt: 0, trunk: 0, trunkAt: 0, hi: -9, lo: 9, steps: 0 };
  let was = null, stand = [null, null], spot = [NaN, NaN], q0 = null, q1 = null, w1 = null, w0 = null;
  for (let i = 0; i < seconds * hz; i++) {
    const m = w.step(dt), b = m.body, t = w.t;
    spoil?.(w, b);
    const foot = ['R', 'L'].map((s) => sole(b, s).map((p) => w.world(...p)));
    if (t >= from) {
      R.hi = Math.max(R.hi, b.hips[1]); R.lo = Math.min(R.lo, b.hips[1]);
      for (const s of [0, 1]) {
        const F = m.feet[s], down = F.down && m.raw[s] < 0.05; // not while a move of its own has the foot
        for (const p of foot[s]) { const d = buried(w, p); if (d > R.under) { R.under = d; R.underAt = t; } }
        // The point that touches the ground must stay where it is. While the foot rolls it is another one.
        if (spot[s] !== F.X + F.Z * 7) stand[s] = null; // it has been lifted and put down between two pictures
        spot[s] = F.X + F.Z * 7;
        if (was && down && stand[s]) { const h = (p) => (F.tilt && w.o.floor ? p[1] - w.o.floor(p[0], p[2]) : p[1]), low = (j) => Math.max(h(was[s][j]), h(foot[s][j])), k = was[s].reduce((a, _, j) => (low(j) < low(a) ? j : a), 0); /* the point that was on the ground in both pictures: a foot can go from flat to its toes in one of 20 a second */ stand[s][0] += foot[s][k][0] - was[s][k][0]; stand[s][1] += foot[s][k][2] - was[s][k][2]; const d = Math.hypot(...stand[s]); if (d > R.slip) { R.slip = d; R.slipAt = t; } }
        stand[s] = down ? stand[s] ?? [0, 0] : null;
      }
      for (const s of 'RL') { R.knee = Math.min(R.knee, -hinge(b, `shin${s}`)); R.elbow = Math.min(R.elbow, hinge(b, `fore${s}`)); for (const k of [0.35, 0.7, 1]) { const d = inside(b, at(b, `fore${s}`, 0, -0.25 * k)); if (d > R.trunk) { R.trunk = d; R.trunkAt = t; } } }
      if (q0) {
        const v = BONES.map((_, j) => (angle(b.q, q0, j) * D) / dt);
        v.forEach((x, j) => { if (x > R.fast) { R.fast = x; R.fastAt = `${BONES[j]} at ${t.toFixed(2)}`; } });
        // A pop: a joint that is much faster in one frame than in the one before and the one after.
        if (w1 && w0) for (let j = 0; j < N; j++) { const p = w1[j] - Math.max(w0[j], v[j]); if (p > R.pop) { R.pop = p; R.popAt = `${BONES[j]} at ${(t - dt).toFixed(2)}`; } }
        w0 = w1; w1 = v;
        // A flick: there and back again within two frames.
        if (q1) for (let j = 0; j < N; j++) { const f = ((angle(q1, q0, j) + angle(q0, b.q, j) - angle(q1, b.q, j)) / 2 / dt) * D; if (f > R.flick) { R.flick = f; R.flickAt = `${BONES[j]} at ${(t - dt).toFixed(2)}`; } }
      }
      q1 = q0; q0 = Float32Array.from(b.q);
    }
    was = foot;
  }
  R.steps = w.steps.length;
  return R;
}
const cm = (v) => (v * 100).toFixed(1);
const line = (n, R) => `${n}: slides ${cm(R.slip)} cm (${R.slipAt.toFixed(2)} s), in the ground ${cm(R.under)} cm (${R.underAt.toFixed(2)}), knee ${R.knee.toFixed(0)}, elbow ${R.elbow.toFixed(0)}, fastest ${R.fast.toFixed(0)} (${R.fastAt}), pop ${R.pop.toFixed(0)} (${R.popAt}), flick ${R.flick.toFixed(0)} (${R.flickAt}), arm in trunk ${cm(R.trunk)} cm (${R.trunkAt.toFixed(2)}), hips ${cm(R.hi - R.lo)} cm up and down, ${R.steps} steps`;
/** `pop` and `fast` in degrees a second, `up` how far the hips may go up and down, `deep` how far a shoe may go into the ground. */
const finite = (R) => Object.values(R).every((v) => typeof v !== 'number' || Number.isFinite(v));
const good = (R, { flick = 200, pop = 440, fast = 1700, up = 1, deep = 0.012, trunk = 0.02 } = {}) => finite(R) && R.slip < 0.015 && R.under < deep && R.knee > -1 && R.elbow > -1 && R.trunk < trunk && R.pop < pop && R.flick < flick && R.fast < fast && R.hi - R.lo < up;

if (!only) {
  ok(clipNames().length >= 75, `${clipNames().length} moves in the library`);
  // Are the measures any good? Break something and see.
  const walk = () => new Walker(() => ({ f: 1.35 }), { seed: 5 }), bad = (spoil) => measure(walk(), 3, 1, spoil);
  const turn = (b, bone, a) => { const i = B[bone] * 4; b.q[i] = b.q[i + 1] = 0; b.q[i + 2] = Math.sin(a / 2); b.q[i + 3] = Math.cos(a / 2); b.solve(); };
  let n = 0;
  const seen = {
    sliding: bad((w, b) => { b.hips[0] += 0.02 * Math.sin(w.t * 5); b.solve(); }).slip > 0.015,
    knees: bad((w, b) => turn(b, 'shinR', 0.1)).knee < -1,
    elbows: bad((w, b) => turn(b, 'foreL', -0.1)).elbow < -1,
    jerks: bad((w, b) => { if (n++ === 120) { const i = B.head * 4, [z, c] = [Math.sin(0.04), Math.cos(0.04)], [X, Y, Z, W] = b.q.subarray(i, i + 4); b.q[i] = X * c + Y * z; b.q[i + 1] = Y * c - X * z; b.q[i + 2] = Z * c + W * z; b.q[i + 3] = W * c - Z * z; b.solve(); } }).flick > 200,
    ground: bad((w, b) => { b.hips[1] -= 0.03; b.solve(); }).under > 0.012,
    trunk: bad((w, b) => { const i = B.upperR * 4; b.q[i] = Math.sin(0.35); b.q[i + 1] = b.q[i + 2] = 0; b.q[i + 3] = Math.cos(0.35); turn(b, 'foreR', 0.5); }).trunk > 0.02,
  };
  ok(Object.values(seen).every(Boolean), `the measures notice when something is broken on purpose: ${Object.entries(seen).map(([k, v]) => `${k} ${v ? 'yes' : 'NO'}`).join(', ')}`);
  // Steady speeds. A recorded sprint turns shins at 1,600 degrees a second and lands with 640 in one frame.
  for (const v of [0.3, 0.6, 1, 1.35, 1.6, 2, 2.2, 2.6, 3.2, 3.6, 4.5, 6, 7.5, 9, 9.5]) {
    const all = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((seed) => measure(new Walker(() => ({ f: v }), { seed }), 5, 1.5)), R = { ...all[4] }; for (const k of ['flick', 'pop', 'fast']) R[k] = all.map((x) => x[k]).sort((a, b) => a - b)[4]; // the one in the middle, for each of the three, and nobody may slide, sink in or bend the wrong way
    ok(all.every((R) => good(R, { flick: 900, pop: 1100, fast: 2400 })) && good(R, { flick: v > 8 ? 560 : v > 5 ? 360 : v > 1.9 ? 280 : 200, pop: v === 7.5 ? 760 /* where two recordings meet; the engine of before had 743 in the middle */ : v > 5 ? 700 : v > 1.9 ? 440 : 280, fast: v > 7 ? 2200 : 1400, up: v < 2.3 ? 0.055 : 0.095 }), line(`${v} m/s`, R));
  }
}
// The game changes speed within a tenth of a second (up to 126 m/s², a sprinter manages 8) and jumps off in one frame, faster than any body. Legs have to be quick there:
// a foot that pushes off turns by 30 degrees in the first frame, a knee that brakes a run gives in at once.
const LIMITS = {
  ring: { flick: 260 }, circle: { flick: 360 }, sweep: { pop: 1050, fast: 2000, flick: 560 }, // round in a circle: no more than the same pace on a corner or a straight line
  jog: { flick: 520, pop: 560 }, sprint: { pop: 1050, fast: 2000, flick: 560 }, about: { pop: 720, flick: 450 }, corner: { flick: 340 }, strafe: { pop: 760, fast: 1900, flick: 640 }, back: { pop: 760, flick: 340 }, faster: { pop: 915, fast: 1800, flick: 572 }, busy: { flick: 660 },
  jump: { pop: 2100, fast: 2300, flick: 500 }, jumps: { pop: 2500, fast: 2600, flick: 500 }, leaps: { pop: 2100, fast: 2500, flick: 650 }, hops: { pop: 1500, fast: 2000, flick: 550 }, skips: { pop: 1500, fast: 2300, flick: 400 }, leap: { pop: 2100, fast: 2500, flick: 650 }, sprintleap: { pop: 1110, fast: 2150, flick: 600 }, drop: { pop: 1250, fast: 2400, flick: 480, deep: 0.23 }, plunge: { pop: 1700, fast: 2700, flick: 480, /* a shoe that goes past the edge it steps off */ deep: 0.29 }, fall: { pop: 1300, fast: 2500, flick: 480, deep: 0.23 },
  stairs: { pop: 520, flick: 260, deep: 0.055 }, climb: { flick: 260, deep: 0.055 }, descend: { flick: 260, deep: 0.055 }, downstairs: { pop: 520, flick: 260, deep: 0.055 }, gamestairs: { flick: 260, deep: 0.055 }, gamedown: { pop: 520, flick: 260, deep: 0.055 }, curb: { deep: 0.055 }, jogstairs: { pop: 800, fast: 1900, flick: 400, deep: 0.055 }, uphill: { flick: 280 }, ledge: { deep: 0.055, flick: 280 },
};
const CROWD = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
for (const [name, [drive, o]] of Object.entries(PATHS)) {
  if (only ? !only.includes(name) : name.startsWith('taken')) continue;
  // A dozen people, for they differ in stride and posture, and one of them alone can be lucky (until the winter of 2026 it was one, and with three others in their place about fifteen of these lines failed).
  // How quick and how sudden joints are counts for the one in the middle, and nobody may be twice as bad. What must never happen, sliding, knees that bend the wrong way, shoes in the ground, may happen to none.
  const L = { flick: 200, pop: 440, fast: 1700, ...LIMITS[name] }, all = CROWD.map((seed) => measure(new Walker(drive, { ...o, seed }), name === 'faster' ? 6.5 : 4.5, 0.2)), mid = (k) => all.map((R) => R[k]).sort((a, b) => a - b)[CROWD.length >> 1], slow = ['pop', 'flick', 'fast'].filter((k) => mid(k) >= L[k]);
  const out = all.findIndex((R) => !good(R, { ...L, pop: L.pop * 2, flick: L.flick * 2, fast: L.fast * 1.7 }));
  ok(!slow.length && out < 0, `${line(name, all[Math.max(0, out)])}; the middle of ${CROWD.length}: ${['pop', 'flick', 'fast'].map((k) => `${k} ${mid(k).toFixed(0)}`).join(', ')}${slow.length ? `, too much ${slow.join(' and ')}` : ''}${out < 0 ? '' : `, person ${CROWD[out]} is shown and far beyond`}`);
}
if (!only) {
  for (const [style, st] of Object.entries(STYLES)) {
    const v = st.pace, R = measure(new Walker((t) => ({ f: t < 0.4 || t > 5 ? 0 : v }), { seed: 9, style }), 6.5);
    ok(good(R, style === 'march' || style === 'kicks' ? { fast: 1700, pop: 900, flick: 320 } : { fast: 1000, pop: 540, flick: style === 'hurried' ? 460 : 290 }), line(`style ${style} at ${v} m/s`, R));
  }
  { // Whoever is slower than a run walks, however suddenly they set off. (Old people jogged along at 0.6 m/s.)
    const bad = [];
    for (const [style, st] of Object.entries(STYLES)) for (const instant of [true, false]) for (const v of [st.pace, 0.6 * st.pace]) { const w = new Walker((t) => ({ f: t < 0.4 ? 0 : v }), { seed: 4, style, instant }); let ran = 0; while (w.t < 3) { const m = w.step(1 / 60); if (m.running && (instant || w.t > 1.2)) ran++; } if (ran) bad.push(`${style} at ${v.toFixed(2)} m/s`); }
    ok(!bad.length, `nobody jogs at a walking pace${bad.length ? `: ${bad.join(', ')}` : ''}`);
  }
  // The very first picture may show anybody doing anything: any way of walking, any direction, any speed, on the ground, rising, falling. After a third of a second whoever is in the air lands.
  { let n = 0; const bad = [];
    for (const style of Object.keys(STYLES)) for (const v of [0, 0.2, 0.5, 1.35, 3.6, 9]) for (let a = 0; a < 8; a++) for (const vy of [null, 6, -6]) for (const given of [false, true]) {
      const m = new Mover(1 + (n % 8)), g = m.go; g.style = style; g.vx = v * Math.sin((a * Math.PI) / 4); g.vz = -v * Math.cos((a * Math.PI) / 4); g.ground = vy === null; g.vy = vy ?? 0; n++;
      try { if (given) { const b = new Body(); b.solve(); m.adopt(b); } for (let i = 0; i < 30; i++) { if (i === 20) { g.ground = true; g.vy = 0; } m.update(1 / 60); if (![...m.body.q, ...m.body.hips].every(Number.isFinite)) throw new Error('not a number'); g.x += g.vx / 60; g.z += g.vz / 60; } } catch (e) { bad.push(`${style} ${v} m/s to ${a * 45} degrees: ${e.message}`); }
    }
    ok(!bad.length, `${n} ways to begin${bad.length ? `, ${bad.length} fail: ${bad.slice(0, 3).join('; ')}` : ' all work'}`); }
  // Stopping, at 24 moments of the stride: a foot in the air comes down at once and does not hang there until the figure has run out of way. Then the other one closes up.
  { // Off at a run to wherever the keys point: the first foot is lifted, also when that is not where one looks.
    const list = [];
    for (const off of [0, 60, -60, 120, -120, 180]) for (const seed of [3, 7, 12]) {
      const M = new Mover(seed), g = M.go; let x = 0, v = 0, yaw = off / D, was = null, most = 0; const far = [0, 0]; g.floor = () => 0;
      for (let i = -90; i < 26; i++) {
        if (i >= 0) { v += (3.7 - v) * (1 - Math.exp(-13 / 60)); x += v / 60; yaw -= Math.max(-0.15, Math.min(0.15, yaw * (1 - Math.exp(-14 / 60)))); }
        g.x = 0; g.z = -x; g.y = 0; g.yaw = yaw; g.vx = 0; g.vz = -v; g.vy = 0; g.ground = true; M.update(1 / 60);
        const b = M.body, s = Math.sin(yaw), c = Math.cos(yaw), now = ['R', 'L'].map((k) => { const p = B[`toe${k}`] * 3, a = b.p[p], q = b.p[p + 2]; return [-s * a + c * q, -x - c * a - s * q, b.p[p + 1], b.p[B[`foot${k}`] * 3 + 1]]; });
        if (was) for (const k of [0, 1]) if (now[k][2] < 0.045 && now[k][3] < 0.11) { far[k] += Math.hypot(now[k][0] - was[k][0], now[k][1] - was[k][1]); most = Math.max(most, far[k]); } else far[k] = 0;
        was = now;
      }
      list.push([most, off]);
    }
    const [most, off] = list.sort((a, b) => b[0] - a[0])[0]; ok(most < 0.2, `off at a run in any direction out of standing: no foot is dragged over the ground (${(most * 100).toFixed(0)} cm at worst, ${off}° round)`);
  }
  for (const [name, v, dead, first, both, hang, pop] of [['somebody who is led and stands still', 1.3, true, 0.36, 1.05, 0.2, 340], ['a stop from walking', 1.35, false, 0.36, 0.7, 0.12, 420], ['a stop from a jog', 3.6, false, 0.17, 0.5, 0.09, 480], ['a stop from a run', 6, false, 0.17, 0.5, 0.09, 620], ['a stop from a sprint', 9, false, 0.17, 0.55, 0.09, 800]]) {
    const all = { first: [], both: [], hang: [], pop: [] }; let near = 1;
    for (let k = 0; k < 36; k++) { // twelve people, each at three moments
      const W = { hang: 0, pop: 0 }, go = 1.2 + (k % 24) * 0.037, w = new Walker((t) => ({ f: t < go ? v : 0 }), { seed: 1 + (k % 12), instant: dead }), m = w.m, was = [null, null], still = [0, 0]; let air = 0, landed = 0, last = 0, q0, v0, v1;
      while (w.t < go + 1.5) {
        w.step(1 / 60); const now = w.t - go, q = m.body.q; if (now <= 0) continue;
        for (const [i, s] of [[0, 'R'], [1, 'L']]) { const F = m.feet[i], a = at(m.body, `foot${s}`, 0.115, -0.045), p = [a[2], w.z - a[0]], u = was[i] ? Math.hypot(p[0] - was[i][0], p[1] - was[i][1]) * 60 : 9; if (now < 0.025 && !F.down) air |= 1 << i; if (F.down && (air >> i) & 1 && !landed) landed = now; if (F.down) { W.hang = Math.max(W.hang, still[i]); still[i] = 0; } else if (u < 0.5) still[i] += 1 / 60; was[i] = p; }
        if (!m.feet[0].down || !m.feet[1].down) last = now;
        if (q0) { const u = BONES.map((_, j) => angle(q, q0, j) * D * 60); if (v0 && now > 0.05) for (let j = 0; j < N; j++) W.pop = Math.max(W.pop, v1[j] - Math.max(v0[j], u[j])); v0 = v1; v1 = u; } q0 = Float32Array.from(q);
      }
      all.first.push(landed); all.both.push(last); all.hang.push(W.hang); all.pop.push(W.pop); near = Math.min(near, m.body.hips[1]);
    }
    // Nine of ten keep to the limits. The rest may be up to twice as slow: one of a hundred takes another small step a second later.
    const W = {}, X = {}; for (const k in all) { all[k].sort((a, b) => a - b); W[k] = all[k][32]; X[k] = all[k][35]; }
    ok(W.first < first && W.both < both && W.hang < hang && W.pop < pop && X.first < 2 * first && X.both < 2.2 * both && X.hang < 2 * hang && X.pop < 2 * pop && near > 0.86, `${name}: a foot in the air lands within ${W.first.toFixed(2)} s, hangs ${W.hang.toFixed(2)} s, both stand after ${W.both.toFixed(2)} s, pop ${W.pop.toFixed(0)}; at worst ${X.first.toFixed(2)}, ${X.hang.toFixed(2)}, ${X.both.toFixed(2)}, ${X.pop.toFixed(0)}; hips not below ${near.toFixed(2)} m`);
  }
  // Letting go of the key for a moment is no stop, and turning round is none either. The game changes the speed by 1.5 m/s from one picture to the next then, ten times what gravity does: it cannot be all calm.
  for (const [name, d, o] of [['a key let go for a moment', (t) => ({ f: t < 0.4 || (t > 1.3 && t < 1.35) ? 0 : t > 2.1 && t < 2.18 ? 0 : t > 3 && t < 3.12 ? 0 : 3.6 }), { pop: 720, flick: 500, /* a foot that lands goes flat while its knee begins to give */ fast: 1800 }], ['to and fro', (t) => ({ f: t < 0.4 ? 0 : Math.floor(t / 0.7) % 2 ? -3.6 : 3.6 }), { pop: 1000, flick: 720, fast: 2300 }]]) {
    const R = measure(new Walker(d, { seed: 5 }), 4.5); ok(good(R, o), line(name, R));
  }
  // Out of a pose that something else has made: the first picture is that pose, then it goes on from there.
  for (const name of ['taken', 'takenstand']) {
    const [drive, o] = PATHS[name], w = new Walker(drive, { ...o, seed: 5 }); let far = -1;
    const R = measure(w, 4, 0.35, (w, b) => { if (far < 0 && w.took) { const g = [...w.took][0](); far = Math.max(...BONES.map((_, j) => Math.hypot(b.p[j * 3] - g.p[j * 3], b.p[j * 3 + 1] - g.p[j * 3 + 1], b.p[j * 3 + 2] - g.p[j * 3 + 2]))); } });
    ok(good(R, { pop: 560, flick: 280 }) && far >= 0 && far < 0.06, line(`${name}, first picture ${cm(far)} cm from the given pose`, R));
  }
  // Slow and fast machines: the same movement, only seen more or less often.
  const about = (t) => ({ f: t < 0.4 ? 0 : t < 1.6 ? 3.6 : t < 2.6 ? -9 : t < 3.4 ? 1.3 : 0, jump: t > 2.2 && t < 2.3, look: t > 4 ? 1.5 : 0 });
  for (const hz of [8, 10, 15, 20, 30, 144]) { const R = measure(new Walker(about, { seed: 5 }), 12, 0, null, hz); ok(finite(R) && R.slip < 0.04 && /* 9 m/s are 60 cm between two of 15 pictures */ R.under < 0.03 && R.knee > -1 && R.elbow > -1 && R.hi < 1.1 && R.lo > 0.45, line(`${hz} pictures a second`, R)); }
  // Moves on top.
  const w = new Walker((t) => ({ f: t < 2 ? 1.3 : 0, play: t > 0.8 && t < 1 ? wave : t > 3 && t < 3.2 ? squat : null }), { seed: 4 }), wave = [clip('wave'), { upper: true }], squat = [clip('squats'), { to: 2.4 }];
  const R = measure(w, 7);
  ok(good(R, { pop: 600, flick: 260, trunk: 0.03 }) && R.lo < 0.6, line('waving while walking, then a squat', R));
  for (const name of ['jacks', 'kick', 'twist', 'egyptian', 'pony', 'lunge_punch', 'jump']) { const p = [clip(name), {}], R = measure(new Walker((t) => ({ play: t > 0.5 ? p : null }), { seed: 6 }), Math.min(5, p[0].length + 1.4)); ok(good(R, { pop: 960, fast: 2200, flick: 760, trunk: 0.04, deep: 0.03 }), line(`doing ${name}`, R)); }
  const m = new Mover(1); m.go.look = { yaw: 1.2, pitch: 0.3 };
  for (let i = 0; i < 60; i++) m.update(1 / 60);
  const f = at(m.body, 'head', 1, 0), yaw = Math.atan2(-(f[2] - m.body.p[B.head * 3 + 2]), f[0] - m.body.p[B.head * 3]);
  ok(yaw > 0.7 && yaw < 1.3, `looks to the left when asked to (${(yaw * D).toFixed(0)} of 69 degrees)`);
  // Sixty of them, as a crowd near the player.
  const all = Array.from({ length: 60 }, (_, i) => new Walker(() => ({ f: 0.9 + (i % 10) * 0.35 }), { seed: i + 1 }));
  for (const w of all) for (let i = 0; i < 90; i++) w.step(1 / 60);
  let us = 1e9; // the best of many short stretches: others work on this machine, too, and an average counts them in
  for (let n = 0; n < 60; n++) { for (const w of all) w.cost = 0; for (let i = 0; i < 4; i++) for (const w of all) w.step(1 / 60); us = Math.min(us, (all.reduce((a, w) => a + w.cost, 0) / 4 / 60) * 1000); }
  ok(us < 25, `a figure takes ${us.toFixed(1)} µs a frame`);
  // Nobody marches in step: people of one speed are spread over the stride.
  const ph = all.filter((_, i) => i % 10 === 2).map((w) => w.m.phase), len = Math.hypot(ph.reduce((a, p) => a + Math.cos(p * 6.283), 0), ph.reduce((a, p) => a + Math.sin(p * 6.283), 0)) / ph.length;
  ok(len < 0.75, `people of one speed are at different parts of the stride (${ph.map((p) => p.toFixed(2)).join(' ')})`);
}
// Somebody may appear while they are pushed backwards, for instance out of a wall they were put too close to.
if (!only) {
  const bad = [];
  for (const [n, vx, vz, ground] of [['forwards', 0, -2.4, true], ['backwards', 0, 2.4, true], ['backwards fast', 0, 6, true], ['sideways', 2.4, 0, true], ['backwards in the air', 0, 2.4, false]]) {
    const m = new Mover(2); try { for (let i = 0; i < 60; i++) { Object.assign(m.go, { x: (vx * i) / 60, y: 0, z: (vz * i) / 60, yaw: 0, vx, vy: 0, vz, ground: ground || i > 20 }); m.update(1 / 60); } if (m.body.p.some((v) => !Number.isFinite(v))) bad.push(`${n}: a joint is nowhere`); } catch (e) { bad.push(`${n}: ${e.message}`); }
  }
  ok(!bad.length, `who appears in the middle of a movement goes on with it${bad.length ? `: ${bad.join('; ')}` : ''}`);
}
S.done();
