// V1's animals, posed on the processor the way its shader does it. For pictures of how things were.
import { FOWLS } from './src/landmarks/animals/birds';
import { BEASTS } from './src/landmarks/animals/beasts';
import { BUILDS, FRAMES } from './src/landmarks/animals/kinds';
import { Bird, Critter } from './src/landmarks/animals/moves';
import { Body, apply, ease, rest } from './src/landmarks/zoo/motion';
import { Beast } from './src/landmarks/zoo/rig';
import { stance } from './src/landmarks/zoo/stances';
import { KINDS, KIND_IDS } from './src/landmarks/zoo/kinds';
import { goat as goatModel } from './src/game/models';

export { BUILDS, FRAMES, KINDS, KIND_IDS, stance, rest, ease };
const mix = (a, b, k) => a + (b - a) * k, sat = (v) => Math.min(1, Math.max(0, v)), smooth = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const id = (m, i) => { const a = m.rig[i * 3], b = m.rig[i * 3 + 1]; return a + (b - a) * m.rig[i * 3 + 2]; };

const looks = {};
const lookOf = (set, kind, n) => (looks[`${kind}${n}`] ??= set[kind][n]());
/** Bend one point of a bird or a beast. */
function posed(plan, L, p, far = false) {
  const [A, B] = far ? L.far : L.near, J = L.near[0].joints, P = [0, 0, 0], N = [0, 0, 0];
  const up = (o, a) => { const c = Math.cos(a), s = Math.sin(a), x = P[0] - o.x, y = P[1] - o.y; P[0] = o.x + x * c - y * s; P[1] = o.y + x * s + y * c; const u = N[0], v = N[1]; N[0] = u * c - v * s; N[1] = u * s + v * c; };
  const left = (o, a) => { const c = Math.cos(a), s = Math.sin(a), x = P[0] - o.x, z = P[2] - o.z; P[0] = o.x + x * c + z * s; P[2] = o.z + z * c - x * s; const u = N[0], v = N[2]; N[0] = u * c + v * s; N[2] = v * c - u * s; };
  const bank = (o, a) => { const c = Math.cos(a), s = Math.sin(a), y = P[1] - o.y, z = P[2] - o.z; P[1] = o.y + y * c - z * s; P[2] = o.z + z * c + y * s; const u = N[1], v = N[2]; N[1] = u * c - v * s; N[2] = v * c + u * s; };
  const [, , , , PITCH, ROLL, SIZE] = [0, 1, 2, 3, 4, 5, 6], yaw = p[3], place = () => { up(J[0], p[PITCH]); bank(J[0], p[ROLL]); const a = yaw + Math.PI / 2, c = Math.cos(a), s = Math.sin(a); for (let e = 0; e < 3; e++) P[e] *= p[SIZE]; const x = P[0], z = P[2]; P[0] = x * c + z * s + p[0]; P[1] += p[1]; P[2] = z * c - x * s + p[2]; const u = N[0], v = N[2]; N[0] = u * c + v * s; N[2] = v * c - u * s; };
  const fowl = (jv) => {
    const part = (f) => sat(jv - f), leg = jv > 11.5;
    if (jv < 4.5) { if (jv > 3.5) up(J[4], -p[22]); P[0] += p[21] * smooth(0, 2, jv); let w = part(2); left(J[3], p[11] * 0.62 * w); up(J[3], p[10] * w); w = part(1); left(J[2], p[11] * 0.38 * w); up(J[2], p[9] * w); up(J[1], p[8] * part(0)); }
    else if (jv < 10.5) { const r = jv < 7.5, d = r ? 1 : -1, o = r ? 5 : 8, w = part(r ? 6 : 9) * p[12]; left(J[o + 1], -p[15] * d * w); bank(J[o + 1], -p[14] * d * w); bank(J[o], -p[13] * d * p[12]); }
    else if (!leg) up(J[11], p[24]);
    else { const r = jv < 14.5, o = r ? 12 : 15, h = r ? p[16] : p[18], k = r ? p[17] : p[19]; up(J[o + 2], -(h + k) * part(o + 1) * (1 - 0.7 * p[12])); up(J[o + 1], k * part(o)); up(J[o], h); P[1] = mix(P[1], J[0].y * 0.8, p[25] * 0.9); }
    if (!leg) { up(J[0], p[20]); bank(J[0], p[26]); }
    place();
  }, beast = (jv) => {
    const part = (f) => sat(jv - f), hind = jv > 11.5 && jv < 17.5, chest = jv < 5.5 ? part(0) : jv < 11.5 ? 1 : 0;
    if (jv < 5.5) { if (jv > 3.5) up(J[jv < 4.5 ? 4 : 5], p[11]); let w = part(2); left(J[3], p[10] * 0.6 * w); up(J[3], p[9] * w); w = part(1); left(J[2], p[10] * 0.4 * w); up(J[2], p[8] * w); }
    else if (jv < 17.5) { const o = jv < 8.5 ? 6 : jv < 11.5 ? 9 : jv < 14.5 ? 12 : 15, i = (o - 6) / 3 * 2 + 12, h = p[i], k = p[i + 1]; up(J[o + 2], -0.6 * (h + k) * part(o + 1)); up(J[o + 1], k * part(o)); up(J[o], h); }
    else { up(J[19], -p[23] * part(18)); left(J[18], p[24]); up(J[18], -p[22]); }
    up(J[1], p[21] * chest); if (!hind) up(J[0], p[20]); bank(J[0], p[26]);
    place();
  }, bend = plan === 'fowl' ? fowl : beast;
  const n = A.v, pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), open = plan === 'fowl' ? p[12] : 0, fan = plan === 'fowl' ? p[23] : 0;
  return {
    skin() { for (let i = 0; i < n; i++) { const jv = id(A, i), k = jv > 10.5 && jv < 11.5 && plan === 'fowl' ? fan : open; for (let e = 0; e < 3; e++) { P[e] = mix(A.pos[i * 3 + e], B.pos[i * 3 + e], k); N[e] = mix(A.nrm[i * 3 + e], B.nrm[i * 3 + e], k); } bend(jv); for (let e = 0; e < 3; e++) { pos[i * 3 + e] = P[e]; nrm[i * 3 + e] = N[e]; } } return { pos, nrm, col: A.col, idx: A.idx }; },
    point(j, x, y, z) { P[0] = x; P[1] = y; P[2] = z; N[0] = 0; N[1] = 1; N[2] = 0; bend(j); return [...P]; }, J,
  };
}

