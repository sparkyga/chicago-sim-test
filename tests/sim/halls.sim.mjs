// Elks National Memorial and Lincoln Park Conservatory: every room on foot, everything there is to do, and no place to get stuck in.
import { boot, dice, suite } from './boot.mjs';
import { HALL } from '../../src/landmarks/elks/plan';
import { SITE, X } from '../../src/landmarks/conservatory/plan';
import { roomAt } from '../../src/landmarks/conservatory/house';

const t = suite('halls'), s = await boot({ radius: 120 }), { game: G, world: W, player: P, store, said, stage } = s, cam = stage.camera, xp = () => store.data.xp;
let c = 1, q = 0, X0 = 0, Z0 = 0;
/** Positions below are in the frame of a building: x and z along its walls. */
const frame = (o) => { c = Math.cos(o.a); q = Math.sin(o.a); X0 = o.x; Z0 = o.z; };
const at = (x, z) => [X0 + x * c + z * q, Z0 - x * q + z * c], me = () => { const X = P.x - X0, Z = P.z - Z0; return { x: X * c - Z * q, z: X * q + Z * c, y: P.y }; };
const walk = (x, z, near = 0.45, secs = 14) => { const [X, Z] = at(x, z); for (let i = 0; i < secs * 10; i++) { if (Math.hypot(P.x - X, P.z - Z) < near) return true; s.face(X, Z); s.hold(['KeyW'], 0.1); } return false; };
/** Follow points; says which one cannot be reached and where the player stands then. */
const trod = [];
const tour = (...pts) => { trod.push(...pts); for (const p of pts) if (!walk(...p)) { const m = me(); return `cannot reach ${p} from ${m.x.toFixed(1)}, ${m.z.toFixed(1)}, ${m.y.toFixed(2)}`; } return ''; };
const stand = (x, z, y, yaw = P.yaw) => { [P.x, P.z] = at(x, z); P.y = y; P.vx = P.vy = P.vz = 0; P.yaw = yaw; P.eyeY = y + 1.66; P.grounded = true; s.run(0.3); };
const prompt = () => G.prompts.current?.label ?? '';
/** Press E on whatever is offered: the label, the XP it gave, and what was said. */
/** Until the person has said it and one can talk to them again, however long the sentence is. */
const heard = () => { s.run(1); s.run(20, () => /^Talk to/.test(prompt())); };
const use = () => { s.frame(); const l = prompt(), a = xp(), n = said.length; s.tap('KeyE'); return [l, xp() - a, said.slice(n).join(' | ')]; };

// ---------------------------------------------------------------- Elks
frame(HALL);
await s.go(858, -1369, { face: [858, -1369] }); s.run(0.5);
let m = me(), r;
t.ok(m.x > 30 && Math.abs(m.z) < 6 && Math.abs(P.yaw - Math.PI / 2) < 0.3, `a teleport to the memorial ends in front of it, facing it (${m.x.toFixed(0)} m out)`);
r = tour([27, 0.2], [17.5, 0.2]); t.ok(!r && Math.abs(P.y - 8.6) < 0.05, `up both flights of steps to the terrace ${r}`);
r = tour([13, 0], [1, 0]); t.ok(!r && Math.abs(P.y - 8.7) < 0.03 && prompt() === 'Look up', `through the door to the star, which offers "${prompt()}" ${r}`);
s.tap('KeyE'); const on = !!G.act; s.run(4.5); const up = cam.rotation.x, spot = me(); s.run(8);
t.ok(on && up > 1.35 && !G.act && Math.abs(cam.rotation.x) < 0.3 && Math.hypot(me().x - spot.x, me().z - spot.z) < 0.05, `the view tips up to the dome (${up.toFixed(2)}) and comes back by itself`);
const ends = {}; s.tap('KeyE'); s.run(2.5); s.tap('KeyE'); s.run(2); ends.key = !G.act; s.tap('KeyE'); s.run(2); s.hold(['KeyS'], 0.3); s.run(2); ends.step = !G.act; walk(0.5, 0);
s.tap('KeyE'); s.run(2); ends.mid = !!G.act; await s.go(1793, 214); s.run(0.5); ends.teleport = !G.act && Math.abs(cam.rotation.x) < 0.2;
t.ok(Object.values(ends).every(Boolean), `E, a step or a teleport end it early ${JSON.stringify(ends)}`);

