// What tests/tools/creatures.mjs draws, and the numbers the suite `gaits` checks.
import { KINDS } from '../../src/landmarks/zoo/kinds';
import { bonesOf, Body, isBird } from '../../src/landmarks/zoo/body';
import { birdAct, going, perch, stance } from '../../src/landmarks/zoo/stances';
import { MANNERS } from '../../src/landmarks/zoo/manners';
import { greet, LONG, salute } from '../../src/landmarks/zoo/life';
import { Bird, Critter } from '../../src/landmarks/animals/moves';
import { BUILDS, FRAMES, LOOKS } from '../../src/landmarks/animals/kinds';
import { lookOf } from '../../src/landmarks/animals/looks';
import { PITCH, ROLL } from '../../src/landmarks/animals/skin';
import { flutter, Route, Trip } from '../../src/landmarks/animals/flight';
import { sheet, steps } from './strips.mjs';

const made = {};
export function animal(kind, look = 0) {
  const b = (made[`${kind}${look}`] ??= new Body(kind, KINDS[kind].look[look]()));
  return { model: b.model, bones: b.bones, way: KINDS[kind].way, name: kind, body: b, sits: MANNERS[kind]?.sits };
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
  const seal = A.name === 'seal'; if (!seal) { q.want = plan(-warm, q).want ?? {}; q.place(x, ground(x, z), z, a, ground); }
  for (let i = -Math.round(warm / dt); i <= seconds / dt; i++) {
    const t = i * dt, o = plan(t, q), v = o.v ?? 0; if (o.want) q.want = o.want;
    a += (o.spin ?? 0) * dt; x += Math.cos(a) * v * dt; z -= Math.sin(a) * v * dt;
    if (seal) { q.dry = !!o.dry; q.rests = !!o.rests; q.update(dt, v, a, o.pitch ?? 0, o.roll ?? 0); } else q.update(dt, x, ground(x, z), z, a, ground);
    if (i < 0) continue;
    if (seal) { const h = q.P.at(k.front[3], 0.86, 0.036, 0), e = q.P.at(k.back[3], -1.05, 0, 0); F.push({ t, x, y: 0, z, a, feet: [], marks: [[h.x + x, h.y, h.z + z]], skin: skin(A.model, q.P, x, 0, z), rate: 1, say: o.say }); continue; }
    const P = q.P, S = q.S, y = ground(x, z), s = k.soles, at = (i) => { const l = k.legs[i], c = P.at(l.j[4], s[i][0] + (k.toe ?? k.tips[i < 2 ? 0 : 1]), s[i][1], s[i][2]); return [c.x + x, c.y + y, c.z + z, !!S.down[i] && !(k.sho && i < 2 && (i ? q.q.hl : q.q.hr) > 0.3)]; }, h = P.at(k.head, ...k.mouth), head = [h.x + x, h.y + y, h.z + z], b = P.at(k.body, ...k.hip), hip = [b.x + x, b.y + y, b.z + z], c = k.sho ? P.at(k.chest, ...k.sho) : P, sho = [c.x + x, c.y + y, c.z + z];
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
    if (o.fly) { const { v = 8, climb = 0, bank = 0, effort = 0.6, brake = 0 } = o.fly; c.fly(dt, climb, bank, effort, brake, v); c.put(c.x + v * dt, c.y + climb * dt, c.z); } else if (o.own) y = 0; else { c.put(c.x - Math.sin(c.yaw) * c.pace * dt, -(c.low ?? 0), c.z - Math.cos(c.yaw) * c.pace * dt); if (bird) c.ground(dt, o.mind ?? null); else c.live(dt, kind === 'squirrel' ? 1 : 0); }
    c.pose(null);
    if (i < 0) continue;
    const B = c.body, P = B.P, S = B.S, at = (l, s, i) => { const q = P.at(l.j[4], s[0] + (k.toe ?? k.tips[i < 2 ? 0 : 1]), s[1], s[2]); return [q.x + c.x, q.y + c.y, q.z + c.z, !!S.down[i] && !o.fly && !o.air]; }, h = P.at(k.head, ...k.mouth), head = [h.x + c.x, h.y + c.y, h.z + c.z], b = P.at(k.body, ...k.hip), hip = [b.x + c.x, b.y + c.y, b.z + c.z], q = P.at(k.head, k.joints[k.head].x, k.joints[k.head].y, 0), skull = [q.x + c.x, q.y + c.y, q.z + c.z];
    const m = bird ? blend(L.near[0], L.near[1], c.p[9], c.p[10], k.tail) : L.near[0];
    F.push({ t, x: c.x, y: o.fly || o.own ? c.y : 0, z: c.z, a: c.yaw + Math.PI / 2, feet: k.legs.map((l, i) => at(l, k.soles[i], i)), marks: [bird ? skull : head, hip], skin: skin(m, P, c.x, c.y, c.z), rate: S.rate, say: o.say });
  }
  return F;
}
const CITY = { pigeon: [0.44, 0.72], gull: [0.62, 0.62], goose: [1.35, 0.78], mallard: [0.7, 0.6], sparrow: [0.2, 0.68], cardinal: [0.3, 0.68], squirrel: [0.62, 0.45], rabbit: [0.72, 0.45], rat: [0.55, 0.35], coyote: [1.7, 0.56], labrador: [1.65, 0.56], shepherd: [1.75, 0.58], beagle: [1.1, 0.58], terrier: [1.0, 0.62], cat: [0.8, 0.52] };
function town(name0, what, n) {
  const [kind, nth = 0] = name0.split('#'), one = (plan, seconds, o) => local(kind, plan, seconds, { look: +nth, ...o });
  const [R, h] = CITY[kind], R0 = R, bird = kind in BUILDS, reach = R, cell = { n, reach, high: R * h, low: R * 0.07, names: bird ? ['R', 'L'] : undefined }, [name, num] = what.split('@'), v = +num, still = { trail: false, bars: false, dots: false };
  if (what[0] === '=') { const acts = what.slice(1).split(','), F = acts.map((a, i) => { const [act, at = 0] = a.split('+'); return { ...one((t, c) => { if (bird) { c.afloat = a.includes('~'); c.act = act.replace('~', ''); c.t = 40 + +at + t; } else { c.mood = act.replace('-', ''); c.paw = a.includes('-') ? -1 : 1; } }, 0.01, { warm: 6 })[0], t: i, say: a }; }); return { ...cell, title: `${kind} postures`, frames: F, n: Math.max(4, F.length), ...still }; }
  if (what[0] === '~') { const act = what.slice(1).split('@')[0], T = +(what.split('@')[1] ?? 2), F = one((t, c) => { if (bird) c.act = t < 0 ? 'stand' : act; else c.mood = t < 0 ? 'stand' : act; }, T); return { ...cell, title: `${kind} ${act}, ${T} s`, frames: F, ...still }; }
  const air = { air: true, hang: true, reach: R * 1.9, high: R * 0.95, low: R * 0.6, ...still };
  if (name === 'fly') { const T = 1 / (BUILDS[kind].how.beat * 0.98); return { ...cell, ...air, title: `${kind}: one wing beat at ${v} m/s`, frames: one(() => ({ fly: { v, effort: 0.6 } }), T, { dt: 1 / 240 }), loop: true }; }
  if (name === 'glide') return { ...cell, ...air, title: `${kind} gliding`, frames: one((t) => ({ fly: { v, effort: 0, bank: t, climb: -0.5 } }), 0.6) };
  if (name === 'start' || name === 'land') { // a short hop as in the game, its first or its last moments
    const sky = { sky: () => true, solid: () => false, ground: () => 0, foot: () => 0 }, far = name === 'start' ? 14 : 9, from = { x: 0, y: 0, z: 0 }, to = { x: far, y: 0, z: 0 }, R = kind === 'gull' || kind === 'goose' ? new Route([[0, 0, 0], [1.5, 0.8, 0], [far * 0.4, 1.9, 0], [far * 0.75, 1.3, 0], [far * 0.93, 0.35, 0], [far, 0, 0]], 7, true, 0.45) : flutter(sky, from, to, BUILDS[kind].fly * 0.8, 0), T0 = name === 'start' ? 0.16 : R.time - 0.62;
    let trip = null, done = false; const F = one((t, c, dt) => { trip ??= new Trip(R, 0.16, [0, 0, 0], from, to, c).thread(sky); if (!done) { trip.step(c, dt, 0); if (trip.t < 0) { c.act = 'alert'; c.ground(dt, null); } done = trip.done; if (done) c.act = 'stand'; return { own: true, air: trip.t >= 0 && !done }; } c.ground(dt, null); return { own: true }; }, name === 'start' ? 0.62 : 0.95, { warm: name === 'start' ? 0.02 : T0, dt: 1 / 120 });
    const [t0, t1] = num ? num.split('-').map((e) => Math.round(+e * 120)) : [0, F.length - 1];
    return { ...cell, ...air, hang: false, from: t0, to: Math.min(t1, F.length - 1), title: `${kind} ${name === 'start' ? 'takes off' : 'lands'}`, reach: R0 * (name === 'start' ? 2.6 : 2.0), high: R0 * (name === 'start' ? 2.2 : 1.5), low: R0 * 0.12, air: false, frames: F };
  }
  if (name === 'climb' || name === 'cling') { // on a trunk that stands to its right in the picture
    const up = name === 'climb' ? v || 2.3 : 0, F = one((t, c, dt) => { c.steep = true; c.p[PITCH] = Math.PI / 2; c.p[ROLL] = num && !up ? v : 0; c.pace = up; c.put(0, 0.15 + up * Math.max(0, t), 0); c.live(dt, up ? 0.2 : 0.6); return { own: true, air: true }; }, up ? 0.35 : 0.02, { warm: 2 }); for (const f of F) f.y = 0; return { ...cell, title: `${kind} ${what}`, frames: F, ...still, hang: true, low: R * 0.1, high: R * (up ? 2.4 : 1), reach: R * (up ? 1 : 0.9) };
  }
  if (name === 'swim') return { ...cell, title: `${kind} swims ${v} m/s`, frames: one((t, c) => { c.afloat = true; c.pace = v; }, 1.2), ...still, low: R * 0.2 };
  if (name === 'turn') { const F = one((t, c, dt) => { c.turn(c.yaw + 1, v, dt); }, 1.5); return { ...cell, title: `${kind} turns ${v} rad/s`, note: report(F), frames: F, trail: false }; }
  const F = one((t, c) => { c.pace = v; }, bird ? 2 : 1.6), T = 1 / F[0].rate;
  return { ...cell, title: `${kind} ${name} ${v} m/s`, note: report(F), frames: F, to: Math.min(F.length - 1, Math.round(T * 120)), loop: true, beat: 0.1 };
}
const REACH = { giraffe: 5.2, camel: 3.4, rhino: 3.9, ostrich: 2.9, grevy: 3.5, zebra: 3.1, deer: 3.2, lion: 3.4, polar: 2.9, cow: 3.3, bear: 2.3, kangaroo: 2.6, gorilla: 2, pony: 2.5, chimp: 1.4, wolf: 2, dog: 2, goat: 1.7, flamingo: 1.6, pig: 1.7, macaque: 0.95, otter: 1.8, beaver: 1.3, penguin: 0.85, chicken: 0.7, swan: 1.8, seal: 2.4 };
const HIGH = { giraffe: 0.95, camel: 0.72, ostrich: 0.88, flamingo: 0.9, penguin: 0.86, chicken: 0.72, grevy: 0.76, zebra: 0.78, deer: 0.9, pony: 0.8, gorilla: 0.9, chimp: 0.85, macaque: 0.85, rhino: 0.5, lion: 0.55, kangaroo: 0.68 };
export const posture = (A, a) => { const [name, at = 0] = a.split('+'), act = name.replace('-', ''); return (t, q) => ({ ...(q ? ((q.rests = ['sleep', 'side', 'curl'].includes(act)), {}) : {}), want: isBird(A.name) ? perch(birdAct(A.way, act, A.name), A.name, 40 + +at + t, A.bones, 1, A.name === 'swan') : stance(A.way, act, A.bones, 40 + +at + t, A.sits, name.endsWith('-') ? -1 : 1) }); };
export function rows(spec, n) {
  const [kind, what] = spec.split(':'); if (kind.split('#')[0] in CITY) return town(kind, what, n);
  const A = animal(kind), reach = REACH[kind], high = reach * (HIGH[kind] ?? 0.62), low = reach * 0.06, cell = { n, reach, high, low, names: isBird(kind) ? ['R', 'L'] : undefined };
  const [name, num] = what.split('@'), v = +num;
  if (kind === 'seal') { const dry = name === 'dry' || name === 'rests', still = { trail: false, bars: false, dots: false }; return { ...cell, ...still, title: `seal ${name} ${num ?? ''}`, high: reach * 0.3, low: reach * 0.3, air: !dry, frames: quad(A, (t) => ({ v: dry ? 0 : v || 1.7, dry, rests: name === 'rests', spin: name === 'turn' ? 1 : 0 }), dry ? 3 : 1.1) }; }
  if (what[0] === '*') { const want = Object.fromEntries(what.slice(1).split(',').map((e) => { const [k, w] = e.split('='); return [k, +w]; })); return { ...cell, title: `${kind} ${what.slice(1)}`, frames: quad(A, () => ({ want }), 0.02, { warm: 6 }).slice(0, 1), n: 2, trail: false, bars: false, dots: false }; }
  if (what[0] === '=') { const acts = what.slice(1).split(','), F = acts.map((a, i) => ({ ...quad(A, posture(A, a), 0.02, { warm: 6 })[0], t: i, say: a })); return { ...cell, title: `${kind} postures`, frames: F, n: Math.max(4, F.length), trail: false, bars: false, dots: false }; }
  if (what[0] === '!') { // how it answers someone who says hello, from the front as well
    const h = what.slice(1) || KINDS[kind].hello, T = LONG[h] ?? 2.4, base = posture(A, 'stand'), F = quad(A, (t, q) => { const k = t / T, o = base(t); if (isBird(A.name)) return { want: k > 0 && k < 1 ? { ...o.want, dip: 0, ...salute(h, k, t, kind) } : o.want }; q.rate = k > 0 && k < 1 ? 9 : 4; if (k <= 0 || k >= 1) return { want: o.want }; const g = greet(h, k, t), w = { ...o.want, dip: 0 }; for (const n in g) w[n] = n === 'neck' || n === 'head' ? (w[n] ?? 0) + g[n] : g[n]; return { want: w }; }, T + 0.4, { warm: 4 });
    return { ...cell, title: `${kind}: ${h}, ${T} s`, frames: F, trail: false, bars: false, dots: false };
  }
  if (what[0] === '~') { const act = what.slice(1).split('@')[0], T = +(what.split('@')[1] ?? 2), F = quad(A, posture(A, act), T, { warm: 5 }); return { ...cell, title: `${kind} ${act}, ${T} s`, frames: F, trail: false, bars: false, dots: false }; }
  if (what[0] === '>') { const back = what.endsWith('<'), act = what.slice(1).replace('<', ''), T = 3.2, W = posture(A, act), F = quad(A, (t, q) => ((back ? t < 0 : t > 0) ? W(t, q) : { want: {} }), T, { warm: 5 }); return { ...cell, title: `${kind} ${back ? 'gets up from' : 'goes to'} ${act}`, frames: F, trail: false, bars: false, dots: false }; }
  if (name === 'swim' && KINDS[kind].float !== undefined) { const w = KINDS[kind].float, F = quad(A, (t, q) => { q.afloat = true; return { v, want: { neck: 0.25, head: 0.12, dip: 0 } }; }, 2.4); for (const f of F) { f.feet = []; f.water = w; } return { ...cell, title: `${kind} swims ${v} m/s, water ${w} m above its feet`, frames: F, trail: false, bars: false, dots: false, low: reach * 0.25, ground: w }; }
  if (name === 'turn') { const F = quad(A, () => ({ spin: v }), 3 / Math.max(1, v)); return { ...cell, title: `${kind} turns ${v} rad/s`, note: report(F), frames: F, trail: false }; }
  const F = quad(A, () => ({ v, want: isBird(A.name) ? {} : going(A.way, v > 2) }), 3), T = 1 / F[0].rate;
  return { ...cell, title: `${kind} ${name} ${v} m/s`, note: report(F), frames: F, to: Math.min(F.length - 1, Math.round(T * 120)), loop: true, beat: 0.1 };
}
if (process.argv[1]?.endsWith('creatures.mjs')) {
  const arg = process.argv.slice(2), opt = (k, d) => { const i = arg.indexOf(`--${k}`); return i < 0 ? d : +arg.splice(i, 2)[1]; }, n = opt('n', 8), w = opt('w', 1400), [out, ...specs] = arg;
  sheet(out, specs.map((s) => rows(s, n)), w);
}
