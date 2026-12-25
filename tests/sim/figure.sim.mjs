// The body of the player and of everybody else: joints bend the way joints do, feet stand on the ground and stay where they stand, changes flow, and nothing blows up on a slow machine.
// Then the player's own eyes: the camera never gets into the body.
import { boot, dice, suite, THREE } from './boot.mjs';
import { triangles } from './draw.mjs';
import { clip, ready } from '../../src/anim/clips';
import { DOING, Sketch } from '../../src/anim/modes';
import { B, Body, N } from '../../src/anim/rig';
import { pose, stand } from '../../src/anim/solve';
import { FRESH } from '../../src/core/save';
import { Avatar } from '../../src/game/avatar';
import { EMOTES, nth } from '../../src/game/emotes';
import { SLOTS } from '../../src/game/looks';
import { seated } from '../../src/game/ride/seated';
import { VEHICLES } from '../../src/game/vehicles';
import { MODES, People, WEAR } from '../../src/render/people';
import { U } from '../../src/render/materials';

await ready;
const t = suite('figure'), deg = 180 / Math.PI, FPS = 60, HALF = Math.PI / 2;
const turn = (q, i, x, y, z) => { const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], X = 2 * (b * z - c * y), Y = 2 * (c * x - a * z), Z = 2 * (a * y - b * x); return [x + w * X + b * Z - c * Y, y + w * Y + c * X - a * Z, z + w * Z + a * Y - b * X]; };
const at = (b, name, x = 0, y = 0, z = 0) => { const i = B[name], d = turn(b.w, i * 4, x, y, z); return [b.p[i * 3] + d[0], b.p[i * 3 + 1] + d[1], b.p[i * 3 + 2] + d[2]]; };
/** Bend of a joint in degrees; negative is the way it cannot go. */
const knee = (b, s) => { const d = turn(b.q, B[`shin${s}`] * 4, 0, -1, 0); return Math.atan2(-d[0], -d[1]) * deg; }, elbow = (b, s) => { const d = turn(b.q, B[`fore${s}`] * 4, 0, -1, 0); return Math.atan2(d[0], -d[1]) * deg; };
/** Lowest point of the soles. */
const sole = (b) => Math.min(...['R', 'L'].flatMap((s) => [at(b, `foot${s}`, -0.085, -0.075, 0)[1], at(b, `toe${s}`, 0, -0.03, 0)[1], at(b, `toe${s}`, 0.075, -0.03, 0)[1]]));
/** What is wrong with a body: a joint the wrong way, a sole in the ground, a number that is none. */
function faults(b, floor = true) {
  const out = [];
  for (const v of b.p) if (!Number.isFinite(v)) return ['a joint is nowhere'];
  for (const s of ['R', 'L']) { const k = knee(b, s), e = elbow(b, s); if (k < -1.5 || k > 165) out.push(`knee ${s} ${k.toFixed(0)}`); if (e < -2 || e > 168) out.push(`elbow ${s} ${e.toFixed(0)}`); }
  const low = sole(b); if (floor && low < -0.03) out.push(`sole ${(low * 100).toFixed(1)} cm under the ground`);
  return out;
}
/** Collects the first things that go wrong under a name. */
const wrong = (list) => { const m = new Map(); for (const [n, f] of list) if (f.length && !m.has(n)) m.set(n, f[0]); return m; }, say = (m) => (m.size ? `: ${[...m].slice(0, 6).map(([n, f]) => `${n} (${f})`).join(', ')}` : '');

