// Somebody from People for film strips, in a mode: the way the game draws them, close up or, with --far, from far away.
import * as THREE from 'three';
import { ready } from '../../src/anim/clips';
import { U } from '../../src/render/materials';
import { speech } from '../../src/anim/speech';
import { Manners } from '../../src/game/manners';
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
  }, body: () => [...P.acts.values()][0]?.body, shot: () => ({ T: triangles(P.root, new THREE.Matrix4().makeRotationY(me.yaw + Math.PI / 2).setPosition(me.x, 0, 0).invert()), J: P.acts.size ? joints([...P.acts.values()][0].body) : joints({ p: new Float32Array(63) }) }) };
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
    body: () => [...P.acts.values()][0]?.body, shot: () => ({ T: triangles(P.root, new THREE.Matrix4().makeRotationY(me.yaw + Math.PI / 2).invert()), J: P.acts.size ? joints([...P.acts.values()][0].body) : joints({ p: new Float32Array(63) }) }) };
}

/** Somebody at work and the player: comes from the right, stands there, hears a line, asks nothing, and goes on past them. `coffee`, `coffee!A line.`, `coffee!A line.!bow` (answers with it), `chess` sits. The view does not turn with them. */
export async function meets(s, opt) {
  await ready;
  const [name, line = 'You can sit anywhere you like. Nobody checks.', a] = s.split('!');
  if (name !== '-' && !TRADES[name]) { console.log(`No trade called ${name}. There are: ${Object.keys(TRADES).join(', ')}`); process.exit(1); }
  const T = name === '-' ? { work: null, free: 'both' } : tradeOf(name), sits = name === 'chess' || name === 'minding', P = new People(1, 1e4, 1e4), folk = { skin: 0xc78a5f, hair: 0x2c1f18, top: 0x4b6f63, low: 0x3d5a80, accent: 0xb5653f, wear: 0 };
  const me = P.add({ x: 0, y: 0, z: 0, yaw: -Math.PI / 2, phase: 0.13, folk, mode: sits ? 'sit' : 'stand', holds: T.holds?.() }), M = new Manners(me, { work: T.work, whole: T.whole, still: T.still, free: T.free ?? 'both', sits });
  const way = [[0, 7.5, 7.5], [1, 6.5, 6.5], [3.2, 1.3, 1.3], [a ? 5.6 : 4.4 + 3.5, 1.3, 1.3], [99, 1.3, 1.3]], at = (t) => { for (let i = 1; i < way.length; i++) if (t <= way[i][0]) { const [t0, x0, z0] = way[i - 1], [t1, x1, z1] = way[i], k = (t - t0) / (t1 - t0); return [x0 + (x1 - x0) * k, z0 + (z1 - z0) * k]; } };
  let t = 0, said = 0, gone = 0;
  return { name: `meet:${s} (${M.state})`, length: 14, go: 0, step(dt) {
    t += dt; U.uTime.value += dt; let [x, z] = at(t);
    if (t > 4.2 && !said) { said = 1; if (a) M.answer(a); else M.speak(line); }
    if (t > 4.7 && !M.speaking && !gone) gone = t;
    if (gone && t > gone + 1.2) { const k = (t - gone - 1.2) * 3.4; x = 1.3 - k * 0.5; z = 1.3 + k * 0.86; }
    M.update(dt, { x, y: 1.55, z, d: Math.hypot(x, z) }, -Math.PI / 2, false);
    P.update({ x: 3, y: 1, z: 0 }); T.live?.({ fx: { burst() {} } }, me, P, M.at ? P.clock(me) : -1, dt); if (T.pole) stand(me);
  }, body: () => [...P.acts.values()][0]?.body, shot: () => ({ T: triangles(P.root, new THREE.Matrix4()), J: P.acts.size ? joints([...P.acts.values()][0].body) : joints({ p: new Float32Array(63) }) }) };
}

