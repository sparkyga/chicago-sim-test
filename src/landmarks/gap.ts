import './gap/gap.css';
import * as THREE from 'three';
import { audio } from '../core/audio';
import { murmur, talk } from '../core/murmur';
import { M, solid } from '../game/art';
import { key } from '../core/input';
import type { Act, Game } from '../game/game';
import { byId } from '../game/vehicles';
import { folk, type Person } from '../render/people';
import type { Prism } from '../world/collision';
import { Shape } from '../world/build/shape';
import { card, judge } from '../ui/card';
import { el, show, text } from '../ui/dom';
import { spot, top } from './exteriors/crossings';
import { RINGS, rung } from './gap/bell';
import { Drive, LANE, LINE } from './gap/drive';
import { Ducks } from './gap/duck';
import { angle, CAB, DEG, EAST, ENGINES, FULL, gapAt, MID } from './gap/model';
import { cabbie, Dial, line, MEDALS, TOP } from './gap/sign';
import { span } from './gap/span';
import * as W from './gap/words';

const { abs, max, min, hypot } = Math;
const ID = 'gap', NEAR = 230;
/** Where he stands: before the door of the house, on the north walk. The inside of it, where he comes from. */
const POST = { s: 49.5, o: -12.75 }, DOOR = { s: 49.35, o: -14.6 };
/** Courses that pass under the bridge. */
const UNDER = new Set(['bridges', 'river']);

