import * as THREE from 'three';
import { audio } from '../core/audio';
import type { Game } from '../game/game';
import { People, WEAR } from '../render/people';
import { door, sit } from './shows/kit';
import { Counter } from './wieners/counter';
import { Carry, NAMES } from './wieners/food';
import { Rush } from './wieners/rush';
import { leaves } from './wieners/rush/leaves';
import { type Scene, scene } from './wieners/rush/scene';
import { AT, builder, seats, stand } from './wieners/stand';

const HOUR = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Chicago' });
/** The night shift behind the counter, for tests: the last one that was made. */
export const night: { on: Rush | null } = { on: null };

/** The Wieners Circle, 2622 North Clark Street. */
export function wieners(g: Game) {
  const B = builder(), at = (x: number, y: number, z: number) => B.world(x, y, z), ring = (o: [number, number][]) => o.map(([x, z]) => { const [a, , b] = at(x, 0, z); return [a, b] as [number, number]; });
  { const [x, , z] = at(-1.1, 0, -8.0); door('wieners', 'hotdog', x, z, 20); } // behind the order window
  // Mapped trees would grow through the roof and the tables.
  g.world.clearing(ring([[-20.4, -13.4], [5.2, -13.4], [5.2, 0.6], [-20.4, 0.6]]), { trees: true, furniture: true, cars: false });
  g.sites.add({ id: 'wieners', x: AT.x - 6, z: AT.z - 4, r: 'chunk', build: () => stand(g) });

  const [hx, , hz] = at(-1.5, 0, -7.4), carry = new Carry(g, [hx, hz], 110), counter = new Counter(g, carry);
  // The one who takes orders, between the window and the inside counter.
  const staff = new People(1, 90, 34);
  const ro = staff.add({ x: hx, y: AT.y, z: hz, yaw: B.yaw(1, 0), mode: 'work', scale: 0.98, phase: 0.2, folk: { skin: 0xc78a5f, hair: 0x2c1f18, top: 0x9c3a30, low: 0x3a3f48, accent: 0xe7dfcc, wear: WEAR.apron | WEAR.longHair } });
  g.stage.scene.add(staff.root);
  // From ten at night until four nobody is behind the window, and there is a line. The counter is always there.
  const rush = (night.on = new Rush(g, ro)), late = () => { const h = Number(HOUR.format(g.stage.conditions.time)); return h >= 22 || h < 4; }, open = () => late() || g.quests.has('hotdog');
  /** Ro's places: at the window, and late at night at the fryer with her back to it. She comes when somebody orders. */
  const post = [at(-1.5, 0, -7.4), at(-5.75, 0, -7.75)]; let away = 0, clock = 0;
  leaves(g);
  rush.home = () => { ro.y = AT.y; [ro.x, , ro.z] = post[late() ? 1 : 0]; };
  g.sites.add({ id: 'wieners:night', x: AT.x, z: AT.z - 8, r: 45, build: () => {
    // Made a little with every picture, and shown when the graphics chip is ready for it.
    const root = new THREE.Group(); let work: ReturnType<typeof scene> | null = scene(g), S: Scene | null = null, gone = false; root.position.set(AT.x, AT.y, AT.z); root.rotation.y = AT.a;
    const show = () => { if (gone || !S) return; root.add(S.root); S.crowd.show(late()); rush.scene = S; };
    return { root, update: () => { const r = work?.next(); if (!r?.done) return; work = null; S = r.value; const w = g.sites.warm?.(S.root); if (w) w.then(show, show); else show(); }, dispose: () => { gone = true; if (rush.on) g.leaveAct(); rush.scene = null; S?.dispose(); } };
  } });
  const [cx, , cz] = at(-6.45, 0, -4.9);
  g.locals.add({
    id: 'vern', name: 'Vern', job: 'grill cook', x: cx, z: cz, y: AT.y, yaw: B.yaw(-1, 0), mode: 'work', scale: 1.02, when: () => g.sites.live.has('wieners'),
    folk: { skin: 0x9a6038, hair: 0xa9a7a3, top: 0xb9b2a3, low: 0x3b4450, accent: 0xd9d2c2, wear: WEAR.apron | WEAR.cap },
    lines: [
      'You order from Ro. I just make things hot.',
      'Char dog means over the fire until the ends split. Boiling is for people in a hurry.',
      'Everything is seven things. Count them. Ketchup is not on the list.',
      'The bun has poppy seeds. If yours does not, you are in the wrong city.',
      'After midnight people come here to get yelled at. We offer a full service.',
      'I hear somebody drives a car shaped like a hot dog. You need a lot of XP for that. And no shame.',
    ],
  });

  // Tables out front and in the yard.
  const spots = seats().map((s) => { const [x, , z] = at(s.x, 0, s.z); return { x, z, yaw: B.yaw(s.dx, s.dz) }; });
  const eat = (s: (typeof spots)[number]) => {
    const y = g.world.surface(s.x, s.z).y, food = carry.dish;
    let left = false;
    sit(g, {
      x: s.x, y, z: s.z, yaw: s.yaw, h: 0.44, title: 'The Wieners Circle',
      pose: food ? (t) => carry.pose(Math.max(0, t - 0.4), 0.44) : undefined,
      update: (dt, t) => {
        if (!food || left || t < 0.4) return;
        if (!carry.eat(dt)) return;
        left = true;
        const k = `ate:${food}`, first = !g.store.data.counts[k];
        g.store.data.counts[k] = (g.store.data.counts[k] ?? 0) + 1;
        g.store.touch();
        carry.clear();
        if (food === 'everything' && first) g.progress.gain(10, 'Lunch'); else g.hud.say(food === 'lemonade' ? 'Empty' : 'Gone in three bites');
      },
      done: () => { if (carry.eating !== null) carry.eating = null; },
    });
  };

  let sizzle = 0;
  g.each.push((dt) => {
    const P = g.player, d = Math.hypot(P.x - hx, P.z - hz);
    staff.root.visible = d < 90 && g.world.isReady(hx, hz, 10);
    if (!staff.root.visible) return;
    staff.update(g.stage.camera.position);
    if (rush.on) { if (!g.input.active) rush.paused(); return; }
    const [lx, ly, lz] = B.local(P.x, P.y, P.z), S = rush.scene, can = !!S && open();
    if (S) { S.idle(can, late()); S.crowd.update(dt, (clock += dt)); }
    // Late at night Ro is busy in the back until somebody orders something.
    away = counter.busy ? 5 : Math.max(0, away - dt);
    const [tx, , tz] = post[late() && !away ? 1 : 0], far = Math.hypot(tx - ro.x, tz - ro.z), step = d > 45 ? far : Math.min(far, 1.5 * dt), walks = far > 0.03;
    if (walks) { ro.x += ((tx - ro.x) / far) * step; ro.z += ((tz - ro.z) / far) * step; }
    const back = !walks && late() && !away, near = d < 5 && Math.abs(ly) < 2 && !back;
    // Ro looks at whoever is at the counter, otherwise wipes it down.
    const to = walks ? Math.atan2(ro.x - tx, ro.z - tz) : near ? Math.atan2(hx - P.x, hz - P.z) : B.yaw(back ? -1 : 1, 0);
    let t = (to - ro.yaw) % (Math.PI * 2);
    if (t > Math.PI) t -= Math.PI * 2; else if (t < -Math.PI) t += Math.PI * 2;
    ro.yaw += t * (1 - Math.exp(-6 * dt));
    ro.speed = 1.5; ro.mode = walks ? 'walk' : counter.busy ? 'lean' : near ? 'stand' : 'work';
    if (dt > 0 && (sizzle -= dt) < 0) {
      sizzle = 0.25 + Math.random() * 0.7;
      const [gx, , gz] = at(-7.8, 0, -5.6), v = audio.near(gx, gz, 13);
      if (v > 0.02) audio.hiss(3600 + Math.random() * 1800, 0.6, 0.035 * v, 0.35, 0, 0.06);
      const [sx, sy, sz] = at(-7.9, 5.3, -6.0);
      if (d < 70) g.fx.add(sx, sy, sz, 0.15 + Math.random() * 0.2, 0.7, (Math.random() - 0.5) * 0.3, 2.6, 0.3, 0xded9d0, 0.22, 0.45, 0);
    }
    if (g.act || !g.garage.walking || counter.busy || Math.abs(ly) > 1.6) return;
    const window = Math.hypot(lx - 0.45, lz + 7.95), inside = lx < -0.2 && lx > -4.9 && lz > -6.2 && lz < -2.1 ? Math.hypot(lx + 1.7, lz + 6.0) : 99, q = lx > 0 ? window : inside;
    // With food in hand a table comes first.
    if (q < (carry.dish ? 1.5 : 2.3)) g.prompts.offer({ label: carry.dish ? 'Say something' : 'Order', dist: carry.dish ? q + 0.6 : Math.max(0.2, q * 0.6), act: () => void counter.order() });
    // The hat lies on the shelf at the other end of the window. Nobody works with their mouth full.
    if (can && lx > 0 && !carry.dish) { const q = Math.hypot(lx - 0.45, lz + 8.95); if (q < 1.9) g.prompts.offer({ label: 'Put on the paper hat', dist: Math.max(0.15, q * 0.6), act: () => rush.begin() }); }
    let best: (typeof spots)[number] | null = null, bd = 1.7;
    for (const s of spots) { const k = Math.hypot(s.x - P.x, s.z - P.z); if (k < bd) { bd = k; best = s; } }
    if (best) { const s = best, f = carry.dish; g.prompts.offer({ label: f ? `Sit down with your ${NAMES[f]}` : 'Sit down', dist: bd + 0.3, act: () => eat(s) }); }
  });
}
