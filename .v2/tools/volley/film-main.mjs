import '../../../tests/sim/env.mjs';
import * as THREE from 'three';
import { Canvas, triangles } from '../../../tests/sim/draw.mjs';
import { Bot, PLAYERS, random } from '../../../tests/sim/volleybot.mjs';
import { FRESH } from '../../../src/core/save';
import { Avatar } from '../../../src/game/avatar';
import { ready } from '../../../src/anim/clips';
import { Athlete } from '../../../src/landmarks/volley/figure';
import { fwd, Match, NET, WIDE } from '../../../src/landmarks/volley/match';

await ready;
const a = process.argv.slice(2), file = a.shift(), o = { from: '3', step: '0.12', n: '24', cols: '4', seed: '5', who: 'good', foe: '0.4', size: '480x230', eye: 'side' };
for (let i = 0; i < a.length; i += 2) o[a[i].slice(2)] = a[i + 1];
const [W, H] = o.size.split('x').map(Number), n = Number(o.n), cols = Number(o.cols), rnd = random(Number(o.seed)), foe = Number(o.foe);
const m = new Match(rnd, true, 8, [0.5, 0.5, foe, foe]), bot = new Bot(m, PLAYERS[o.who], rnd); m.start(0);
const tops = ['red', 'white', 'navy', 'navy'], A = tops.map((top, i) => new Avatar({ ...FRESH.look, top, bottom: i ? 'shorts' : 'jeans', skin: ['tan', 'deep', 'light', 'brown'][i], hair: ['short', 'long', 'buzz', 'bun'][i] })), men = m.men.map((_, i) => new Athlete(0.13 + i * 0.27));
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), new THREE.MeshLambertMaterial({ color: 0xf2c83a })), net = new THREE.Group(), blue = new THREE.MeshLambertMaterial({ color: 0x3f6f9e }), tape = new THREE.MeshLambertMaterial({ color: 0xf4f2ea });
for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), blue); p.position.set(0, 1.3, s * (WIDE + 0.6)); net.add(p); }
for (const y of [NET, NET - 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, WIDE * 2 + 1.2), tape); t.position.set(0, y - 0.03, 0); net.add(t); }
const slip = [], step = 1 / 60, was = men.map(() => [null, null]);
let touched = '';
function tick(k = true) {
  bot.step(); m.step(step);
  for (const e of m.news.splice(0)) if (e.what === 'touch') touched = `${e.man.id} ${e.kind} ${e.q.toFixed(2)}`;
  const b = m.where();
  m.men.forEach((q, i) => {
    // As volley.ts does it: ready while the ball is in play or about to be, else at ease.
    const live = m.phase === 'rally' || m.phase === 'toss' || (m.phase === 'ready' && m.holds(m.serving)), holds = m.holds(q);
    const S = men[i].update(step, { x: q.x, z: q.z, vx: q.vx, vz: q.vz, face: q.face, doing: q.doing, t: m.t, look: holds && !q.doing ? null : b, ready: (live ? 1 : 0.35) * (holds ? 0.3 : 1), holds, calm: !live || (m.phase === 'ready' && q === m.serving) });
    // Feet that stand on the sand before and after must not have moved.
    for (const f of [0, 1]) { const p = S.p.feet[f], e = -S.p.toe[f], u = (f ? 1 : -1) * (S.p.out[f] + 0.1), l = 0.115 * Math.cos(e) - 0.045 * Math.sin(e), [x, z] = fwd(q.face, p[0] + l * Math.cos(u), p[2] - l * Math.sin(u)), now = [q.x + x, q.z + z, p[1] - 0.115 * Math.sin(e) - 0.045 * Math.cos(e)], w = was[i][f]; if (k && w && w[2] < 0.034 && now[2] < 0.034 && S.p.hip[1] > 0.5) slip.push([Math.hypot(now[0] - w[0], now[1] - w[1]) / step, i, m.t, q.doing?.move ?? 'run']); was[i][f] = now; }
  });
  return b;
}
const want = o.until, man = o.man === undefined ? null : Number(o.man);
while (m.t < Number(o.from)) tick();
if (want) for (let k = 0; k < 60 * 240; k++) { tick(); const p = m.plan; if (p && (p.kind === want || p.move === want) && (man === null || p.man.id === man) && p.at - m.t < 1.25) break; if (want === 'block' && m.men.some((q) => q.doing?.move === 'block')) break; if (want === 'serve' && m.phase === 'toss' && (man === null || m.serving.id === man)) break; }
const cam = new THREE.PerspectiveCamera(46, W / H, 0.1, 100), rows = Math.ceil(n / cols), C = new Canvas(cols * W, rows * H, [233, 214, 170]), V = new THREE.Vector3(), R = new THREE.Matrix3();
for (let k = 0; k < n; k++) {
  let b; for (let t = 0; t < Number(o.step) - 1e-6; t += step) b = tick();
  const me = m.men[man ?? 0];
  if (o.eye === 'side') { cam.position.set(-2.5, 3.4, 15); cam.lookAt(0.4, 1.6, 0); } else if (o.eye === 'behind') { cam.position.set(-15, 5, 0); cam.fov = 55; cam.lookAt(0, 0.8, 0); } else { cam.position.set(me.x - 0.6, 1.7, me.z + 5.2); cam.fov = 40; cam.lookAt(me.x, 1.15, me.z); }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); R.setFromMatrix4(cam.matrixWorldInverse);
  const x0 = (k % cols) * W, y0 = Math.floor(k / cols) * H, f = H / 2 / Math.tan((cam.fov * Math.PI) / 360), eye = (x, y, z, dir) => { V.set(x, y, z); if (dir) { V.applyMatrix3(R); return [V.x, V.y, V.z]; } V.applyMatrix4(cam.matrixWorldInverse); return [V.x / -V.z, V.y / -V.z, V.z]; }, cell = { x0, y0, w: W, h: H, ox: x0 + W / 2, oy: y0 + H / 2, k: f };
  const L = (x1, z1, x2, z2, c) => { for (let i = 0; i < 12; i++) { const p = eye(x1 + (x2 - x1) * i / 12, 0, z1 + (z2 - z1) * i / 12), q = eye(x1 + (x2 - x1) * (i + 1) / 12, 0, z1 + (z2 - z1) * (i + 1) / 12); if (p[2] < -0.5 && q[2] < -0.5) { const [u0, v0, u1, v1] = [cell.ox + p[0] * f, cell.oy - p[1] * f, cell.ox + q[0] * f, cell.oy - q[1] * f]; if (Math.min(u0, u1) > x0 && Math.max(u0, u1) < x0 + W && Math.min(v0, v1) > y0 && Math.max(v0, v1) < y0 + H) C.line(u0, v0, u1, v1, c); } } };
  for (const z of [-4, 4]) L(-8, z, 8, z, [70, 110, 160]); for (const x of [-8, 0, 8]) L(x, -4, x, 4, x ? [70, 110, 160] : [205, 186, 142]);
  C.clear();
  m.men.forEach((q, i) => { A[i].snap(men[i].S.p); A[i].root.position.set(q.x, -0.02, q.z); A[i].root.rotation.set(0, q.face, 0); C.mesh(triangles(A[i].root), eye, cell, { under: false }); const s = [0.45, 0.04]; const p = eye(q.x, 0, q.z); void s; void p; });
  ball.position.set(b.x, b.y, b.z); C.mesh(triangles(ball), eye, cell, { under: false }); C.mesh(triangles(net), eye, cell, { under: false });
  C.box(x0, y0, 1, H, [150, 140, 110]); C.box(x0, y0, W, 1, [150, 140, 110]);
  C.text(x0 + 5, y0 + 4, `${m.t.toFixed(2)} ${m.phase} ${m.pts.join(':')} ${touched}`, [60, 50, 30]);
}
C.save(file);
slip.sort((p, q) => q[0] - p[0]);
const mean = slip.reduce((s, p) => s + p[0], 0) / (slip.length || 1), by = {};
for (const [v, , , k] of slip) { by[k] ??= [0, 0]; by[k][0] += v; by[k][1]++; }
console.log(`${file}: ${m.t.toFixed(1)} s played; standing feet slide ${(mean * 100).toFixed(1)} cm/s on average, 99th ${((slip[Math.floor(slip.length * 0.01)]?.[0] ?? 0) * 100).toFixed(0)} cm/s, by what they do: ${Object.entries(by).map(([k, [s, c]]) => `${k} ${((s / c) * 100).toFixed(1)}`).join(', ')}`);
console.log('worst:', slip.slice(0, 5).map(([v, i, t, k]) => `${(v * 100).toFixed(0)} cm/s man ${i} at ${t.toFixed(2)} ${k}`).join('; '));
process.exit(0);
