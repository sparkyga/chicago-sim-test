// The gestures of the wheel in the game: pressed again they are made in another way, and nobody jumps on the way into them and out of them, from standing, walking, sitting and a bench.
//   WHERE=1 names every change and where it went farthest
import { boot, suite } from './boot.mjs';
import { ready } from '../../src/anim/clips';
import { moveOf } from '../../src/anim/gait';
import { B, N } from '../../src/anim/rig';
import { FRESH } from '../../src/core/save';
import { Avatar } from '../../src/game/avatar';
import { EMOTES, nth } from '../../src/game/emotes';
import { sitting } from '../../src/landmarks/benches';

await ready;
const t = suite('takes'), s = await boot({ radius: 90, save: { xp: 50000, quests: { sprint: 1, talk: 1 }, door: true } }), { game: G, player: P, input } = s, A = G.avatar, names = Object.keys(B), at = (id) => EMOTES.findIndex((e) => e.id === id), wheel = EMOTES.filter((e) => e.ways);
s.store.data.camera.foot = 'third'; /* flat and open: there are front steps where this used to be */ await s.go(1500, -1390); s.run(1);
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
{ // From every way to stand, and from the middle of what one does while standing: an arm may be anywhere when a gesture begins.
  const l = [], v = new Float32Array(N * 3), before = new Float32Array(N * 3);
  for (const f of ['', 'idle_crossed', 'idle_hips', 'pockets', 'idle:behind', 'idle:chin', 'idle:neck', 'stretch', 'here:roof', 'here:peek']) for (const E of wheel) for (let k = 0; k < E.ways.length; k++) {
    const e = nth(E, k), b = new Avatar(FRESH.look), M = b.mover, still = () => { M.next = M.stanceT = 99; M.stance = /^idle_/.test(f) ? f : ''; M.idle0[0] = M.idle0[1] = f === 'pockets' ? 1 : 0; }; if (e.aim) continue;
    for (let i = 0; i < 110; i++) { still(); if (i === 20 && (f.includes(':') || f === 'stretch')) M.start(moveOf(f), { fade: 0.5, out: 0.6 }, true); b.update(1 / 60, 'stand', 0); } before.set(b.body.p); let most = 0, where = '';
    for (let i = 0; i < 40; i++) { b.update(1 / 60, 'ride', 0, { motion: { motion: e.m, t: i / 60 } }); const p = b.body.p; for (let j = 0; j < N * 3; j += 3) { const x = p[j] - before[j], y = p[j + 1] - before[j + 1], z = p[j + 2] - before[j + 2], g = Math.hypot(x - v[j], y - v[j + 1], z - v[j + 2]); if (i && g > most) { most = g; where = `${names[j / 3]} at ${(i / 60).toFixed(2)}`; } v[j] = x; v[j + 1] = y; v[j + 2] = z; } before.set(p); }
    l.push([most, `${f || 'plain'} to ${e.id} ${k}, ${where}`]);
  }
  l.sort((a, b) => b[0] - a[0]); t.ok(l[0][0] < 0.2, `${l.length} beginnings, from whatever the arms were doing: no joint changes its speed by more than ${(100 * l[0][0]).toFixed(1)} cm (${l[0][1]})`);
}
const upper = wheel.filter((e) => e.walks);
for (const under of ['sit', 'lie']) for (let u = 0; u < 3; u++) if (nth(EMOTES[at(under)], u).rests) for (const e of [upper[(u * 2) % upper.length], upper[(u * 2 + 1) % upper.length]]) {
  G.gestured.set(under, u); G.gestured.set(e.id, u); rest(); G.gesture(at(under)); s.run(4); fresh(); go(0.05); G.gesture(at(e.id)); go(1); const on = G.emote?.back?.e.id === under && G.emote.e.id === e.id; go((nth(e, u).length ?? 3) + 0.5);
  if (!on || G.emote?.e.id !== under) twice.push(`${e.id} while ${under}: ${G.emote?.e.id}`); note('on the ground', `${e.id} ${u} in ${under} ${u}`);
}
t.ok(!twice.length, `who sits or lies can wave, and goes on sitting ${twice.join('; ')}`);
rest(); G.gestured.set('lie', 1); G.gesture(at('lie')); s.run(4); fresh(); G.gesture(at('wave')); go(0.4); { const up = !!G.rising; go(1.4); t.ok(up && G.emote?.e.id === 'wave' && !G.emote.back, 'whoever lies on the belly with the chin on the fists gets up to wave'); note('on the ground', 'wave from the belly'); }
rest(); G.gesture(at('sit')); s.run(3); fresh(); G.gesture(at('bow')); go(0.3); const up = !!G.rising; go(1.2); t.ok(up && G.emote?.e.id === 'bow', `and gets up to bow: ${G.emote?.e.id}`); note('on the ground', 'bow from sitting');
rest(); G.gesture(at('sit')); s.run(3); G.gesture(at('wave')); s.run(1); keys(true); fresh(); go(1.5); t.ok(!G.emote && Math.hypot(P.vx, P.vz) > 1, 'or walks off in the middle of it'); note('on the ground', 'wave in sit, walking off');
// On a bench: seen from outside, and through one's own eyes too.
for (const eye of ['third', 'first']) {
  keys(false); G.emote = null; s.store.data.camera.foot = eye; const Z = { x: 965.8, z: -1024.7, yaw: (-94 * Math.PI) / 180 }; await s.put(Z.x - Math.sin(Z.yaw) * 0.8, Z.z - Math.cos(Z.yaw) * 0.8, Z.yaw + 2); s.run(0.6); s.tap('KeyE'); s.run(5);
  const l = []; for (const id of ['clap', 'shrug', 'wave']) { s.run(0.6); const h = B.handR * 3, y = A.body.p.slice(h, h + 3), said = s.said.length; fresh(); go(0.05); G.gesture(at(id)); let up = 0; s.run(1.6, () => { seen(); up = Math.max(up, Math.hypot(...y.map((v, e) => A.body.p[h + e] - v))); }); go(3.5); if (eye === 'third') note('on the ground', `${id} on a bench`); /* with one's own eyes the picture changes to the one from outside and back, and the figure with it */ l.push(!!sitting(G) && up > 0.15 && !G.emote && s.said.length === said); }
  G.gesture(at('dance')); s.run(0.3); const no = !G.emote; s.tap('KeyE'); s.run(2.5); t.ok(sitting(G) === null && no && l.every(Boolean), `on a bench one can clap, shrug and wave, but not dance (${eye} person: ${l.join(', ')}, ${no}, up again ${!sitting(G)})`);
}
for (const [kind, l] of Object.entries(rows)) { l.sort((a, b) => b[0] - a[0]); if (process.env.WHERE) for (const [j, name, where, far] of l) console.log(`     ${kind[0]}${kind[8] ?? ''} ${(j * 100).toFixed(1)} ${(far * 100).toFixed(1)} ${name}: ${where}`); const [j, name, where] = l[0]; t.ok(j < 0.17, `${kind}: ${l.length} changes, the speed of a joint never changes by more than ${(j * 100).toFixed(1)} cm from one picture to the next (${name}, ${where})`); }
t.done();