/** Somebody who is only there (src/anim/company.ts): `idle:doze`, a way to sit; `idle:peerRight`, a way to stand; `idle:chat` and `idle:chat1`, two who talk; `idle:sitchat`, `idle:popcorn`, `idle:applause`, `idle:chuckle`. `#0.4` is who. */
export async function idles(s, opt) {
  await ready;
  const [name, ph = '0.13'] = s.split('#'), C = await import('../../src/anim/company.ts'), h = 0.45, seed = Number(ph), n = Number(name.match(/\d$/)?.[0] ?? 0), one = {
    popcorn: () => [C.popcorn(h, seed), 'corn'], applause: () => [C.applause(h, seed)], chuckle: () => [C.chuckle(h, seed, 1)],
  }[name], sits = C.SITS.includes(name) || one || name.startsWith('sitchat'), P = new People(2, 1e4, 1e4);
  const folk = (k) => ({ skin: k ? 0xe3ad88 : 0xc78a5f, hair: k ? 0x7a5232 : 0x2c1f18, top: k ? 0x7b5a50 : 0x4b6f63, low: k ? 0x2b2d31 : 0x3d5a80, accent: 0xb5653f, wear: k && !sits ? WEAR.longHair : 0 }), who = (k, z, yaw, o) => P.add({ x: 0, y: 0, z, yaw: -Math.PI / 2 + yaw, phase: seed, folk: folk(k), ...o });
  let long = 24;
  if (name.startsWith('chat')) { const a = who(0, 0, -1.1, { lives: true, over: C.chatting(n, 0) }), b = who(1, 1.0, 1.1, { lives: true, over: C.chatting(n, 1), x: 0.1 }); long = C.chatting(n, 0).length; void a; void b; }
  else if (name.startsWith('sitchat')) { who(0, 0, 0, { mode: 'sit', seat: h, motion: C.chatting(n, 0, { seat: h, left: -1.1 }) }); who(1, 0.5, 0, { mode: 'sit', seat: h, motion: C.chatting(n, 1, { seat: h, left: 1.1 }) }); long = C.chatting(n, 0).length; }
  else if (sits) { const [m, prop] = one ? one() : [C.sitting(name, h, seed), { phone: 'phone', book: 'book' }[name]]; who(0, 0, 0, { mode: 'sit', seat: h, motion: m, prop }); long = m.length; }
  else { const m = C.STANDS[name]?.(); if (!m) { console.log(`Nobody does ${name}. There are: ${[...C.SITS, ...Object.keys(C.STANDS), 'popcorn', 'applause', 'chuckle', 'chat', 'sitchat'].join(', ')}`); process.exit(1); } who(0, 0, 0, { lives: true, over: m, prop: { paper: 'paper', picture: 'phone' }[name] }); long = Math.min(26, Math.max(4, m.length)); }
  for (const p of P.all) p.phase = 0;
  return { name: `idle:${s}`, length: long, go: 0, step(dt) { U.uTime.value += dt; P.update({ x: 3, y: 1, z: 0 }); }, body: () => [...P.acts.values()][0]?.body, shot: () => ({ T: triangles(P.root, new THREE.Matrix4()), J: P.acts.size ? joints([...P.acts.values()][0].body) : joints({ p: new Float32Array(63) }) }) };
}

/** Somebody on the way (src/anim/onway.ts): `way:cup`, `way:text@1.2`; `aside:sneeze`, once while walking; `stop:lace`, once while standing. */
export const ways = (kind) => async (s, opt) => {
  await ready;
  const [name, v = '1.35'] = s.split('@'), O = await import('../../src/anim/onway.ts'), FI = await import('../../src/anim/fidgets.ts'), P = new People(1, 1e4, 1e4), go = kind === 'stop' ? 0 : Number(v), h = kind === 'way' ? O.habit(name.replace(/L$/, ''), /L$/.test(name)) : kind === 'aside' ? O.ASIDES[name] : { motion: O.STOPS[name] ?? FI.FIDGETS[name], prop: name === 'screen' ? 'phone' : null };
  const me = P.add({ x: 0, y: 0, z: 0, yaw: -Math.PI / 2, mode: go ? 'walk' : 'stand', speed: go, phase: 0.13, lives: !go, folk: { skin: 0xc78a5f, hair: 0x2c1f18, top: 0x4b6f63, low: 0x3d5a80, accent: 0xb5653f, wear: 0 }, nod: [0, 0, 0], prop: h.prop ?? null }), whole = name === 'lace' || name === 'pats';
  let t = kind === 'way' ? 0 : -0.5; void opt;
  return { name: `${kind}:${s}`, length: Math.min(26, kind === 'way' ? 16 : h.motion.length + 1), go: 0, step(dt) {
    t += dt; U.uTime.value += dt; me.x += go * dt; this.go += go * dt; me.nod.fill(0);
    if (t >= 0) { if (whole) { me.motion = t < h.motion.length ? h.motion : null; me.lives = !me.motion; } else me.over = h.motion.loop || t < h.motion.length ? h.motion : null; h.head?.(t, me.nod); }
    P.update({ x: me.x + 3, y: 1, z: 0 });
  }, body: () => [...P.acts.values()][0]?.body, shot: () => ({ T: triangles(P.root, new THREE.Matrix4().makeTranslation(-me.x, 0, 0)), J: P.acts.size ? joints([...P.acts.values()][0].body) : joints({ p: new Float32Array(63) }) }) };
};
