// For film strips of the volleyball moves:
//   node tests/tools/strip.mjs $OUT/a.png --sides side,quarter --n 12 --to 1.2 --with .v2/tools/volley/look.ts "js:X.move(A, 'bump', t)" "js:X.move(A, 'spike', t, { ball: [0.6, 2.2, 0.3], lift: 0.5 })"
// t runs from the first key. With `ball` the hands go to where the ball is at the touch (ahead, up, right of the body).
import * as THREE from 'three';
import { Sketch } from '../../../src/anim/modes';
import { KEYS, type Move, type V } from '../../../src/landmarks/volley/keys';
import { cradled, play } from '../../../src/landmarks/volley/moves';

const S = new Sketch(), ball = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), new THREE.MeshLambertMaterial({ color: 0xf2d25a })), o: V = [0, 0, 0];
export function move(A: any, name: Move, t: number, q: { ball?: V; lift?: number; left?: boolean } = {}) {
  const T = KEYS[name][0].t + t;
  play(S, { move: name, t: T, ball: q.ball ?? null, lift: q.lift ?? 1, left: q.left });
  A.snap(S.p);
  if (ball.parent !== A.root) A.root.add(ball);
  const b = cradled(name, T, o);
  ball.visible = !!b || (!!q.ball && Math.abs(T) < 0.02);
  if (q.ball && Math.abs(T) < 0.02) ball.position.set(...q.ball); else if (b) ball.position.set(b[0], b[1], q.left ? -b[2] : b[2]);
}
export { Sketch };
