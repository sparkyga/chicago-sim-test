// The gestures of the wheel in the game: pressed again they are made in another way, and nobody jumps on the way into them and out of them, from standing, walking, sitting and a bench.
//   WHERE=1 names every change and where it went farthest
import { boot, suite } from './boot.mjs';
import { ready } from '../../src/anim/clips';
import { B, N } from '../../src/anim/rig';
import { EMOTES, nth } from '../../src/game/emotes';

await ready;
const t = suite('takes'), s = await boot({ radius: 90, save: { xp: 50000, quests: { sprint: 1, talk: 1 }, door: true } }), { game: G, player: P, input } = s, A = G.avatar, names = Object.keys(B), at = (id) => EMOTES.findIndex((e) => e.id === id), wheel = EMOTES.filter((e) => e.ways);
s.store.data.camera.foot = 'third'; await s.go(-150, -3300); s.run(1);
t.ok(wheel.length >= 17 && wheel.every((e) => e.ways.length > 1), `${wheel.length} gestures have ${wheel.reduce((n, e) => n + e.ways.length, 0)} ways: ${wheel.map((e) => `${e.id} ${e.ways.length}`).join(', ')}`);

/** How far a joint goes in a frame, and by how much more or less than in the one before: a jump is both. Seen from the figure. */
const last = new Float32Array(N * 3), was = new Float32Array(N * 3); let worst = { far: 0, jerk: 0, where: '' }, n = 0;
function seen() {
  const p = A.body.p; if (n) for (let e = 0; e < N * 3; e += 3) {
    const x = p[e] - last[e], y = p[e + 1] - last[e + 1], z = p[e + 2] - last[e + 2], far = Math.hypot(x, y, z), jerk = n > 1 ? Math.hypot(x - was[e], y - was[e + 1], z - was[e + 2]) : 0;
    if (jerk > worst.jerk) worst = { far: Math.max(far, worst.far), jerk, where: `${names[e / 3]} ${G.emote ? `${G.emote.e.id} at ${G.emote.t.toFixed(2)}` : G.rising ? 'rising' : 'after'}` }; else worst.far = Math.max(worst.far, far);
    was[e] = x; was[e + 1] = y; was[e + 2] = z;
  } last.set(p); n++;
}
const fresh = () => { worst = { far: 0, jerk: 0, where: '' }; n = 0; }, go = (sec) => s.run(sec, () => { seen(); }), keys = (on) => input.set('KeyW', on), home = [P.x, P.z];
/** Back to somebody who stands there and has nothing to do. */
const rest = () => { keys(false); G.emote = null; G.rising = null; s.run(0.2); P.x = home[0]; P.z = home[1]; P.yaw = 0; P.vx = P.vz = 0; s.run(0.7); };
const rows = {}, note = (kind, name) => { (rows[kind] ??= []).push([worst.jerk, name, worst.where, worst.far]); }, twice = [];
{ rest(); fresh(); keys(true); go(2); keys(false); go(1); note('nothing but walking', 'start and stop'); }
for (const e of wheel) for (let k = 0; k < e.ways.length; k++) {
  const i = at(e.id), long = nth(e, k).length ?? 3.2;
  G.gestured.set(e.id, k); rest(); fresh(); go(0.1); G.gesture(i); const m = G.emote?.m.motion; if (m !== e.ways[k].m) twice.push(`${e.id} ${k}`);
  go(long + 0.8); if (!e.ways[k].length) { keys(true); go(1.4); } note('from standing and back', `${e.id} ${k}`);
  rest(); fresh(); G.gestured.set(e.id, k); keys(true); s.run(0.8); go(0.1); if (!e.walks) { keys(false); } G.gesture(i); go(0.9); if (!e.walks) { keys(true); go(1.1); } else go(long); note('walking', `${e.id} ${k}`);
}
t.ok(!twice.length, `pressed again it is another one ${twice.join()}`);
const upper = wheel.filter((e) => e.walks);
for (const under of ['sit', 'lie']) for (let u = 0; u < 3; u++) for (const e of [upper[(u * 2) % upper.length], upper[(u * 2 + 1) % upper.length]]) {
  G.gestured.set(under, u); G.gestured.set(e.id, u); rest(); G.gesture(at(under)); s.run(4); fresh(); go(0.05); G.gesture(at(e.id)); go(1); const on = G.emote?.back?.e.id === under && G.emote.e.id === e.id; go((nth(e, u).length ?? 3) + 0.5);
  if (!on || G.emote?.e.id !== under) twice.push(`${e.id} while ${under}: ${G.emote?.e.id}`); note('on the ground', `${e.id} ${u} in ${under} ${u}`);
}
t.ok(!twice.length, `who sits or lies can wave, and goes on sitting ${twice.join('; ')}`);
rest(); G.gesture(at('sit')); s.run(3); fresh(); G.gesture(at('bow')); go(0.3); const up = !!G.rising; go(1.2); t.ok(up && G.emote?.e.id === 'bow', `and gets up to bow: ${G.emote?.e.id}`); note('on the ground', 'bow from sitting');
rest(); G.gesture(at('sit')); s.run(3); G.gesture(at('wave')); s.run(1); keys(true); fresh(); go(1.5); t.ok(!G.emote && Math.hypot(P.vx, P.vz) > 1, 'or walks off in the middle of it'); note('on the ground', 'wave in sit, walking off');
for (const [kind, l] of Object.entries(rows)) { l.sort((a, b) => b[0] - a[0]); if (process.env.WHERE) for (const [j, name, where, far] of l) console.log(`     ${kind[0]}${kind[8] ?? ''} ${(j * 100).toFixed(1)} ${(far * 100).toFixed(1)} ${name}: ${where}`); const [j, name, where] = l[0]; t.ok(j < 0.17, `${kind}: ${l.length} changes, the speed of a joint never changes by more than ${(j * 100).toFixed(1)} cm from one picture to the next (${name}, ${where})`); }
t.done();
