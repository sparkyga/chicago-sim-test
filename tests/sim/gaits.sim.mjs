// How animals move: a foot that carries weight stays where it is, feet land in the order of their kind, joints bend the right way, and nothing goes through the ground.
import { dice, suite } from './boot.mjs'; // first: it brings the pretend browser
import { manner, Quad } from '../../src/anim/quad';
import { FRAMES, LOOKS } from '../../src/landmarks/animals/kinds';
import { lookOf } from '../../src/landmarks/animals/looks';
import { Billy } from '../../src/landmarks/hunt/billy';
import { stride, isBird } from '../../src/landmarks/zoo/body';
import * as Z from '../../src/landmarks/zoo/beasts';
import { KINDS } from '../../src/landmarks/zoo/kinds';
import { MANNERS } from '../../src/landmarks/zoo/manners';
import { REST } from '../../src/landmarks/zoo/life';
import { freeze, Herd } from '../../src/landmarks/zoo/rig';
import { going } from '../../src/landmarks/zoo/stances';
import { animal, local, posture, quad, rows } from './creatures.mjs';
import { steps } from './strips.mjs';

Math.random = dice(+(process.env.SEED ?? 1)); // the same steps every time; other seeds must do as well
const t = suite('gaits'), G = 9.81, frac = (v) => ((v % 1) + 1) % 1, near = (a, b, e) => Math.abs(frac(a - b + 0.5) - 0.5) <= e;
const LOW = { pigeon: 0.33, sparrow: 0.11, cardinal: 0.15, gull: 0.56, goose: 0.78, mallard: 0.46 }; // half a span
const zoo = Object.keys(KINDS).filter((k) => k !== 'seal' && k !== 'swan'), four = zoo.filter((k) => !isBird(k)), wrong = {}, note = (k, w) => { (wrong[k] ??= []).push(w); }, clear = () => { for (const k in wrong) delete wrong[k]; }, told = () => Object.entries(wrong).map(([k, l]) => `\n     ${k}: ${l.slice(0, 3).join('; ')}${l.length > 3 ? ` and ${l.length - 3} more` : ''}`).join('');
const none = () => !Object.keys(wrong).length;