// ---- poses ----
{
  const S = new Sketch(), b = new Body(), bad = [];
  for (const m of MODES) if (DOING[m]) for (let ph = 0.02; ph < 1; ph += 0.13) for (let k = 0; k <= 12; k++) { S.rest(); DOING[m](S, k * 0.37, ph, k / 12); pose(b, S.p); bad.push([`${m} ${ph.toFixed(2)}`, faults(b)]); }
  const w = wrong(bad); t.ok(!w.size, `all ${MODES.length} modes in eight ways each${say(w)}`);
}
{
  const bad = [], b = new Body();
  // Every movement a gesture can have (dances: one after the other), at sixty places each; those without an end for half a minute. In push-ups and on all fours the toes are the soles.
  for (const E of EMOTES) for (let n = 0; n < (E.id === 'dance' ? 6 : E.ways?.length ?? 1); n++) { const e = nth(E, n), m = e.motion?.(n), long = e.length ?? 30; e.aim?.(0.4, 0.2); for (let k = 0; k < 60; k++) { const s = (k / 59) * long; if (m) { m.motion.sample((m.from ?? 0) + s, b); b.solve(); } else pose(b, e.pose(s)); bad.push([`${e.id} ${n || ''}`, faults(b)]); } }
  const w = wrong(bad); t.ok(!w.size, `${EMOTES.length} gestures${say(w)}`);
}
{
  const bad = [], b = new Body(), rnd = dice(7), r = (a, c) => a + (c - a) * rnd();
  // How somebody rides comes from the vehicle itself now; the suite `riding` has more of it.
  const all = VEHICLES.filter((v) => v.id !== 'jetpack');
  for (const v of all) { const m = v.make(); for (let k = 0; k < 12; k++) { const p = seated(m, { steer: r(-0.5, 0.5), v: r(-3, 15), roll: r(-0.4, 0.4), pitch: r(-0.3, 0.3), air: rnd() > 0.8 ? 0.4 : 0, vy: r(-4, 4), gas: r(-1, 1), w: r(-1, 1), a: r(-9, 6) }, 20) ?? v.seat; pose(b, p); bad.push([v.id, faults(b, false)]); } }
  const w = wrong(bad); t.ok(!w.size, `${all.length} kinds of riders, steering, leaning and hopping${say(w)}`);
}