/** The bridge at Cortland Street opens again when somebody rings the bell. A duck swims through. After that an old cab stands on the wrong side of it, and one question: how long do you dare to wait? */
export function gap(g: Game) {
  const S = span(g), P = g.player, at = (s: number, o: number) => spot(S.way, s, o), data = g.store.data, C = () => data.counts;
  const known = () => g.quests.at(ID) > 0 || g.quests.has(ID);

  // -------------------------------------------------------------- journal --
  { const [x, z] = at(45, -8) /* on the sidewalk itself the girders keep a jump away; from here one sees the bell between them */, bell = at(42.9, -12.6) as [number, number];
    g.quests.add({ id: ID, name: 'The gap', xp: 150, x, z, look: bell, what: 'There is a bell on the Cortland Street bridge. It means open.', steps: ['The bridge opens again. There is a cab at the line on the west side.'], done: 'The bridge on Cortland Street opens again. The cab waits at the line on the west side.' });
    g.quests.add({ id: 'gapbus', name: 'That was a bus', secret: true, xp: 50, what: 'Jumped the Cortland Street bridge in a city bus.', hint: 'Stosh has seen a cab do it.' });
    const [cx, cz] = at(LINE + 0.4, LANE - 2.6); g.games.add({ id: ID, name: 'The gap', say: (n) => `${n} ft`, medals: MEDALS, top: TOP, x: cx, z: cz, look: at(MID, LANE) as [number, number] });
    g.news.add({ id: ID, ad: 'CAB, orange, free to whoever can stop it.', head: (d) => `CAB CROSSES ${d.best.gap ?? ''} FT OF RIVER. BRIDGE NOT INVOLVED.`.replace('  ', ' ') }); cabbie(); }

  // ---------------------------------------------------------------- Stosh --
  const who = folk(() => 0.37, { cold: true }); let he: Person | null = null, out = 0, lit: THREE.Mesh | null = null, wrote = 0;
  const [px, pz] = at(POST.s, POST.o), say = (t: string) => talk(g, W.NAME, t, W.STOSH, [px, pz]);
  g.locals.add({ id: 'stosh', name: W.NAME, job: 'bridge tender', x: px, z: pz, yaw: S.turn - Math.PI, folk: who, lines: W.TALK, when: () => known() || out > 0, led: (q, dt, doing) => {
    he = q; const [dx, dz] = at(DOOR.s, DOOR.o), k = min(1, out), y = top(S.way, POST.s) + 0.14; q.x = dx + (px - dx) * k; q.z = dz + (pz - dz) * k; q.y = g.world.floor(q.x, q.z, y + 0.4).y; if (abs(q.y - y) > 0.4) q.y = y;
    if (known() && out < 1 && !act) out = 1;
    if (k < 1) { q.mode = 'walk'; q.speed = 1.3; q.yaw = S.turn - Math.PI; return; }
    // He watches what there is to watch, and writes it down.
    const D = drive, eyes = D?.act ? D.car : hypot(P.x - px, P.z - pz) < 14 && !act ? P : null; wrote = max(0, wrote - dt); if (!doing) { q.mode = wrote > 0 ? 'phone' : 'stand'; const [bx, bz] = at(MID, 0), [ax, az] = eyes ? [eyes.x, eyes.z] : [bx, bz]; let d = Math.atan2(q.x - ax, q.z - az) - q.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); q.yaw += d * min(1, dt * 4); q.look = eyes ? { x: eyes.x, y: eyes.y + 1.2, z: eyes.z } : act ? { x: bx, y: S.a > 0.2 ? 14 : 2, z: bz } : null; }
  } });

  // -------------------------------------------------- the bell, and a duck --
  /** What the bridge does by itself: seconds since the bell, and which part of it. */
  let act: { t: number; part: 'come' | 'gates' | 'up' | 'open' | 'down' | 'word'; first: boolean; said: number; asked: number; v: number } | null = null; const ducks = new Ducks(S);
  const racing = () => { const r = g.races.on; return !!r && UNDER.has(r.course.id); };
  rung.push(() => {
    if (act || S.a > 0 || !S.ready) return;
    if (racing()) { say(W.RACE); return; } if (!g.claims.free('cortland', ID) || !g.claims.take('cortland', ID)) { say(W.BUSY); return; }
    act = { t: 0, part: 'come', first: !known(), said: 0, asked: -9, v: 0 };
  });
  g.races.closed = (id) => (UNDER.has(id) && (act || drive?.act || S.a > 0) ? 'The bridge at Cortland Street is open. It came first.' : null);
  /** From the bell the leaf itself stands before the river. So the first time one sees from the water what all of this is for: a hundred tons on either side, and somebody comes. */
  const watch = () => {
    if (g.act || !g.garage.walking || P.swimming) return; const eye = new THREE.Vector3(), aim = new THREE.Vector3(), feet = [P.x, P.y, P.z], A = g.avatar; let t = 0;
    const end = () => { if (g.act !== mine) return; g.act = null; off(); }, off = () => { document.body.classList.remove('gapping'); g.stage.lens(); g.rig.cut(); };
    const mine = (g.act = { title: '', keys: [key('KeyE', 'E', 'Look away')], music: 'none', why: 'Something is coming', update: (dt) => { t += dt; if (g.input.hit('KeyE') || g.input.hit('Space') || !ducks.on || ducks.time > 14.6) { g.input.eat('KeyE'); g.input.eat('Space'); end(); } }, cancel: off,
      pose: (dt) => { A.root.position.set(feet[0], feet[1], feet[2]); A.update(dt, 'stand', 0); },
      view: (_dt, cam) => { const d = ducks.lead; if (!d) return false; const tall = cam.aspect < 1, k = min(1, t / 13), [x, z] = at(MID + 1.5 - 2 * k, 13 - 3 * k); cam.position.copy(eye.set(x, 1.15 - 0.45 * k, z)); const f = min(1, 0.2 + 2 * k); aim.set(d.x, 0.35 + (1 - f) * (tall ? 9 : 8), d.z); cam.up.set(0, 1, 0); cam.lookAt(aim); const q = min(1, k * 1.5), fov = (tall ? 66 : 52) - (tall ? 44 : 38) * q * q * (3 - 2 * q); if (abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); } return true; } } as Act);
    document.body.classList.add('gapping');
  };
  /** Down at once, or as fast as it goes. */
  const settle = () => { act = null; ducks.stop(); S.alarm = false; };
  const play = (dt: number) => {
    const a = act!, on = (t: number) => a.t >= t, tell = (n: number, t: number, l: string) => { if (a.said === n && on(t)) { a.said++; a.t = t; say(l); } }; a.t += dt;
    switch (a.part) {
      case 'come':
        if (a.first) { if (on(1.4) && out === 0) { out = 0.001; lamp(true); audio.play('door', 0.7 * audio.near(px, pz, 60)); } tell(0, 3.0, W.FIRST[0]); tell(1, 7.0, W.FIRST[1]); }
        if (on(a.first ? 10.2 : 1.6)) { a.part = 'gates'; a.t = 0; S.alarm = true; } break;
      case 'gates': {
        const b = S.aboard(); if (b === 'you' || b === 'yours' || b === null) S.bars(dt, true); // a car on the bridge has to get off it first
        if (b && a.t - a.asked > (b === 'you' ? 5 : 9) && on(1.2)) { a.asked = a.t; say(b === 'you' ? W.OFF[a.said++ % W.OFF.length] : b === 'yours' ? W.YOURS : W.WAIT); }
        if (!b && S.gate[0] >= 1 && S.gate[1] >= 1 && on(2.4)) { a.part = 'up'; a.t = 0; a.v = 0; } if (on(60)) { a.part = 'down'; a.t = 0; } break;
      }
      case 'up': case 'down': {
        const up = a.part === 'up', goal = up ? FULL : 0, left = abs(goal - S.a), top = up ? 7.5 : 8.5, want = min(top, 0.5 + (left / DEG) * 0.9); a.v += max(-9 * dt, min(3.2 * dt, want - a.v)); S.set(up ? min(FULL, S.a + a.v * DEG * dt) : max(0, S.a - a.v * DEG * dt));
        if (up && S.aboard() === 'you') { a.part = 'down'; a.t = 0; a.v = 0; say(W.OFF[0]); break; } // whoever comes down on it from above is let down gently
        if (left < 0.003) { S.set(goal); a.t = 0; if (up) { a.part = 'open'; const n = min(6, (C()['gap:ducks'] ?? 0) + 1); C()['gap:ducks'] = n; g.store.touch(); ducks.start(n); if (a.first) watch(); audio.hiss(180, 0.8, 0.3 * audio.near(px, pz, 200), 0.4); } else { a.part = 'word'; audio.play('bump', 0.8 * audio.near(px, pz, 200)); audio.tone(58, 0.3 * audio.near(px, pz, 200), 1.6, 'sine', 0, 0.004, 40); S.alarm = false; } } break;
      }
      case 'open': if (!ducks.on && on(2)) { a.part = 'down'; a.t = 0; a.v = 0; } break;
      case 'word': {
        S.bars(dt, false); if (a.first) { if (a.said < 9) { a.said = 9; } if (a.said === 9 && on(1.6)) { a.said++; say(W.DONE); wrote = 0; } if (a.said === 10 && on(6.6)) { a.said++; say(W.CAB_THERE); g.quests.step(ID, 1); } }
        else if (a.said < 9 && on(1.4)) { a.said = 9; const n = C()['gap:ducks'] ?? 2; say(W.AFTER[min(W.AFTER.length - 1, max(0, n - 2))]); wrote = 4; }
        if (on(a.first ? 11 : 3) && S.gate[0] <= 0 && S.gate[1] <= 0) { act = null; g.claims.give('cortland', ID); } break;
      }
    }
  };

  // -------------------------------------------------------------- the cab --
  let drive: Drive | null = null, dial: Dial | null = null, mark: THREE.Mesh | null = null, box: Prism | null = null, rounds = 0, done: ReturnType<typeof judge> | null = null;
  const big = el('div', 'gapfeet'), num = el('b'), tip = el('div', 'gaptip'), veil = el('div', 'gapveil'); big.append(num, el('span', '', 'ft of air')); for (const e of [big, tip]) { e.hidden = true; g.hud.root.append(e); } document.body.append(veil);
  const best = () => data.best.gap ?? 0, own = () => { const l = Object.keys(ENGINES).filter((k) => C()[`gap:${k}`]).map((k) => `${byId(k).name} ${(C()[`gap:${k}`] / 10).toFixed(0)}`); return l.slice(-2).join(' · '); };
  const block = (on: boolean) => { const { collision: K } = g.world; if (box) { K.remove({ prisms: [box], segs: [], posts: [] }); box = null; } if (!on || !drive) return; const v = drive.car, l = max(...v.def.off) + v.def.r * 0.8, w = v.def.r * 0.85, c = [v.forward(l, w), v.forward(l, -w), v.forward(-l, -w), v.forward(-l, w)], X = c.map((q) => q[0]), Z = c.map((q) => q[1]); box = { minX: min(...X), maxX: max(...X), minZ: min(...Z), maxZ: max(...Z), z0: v.y - 0.2, z1: v.y + v.def.h * 0.92, rings: [new Float32Array(c.flat())], style: -1 }; K.add({ prisms: [box], segs: [], posts: [] }); };
  const come = () => {
    if (!mark) { mark = line(S, LINE + 2.75, LANE); g.stage.scene.add(mark); } if (!dial) dial = new Dial(S, best(), own());
    if (known()) lamp(true);
    if (known() && !drive) { drive = new Drive(g, S); drive.home(); drive.hears = heard; block(true); }
  };
  const go = () => { block(false); drive?.dispose(); drive = null; dial?.dispose(); dial = null; if (mark) { mark.removeFromParent(); mark.geometry.dispose(); mark = null; } lamp(false); if (!known()) out = 0; };
  /** A lamp in the tender's house. */
  const lamp = (on: boolean) => { if (on === !!lit) return; if (!on) { lit!.removeFromParent(); lit!.geometry.dispose(); lit = null; return; } const D = new Shape(), w = S.way, [x, z] = at(47.55, -15.7); for (const u of [-1.8, 0]) D.box(u, 8.65, 1.95, 1.0, 1.45, 0.02, 0xa8864a, M.LIT); for (const u of [-0.9, 0.9]) D.box(-2.97, 8.65, u, 0.02, 1.45, 1.0, 0xa8864a, M.LIT); lit = solid(D); lit.castShadow = false; lit.position.set(x, 0, z); lit.rotation.y = S.turn; g.stage.scene.add(lit); void w; };

  const board = async () => {
    const D = drive; if (!D || g.act) return; let id = 'cab';
    // One's own, if it stands beside the line and there is a medal already.
    const v = g.garage.current; if (v && ENGINES[v.def.id] && g.games.medal(ID) > 0 && hypot(v.x - D.car.x, v.z - D.car.z) < 16) { const i = await g.ask(W.NAME, `You want to do it in that?`, ['No, in the cab', `In the ${v.def.name.toLowerCase()}`]); if (i === null) return; if (i === 1) id = v.def.id; }
    if (g.act || !drive || act || S.a > 0) return; if (racing()) { say(W.RACE); return; } if (!g.claims.take('cortland', ID)) { say(W.BUSY); return; }
    if (id !== 'cab') g.garage.forget(); else g.garage.makeRoom((x, _z, y) => (S.over(x, y, _z, 30) || hypot(x - D.car.x, _z - D.car.z) < 7 ? 0 : 99));
    block(false); D.swap(byId(id), id === 'cab' ? CAB : ENGINES[id]); D.slick = g.stage.conditions.snowCover > 0.22 ? 4 : 0; card(g).close(); done = null; lamp(true); out = 1; D.begin(); document.body.classList.add('gapping'); hint();
  };
  const hint = () => {
    const p = drive?.act ? drive.phase : null, new1 = g.games.rounds(ID) < 3, how: typeof g.hud.how = (a, b, c) => g.hud.how(a, b, c); let t = '';
    if (p === 'line') t = new1 ? how('Space rings the bell. The bridge rises, and it does not stop.', 'Ring the bell. The bridge rises, and it does not stop.') : ''; else if (p === 'wait') t = new1 ? how('Space again, and the cab goes. The longer you wait, the more air.', 'Tap Go, and the cab goes. The longer you wait, the more air.') : ''; else if (p === 'go' && rounds < 3 && best() < MEDALS[2]) t = how('In the air: W tips the nose down, S up. Match the slope on the other side.', 'In the air: push the stick up to tip the nose down. Match the slope on the other side.', 'In the air: the left stick tips the nose. Match the slope on the other side.');
    text(tip, t); show(tip, !!t);
  };
  const heard = (e: Parameters<Drive['hears']>[0]) => {
    const D = drive!, o = D.outcome; hint();
    switch (e) {
      case 'bell': audio.play('bell', 0.3); for (const [f, v, d] of [[784, 0.12, 2.2], [1568, 0.06, 1.4]]) audio.tone(f, v, d, 'sine', 0, 0.003); break;
      case 'go': audio.tone(70, 0.2, 0.5, 'sawtooth', 0, 0.02, 120, [400, 1]); S.alarm = false; break;
      case 'off': break;
      case 'land': audio.play('bump', 1); audio.hiss(90, 0.6, 0.9, 0.4, 0, 0.002, 'lowpass'); audio.tone(64, 0.4, 0.5, 'sine', 0, 0.002, 34); audio.hiss(2300, 1.2, 0.22, 0.25, 0.02); if (o!.end === 'rough') for (const [f, t] of [[820, 0], [1310, 0.03], [610, 0.09]]) audio.tone(f, 0.08, 0.3, 'square', t, 0.001, f * 0.8, [f, 3]); break;
      case 'crash': audio.play('bump', 1); audio.hiss(700, 0.5, 0.6, 0.35); for (const f of [330, 470, 890]) audio.tone(f, 0.09, 0.5, 'square', Math.random() * 0.05, 0.001, f * 0.6, [f, 2]); break;
      case 'splash': audio.play('splash', 1); audio.hiss(220, 0.5, 0.9, 1.1, 0, 0.02, 'lowpass', 80); audio.hiss(2600, 0.4, 0.2, 1.4, 0.1, 0.2); break;
      case 'over': finish(); break;
      case 'again': card(g).close(); veil.classList.add('on'); setTimeout(() => veil.classList.remove('on'), 40); audio.play('mount', 0.4); break;
      case 'leave': left(); break;
    }
  };
  const finish = () => {
    const D = drive!, o = D.outcome!, id = D.car.def.id, landed = o.end === 'clean' || o.end === 'rough', cab = id === 'cab'; rounds++; wrote = 3;
    if (landed && cab) { const was = best(); done = judge(g, ID, o.feet); if (o.feet > was) dial?.record(best(), own()); }
    if (landed && !cab && o.feet * 10 > (C()[`gap:${id}`] ?? 0)) { C()[`gap:${id}`] = Math.round(o.feet * 10); g.store.touch(); dial?.record(best(), own()); }
    if (!landed && cab) { const k = 'gap:wet'; C()[k] = (C()[k] ?? 0) + 1; g.store.touch(); }
    const says = W.verdict(o, rounds + (landed ? 0 : (C()['gap:wet'] ?? 0)), cab && landed ? done!.medal ?? 0 : 0, id), R = done && landed && cab ? done : { note: best() ? `Your best is ${best()} ft` : '' }, wait: [string, string] = ['Waited', `${o.wait.toFixed(1)} s`];
    card(g).show({ title: landed ? 'Feet of air' : o.end === 'back' ? 'Not over the top' : 'In the river', big: landed ? `${o.feet}` : o.end === 'back' ? 'Back down' : 'Splash', ...(landed ? { unit: 'ft' } : {}), ...R, facts: [wait, ['Slope', `${Math.round(o.end === 'back' ? angle(D.T) / DEG : o.slope)}°`], ...(landed ? [['Nose', abs(o.miss) < 4 ? 'dead on' : `${Math.round(abs(o.miss))}° ${o.miss < 0 ? 'low' : 'high'}`] as [string, string]] : o.end === 'back' ? [] : [['Air', `${o.air} ft`] as [string, string]])], who: W.NAME, says }, Infinity);
    murmur(says, W.STOSH, 0.7); done = null;
    if (landed) { g.quests.complete(ID); if (id === 'bus') g.quests.complete('gapbus'); else g.quests.hint('gapbus'); }
  };
  /** Out of the cab: it is on its line again, and the player beside it. */
  const left = () => {
    const D = drive; document.body.classList.remove('gapping'); card(g).close(); show(big, false); show(tip, false); S.alarm = false; if (!D) return; D.swap(byId('cab'), CAB); block(true);
    const [x, z] = D.car.forward(0.2, -1.6); P.x = x; P.z = z; P.y = D.car.y; P.y = g.world.floor(x, z, D.car.y + 1).y; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; P.yaw = D.car.yaw; P.pitch = -0.1; P.grounded = true;
  };

  // --------------------------------------------------------------- frames --
  const place = new THREE.Vector3(); let near = false, phase = '', shed = 0;
  g.each.push((dt) => {
    if (!S.way) return; const [mx, mz] = at(MID, 0), d = hypot(P.x - mx, P.z - mz), was = near; near = d < (near ? NEAR + 40 : NEAR) && S.ready;
    if (near !== was) { if (!near) { go(); if (act || S.a) { settle(); S.set(0); S.gate[0] = S.gate[1] = 0; } if (g.claims.by('cortland') === ID && !g.act) g.claims.give('cortland', ID); } }
    if (!near || !(dt > 0) || !g.settled) return;
    come(); dial?.update(dt); ducks.update(dt); if (out > 0 && out < 1) out = min(1, out + dt / 1.5);
    const D = drive; RINGS.busy = !!act || S.a > 0;
    // Snow that lay on the street comes down when the street stands up.
    if (S.a > 0.12 && !shed && g.stage.conditions.snowCover > 0.22) shed = 1.6; else if (S.a === 0) shed = 0;
    if (shed > 0) { shed = max(-1, shed - dt) || -1; for (let i = 0; i < 9; i++) { const h = Math.random() < 0.5 ? 1 : -1 as const, k = Math.random(), [x, y, z] = S.on(h, 2 + 12 * k, 0.25, S.way.edge[0] + 26 * Math.random()); g.fx.add(x, y, z, h * 1.6, -0.6, 0, 1.1 + Math.random(), 0.3 + 0.55 * Math.random(), 0xf4f8fb, 0.9, 0.2, 7); } if (Math.random() < dt * 9) audio.hiss(320, 0.6, 0.22 * audio.near(mx, mz, 160), 0.35, 0, 0.05, 'lowpass'); }
    if (act) { if (g.claims.by('cortland') !== ID) settle(); else play(dt); }
    else if (!D?.act && (S.a > 0 || S.gate[0] > 0 || S.gate[1] > 0)) { S.set(S.a - max(8 * DEG, S.a * 0.9) * dt); S.bars(dt, S.a > 0.4); } // nobody is there any more: it comes down empty, in three seconds
    if (D?.act) {
      if (D.phase !== phase) { phase = D.phase; hint(); }
      const fly = D.phase === 'wait' || D.phase === 'go', m = max(0, gapAt(D.leap?.gap ? D.leap.slope : angle(D.T)) - gapAt(0)) * 3.28084, n = Math.round(m); show(big, fly); text(num, `${n}`); big.dataset.medal = `${n >= MEDALS[2] ? 3 : n >= MEDALS[1] ? 2 : n >= MEDALS[0] ? 1 : 0}`;
    } else if (D && !g.act && !act && S.a === 0 && g.garage.walking && !P.swimming && g.claims.free('cortland', ID)) {
      const q = hypot(P.x - D.car.x, P.z - D.car.z); if (q < 3.4 && abs(P.y - D.car.y) < 1.5) g.prompts.offer({ label: 'Get in', dist: max(0.3, q - 1.4), act: () => { void board(); } });
      D.move(dt, 0, 0);
    }
  });
  void place; void EAST; void he;
  Object.assign(g, { gap: { get drive() { return drive; }, get act() { return act; }, board, S, ducks, known: () => g.quests.step(ID, 1) } }); // for tests and the console
}
