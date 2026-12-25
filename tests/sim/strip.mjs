// Draws film strips of people. Started by tests/tools/strip.mjs, which explains how to use it.
import './env.mjs';
import * as THREE from 'three';
import * as X from 'virtual:with';
import * as rig from '../../src/anim/rig';
import { FRESH } from '../../src/core/save';
import * as avatar from '../../src/game/avatar';
import { EMOTES, nth } from '../../src/game/emotes';
import { VEHICLES } from '../../src/game/vehicles';
import { Figure } from '../../src/anim/figure';
import { clip, clipNames, ready } from '../../src/anim/clips';
import { fingers } from '../../src/anim/solve';
import { doll } from './doll.mjs';
import { Faults } from './faults.mjs';
import { Canvas, nearby, seen, SIDES, through, triangles } from './draw.mjs';
import { People } from '../../src/render/people';
import { idles, ways, filmed, meets, MODES, working } from './folk.mjs';
import { PASSING } from '../../src/anim/gait';
import { PATHS, Walker } from './walker.mjs';

const { B, Body } = rig, { Avatar } = avatar, args = process.argv.slice(2), file = args.shift(), list = [], FPS = 60;
const opt = { n: '8', size: '130x210', zoom: '1', from: '0', slow: '1', ghost: '0', cols: '1' }, FLAGS = ['--trail', '--go', '--numbers', '--doll', '--far', '--faults', '--crowd'];
while (args.length) { const a = args.shift(); if (FLAGS.includes(a)) opt[a.slice(2)] = true; else if (a.startsWith('--')) opt[a.slice(2)] = args.shift(); else list.push(a); }
const [W, H] = opt.size.split('x').map(Number), n = opt.at ? opt.at.split(',').length : Number(opt.n), sides = (opt.sides ?? (opt.sheet ? 'quarter' : 'side,quarter')).split(','), look = { ...FRESH.look, ...(opt.look ? (0, eval)(`(${opt.look})`) : {}) };
for (const s of sides) if (!SIDES[s] && s !== 'camera') { console.log(`No side called ${s}. There are: ${Object.keys(SIDES).join(', ')}`); process.exit(1); }

// ---- what can be filmed ----
// Every subject has step(dt), shot() → { T: triangles, J: joints }, both in the frame of the figure, and go: metres walked so far.

/** Figure space in the world, for --faults. */
const where = (o) => { const e = new THREE.Vector3(1, 0, 0).applyQuaternion(o.quaternion), l = Math.hypot(e.x, e.z) || 1; return { x: o.position.x, y: o.position.y, z: o.position.z, c: e.x / l, s: -e.z / l }; };
/** Joints of an avatar in its own frame, whichever way it is made. */
function joints(A) {
  if (A.body?.p) return bones(A.body);
  const P = A.parts, at = (k) => P[k].position.toArray(), J = { hips: at('torso'), head: at('head'), neck: at('head') };
  for (const s of ['R', 'L']) { const foot = new THREE.Vector3(0.115, -0.045, 0).applyQuaternion(P[`foot${s}`].quaternion).add(P[`foot${s}`].position); Object.assign(J, { [`shoulder${s}`]: at(`upper${s}`), [`elbow${s}`]: at(`fore${s}`), [`wrist${s}`]: at(`hand${s}`), [`hip${s}`]: at(`thigh${s}`), [`knee${s}`]: at(`shin${s}`), [`ankle${s}`]: at(`foot${s}`), [`toe${s}`]: foot.toArray() }); }
  return J;
}
function bones(b) {
  const at = (k) => [...b.p.slice(B[k] * 3, B[k] * 3 + 3)], J = { hips: at('hips'), neck: at('neck'), head: at('head') };
  for (const s of ['R', 'L']) for (const [j, k] of [['shoulder', 'upper'], ['elbow', 'fore'], ['wrist', 'hand'], ['hip', 'thigh'], ['knee', 'shin'], ['ankle', 'foot'], ['toe', 'toe']]) J[j + s] = at(k + s);
  return J;
}
/** An avatar on its own, moved by `f(A, dt, t)`. */
function solo(name, length, f, speed = 0) {
  const A = new Avatar(look);
  let t = 0;
  return { name, length, go: 0, body: () => A.body, place: () => where(A.root), step(dt) { if (speed) A.root.position.x += speed * dt; f(A, dt, t); t += dt; this.go += speed * dt; }, shot: () => { A.root.updateMatrixWorld(true); return { T: loose(triangles(A.root, new THREE.Matrix4().copy(A.root.matrixWorld).invert())), J: joints(A) }; } };
}
/** Whatever else a module given with --with wants in the picture right now, such as a ball: `things()` gives objects in the frame of the figure. */
const loose = (T) => { for (const o of X.things?.() ?? []) triangles(o, undefined, T); return T; };
const code = (args, src) => (0, eval)(`(${args}) => { ${src} }`), of = (list, name, kind) => { const e = list.find((q) => (q.id ?? q) === name); if (!e) { console.log(`No ${kind} called ${name}. There are: ${list.map((q) => q.id ?? q).join(', ')}`); process.exit(1); } return e; };
Object.assign(globalThis, { THREE, X, stand: avatar.stand, HIP: avatar.HIP, ANKLE: avatar.ANKLE });

