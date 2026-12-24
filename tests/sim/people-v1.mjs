// The figures of People as their shader of V1 bends them, worked out here so that they can be drawn without a browser.
import * as THREE from 'three';
import { MODES, People } from '../../src/render/people';
import { hex } from './draw.mjs';

const mix = (a, b, k) => a + (b - a) * k, step = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, { sin, cos, abs, max, min } = Math;
/** Bend one corner. d = { mode, phase, speed }, t is the time in seconds. */
function bend(p, n, L, m, d, t) {
  const ph = d.phase * 6.2832, w = t + d.phase * 9, sd = L % 2 === 0 ? 1 : -1, z = d.speed, c = min(1, max(0, z));
  let hip = 0, knee = 0, sh = 0.05, up = 0.06, el = 0.12, over = 0, lean = 0, bob = 0, nod = 0, turn = 0;
  if (m === 'walk') { const run = step(2.2, 3.4, z), s = sin(ph) * sd; hip = s * mix(0.52, 0.85, run); knee = -max(0, -cos(ph) * sd) * mix(0.75, 1.5, run) - 0.05; sh = -s * mix(0.5, 0.9, run); el = mix(0.22, 1.35, run); lean = mix(0.03, 0.16, run); bob = -0.02 + 0.035 * abs(cos(ph)); }
  else if (m === 'sit') { hip = 1.5; knee = -1.5; sh = 0.55; el = 0.75; bob = -0.44; nod = 0.05 * sin(w * 0.6); }
  else if (m === 'cheer') { const j = abs(sin(w * 5)); sh = 2.75 + 0.25 * sin(w * 9 + sd); up = 0.35; el = 0.35 * j; bob = 0.1 * j; knee = -0.25 * (1 - j); hip = 0.13 * (1 - j); }
  else if (m === 'wave') { if (sd > 0) { sh = 0.35; up = 2.45 + 0.28 * sin(w * 7); el = 0.35; } }
  else if (m === 'clap') { sh = 0.95; up = -0.12 + 0.2 * abs(sin(w * 8)); el = 1.25; }
  else if (m === 'point') { if (sd > 0) { sh = 1.45; el = 0.05; } }
  else if (m === 'shout') { sh = 1.25; up = -0.1; el = 1.75; lean = 0.08 + 0.05 * sin(w * 3); }
  else if (m === 'work') { sh = 0.75 + 0.22 * sin(w * 4 + sd * 1.4); el = 0.95 + 0.2 * sin(w * 3.1); lean = 0.1; nod = -0.25; }
  else if (m === 'carry') { sh = 0.45; el = 1.25; }
  else if (m === 'phone') { if (sd > 0) { sh = 0.55; el = 1.75; } nod = -0.38; }
  else if (m === 'pitch') { const k = step(0, 0.45, c), r = step(0.55, 0.78, c); if (sd > 0) { sh = mix(0.6, -1, k) + r * 3.6; up = mix(0.1, 1.2, k) - 0.7 * r; el = mix(1.4, 1.2, k) - r; hip = -0.45 * r; knee = -0.3 * r; } else { sh = mix(0.6, 1.5, k) - r; el = 1.2 - 0.9 * k; hip = 1.35 * k * (1 - r) + 0.55 * r; knee = -1.5 * k * (1 - r) - 0.35 * r; } lean = -0.16 * k + 0.6 * r; bob = -0.1 * r; turn = -0.7 * k + 0.9 * r; }
  else if (m === 'bat') { turn = 1.35 - 2.5 * step(0, 1, c); sh = 1.15; up = sd > 0 ? 0.1 : -0.25; el = sd > 0 ? 1.1 - c * 0.8 : 0.55; hip = 0.22 * sd; knee = -0.35; bob = -0.05; }
  else if (m === 'lean') { lean = -0.05; sh = 0.3 + 0.02 * sin(w * 1.1); up = 0.02; el = 1.32 + 0.14 * sd; over = 1.2; hip = sd > 0 ? 0.2 : 0; nod = 0.05 * sin(w * 0.37); }
  else if (m === 'dance') { const b = sin(w * 6); sh = 0.9 + 0.7 * sin(w * 6 + sd * 1.57); el = 1.2; up = 0.25; hip = 0.12 * b * sd; knee = -0.25 - 0.2 * b * sd; bob = -0.05 + 0.04 * abs(b); turn = 0.25 * sin(w * 3); }
  else if (m === 'crouch') { hip = 1.75; knee = -2.2; bob = -0.38; lean = 0.35; sh = 0.95; el = 0.6; }
  else if (m === 'toss') { const k = step(0, 0.48, c), r = step(0.5, 0.7, c), e = step(0.82, 1, c); if (sd > 0) { sh = mix(mix(mix(0.55, -0.95, k), 1.45, r), 0.15, e); el = mix(0.75, 0.05, k); hip = -0.22 * r * (1 - e); } else { sh = 0.12 - 0.3 * r * (1 - e); hip = 0.36 * r * (1 - e); knee = -0.22 * r * (1 - e); } lean = 0.06 + 0.2 * r * (1 - e); nod = -0.08; }
  else { sh += 0.03 * sin(w * 1.1); lean = 0.012 * sin(w * 0.7); nod = 0.06 * sin(w * 0.37 + 2); turn = 0.1 * sin(w * 0.23); }
  const F = (o, a) => { const C = cos(a), S = sin(a), x = p[0] - o[0], y = p[1] - o[1]; p[0] = o[0] + x * C - y * S; p[1] = o[1] + x * S + y * C; [n[0], n[1]] = [n[0] * C - n[1] * S, n[0] * S + n[1] * C]; };
  const R = (o, a) => { const C = cos(a), S = sin(a), y = p[1] - o[1], q = p[2] - o[2]; p[1] = o[1] + y * C + q * S; p[2] = o[2] - y * S + q * C; [n[1], n[2]] = [n[1] * C + n[2] * S, -n[1] * S + n[2] * C]; };
  const Y = (o, a, k = 1) => { const C = cos(a), S = sin(a) * k, x = p[0] - o[0], q = p[2] - o[2]; p[0] = o[0] + x * C + q * S; p[2] = o[2] + q * C - x * S; [n[0], n[2]] = [n[0] * C + n[2] * S, n[2] * C - n[0] * S]; };
  if (L === 8 || L === 9) F([0, 0.48, p[2]], knee);
  if (L >= 6) F([0, 0.88, 0.075 * sd], hip);
  if (L === 4 || L === 5) { const e = [0, 1.12, 0.22 * sd]; F(e, el); if (over > 0) Y(e, over, sd); }
  if (L >= 2 && L <= 5) { F([0, 1.385, 0.2 * sd], sh); R([0, 1.385, 0.2 * sd], -up * sd); }
  if (L === 1) F([0, 1.5, 0], nod);
  if (L < 6) { F([0, 0.88, 0], -lean); Y([0, 0, 0], turn); }
  p[1] += bob;
}