/** When the feet land within a stride that begins with the left hind foot: right fore, left fore, right hind. Averaged over all whole strides. */
function rhythm(lands, hop) {
  const L = lands.filter((e) => e[1] === 3).map((e) => e[0]), sum = [[0, 0], [0, 0], [0, 0]]; let n = 0;
  for (let i = 0; i + 1 < L.length; i++) { const T = L[i + 1] - L[i], at = [0, 1, 2].map((f) => lands.filter((e) => e[1] === f && e[0] >= L[i] - 0.25 * T && e[0] < L[i] + 0.75 * T).map((e) => (e[0] - L[i]) / T)); if (at.some((q, f) => q.length !== 1 && !(hop && f < 2))) continue; n++; at.forEach(([q = 0], f) => { sum[f][0] += Math.cos(q * 6.28319); sum[f][1] += Math.sin(q * 6.28319); }); }
  return n ? sum.map(([c, s]) => frac(Math.atan2(s, c) / 6.28319)) : null;
}
/** Does that belong to the gait? */
const GAITS = {
  walk: ([rf, lf, rh], m) => near(rh, 0.5, 0.05) && near(lf, m.lag ?? 0.22, 0.06) && near(rf, lf + 0.5, 0.05),
  trot: ([rf, lf, rh], m) => near(rh, 0.5, 0.05) && ((m.lag ?? 0.22) < 0.14 ? near(lf, 0, 0.07) && near(rf, 0.5, 0.07) : near(lf, 0.5, 0.07) && near(rf, 0, 0.07)), // whoever ambles goes on to pace
  gallop: ([rf, lf, rh]) => rh > 0.05 && rh < 0.2 && lf > 0.35 && rf > 0.35 && lf < 0.7 && rf < 0.7 && !near(rf, lf, 0.06),
  bound: ([rf, lf, rh]) => near(rh, 0, 0.06) && near(rf, lf, 0.14) && lf > 0.3 && lf < 0.6,
  hop: ([, , rh]) => near(rh, 0, 0.04),
};
/** Elbow and hock point back, stifle and wrist forward, in every leg and at every moment. */
function bends(P, k, T, who) {
  for (const l of k.legs) {
    const p = l.j.map((j, i) => { if (j < 0) return null; const q = P.at(j, ...l.p[i]); return [q.x, q.y]; }), off = (a, b, c) => { if (!a || !b || !c) return 0; const ex = c[0] - a[0], ey = c[1] - a[1], u = ((b[0] - a[0]) * ex + (b[1] - a[1]) * ey) / (ex * ex + ey * ey || 1); return ((b[0] - a[0] - ex * u) * -ey + (b[1] - a[1] - ey * u) * ex) / (Math.hypot(ex, ey) || 1) / T; }; // forward of the line that runs down
    const knee = off(p[1], p[2], p[3] ?? p[4]), low = p[3] ? off(p[2], p[3], p[4]) : 0;
    if (l.fore ? knee > 0.03 : knee < -0.03) note(who, `${l.fore ? 'elbow' : 'knee'} bent the wrong way (${knee.toFixed(2)})`);
    if (l.fore ? low < -0.05 : low > 0.03) note(who, `${l.fore ? 'wrist' : 'hock'} bent the wrong way (${low.toFixed(2)})`);
  }
}
/** How long a leg is now, as a share of its bones. */
const stretch = (P, l) => { const d = (i, j) => Math.hypot(...[0, 1, 2].map((e) => l.p[i][e] - l.p[j][e])), A = P.at(l.j[1], ...l.p[1]), a = [A.x, A.y, A.z], B = P.at(l.j[4], ...l.p[4]); return Math.hypot(B.x - a[0], B.y - a[1], B.z - a[2]) / (P.size * (d(1, 2) + d(2, 3) + d(3, 4))); };
/** Lowest point of the skin, or of the head alone. The beard of a goat and the mane of a lion give way to the ground. */
const lowest = (f, A, head, ears) => { const { pos } = f.skin(); let y = 1e9; const m = A?.model, b = A?.bones; for (let i = 0; i * 3 < pos.length; i++) { const j = m?.rig[i * 3]; if (m && (m.col[i * 4 + 3] === 7 || (ears && (b.ears.includes(j) || b.ears.includes(m.rig[i * 3 + 1]))))) continue; if (head && j !== b.head && j !== b.jaw) continue; y = Math.min(y, pos[i * 3 + 1]); } return y; };

