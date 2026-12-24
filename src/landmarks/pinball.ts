import * as THREE from 'three';
import { hair } from '../anim/wardrobe';
import { audio } from '../core/audio';
import { chicagoHour } from '../core/clock';
import { talk } from '../core/murmur';
import { PANE, PROP, solid } from '../game/art';
import type { Game } from '../game/game';
import { decalMaterial } from '../render/materials';
import { geometry } from '../render/models';
import type { Person } from '../render/people';
import type { Room } from '../render/rooms';
import { Shape } from '../world/build/shape';
import { Machine } from './pinball/cabinet';
import { Crew, hubert, VOICE } from './pinball/crew';
import { D0, D1, door, front, pole } from './pinball/front';
import { builder, CHAIRS, CURTAIN, DOOR, HUBERT, IN, OUTLINE, POLE, RIG, SAL, SHOP, STAND, WINDOW } from './pinball/plan';
import { type Den, MEDALS, Play, points, TOP } from './pinball/play';
import { chalk, Curtain, lamp, rooms } from './pinball/room';
import * as sound from './pinball/sounds';
import { Face, Prints, words } from './shows/kit';

/** For the suites. */
export interface Parlor { play: Play; den: Den | null; /** Doors and curtain, 0 shut, 1 open. */ ajar: () => number; drape: () => number; crew: () => Crew | null; mode: () => Mode }
export let parlor: Parlor | null = null;
/** By day Sal cuts hair, at night he is closed, and before the morning nobody is there. */
type Mode = 'day' | 'late' | 'shut';
const HOURS = ['midnight', 'one in the morning', 'two in the morning'], NAMES = ['eight', 'nine', 'ten', 'eleven'], said = (h: number) => (h >= 20 ? NAMES[Math.min(3, Math.floor(h) - 20)] + ' at night' : HOURS[Math.min(2, Math.floor(h))]);