let near = null;
/** Triangles and joints of someone in a mode. */
export function oldPerson(d, t, folk) {
  near ??= new People(1).root.children[0].geometry;
  const g = near, P = g.attributes.position, N = g.attributes.normal, K = g.attributes.pcol, LB = g.attributes.limb, O = g.attributes.opt, I = g.index, out = { V: [], N: [], C: [], both: [] }, X = [], M = [], colors = { 200: folk.skin, 201: folk.top, 202: folk.low, 203: folk.hair, 204: folk.accent };
  for (let i = 0; i < P.count; i++) { const p = [P.getX(i), P.getY(i), P.getZ(i)], n = [N.getX(i), N.getY(i), N.getZ(i)], o = O.getX(i); bend(p, n, LB.getX(i), d.mode, d, t); X.push(o && !(o & folk.wear) ? [0, 1, 0] : p); M.push(n); }
  for (let q = 0; q < I.count; q += 3) { for (let j = 0; j < 3; j++) { const i = I.getX(q + j), k = Math.round(K.getW(i) * 255); out.V.push(...X[i]); out.N.push(...M[i]); out.C.push(...(colors[k] !== undefined ? hex(colors[k]) : [K.getX(i) * 255, K.getY(i) * 255, K.getZ(i) * 255])); } out.both.push(0); }
  const at = (L, x, y, z) => { const p = [x, y, z]; bend(p, [0, 1, 0], L, d.mode, d, t); return p; }, J = { hips: at(0, 0, 0.88, 0), neck: at(0, 0, 1.47, 0), head: at(1, 0, 1.6, 0) };
  for (const [k, i, s] of [['R', 0, 1], ['L', 1, -1]]) Object.assign(J, { [`shoulder${k}`]: at(2 + i, 0, 1.385, 0.2 * s), [`elbow${k}`]: at(4 + i, 0, 1.12, 0.22 * s), [`wrist${k}`]: at(4 + i, 0, 0.88, 0.22 * s), [`hip${k}`]: at(6 + i, 0, 0.88, 0.075 * s), [`knee${k}`]: at(8 + i, 0, 0.48, 0.08 * s), [`ankle${k}`]: at(8 + i, 0, 0.075, 0.08 * s), [`toe${k}`]: at(8 + i, 0.115, 0.03, 0.08 * s) });
  return { T: out, J };
}
export { MODES };
/** What the shader's caller adds up for the steps. */
export const pace = (v) => (4 - 1.1 * THREE.MathUtils.smoothstep(v, 2.2, 3.4)) / 6.2832;