// ---------------------------------------------------------------- all gaits --
const T0 = performance.now(); let runs = 0, worst = 0, whose = '', strain = 0, tight = '';
/** One gait of one animal: slide, order, joints, and the lowest point of its skin. */
function judge(who, gait, F, m, T, limits = {}) {
  const s = steps(F); runs++;
  if (s.worst === null || s.stances < 4) { note(who, `${gait}: no whole step`); return; }
  if (s.worst > worst) { worst = s.worst; whose = `${who}, ${gait}`; }
  if (s.worst > 0.005) note(who, `${gait}: a foot slides ${(s.worst * 100).toFixed(1)} cm`);
  if (F[0].feet.length === 4) { const r = rhythm(s.lands, gait === 'hop'); if (!r || !GAITS[gait](r, m)) note(who, `${gait}: feet land at ${r?.map((v) => v.toFixed(2)).join(' ')}`); } else if (s.lands.some((e, i) => i && limits.turns !== false && e[1] === s.lands[i - 1][1])) note(who, `${gait}: twice the same foot`);
  if (gait === 'walk' && s.share.some((v) => v < 0.48)) note(who, `walk: a foot is down only ${Math.round(Math.min(...s.share) * 100)} % of the time`);
  if (gait === 'gallop' && s.share.some((v) => v > 0.45)) note(who, 'gallop: never leaves the ground');
  for (let i = 0; i < F.length; i += Math.ceil(F.length / 7)) { const y = lowest(F[i]); if (y < -0.02 * T - 0.004) { note(who, `${gait}: ${(-y * 100).toFixed(1)} cm under the ground`); break; } }
}
for (const k of zoo) {
  const A = animal(k), b = A.bones, T = b.hip[1], g = Math.sqrt(G * T), m = MANNERS[k] ?? {}, bird = isBird(k), roo = k === 'kangaroo', low = k === 'otter' || k === 'beaver';
  const at = bird ? { walk: KINDS[k].speed } : roo ? { bound: 0.5, hop: 2.9 } : k === 'otter' ? { walk: 0.5, bound: 1.2 } : { walk: Math.min(KINDS[k].speed, 0.62 * g), ...(low || A.way === 'ape' ? {} : { trot: 1.05 * g, gallop: 2.1 * g }) };
  for (const [gait, v] of Object.entries(at)) {
    let n = 0; const F = quad(A, (_t, q) => { if (!bird && _t > 0 && n++ % 9 === 0) { bends(q.P, b, T, k); if (!roo && q.strain / T > strain) { strain = q.strain / T; tight = `${k}, ${gait}`; } } return { v, want: bird ? {} : going(A.way, v > 2) }; }, Math.max(1.6, 7 / Math.max(1, (2 * v) / (2.4 * T)))); judge(k, gait, F, m, T);
  }
}
const TOWN = { cat: { walk: 0.38 }, pigeon: { walk: 0.45 }, gull: { walk: 0.38 }, goose: { walk: 0.42 }, mallard: { walk: 0.35 }, squirrel: { bound: 3.4 }, rabbit: { bound: 7 }, rat: { trot: 0.6, bound: 2.6 }, coyote: { walk: 1.2, trot: 2.6, gallop: 6 }, labrador: { walk: 1.2, trot: 2.4, gallop: 5.5 }, shepherd: { walk: 1.2, trot: 2.4, gallop: 5.5 }, beagle: { walk: 0.9, trot: 1.9, gallop: 4.5 }, terrier: { walk: 0.8, trot: 1.6, gallop: 4 } };
for (const [k, at] of Object.entries(TOWN)) for (const [gait, v] of Object.entries(at)) { const F = local(k, (_t, c) => { c.pace = v; }, 2.2, { warm: 2 }); judge(k, gait, F, { lag: 0.18 }, 0.3); }
t.ok(none() && runs > 70, `${zoo.length + Object.keys(TOWN).length} kinds in ${runs} gaits: feet land in the right order and stay where they are, joints bend the right way, nothing sinks in (worst slide ${(worst * 1000).toFixed(2)} mm: ${whose}; ${((performance.now() - T0) / 1000).toFixed(0)} s)${told()}`);
t.ok(strain < 0.02, `no leg has to stretch to hold its foot (at most ${(strain * 100).toFixed(1)} % of the height of the hips: ${tight})`);
clear();

// ----------------------------------------------------------- steps a second --
// As many as real animals of that weight take at the speeds they like to trot and gallop at, for those who run in the game (weight in kilograms).
// The curves are those of Heglund and Taylor 1988. Their powers of the weight (about 0.2 and -0.15) were looked up, the factors are from memory: this guards what was tuned by them and proves no more.
{
  let off = 0, whom = '';
  for (const [k, kg] of Object.entries({ coyote: 13, labrador: 30, shepherd: 33, beagle: 11, terrier: 7, squirrel: 0.4, rabbit: 1.2, rat: 0.3 })) for (const [gait, v, real] of [['trot', 1.09 * kg ** 0.222, 3.35 * kg ** -0.13], ['gallop', 2.78 * kg ** 0.176, 4.44 * kg ** -0.156]]) {
    const L = steps(local(k, (_t, c) => { c.pace = v; }, 2.2, { warm: 2 })).lands.filter((e) => e[1] === 3).map((e) => e[0]), rate = (L.length - 1) / (L[L.length - 1] - L[0]), d = rate / real - 1; // counted as the left hind foot lands
    if (!(Math.abs(d) < 0.1)) note(k, `${gait} at ${v.toFixed(1)} m/s: ${rate.toFixed(2)} strides a second, real ones ${real.toFixed(2)}`); if (Math.abs(d) > Math.abs(off)) { off = d; whom = `${k}, ${gait}`; }
  }
  t.ok(none(), `at a trot and a gallop they take as many steps as real animals of their weight (at most ${(off * 100).toFixed(0)} % off: ${whom})${told()}`);
  clear();
}