let sim = null, SCENES = null;
const kinds = {
  async emote(s) { await ready; const [id, n = '0'] = s.split('#'), e = nth(of(EMOTES, id, 'gesture'), Number(n)), m = e.motion?.(Number(n)); let q = 0, gear; return solo(`emote:${s}`, (e.length ?? 3) + 0.3, (A, dt, t) => { if (!q++) { for (let i = 0; i < 40; i++) A.update(1 / FPS, 'stand', 0); gear = e.gear?.(A); } e.aim?.(Number(opt.left ?? 0), Number(opt.up ?? 0)); if (e.length && t > e.length) A.update(dt, 'stand', 0); else A.update(dt, 'ride', 0, m ? { motion: { motion: m.motion, t: t + (m.from ?? 0) } } : { pose: e.pose(t) }); gear?.update(t, dt); }); },
  async gait(s) { await ready; const [g, v = '0', how = ''] = s.split('@'), V = Number(v), [style, ...feels] = how.split('+'); const q = solo(`gait:${s}`, g === 'stand' && Math.abs(V) > 0.3 ? 1.2 : 2, (A, dt) => { for (const f of feels) { const [k, x = '1'] = f.split('='); A.mover.go.feel[k] = k === 'pockets' ? x.split(',').map(Number) : Number(x); } A.update(dt, g, g === 'air' ? 0 : V, { vy: g === 'air' ? V : 0, style: style || undefined }); }, g === 'air' ? 0 : V); for (let i = 0; i < 90; i++) q.step(1 / FPS); q.go = 0; return q; },
  seat(id) { const d = of(VEHICLES.filter((v) => v.seat), id, 'seat'); const q = solo(`seat:${id}`, 1, (A, dt) => A.update(dt, 'ride', 0, { pose: d.seat })); for (let i = 0; i < 60; i++) q.step(1 / FPS); return q; },
  pose(s) { const v = (0, eval)(`(${s})`), f = typeof v === 'function' ? v : () => v; return solo(X.title?.(s) ?? 'pose', X.length?.(s) ?? 2, (A, dt, t) => A.snap(f(t))); },
  async here(s) { await ready; const F = await import('../../src/anim/fidgets.ts'), m = F.HERE[s] ?? F.FIDGETS[s]; if (!m) throw new Error(`nobody who stands does ${s}: ${Object.keys({ ...F.HERE, ...F.FIDGETS }).join(', ')}`); let on = false; return solo(`here:${s}`, m.length + 0.8, (A, dt, t) => { const M = A.mover; M.next = M.stanceT = 9; if (!on) { on = true; for (let i = 0; i < 40; i++) A.update(1 / FPS, 'stand', 0); M.start(m, { fade: 0.5, out: 0.6 }, true); } A.update(dt, 'stand', 0); }); },
  async pass(s) { await ready; const [n, v = '3.6'] = s.split('@'), p = PASSING.find((q) => q.name === n); if (!p) throw new Error(`nothing small on the way called ${n}: ${PASSING.map((q) => q.name).join(', ')}`); const q = solo(`pass:${s}`, p.motion.length + 0.3, (A, dt, t) => { const M = A.mover; M.nextPass = 9; if (t < dt * 1.5 && !M.nods) { M.nods = p; M.start(p.motion, { upper: true, fade: 0.3, out: 0.4 }, true); } A.update(dt, 'stand', Number(v)); }, Number(v)); return q; },
  js(s) { const f = code('A, t, dt, X', s); return solo('js', 2, (A, dt, t) => f(A, t, dt, X)); },
  body(s) {
    const f = code('b, t, dt, B, rig, X, F', s), b = new Body(), F = new Figure(), D = opt.doll ? doll(look) : null;
    F.dress(look);
    let t = 0, go = 0;
    return { name: X.title?.(s) ?? 'body', length: X.length?.(s) ?? 2, body: () => b, get go() { return go; }, step(dt) { const r = f(b, t, dt, B, rig, X, F); b.solve(); if (typeof r === 'number') go = r; t += dt; }, shot() { if (D) D.place(b); else F.set(b); const T = triangles((D ?? F).root); for (const o of X.things?.(b, s, t) ?? []) triangles(o, undefined, T); /* what the hands hold */ return { T, J: bones(b) }; } };
  },
  /** A move made of key poses that the module given with --with exports, such as THROW. Times are those of the keys. A dark ball shows `ball`, a stick `tool`. */
  async move(id) {
    await ready;
    const m = X[id]; if (!m?.sample) { console.log(`No move called ${id}. There are: ${Object.keys(X).filter((k) => X[k]?.sample).join(', ')}`); process.exit(1); }
    const b = new Body(), F = new Figure(), G = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: 0x2b3034 }), ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat), rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.9, 6).translate(0, 0.45, 0), mat), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
    F.dress(look); G.add(ball, rod);
    let t = 0;
    return { name: `move:${id}, ${(m.from ?? 0).toFixed(2)} to ${(m.to ?? m.length).toFixed(2)} s`, length: m.length, go: 0, off: m.from ?? 0, step(dt) { t += dt; }, shot() {
      m.sample(t, b); b.solve(); for (const i of [0, 1]) fingers(F.bend, i, m.grips?.[i] ?? 0.3, m.points?.[i] ?? 0); F.set(b);
      const T = triangles(F.root); ball.visible = !!m.ball; rod.visible = !!m.tool;
      if (m.ball) ball.position.fromArray(m.ball); if (m.tool) { rod.position.fromArray(b.p, B.handR * 3); rod.quaternion.setFromUnitVectors(up, d.fromArray(m.tool).normalize()); }
      G.updateMatrixWorld(true); for (const o of [ball, rod]) if (o.visible) triangles(o, undefined, T);
      return { T, J: bones(b) };
    } };
  },
  mode: (s) => filmed(s, opt),
  /** Somebody at work, with what they hold: names in src/game/trades.ts. `coffee!Some line.` says the line instead. */
  trade: (s) => working(s, opt),
  /** Somebody who is only there: names in src/anim/company.ts. */
  idle: (s) => idles(s, opt),
  /** On the way with a cup, small things without stopping, and those for which one stops: names in src/anim/onway.ts. */
  way: (s) => ways('way')(s, opt), aside: (s) => ways('aside')(s, opt), stop: (s) => ways('stop')(s, opt),
  /** The same person, and the player who comes along: `coffee`, `coffee!A line.`, `coffee!!wave` answers a gesture. */
  meet: (s) => meets(s, opt),
  /** The avatar led along a way, as the player leads it: names in walker.mjs. */
  async path(s) {
    await ready;
    const [drive, o] = of(Object.keys(PATHS), s, 'path') && PATHS[s], A = new Avatar(look), W = new Walker(drive, o);
    if (o.floor) A.terrain = o.floor;
    return { name: `path:${s}`, length: o.length ?? 3, body: () => A.body, place: () => ({ ...where(A.root), floor: o.floor }), get go() { return W.far; }, step(dt) { const t = W.tripped, d = drive(W.t, W); W.step(dt); if (W.tripped && !t) A.mover.trip(d.trip); A.root.position.set(W.x, W.y, W.z); A.root.rotation.set(0, W.yaw + Math.PI / 2, 0); A.update(dt, W.ground ? 'stand' : 'air', Math.hypot(W.vx, W.vz), { vy: W.vy, style: o.style }); }, shot: () => { A.root.updateMatrixWorld(true); return { T: triangles(A.root, new THREE.Matrix4().copy(A.root.matrixWorld).invert()), J: joints(A) }; } };
  },
  async game(s, name = 'game') {
    const { boot } = await import('./boot.mjs'), start = typeof s === 'function' ? s : null, [setup, each] = start ? [] : s.split(';;'), run = start ?? new Function('s', `return (async () => { ${setup} })()`);
    sim ??= await boot({ save: { xp: 1e5, door: true } });
    globalThis.s = sim;
    const extra = (await run(sim)) ?? {}; if (opt.who) { // the one of the others who is nearest to x,z at the start (or later, with a third number), and whatever is near
      const [x, z, late = 0] = opt.who.split(',').map(Number); for (let i = 0; i < late * FPS; i++) { (each ? code('t, dt, s', each) : extra.each)?.(i / FPS, 1 / FPS, sim); sim.frame(1 / FPS); } let best = 9, q = null; for (const P of People.crowds) for (const o of P.acts.keys()) { const d = Math.hypot(o.x - x, o.z - z); if (d < best) { best = d; q = o; } }
      if (!q) throw new Error(`nobody near ${opt.who}`); extra.at = () => q; extra.self = false; const own = [...People.crowds].find((P) => P.acts.has(q)); extra.with = () => [own.root]; opt.near ??= '0.8'; extra.body = () => { for (const P of People.crowds) { const a = P.acts.get(q); if (a) return a.body; } return null; };
    }
    const f = each ? code('t, dt, s', each) : extra.each, A = sim.game.avatar, was = new THREE.Vector3().copy(A.root.position), ahead = new THREE.Vector3();
    let t = 0;
    return {
      name, length: extra.length ?? 2, go: 0, body: () => extra.body?.() ?? (extra.at && !extra.self ? null : A.body), place: () => (extra.at && !extra.self ? null : { ...where(A.root), floor: (x, z) => sim.world.floor(x, z, A.root.position.y + 0.4).y }),
      step(dt) { f?.(t, dt, sim); sim.frame(dt); t += dt; const d = was.sub(A.root.position).negate(); if (d.length() < 2) this.go += d.dot(ahead.set(1, 0, 0).applyQuaternion(A.root.quaternion)); was.copy(A.root.position); },
      shot() { const M = new THREE.Matrix4(), w = extra.at?.(); if (w) M.makeRotationY(w.yaw + Math.PI / 2).setPosition(w.x, w.y, w.z).invert(); else { A.root.updateMatrixWorld(true); M.copy(A.root.matrixWorld).invert(); } let cam = null;
        if (sides.includes('camera')) { // what the player sees of the figure and of what is near it
          const c = sim.stage.camera; c.updateMatrixWorld(true);
          cam = { C: new THREE.Matrix4().multiplyMatrices(c.matrixWorldInverse, M.clone().invert()), fov: c.fov, T: triangles(A.root, M) }; for (const o of extra.with?.() ?? []) triangles(o, M, cam.T); nearby(sim.stage.scene, M, Number(opt.near ?? 2.5), [A.root], cam.T);
        }
        A.ghost('none'); /* also what the player's own eyes do not see */
        const T = w && !extra.self ? { V: [], N: [], C: [], both: [] } : triangles(A.root, M); for (const o of extra.with?.() ?? []) triangles(o, M, T); if (opt.near) nearby(sim.stage.scene, M, Number(opt.near), [A.root], T); return { T, cam, J: joints(A) }; },
    };
  },
  async scene(id) { SCENES ??= (await import('./scenes.mjs')).SCENES; const q = SCENES[id]; if (!q) { console.log(`No scene called ${id}. There are: ${Object.keys(SCENES).join(', ')}`); process.exit(1); } return kinds.game(q, `scene:${id}`); },
  /** A moment of a ride, seen from the vehicle: ride:bike:start; names in riding.mjs. */
  async ride(s) { const { moment, WHATS } = await import('./riding.mjs'), [id, what = 'ride'] = s.split(':'); if (!WHATS.includes(what)) { console.log(`No moment called ${what}. There are: ${WHATS.join(', ')}`); process.exit(1); } return kinds.game((q) => moment(q, id, what), `ride:${id}:${what}`); },
  async clip(name) {
    await ready;
    const c = clip(of(clipNames(), name, 'clip')), b = new Body(), F = new Figure(), w = [0, 0, 0];
    F.dress(look);
    let t = 0;
    return { name: `clip:${name} ${c.length.toFixed(1)} s${c.loop ? ', loop' : ''}${c.speed ? `, ${c.speed.toFixed(1)} m/s` : ''}`, length: c.speed ? c.length * 1.5 : c.length, go: 0, step(dt) { t += dt; if (c.speed) this.go = c.speed * t; else { c.root(t, w); this.go = w[0]; } }, shot() { c.sample(t, b); b.solve(); for (const i of [0, 1]) fingers(F.bend, i, c.runs ? 0.6 : 0.3); F.set(b); return { T: triangles(F.root), J: bones(b) }; } };
  },
};
// ---- angles ----
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], deg = 180 / Math.PI, between = (a, b) => Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b) || 1)))) * deg, turned = (a) => Math.atan2(a[0], a[2]) * deg;
/** Degrees, right and left. Flexion, forward and up are positive. `bob` is the height of the hips in cm. */
const ANGLES = {
  knee: (J, s) => between(sub(J[`knee${s}`], J[`hip${s}`]), sub(J[`ankle${s}`], J[`knee${s}`])), elbow: (J, s) => between(sub(J[`elbow${s}`], J[`shoulder${s}`]), sub(J[`wrist${s}`], J[`elbow${s}`])),
  thigh: (J, s) => { const d = sub(J[`knee${s}`], J[`hip${s}`]); return Math.atan2(d[0], -d[1]) * deg; }, arm: (J, s) => { const d = sub(J[`elbow${s}`], J[`shoulder${s}`]); return Math.atan2(d[0], -d[1]) * deg; },
  foot: (J, s) => { const d = sub(J[`toe${s}`], J[`ankle${s}`]); return (Math.atan2(d[1], Math.hypot(d[0], d[2])) + 0.373) * deg; },
  lean: (J, s) => { const d = sub(J.neck, J.hips); return s === 'R' ? Math.atan2(d[0], d[1]) * deg : NaN; }, tilt: (J, s) => { const d = sub(J.neck, J.hips); return s === 'R' ? Math.atan2(d[2], d[1]) * deg : NaN; },
  twist: (J, s) => (s === 'R' ? turned(sub(J.shoulderR, J.shoulderL)) - turned(sub(J.hipR, J.hipL)) : NaN), bob: (J, s) => (s === 'R' ? J.hips[1] * 100 : NaN), lift: (J, s) => J[`ankle${s}`][1] * 100,
};
const curves = opt.curves === 'all' ? Object.keys(ANGLES) : opt.curves ? opt.curves.split(',') : [];
for (const c of curves) if (!ANGLES[c]) { console.log(`No curve called ${c}. There are: ${Object.keys(ANGLES).join(', ')}`); process.exit(1); }

