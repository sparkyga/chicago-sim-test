// Somebody from People for film strips, in a mode: the way the game draws them, close up or, with --far, from far away.
import * as THREE from 'three';
import { U } from '../../src/render/materials';
import { MODES, People, WEAR } from '../../src/render/people';
import { triangles } from './draw.mjs';

export { MODES };
const joints = (b) => { const at = (i) => [...b.p.slice(i * 3, i * 3 + 3)], J = { hips: at(0), neck: at(3), head: at(4) }; for (const [s, c, l] of [['R', 5, 13], ['L', 9, 17]]) Object.assign(J, { [`shoulder${s}`]: at(c + 1), [`elbow${s}`]: at(c + 2), [`wrist${s}`]: at(c + 3), [`hip${s}`]: at(l), [`knee${s}`]: at(l + 1), [`ankle${s}`]: at(l + 2), [`toe${s}`]: at(l + 3) }); return J; };
/** `mode@speed#phase`, or several modes one after the other: `stand>wave>walk@1.4`, a second and a half each */
export function filmed(s, opt) {
  const [a, ph = '0.13'] = s.split('#'), list = a.split('>').map((q) => { const [m, v] = q.split('@'); if (!MODES.includes(m)) { console.log(`No mode called ${m}. There are: ${MODES.join(', ')}`); process.exit(1); } return [m, v === undefined ? (m === 'walk' ? 1.4 : 0) : Number(v), v === undefined && ['pitch', 'bat', 'toss'].includes(m)]; });
  const P = new People(1, 1e4, opt.far ? 0 : 1e4), folk = { skin: 0xc78a5f, hair: 0x2c1f18, top: 0x4b6f63, low: 0x3d5a80, accent: 0xb5653f, wear: opt.wear ? opt.wear.split(',').reduce((q, k) => q | WEAR[k], 0) : 0 }, me = P.add({ x: 0, y: 0, z: 0, yaw: -Math.PI / 2, mode: list[0][0], phase: Number(ph), folk }), away = opt.far ? 300 : 3, each = 1.5;
  let t = 0;
  return { name: `mode:${s}`, length: list.length > 1 ? each * list.length : list[0][2] ? 1 : list[0][0] === 'walk' ? 1.2 : 2, go: 0, step(dt) {
    t += dt; U.uTime.value += dt;
    const [m, v, once] = list[Math.min(list.length - 1, Math.floor(t / each))];
    me.mode = m; me.speed = once ? Math.min(1, t) : v; if (m === 'walk') this.go += v * dt;
    P.update({ x: away, y: 1, z: 0 });
  }, shot: () => ({ T: triangles(P.root), J: P.acts.size ? joints([...P.acts.values()][0].body) : joints({ p: new Float32Array(63) }) }) };
}
void THREE;