// ---------------------------------------------------- standing, resting, rising --
{
  let n = 0;
  for (const k of [...zoo, 'swan']) {
    const A = animal(k), b = A.bones, T = Math.max(0.12, b.hip[1]), acts = new Set([...KINDS[k].acts.map(([a]) => a), 'stand', 'sleep', ...(REST[k]?.[0] ? ['side', 'side-'] : []), ...(REST[k]?.[1] ? ['curl', 'curl-'] : [])]);
    for (const a of acts) for (const at of [0, 2.7]) {
      const f = quad(A, posture(A, `${a}+${at}`), 0.02, { warm: 6 })[0], y = lowest(f, A, false, a.startsWith('side')); n++; // an ear that is lain on folds
      if (!f.marks.flat().every(Number.isFinite)) note(k, `${a}: nowhere`);
      if (k !== 'swan' && y < -0.035 * T - 0.004) note(k, `${a}: ${(-y * 100).toFixed(1)} cm in the ground`);
      if (a === 'graze' && KINDS[k].way === 'grazer') { const h = lowest(f, A, true); if (h > 0.05 * T + 0.01) note(k, `grazes ${(h * 100).toFixed(0)} cm above the grass`); }
      if (a === 'graze' && KINDS[k].way === 'strider' && f.marks[0][1] > 0.16 * T) note(k, `pecks ${(f.marks[0][1] * 100).toFixed(0)} cm above the ground`);
    }
  }
  t.ok(none(), `${n} postures: nobody lies in the ground, and whoever grazes reaches the grass${told()}`);
  clear(); n = 0;
  for (const k of four) for (const a of ['lie', 'sit', 'chew'].filter((q) => KINDS[k].acts.some(([e]) => e === q))) {
    const A = animal(k), T = A.bones.hip[1], W = posture(A, a), F = quad(A, (s, q) => ((s > 0 && s < 5) ? W(s, q) : { want: {} }), 10, { warm: 1, dt: 1 / 60 }); n++;
    for (let i = 0; i < F.length; i += 12) { const y = lowest(F[i], A); if (y < -0.05 * T - 0.004) { note(k, `${(-y * 100).toFixed(1)} cm in the ground ${(F[i].t).toFixed(1)} s after it began to ${a}`); break; } }
    const e = F.at(-1).marks, h = e[1][1]; if (Math.abs(h - A.bones.hip[1]) > 0.06 * T) note(k, `is not up again after ${a}: hips at ${h.toFixed(2)} m of ${A.bones.hip[1].toFixed(2)}`);
  }
  t.ok(none(), `${n} times down and up again, never through the ground${told()}`);
  clear(); n = 0;
  // Over on one side and up again: the legs come out of the flank, nothing jumps, and it lies as flat as it is wide.
  for (const k of ['labrador', 'terrier', 'cat', ...four.filter((k) => ['lion', 'wolf', 'pig', 'pony', 'bear'].includes(k))]) for (const paw of [1, -1]) {
    const A = LOOKS[k] === undefined ? animal(k) : null, b = A?.bones ?? lookOf(LOOKS[k]).bones, T = b.hip[1], F = A ? quad(A, (s, q) => (s > 0 && s < 7 ? posture(A, paw > 0 ? 'side' : 'side-')(s, q) : { want: {} }), 13, { warm: 1, dt: 1 / 60 }) : local(k, (s, c) => { c.mood = s > 0 && s < 7 ? 'side' : 'stand'; c.paw = paw; }, 13, { warm: 1, dt: 1 / 60 }); n++;
    let was = null; for (let i = 0; i < F.length; i += 1) { const m = F[i].marks[1]; if (was && Math.hypot(m[0] - was[0], m[1] - was[1], m[2] - was[2]) * 60 > 3.2 * T + 0.3) { note(k, `its hips jump ${F[i].t.toFixed(1)} s after it began`); break; } was = m; }
    const y = F.filter((_, i) => i % 15 === 0).map((f) => [lowest(f, A, false, true), f.t]).sort((a, b) => a[0] - b[0])[0]; if (y[0] < -0.09 * T - 0.006) note(k, `${(-y[0] * 100).toFixed(1)} cm in the ground after ${y[1].toFixed(1)} s`);
    const h = F[Math.floor(F.length * 0.52)].marks[1][1], e = F.at(-1).marks[1][1]; if (h > 0.55 * T) note(k, `lies on its side with its hips ${h.toFixed(2)} m up`); if (Math.abs(e - T) > 0.06 * T) note(k, `is not up again: hips at ${e.toFixed(2)} of ${T.toFixed(2)} m`);
  }
  t.ok(none(), `${n} times over on one side and up again${told()}`);
  clear();
}