// ---- the player's figure on the move ----
/** Leads an avatar and measures: how far a foot that carries slides, how far any joint goes in one frame, and what is wrong. */
function lead(A, fps, seconds, drive) {
  const dt = 1 / fps, P = { x: 0, y: 0, z: 0, yaw: -HALF, vx: 0, vz: 0, vy: 0, ground: true }, last = new Float32Array(N * 3), nail = [null, null], out = { slip: 0, jump: 0, at: 0, far: 0, bad: [] };
  let first = true;
  for (let s = 0; s < seconds; s += dt) {
    const d = drive(s, P) ?? {}, k = 1 - Math.exp(-14 * dt), was = [P.vx, P.vz];
    P.vx += ((d.vx ?? 0) - P.vx) * k; P.vz += ((d.vz ?? 0) - P.vz) * k; P.x += P.vx * dt; P.z += P.vz * dt; if (d.yaw !== undefined) P.yaw += (d.yaw - P.yaw) * (1 - Math.exp(-12 * dt));
    void was;
    A.root.position.set(P.x, P.y, P.z); A.root.rotation.set(0, P.yaw + HALF, 0);
    if (d.act) d.act(A, dt, s); else A.update(dt, 'stand', Math.hypot(P.vx, P.vz), d.extra);
    const b = A.body, f = faults(b); if (f.length && !out.bad.length) out.bad.push(`${f[0]} at ${s.toFixed(2)}`);
    for (let i = 0; i < N * 3; i++) { const g = Math.abs(b.p[i] - last[i]); if (!first && g > out.jump) { out.jump = g; out.at = s; } last[i] = b.p[i]; out.far = Math.max(out.far, Math.abs(b.p[i])); }
    first = false;
    if (!d.act) for (const i of [0, 1]) {
      const [x, , z] = at(b, i ? 'toeL' : 'toeR'), a = P.yaw + HALF, c = Math.cos(a), n = Math.sin(a), X = P.x + x * c + z * n, Z = P.z - x * n + z * c, F = A.mover.weight[i];
      if (F < 0.5) nail[i] = null; else if (!nail[i]) nail[i] = [X, Z]; else out.slip = Math.max(out.slip, Math.hypot(X - nail[i][0], Z - nail[i][1]));
    }
  }
  return out;
}
{
  const rows = [], bad = [];
  for (const v of [0.8, 1.4, 2.6, 3.6, 6, 9]) { const r = lead(new Avatar(FRESH.look), FPS, 5, (s) => ({ vx: s > 0.4 && s < 4 ? v : 0 })); rows.push(`${v} m/s ${(r.slip * 100).toFixed(1)}`); if (r.slip > 0.03 || r.bad.length) bad.push([`${v} m/s`, r.bad.length ? r.bad : [`${(r.slip * 100).toFixed(1)} cm`]]); }
  const w = wrong(bad); t.ok(!w.size, `a foot that carries stays where it is, from start to stop${say(w)}`); console.log(`     slides at most, in cm: ${rows.join(', ')}`);
}
{
  const bad = [];
  for (const fps of [8, 12, 15, 20, 30, 45, 90, 144]) { const r = lead(new Avatar(FRESH.look), fps, 12, (s) => ({ vx: s % 3 < 2 ? 9 * Math.cos(Math.floor(s / 3)) : 0, vz: s % 3 < 2 ? 9 * Math.sin(Math.floor(s / 3)) : 0, yaw: s % 3 < 2 ? -HALF - Math.floor(s / 3) : undefined })); if (r.bad.length || r.far > 2.2) bad.push([`${fps} a second`, r.bad.length ? r.bad : [`a joint ${r.far.toExponential(1)} m away`]]); }
  const w = wrong(bad); t.ok(!w.size, `nothing blows up between 8 and 144 pictures a second${say(w)}`);
}
{
  // From everything to everything else. Nothing goes farther in a frame than a fast arm does.
  const pose1 = { ...stand(), hands: [[0.35, 1.3, 0.2], [0.35, 1.3, -0.2]], lean: 0.2 }, sit = VEHICLES.find((v) => v.id === 'moped').seat, bar = { ...stand(), hands: [[0.35, 1.1, 0.05], [0.33, 1.02, 0]], bar: [[0, 1, 0], [0, 1, 0]] };
  const doing = {
    stand: (A, dt) => A.update(dt, 'stand', 0), walk: (A, dt) => { A.root.position.x += 1.4 * dt; A.update(dt, 'stand', 1.4); }, run: (A, dt, s) => { A.root.position.x += 7 * (1 - Math.exp(-14 * s)) * dt; A.update(dt, 'stand', 7); },
    swim: (A, dt) => { A.root.position.x += 2.4 * dt; A.update(dt, 'swim', 2.4); }, tread: (A, dt) => A.update(dt, 'swim', 0), fly: (A, dt) => { A.root.position.x += 15 * dt; A.update(dt, 'fly', 15, { vy: 1 }); },
    ride: (A, dt) => A.update(dt, 'ride', 0, { pose: sit }), pose: (A, dt) => A.update(dt, 'ride', 0, { pose: pose1 }), hold: (A, dt) => A.update(dt, 'ride', 0, { pose: bar }), clip: (A, dt, s) => A.update(dt, 'ride', 0, { motion: { motion: clip('cheer'), t: s } }),
    guide: (A, dt) => { A.root.position.x += 1.4 * dt; A.update(dt, 'stand', 1.4); A.adjust((p) => { p.hands[0] = [0.4, 1.3, 0.2]; p.bend[0] = [-0.5, -1, 0.5]; p.twist = 0.3; }); },
    carry: (A, dt) => { A.root.position.x += 1.4 * dt; A.carrying = [[0.36, 1, 0.27], [0.36, 1, -0.27]]; A.update(dt, 'stand', 1.4); A.carrying = null; },
  }, names = Object.keys(doing), rows = [];
  for (const a of names) for (const b of names) {
    if (a === b || (a === 'carry' && b === 'guide')) continue; // nobody is guided with their hands full
    const A = new Avatar(FRESH.look), last = new Float32Array(N * 3); let most = 0, where = '';
    for (let i = 0; i < 40; i++) doing[a](A, 1 / FPS, i / FPS);
    last.set(A.body.p);
    for (let i = 0; i < 50; i++) { doing[b](A, 1 / FPS, i / FPS); for (let e = 0; e < N * 3; e += 3) { const g = Math.hypot(A.body.p[e] - last[e], A.body.p[e + 1] - last[e + 1], A.body.p[e + 2] - last[e + 2]); if (g > most) { most = g; where = `${Object.keys(B)[e / 3]} in frame ${i}`; } } last.set(A.body.p); if (A.body.p.some((v) => !Number.isFinite(v))) most = Infinity; }
    rows.push([most, `${a} to ${b} (${where})`]);
  }
  // The sway under a jetpack begins anywhere in its twenty seconds. With some of these a foot came near the ground in the middle of the change and jumped by 31 cm: all of them, every time, not one by luck.
  for (const a of ['walk', 'run']) for (const more of [0, 7]) {
    let most = 0, where = '';
    for (let q = 0; q < 400; q++) {
      const A = new Avatar(FRESH.look), last = new Float32Array(N * 3); A.float.t = q * 0.05; for (let i = 0; i < 40 + more; i++) doing[a](A, 1 / FPS, i / FPS);
      last.set(A.body.p); for (let i = 0; i < 20; i++) { doing.fly(A, 1 / FPS, i / FPS); for (const f of ['footR', 'footL', 'toeR', 'toeL']) { const e = B[f] * 3, g = Math.hypot(A.body.p[e] - last[e], A.body.p[e + 1] - last[e + 1], A.body.p[e + 2] - last[e + 2]); if (g > most) { most = g; where = `${f} in frame ${i}, sway from ${(q * 0.05).toFixed(2)} s`; } } last.set(A.body.p); }
    }
    rows.push([most, `${a} to fly, any sway (${where})`]);
  }
  rows.sort((p, q) => q[0] - p[0]);
  t.ok(rows[0][0] < 0.24, `${rows.length} changes from one thing to another without a jump: at most ${(rows[0][0] * 100).toFixed(0)} cm in a frame, ${rows.slice(0, process.env.WHERE ? 30 : 3).map(([v, n]) => `${n} ${(v * 100).toFixed(0)}`).join(', ')}`);
}

