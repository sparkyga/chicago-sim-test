// What tests/tools/creatures.mjs draws, and the numbers the suite `gaits` checks.
import { KINDS } from '../../src/landmarks/zoo/kinds';
import { boned } from '../../src/landmarks/zoo/parts';
import { mannerOf } from '../../src/landmarks/zoo/manners';
import { stance } from '../../src/landmarks/zoo/stances';
import { Quad } from '../../src/anim/quad';
import { sheet, steps } from './strips.mjs';

const made = {};
export function animal(kind, look = 0) {
  const b = (made[`${kind}${look}`] ??= KINDS[kind].look[look]());
  return { model: b.model, bones: boned(b), way: KINDS[kind].way, name: kind };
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
  const k = A.bones, q = new Quad(k, mannerOf(A.name, k.hip[1])), F = [];
  let x = 0, z = 0, a = 0;
  q.want = plan(-warm, q).want ?? {}; q.place(x, ground(x, z), z, a, ground);
  for (let i = -Math.round(warm / dt); i <= seconds / dt; i++) {
    const t = i * dt, o = plan(t, q), v = o.v ?? 0; if (o.want) q.want = o.want;
    a += (o.spin ?? 0) * dt; x += Math.cos(a) * v * dt; z -= Math.sin(a) * v * dt;
    q.update(dt, x, ground(x, z), z, a, ground);
    if (i < 0) continue;
    const P = q.P, S = q.S, y = ground(x, z), s = k.soles, at = (i) => { const l = k.legs[i], c = P.at(l.j[4], ...s[i]); return [c.x + x, c.y + y, c.z + z, !!S.down[i]]; }, h = P.at(k.head, ...k.mouth), head = [h.x + x, h.y + y, h.z + z], b = P.at(k.body, ...k.hip), hip = [b.x + x, b.y + y, b.z + z], c = P.at(k.chest, ...k.sho), sho = [c.x + x, c.y + y, c.z + z];
    F.push({ t, x, y, z, a, feet: [0, 1, 2, 3].map(at), marks: [head, hip, sho], skin: skin(A.model, P, x, y, z), rate: S.rate, say: o.say });
  }
  return F;
}
export const report = (F) => { const s = steps(F), f = (v) => (v === null ? '-' : (v * 100).toFixed(1)); return `slide ${f(s.slide)} cm (worst ${f(s.worst)}), on the ground ${s.share.map((v) => Math.round(v * 100)).join('/')} %, ${F[0].rate.toFixed(2)} strides/s, order ${s.lands.slice(0, 4).map((e) => ['RF', 'LF', 'RH', 'LH'][e[1]]).join(' ')}`; };

const REACH = { giraffe: 5.2, camel: 3.4, rhino: 3.9, ostrich: 2.9, grevy: 3.5, zebra: 3.1, deer: 3.2, lion: 3.4, polar: 2.9, cow: 3.3, bear: 2.3, kangaroo: 2.6, gorilla: 2, pony: 2.5, chimp: 1.4, wolf: 2, dog: 2, goat: 1.7, flamingo: 1.6, pig: 1.7, macaque: 0.95, otter: 1.8, beaver: 1.3, penguin: 0.85, chicken: 0.7, swan: 1.8, seal: 2.4 };
const HIGH = { giraffe: 0.95, camel: 0.72, ostrich: 0.88, flamingo: 0.9, penguin: 0.86, chicken: 0.72, grevy: 0.76, zebra: 0.78, deer: 0.9, pony: 0.8, gorilla: 0.9, chimp: 0.85, macaque: 0.85, rhino: 0.5, lion: 0.55, kangaroo: 0.68 };
export function rows(spec, n) {
  const [kind, what] = spec.split(':'), A = animal(kind), reach = REACH[kind], high = reach * (HIGH[kind] ?? 0.62), low = reach * 0.06, cell = { n, reach, high, low };
  const [name, num] = what.split('@'), v = +num;
  if (what[0] === '=') { const acts = what.slice(1).split(','), F = acts.map((a, i) => ({ ...quad(A, () => ({ want: stance(A.way, a, A.bones) }), 0.02, { warm: 6 })[0], t: i, say: a })); return { ...cell, title: `${kind} postures`, frames: F, n: Math.max(4, F.length), trail: false, bars: false, dots: false }; }
  if (what[0] === '>') { const back = what.endsWith('<'), act = what.slice(1).replace('<', ''), T = 3.2, W = stance(A.way, act, A.bones), F = quad(A, (t) => ({ want: (back ? t < 0 : t > 0) ? W : {} }), T, { warm: 5 }); return { ...cell, title: `${kind} ${back ? 'gets up from' : 'goes to'} ${act}`, frames: F, trail: false, bars: false, dots: false }; }
  if (name === 'turn') { const F = quad(A, () => ({ spin: v }), 3 / Math.max(1, v)); return { ...cell, title: `${kind} turns ${v} rad/s`, note: report(F), frames: F, trail: false }; }
  const F = quad(A, () => ({ v }), 3), T = 1 / F[0].rate;
  return { ...cell, title: `${kind} ${name} ${v} m/s`, note: report(F), frames: F, to: Math.min(F.length - 1, Math.round(T * 120)), loop: true, beat: 0.1 };
}
if (process.argv[1]?.endsWith('creatures.mjs')) {
  const arg = process.argv.slice(2), opt = (k, d) => { const i = arg.indexOf(`--${k}`); return i < 0 ? d : +arg.splice(i, 2)[1]; }, n = opt('n', 8), w = opt('w', 1400), [out, ...specs] = arg;
  if (process.env.DBG) for (const kind of [process.env.DBG]) {
    const A = animal(kind), q = new Quad(A.bones, mannerOf(kind, A.bones.hip[1])); q.place(0, 0, 0, 0);
    for (let i = 0; i < 50; i++) q.update(1 / 60, 0, 0, 0, 0);
    for (const i of [0, 2]) { const l = A.bones.legs[i], f = (p) => p.map((v) => v.toFixed(2)).join(','); console.log('rest', l.p.map(f).join('  ')); console.log('now ', l.p.map((p, n) => { if (l.j[n] < 0) return '-'; const c = q.P.at(l.j[n], ...p); return f([c.x, c.y, c.z]); }).join('  ')); }
  }
  sheet(out, specs.map((s) => rows(s, n)), w);
}