// ------------------------------------------------------------ up in the air and down --
{
  let deep = 0, who = '', jump = 0; const down = (k, what, y, t) => { if (-y > deep) { deep = -y; who = `${k}, ${what} at ${t.toFixed(2)} s`; } };
  for (const k of ['pigeon', 'sparrow', 'cardinal', 'gull', 'goose', 'mallard']) {
    for (const what of ['start', 'land']) { const F = rows(`${k}:${what}`, 8).frames; F.forEach((f, i) => { if (i % 4 === 0) { const y = lowest(f); if (y < -0.012 - 0.03 * LOW[k]) note(k, `${what}s ${(-y * 100).toFixed(1)} cm in the ground at ${f.t.toFixed(2)} s`); down(k, what, y, f.t); } }); const g = F.findIndex((f) => f.y > 0.002); if (what === 'start') jump = Math.max(jump, Math.hypot(F[g + 4].x - F[g].x, F[g + 4].y - F[g].y) * 30); }
    for (const a of ['stand', 'alert', 'call', 'preen', 'sleep', 'peck']) { const y = lowest(rows(`${k}:=${a}`, 1).frames[0]); if (y < -0.012 - 0.03 * LOW[k]) note(k, `${a}: ${(-y * 100).toFixed(1)} cm in the ground`); down(k, a, y, 0); }
  }
  t.ok(none() && jump < 4.5, `six kinds of birds stand, take off and land with tail and wings above the ground (${(deep * 100).toFixed(1)} cm in it at most: ${who}), and jump off at ${jump.toFixed(1)} m/s at most${told()}`); clear();
}

// ------------------------------------------------------- from a stand to a run and back --
{
  let far = 0, at = '', slip = 0;
  for (const [k, top] of [['labrador', 4.5], ['terrier', 3.6], ['coyote', 6]]) for (let r = 0; r < 4; r++) {
    let v = 0, was = null; const F = local(k, (s, c) => { const S = c.body.S, to = s < 0 ? 0 : s < 1.2 ? 1.2 : s < 2.4 ? top : s < 3.2 ? 1.5 : 0; v += Math.max(-9 / 120, Math.min(6 / 120, to - v)); c.pace = v; for (let i = 0; i < 4; i++) { const b = -S.ahead[i] / c.body.tall; if (s > 0 && b > far) { far = b; at = `${k} at ${v.toFixed(1)} m/s`; } if (s > -1 && was && was.d[i] && S.down[i]) slip = Math.max(slip, Math.hypot(S.x[i] - was.x[i], S.z[i] - was.z[i])); } was = { x: [...S.x], z: [...S.z], d: [...S.down] }; }, 4.5); if (F.at(-1).feet.some((f) => !f[3])) note(k, 'has a foot in the air a second after it stopped');
  }
  t.ok(far < 0.95 && slip < 1e-6 && none(), `walk, sprint and stop: no foot stays farther behind than ${far.toFixed(2)} of the height of the hips (${at}), and none slips${told()}`); clear();
}

// ------------------------------------------------------------ up a curb and down --
{
  let far = 0, at = '', off = 0, short = 0, all = 0; const H = 1 / 60, high = 0.16, ground = (x) => (x > 1.5 && x < 3.5 ? high : 0);
  for (const [k, v] of [['terrier', 1.2], ['beagle', 1.3], ['labrador', 1.3], ['labrador', 2.6], ['coyote', 2.6]]) for (let r = 0; r < 4; r++) {
    const q = new Quad(lookOf(LOOKS[k]).bones, manner(FRAMES[k].how)); let x = 0, y = 0; q.place(0, 0, 0, 0, ground);
    for (let i = 0; x < 5.5; i++) {
      x += v * H; y += (ground(x) - y) * (1 - Math.exp(-18 * H)); q.update(H, x, y, 0, 0, ground); if (i < 20) continue; all++; if (q.strain > 0.05 * q.tall) short++;
      for (const l of q.k.legs) { const e = stretch(q.P, l); if (e > far) { far = e; at = k; } }
      for (let i = 0; i < 4; i++) if (q.S.down[i]) off = Math.max(off, Math.abs(q.S.y[i] - ground(q.S.x[i])));
    }
  }
  t.ok(far < 1.08 && off < 1e-6 && short < 0.02 * all, `up a curb of 16 cm and down again: feet land on the stone or on the street, no leg is longer than ${(far * 100).toFixed(0)} % of itself (${at}), one hangs in the air for ${((100 * short) / all).toFixed(1)} % of the time`);
}

