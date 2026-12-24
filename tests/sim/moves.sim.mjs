// Hand-made moves (src/anim/keys.ts): feet that carry stay where they are, no joint jumps or bends the wrong way, and the figures play them without making new objects.
import { dice, suite } from './boot.mjs';
import { B, Body } from '../../src/anim/rig';
import { Keyed } from '../../src/anim/keys';
import * as LAWN from '../../src/landmarks/lawn/moves';
import { Avatar } from '../../src/game/avatar';
import { People } from '../../src/render/people';
import { U } from '../../src/render/materials';
import { FRESH } from '../../src/core/save';

const t = suite('moves'), at = (b, i) => [b.p[i * 3], b.p[i * 3 + 1], b.p[i * 3 + 2]], gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), D = Math.PI / 180;
const MOVES = Object.entries(LAWN).filter(([, m]) => m instanceof Keyed);
t.ok(MOVES.length >= 1, `${MOVES.length} moves: ${MOVES.map(([n]) => n).join(', ')}`);

{ // Straight from the numbers: a foot that has the same place in two keys may not move in between.
  const slip = [], jump = [], wrong = [], off = [];
  for (const [name, m] of MOVES) {
    const b = new Body(), dt = 1 / 240, rows = m.rows, was = { p: null };
    let fast = 0;
    for (let s = 0; s <= m.length + 1e-9; s += dt) {
      m.sample(s, b); b.solve();
      const T = m.from + s, i = Math.max(0, m.times.findLastIndex((q) => q <= T + 1e-9)), j = Math.min(rows.length - 1, i + 1);
      for (const [f, toe, side] of [[23, B.toeR, 'right'], [28, B.toeL, 'left']]) {
        const a = rows[i], c = rows[j], stays = a[f] === c[f] && a[f + 1] === c[f + 1] && a[f + 4] === 0 && c[f + 4] === 0;
        if (stays) { const p = at(b, toe), d = Math.hypot(p[0] - a[f], p[2] - a[f + 1]); if (d > 0.012) slip.push(`${name} ${side} foot ${(d * 100).toFixed(1)} cm at ${T.toFixed(2)}`); }
        if (at(b, toe)[1] < 0.012) wrong.push(`${name}: ${side} toes under the ground at ${T.toFixed(2)}`);
      }
      for (const [u, f, h, say] of [[B.upperR, B.foreR, B.handR, 'right elbow'], [B.upperL, B.foreL, B.handL, 'left elbow'], [B.thighR, B.shinR, B.footR, 'right knee'], [B.thighL, B.shinL, B.footL, 'left knee']]) { const q = b.q, k = f * 4, z0 = 2 * Math.atan2(q[k + 2], q[k + 3]) / D, z = z0 > 180 ? z0 - 360 : z0 < -180 ? z0 + 360 : z0, bend = /knee/.test(say) ? -z : z; if (bend < -1.5 || bend > 160) wrong.push(`${name}: ${say} ${bend.toFixed(0)} degrees at ${T.toFixed(2)}`); void u; void h; }
      if (was.p) for (let e = 0; e < 21; e++) { const v = gap(at(b, e), was.p[e]) / dt; if (v > fast) fast = v; }
      was.p = Array.from({ length: 21 }, (_, e) => at(b, e));
      if (m.ball) { const d = gap(m.ball, at(b, B.handR)); if (d > 0.2) off.push(`${name}: ball ${(d * 100).toFixed(0)} cm from the wrist at ${T.toFixed(2)}`); }
    }
    if (fast > 16) jump.push(`${name}: a joint moves at ${fast.toFixed(0)} m/s`);
  }
  t.ok(!slip.length, `feet that carry stay put${slip.length ? `: ${slip.slice(0, 5).join('; ')}` : ''}`);
  t.ok(!jump.length, `nothing jumps${jump.length ? `: ${jump.join('; ')}` : ''}`);
  t.ok(!wrong.length, `knees and elbows bend the right way, toes stay above the ground${wrong.length ? `: ${[...new Set(wrong)].slice(0, 5).join('; ')}` : ''}`);
  t.ok(!off.length, `what a hand holds stays in the hand${off.length ? `: ${off.slice(0, 5).join('; ')}` : ''}`);
}

{ // A loop has no seam, and a tool pulls the fist round.
  const K = [{ t: 0, hip: [0, 0.9, 0], R: [0.3, 1, 0.2], L: [0.3, 1, -0.2], rf: [0, 0.1, 0, 0], lf: [0, -0.1, 0, 0], tool: [0.8, 0.6, 0] }, { t: 0.5, hip: [0, 0.86, 0.03], hl: 10, cl: 14, R: [0.35, 1.2, 0.2], L: [0.3, 1.1, -0.2], rf: [0, 0.1, 0, 0], lf: [0, -0.1, 0, 0], tool: [0.2, 0.9, 0] }], m = new Keyed([...K, { ...K[0], t: 1 }], { loop: true, holds: 'R' }), b = new Body(), q = (s) => { m.sample(s, b); b.solve(); return at(b, B.handR); };
  t.ok(gap(q(0), q(1)) < 1e-4 && gap(q(0.999), q(0.001)) < 0.01 && m.grips[0] > 0.9 && m.grips[1] < 0.4 && m.tool && !m.ball, 'a loop closes, the hand with the tool is a fist, the other is not');
}

{ // On the player and on somebody else: the same wrist, and it follows at once.
  const m = MOVES[0][1], A = new Avatar({ ...FRESH.look }), P = new People(1, 100, 100), me = P.add({ x: 0, y: 0, z: 0, yaw: -Math.PI / 2 }), b = new Body(), play = { motion: m, t: 0 }, rnd = dice(4), worst = [0, 0];
  me.move = play;
  const step = (s, dt) => { play.t = s; A.update(dt, 'ride', 0, { motion: play }); U.uTime.value += dt; P.update({ x: 3, y: 1, z: 0 }); };
  for (let i = 0; i < 40; i++) step(0, 1 / 60);
  for (let i = 0; i < 60; i++) { const s = Math.min(m.length, (i / 60) * m.length + rnd() * 1e-3); step(s, 1 / 60); m.sample(s, b); b.solve(); const w = at(b, B.handR); worst[0] = Math.max(worst[0], gap(w, at(A.body, B.handR))); worst[1] = Math.max(worst[1], gap(w, at([...P.acts.values()][0].body, B.handR))); }
  t.ok(worst[0] < 0.005 && worst[1] < 0.005, `the player and a passer-by follow the same keys (${worst.map((w) => (w * 1000).toFixed(1)).join(' and ')} mm)`);
}
t.done();
