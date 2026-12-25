import { U } from '../render/materials';
import { part } from '../core/part';
import * as THREE from 'three';
import { tee } from '../anim/wardrobe';
import { chicagoHour, sunDay } from '../core/clock';
import { DISPLAY, M, solid } from '../game/art';
import type { Game } from '../game/game';
import type { Built } from '../game/sites';
import { Shape } from '../world/build/shape';
import { BOOTH, CASE, COW, cowAt, frame, STAND } from './ruth/plan';
import { ID, MEDALS, NOTE, OTTO, Play } from './ruth/play';
import { body, far } from './zoo/kinds';
import { DARK, FINE, GONE, Herd, PLAIN } from './zoo/rig';

/** What comes when somebody is near. */
const STAGE = part(() => import('./ruth/booth'), (m) => m), COWS = part(() => import('./ruth/cow'), (m) => m), HENS = part(() => import('./ruth/hen'), (m) => m);

/** For the suites. */
export const games: Play[] = [];

/** A booth beside the hen yard of the zoo farm, and in it a hen who plays tic-tac-toe. Machines like it stood at fairs around 1980; one is in the Smithsonian. */
export function ruth(g: Game) {
  const play = new Play(g), F = frame(), at = (x: number, u: number) => { const p = F.world(x, 0, -u); return [p[0], p[2]] as [number, number]; }, n = g.store.data.counts, [px, pz] = at(STAND + 0.5, 0), [cx, cz] = cowAt();
  games.push(play);
  const ring = (x0: number, x1: number, w: number) => [at(x0, -w), at(x1, -w), at(x1, w), at(x0, w)];
  g.world.clearing(ring(-0.8, 3.4, 1.3), { cars: false }); g.world.clearing(ring(-7.4, -3.6, 3.2), { cars: false });
  g.quests.add({ id: ID, name: 'Nobody beats Ruth', xp: 200, x: px, z: pz, look: [BOOTH.x, BOOTH.z], what: 'There is a hen at the zoo farm who plays tic-tac-toe. She has not lost since 1994.', done: 'Ruth had not lost since 1994. Nobody at the farm brings it up.' });
  g.games.add({ id: ID, name: 'Tic-tac-toe with Ruth', say: (v) => `${v} in a row without losing`, x: px, z: pz, look: [BOOTH.x, BOOTH.z], medals: MEDALS });
  g.news.add({ id: ID, ad: 'HEN seeks challenger. Bring patience.', head: (d) => (d.quests[ID] ? 'HEN LOSES. INQUIRY OPENED.' : 'HEN WINS.') });
  tee({ id: 'chicken', name: 'Chicken tee', color: 0xf2c53d, need: { quest: ID, text: 'Beat Ruth at tic-tac-toe' } }, (c, w, h) => {
    c.textAlign = 'center'; c.textBaseline = 'middle'; const say = (s: string, y: number, k: number) => { c.font = `900 ${h * k}px ${DISPLAY}`; const q = Math.min(1, (w * 0.74) / (c.measureText(s).width || 1)); c.font = `900 ${h * k * q}px ${DISPLAY}`; c.fillStyle = '#8f2620'; c.fillText(s, w / 2, h * y); };
    say('I BEAT A', 0.33, 0.13); say('CHICKEN', 0.50, 0.20); c.strokeStyle = '#8f2620'; c.lineCap = 'round'; c.lineWidth = w * 0.016; const s = w * 0.055, y0 = h * 0.69; for (let i = -1; i <= 1; i++) { const x = w / 2 + i * s * 2.6; c.beginPath(); if (i) { c.arc(x, y0, s * 0.72, 0, 7); } else { c.moveTo(x - s * 0.6, y0 - s * 0.6); c.lineTo(x + s * 0.6, y0 + s * 0.6); c.moveTo(x + s * 0.6, y0 - s * 0.6); c.lineTo(x - s * 0.6, y0 + s * 0.6); } c.stroke(); }
  });

  // Is she at work, asleep on one leg, or out? From ten to five there is light in the barn instead.
  let day = true, out = false, clock = 0;
  const look = () => { const t = g.stage.conditions.time, s = sunDay(t), h = chicagoHour(t); day = t.getTime() >= s.rise && t.getTime() < s.set; out = !day && (h >= 22 || h < 5); play.awake = day; };

  g.sites.add({ id: 'ruth', x: BOOTH.x, z: BOOTH.z, r: 95, files: [STAGE, COWS, HENS], build(): Built {
    if (!g.world.isReady(BOOTH.x, BOOTH.z, 9)) return { update: () => { if (g.world.isReady(BOOTH.x, BOOTH.z, 9)) g.sites.drop('ruth'); }, waits: () => g.world.awaits(BOOTH.x, BOOTH.z, 9) };
    const y = Math.min(...[[0.4, 0.9], [0.4, -0.9], [-0.4, 0.9], [-0.4, -0.9]].map(([x, u]) => { const q = at(x, u); return g.world.surface(q[0], q[1]).y; })) + 0.05, booth = new STAGE.it!.Booth(y, ''), S = HENS.it!.ruth(), herd = new Herd([S.body.model, body('cow', 0).model], [BOOTH.x, y + 1, BOOTH.z], 10, [S.far, far('cow', 0)]);
    const ground = (x: number, z: number) => g.world.surface(x, z).y, hen = new HENS.it!.Hen(herd.beasts[0]), cow = new COWS.it!.Cow(g, herd.beasts[1], cx, cz, COW.turn, ground), glow = { x: BOOTH.x, z: BOOTH.z, a: BOOTH.a, hx: (CASE.front - CASE.back) / 2 - 0.01, hz: CASE.w, y0: y + CASE.floor - 0.02, y1: y + CASE.top + 0.01, color: 0xffdca6, level: 0.8, keep: 0.45 };
    play.booth = booth; play.hen = hen; play.cow = cow; hen.y = y + CASE.floor + 0.005; look(); let was = '', note = '', first = true;
    // Otto's cap, for the one time he takes it off, in the frame of his hand.
    const C = new Shape(); C.ball(0, -0.10, -0.03, 0.105, 0.075, 0.10, 10, OTTO.accent, 0, -0.1, 1); C.box(0.10, -0.105, -0.03, 0.12, 0.012, 0.15, OTTO.accent); const hat = solid(C); hat.visible = false; play.bring(hat);
    // A rope from her halter to a stake.
    const R = new Shape(), k = booth.B, stake = k.local(cx + Math.cos(COW.turn) * 0.3 - Math.sin(COW.turn) * -1.5, 0, cz - Math.sin(COW.turn) * 0.3 + Math.cos(COW.turn) * 1.5), sy = ground(...(k.world(stake[0], 0, stake[2]).filter((_, i) => i !== 1) as [number, number])) - y; R.box(stake[0], sy + 0.18, stake[2], 0.06, 0.6, 0.06, 0x8a6845, M.BOARDS); booth.root.add(solid(R));
    k.solids.posts.push({ x: cx + Math.cos(COW.turn) * 0.55, z: cz - Math.sin(COW.turn) * 0.55, r: 0.42, y0: y - 1, y1: y + 1.6 }, { x: cx - Math.cos(COW.turn) * 0.35, z: cz + Math.sin(COW.turn) * 0.35, r: 0.45, y0: y - 1, y1: y + 1.6 });
    const pose = () => {
      const s = day ? 'day' : out ? 'out' : 'dusk'; if (s === was) return; was = s; if (play.on) return;
      booth.blind.visible = !day; booth.blink(day ? 0 : -1); glow.level = day ? 0.8 : out ? 0.10 : 0.34; booth.shine.value = day ? 1.1 : out ? 0.12 : 0.26; glow.color = day ? 0xffdca6 : 0xff9a5a; hen.beast.size = out ? 0 : 1.14; booth.heat.visible = !out;
      const p = play.at(0.30, 0, -0.02); hen.be(day ? 'look' : 'sleep'); hen.put(p[0], y + CASE.floor + 0.005, p[2], BOOTH.a + (day ? -0.45 : 0.9)); cow.asleep = !day; first = true;
    };
    play.rest(); booth.egg.visible = g.quests.has(ID); pose();
    const root = new THREE.Group(); root.add(booth.root, herd.mesh); // the herd is drawn in world coordinates, the booth in its own
    return {
      root, solids: booth.B.solids, floors: booth.B.floors, rooms: [glow],
      update: (dt, dist) => {
        if ((clock -= dt) <= 0) { clock = 1; look(); if (!play.on) pose(); const t = NOTE(n['ruth:lost'] ?? 0); if (t[1] !== note) { note = t[1]; booth.hang(t); } if (!play.on && day) booth.blink(-1); }
        if (!play.on && day && dist < 60) booth.blink(Math.floor(U.uTime.value / 0.64) % 2);
        const few = g.input.touch || g.world.lite;
        if (dist < 60 || first) { if (day) play.idle(dt); if (!out && (play.on || dist < 14 || ++beat % 3 === 0)) hen.update(play.on || dist < 14 ? dt : Math.min(0.1, dt * 3)); cow.update(dt, few || dist > 25); }
        herd.detail((i, q) => (!i && out ? GONE : (dist < (i ? 16 : 9) + (q & FINE ? 2 : 0) ? FINE : PLAIN) | (dist < 30 ? DARK : 0))); herd.sync(); first = false;
      },
      dispose: () => { play.booth = play.hen = play.cow = null; booth.dispose(); herd.dispose(); hat.geometry.dispose(); },
    };
  } });
  let beat = 0;
  g.each.push(() => {
    const P = g.player, d = Math.hypot(P.x - at(STAND, 0)[0], P.z - at(STAND, 0)[1]); if (d > 2 || g.act || !day || !play.booth || !g.garage.walking || !g.claims.free('farm', ID)) return;
    g.prompts.offer({ label: 'Challenge Ruth', dist: d * 0.6, act: () => play.begin() });
  });
}