// ---- filming and drawing ----
/** Everything that waits is in here: the game is loaded only when it is needed, and it could not be while this file is still waiting. */
async function main() {
  if (opt.sheet) {
    const all = { gestures: () => EMOTES.map((e) => `emote:${e.id}`), modes: () => MODES.map((m) => `mode:${m}`), gaits: () => ['stand@0', 'stand@0.8', 'stand@1.4', 'stand@2.4', 'stand@3.6', 'stand@5', 'stand@9', 'air@5', 'air@-5', 'swim@0', 'swim@2.4', 'fly@0', 'fly@17', 'fly@30'].map((g) => `gait:${g}`), clips: async () => (await ready, clipNames().map((n) => `clip:${n}`)), seats: () => VEHICLES.filter((v) => v.seat).map((v) => `seat:${v.id}`), scenes: async () => Object.keys((await import('./scenes.mjs')).SCENES).map((q) => `scene:${q}`) }[opt.sheet];
    if (!all) { console.log('--sheet gestures, modes, gaits, clips, seats or scenes'); process.exit(1); }
    list.push(...(await all()));
  }

  /** Everybody whom People draws close by, each with a meter of their own. */
  const CROWD = (globalThis.CR = new Set()), watch = () => { const { update } = People.prototype; People.prototype.update = function (...a) { CROWD.add(this); return update.apply(this, a); }; };
  if (opt.crowd) watch();
  if (opt.faults) { // no pictures: what no body does, for each of them
    for (const what of list) {
      const i = what.indexOf(':'); let S; try { S = await kinds[what.slice(0, i)](what.slice(i + 1)); } catch (e) { console.log(`${what}: ${e.message}`); continue; }
      const all = new Map(), others = () => { const cam = sim?.stage.camera.position; for (const P of CROWD) for (const [q, a] of P.acts) { const near = !cam || Math.hypot(q.x - cam.x, q.y - cam.y, q.z - cam.z) < 9; if (near) q.keen = true; /* farther away the game leaves out pictures and what is under the feet */ if (!near || q.scale < 0.75) continue; let F = all.get(q); if (!F || F.gone < step - 1) all.set(q, (F = new Faults(1 / FPS))); F.gone = step; F.q_ = q; F.t = step / FPS; const y = q.yaw + Math.PI / 2; F.look(a.body, q.on ? null : { x: q.x, y: q.y, z: q.z, c: Math.cos(y), s: Math.sin(y), floor: (x, z) => People.ground?.(x, z, q.y + 0.4) ?? q.y, k: q.scale }); } }; let step = 0;
      const F = new Faults(1 / FPS), to = Number(opt.to ?? S.length); try { for (let t = 0; t < to; t += 1 / FPS) { S.step(1 / FPS); step++; others(); const b = S.body?.(); if (b) F.look(b, S.place?.()); else F.none = true; if (process.env.SAY) { const q = (0, eval)(process.env.SAY); if (q !== globalThis.said_) console.log(t.toFixed(2), globalThis.said_ = q); } } } catch (e) { console.log(`${what}: ${process.env.TRACE ? e.stack : e.message}`); continue; }
      console.log(`${what} (${to.toFixed(1)} s): ${F.text() || (F.none ? 'nobody' : 'ok')}`);
      if (opt.crowd) { let n = 0; for (const [q, G] of all) { const w = G.text(); if (!w) { n++; continue; } console.log(`   ${q.mode}${q.pose ? ' pose' : ''}${q.motion ? ' motion' : ''}${q.over ? ' over' : ''}${q.bones ? ' bones' : ''} at ${q.x.toFixed(1)}, ${q.z.toFixed(1)}: ${w}`); } console.log(`   ${n} of ${all.size} others ok`); }
    }
    process.exit(0);
  }
  const films = [];
  for (const what of list) {
    const i = what.indexOf(':'), kind = what.slice(0, i);
    if (!kinds[kind]) { console.log(`What is ${what}? Kinds: ${Object.keys(kinds).join(', ')}`); process.exit(1); }
    let S;
    try { S = await kinds[kind](what.slice(i + 1)); } catch (e) { console.log(`${what}: ${process.env.TRACE ? e.stack : e.message}`); continue; }
    const from = Number(opt.from), to = Number(opt.to ?? S.length), at = opt.at ? opt.at.split(',').map(Number) : Array.from({ length: n }, (_, k) => from + ((to - from) * k) / Math.max(1, n - 1)), g = Number(opt.ghost), last = Math.max(...at), shots = [], ghosts = [], line = [];
    const t0 = performance.now(), dt = 1 / FPS / Number(opt.slow), want = at.flatMap((t, k) => [{ t, k, main: true }, ...(k < at.length - 1 ? Array.from({ length: g }, (_, j) => ({ t: t + ((at[k + 1] - t) * (j + 1)) / (g + 1), k })) : [])]).sort((a, b) => a.t - b.t);
    S.step(1e-4);
    for (let t = 0; ; t += dt) {
      while (want.length && t >= want[0].t - dt / 2) { const q = want.shift(); if (q.main) shots[q.k] = { ...S.shot(), t: q.t, go: S.go }; else ghosts.push({ ...S.shot(), k: q.k, go: S.go }); }
      if (t >= from - 1e-6) line.push({ t, go: S.go, J: opt.trail || curves.length ? shots.findLast?.((s) => s && Math.abs(s.t - t) < dt / 4)?.J ?? S.shot().J : null });
      if (t >= last) break;
      S.step(dt);
    }
    const top = Math.max(...shots.map((s) => { let m = 0; for (let q = 1; q < s.T.V.length; q += 3) m = Math.max(m, s.T.V[q]); return m; }));
    console.log(`${S.name}: ${(shots[0].T.V.length / 9 / 1e3).toFixed(1)} k triangles, ${top.toFixed(2)} m high at most, ${(performance.now() - t0).toFixed(0)} ms`);
    films.push({ S, shots, ghosts, line, from, to: last });
  }

  const HEAD = 12, CURVE = 74, cols = Math.min(Number(opt.cols), films.length), row = n === 1 && !opt.go, tall = (s) => (s === 'top' && !row ? Math.round(H * 0.5) : H), upTo = (r) => (row ? (r === 9 ? H : 0) : sides.slice(0, r).reduce((a, s) => a + tall(s), 0)), wide = (row ? sides.length : n) * W, rowH = HEAD + upTo(9) + curves.length * CURVE + 6, PW = cols * (wide + 8), PH = Math.ceil(films.length / cols) * rowH, C = new Canvas(PW, PH), k = ((H - 26) / 2.05) * Number(opt.zoom), RED = [214, 60, 50], BLUE = [45, 95, 200], paths = { wristR: RED, wristL: BLUE, ankleR: [235, 140, 30], ankleL: [30, 150, 90], hips: [120, 120, 120] };
  films.forEach((f, i) => {
    const px = (i % cols) * (wide + 8), py = Math.floor(i / cols) * rowH;
    C.box(px, py, wide, HEAD - 1, [228, 226, 218]);
    C.text(px + 4, py + 2, `${f.S.name}`.slice(0, 90), [30, 30, 30]);
    sides.forEach((side, r) => {
      const eye = seen(SIDES[side] ?? SIDES.side), Q = tall(side), y0 = py + HEAD + upTo(r), oy = side === 'top' ? y0 + Q / 2 : y0 + H - 16;
      const floor = (cell, go) => {
        C.box(cell.x0, oy, cell.w, 1, [170, 168, 160]);
        for (let m = Math.ceil((go - 1) * 4); m <= (go + (opt.go ? 40 : 1)) * 4; m++) { const x = m / 4 - go, a = eye(x, 0, -0.32), b = eye(x, 0, 0.32), u = (q) => [cell.ox + q[0] * k, oy - q[1] * k], [p, q] = [u(a), u(b)]; if (Math.min(p[0], q[0]) < cell.x0 || Math.max(p[0], q[0]) > cell.x0 + cell.w - 1) continue; const c = m % 4 ? [205, 203, 195] : [120, 118, 110]; if (side === 'top') C.line(p[0], p[1], q[0], q[1], c); else { C.line(p[0], p[1], q[0], q[1], c, 0.8); C.line(q[0], q[1], q[0], q[1] + (m % 4 ? 3 : 6), c); } }
      };
      const trail = (cell, go0) => { for (const [j, c] of Object.entries(paths)) for (let q = 1; q < f.line.length; q++) { const [a, b] = [f.line[q - 1], f.line[q]].map((e) => { const [x, y, z] = e.J[j], p = eye(x + (opt.go ? e.go - go0 : 0), y, z); return [cell.ox + p[0] * k, oy - p[1] * k]; }); if (a[0] > cell.x0 && b[0] < cell.x0 + cell.w && b[1] > y0 && a[1] > y0) C.line(a[0], a[1], b[0], b[1], c, 0.75); } };
      if (opt.go) {
        const cell = { x0: px, y0, w: n * W, h: Q, ox: px + W * 0.5, oy, k }, go0 = f.shots[0].go;
        floor(cell, 0);
        const moved = (T, d) => { const V = T.V.slice(); for (let q = 0; q < V.length; q += 3) V[q] += d; return { ...T, V }; };
        for (const g of f.ghosts) { C.clear(); C.mesh(moved(g.T, g.go - go0), eye, cell, { alpha: 0.18 }); }
        for (const s of f.shots) { C.clear(); C.mesh(moved(s.T, s.go - go0), eye, cell); }
        if (opt.trail) trail(cell, go0);
        C.text(px + 4, y0 + 3, side, [150, 148, 140]);
        return;
      }
      f.shots.forEach((s, c) => {
        const e = row ? r : c, cell = { x0: px + e * W, y0, w: W, h: Q, ox: px + (e + 0.5) * W, oy, k };
        if (e % 2) C.box(cell.x0, y0, W, Q, [243, 241, 235]);
        if (side === 'camera') { C.clear(); if (s.cam) C.mesh(s.cam.T, through(s.cam.C, s.cam.fov, k, Q), { ...cell, oy: y0 + Q / 2 }, { under: false }); C.text(cell.x0 + 4, y0 + 3, c ? s.t.toFixed(2) : `${side} ${s.t.toFixed(2)}`, [150, 148, 140]); return; }
        floor(cell, s.go);
        if (opt.focus) { const j = s.J[opt.focus] ?? s.J.hips, q = eye(...j); cell.ox -= q[0] * k; cell.oy = y0 + Q / 2 + q[1] * k; }
        C.clear();
        for (const g of f.ghosts) if (g.k === c) C.mesh(g.T, eye, cell, { alpha: 0.25 });
        C.clear();
        if (opt.trail) trail(cell, 0);
        C.mesh(s.T, eye, cell);
        { const at = (s.t + (f.S.off ?? 0)).toFixed(2); C.text(cell.x0 + 4, y0 + 3, c ? at : `${side} ${at}`, [150, 148, 140]); }
      });
    });
    curves.forEach((name, r) => {
      const y0 = py + HEAD + upTo(9) + r * CURVE, w = n * W, V = ['R', 'L'].map((s) => f.line.map((e) => ANGLES[name](e.J, s))), all = V.flat().filter(Number.isFinite), lo = Math.min(...all), hi = Math.max(...all), p = Math.max(2, (hi - lo) * 0.08), Y = (v) => y0 + CURVE - 8 - ((v - lo + p) / (hi - lo + 2 * p)) * (CURVE - 14), T = (t) => px + W / 2 + ((t - f.from) / Math.max(1e-6, f.to - f.from)) * (w - W);
      C.box(px, y0, w, CURVE - 2, [246, 245, 240]);
      if (lo < 0 && hi > 0) C.line(px, Y(0), px + w, Y(0), [205, 203, 195]);
      for (const s of f.shots) C.line(T(s.t), y0, T(s.t), y0 + CURVE - 3, [226, 224, 216]);
      V.forEach((v, s) => { for (let q = 1; q < v.length; q++) if (Number.isFinite(v[q]) && Number.isFinite(v[q - 1])) C.line(T(f.line[q - 1].t), Y(v[q - 1]), T(f.line[q].t), Y(v[q]), s ? BLUE : RED, 1, 1); });
      C.text(px + 4, y0 + 3, `${name} ${lo.toFixed(0)}..${hi.toFixed(0)}`, [90, 90, 90]);
    });
    if (opt.numbers) for (const name of Object.keys(ANGLES)) console.log(`  ${name.padEnd(6)} ${f.shots.map((s) => ['R', 'L'].map((q) => { const v = ANGLES[name](s.J, q); return Number.isFinite(v) ? v.toFixed(0) : ''; }).filter(Boolean).join('/').padStart(8)).join('')}`);
  });
  C.save(file);
  console.log(`${file} ${PW}x${PH}`);
  process.exit(0);
}
main().catch((e) => { console.log(e.stack ?? e); process.exit(1); });