await s.put(...at(34.3, 8), 0, 6); r = tour([33.7, 13.3, 0.35]); const pats = [use(), use(), use()];
t.ok(!r && pats[0][0] === 'Pat the elk' && pats[0][1] === 5 && pats[1][1] === 0 && pats[2][1] === 0 && new Set(pats.map((p) => p[2])).size === 3, `the elk gives ${pats.map((p) => p[1]).join(', ')} XP: ${pats[0][2]} ${r}`);
r = tour([34.3, 7], [27, 0.2], [17, 0], [12, 0], [8.0, 4.0, 0.4]); s.run(1.2); const guide = G.locals.list.find((l) => l.id === 'elks-guide'), tips = guide.lines.map(() => { const u = use(); heard(); return u; }), again = use();
t.ok(!r && /^Talk to Merle/.test(tips[0][0]) && tips[0][1] === 20 && tips.at(-1)[1] === 5 && again[1] === 0, `the guide has ${tips.length} things to say: ${tips.map((u) => u[1]).join(', ')}, then ${again[1]} XP ${r}`);

const rnd = dice(5), bad = [];
for (let i = 0; i < 90; i++) { stand((rnd() - 0.5) * 9, (rnd() - 0.5) * 9, 8.7, rnd() * 6.283); s.hold(['KeyW', 'ShiftLeft', ...(i % 3 ? [] : ['Space'])], 1.6); m = me(); const d = Math.hypot(m.x, m.z); if ((d > 11.15 && !(m.x > 0 && Math.abs(m.z) < 1.6)) || m.y < 8.55 && m.x < 19 || m.y > 10.5) bad.push(`${m.x.toFixed(1)},${m.z.toFixed(1)},${m.y.toFixed(1)}`); }
t.ok(!bad.length, `90 runs in the round room end at a wall or go out by the door ${bad.slice(0, 5)}`);
{ stand(0, 0, 41.5); s.run(1.5); const top = P.y; stand(6, 0, 39.5); s.run(1.2); const side = P.y; stand(0, 14.4, 18.5); s.run(1); const ledge = P.y; stand(-19, 30, 19); s.run(1);
  t.ok(Math.abs(top - 40.1) < 0.15 && side > 36.5 && Math.abs(ledge - 16.9) < 0.05 && Math.abs(P.y - 17) < 0.05, `skylight ring, dome, colonnade and wing all carry (${[top, side, ledge, P.y].map((y) => y.toFixed(1))})`); }
{ const was = xp(); store.data.xp = 1e6; stand(0, 0, 8.7); s.tap('Digit2'); s.run(0.2); const fly = s.garage.riding; let high = 0, wide = 0; const see = () => { m = me(); high = Math.max(high, m.y); wide = Math.max(wide, Math.hypot(m.x, m.z)); }; s.hold(['Space', 'ShiftLeft'], 7, see); s.hold(['KeyW', 'Space'], 4, see); s.hold(['KeyC'], 9, see); s.tap('KeyE'); s.run(0.4); s.garage.retire(true); store.data.xp = was;
  t.ok(fly && high > 20 && high < 38.6 && wide < 11.4, `the dome holds a jetpack from below (up to ${high.toFixed(1)} m)`); }

