// For film strips of the moves without the game:   node tests/tools/strip.mjs out.png --with .v2/tools/hoops/film.ts --sides side,quarter --n 12 "pose:(t) => X.move('jump', t)"
import * as THREE from 'three';
import { Sketch } from '../../../src/anim/modes';
import { at, fill, mirror, palm, row, span, take, type Move } from '../../../src/landmarks/courts/moves';
import { Body } from '../../../src/anim/rig';
import { pose } from '../../../src/anim/solve';
const S = new Sketch(), r = row(), ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 12), new THREE.MeshLambertMaterial({ color: 0xd0692b })), W = new Body();
let seen = false;
export const said: string[] = [];
export function move(m: Move, t: number, left = false) {
  const [a] = span(m), T = a + t; take(m, T, r); if (left) mirror(r, r);
  const b = at.ball(r); seen = m === 'crate' ? T >= 0.12 : m === 'scoop' ? T >= 0.18 : m === 'chalk' || m === 'hold' || m === 'hip' || m === 'low' || (m !== 'reach' && m !== 'sag' && T <= (m === 'dunk' ? 0.02 : 0.001)); ball.position.set(...b);
  const p = fill(S, r, seen ? b : null);
  // How far the palms are from the ball that they hold.
  if (seen) { pose(W, p); for (const i of [0, 1] as const) if (at.on(r, i) > 0.99) { const q = palm(W, i), d = Math.hypot(q[0] - b[0], q[1] - b[1], q[2] - b[2]) - 0.12; if (Math.abs(d) > 0.012) said.push(`${m} ${T.toFixed(2)} ${i ? 'left' : 'right'} palm ${(d * 100).toFixed(1)} cm off`); } }
  return p;
}
export const things = () => (seen ? [ball] : []);
const name = (s: string) => /'(\w+)'/.exec(s)?.[1] ?? '';
export const title = (s: string) => name(s);
export const length = (s: string) => { const [a, b] = span(name(s) as Move); return b - a; };
process.on('exit', () => { if (said.length) console.log(`${said.length} frames with a palm off the ball: ${said.filter((_, i) => i % Math.ceil(said.length / 12) === 0).join('; ')}`); });
