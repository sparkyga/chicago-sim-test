// Tries values of FEEL (src/game/flight.ts) with the simulated pilots of schemes.mjs: share of gates hit, median and 90 % miss in metres, seconds per gate,
// for keys (beginner | player) and thumb (beginner | player).
// Four ways to steer the same airplane, flown by a simple model of a person: sees with a delay, points with an error, presses keys late.
import { mk, q0 } from './stub.mjs';
const dice = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const TAU = Math.PI * 2, wrap = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; }, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r());
// delay in seconds, pointing error in rad, how well the person foresees where the plane will be going, seconds between decisions, how much they misjudge
const PEOPLE = { beginner: { delay: 0.32, err: 0.03, foresee: 0.35, think: 0.16, gain: 1.7, miss: 0.25 }, player: { delay: 0.22, err: 0.014, foresee: 0.75, think: 0.09, gain: 2.4, miss: 0.1 } };

/** Gates in a row: a winding line over the lake, 130 to 190 m apart. Everything is flown relative to it, so the lake's edge does not matter. */
function course(r, n = 14) {
  const g = []; let x = 0, z = 0, y = 22, a = 0;
  for (let i = 0; i < n; i++) { a += (r() - 0.5) * 1.5; const d = 130 + r() * 60; x += -Math.sin(a) * d; z += -Math.cos(a) * d; y = clamp(y + (r() - 0.5) * 34, 8, 60); g.push({ x, y, z }); }
  return g;
}
const FREE = { play: new Float32Array([-1e6, -1e6, 1e6, -1e6, 1e6, 1e6, -1e6, 1e6]) };
import { lake } from './stub.mjs';
const sea = { ...lake, play: FREE.play, inPlay: () => true };

