// The games, played for minutes by somebody good at the keys: feet that stand do not slide, no joint jumps, no arm goes through a body; the player and whoever plays along.
//   GAMES=playhoops,playtennis SECONDS=60 LIST=1 node tests/sim/run.mjs games        only these, that long, with every fault and its moment; WATCH='foot slides' or WATCH=pop prints the pictures before each
import { boot, dice, suite } from './boot.mjs';
import { B } from '../../src/anim/rig';
import { Faults } from './faults.mjs';
import { SCENES } from './scenes.mjs';
import { People } from '../../src/render/people';
import * as THREE from 'three';

const t = suite('games'), FPS = 60, only = process.env.GAMES?.split(','), all = Object.keys(SCENES).filter((k) => /^play/.test(k)), s = await boot({ save: { xp: 1e5, door: true } }), LIST = process.env.LIST, WATCH = process.env.WATCH, ring = [], SECONDS = Number(process.env.SECONDS ?? 30), sum = { slides: 0, worst: 0, jumps: 0, inside: 0 };
/** Every fault as an event of its own: what, how much at worst, from when to when. */
class Log extends Faults {
  /** A cut, such as to the other end of the lane: nobody has moved. */
  look(b, w) { const o = this.was; if (w) { if (o && Math.hypot(w.x - o[0], w.z - o[1]) > 0.75) { this.q = [null, null]; this.v = [null, null]; this.nail = [null, null]; this.still = 0; } this.was = [w.x, w.z]; } super.look(b, w); }
  events = []; note(kind, much, more = '') { const e = this.events.findLast((q) => q.kind === kind && q.more.slice(0, 1) === more.slice(0, 1) && this.t - q.to < 0.25); if (!e) this.events.push({ kind, much, more, from: this.t, at: this.t, to: this.t, state: this.state?.() ?? '' }); else { e.to = this.t; if (much > e.much) { e.much = much; e.at = this.t; e.more = more; } } }
}
const where = (o) => { const e = new THREE.Vector3(1, 0, 0).applyQuaternion(o.quaternion), l = Math.hypot(e.x, e.z) || 1; return { x: o.position.x, y: o.position.y, z: o.position.z, c: e.x / l, s: -e.z / l, floor: (x, z) => s.world.floor(x, z, o.position.y + 0.4).y }; };
const crowds = new Set(), { update } = People.prototype; People.prototype.update = function (...a) { crowds.add(this); return update.apply(this, a); };
const random = Math.random;
for (const id of only ?? all) {
  let S; try { S = await SCENES[id](s); } catch (e) { t.ok(false, `${id}: ${e.message}`); continue; }
  const A = s.game.avatar, me = Object.assign(new Log(1 / FPS), { state: () => S.say?.() ?? '' }), folk = new Map(), met = new Map(), old = [], names = new Map(), ids = (q) => { if (q === 'player') return q; let v = names.get(q); if (!v) names.set(q, (v = `p${names.size}`)); return v; }, n = Math.min(S.length, SECONDS) * FPS;
  for (let i = 0; i < n; i++) {
    S.each?.(i / FPS, 1 / FPS); s.frame(1 / FPS); if (A.root.visible !== false && !A.hidden?.includes?.('all')) me.look(A.body, where(A.root)); else me.t += 1 / FPS;
    if (WATCH) { const w = where(A.root), b = A.body, f = (k) => { const x = b.p[B[k] * 3], y = b.p[B[k] * 3 + 1], z = b.p[B[k] * 3 + 2]; return `${(w.x + w.c * x + w.s * z).toFixed(2)},${(w.y + y).toFixed(2)},${(w.z + w.c * z - w.s * x).toFixed(2)}`; }; ring.push(`   ${(i / FPS).toFixed(3)} ${S.say?.() ?? ''} v ${Math.hypot(s.player.vx, s.player.vz).toFixed(1)} root ${w.x.toFixed(2)},${w.z.toFixed(2)} R ${f('toeR')} L ${f('toeL')} hand ${f('handR')} ${f('handL')}`); if (ring.length > 14) ring.shift(); const e = me.events.at(-1); if (e && e.kind === WATCH && !e.told && me.t - e.from > 0.1) { e.told = 1; console.log(`${e.kind} ${e.much.toFixed(0)} ${e.more} ${e.from.toFixed(2)}\n${ring.join('\n')}`); } }
    const all = [[A.root.position.x, A.root.position.z, 'player']]; const c = s.player; for (const P of crowds) for (const [q, a] of P.acts) { if (Math.hypot(q.x - c.x, q.y - c.y, q.z - c.z) > (q.bones ? 14 : 9) || q.scale < 0.75 || q.hidden) continue; all.push([q.x, q.z, q]); q.keen = true; let F = folk.get(q); if (!F || F.gone < i - 1) { F = Object.assign(new Log(1 / FPS), { events: F?.events ?? [], who: q }); folk.set(q, F); } F.gone = i; F.t = i / FPS; const y = q.yaw + Math.PI / 2; F.look(a.body, q.on ? null : { x: q.x, y: q.y, z: q.z, c: Math.cos(y), s: Math.sin(y), floor: () => q.y, k: q.scale }); }
    for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) { const d = Math.hypot(all[a][0] - all[b][0], all[a][1] - all[b][1]); if (d < 0.38 && !(all[a][2].seat !== undefined && all[b][2].seat !== undefined)) { const k = `${ids(all[a][2])}/${ids(all[b][2])}`, e = met.get(k); if (e && i - e.to < 30) { e.to = i; e.d = Math.min(e.d, d); } else { if (e) old.push(e); met.set(k, { k, from: i, to: i, d }); } } }
  }
  Math.random = random; for (const k of ['Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'KeyC']) s.input.set(k, false);
  const count = (L) => { const slides = L.filter((e) => e.kind === 'foot slides' && e.much > 12), pops = L.filter((e) => e.kind === 'pop' && e.much > 45), arms = L.filter((e) => /trunk|head$|thigh/.test(e.kind) && e.kind !== 'head turned' && e.to - e.from > 0.15); return `slides over 12 cm ${slides.length}, worst ${Math.max(0, ...slides.map((e) => e.much)).toFixed(0)}; jumps over 45° ${pops.length}, worst ${Math.max(0, ...pops.map((e) => e.much)).toFixed(0)}; arms in the body ${arms.length}`; };
  const others = [...folk.values()].flatMap((F) => F.events);
  for (const e of me.events) { if (e.kind === 'foot slides' && e.much > 12) { sum.slides++; sum.worst = Math.max(sum.worst, e.much); } if (e.kind === 'pop' && e.much > 45) sum.jumps++; } for (const e of [...old, ...met.values()]) if (e.to - e.from > 60) sum.inside++;
  t.ok(true, `${id} ${n / FPS} s: player ${count(me.events)} | ${folk.size} others ${count(others)} | inside each other ${old.length + met.size}`); if (LIST) for (const e of [...old, ...met.values()]) console.log(`  through each other: ${e.k} ${(e.d * 100).toFixed(0)} cm apart at ${(e.from / FPS).toFixed(1)} for ${((e.to - e.from) / FPS).toFixed(1)} s`);
  if (LIST) { const show = (L) => L.filter((e) => (e.kind === 'pop' ? e.much > 30 : e.kind === 'foot slides' ? e.much > 8 : e.kind !== 'rest pose' || true)).sort((a, b) => a.from - b.from).map((e) => `${e.from.toFixed(1)} ${e.kind} ${e.much.toFixed(e.much < 10 ? 1 : 0)}${e.more ? ` ${e.more.split(',')[0]}` : ''}${e.state ? ` [${e.state}]` : ''}${e.to - e.from > 0.1 ? ` (${(e.to - e.from).toFixed(1)}s)` : ''}`).join('; '); console.log(`  player: ${show(me.events)}`); for (const F of folk.values()) if (F.events.length) console.log(`  ${F.who.x.toFixed(1)},${F.who.z.toFixed(1)}: ${show(F.events)}`.slice(0, 1500)); }
}
if (!only) { // In 30 s each the code of the morning of December 25 had 50 slides, 76 cm at worst, 71 jumps and two people in one place; that of the afternoon 11, 47 cm, 35 and nobody.
  t.ok(sum.slides <= 24 && sum.worst < 62, `${all.length} games for ${SECONDS} s each: feet of the player slide more than 12 cm ${sum.slides} times, ${sum.worst.toFixed(0)} cm at worst`);
  t.ok(sum.jumps <= 52, `a joint of the player turns more than 45° in one picture ${sum.jumps} times (a bat, a racket and a cut to another place are among them)`);
  t.ok(!sum.inside, `nobody stands inside somebody else for longer than a second${sum.inside ? `, but ${sum.inside} times` : ''}`);
}
t.done();
