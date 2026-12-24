// What tests/tools/creatures.mjs draws, and the numbers the suite `gaits` checks.
import { KINDS } from '../../src/landmarks/zoo/kinds';
import { bonesOf, Body, isBird } from '../../src/landmarks/zoo/body';
import { bearing } from '../../src/anim/poise';
import { birdAct, going, stance } from '../../src/landmarks/zoo/stances';
import { Bird, Critter } from '../../src/landmarks/animals/moves';
import { BUILDS, FRAMES, LOOKS } from '../../src/landmarks/animals/kinds';
import { lookOf } from '../../src/landmarks/animals/looks';
import { sheet, steps } from './strips.mjs';

const made = {};
export function animal(kind, look = 0) {
  const b = (made[`${kind}${look}`] ??= new Body(kind, KINDS[kind].look[look]()));
  return { model: b.model, bones: b.bones, way: KINDS[kind].way, name: kind, body: b };
}
const mix = (a, b, k) => a + (b - a) * k;
/** The skin as it is now. */
export function skin(m, P, X = 0, Y = 0, Z = 0) {
  const M = P.m.slice();
  return () => {
    const pos = new Float32Array(m.v * 3), nrm = new Float32Array(m.v * 3);
    for (let i = 0; i < m.v; i++) { const p = m.rig[i * 3] * 12, q = m.rig[i * 3 + 1] * 12, w = m.rig[i * 3 + 2], x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], u = m.nrm[i * 3], v = m.nrm[i * 3 + 1], t = m.nrm[i * 3 + 2]; for (let r = 0; r < 3; r++) { const k = [0, 1, 2, 3].map((c) => mix(M[p + r * 4 + c], M[q + r * 4 + c], w)); pos[i * 3 + r] = k[0] * x + k[1] * y + k[2] * z + k[3] + [X, Y, Z][r]; nrm[i * 3 + r] = k[0] * u + k[1] * v + k[2] * t; } }
    return { pos, nrm, col: m.col, idx: m.idx };
  };
}
/** Moments of one animal that follows plan(t, quad), which gives { v, spin, want }. */
export function quad(A, plan, seconds, { dt = 1 / 120, warm = 2, ground = () => 0 } = {}) {
  const k = A.bones, q = A.body.move(1), F = [];
  let x = 0, z = 0, a = 0;
  if (A.name === 'swan') q.afloat = true;
  q.want = plan(-warm, q).want ?? {}; q.place(x, ground(x, z), z, a, ground);
  for (let i = -Math.round(warm / dt); i <= seconds / dt; i++) {
    const t = i * dt, o = plan(t, q), v = o.v ?? 0; if (o.want) q.want = o.want;
    a += (o.spin ?? 0) * dt; x += Math.cos(a) * v * dt; z -= Math.sin(a) * v * dt;
    q.update(dt, x, ground(x, z), z, a, ground);
    if (i < 0) continue;
    const P = q.P, S = q.S, y = ground(x, z), s = k.soles, at = (i) => { const l = k.legs[i], c = P.at(l.j[4], ...s[i]); return [c.x + x, c.y + y, c.z + z, !!S.down[i]]; }, h = P.at(k.head, ...k.mouth), head = [h.x + x, h.y + y, h.z + z], b = P.at(k.body, ...k.hip), hip = [b.x + x, b.y + y, b.z + z], c = k.sho ? P.at(k.chest, ...k.sho) : P, sho = [c.x + x, c.y + y, c.z + z];
    F.push({ t, x, y, z, a, feet: k.legs.map((_, i) => at(i)), marks: k.sho ? [head, hip, sho] : [head, hip], skin: skin(A.model, P, x, y, z), rate: S.rate, say: o.say });
  }
  return F;
}
export const report = (F) => { const s = steps(F), f = (v) => (v === null ? '-' : (v * 100).toFixed(1)); return `slide ${f(s.slide)} cm (worst ${f(s.worst)}), on the ground ${s.share.map((v) => Math.round(v * 100)).join('/')} %, ${F[0].rate.toFixed(2)} strides/s, order ${s.lands.slice(0, 4).map((e) => (F[0].feet.length === 2 ? ['R', 'L'] : ['RF', 'LF', 'RH', 'LH'])[e[1]]).join(' ')}`; };

