import '../../../tests/sim/env.mjs';
import * as THREE from 'three';
import { ready } from '../../../src/anim/clips';
import { Figure } from '../../../src/anim/figure';
import { fingers } from '../../../src/anim/solve';
import { FRESH } from '../../../src/core/save';
import { solid } from '../../../src/game/art';
import { Athlete } from '../../../src/landmarks/courts/figure';
import { paddle, racket as strung } from '../../../src/landmarks/courts/look';
import { PICKLE, Rally, skill, TENNIS } from '../../../src/landmarks/courts/rally';
import { PADDLE } from '../../../src/landmarks/courts/strokes';
import { Shape } from '../../../src/world/build/shape';
import { Canvas, seen, triangles } from '../../../tests/sim/draw.mjs';
import { dice, Hand, PEOPLE } from '../../../tests/sim/rackets.mjs';
await ready;
const a = process.argv.slice(2), file = a.shift(), o = { who: 'near', from: '3', n: '24', dt: '0.08', cols: '6', seed: '1', mode: 'hit', s: '0.4', as: 'ordinary', view: 'behind', wide: '4.6' };
while (a.length) { const k = a.shift().slice(2); o[k] = a[0] && !a[0].startsWith('--') ? a.shift() : '1'; }
const K = o.pickle ? PICKLE : o.clay ? { ...TENNIS, up: 0.74, on: 0.62 } : TENNIS, rnd = dice(Number(o.seed)), r = new Rally(rnd, o.mode, K), hand = new Hand({ ...PEOPLE[o.as], soft: Number(o.soft ?? 0), drop: 0.5, net: Number(o.net ?? 0) }, rnd), W = { world: (x, z) => [x, z], local: (x, z) => [x, z], y: () => 0, yaw: (f) => (f > 0 ? -Math.PI / 2 : Math.PI / 2) };
if (o.mode === 'points') r.skill = skill(Number(o.s), K, 0.15, 0.1); if (o.clay) r.grip = 7;
r.begin(o.serves === 'far' ? -1 : 1);
const me = new Athlete(3), p = o.who === 'near' ? r.near : r.far, F = new Figure(), bat = new Shape(), ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshLambertMaterial({ color: 0xc8dc3a }));
F.dress({ ...FRESH.look }); me.clay = !!o.clay; if (o.pickle) me.long = PADDLE; if (o.pickle) paddle(bat, 0x2f6f9c); else strung(bat, 0xc8432f);
const tool = solid(bat), H = 1 / 120, n = Number(o.n), dt = Number(o.dt), cols = Number(o.cols), cw = Number(o.w ?? 250), ch = Number(o.h ?? 170), k = cw / Number(o.wide), C = new Canvas(cols * cw, Math.ceil(n / cols) * ch), angle = { behind: [-Math.PI / 2, 0.3], front: [Math.PI / 2, 0.2], side: [0, 0.12], quarter: [-0.8, 0.25] }[o.view], eye = seen(angle);
let t = 0, started = -1, shot = 0, cx = 0, cz = 0, q = { x: 0, y: 0, z: 0 };
const step = () => { const [x, z] = o.mode === 'both' ? [0, 0] : hand.act(r, (s) => r.press(s), () => r.release(), H); r.step(H, x, z); me.update(H, r, p, W); r.events.length = 0; t += H; if (r.done && started < 0) r.begin(o.serves === 'far' ? -1 : 1); };
const [kind, moment = 'any'] = (o.when ?? '').split(':');
while (started < 0 && t < 300) { step(); if (t >= Number(o.from) && (!kind || (kind === 'kind' ? p.stroke?.hit && (moment === p.stroke.kind || (moment === 'volley' && p.stroke.volley && p.stroke.kind === 'fore') || (moment === 'backvolley' && p.stroke.volley && p.stroke.kind === 'back') || (moment === 'soft' && p.stroke.soft)) : kind === 'phase' ? r.phase === moment : kind === 'serve' ? p.stroke?.kind === 'serve' && p.stroke.from + Number(o.skip ?? 0) <= r.t : kind === 'over' ? !!p.meet?.over : kind === 'coming' ? r.phase === 'live' && r.turn === p.face && p.meet && (moment === 'any' || (moment === 'back') === p.meet.back) : true))) started = t; }
cx = p.x; cz = p.z; if (o.mode !== 'both' && kind !== 'phase') cz = p.z + (p.meet && 'pz' in p.meet ? (p.meet.pz - p.z) / 2 : 0);
for (; shot < n; shot++) {
  const X0 = (shot % cols) * cw, Y0 = Math.floor(shot / cols) * ch, f = p.face;
  F.root.position.set(f * (me.x - cx), 0, f * (me.z - cz)); F.root.rotation.set(0, me.yaw + Math.PI / 2 - (f > 0 ? 0 : Math.PI), 0);
  for (const i of [0, 1]) fingers(F.bend, i, me.grip[i]); F.set(me.body);
  if (r.phase === 'ready' && me.ball) q = { x: p.x, y: 0, z: p.z };
  const T = triangles(F.root), y = new THREE.Vector3(...me.hold.r).normalize(), x = new THREE.Vector3(...me.hold.n); x.addScaledVector(y, -x.dot(y)).normalize();
  tool.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y))); tool.position.set(...me.hold.g).addScaledVector(y, -0.06);
  const holder = new THREE.Group(); holder.position.copy(F.root.position); holder.rotation.copy(F.root.rotation); holder.add(tool); triangles(holder, undefined, T);
  if (r.ball(q)) { ball.position.set(f * (q.x - cx), q.y, f * (q.z - cz)); if (Math.abs(ball.position.x) < 3.5) triangles(ball, undefined, T); }
  const cell = { x0: X0, y0: Y0, w: cw, h: ch, ox: X0 + cw / 2, oy: Y0 + ch - (o.view === 'side' ? 22 : 40), k };
  if (shot % 2) C.box(X0, Y0, cw, ch, [243, 241, 235]);
  for (let m = -5; m <= 5; m++) for (const [A, B] of [[[m / 2, 0, -3], [m / 2, 0, 3]], [[-2, 0, m / 2], [2, 0, m / 2]]]) { const u = eye(...A), v = eye(...B), c = (e) => [Math.max(X0, Math.min(X0 + cw - 1, cell.ox + e[0] * k)), Math.max(Y0, Math.min(Y0 + ch - 1, cell.oy - e[1] * k))]; const [s, e] = [c(u), c(v)]; C.line(s[0], s[1], e[0], e[1], [205, 203, 195], 0.8); }
  C.clear(); C.mesh(T, eye, cell); C.text(X0 + 3, Y0 + 3, `${(t - started).toFixed(2)} ${me.move} ${me.at.toFixed(2)}${me.run ? ' run' : ''} v${Math.hypot(p.vx, p.vz).toFixed(1)} ${r.phase === 'live' ? (r.turn === p.face ? 'mine' : 'theirs') : r.phase}`, [120, 118, 110]);
  for (let e = 0; e < dt - 1e-6; e += H) step();
}
C.save(file); console.log(`${file} ${cols * cw}x${Math.ceil(n / cols) * ch}`); process.exit(0);
