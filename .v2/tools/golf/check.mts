// @ts-nocheck
// Numbers for the golfer's moves: do both hands stay on the grip, where is the head of the club, how fast do the joints turn.
//   node .v2/briefs/w2-lawn/run.mjs .v2/tools/golf/check.mts [iron|driver|wedge] [hold]
import '../../../tests/sim/env.mjs';
import * as THREE from 'three';
import { FRESH } from '@src/core/save';
import { Avatar } from '@src/game/avatar';
import { B } from '@src/anim/rig';
import * as G from '@src/landmarks/lawn/golfer';
const kind = process.argv[2] ?? 'iron', hold = Number(process.argv[3] ?? 0.95), A = new Avatar(FRESH.look), g = new G.Golfer(A), club = new THREE.Object3D(); g.take(kind, club); const putt = kind === 'putter', FALL = putt ? G.Golfer.fall(hold) : G.FALL, HOLD = putt ? hold * 1.35 : hold;
const dt = 1 / 240, V = new THREE.Vector3(), head = new THREE.Vector3(), way = new THREE.Vector3(), palm = (i) => { A.root.updateMatrixWorld(true); return new THREE.Vector3(0.004, -0.064, i ? 0.032 : -0.032).applyMatrix4(A.hand(i).matrixWorld); };
let worst = [0, 0], low = 9, was = null, fast = {}, jerk = 0, prev = null, prevV = null; const rows = [], hit = [], soles = [];
for (let t = 0; t < 0.3 + HOLD + FALL + 1.2; t += dt) {
  const u = t - 0.3; if (putt) { g.hard = hold; if (u < HOLD) { g.t = null; g.back = u <= 0 ? 0 : G.Golfer.rock(Math.min(hold, u / 1.35)) * Math.min(1, u / 0.12); } else { g.t = u - HOLD - FALL; g.back = G.Golfer.rock(hold); } } else if (u < hold) { g.t = null; g.back = Math.max(0, u) / 0.95; } else { g.t = u - hold - FALL; g.hard = Math.min(1.1, hold / 0.95); g.back = Math.min(1.12, hold / 0.95); }
  g.show(dt, putt ? 'putt' : 'swing', 0, 0, 0, -Math.PI / 2);
  const r = palm(0), l = palm(1), c = new THREE.Vector3(0, 0, 0).applyMatrix4(club.matrixWorld); way.set(0, -1, 0).transformDirection(club.matrixWorld); head.copy(c).addScaledVector(way, g.long);
  const wantR = c.clone().addScaledVector(way, 0.041), wantL = c.clone().addScaledVector(way, -0.041), eR = r.distanceTo(wantR), eL = l.distanceTo(wantL);
  if (eR > worst[0]) worst[0] = eR; if (eL > worst[1]) { worst[1] = eL; worst[2] = t - 0.3 - HOLD - FALL; }
  if (head.y < low) low = head.y;
  const q = Float32Array.from(A.body.w);
  if (was) for (const n of ['chest', 'upperR', 'upperL', 'foreR', 'foreL', 'handR', 'handL', 'hips', 'head']) { const i = B[n] * 4, d = Math.min(1, Math.abs(q[i] * was[i] + q[i + 1] * was[i + 1] + q[i + 2] * was[i + 2] + q[i + 3] * was[i + 3])), w = (2 * Math.acos(d)) / dt * 57.3; if (w > (fast[n]?.[0] ?? 0)) fast[n] = [Math.round(w), (t - 0.3 - HOLD - FALL).toFixed(3)]; }
  was = q;
  const v = prev ? head.clone().sub(prev).divideScalar(dt) : null; if (Math.abs(u - HOLD - FALL) < 0.012) hit.push(`${((u - HOLD - FALL) * 1000).toFixed(0)}ms head ${head.toArray().map((x) => x.toFixed(3)).join(' ')} ${v ? v.length().toFixed(1) : ''} m/s`);
  if (Math.abs(u + 0.1) < dt / 2 || Math.abs(u - HOLD - FALL) < dt / 2) soles.push(`${head.toArray().map((x) => x.toFixed(3)).join(' ')}, hands ${c.toArray().map((x) => x.toFixed(3)).join(' ')}`);
  prev = head.clone();
  if (Math.round(t / dt) % 6 === 0) rows.push([(t - 0.3 - HOLD - FALL).toFixed(3), ...head.toArray().map((x) => x.toFixed(2)), v ? v.length().toFixed(1) : '', (eL * 100).toFixed(1), (eR * 100).toFixed(1), ...l.toArray().map((x) => x.toFixed(2))].join('  '));
}
console.log(`${kind}, held ${hold} s: hands off the grip at worst ${(worst[0] * 100).toFixed(1)} cm right, ${(worst[1] * 100).toFixed(1)} cm left (at ${worst[2]?.toFixed(2)}), club head lowest ${(low * 100).toFixed(1)} cm; ball at ${g.ball.map((x) => x.toFixed(3))}`);
console.log('sole at the ball: address', soles[0], ' hit', soles[1]);
console.log('around the hit:', hit.join(' | '));
console.log('fastest turns, degrees a second:', JSON.stringify(fast));
if (process.argv[4]) console.log(' time    head x y z      speed  off L R (cm)  left palm\n' + rows.join('\n'));
