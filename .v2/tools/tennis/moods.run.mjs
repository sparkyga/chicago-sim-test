import '../../../tests/sim/env.mjs';
import * as THREE from 'three';
import { ready } from '../../../src/anim/clips';
import { Figure } from '../../../src/anim/figure';
import { fingers } from '../../../src/anim/solve';
import { FRESH } from '../../../src/core/save';
import { solid } from '../../../src/game/art';
import { Athlete } from '../../../src/landmarks/courts/figure';
import { racket as strung } from '../../../src/landmarks/courts/look';
import { Shape } from '../../../src/world/build/shape';
import { Canvas, seen, triangles } from '../../../tests/sim/draw.mjs';
await ready;
// What somebody does while no ball is in play, one row each: node moods.mjs out.png [mood …] [--view front|side|quarter] [--dt 0.2] [--n 10]
const a = process.argv.slice(2), file = a.shift(), o = { view: 'quarter', dt: '0.2', n: '10', from: '0' }, list = [];
while (a.length) { const k = a.shift(); if (k.startsWith('--')) o[k.slice(2)] = a.shift(); else list.push(k); }
const moods = list.length ? list : ['', 'fist', 'low', 'out', 'clap', 'wave', 'strings'], n = Number(o.n), dt = Number(o.dt), cw = 150, ch = 170, C = new Canvas(n * cw, moods.length * ch), eye = seen({ front: [Math.PI / 2, 0.12], side: [0, 0.1], quarter: [0.75, 0.2], behind: [-Math.PI / 2, 0.2] }[o.view]), k = 66;
const bat = new Shape(), ball = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshLambertMaterial({ color: 0xc8dc3a })); strung(bat, 0xc8432f); const tool = solid(bat);
moods.forEach((m, row) => {
  const me = new Athlete(3), F = new Figure(), w = { x: 0, y: 0, z: 0, yaw: -Math.PI / 2, vx: 0, vz: 0 }; F.dress({ ...FRESH.look });
  for (let t = 0; t < 1; t += 1 / 60) me.stroll(1 / 60, w);
  me.feel(m); for (let t = 0; t < Number(o.from); t += 1 / 60) me.stroll(1 / 60, w);
  for (let i = 0; i < n; i++) {
    for (let t = 0; t < dt - 1e-6; t += 1 / 60) me.stroll(1 / 60, w);
    const X0 = i * cw, Y0 = row * ch; F.root.position.set(0, 0, 0); F.root.rotation.set(0, 0, 0);
    for (const s of [0, 1]) fingers(F.bend, s, me.grip[s]); F.set(me.body);
    const T = triangles(F.root), y = new THREE.Vector3(...me.hold.r).normalize(), x = new THREE.Vector3(...me.hold.n); x.addScaledVector(y, -x.dot(y)).normalize();
    tool.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y))); tool.position.set(...me.hold.g).addScaledVector(y, -0.06); triangles(tool, undefined, T);
    if (me.ball) { ball.position.set(...me.ball); triangles(ball, undefined, T); }
    if (i % 2) C.box(X0, Y0, cw, ch, [243, 241, 235]);
    const cell = { x0: X0, y0: Y0, w: cw, h: ch, ox: X0 + cw / 2, oy: Y0 + ch - 16, k }; C.clear(); C.mesh(T, eye, cell); C.text(X0 + 3, Y0 + 3, `${m || 'rest'} ${(Number(o.from) + (i + 1) * dt).toFixed(2)}`, [120, 118, 110]);
  }
});
C.save(file); console.log(file, n * cw, moods.length * ch); process.exit(0);
