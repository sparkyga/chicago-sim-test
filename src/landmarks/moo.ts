import * as THREE from 'three';
import { chicagoHour } from '../core/clock';
import { utter } from '../core/murmur';
import { audio } from '../core/audio';
import { dark, later } from '../game/news';
import type { Game } from '../game/game';
import { Builder } from '../game/builder';
import { Barn, ID } from './moo/barn';
import { Doors } from './moo/doors';
import { noise, scramble } from './moo/noise';
import { CRATE, DAIRY, DOOR, FLOOR, local, PERCH, SEAT } from './moo/plan';
import { Stage } from './moo/stage';
import { CAST, LOW } from './moo/talk';
import { NAVE } from './zoo/barns';
import type { KindId } from './zoo/kinds';
import type { Zone } from './zoo/zones';

/** For the suites. */
export const barns: Barn[] = [];

/** The dairy barn of the zoo farm at night. In the old story animals can speak on Christmas Eve, and one is not supposed to listen. Here they do it every night, between ten and five, as long as nobody looks. */
export function moo(g: Game) {
  const barn = new Barn(g), mid = DAIRY.world(0, 0, 0), front = DAIRY.world(0, 0, DOOR.z), pin = DAIRY.world(0.6, 0, 13.2), note = DAIRY.world(DOOR.open, 0, DOOR.z + 0.2); barns.push(barn);
  g.quests.add({ id: ID, name: 'They say moo', xp: 200, x: pin[0], z: pin[2], look: [front[0], front[2]], what: 'There is light in the barn at the zoo farm after ten, and somebody is telling a joke.' });
  g.news.add({ id: ID, ad: 'FOURTH FOR CARDS wanted. Must be able to hold cards.', head: 'BARN DENIES EVERYTHING.' });

  /** They are in there. */ let night = false, doors: Doors | null = null, clock = 0, said = 0, i = 0, laughed = 0, inside = false, solids = false, ground: { night: Builder } | null = null, was: boolean | null = null, was0: { level: number; color?: number } | null = null;
  const hour = () => { const h = chicagoHour(g.stage.conditions.time); return h >= 22 || h < 5; };
  const furniture = (on: boolean) => { if (on === solids || !ground) return; solids = on; const C = g.world.collision; if (on) C.add(ground.night.solids); else C.remove(ground.night.solids); };
  /** Four of the farm are not where they usually sleep. */
  const call = (on: boolean) => {
    const z = (g.sites.live.get('zoo-farm') as { zone?: Zone } | undefined)?.zone; if (!z) return; const got = new Set<KindId>();
    // The one to be milked is the cow of the barn; of the others the first of each kind goes.
    for (const q of [...z.animals].reverse()) { const mine = q.kind === 'cow' ? !!q.a.h.tied : q.kind !== 'chicken'; q.a.called = on && mine && !got.has(q.kind); if (q.a.called) { got.add(q.kind); q.a.away = true; } }
  };
  const turn = () => {
    const P = g.player, [x, z] = local(P.x, P.z), here = Math.abs(P.y - FLOOR) < 1.6 && ((Math.abs(x) < 3.8 && z < DOOR.z + 0.7 && z > -7.6) || (x > -11.2 && x < 0 && Math.abs(z + 5.1) < 1.6));
    if (!doors || barn.on || (here && g.act && hour() !== was)) return; night = hour(); call(night); if (night === was) return; was = night; doors.set(night); furniture(night); const S = barn.stage; if (S) { S.root.visible = night; S.be(night && here ? 'row' : 'table'); } inside = night && here;
    // Whoever is in there when it strikes ten stays in, in front of them, and gets out again.
    if (night && here) { doors.open(); if (g.garage.walking && (x < -3.6 || z < -2 || Math.hypot(x - SEAT.x, z - SEAT.z) < 1.1)) { const p = DAIRY.world(-0.2, 0, 4.4); P.x = p[0]; P.z = p[2]; P.y = FLOOR; P.eyeY = FLOOR + 1.66; P.vx = P.vy = P.vz = 0; P.yaw = DAIRY.yaw(0, -1); g.rig.cut(); } }
    const R = NAVE.room; if (R) { was0 ??= { level: R.level, color: R.color }; R.level = night ? 0.36 : was0.level; R.color = night ? 0xffc88a : was0.color; }
  };
  g.sites.add({ id: 'moo', x: mid[0], z: mid[2], r: 60, build() {
    if (!g.world.isReady(front[0], front[2], 12)) return { update: () => { if (g.world.isReady(front[0], front[2], 12)) g.sites.drop('moo'); }, waits: () => g.world.awaits(front[0], front[2], 12) };
    const D = (doors = new Doors(g)), S = (barn.stage = new Stage()), root = new THREE.Group(), B = new Builder(DAIRY.x, FLOOR, DAIRY.z, DAIRY.a); root.add(D.root, S.root);
    for (const [x, z, w, d, h] of [[SEAT.x, SEAT.z, 1.05, 0.52, 0.44], [PERCH.x, PERCH.z, 1.05, 0.52, 0.44], [CRATE.x, CRATE.z, CRATE.w, CRATE.d, CRATE.h]]) B.block([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], -0.1, h);
    // Nobody walks through somebody who stands there with great innocence.
    B.block([[-3.4, -4.9], [0.5, -4.9], [0.5, -2.35], [-3.4, -2.35]], -0.1, 1.5);
    ground = { night: B }; was = null; was0 = null; S.onmoo = () => { if (inside || barn.on) barn.moo(); }; turn();
    return { root, update: (dt, dist) => {
      D.update(dt, night ? 1 : 0); S.near = dist; if ((clock -= dt) <= 0) { clock = 0.7; turn(); } if (night && dist < 34) S.update(dt);
    }, dispose: () => { furniture(false); D.dispose(); S.dispose(); barn.stage = null; doors = null; ground = null; call(false); } };
  } });

  /** By day the note on the door; in the evening too, until ten. */
  const wait = async () => {
    if (!dark(g)) { await later(g, 'Note on the door', 'Closed at night. Nothing happens.', { night: true }); return; }
    if ((await g.ask('Note on the door', 'Closed at night. Nothing happens.', ['Make it ten'], 'I will come back')) === 0) { g.outdoors({ time: 'night' }); g.hud.say(`Ten past ten now. ${g.hud.how('N goes back to Chicago time.', 'Menu, then Settings goes back to Chicago time.')}`, 5); }
  };

  g.each.push((dt) => {
    const P = g.player, d = Math.hypot(P.x - front[0], P.z - front[2]); if (!doors || !barn.stage || d > 40) return; const S = barn.stage, [x, z] = local(P.x, P.z), low = Math.abs(P.y - FLOOR) < 1.6, was = inside; inside = low && Math.abs(x) < 3.6 && z < DOOR.z && z > -7.5;
    if (!night) { if (low && !g.act && g.garage.walking) { const q = Math.hypot(P.x - note[0], P.z - note[2]); if (q < 1.7 && z > DOOR.z) g.prompts.offer({ label: 'Read the note', dist: q, act: () => { void wait(); } }); } return; }
    const free = !g.act && g.garage.walking;
    // Outside one hears them, too low to understand.
    if (doors.to === 0 && dt > 0) {
      if ((said -= dt) < 0 && d < 24 && g.input.active) { const L = audio.near(front[0], front[2], 24), [w, s] = LOW[i++ % LOW.length]; said = utter(s, CAST[w].voice, 2.4 * L).seconds + 0.25 + (i % 4 === 0 ? 1.1 : 0); if (++laughed % 9 === 5 && L > 0.1) { noise('laugh'); said += 1; } }
      if (free && low && z > DOOR.z && z < DOOR.z + 2.1 && Math.abs(x) < 1.7) g.prompts.offer({ label: 'Slide the door open', dist: Math.abs(x) * 0.4, act: () => { scramble(); S.be('row'); S.t = -2.6; doors!.slide(true); } });
      return;
    }
    if (inside && !was && S.now === 'table') S.be('row');
    // Whoever goes leaves them to their cards.
    if (!inside && z > DOOR.z + 4.2 || d > 16) { if (!barn.on) { doors.slide(false); S.be('table'); said = 3; } }
    if (free && inside && g.claims.free('farm', ID)) { const q = Math.hypot(x - SEAT.x, z - SEAT.z); if (q < 1.5) g.prompts.offer({ label: 'Sit down', dist: q * 0.5, act: () => barn.begin() }); }
  });
}