/** A barber on Division Street who is very closed after eight, and what is behind his curtain. */
export function pinball(g: Game) {
  const B0 = builder(), at = (x: number, z: number) => { const [X, , Z] = B0.world(x, 0, z); return [X, Z] as const; }, W = g.world, d = g.store.data, play = new Play(g, B0);
  W.clearing(OUTLINE, { trees: true, furniture: true, cars: false, buildings: true, doors: true });
  { const p = (x: number, z: number) => { const q = at(x, z); return [q[0], q[1]] as [number, number]; }; W.clearing([p(-4.6, -0.2), p(-0.1, -0.2), p(-0.1, SHOP.wide - 0.2), p(-4.6, SHOP.wide - 0.2)], { trees: true, furniture: true, cars: false }); }
  { const [x, z] = at(-0.7, POLE.z); W.lamp(x, z, 3.4, 0.9); }
  { const X = OUTLINE.map((p) => p[0]), Z = OUTLINE.map((p) => p[1]); W.lower([Math.min(...X), Math.min(...Z) - 0.2, Math.max(...X), 1864.4 + IN.x1 + 1], (_x, z) => SHOP.y - (z < 1865.6 ? 0.3 : 0.6)); } // the survey lets the ground rise under the houses
  g.quests.add({ id: 'haircut', name: 'A haircut', secret: true, xp: 200, hint: 'A barber who is very closed.', what: 'Got a haircut late at night on Division Street.' });
  g.news.add({ id: 'haircut', ad: 'BARBER, Division Street. Closed after eight. Very closed.', head: (s) => `HAIRCUT TAKES FOUR MINUTES, SCORES ${(s.best.pinball ?? 61300).toLocaleString('en-US')}` });
  // 1953: straight up, and level enough to put a glass on.
  hair({ id: 'flattop', name: 'Flat top, 1953', color: 0, need: { quest: 'haircut', text: '???' } }, (S, c) => { S.ball(-0.05, 0.11, 0, 0.09, 0.125, 0.116, 14, c, 0, -0.72, 0.98); S.tube([[-0.012, 0.16, 0], [-0.01, 0.2, 0], [0.0, 0.25, 0], [0.004, 0.292, 0], [0.004, 0.297, 0]], [[0.112, 0.117], [0.111, 0.113], [0.106, 0.104], [0.103, 0.1], [0.09, 0.09]], 18, c); }, { on: { x: -0.004, y: 0.14, ahead: 0.125, up: 0.16, side: 0.12 } });
  const [gx, gz] = at(-1.3, DOOR.z), [lx0, lz0] = at(0, POLE.z), known = () => { if (!g.games.list.some((q) => q.id === 'pinball')) g.games.add({ id: 'pinball', name: 'North Side, 1953', say: points, medals: MEDALS, top: TOP, x: gx, z: gz, look: [lx0, lz0], also: () => (d.counts['pinball:l'] ? `${d.counts['pinball:l']} trips on the L` : '') }); };
  if (g.quests.has('haircut')) known();

  let mode: Mode = 'day', hour = 12, ajar = 0, wide = 0, inside = false, busy = false, peep = 0, look = 0, drape = 0, knob = false, sheer = false, crew: Crew | null = null, den: Den | null = null, tick = 0, creak = 0, visit = false, told = 0, spoken = 0, freeze = 0;
  let F: { leaf: THREE.Group; plate: THREE.Object3D; eyes: THREE.Object3D; open: THREE.Object3D; pole: ReturnType<typeof pole>; blind: THREE.Object3D; dim: THREE.Object3D } | null = null, H: { p: Person; leave: () => void } | null = null;
  const door0 = builder().block([[0.08, D0], [0.24, D0], [0.24, D1], [0.08, D1]], -0.5, DOOR.h).solids, cloth0 = builder().block([[IN.part, CURTAIN.z - CURTAIN.w / 2], [IN.back, CURTAIN.z - CURTAIN.w / 2], [IN.back, CURTAIN.z + CURTAIN.w / 2], [IN.part, CURTAIN.z + CURTAIN.w / 2]], 0, CURTAIN.h).solids;
  /** The door and the curtain stop people while they are shut. */
  const bar = (on: boolean) => { if (on !== knob) { knob = on; if (on) W.collision.add(door0); else W.collision.remove(door0); } }, hang = (on: boolean) => { if (on !== sheer) { sheer = on; if (on) W.collision.add(cloth0); else W.collision.remove(cloth0); } };
  const waits: { t: number; done: () => void }[] = [], wait = (s: number) => new Promise<void>((done) => { waits.push({ t: s, done }); }), here = () => { const [x, , z] = B0.local(g.player.x, g.player.y, g.player.z); return [x, z] as const; }, near = () => { const [x, z] = here(); return Math.hypot(x, z - DOOR.z); }, sal = (s: string) => { const q = crew?.sal; return talk(g, 'Sal', s, VOICE.Sal, q ? [q.x, q.z] : [gx, gz]); };

  /** A knock on the door at night. The first time there is a password, and it is not a password. */
  const knock = async () => {
    busy = true; sound.rap();
    try {
      await wait(1.1);
      if (mode === 'shut') { await wait(0.9); g.hud.say('Nobody. Somebody was, though: the pole is still warm.', 4); return; }
      peep = 1; sound.slot(); await wait(0.7);
      const n = d.counts['pinball:in'] ?? 0;
      if (!n) {
        await wait(sal('We are closed.') * 0.55);
        for (;;) {
          if (near() > 4) return;
          const a = await g.ask('Sal', 'We are closed.', ['I saw the light', 'A haircut, please'], 'Never mind');
          if (a === null) return;
          if (a === 0) { await wait(sal('So look at something else.')); continue; }
          break;
        }
        await wait(0.5); const h = said(hour); await wait(sal(/morning|midnight/.test(h) ? `It is ${h}.` : `It is ${h}.`) + 0.5); await wait(sal(`Nobody gets a haircut at ${h}.`) + 1.5);
        if (near() > 4) return;
      } else await wait(sal(['You again.', 'A trim?', 'It grew back.', 'Wipe your feet.'][n % 4]) * 0.6);
      peep = 0; sound.slot(); sound.bolts(); await wait(0.85); wide = 1; visit = true; d.counts['pinball:in'] = n + 1; g.store.touch();
      crew?.put(SAL.door[0], SAL.door[1], -0.4, -1); await wait(0.8); sal(n ? 'Mind the chairs.' : 'Through the curtain. Mind the chairs.'); await wait(0.7); crew?.walk([[2.4, 3.0], SAL.shop, [7.6, CURTAIN.z], SAL.through, SAL.post], [0.7, 0.7]);
    } finally { peep = 0; busy = false; }
  };
  /** What Sal says in the back room, one thing each time. Once somebody is no longer a stranger there is something new to say. */
  const chat = async () => {
    if (((d.counts['pinball:in'] ?? 0) >= 5 || g.games.medal('pinball') >= 3) && !d.counts['pinball:legal']) {
      busy = true;
      try {
        if ((await g.ask('Sal', 'What?', ['It has been legal since 1977', 'Nice curtain'], 'Nothing')) === 0) { freeze = 5.2; audio.hiss(300, 0.7, 0.2, 1.6, 0.3, 0.2, 'lowpass', 160); audio.hiss(260, 0.8, 0.4, 0.2, 2.0, 0.01, 'lowpass'); d.counts['pinball:legal'] = 1; g.store.touch(); await wait(3.6); sal('Not so loud. Hubert has been standing out there since ’61.'); await wait(3); told = 0; } else sal('It keeps the hair out.');
      } finally { busy = false; }
      return;
    }
    const L = ['All four stars, then the bonus counts double.', 'Hold the ball on the flipper. Then think. Then let go.', 'G, O, A, T. Then the little gate opens. We let it in here.', 'You may push it. Twice. Then Hubert whistles.', 'The left one sends it up to Addison. The right one to the ballpark.', 'They come for the conversation.'];
    sal(L[spoken++ % L.length]);
  };
  play.onOver = (s) => { known(); d.counts['pinball:l'] = Math.max(d.counts['pinball:l'] ?? 0, play.round?.trips ?? 0); void s; g.quests.complete('haircut'); };
  play.onLeave = () => { mirror?.(); };
  let mirror: (() => void) | null = null, mach: Machine | null = null, dim: Den['lamp'] | null = null;
  /** One can play as soon as machine and people are there. */
  const join = () => { den = mach && crew && dim ? { machine: mach, crew, lamp: dim } : null; };

  const mid = at(SHOP.deep / 2, SHOP.wide / 2), hall = at(9, SHOP.wide / 2);
  g.sites.add({ id: 'pinball-front', x: mid[0], z: mid[1], r: 'chunk', build() {
    const B = builder(), art = new Prints(920, 200); front(B, art);
    const D = door(), leaf = new THREE.Group(), body = new THREE.Mesh(D.leaf, PROP), plate = new THREE.Mesh(D.plate, body.material), eyes = new THREE.Mesh(D.eyes, body.material), signs = new Prints(420, 230), open = new Prints(240, 160), Q = new Face(new Shape(), 0, 0, 0, 0, 1);
    const paper = (lines: [string, number][], bg: string, fg: string) => (c: CanvasRenderingContext2D, w: number, h: number) => { c.fillStyle = bg; c.fillRect(-4, -4, w + 8, h + 8); c.strokeStyle = fg; c.lineWidth = 3; c.strokeRect(6, 6, w - 12, h - 12); const all = lines.reduce((a, l) => a + l[1], 0); let y = 14; for (const [t, k] of lines) { const q = ((h - 28) * k) / all; words(c, t, w / 2, y + q / 2, w * 0.82, q * 0.84, fg, 800); y += q; } };
    signs.on(Q, signs.paint(230, 150, paper([['CLOSED.', 1.2], ['VERY CLOSED.', 0.8]], '#efe4c6', '#8a231d')), 0.24, 0.98, 0.7, 1.28, 0.028); signs.on(Q, signs.paint(120, 44, paper([['KNOCK', 1]], '#c9a24a', '#2a1a10')), 0.37, 1.7, 0.61, 1.79, 0.012);
    open.on(Q, open.paint(230, 150, paper([['OPEN.', 1.2], ['MORE OR LESS.', 0.8]], '#efe4c6', '#23564a')), 0.24, 0.98, 0.7, 1.28, 0.034); const yes = open.mesh(); leaf.add(body, plate, eyes, signs.mesh(), yes); leaf.position.set(0.1, 0, D0 + 0.01); for (const m of [body, plate, eyes]) m.castShadow = false;
    const P = pole(), pane = new Shape(), V = new Face(pane, 0, 0, 0, 0, 1), { z0, z1, v0, v1 } = WINDOW; V.rect(z0, v0, z1, v1, -0.1, 0xffffff); const glass = new THREE.Mesh(geometry(pane.done()), PANE); glass.renderOrder = 3;
    // Blinds, down at night; and dark behind the glass as long as nobody is near enough for a room.
    const slats = new Shape(), n = 34; for (let i = 0; i < n; i++) { const y = -(v1 - v0) * ((i + 0.5) / n); slats.quad([0.012, y - 0.024, z0], [0.012, y - 0.024, z1], [-0.012, y + 0.024, z1], [-0.012, y + 0.024, z0], 0xc9bd98, 0, true); } const blind = solid(slats, true); blind.position.set(0.24, v1, 0); blind.castShadow = false;
    const back = new Shape(); new Face(back, 0, 0, 0, 0, 1).rect(z0, v0, z1, v1, -0.34, 0x16130f); const dim = solid(back);
    F = { leaf, plate, eyes, open: yes, pole: P, blind, dim }; hold();
    return B.built({ extra: [art.mesh(), leaf, P.mesh, glass, blind, dim], update: (dt) => street(dt), dispose: () => { F = null; bar(false); H?.leave(); H = null; } });
  } });

  const shop: Room = { x: 0, z: 0, a: SHOP.a, hx: (IN.part - 0.1) / 2, hz: SHOP.wide / 2, y0: SHOP.y - 0.05, y1: SHOP.y + IN.top + 0.03, color: 0xfff0d2, level: 0.8, keep: 0.3 }, den0: Room = { ...shop, hx: (IN.x1 - IN.part + 0.12) / 2, color: 0xffd49a, level: 0.3, keep: 0 };
  [shop.x, shop.z] = at((IN.part + 0.2) / 2, SHOP.wide / 2); [den0.x, den0.z] = at((IN.part + IN.x1) / 2, SHOP.wide / 2);
  g.sites.add({ id: 'pinball-rooms', x: hall[0], z: hall[1], r: 44, build() {
    const B = builder(), art = new Prints(1100, 620); rooms(B, art);
    const L = lamp(), A = new Curtain(-1), Z = new Curtain(1), chalkMap = document.createElement('canvas'); chalkMap.width = 460; chalkMap.height = 300; const tex = new THREE.CanvasTexture(chalkMap), write = () => { chalk(d.best.pinball)(chalkMap.getContext('2d')!, 460, 300); tex.needsUpdate = true; }; write(); mirror = write;
    const soap = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.88), decalMaterial(tex, 0.12)); (soap.material as THREE.Material).userData.own = true; soap.position.set(2.35, 1.74, IN.z1 - 0.045); soap.rotation.y = Math.PI;
    B.block([[RIG.x - 0.06, RIG.z - 0.29], [RIG.x + 1.32, RIG.z - 0.29], [RIG.x + 1.32, RIG.z + 0.29], [RIG.x - 0.06, RIG.z + 0.29]], 0, 1.9);
    const c = (crew = new Crew(g, B0)); dim = (k, torch) => { L.bulb.visible = L.pool.visible = k > 0.5; den0.level = 0.06 + 0.24 * k + 0.17 * torch; }; dim(1, 0); join();
    // By day somebody sits in the second chair, under a cloth.
    const cape = new Shape(); cape.tube([[0, 1.18, 0], [0, 1.08, 0], [0.1, 0.8, 0], [0.24, 0.62, 0], [0.34, 0.5, 0], [0.36, 0.3, 0]], [[0.08, 0.08], [0.17, 0.24], [0.27, 0.31], [0.36, 0.33], [0.32, 0.33], [0.32, 0.34]], 18, 0xe9e4d4); const sheet = solid(cape, true), q = CHAIRS[1]; sheet.position.set(q.x, 0, q.z); sheet.rotation.y = 2.0; const [ux, uz] = at(q.x, q.z), client = g.locals.extra({ x: ux, y: SHOP.y, z: uz, yaw: SHOP.a + 2.0 - Math.PI / 2, mode: 'sit', seat: 0.54, folk: { skin: 0xc58f6c, hair: 0x5a4636, top: 0x46607a, low: 0x39424a, accent: 0, wear: 0 }, phase: 0.42 });
    let was: Mode | null = null;
    return B.built({
      extra: [art.mesh(), A.mesh, Z.mesh, soap, L.pool, L.bulb, sheet, c.torchlight], rooms: [shop, den0],
      update: (dt) => {
        const [x, z] = here(), day = mode === 'day', late = mode === 'late'; freeze = Math.max(0, freeze - dt);
        if (mode !== was) { // who is there, and where
          was = mode; c.sal.hidden = mode === 'shut'; for (const m of c.men) m.p.hidden = !late; client.hidden = !day; sheet.visible = day;
          if (day) { c.put(SAL.day[0], SAL.day[1], 0.1, 1); c.sal.mode = 'work'; } else if (x > IN.part) c.put(SAL.post[0], SAL.post[1], 0.7, 0.7); else c.put(SAL.door[0], SAL.door[1], -1, -0.5);
          shop.level = day ? 0.8 : 0.1; shop.keep = day ? 0.3 : 0.03;
        }
        if (day && !c.walking) c.sal.mode = 'work';
        const [sx, , sz] = B0.local(c.sal.x, 0, c.sal.z), free = late || x > IN.part - 0.05, ask = free && (Math.hypot(x - IN.part, z - CURTAIN.z) < 1.5 || (c.walking && Math.hypot(sx - IN.part, sz - CURTAIN.z) < 1.0)) || (play.on && c.shine > 0.05); hang(!free);
        const old = drape; drape += Math.max(-dt * 1.5, Math.min(dt * 2.4, (ask ? 1 : 0) - drape)); if (old === 0 && drape > 0) sound.draught(audio.near(c.sal.x, c.sal.z, 14) || 0.5); const k = drape * drape * (3 - 2 * drape), sway = Math.sin(drape * Math.PI) * 0.25; A.set(k, sway); Z.set(k, sway);
        c.update(dt, play.on ? play.good : 0, play.on ? play.looks : null, freeze > 0);
        if (late && x > 0) { const [rx, rz] = at(15.15, SHOP.wide - 0.4); sound.radio(dt, (x > IN.part ? 1 : 0.3) * audio.near(rx, rz, 18) * (play.on ? 0.45 : 1) * (freeze > 0 ? 0.03 : 1)); } else sound.radio(dt, 0);
        if (visit && late && x > IN.back + 0.8 && !busy) { visit = false; if (d.counts['pinball:in'] === 1) { busy = true; void wait(0.4).then(() => wait(sal('Three balls. If you hear a whistle, you are here for a haircut.'))).then(() => { busy = false; }); } }
      },
      dispose: () => { if (play.on) g.leaveAct(); c.leave(); g.locals.dismiss(client); crew = dim = null; join(); mirror = null; hang(false); drape = 0; },
    });
  } });

  // A place of its own, so that room and machine are not made in the same picture.
  g.sites.add({ id: 'pinball-machine', x: hall[0], z: hall[1], r: 42, build() {
    const B = builder(), m = (mach = new Machine(g.hud.touch)), eye = new THREE.Vector3(); m.root.position.set(RIG.x, 0, RIG.z); join();
    return B.built({ extra: [m.root], update: (dt) => { if (here()[0] > 5 || play.on) m.update(dt, play.round, eye.copy(g.stage.camera.position)); }, dispose: () => { if (play.on) g.leaveAct(); m.dispose(); mach = null; join(); } });
  } });

  /** The hour decides, but nobody is thrown out: whoever is inside at three may stay. */
  const hold = () => { hour = chicagoHour(g.stage.conditions.time); const [x, z] = here(); inside = x > 0.2 && x < IN.x1 + 0.2 && z > 0 && z < SHOP.wide && Math.abs(g.player.y - SHOP.y) < 2; const want: Mode = hour >= 20 || hour < 3 ? 'late' : hour >= 8 ? 'day' : 'shut'; if (want === mode || (inside && (mode === 'late' || busy)) || play.on) return; mode = want; wide = 0; };
  /** The front of the shop, every frame while the street is there. */
  const street = (dt: number) => {
    const f = F; if (!f || !(dt > 0)) return;
    if ((tick -= dt) < 0) { tick = 0.4; hold(); }
    const [x, z] = here(), away = Math.hypot(x, z - DOOR.z), late = mode === 'late'; f.open.visible = mode === 'day'; f.dim.visible = !g.sites.live.has('pinball-rooms');
    // Pole, blinds, door, slot.
    f.pole.on.value += ((mode === 'shut' ? 0 : late ? 1 : 0.12) - f.pole.on.value) * (1 - Math.exp(-4 * dt)); if (mode !== 'shut') { f.pole.turn(-dt * 0.16); if ((creak -= dt) < 0) { creak = 3.1; const [px, pz] = at(-0.2, POLE.z), k = audio.near(px, pz, 24) * (late ? 1 : 0.35); if (k > 0.02) sound.squeak(k); } }
    const down = mode === 'day' ? 0.1 : 1, s = f.blind.scale; s.y += (down - s.y) * (1 - Math.exp(-3 * dt));
    if (wide && (x > 2.6 || away > 5)) wide = 0;
    const open = wide || (inside && x < 2.0 && away < 2.2) || (mode === 'day' && away < 2.0 && x < 2.2); const was = ajar;
    ajar += Math.max(-dt * 1.4, Math.min(dt * 2.4, (open ? 1 : 0) - ajar)); if (was === 0 && ajar > 0) { audio.play('creak', 0.35); if (mode === 'day') { audio.tone(1760, 0.03, 0.5); audio.tone(2349, 0.02, 0.4, 'sine', 0.08); } } if (was > 0 && ajar === 0) audio.play('door', 0.5 * (audio.near(gx, gz, 16) || 0));
    f.leaf.rotation.y = 1.52 * ajar * ajar * (3 - 2 * ajar); bar(ajar < 0.55);
    look += Math.max(-dt * 5, Math.min(dt * 5, peep - look)); f.plate.position.z = 0.475 * look; f.eyes.visible = look > 0.05; f.eyes.position.z = Math.max(-0.02, Math.min(0.02, (z - DOOR.z) * 0.012));
    // Hubert and his paper.
    if (late && away < 70) { H ??= hubert(g, B0); H.p.hidden = play.on || x > 6; } else if (H) { H.leave(); H = null; }
    if (late && away < 13 && !d.quests.haircut) g.quests.hint('haircut');
    if (H && d.counts['pinball:legal'] && !d.counts['pinball:hubert'] && !busy && x < -0.2 && Math.hypot(x - HUBERT.x, z - HUBERT.z) < 5.5 && !g.act) { told += dt; if (told > 0.7) { busy = true; const p = H.p; d.counts['pinball:hubert'] = 1; g.store.touch(); void wait(talk(g, 'Hubert', 'I know. I read the papers.', VOICE.Hubert, [p.x, p.z]) + 0.4).then(() => wait(talk(g, 'Hubert', 'Sal needs somebody who whistles.', VOICE.Hubert, [p.x, p.z]))).then(() => { busy = false; }); } }
  };

  g.each.push((dt) => {
    if (dt > 0 && g.input.active) for (let i = waits.length - 1; i >= 0; i--) if ((waits[i].t -= dt) <= 0) waits.splice(i, 1)[0].done();
    if (!F || busy || g.act || !g.garage.walking || !g.settled) return;
    const [x, z] = here(); if (x < -6 || x > 18 || z < -5 || z > 9 || Math.abs(g.player.y - SHOP.y) > 1.6) return;
    const away = Math.hypot(x + 0.2, z - DOOR.z);
    if (x < 0.1 && away < 1.7 && mode !== 'day' && ajar < 0.2) g.prompts.offer({ label: 'Knock', dist: away, act: () => { void knock(); } });
    if (H && Math.hypot(x - HUBERT.x, z - HUBERT.z) < 1.8) { const p = H.p; g.prompts.offer({ label: 'Talk', dist: 1.2, act: () => { talk(g, 'Hubert', ['The barber? Closed. I check every night.', 'I whistle when I am happy. Do not read anything into it.', 'Quiet street. You hear every haircut.'][spoken++ % 3], VOICE.Hubert, [p.x, p.z]); } }); }
    if (!inside || !crew) return;
    const near = Math.hypot(g.player.x - crew.sal.x, g.player.z - crew.sal.z);
    if (mode === 'day') { if (near < 2.2) g.prompts.offer({ label: 'Talk', dist: near, act: () => { sal(['Come back when it is dark.', 'Behind the curtain? Towels.', 'I close at eight. Very.', 'He asked for a little off the top. That was in March.'][spoken++ % 4]); } }); return; }
    if (mode !== 'late') return;
    if (near < 1.9 && !crew.walking) g.prompts.offer({ label: 'Talk', dist: near, act: () => { void chat(); } });
    const m = Math.hypot(x - STAND.x, z - STAND.z); if (den && m < 1.15 && !freeze) g.prompts.offer({ label: 'Play', dist: m * 0.5, act: () => { if (den) play.start(den); } });
  });
  parlor = { play, get den() { return den; }, ajar: () => ajar, drape: () => drape, crew: () => crew, mode: () => mode };
}