// ---------------------------------------------------------------- Conservatory
frame(SITE); trod.length = 0;
await s.go(1223.7, -425.6, { face: [1223.7, -425.6] }); s.run(0.5); m = me();
t.ok(m.z > 26 && m.z < 30 && Math.abs(m.x) < 4, `a teleport to the conservatory ends at its front steps (${m.x.toFixed(1)}, ${m.z.toFixed(1)})`);
r = tour([0.3, 25], [0, 22], [-1.4, 15.3]); t.ok(!r && Math.abs(P.y - 6.86) < 0.03, `in by the front door ${r}`);
s.run(0.8); const gardener = G.locals.list.find((l) => l.id === 'conservatory-gardener'), talk = gardener.lines.map(() => { const u = use(); heard(); return u; });
t.ok(/^Talk to Odalys/.test(talk[0][0]) && talk[0][1] === 20 && talk.slice(1).every((u) => u[1] === 5), `the gardener talks: ${talk.map((u) => u[1]).join(', ')} XP`);
const read = {}, go = (name, label, ...pts) => { const e = tour(...pts); let l = null; if (label) l = read[label] = use(); t.ok(!e && (!l || (l[0] === 'Read the label' && l[1] === 10)), `${name}${l ? `: ${l[2]}` : ''} ${e}`); return e; };
go('fig', 'fig', [0, 13.6]);
go('west side of the palm house', 'coconut', [-4.6, 12.7], [-6.9, 8.5], [-8.7, 5.0], [-12.8, 5.8], [-17.6, 5.4], [-19.6, 1.5], [-18.6, -3.0], [-15, -6.3], [-8.3, -7.6]);
go('into the fern room', 'cycad', [-3, -7.8], [5.9, -7.8], [6, -12.8], [5.95, -13.7]);
const high = P.y; go('down the ramp', null, [3.6, -13.8], [2.1, -15.3], [2.3, -17.2], [4.4, -18.9], [7, -19.4]); const low = P.y;
t.ok(high - low > 1.35, `the ferns lie ${(high - low).toFixed(2)} m lower`);
go('up the steps and down again', null, [9.3, -18.6], [10.4, -16.8], [10.3, -15.4], [8.4, -13.9], [10.3, -15.4], [9.4, -18.6]);
go('through the hollow and up both stairs to the show house', null, [6.8, -20.2], [4.5, -22.8], [3.5, -25], [3.8, -28.5], [5.6, -31.4], [3.2, -32.2], [2.0, -33.5], [3.4, -36.3], [5.66, -37], [8.2, -36.5], [9.9, -33.5], [8.6, -32.2], [5.8, -31.6], [8.6, -32.1], [9.9, -33.5], [8.2, -36.5], [5.66, -37], [5.6, -40.2]);
go('show house', 'show', [4.9, -43.6], [0, -43.86], [-4.2, -43.8], [-5.4, -41.8], [-7.6, -41.3], [-9.2, -42.3], [-11.2, -40.3], [-11.75, -40.2]);
go('round its far loop', null, [-13.6, -41.3], [-16.5, -42.6], [-17.7, -44.7], [-16.4, -46.8], [-12, -47.3], [-9.4, -46.6], [-6.5, -46.6], [-4.6, -45.6], [-4.4, -43.9], [-5.4, -41.8], [-7.6, -41.3], [-9.6, -41.3], [-11.7, -39.9]);
go('orchid house', 'vanilla', [-11.7, -37.5], [-10.95, -33], [-10.6, -27.5], [-11.6, -23.3], [-12.45, -20.4]);
t.ok(/All five/.test(read.vanilla[2]) && !/All five/.test(read.show[2]), 'the last of the five says so');
go('back to the palms', null, [-12.1, -18.2], [-11.2, -14.5], [-11.2, -8.2], [-8.3, -7.6]);
const twice = use(); t.ok(twice[0] === 'Read the label' && twice[1] === 0 && twice[2].length > 20, 'reading a label again gives the line and no XP');
go('the strip behind the staff door', null, [-4.5, -8.0], [-4.5, -12], [-4.2, -30], [-4.5, -9.2], [-3, -7.8]);
go('to the bench', null, [5.9, -7.8], [11.8, -7.4], [16.2, -4.4], [17.6, -1], [16.6, 1.4], [12.4, 1.6]);
{ const u = use(), sat = !!G.act; s.run(1.5); const eye = P.eyeY - P.y; s.tap('KeyE'); s.run(0.6); const e1 = !G.act && Math.abs(P.y - 6.86) < 0.05; walk(12.4, 1.6); use(); s.run(1); const s2 = !!G.act; s.hold(['KeyW'], 0.4); const e2 = !G.act; walk(12.4, 1.6); use(); s.run(1); const s3 = !!G.act; await s.go(1793, 214); s.run(0.5); const e3 = !G.act && Math.abs(P.eyeY - P.y - 1.66) < 0.1;
  t.ok(u[0] === 'Sit down' && sat && Math.abs(eye - 1.17) < 0.05 && e1 && s2 && e2 && s3 && e3, `sitting down (eyes at ${eye.toFixed(2)} m), and up again by E, by a step and by a teleport ${[sat, e1, s2, e2, s3, e3]}`); }
{ await s.put(...at(2.4, 22.9), 0, 7); s.run(0.3); const u = use(); s.run(1); t.ok(u[0] === 'Sit down' && !!G.act, 'the bench inside the door too'); s.tap('KeyE'); s.run(0.5); }
{ const wet = [], dry = [], under = (x, z, y = 8.5) => { const [X, Z] = at(x, z); return !!G.rooms.at(X, y, Z); }; stand(0, 20, 6.9); s.conditions.rain = 0.9; s.run(0.3); const seen = stage.air.sheltered; s.conditions.rain = 0;
  for (const [x, z] of trod) if (z < 24.4 && !(x > -5.3 && x < -2 && z < -10 && z > -38.3) && !under(x, z, z < -17 && z > -34 && x > -2 ? 7.1 : 8.5)) wet.push(`${x},${z}`); for (const [x, z] of [[0, 33], [-3.7, -25], [-30, 0], [20, 13], [18, -14], [-18, -25], [0, -52]]) if (under(x, z)) dry.push(`${x},${z}`);
  t.ok(seen && !wet.length && !dry.length, `rain stays off all ${trod.length} spots walked under glass ${wet} and falls outside ${dry}`); }
{ const wrong = []; stand(0, 20, 6.9);
  for (let i = 0; i < 108; i++) { const [a, b, y] = [[0, 20, 6.9], [-8, 5, 6.9], [15, -6, 6.9], [6.3, -21.5, 5.5], [3.6, -27, 5.5], [-11.5, -25, 6.9], [-11, -40.2, 6.9], [2, -43.8, 6.9], [5.6, -37, 6.9]][i % 9]; stand(a, b, y, rnd() * 6.283); s.hold(['KeyW', 'ShiftLeft', ...(i % 4 ? [] : ['Space'])], 1.8); m = me(); if ((m.z > 11.9 && m.z < 24.5 && Math.abs(m.x) > 10.3) || Math.abs(m.x) > 25.9 || m.z < -49.4 || (m.x > 15.7 && m.z < -11.5) || m.y < 5.2) wrong.push(`${m.x.toFixed(1)},${m.z.toFixed(1)},${m.y.toFixed(1)}`); }
  t.ok(!wrong.length, `108 runs under glass, none through it ${wrong.slice(0, 5)}`); }
