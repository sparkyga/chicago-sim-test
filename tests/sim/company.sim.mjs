// Quiet movements of people who are only there (src/anim/company.ts): no loop jumps, nothing jerks, nobody sinks into the ground; two who talk take turns; the player is noticed now and then, not all the time.
import { boot, suite } from './boot.mjs';
import * as C from '../../src/anim/company.ts';
import { FIDGETS } from '../../src/anim/fidgets.ts';
import { ASIDES, habit, HABIT_NAMES, STOPS } from '../../src/anim/onway.ts';
import { B, Body } from '../../src/anim/rig.ts';

const t = suite('company'), s = await boot({ settings: { life: 0 } }), H = 0.45, all = [];
for (const way of C.SITS) for (const seed of [0.1, 0.3, 0.5, 0.7, 0.9]) all.push([`${way} ${seed}`, C.sitting(way, H, seed), true]);
for (const [n, f] of Object.entries(C.STANDS)) all.push([n, f(), false]);
for (let n = 0; n < C.CHATS; n++) for (const w of [0, 1]) all.push([`chat ${n} ${w}`, C.chatting(n, w), false], [`sitchat ${n} ${w}`, C.chatting(n, w, { seat: H, left: w ? 1.1 : -1.1 }), true]);
all.push(['popcorn', C.popcorn(H, 0.4), true], ['applause', C.applause(H, 0.4), true], ['chuckle', C.chuckle(H, 0.4, 1), true]);

const short = (m) => (m.length > 1000 ? { length: 20, loop: false, sample: (t, b) => m.sample(t, b) } : m);
for (const [n, m] of Object.entries(FIDGETS)) all.push([`idle ${n}`, m, false]); for (const n of HABIT_NAMES) for (const l of [false, true]) all.push([`way ${n}${l ? ' left' : ''}`, short(habit(n, l).motion), false]); for (const [n, a] of Object.entries(ASIDES)) all.push([`aside ${n}`, a.motion, false]); for (const [n, m] of Object.entries(STOPS)) all.push([`stop ${n}`, m, false]);

const b = new Body(), o = new Body(), dt = 1 / 60, bad = [], loops = [], low = [], move = [], feet = [B.footR, B.footL];
/** How far the joint that goes farthest gets, in metres, and which one it is. A nearly straight arm may roll about itself, which nobody sees; so places count and not angles. */
const step = (a, c) => { let m = 0, at = 0; for (let j = 0; j < a.p.length; j += 3) { const w = Math.hypot(a.p[j] - c.p[j], a.p[j + 1] - c.p[j + 1], a.p[j + 2] - c.p[j + 2]); if (w > m) { m = w; at = j / 3; } } return [m, at]; };
for (const [name, m, sits] of all) {
  let worst = 0, joint = 0, when = 0;
  m.sample(0, o); o.solve();
  for (let i = 1; i <= m.length / dt; i++) {
    m.sample(i * dt, b); b.solve();
    if (!b.q.every(Number.isFinite)) { bad.push(name); break; }
    const [w, j] = step(b, o); if (w / dt > worst) { worst = w / dt; joint = j; when = i * dt; }
    if (sits) for (const f of feet) if (b.p[f * 3 + 1] < 0.055) low.push(name);
    o.copy(b); o.solve();
  }
  if (worst > 4.5) move.push(`${name}: joint ${joint}, ${worst.toFixed(1)} m a second at ${when.toFixed(1)} s`);
  if (m.loop) { m.sample(m.length - dt, o); o.solve(); m.sample(m.length + dt, b); b.solve(); const [w] = step(b, o); if (w > 0.03) loops.push(`${name} ${(w * 100).toFixed(1)} cm`); }
}
t.ok(!bad.length, `${all.length} movements have numbers in them ${bad.join()}`);
t.ok(!loops.length, `loops close ${loops.join('; ')}`);
t.ok(!low.length, `feet of those who sit stay above the floor ${[...new Set(low)].join()}`);
t.ok(!move.length, `nothing jerks: no joint is faster than 4.5 m a second ${move.join('; ')}`);

// ---- noticing the player ----
const { player: P, game: g } = s, person = (phase) => ({ x: 0, y: 0, z: 0, yaw: 0, scale: 1, phase }), at = (z, v = 0) => { P.x = 0; P.y = 0; P.z = z; P.vx = 0; P.vz = v; };
const some = Array.from({ length: 20 }, (_, i) => person((i * 0.137) % 1)); let looks = 0, pictures = 0;
at(-2); for (let i = 0; i < 120 / dt; i++) for (const p of some) { pictures++; if (g.passing.mind(p, dt, false)) looks++; }
t.ok(looks > 0 && looks / pictures < 0.15, `somebody the player stands in front of looks ${(looks / pictures * 100).toFixed(0)}% of the time`);
at(-30); let far = 0; for (let i = 0; i < 40 / dt; i++) for (const p of some) if (g.passing.mind(p, dt, false)) far++;
t.ok(!far, 'nobody minds from thirty metres away');
const calm = Array.from({ length: 10 }, (_, i) => person(i / 10)); let start = 0; at(-1.2, 7); P.grounded = true;
for (let i = 0; i < 30; i++) for (const p of calm) if (g.passing.mind(p, dt, false)?.over) start++;
t.ok(start > 0, 'they start back when somebody races past');
at(-5); const near = { ...person(0.5), x: 40 }; P.x = 40; let back = 0; for (let i = 0; i < 30; i++) g.passing.mind(near, dt, false); g.passing.wave(); for (let i = 0; i < 120; i++) if (g.passing.mind(near, dt, false)?.over) back++;
t.ok(back > 60, 'a wave comes back');
t.done();