{
  // Hands that were told something on a walk, then a pose with the hands elsewhere, then a walk again: the first thing is forgotten and does not flash up.
  const A = new Avatar(FRESH.look), last = new Float32Array(N * 3), low = { ...stand(), hands: [[-0.1, 0.85, 0.35], [-0.1, 0.85, -0.35]] }; let most = 0, at = 0;
  for (let i = 0; i < 40; i++) { A.root.position.x += 1.4 / FPS; A.update(1 / FPS, 'stand', 1.4); A.adjust((p) => { p.hands = [[0.3, 1.7, 0.2], [0.3, 1.7, -0.2]]; }); }
  for (let i = 0; i < 60; i++) A.update(1 / FPS, 'ride', 0, { pose: low });
  last.set(A.body.p);
  for (let i = 0; i < 50; i++) { A.root.position.x += 1.4 / FPS; A.update(1 / FPS, 'stand', 1.4); for (let e = 0; e < N * 3; e += 3) { const g = Math.hypot(A.body.p[e] - last[e], A.body.p[e + 1] - last[e + 1], A.body.p[e + 2] - last[e + 2]); if (g > most) { most = g; at = i; } } last.set(A.body.p); }
  t.ok(most < 0.12, `hands do not flash back to what they were told on an earlier walk: at most ${(most * 100).toFixed(1)} cm in a frame, in frame ${at}`);
}

{
  // Half a metre to the thing on the ground, and down to it: with steps, not gliding in a crouch.
  const low = { ...stand(), hip: [-0.1, 0.45, 0], lean: 0.7, hands: [[0.4, 0.25, 0.1], [0.3, 0.4, -0.2]] }, glide = (how) => {
    const A = new Avatar(FRESH.look), was = [null, null]; let far = 0, jump = 0; for (let i = 0; i < 30; i++) A.update(1 / FPS, 'stand', 0);
    const last = new Float32Array(A.body.p);
    for (let i = 1; i <= 70; i++) {
      const k = Math.min(1, i / FPS / 0.45); A.root.position.x = 0.6 * k * k * (3 - 2 * k); if (how) A.arrive(1 / FPS, low); else A.update(1 / FPS, 'ride', 0, { pose: low });
      for (const [e, n] of [[0, 'toeR'], [1, 'toeL']]) { const p = at(A.body, n), x = A.root.position.x + p[0]; if (p[1] > 0.05) was[e] = null; else { if (was[e]) far += Math.hypot(x - was[e][0], p[2] - was[e][1]); was[e] = [x, p[2]]; } }
      for (let e = 0; e < N * 3; e += 3) jump = Math.max(jump, Math.hypot(A.body.p[e] - last[e], A.body.p[e + 1] - last[e + 1], A.body.p[e + 2] - last[e + 2])); last.set(A.body.p);
    }
    return [far, jump];
  }, [a, j] = glide(true), [b] = glide(false);
  t.ok(a < 0.25 && a < 0.4 * b && j < 0.16, `on the way to a place there are steps: feet on the ground slide ${(a * 100).toFixed(0)} cm, both together, and ${(b * 100).toFixed(0)} without them; no joint goes farther than ${(j * 100).toFixed(0)} cm in a frame`);
}