// Jump about anywhere, over rails and rocks: is there always a way on?
for (const [name, o, spots] of [['conservatory', SITE, [[0, 20, 6.9], [-8, 5, 6.9], [15, -6, 6.9], [6.3, -21.5, 5.5], [3.6, -27, 5.5], [-11.5, -25, 6.9], [-11, -40.2, 6.9], [2, -43.8, 6.9], [9.4, -33, 5.8], [0, 34, 6.4]]], ['memorial', HALL, [[0, 0, 8.7], [17.5, 0, 8.7], [14, 12, 8.7], [14, -12, 8.7], [-0.4, 20, 8.7], [-0.4, -20, 8.7], [-8, 20, 8.7], [-8, -20, 8.7], [24, 30, 6], [-29, 10, 6]]]]) {
  frame(o); await s.put(...at(...spots[0]), 0, 9); const stuck = [];
  for (let n = 0; n < 60; n++) { const [a, b, y] = spots[n % spots.length]; stand(a, b, y); for (let k = 0; k < 5; k++) { P.yaw = rnd() * 6.283; s.hold(rnd() < 0.75 ? ['KeyW', 'Space'] : ['KeyW'], 0.5 + rnd()); } s.run(0.4); const p = [P.x, P.y, P.z]; let far = 0; for (let d = 0; d < 12 && far < 1.2; d++) { [P.x, P.y, P.z] = p; P.vx = P.vy = P.vz = 0; P.grounded = true; P.yaw = d * 0.5236; s.hold(['KeyW', 'Space'], 1.2); far = Math.max(far, Math.hypot(P.x - p[0], P.z - p[2])); } if (far < 1.2) { [P.x, P.y, P.z] = p; m = me(); stuck.push(`${m.x.toFixed(1)},${m.z.toFixed(1)},${m.y.toFixed(1)}`); } }
  t.ok(!stuck.length, `${name}: 60 wild walks, nobody stuck ${stuck.slice(0, 6)}`);
}
// A jetpack under the glass: up, across and against everything. The front door is the only way out.
{ frame(SITE); store.data.xp = 1e6; const gone = []; let n = 0, high = 0;
  for (const [x, z, y] of [[0, 19, 7.2], [-2, 4, 7.2], [12, 0, 7.2], [-15, -4, 7.2], [6.6, -21, 5.8], [-11, -25, 7.2], [2, -43.8, 7.2], [-15.5, -42.3, 7.2]]) for (let k = 0; k < 4; k++) {
    await s.put(...at(x, z), rnd() * 6.283, y); s.garage.retire(true); s.tap('Digit2'); s.run(0.1); n++;
    let first = ''; for (let i = 0; i < 8; i++) { P.yaw = rnd() * 6.283; s.hold([['Space'], ['Space', 'KeyW'], ['Space', 'KeyW', 'ShiftLeft'], ['KeyW', 'ShiftLeft'], ['KeyW', 'KeyC']][Math.floor(rnd() * 5)], 0.6 + rnd(), () => { m = me(); high = Math.max(high, m.y); if (!first && !roomAt(m.x, m.z) && Math.abs(m.z - X.north) > 0.5 && Math.abs(m.z - X.back) > 0.5 || roomAt(m.x, m.z) && P.y > W.floor(P.x, P.z, 1e4).y - 0.05 && m.y > 8.5) first ||= `${m.x.toFixed(1)},${m.y.toFixed(1)},${m.z.toFixed(1)}`; }); }
    if (first) { const [a, , b] = first.split(',').map(Number); if (!(b > 24.3 && Math.abs(a) < 3)) gone.push(first); }
  }
  s.garage.retire(true); store.data.xp = 0; t.ok(!gone.length && high > 14, `${n} jetpack flights stay under the glass, up to ${high.toFixed(1)} m ${gone.slice(0, 5).join(' ')}`); }
t.done();