// ------------------------------------------------------------------ the pigeon --
{
  const F = local('pigeon', (_t, c) => { c.pace = 0.45; }, 3, { warm: 2 }), v = []; for (let i = 1; i < F.length; i++) v.push((Math.hypot(F[i].marks[0][0] - F[i - 1].marks[0][0], F[i].marks[0][2] - F[i - 1].marks[0][2]) * 120) / 0.45);
  const held = v.filter((q) => q < 0.2).length / v.length, most = Math.max(...v), s = steps(F); let thrusts = 0; for (let i = 1; i < v.length; i++) if (v[i] > 1 && v[i - 1] <= 1) thrusts++;
  t.ok(held > 0.35 && most > 1.7 && Math.abs(thrusts - s.lands.length) <= 1, `a pigeon holds its head still for ${Math.round(held * 100)} % of its walk, thrusts it forward ${thrusts} times in ${s.lands.length} steps, up to ${most.toFixed(1)} times as fast as it goes`);
}

// ------------------------------------------------------------ goat and carousel --
{
  const b = new Billy(), q = b.quad, H = 1 / 60, long = (l) => { const d = (i, j) => Math.hypot(...[0, 1, 2].map((e) => l.p[i][e] - l.p[j][e])); return (d(1, 2) + d(2, 3) + d(3, 4)) * q.P.size; }; let x = 0, y = 0, vy = 0, far = 0, when = '', wild = false;
  for (let i = 0; i < 420; i++) {
    const s = i * H, v = Math.min(14, 4 + s * 4); if (i === 200 || i === 330) vy = 8; if (y > 0 || vy > 0) { y += vy * H; vy -= 14 * H; if (y <= 0) { y = 0; vy = 0; } }
    x += v * H; q.aloft = y > 0; q.climb = vy; b.update(H, x, y, 0, 0, () => 0, {}, true);
    if (i > 30) for (const l of q.k.legs) { const A = q.P.at(l.j[1], ...l.p[1]), a = [A.x, A.y, A.z], B = q.P.at(l.j[4], ...l.p[4]), e = Math.hypot(B.x - a[0], B.y - a[1], B.z - a[2]) / long(l); if (e > far) { far = e; when = `${s.toFixed(2)} s`; } }
    if (!Object.values(b.seat()).every((e) => Math.abs(e) < 1)) wild = true;
  }
  t.ok(far < 1.03 && !wild, `the goat runs, jumps and lands without a leg longer than it is (${(far * 100).toFixed(0)} % at ${when}), and the saddle stays under its rider`);
  const c = stride('zebra', Z.zebra(0.6), 8, 0.3), h = new Herd([freeze(c.beast, 1)], [0, 0, 0], 3), B = h.beasts[0]; B.x = 5; B.y = 1; B.a = Math.PI / 2; h.sync(); const D = h.data;
  t.ok(Math.abs(D[3] - 5) < 1e-6 && Math.abs(D[7] - 1) < 1e-6 && Math.abs(D[2] - 1) < 1e-6 && Math.abs(D[5] - 1) < 1e-6, 'a carved animal of the carousel has a place and shows');
}

// ---------------------------------------------------------------------- cost --
{
  const all = four.map((k) => { const A = animal(k); return { q: A.body.move(1), want: posture(A, 'stand')(0).want, v: KINDS[k].speed, x: 0 }; }); for (const a of all) a.q.place(0, 0, 0, 0, () => 0);
  const go = (n) => { for (let i = 0; i < n; i++) for (const a of all) { a.x += a.v / 60; a.q.want = a.want; a.q.update(1 / 60, a.x, 0, 0, 0, () => 0); } }; go(150); const c = process.cpuUsage(); go(600); const d = process.cpuUsage(c), us = (d.user + d.system) / 600 / all.length;
  t.ok(us < 120, `one walking animal takes ${us.toFixed(0)} microseconds a frame`);
}
t.done();