// ---- everybody else ----
{
  const P = new People(1, 1e4, 1e4), me = P.add({ x: 0, y: 0, z: 0, yaw: -HALF, phase: 0.37 }), last = new Float32Array(N * 3), list = MODES.filter((m) => !['pitch', 'bat', 'toss'].includes(m)), rows = [], bad = [];
  let a = 'stand';
  const rnd = dice(3);
  for (let k = 0; k < 160; k++) {
    const b = list[Math.floor(rnd() * list.length)]; me.mode = b; me.speed = b === 'walk' ? 0.7 + 3 * rnd() : 0; let most = 0, where = '';
    const spin = b !== 'sit' && rnd() < 0.3 ? 2.5 : 0;
    for (let i = 0; i < 70; i++) {
      U.uTime.value += 1 / FPS; if (b === 'walk') { me.x -= Math.sin(me.yaw) * me.speed / FPS; me.z -= Math.cos(me.yaw) * me.speed / FPS; } me.yaw += spin / FPS;
      P.update({ x: me.x + 3, y: 1.5, z: me.z });
      const q = [...P.acts.values()][0].body;
      if (k) for (let e = 0; e < N * 3; e += 3) { const g = Math.hypot(q.p[e] - last[e], q.p[e + 1] - last[e + 1], q.p[e + 2] - last[e + 2]); if (g > most) { most = g; where = `${Object.keys(B)[e / 3]} in frame ${i}`; } }
      last.set(q.p); const f = faults(q, b !== 'sit' && a !== 'sit'); if (f.length) bad.push([`${a} to ${b}`, f]);
    }
    rows.push([most, `${a} to ${b} (${where})`]); a = b;
  }
  rows.sort((p, q) => q[0] - p[0]); const w = wrong(bad);
  t.ok(!w.size, `people change what they do 160 times and stay whole${say(w)}`);
  t.ok(rows[0][0] < 0.2, `and flow from one into the other: at most ${(rows[0][0] * 100).toFixed(0)} cm in a frame, ${rows.slice(0, 3).map(([v, n]) => `${n} ${(v * 100).toFixed(0)}`).join(', ')}`);
}
{
  // What is drawn, near and farther away where poses are made less often: a foot that carries stays in its place.
  const rows = [], bad = [];
  for (const far of [4, 10, 16]) {
    const P = new People(1, 1e4, 1e4), me = P.add({ x: 0, y: 0, z: 0, yaw: -HALF, mode: 'walk', speed: 1.35, phase: 0.21, scale: 0.96 }), nail = [null, null]; let slip = 0;
    P.update({ x: 3, y: 1.5, z: 0 }); // near once, so that they have a pose of their own at 16 m as well
    for (let i = 0; i < 360; i++) {
      U.uTime.value += 1 / FPS; me.x += 1.35 / FPS; P.update({ x: me.x + far, y: 1.5, z: 0 });
      const A = [...P.acts.values()][0], q = P.near.mesh.geometry.attributes.at, a = q.getW(0) + HALF;
      for (const k of [0, 1]) { const [x, , z] = at(A.body, k ? 'toeL' : 'toeR'), X = q.getX(0) + 0.96 * (x * Math.cos(a) + z * Math.sin(a)), Z = q.getZ(0) + 0.96 * (z * Math.cos(a) - x * Math.sin(a)); if (i < 60 || A.mover.weight[k] < 0.5) nail[k] = null; else if (!nail[k]) nail[k] = [X, Z]; else slip = Math.max(slip, Math.hypot(X - nail[k][0], Z - nail[k][1])); }
    }
    rows.push(`${far} m ${(slip * 100).toFixed(1)}`); if (slip > 0.035) bad.push([`${far} m away`, [`${(slip * 100).toFixed(1)} cm`]]);
  }
  const w = wrong(bad); t.ok(!w.size, `passers-by do not slide either, slips in cm at ${rows.join(', ')}${say(w)}`);
}
{
  // Whoever comes near in the middle of a stride has a figure of their own from one picture to the next. Its soles are on the ground at once, wherever that lies.
  const bad = [];
  for (const y of [0, 8.4]) for (const scale of [0.92, 1.08]) for (let phase = 0.02; phase < 1; phase += 0.07) {
    const P = new People(1, 1e4, 1e4), me = P.add({ x: 500, y, z: 300, yaw: 0, mode: 'walk', speed: 1.35, phase, scale }); let low = 9, high = -9;
    for (let i = 0; i < 30; i++) {
      U.uTime.value += 1 / FPS; me.z -= 1.35 / FPS; P.update({ x: 500, y: y + 1.5, z: me.z + 3 });
      const { P: v } = P.near.mesh.userData.instance(0); let l = 9; for (let k = 1; k < v.length; k += 3) if (v[k] < l) l = v[k];
      low = Math.min(low, l * scale); high = Math.max(high, l * scale);
    }
    if (low < -0.03 || high > 0.03) bad.push([`${y} m up, part ${phase.toFixed(2)} of the stride`, [`${(low * 100).toFixed(1)} to ${(high * 100).toFixed(1)} cm`]]);
  }
  const w = wrong(bad); t.ok(!w.size, `whoever comes near walking has the soles on the ground at once${say(w)}`);
}
{
  // In a train that starts, brakes and goes round a bend: feet go along with the floor.
  const P = new People(2, 1e4, 1e4), on = { x: 0, y: 0, z: 0, a: 0 }, me = P.add({ x: 0, y: 0, z: 0, mode: 'stand', on, phase: 0.1 }); let v = 0, slide = 0; const last = [null, null];
  for (let i = 0; i < 600; i++) {
    const s = i / FPS; v = Math.max(0, Math.min(16, v + (s < 4 ? 5 : -4) / FPS)); on.a += (s > 2 && s < 5 ? 0.5 : 0) / FPS; on.x += Math.cos(on.a) * v / FPS; on.z -= Math.sin(on.a) * v / FPS; U.uTime.value += 1 / FPS;
    const w = i > 200 && i < 320 ? (i - 200) / FPS : i >= 320 ? 2 : 0; // somebody walks two metres along the car
    me.mode = i > 200 && i < 320 ? 'walk' : 'stand'; me.speed = 1; me.x = on.x + w * Math.cos(on.a); me.z = on.z - w * Math.sin(on.a); me.yaw = on.a - HALF; P.update({ x: me.x + 2, y: 1.5, z: me.z });
    const b = [...P.acts.values()][0].body;
    if (i < 180 || i > 420) for (const k of [0, 1]) { const f = at(b, k ? 'toeL' : 'toeR'); if (last[k]) slide = Math.max(slide, Math.hypot(f[0] - last[k][0], f[2] - last[k][2])); last[k] = f; } else last[0] = last[1] = null;
  }
  t.ok(slide < 0.01, `somebody who stands in a moving train does not run on the spot (feet move ${(slide * 1000).toFixed(1)} mm a frame at most)`);
}

