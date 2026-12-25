// What no body does, found by numbers: for strip.mjs --faults and for whoever wants to look over many movements at once.
// Give it the body of a figure once per picture. A fault is worth a look, not always wrong: a jump cut on purpose is a pop as well.
import { B, BONES, N, PARENT } from '../../src/anim/rig';

const D = 180 / Math.PI, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cap = (v, a, b) => Math.max(a, Math.min(b, v));
/** How far a point is from the line between two others. */
const away = (p, a, b) => { const d = sub(b, a), t = cap(dot(sub(p, a), d) / (dot(d, d) || 1), 0, 1); return len(sub(p, [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t])); };
const turned = (w, i, v) => { const x = w[i], y = w[i + 1], z = w[i + 2], q = w[i + 3], c = cross([x, y, z], v), e = cross([x, y, z], [c[0] + q * v[0], c[1] + q * v[1], c[2] + q * v[2]]); return [v[0] + 2 * e[0], v[1] + 2 * e[1], v[2] + 2 * e[2]]; };

const LIMB = new Set(['upperR', 'foreR', 'upperL', 'foreL', 'thighR', 'shinR', 'thighL', 'shinL', 'handR', 'handL']);

export class Faults {
  constructor(dt = 1 / 60) { this.dt = dt; this.t = 0; this.q = [null, null]; this.v = [null, null]; this.seen = new Map(); this.nail = [null, null]; this.still = 0; }
  note(kind, much, more = '') { const e = this.seen.get(kind); if (!e) this.seen.set(kind, { n: 1, much, t: this.t, more, from: this.t, to: this.t }); else { e.n++; e.to = this.t; if (much > e.much) { e.much = much; e.t = this.t; e.more = more; } } }
  /** `b` a Body, `place` { x, y, z, c, s } its figure space in the world (c and s of the turn), if feet are to be looked at. */
  look(b, place) {
    const at = (k) => [b.p[B[k] * 3], b.p[B[k] * 3 + 1], b.p[B[k] * 3 + 2]], q = Float32Array.from(b.q), dt = this.dt;
    if (place) { const h = Math.atan2(place.s, place.c) / 2, y = Math.sin(h), w = Math.cos(h), [a, c, d, e] = q; q[0] = w * a + y * d; q[1] = w * c + y * e; q[2] = w * d - y * a; q[3] = w * e - y * c; } // the hips as they are in the world
    if (q.some((v) => !Number.isFinite(v))) { this.note('not a number', 1); return; }
    // One picture in which a bone turns much more than in those before and after.
    // Arms and legs by where they point: one that is straight may turn about itself without anybody seeing it.
    if (this.q[0]) { const v = new Float32Array(N), DOWN = [0, -1, 0]; for (let i = 0; i < N; i++) { const o = this.q[0]; if (LIMB.has(BONES[i])) { v[i] = Math.acos(cap(dot(turned(q, i * 4, DOWN), turned(o, i * 4, DOWN)), -1, 1)) * D; continue; } const d = Math.abs(q[i * 4] * o[i * 4] + q[i * 4 + 1] * o[i * 4 + 1] + q[i * 4 + 2] * o[i * 4 + 2] + q[i * 4 + 3] * o[i * 4 + 3]); v[i] = 2 * Math.acos(Math.min(1, d)) * D; }
      if (process.env.SNAP && this.v[0]) { const w = this.v[0]; for (let i = 0; i < N; i++) if (LIMB.has(BONES[i]) || /spine|chest|head|hips|foot|toe/.test(BONES[i])) { const j = Math.abs(v[i] - w[i]); if (j > Number(process.env.SNAP)) this.note(`snap ${BONES[i]}@${this.t.toFixed(2)}`, j, `${w[i].toFixed(0)}>${v[i].toFixed(0)}`); } }
      const [a, o] = this.v; if (a && o) for (let i = 0; i < N; i++) { const p = a[i] - Math.max(o[i], v[i]); if (p > 14) this.note('pop', p, BONES[i]); }
      this.v = [v, a]; }
    this.q = [q, this.q[0]];
    const chest = at('chest'), neck = at('neck'), hips = at('hips'), head = at('head'), wc = B.chest * 4;
    // Head against chest: no neck turns further than 85 degrees.
    { const f = turned(b.w, B.head * 4, [1, 0, 0]), X = turned(b.w, wc, [1, 0, 0]), Y = turned(b.w, wc, [0, 1, 0]), Z = turned(b.w, wc, [0, 0, 1]), yaw = Math.abs(Math.atan2(-dot(f, Z), dot(f, X))) * D, up = Math.asin(cap(dot(f, Y), -1, 1)) * D; if (Math.abs(up) < 65 && yaw > 82) this.note('head turned', yaw); if (up > 62 || up < -72) this.note('head tipped', Math.abs(up), up > 0 ? 'up' : 'down'); }
    for (const [s, e] of [['R', 1], ['L', -1]]) {
      const S = at('upper' + s), E = at('fore' + s), W = at('hand' + s), H = at('thigh' + s), K = at('shin' + s), A = at('foot' + s), T = at('toe' + s), fore = sub(W, E), palm = [W[0] + fore[0] * 0.3, W[1] + fore[1] * 0.3, W[2] + fore[2] * 0.3];
      const elbow = Math.acos(cap(dot(sub(E, S), fore) / (len(sub(E, S)) * len(fore)), -1, 1)) * D; if (elbow > 152) this.note('elbow folded', elbow, s);
      // Which way the knee points: the thigh's own forward.
      const f = turned(b.w, B['thigh' + s] * 4, [1, 0, 0]), l = sub(A, H), k = sub(K, H), u = dot(k, l) / dot(l, l), off = [k[0] - l[0] * u, k[1] - l[1] * u, k[2] - l[2] * u]; if (dot(off, f) < -0.012) this.note('knee backward', -dot(off, f) * 100, s + ' cm');
      const knee = Math.acos(cap(dot(k, sub(A, K)) / (len(k) * len(sub(A, K))), -1, 1)) * D; if (knee > 158) this.note('knee folded', knee, s);
      // Hand or forearm inside the trunk: an oval of 0.10 by 0.15 around the spine.
      const X = turned(b.w, wc, [1, 0, 0]), Z = turned(b.w, wc, [0, 0, 1]);
      for (const [name, p] of [['hand', W], ['palm', palm], ['forearm', [(E[0] + W[0]) / 2, (E[1] + W[1]) / 2, (E[2] + W[2]) / 2]]]) { const d = sub(neck, hips), t = dot(sub(p, hips), d) / dot(d, d); if (t < 0.05 || t > 0.95) continue; const o = sub(p, [hips[0] + d[0] * t, hips[1] + d[1] * t, hips[2] + d[2] * t]), r = Math.hypot(dot(o, X) / 0.1, dot(o, Z) / 0.15); if (r < 0.85) this.note(`${name} in the trunk`, (1 - r) * 10, s + ' cm'); }
      { const c = [head[0] + 0.01, head[1] + 0.1, head[2]], d = Math.min(away(c, E, W), len(sub(palm, c))); if (d < 0.085) this.note('arm in the head', (0.085 - d) * 100, s + ' cm'); }
      if (away(at('foreR'), H, K) < 0.04 || away(at('handR'), H, K) < 0.045 && s === 'R') this.note('arm in a thigh', 1, 'R'); if (away(at('foreL'), H, K) < 0.04 || away(at('handL'), H, K) < 0.045 && s === 'L') this.note('arm in a thigh', 1, 'L');
      if (place) {
        const g = place.k ?? 1, w = [place.x + (place.c * T[0] + place.s * T[2]) * g, place.y + T[1], place.z + (place.c * T[2] - place.s * T[0]) * g], i = e > 0 ? 0 : 1, floor = place.floor?.(w[0], w[2]) ?? 0, down = T[1] + place.y - floor < 0.045 && A[1] + place.y - floor < 0.11, n = this.nail[i], deep = floor - (T[1] - 0.03) * g - place.y; if (deep > 0.06) this.note('foot in the ground', deep * 100, `${s} cm, ${w[0].toFixed(1)},${w[2].toFixed(1)}`);
        // On the ground for the fifth picture in a row, and still on the way: how far in all.
        if (down && n) { const g = Math.hypot(w[0] - n[0], w[2] - n[2]); n.n++; if (n.n > 4) { n.far = g / dt > 0.12 ? n.far + g : n.far * 0.9; if (n.far > 0.035) this.note('foot slides', n.far * 100, `${s} cm, ${place.x.toFixed(1)},${place.z.toFixed(1)}`); } w.n = n.n; w.far = n.far; } else { w.n = 0; w.far = 0; }
        this.nail[i] = down ? w : null;
      }
    }
    // Arms hanging, legs straight, nothing moves at all: the rest pose.
    { let m = 0; for (let i = 1; i < N; i++) m = Math.max(m, Math.abs(q[i * 4]), Math.abs(q[i * 4 + 1]), Math.abs(q[i * 4 + 2])); if (m < 0.03) this.note('rest pose', 1); }
    { const o = this.q[1]; let m = 0; if (o) for (let i = 0; i < N * 4; i++) m = Math.max(m, Math.abs(q[i] - o[i])); this.still = o && m < 1e-5 ? this.still + dt : 0; if (this.still > 1.2) this.note('frozen', this.still, 's'); }
    this.t += dt; void PARENT; void chest;
  }
  text() { return [...this.seen].map(([k, e]) => `${k} ${e.much.toFixed(e.much < 10 ? 1 : 0)}${e.more ? ' ' + e.more : ''} at ${e.t.toFixed(2)}${e.n > 1 ? ` (${e.n}x ${e.from.toFixed(1)}-${e.to.toFixed(1)})` : ''}`).join('; '); }
}
