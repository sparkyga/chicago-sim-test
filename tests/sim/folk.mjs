// Somebody from People for film strips, in a mode: the way the game draws them, close up or, with --far, from far away.
import * as THREE from 'three';
import { ready } from '../../src/anim/clips';
import { U } from '../../src/render/materials';
import { speech } from '../../src/anim/speech';
import { stand, tradeOf, TRADES } from '../../src/game/trades';
import { MODES, People, WEAR } from '../../src/render/people';
import { triangles } from './draw.mjs';

export { MODES };
const joints = (b) => { const at = (i) => [...b.p.slice(i * 3, i * 3 + 3)], J = { hips: at(0), neck: at(3), head: at(4) }; for (const [s, c, l] of [['R', 5, 13], ['L', 9, 17]]) Object.assign(J, { [`shoulder${s}`]: at(c + 1), [`elbow${s}`]: at(c + 2), [`wrist${s}`]: at(c + 3), [`hip${s}`]: at(l), [`knee${s}`]: at(l + 1), [`ankle${s}`]: at(l + 2), [`toe${s}`]: at(l + 3) }); return J; };
/** `mode@speed#phase`, or several modes one after the other: `stand>wave>walk@1.4`, a second and a half each. A third part is a style: `walk@1.2@heavy`. `turn` stands and turns round to the left. */
export async function filmed(s, opt) {
  await ready;
  const [a, ph = '0.13'] = s.split('#'), list = a.split('>').map((q) => { const [m, v, style] = q.split('@'); if (m !== 'turn' && !MODES.includes(m)) { console.log(`No mode called ${m}. There are: ${MODES.join(', ')}`); process.exit(1); } return [m, v === undefined ? (m === 'walk' ? 1.4 : 0) : Number(v), v === undefined && ['pitch', 'bat', 'toss'].includes(m), style]; });
  const P = new People(1, 1e4, opt.far ? 0 : 1e4), folk = { skin: 0xc78a5f, hair: 0x2c1f18, top: 0x4b6f63, low: 0x3d5a80, accent: 0xb5653f, wear: opt.wear ? opt.wear.split(',').reduce((q, k) => q | WEAR[k], 0) : 0 }, me = P.add({ x: 0, y: 0, z: 0, yaw: -Math.PI / 2, mode: list[0][0] === 'turn' ? 'stand' : list[0][0], phase: Number(ph), folk }), away = opt.far ? 300 : 3, each = 1.5;
  let t = 0;
  return { name: `mode:${s}`, length: list.length > 1 ? each * list.length : list[0][2] ? 1 : list[0][0] === 'walk' ? 1.2 : 2, go: 0, step(dt) {
    t += dt; U.uTime.value += dt;
    const [m, v, once, style] = list[Math.min(list.length - 1, Math.floor(t / each))];
    me.mode = m === 'turn' ? 'stand' : m; me.speed = once ? Math.min(1, t) : v; me.style = style; if (m === 'walk') { this.go += v * dt; me.x += v * dt; } if (m === 'turn') me.yaw += Math.max(0, Math.min(1, 3 * (Math.PI / 2 - me.yaw))) * 3 * dt;
    P.update({ x: me.x + away, y: 1, z: 0 });
  }, shot: () => ({ T: triangles(P.root, new THREE.Matrix4().makeRotationY(me.yaw + Math.PI / 2).setPosition(me.x, 0, 0).invert()), J: P.acts.size ? joints([...P.acts.values()][0].body) : joints({ p: new Float32Array(63) }) }) };
}

/** Somebody at work (`Trade`), or saying a line: `coffee`, `coffee!You can sit anywhere.`, `-!A line with both hands free.` */
export async function working(s, opt) {
  await ready;
  const [name, line] = s.split('!');
  if (name !== '-' && !TRADES[name]) { console.log(`No trade called ${name}. There are: ${Object.keys(TRADES).join(', ')}`); process.exit(1); }
  const T = name === '-' ? { work: null, free: 'both' } : tradeOf(name), say = line && speech(line, T.free ?? 'none', T.still), P = new People(1, 1e4, 1e4), folk = { skin: 0xc78a5f, hair: 0x2c1f18, top: 0x4b6f63, low: 0x3d5a80, accent: 0xb5653f, wear: opt.wear ? opt.wear.split(',').reduce((q, k) => q | WEAR[k], 0) : 0 };
  const me = P.add({ x: 0, y: 0, z: 0, yaw: -Math.PI / 2, phase: 0.13, folk, lives: true, holds: T.holds?.() }), eye = { x: 3, y: 1.6, z: 0.5 };
  if (say) { me.over = say.motion; me.look = eye; me.nod = [0, 0, 0]; } else if (T.whole) me.motion = T.work; else me.over = T.work;
  let t = 0;
  return { name: `trade:${s}`, length: say ? say.length + 0.4 : T.work.length, go: 0, step(dt) { t += dt; U.uTime.value += dt; if (say) { say.nod(t, me.nod); if (t > say.length && me.over === say.motion) me.over = T.still ?? null; } P.update({ x: 3, y: 1, z: 0 }); T.live?.({ fx: { burst() {} } }, me, P, say ? -1 : t, dt); if (T.pole) stand(me); },
    shot: () => ({ T: triangles(P.root, new THREE.Matrix4().makeRotationY(me.yaw + Math.PI / 2).invert()), J: P.acts.size ? joints([...P.acts.values()][0].body) : joints({ p: new Float32Array(63) }) }) };
}
