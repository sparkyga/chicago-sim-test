// For film strips: the golfer with a club in the hands, driven by one time.
//   node tests/tools/strip.mjs $OUT/a.png --with .v2/tools/golf/film.ts --sides side,behind --from 0.3 --to 2.4 "js:X.drive(A, t, dt, 'iron')"   or X.putt(A, t, dt, 0.4), X.act(A, t, dt, 'yes')
import * as THREE from 'three';
import * as G from '../../../src/landmarks/lawn/golfer';
import { clubShape } from '../../../src/landmarks/lawn/kit';
import { geometry } from '../../../src/render/models';
const made = new Map<any, any>();
const get = (A: any, kind: G.Stick) => {
  let q = made.get(A);
  if (!q) { const S = clubShape(kind === 'putter' ? 'putter' : kind === 'wedge' || kind === 'iron' ? 'iron' : 'wood', G.LONG[kind]); q = new G.Golfer(A); q.take(kind, new THREE.Mesh(geometry(S.done()), new THREE.MeshLambertMaterial({ color: 0xb9bec2 }))); made.set(A, q); }
  return q as G.Golfer;
};
/** A whole swing: `wait` seconds at the ball, back for `hold`, down, through. */
export function drive(A: any, t: number, dt: number, kind: G.Stick = 'iron', hold = 0.95, wait = 0.3, ball?: [number, number, number]) {
  const q = get(A, kind), u = t - wait;
  if (ball) for (let i = 0; i < 3; i++) q.ball[i] = q.reach()[i === 2 ? 1 : 0] * (i === 1 ? 0 : 1) + (i === 1 ? 0.022 : 0) + ball[i];
  if (u < hold) { q.t = null; q.back = Math.max(0, u) / 0.95; } else { q.t = u - hold - G.FALL; q.hard = Math.min(1.1, hold / 0.95); q.back = Math.min(1.12, hold / 0.95); }
  q.show(dt, 'swing', 0, 0, 0, -Math.PI / 2);
  return q;
}
/** A putt of this strength, from 0 to 1. */
export function putt(A: any, t: number, dt: number, s = 0.35, wait = 0.3, ball?: [number, number, number]) {
  const q = get(A, 'putter'), hold = s * 1.35, u = t - wait, R = G.Golfer.rock;
  if (ball) { const r = q.reach(); q.ball[0] = r[0] + ball[0]; q.ball[1] = 0.022 + ball[1]; q.ball[2] = r[1] + ball[2]; }
  q.look = [1.2, 0]; q.hard = s;
  if (u < hold) { q.t = null; q.back = u <= 0 ? 0 : R(Math.min(s, u / 1.35)) * Math.min(1, u / 0.12); } else { q.t = u - hold - G.Golfer.fall(s); q.back = R(s); }
  q.show(dt, 'putt', 0, 0, 0, -Math.PI / 2);
  return q;
}
/** Standing with the club, or a small reaction. */
export function act(A: any, t: number, dt: number, what: G.Doing, kind: G.Stick = 'putter', speed = 1.4) { const q = get(A, kind); q.look = [0.6, 0]; q.show(dt, t < 0.3 && what !== 'walk' ? 'watch' : what, 0, 0, 0, -Math.PI / 2, speed); return q; }