function fly(scheme, who, seed, keys) {
  const r = dice(seed), P = PEOPLE[who], G = course(r), v = mk(0, 260, 0, sea), F = v.flight;
  F.launch(44, 0); v.y = 20; F.hold = 20;
  // Classic attitude for scheme C: the person rolls and pulls; nothing levels it.
  const log = [], H = 1 / 60, S = { t: 0, i: 0, hit: 0, miss: [], acts: 0, low: 0 };
  let u = { side: 0, up: 0, look: null }, next = 0, view = [0, 0], k0 = '', C = { roll: 0, pitchRate: 0, rollRate: 0 }, joy = [0, 0];
  for (; S.t < 120 && S.i < G.length; S.t += H) {
    log.push([v.x, v.y, v.z, v.yaw, v.pitch, F.turn, F.climb, F.aimYaw ?? v.yaw, F.aimPitch ?? v.pitch, C.roll]);
    const o = log[Math.max(0, log.length - 1 - Math.round(P.delay / H))], g = G[S.i];
    // Direction to the gate as seen a moment ago. Aim a little past it toward the next one.
    const dx = g.x - o[0], dz = g.z - o[2], d = Math.hypot(dx, dz), wantYaw = Math.atan2(-dx, -dz), wantPitch = Math.atan2(g.y - 1.9 - o[1], d);
    if ((next -= H) <= 0) {
      next = P.think;
      const ey = wrap(wantYaw - o[3]) + gauss(r) * P.err, ep = wantPitch - o[4] + gauss(r) * P.err, fore = P.foresee * (P.delay + 0.2);
      if (scheme === 'look') {
        // Move the mouse so that the gate is in the middle of the picture. The picture follows the mouse, not the airplane.
        const ay = wrap(wantYaw - o[7]) + gauss(r) * P.err, ap = wantPitch - o[8] + gauss(r) * P.err, k = 0.55 * (1 + gauss(r) * P.miss);
        u = { side: 0, up: 0, look: [clamp(ay * k, -0.6, 0.6), clamp(ap * k, -0.4, 0.4)] };
      } else if (scheme === 'stick') {
        let a = P.gain * (ey - o[5] * fore) * (1 + gauss(r) * P.miss), b = P.gain * 1.3 * (ep - o[6] * fore) * (1 + gauss(r) * P.miss);
        if (keys) { a = Math.abs(a) > (u.side ? 0.08 : 0.17) ? Math.sign(a) : 0; b = Math.abs(b) > (u.up ? 0.08 : 0.17) ? Math.sign(b) : 0; } else { a = clamp(a, -1, 1); b = clamp(b * 1.2, -1, 1); }
        u = { side: a, up: b, look: null };
      } else if (scheme === 'mouse stick') {
        // The hand moves a stick that stays where it is put; it has to be brought back by hand.
        const a = clamp(P.gain * (ey - o[5] * fore) * (1 + gauss(r) * P.miss), -1, 1), b = clamp(P.gain * 1.5 * (ep - o[6] * fore) * (1 + gauss(r) * P.miss), -1, 1);
        joy = [clamp(joy[0] + (a - joy[0]) * 0.4, -1, 1), clamp(joy[1] + (b - joy[1]) * 0.4, -1, 1)];
        u = { side: joy[0], up: joy[1], look: null };
      } else {
        // Classic: roll until the gate is above the canopy, then pull. ey left positive.
        const off = Math.hypot(ey, ep), want = off < 0.05 ? 0 : Math.atan2(-ey, Math.max(ep + 0.12, 0.02)), er = wrap(want - o[9]);
        let a = -clamp(er * 2.2 * (1 + gauss(r) * P.miss), -1, 1), b = clamp((off * 2.4 * Math.cos(clamp(er, -1.5, 1.5)) + 0.1) * (1 + gauss(r) * P.miss), -0.3, 1);
        if (keys) { a = Math.abs(a) > 0.3 ? Math.sign(a) : 0; b = Math.abs(b) > 0.35 ? Math.sign(b) : 0; }
        u = { side: a, up: b, look: null };
      }
      const k = `${Math.sign(Math.round(u.side * 3))}${Math.sign(Math.round(u.up * 3))}`; if (k !== k0) { S.acts++; k0 = k; }
    }
    const before = [v.x, v.y, v.z];
    if (scheme === 'classic') {
      // A plain flight model at a steady 46 m/s with the same limits, so that only the steering differs.
      C.rollRate += (-u.side * 3.2 - C.rollRate) * 0.15; C.pitchRate += (u.up * 1.25 - C.pitchRate) * 0.12; C.roll = wrap(C.roll + C.rollRate * H);
      const vv = 46, q = C.pitchRate, gdrop = 9.81 / vv;
      v.pitch += (q * Math.cos(C.roll) - gdrop * Math.cos(v.pitch) + gdrop * Math.cos(C.roll) * 1) * H; v.yaw += (-q * Math.sin(C.roll) - gdrop * Math.sin(C.roll)) / Math.max(0.3, Math.cos(v.pitch)) * H; v.pitch = clamp(v.pitch, -1.2, 1.2);
      F.turn = 0; F.climb = 0; v.x += -Math.sin(v.yaw) * Math.cos(v.pitch) * vv * H; v.z += -Math.cos(v.yaw) * Math.cos(v.pitch) * vv * H; v.y += Math.sin(v.pitch) * vv * H; if (v.y < 0.5) { v.y = 0.5; v.pitch = 0.1; S.low++; }
    } else { v.update(H, { ...q0, fwd: 0.4, side: u.side, up: u.up, look: u.look }); if (u.look) u.look = null; if (F.news.some((n) => ['splash', 'skip'].includes(n.what))) S.low++; F.news.length = 0; }
    // Passed the plane of the gate? How far from its middle?
    const a = S.i ? G[S.i - 1] : { x: 0, z: 260 }, b = G[S.i + 1] ?? g, l = Math.hypot(b.x - a.x, b.z - a.z), nx = (b.x - a.x) / l, nz = (b.z - a.z) / l, s0 = (before[0] - g.x) * nx + (before[2] - g.z) * nz, s1 = (v.x - g.x) * nx + (v.z - g.z) * nz;
    if (s0 < 0 && s1 >= 0 || Math.hypot(v.x - g.x, v.z - g.z) < 200 && s1 > 60) { const e = Math.hypot(-(v.x - g.x) * nz + (v.z - g.z) * nx, v.y + 1.9 - g.y); if (s1 > 60 || e < 120) { S.miss.push(e); if (e < 11) S.hit++; S.i++; } }
  }
  return S;
}
import { FEEL } from '@/src/game/flight';
const N = 60, med = (l) => { const s = [...l].sort((a, b) => a - b); return s[s.length >> 1] ?? NaN; }, pct = (l, p) => { const s = [...l].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))] ?? NaN; };
const tryIt = (o) => {
  const was = { ...FEEL }, out = []; Object.assign(FEEL, o);
  for (const [keys, who] of [[true, 'beginner'], [true, 'player'], [false, 'beginner'], [false, 'player']]) { const n = 40, R = Array.from({ length: n }, (_, i) => fly('stick', who, 1000 + i, keys)), all = R.flatMap((q) => q.miss); out.push([100 * R.reduce((s, q) => s + q.hit, 0) / (n * 14), med(all), pct(all, 0.9), R.reduce((s, q) => s + q.t, 0) / (n * 14)]); }
  Object.assign(FEEL, was);
  console.log(JSON.stringify(o).padEnd(74), out.map((q) => `${q[0].toFixed(0).padStart(3)}% ${q[1].toFixed(1).padStart(4)} ${q[2].toFixed(0).padStart(3)} ${q[3].toFixed(1)}`).join(' | '));
};
for (const o of process.argv[2] ? process.argv.slice(2).map((a) => JSON.parse(a)) : [{}, { press: 2.4 }, { press: 5 }, { soft: 0.25 }, { soft: 0.7 }, { into: 4 }, { into: 7 }, { out: 6 }, { out: 12 }, { climb: 0.45, dive: 0.55 }, { climb: 0.45, dive: 0.45, press: 2.6 }, { lead: 0.15 }, { lead: 0.5 }, { soft: 0.25, climb: 0.45, dive: 0.5 }, { soft: 0.25, climb: 0.5, dive: 0.55, press: 2.8, out: 12, release: 12 }]) tryIt(o);