/** Two shapes in one, as the graphics card mixes them. */
const blend = (A, B, open, fan, tail) => { const m = { ...A, v: A.v, rig: A.rig, col: A.col, idx: A.idx, pos: A.pos.slice(), nrm: A.nrm.slice() }; for (let i = 0; i < A.v; i++) { const k = A.rig[i * 3] === tail ? fan : open; for (let e = 0; e < 3; e++) { m.pos[i * 3 + e] = mix(A.pos[i * 3 + e], B.pos[i * 3 + e], k); m.nrm[i * 3 + e] = mix(A.nrm[i * 3 + e], B.nrm[i * 3 + e], k); } } return m; };
/** One of the city's own, moved the way its flock or itself does it. plan(t, animal, dt) sets what it does. */
export function local(kind, plan, seconds, { dt = 1 / 120, warm = 1.5, look = 0 } = {}) {
  const bird = kind in BUILDS, n = LOOKS[kind] + look, c = bird ? new Bird(BUILDS[kind], n) : new Critter(FRAMES[kind], n), L = lookOf(n), k = L.bones, F = [];
  c.lie.age = 0; c.lie.y = 0; c.put(0, 0, 0, -Math.PI / 2);
  for (let i = -Math.round(warm / dt); i <= seconds / dt; i++) {
    const t = i * dt; let y = 0; const o = plan(t, c, dt) ?? {};
    if (o.fly) { const { v = 8, climb = 0, bank = 0, effort = 0.6, brake = 0 } = o.fly; c.fly(dt, climb, bank, effort, brake, v); if (i >= 0) c.put(c.x + v * dt, c.y + climb * dt, c.z); } else { c.put(c.x - Math.sin(c.yaw) * c.pace * dt, -(c.low ?? 0), c.z - Math.cos(c.yaw) * c.pace * dt); if (bird) c.ground(dt, o.mind ?? null); else c.live(dt, kind === 'squirrel' ? 1 : 0); }
    c.pose(null);
    if (i < 0) continue;
    const B = c.body, P = B.P, S = B.S, at = (l, s, i) => { const q = P.at(l.j[4], ...s); return [q.x + c.x, q.y + c.y, q.z + c.z, !!S.down[i] && !o.fly]; }, h = P.at(k.head, ...k.mouth), head = [h.x + c.x, h.y + c.y, h.z + c.z], b = P.at(k.body, ...k.hip), hip = [b.x + c.x, b.y + c.y, b.z + c.z], q = P.at(k.head, k.joints[k.head].x, k.joints[k.head].y, 0), skull = [q.x + c.x, q.y + c.y, q.z + c.z];
    const m = bird ? blend(L.near[0], L.near[1], c.p[9], c.p[10], k.tail) : L.near[0];
    F.push({ t, x: c.x, y: o.fly ? c.y : 0, z: c.z, a: c.yaw + Math.PI / 2, feet: k.legs.map((l, i) => at(l, k.soles[i], i)), marks: [bird ? skull : head, hip], skin: skin(m, P, c.x, c.y, c.z), rate: S.rate, say: o.say });
  }
  return F;
}
const CITY = { pigeon: [0.44, 0.72], gull: [0.62, 0.62], goose: [1.35, 0.78], mallard: [0.7, 0.6], sparrow: [0.2, 0.68], cardinal: [0.3, 0.68], squirrel: [0.62, 0.45], rabbit: [0.72, 0.45], rat: [0.55, 0.35], coyote: [1.7, 0.56] };
function town(kind, what, n) {
  const [R, h] = CITY[kind], bird = kind in BUILDS, reach = R, cell = { n, reach, high: R * h, low: R * 0.07, names: bird ? ['R', 'L'] : undefined }, [name, num] = what.split('@'), v = +num, still = { trail: false, bars: false, dots: false };
  if (what[0] === '=') { const acts = what.slice(1).split(','), F = acts.map((a, i) => { const [act, at = 0] = a.split('+'); return { ...local(kind, (t, c) => { if (bird) { c.afloat = a.includes('~'); c.act = act.replace('~', ''); c.t = 40 + +at + t; } else c.mood = act; }, 0.01, { warm: 4 })[0], t: i, say: a }; }); return { ...cell, title: `${kind} postures`, frames: F, n: Math.max(4, F.length), ...still }; }
  if (what[0] === '~') { const act = what.slice(1).split('@')[0], T = +(what.split('@')[1] ?? 2), F = local(kind, (t, c) => { if (bird) c.act = t < 0 ? 'stand' : act; else c.mood = t < 0 ? 'stand' : act; }, T); return { ...cell, title: `${kind} ${act}, ${T} s`, frames: F, ...still }; }
  const air = { air: true, hang: true, reach: R * 1.9, high: R * 0.95, low: R * 0.6, ...still };
  if (name === 'fly') { const T = 1 / (BUILDS[kind].how.beat * 0.98); return { ...cell, ...air, title: `${kind}: one wing beat at ${v} m/s`, frames: local(kind, () => ({ fly: { v, effort: 0.6 } }), T, { dt: 1 / 240 }), loop: true }; }
  if (name === 'glide') return { ...cell, ...air, title: `${kind} gliding`, frames: local(kind, (t) => ({ fly: { v, effort: 0, bank: t, climb: -0.5 } }), 0.6) };
  if (name === 'start') return { ...cell, ...air, hang: false, title: `${kind} takes off`, reach: R * 2.2, high: R * 1.7, low: R * 0.1, frames: local(kind, (t, c) => { if (t < 0) { if (t > -0.12) c.ready = true; return; } return { fly: { v: 0.6 + 7 * t, climb: 2.4 * Math.min(1, t * 6 + 0.2), effort: 1 } }; }, 0.42) };
  if (name === 'land') return { ...cell, ...air, title: `${kind} lands`, frames: local(kind, (t, c) => { if (t < 0.75) return { fly: { v: 4.2 - 4.4 * Math.max(0, t), climb: -1 + t, effort: 0.6 + 0.4 * Math.min(1, t * 2), brake: Math.min(1, Math.max(0, t) * 1.8) } }; c.put(c.x, 0, c.z); }, 0.95), warm: 1 };
  if (name === 'swim') return { ...cell, title: `${kind} swims ${v} m/s`, frames: local(kind, (t, c) => { c.afloat = true; c.pace = v; }, 1.2), ...still, low: R * 0.2 };
  if (name === 'turn') { const F = local(kind, (t, c, dt) => { c.turn(c.yaw + 1, v, dt); }, 1.5); return { ...cell, title: `${kind} turns ${v} rad/s`, note: report(F), frames: F, trail: false }; }
  const F = local(kind, (t, c) => { c.pace = v; }, bird ? 2 : 1.6), T = 1 / F[0].rate;
  return { ...cell, title: `${kind} ${name} ${v} m/s`, note: report(F), frames: F, to: Math.min(F.length - 1, Math.round(T * 120)), loop: true, beat: 0.1 };
}
const REACH = { giraffe: 5.2, camel: 3.4, rhino: 3.9, ostrich: 2.9, grevy: 3.5, zebra: 3.1, deer: 3.2, lion: 3.4, polar: 2.9, cow: 3.3, bear: 2.3, kangaroo: 2.6, gorilla: 2, pony: 2.5, chimp: 1.4, wolf: 2, dog: 2, goat: 1.7, flamingo: 1.6, pig: 1.7, macaque: 0.95, otter: 1.8, beaver: 1.3, penguin: 0.85, chicken: 0.7, swan: 1.8, seal: 2.4 };
const HIGH = { giraffe: 0.95, camel: 0.72, ostrich: 0.88, flamingo: 0.9, penguin: 0.86, chicken: 0.72, grevy: 0.76, zebra: 0.78, deer: 0.9, pony: 0.8, gorilla: 0.9, chimp: 0.85, macaque: 0.85, rhino: 0.5, lion: 0.55, kangaroo: 0.68 };
const posture = (A, a) => { const [act, at = 0] = a.split('+'); return (t) => ({ want: isBird(A.name) ? bearing(birdAct(A.way, act, A.name), 40 + +at + t, A.bones, 1, A.name !== 'chicken', A.name === 'swan', A.name === 'flamingo') : stance(A.way, act, A.bones) }); };
export function rows(spec, n) {
  const [kind, what] = spec.split(':'); if (kind in CITY) return town(kind, what, n);
  const A = animal(kind), reach = REACH[kind], high = reach * (HIGH[kind] ?? 0.62), low = reach * 0.06, cell = { n, reach, high, low, names: isBird(kind) ? ['R', 'L'] : undefined };
  const [name, num] = what.split('@'), v = +num;
  if (what[0] === '=') { const acts = what.slice(1).split(','), F = acts.map((a, i) => ({ ...quad(A, posture(A, a), 0.02, { warm: 6 })[0], t: i, say: a })); return { ...cell, title: `${kind} postures`, frames: F, n: Math.max(4, F.length), trail: false, bars: false, dots: false }; }
  if (what[0] === '>') { const back = what.endsWith('<'), act = what.slice(1).replace('<', ''), T = 3.2, W = posture(A, act), F = quad(A, (t, q) => ((back ? t < 0 : t > 0) ? W(t, q) : { want: {} }), T, { warm: 5 }); return { ...cell, title: `${kind} ${back ? 'gets up from' : 'goes to'} ${act}`, frames: F, trail: false, bars: false, dots: false }; }
  if (name === 'turn') { const F = quad(A, () => ({ spin: v }), 3 / Math.max(1, v)); return { ...cell, title: `${kind} turns ${v} rad/s`, note: report(F), frames: F, trail: false }; }
  const F = quad(A, () => ({ v, want: isBird(A.name) ? {} : going(A.way, v > 2) }), 3), T = 1 / F[0].rate;
  return { ...cell, title: `${kind} ${name} ${v} m/s`, note: report(F), frames: F, to: Math.min(F.length - 1, Math.round(T * 120)), loop: true, beat: 0.1 };
}
if (process.argv[1]?.endsWith('creatures.mjs')) {
  const arg = process.argv.slice(2), opt = (k, d) => { const i = arg.indexOf(`--${k}`); return i < 0 ? d : +arg.splice(i, 2)[1]; }, n = opt('n', 8), w = opt('w', 1400), [out, ...specs] = arg;
  sheet(out, specs.map((s) => rows(s, n)), w);
}
