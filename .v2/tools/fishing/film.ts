// Film strips of the angler's key poses, with the real rod, box and fish:
//   node tests/tools/strip.mjs $OUT/a.png --sides side,quarter --n 11 --with .v2/tools/fishing/film.ts "body:X.play('cast', b, t)"
import * as THREE from 'three';
import { act, AT, row } from '../../../src/landmarks/fishing/keys';
import { fingers, reach } from '../../../src/anim/solve';
import { B, type Body } from '../../../src/anim/rig';
import { MOVES, inHand } from '../../../src/landmarks/fishing/moves';
import { arms } from '../../../src/landmarks/fishing/acting';
import { makeRod } from '../../../src/landmarks/fishing/tackle';
const r = row(), name = (s: string) => /'(\w+)'/.exec(s)?.[1] ?? 'hold', rods = new Map<string, ReturnType<typeof makeRod>>(), rod = (id: string) => { let q = rods.get(id); if (!q) rods.set(id, (q = makeRod(id))); return q; };
const box = (x: number, y: number, z: number, c: number, at: number[]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x, y, z), new THREE.MeshLambertMaterial({ color: c })); m.position.set(at[0], at[1], at[2]); m.updateMatrixWorld(true); return m; };
const fish = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 6), new THREE.MeshLambertMaterial({ color: 0x6f8fa3 })); fish.scale.set(0.16, 0.24, 1);
const SHORT = new Set(['jig', 'seated', 'reachin', 'bring', 'lap', 'dropin', 'slip']);
export const title = name;
export const length = (s: string) => Math.max(0.01, MOVES[name(s)].length);

export function play(n: string, b: Body, t: number, bend?: Float32Array) { const K = MOVES[n]; K.at(K.from + t, r); act(b, r); if (r[AT.tool] || r[AT.tool + 1]) arms(b, r, rod(SHORT.has(n) ? 'ice' : 'spin'), t * 5); if (bend) { fingers(bend, 0, r[AT.gR]); fingers(bend, 1, r[AT.gL] + (0.85 - r[AT.gL]) * Math.max(r[AT.a], r[AT.b])); } }
export function things(b: Body, s: string) {
  const n = name(s), out: THREE.Object3D[] = [];
  if (r[AT.tool] || r[AT.tool + 1]) { const q = rod(SHORT.has(n) ? 'ice' : 'spin'); inHand(b, r, q.mesh.position, q.mesh.quaternion, AT.tool); q.mesh.updateMatrixWorld(true); out.push(q.mesh); }
  if (['lift', 'show', 'letgo', 'heave', 'lap', 'slip'].includes(n)) { fish.position.set(r[AT.ball], r[AT.ball + 1], r[AT.ball + 2]); fish.updateMatrixWorld(true); out.push(fish); }
  if (n === 'sit') out.push(box(0.28, 0.34, 0.46, 0x3f6b52, [-0.42, 0.17, 0]));
  if (SHORT.has(n)) out.push(box(0.26, 0.36, 0.26, 0xf1efe8, [-0.1, 0.18, 0]), box(0.3, 0.01, 0.3, 0x10202a, [0.62, 0, 0]));
  if (n === 'auger') out.push(box(0.03, 0.9, 0.03, 0x59626a, [0.4, 0.58, 0]), box(0.16, 0.4, 0.16, 0xe88a3a, [0.4, 0.2, 0]));
  return out;
}
void B; void reach;