/** A bird that follows `plan(t, bird)`, which sets pace and act and may turn it. */
export function bird(kind, n, plan, seconds, dt = 1 / 60, warm = 2) {
  const L = lookOf(FOWLS, kind, n), k = BUILDS[kind === 'mallard' && n === 2 ? 'duckling' : kind], b = new Bird(k, 0, 1), F = [];
  b.put(0, 0, 0, -Math.PI / 2);
  for (let i = -Math.round(warm / dt); i <= seconds / dt; i++) {
    const t = i * dt; plan(t, b, dt);
    b.put(b.x - Math.sin(b.yaw) * b.pace * dt, 0, b.z - Math.cos(b.yaw) * b.pace * dt);
    if (!b.up) { b.ground(dt, b.mind ?? null); b.put(b.x, (b.afloat ? 0 : 0) - b.low + b.hop, b.z); }
    if (i < 0) continue;
    F.push(take('fowl', L, b, t, [14, 17], (J) => [[J[14].x, 0.001, J[14].z], [J[17].x, 0.001, J[17].z]], [[3, 0.6]], k.hip * 0.1));
  }
  return F;
}
function take(plan, L, b, t, feet, sole, marks, lift) {
  const p = Float32Array.from(b.p), q = posed(plan, L, p), S = sole(q.J), f = feet.map((j, i) => { const c = q.point(j, ...S[i]); return [...c, c[1] < lift]; });
  const h = q.J[3];
  return { t, x: p[0], y: p[1], z: p[2], a: p[3] + Math.PI / 2, feet: f, marks: [q.point(3, h.x, h.y, 0), q.point(0, q.J[0].x, q.J[0].y, 0)], skin: () => q.skin() };
}
export function flight(kind, n, plan, seconds, dt = 1 / 60, warm = 1) {
  const L = lookOf(FOWLS, kind, n), k = BUILDS[kind], b = new Bird(k, 0, 1), F = [];
  b.put(0, 0, 0, -Math.PI / 2); let x = 0, y = 0;
  for (let i = -Math.round(warm / dt); i <= seconds / dt; i++) {
    const t = i * dt, q = plan(Math.max(0, t)), bob = b.fly(dt, q.climb ?? 0, q.bank ?? 0, q.effort ?? 0.6, q.brake ?? 0);
    if (i >= 0) { x += (q.v ?? k.fly) * dt; y += (q.climb ?? 0) * dt; }
    b.put(x, y + bob, 0, -Math.PI / 2);
    if (i >= 0) { const f = take('fowl', L, b, t, [14, 17], (J) => [[J[14].x, 0, J[14].z], [J[17].x, 0, J[17].z]], [], -9); f.y = y; F.push(f); }
  }
  return F;
}
export function critter(kind, n, plan, seconds, dt = 1 / 60, tail = 0, warm = 2) {
  const L = lookOf(BEASTS, kind, n), k = FRAMES[kind], c = new Critter(k, 0, 1), F = [];
  c.put(0, 0, 0, -Math.PI / 2);
  for (let i = -Math.round(warm / dt); i <= seconds / dt; i++) {
    const t = i * dt; plan(t, c, dt);
    c.put(c.x - Math.sin(c.yaw) * c.pace * dt, 0, c.z - Math.cos(c.yaw) * c.pace * dt);
    c.pose(dt, tail); c.put(c.x, c.hop, c.z);
    if (i < 0) continue;
    F.push(take('beast', L, c, t, [8, 11, 14, 17], (J) => [8, 11, 14, 17].map((j) => [J[j].x, 0.002, J[j].z]), [], k.leg * 0.12));
  }
  return F;
}
const bodies = {};
/** A zoo animal, as V1's Animal moves it: a pose it eases into, and steps in time with the way. */
export function zoo(kind, n, o, seconds, dt = 1 / 60, warm = 3) {
  const H = KINDS[kind], q = (bodies[`${kind}${n}`] ??= new Body(H.look[n % H.look.length]())), b = new Beast(q.breed.model, 0), pose = rest(), g = { phase: 0, amp: 0, t: 3, hop: H.way === 'hopper', waddle: H.way === 'waddler' }, F = [], m = q.breed.model, T = new Float32Array(64 * 12 * 4);
  let x = 0;
  for (let i = -Math.round(warm / dt); i <= seconds / dt; i++) {
    const t = i * dt, v = o.v ?? 0, want = { ...stance(H.way, o.act ?? 'stand', q), ...(o.pose?.(t, q) ?? {}) };
    g.t += dt; g.amp += ((v ? 1 : 0) - g.amp) * Math.min(1, dt * 4); g.phase = (g.phase + (v * dt) / q.step) % 1;
    if (i >= 0) x += v * dt;
    ease(pose, want, dt, 2.2 * (H.r < 0.4 ? 1.7 : 1)); apply(b, q, pose, g);
    b.x = x; b.y = H.lift ?? 0; b.z = 0; b.a = 0;
    if (i < 0) continue;
    b.write(T);
    const M = T.slice(), pt = (j, X, Y, Z) => { const e = j * 12; return [0, 1, 2].map((r) => M[e + r * 4] * X + M[e + r * 4 + 1] * Y + M[e + r * 4 + 2] * Z + M[e + r * 4 + 3]); };
    const legs = q.legs.filter((l) => !(l.fore && q.breed.frame.arms)), order = [...legs.filter((l) => l.fore), ...legs.filter((l) => !l.fore)];
    const feet = order.map((l) => { const j = m.id[l.j[2]], J = m.joints[j], c = pt(j, J.x, J.y, J.z); return [c[0], c[1] - J.y, c[2], c[1] - J.y < 0.02 * q.breed.frame.tall]; });
    const hd = m.id.head, HJ = m.joints[hd];
    F.push({ t, x, y: 0, z: 0, a: 0, feet, marks: [pt(hd, HJ.x, HJ.y, 0)], skin: () => bend(m, M) });
  }
  return F;
}
function bend(m, M) {
  const pos = new Float32Array(m.v * 3), nrm = new Float32Array(m.v * 3);
  for (let i = 0; i < m.v; i++) { const p = m.rig[i * 3] * 12, q = m.rig[i * 3 + 1] * 12, w = m.rig[i * 3 + 2], x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], u = m.nrm[i * 3], v = m.nrm[i * 3 + 1], t = m.nrm[i * 3 + 2]; for (let r = 0; r < 3; r++) { const k = [0, 1, 2, 3].map((c) => mix(M[p + r * 4 + c], M[q + r * 4 + c], w)); pos[i * 3 + r] = k[0] * x + k[1] * y + k[2] * z + k[3]; nrm[i * 3 + r] = k[0] * u + k[1] * v + k[2] * t; } }
  return { pos, nrm, col: m.col, idx: m.idx };
}