// ---- clothes ----
{
  const bad = []; let most = 0, n = 0;
  const A = new Avatar(FRESH.look);
  for (const [slot, , list] of SLOTS) for (const l of list) { A.dress({ ...FRESH.look, [slot]: l.id }); n++; const g = A.root.children.find((o) => o.isMesh).geometry, p = g.attributes.position.array; most = Math.max(most, g.index.count / 3); if (p.some((v) => !Number.isFinite(v))) bad.push([`${slot} ${l.id}`, ['corners nowhere']]); if (g.index.count / 3 > 6200) bad.push([`${slot} ${l.id}`, [`${g.index.count / 3} triangles`]]); }
  const w = wrong(bad); t.ok(!w.size, `${n} things to wear, ${most} triangles at most${say(w)}`);
  void WEAR;
}

// ---- the player's own eyes ----
const s = await boot({ save: { xp: 1e5 } }), { game, player: P } = s, A = game.avatar;
/** How deep in the picture the closest point of the figure is. Closer than the near plane it would be cut open. */
function closest() {
  const T = triangles(A.root), cam = s.stage.camera, c = cam.position, V = T.V, S = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.33, 0.33, 0.34]], q = new THREE.Vector3(), up = Math.tan((cam.fov / 2) * Math.PI / 180), wide = up * 1.78; let d = 9, what = '';
  cam.updateMatrixWorld(true);
  for (let o = 0; o < V.length; o += 9) {
    if (Math.abs(V[o] - c.x) + Math.abs(V[o + 1] - c.y) + Math.abs(V[o + 2] - c.z) > 0.8) continue;
    for (const [i, j, k] of S) {
      const x = V[o] * i + V[o + 3] * j + V[o + 6] * k, y = V[o + 1] * i + V[o + 4] * j + V[o + 7] * k, z = V[o + 2] * i + V[o + 5] * j + V[o + 8] * k; q.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); const deep = -q.z;
      if (deep > 0.01 && deep < d && Math.abs(q.y) < up * deep && Math.abs(q.x) < wide * deep) { d = deep; A.root.worldToLocal(q.set(x, y, z)); what = `${q.toArray().map((e) => e.toFixed(2)).join(' ')} colour ${T.C.slice(o, o + 3).map((e) => e.toFixed(0)).join(' ')} neck ${A.joint('neck').map((e) => e.toFixed(2)).join(' ')} camera ${A.root.worldToLocal(c.clone()).toArray().map((e) => e.toFixed(2)).join(' ')}`; }
    }
  }
  if (d < 0.125 && process.env.WHERE) console.log('       ', d.toFixed(3), 'pitch', P.pitch.toFixed(2), 'at', what);
  return d;
}
{
  const bad = [], rows = []; s.store.data.camera.foot = s.store.data.camera.ride = 'first';
  const look = async (name, prep, keys, seconds = 2.5, at0 = [1246, -1500, 3.2]) => {
    await s.put(...at0); s.run(0.3); await prep?.(); let least = 9;
    for (const k of keys) s.input.set(k, true);
    for (let i = 0; i < seconds * FPS; i++) { P.pitch = -0.75 + 0.8 * Math.sin(i * 0.045); if (name !== 'bike' && !name.includes('stairs')) P.yaw += 0.6 * Math.sin(i * 0.03) / FPS; s.frame(1 / FPS); if (i % 5 === 0) least = Math.min(least, closest()); }
    for (const k of keys) s.input.set(k, false);
    rows.push(`${name} ${least > 1 ? 'nothing' : (least * 100).toFixed(0)}`); if (least < 0.125) bad.push([name, [`${(least * 100).toFixed(1)} cm`]]);
    if (game.garage.riding) game.garage.leave(true); s.run(0.5);
  };
  await look('standing', null, []); await look('walking', null, ['KeyW']); await look('running', null, ['KeyW', 'ShiftLeft']); await look('aside', null, ['KeyD']); await look('backward', null, ['KeyS']); await look('jumping', null, ['KeyW', 'Space']);
  { // up and down the stairs of a station
    const st = game.trains.stations.find((q) => q.plan.stairs.some((f) => f.up.length === 1 && !f.moving)), f = st.plan.stairs.find((q) => q.up.length === 1 && !q.moving).up[0], [ax, az] = st.world(f[0], f[1]), [bx, bz] = st.world(f[3], f[4]), l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, yaw = Math.atan2(-ux, -uz);
    await look('upstairs', null, ['KeyW'], 4, [ax - ux, az - uz, yaw]); await look('downstairs', null, ['KeyW'], 4, [bx + ux * 0.8, bz + uz * 0.8, yaw + Math.PI, s.world.surface(ax, az).y + 8]);
  }
  for (const id of ['bike', 'scooter', 'moped', 'hotdog', 'goat', 'jetpack']) await look(id, () => { game.garage.summon(id); s.run(0.6); }, id === 'jetpack' ? ['KeyW', 'Space'] : ['KeyW'], 3);
  const w = wrong(bad); t.ok(!w.size, `the camera stays out of the player's own body${say(w)}`); console.log(`     closest, in cm: ${rows.join(', ')}`);
}
t.done();
