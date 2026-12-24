// A stand-in for the figure: simple shapes hung on the bones of src/anim/rig.ts, for looking at movement before (or without) the real body.
import * as THREE from 'three';
import { ARM, B, LEG } from '../../src/anim/rig';
import { PROP } from '../../src/game/art';
import { BOTTOMS, HAIR_COLOR, pick, SKIN, TOPS } from '../../src/game/looks';
import { geometry } from '../../src/render/models';
import { Shape } from '../../src/world/build/shape';

export function doll(look) {
  const root = new THREE.Group(), parts = [], skin = pick(SKIN, look.skin).color, top = pick(TOPS, look.top).color, low = pick(BOTTOMS, look.bottom).color, hair = pick(HAIR_COLOR, look.hairColor).color;
  const add = (bone, f) => { const S = new Shape(); f(S); const m = new THREE.Mesh(geometry(S.done()), PROP); root.add(m); parts.push([B[bone], m]); };
  add('hips', (S) => { S.tube([[0, -0.085, 0], [0, -0.03, 0], [0, 0.05, 0], [0, 0.13, 0]], [[0.09, 0.07], [0.148, 0.104], [0.152, 0.11], [0.144, 0.108]], 14, low); });
  add('spine', (S) => { S.tube([[0, -0.06, 0], [0, 0.03, 0], [0, 0.17, 0]], [[0.16, 0.121], [0.148, 0.11], [0.16, 0.113]], 14, top); });
  add('chest', (S) => { S.tube([[0, -0.02, 0], [0, 0.07, 0], [0, 0.17, 0], [0, 0.235, 0], [0, 0.26, 0]], [[0.16, 0.113], [0.178, 0.12], [0.165, 0.105], [0.11, 0.075], [0.066, 0.058]], 14, top); S.box(0.115, 0.07, 0, 0.012, 0.09, 0.012, 0xffffff); });
  add('neck', (S) => S.tube([[0, -0.02, 0], [0.008, 0.11, 0]], [0.05, 0.046], 9, skin));
  add('head', (S) => { S.ball(0, 0.1, 0, 0.118, 0.142, 0.108, 14, skin); S.ball(0.035, 0.035, 0, 0.082, 0.07, 0.078, 12, skin); S.ball(0.122, 0.082, 0, 0.022, 0.024, 0.016, 7, skin); S.ball(-0.014, 0.112, 0, 0.128, 0.156, 0.12, 14, hair, 0, 0.35, 1); S.ball(-0.05, 0.11, 0, 0.09, 0.125, 0.118, 14, hair, 0, -0.72, 0.98); for (const s of [1, -1]) S.ball(0.1, 0.112, s * 0.043, 0.014, 0.018, 0.012, 7, 0x241c1a); });
  for (const [k, s] of [['R', 1], ['L', -1]]) {
    add(`collar${k}`, (S) => S.tube([[0, -0.01, 0.02 * s], [0, -0.005, 0.1 * s], [0, 0, 0.16 * s]], [0.06, 0.066, 0.06], 9, top));
    add(`upper${k}`, (S) => { S.tube([[0, 0, 0], [0, -0.05, 0], [0, -0.15, 0]], [0.06, 0.061, 0.06], 9, top); S.ball(0, 0, 0, 0.06, 0.06, 0.06, 9, top); S.tube([[0, 0, 0], [0, -ARM.upper, 0]], [0.044, 0.037], 8, skin); S.ball(0, -ARM.upper, 0, 0.0388, 0.0388, 0.0388, 8, skin); });
    add(`fore${k}`, (S) => S.tube([[0, 0, 0], [0.004, -0.08, 0], [0, -ARM.fore, 0]], [0.038, 0.04, 0.029], 8, skin));
    add(`hand${k}`, (S) => { S.ball(0.004, -0.055, 0, 0.034, 0.055, 0.015, 8, skin); S.ball(0.034, -0.035, 0, 0.012, 0.03, 0.012, 6, k === 'R' ? 0xd63c32 : 0x2d5fc8); }); // thumbs in the colours of the curves
    add(`thigh${k}`, (S) => { S.ball(0, 0, 0, 0.079, 0.079, 0.079, 10, low); S.tube([[0, 0, 0], [0, -0.2, 0], [0, -LEG.thigh, 0]], [0.082, 0.077, 0.062], 10, low); S.ball(0, -LEG.thigh, 0, 0.0632, 0.0632, 0.0632, 10, low); });
    add(`shin${k}`, (S) => S.tube([[0, 0, 0], [-0.006, -0.12, 0], [0, -LEG.shin, 0]], [0.062, 0.063, 0.045], 10, low));
    add(`foot${k}`, (S) => { S.tube([[0, 0.02, 0], [0, -0.03, 0]], [0.045, 0.05], 8, 0xf1efe9); S.box(0.035, -0.042, 0, 0.16, 0.066, 0.092, 0xf1efe9); });
    add(`toe${k}`, (S) => { S.box(0.035, -0.0045, 0, 0.07, 0.051, 0.09, k === 'R' ? 0xe8b4a8 : 0xa9bde8); });
  }
  const q = new THREE.Quaternion();
  return { root, place(b) { for (const [i, m] of parts) { m.position.fromArray(b.p, i * 3); m.quaternion.copy(q.fromArray(b.w, i * 4)); } } };
}
