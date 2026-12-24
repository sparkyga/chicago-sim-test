import * as THREE from 'three';
import { audio } from '../core/audio';
import { day } from '../core/days';
import { sunAt } from '../core/sun';
import { U } from '../render/materials';
import { hat } from '../anim/wardrobe';
import { M } from '../game/art';
import type { Game } from '../game/game';
import { LAT, LON } from '../render/atmosphere';
import type { Room } from '../render/rooms';
import type { Fauna } from './animals';
import { HUSHED } from './animals/land';
import { SHRINE, RAT } from './exteriors/parks';
import { Slow, ease } from './shows/kit';
import { show } from './shows/cues';
import { CLOSED } from './street/closed';
import { film, lens } from './wedding/camera';
import { invitation } from './wedding/card';
import { envelope } from './wedding/envelope';
import { Pram } from './wedding/pram';
import { path, scratches, shoveled } from './wedding/path';
import { SCENES, sceneOf, T } from './wedding/plot';
import { squeak, Sound } from './wedding/sound';
import { Stage } from './wedding/stage';
import { at as plan, during } from './wedding/walk';

const { hypot, max, PI, sin } = Math, D = 180 / PI;
/** The step in front of the brown house: where one sits, looking at the print. */
export const STEP = { x: RAT[0] + 1.9, z: RAT[1] - 1.85, yaw: Math.atan2(1.9, -1.85) };
/** Seconds of play between the coin and the mail. */
const POST = 600;
/** Keys of the save: seconds until the mail comes, the card was read, the scene one left at. */
export const DUE = 'wedding:due', READ = 'wedding:read', LEFT = 'wedding:at';

/** The wedding on Roscoe Street. Whoever leaves a coin in the print is invited. */
export function wedding(g: Game & { animals?: Fauna }) {
  const W = g.world, P = g.player, C = () => g.store.data.counts;
  g.quests.add({ id: 'wedding', name: 'The wedding on Roscoe Street', secret: true, xp: 200, hint: 'There is mail. Very small mail.', what: 'Best guest at a wedding you cannot mention.', steps: ['You are invited. Sit down on the steps on Roscoe Street after dark.'] });
  g.news.add({ id: 'wedding', ad: 'HARMONICA wanted, any size, will be played on foot.', head: 'WEDDING ON ROSCOE. GROOM RESEMBLES GRANDFATHER.' });
  hat({ id: 'bottlecap', name: 'Bottle cap', color: 0xc8342c, need: { quest: 'wedding', text: '???' } }, (S, on) => { // a gift, and slightly too small
    const x = on.x + 0.022, y = on.y + on.up - 0.007, r = 0.060, n = 21; S.cyl(x, 0.01, y, y + 0.026, r * 1.12, r, n * 2, 0xd9b04a, M.GLOSS); S.cyl(x, 0.01, y + 0.026, y + 0.029, r * 0.97, r * 0.9, 24, 0xc8342c, M.GLOSS); S.cyl(x, 0.01, y + 0.029, y + 0.031, r * 0.42, r * 0.4, 14, 0xf1e3b0, M.GLOSS);
  }, { hair: 'over' });
  // The lamp has to reach the print, and nothing grows on the way to it.
  const [cx, cz] = RAT; W.clearing([[cx - 6, cz + 1.4], [cx + 6, cz + 1.4], [cx + 6, cz + 8], [cx - 6, cz + 8]], { trees: false, furniture: false, cars: true }); W.clearing([[cx - 1.25, cz - 4.2], [cx + 0.7, cz - 4.2], [cx + 0.9, cz + 0.6], [cx - 1.25, cz + 0.6]], { trees: false, furniture: false, cars: false, plants: true });

  // Somebody shovels here, ten centimetres wide. That is true every winter, whoever has noticed.
  W.clearing(path.map(([s, q]) => { const [x, z] = plan(s, q); return [cx + x, cz + z] as [number, number]; }), { trees: false, furniture: false, cars: false, swept: true });

  const sun = () => sunAt(g.stage.conditions.time, LAT, LON).elevation * D, night = () => sun() < -6;
  const made = new Slow<Stage>(function* () { const s = new Stage(g); yield* s.making(); return s; });
  let stage: Stage | null = null, t = -1, seated = false, scared = -1, mail: THREE.Object3D | null = null, sound = new Sound(), home: THREE.Group | null = null, room: Room | null = null, tick = 0, pram: Pram | null = null;
  const invited = () => !!C()[READ] && !g.quests.has('wedding'), posted = () => !!C()['ext:coin'] && (C()[DUE] ?? 0) <= 0 && !C()[READ] && !g.quests.has('wedding');

  /** One night in five the two of them are out with the pram, but not on the night itself. */
  const strolls = () => (day() * 7 + 3) % 5 === 0 && C()['wedding:day'] !== day() || C()['wedding:pram'] === -1;

  /** Everything of the show away, and the street as it was. */
  const clear = () => { t = -1; scared = -1; if (stage) { stage.dispose(); stage.root.removeFromParent(); stage.root.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose(); }); stage = null; } if (CLOSED.box === BOX) CLOSED.box = null; if (HUSHED.at === QUIET) HUSHED.at = null; SHRINE.dark = 0; SHRINE.busy = false; g.ambience.hush = 0; if (room) room.level = 0; };
  const BOX = [cx - 17, cx + 17, cz - 1.8, cz + 12] as const, QUIET: [number, number, number] = [cx, cz, 15];

  const sit = () => {
    if (g.act) g.leaveAct();
    clear(); stage = made.take(); home?.add(stage.root); const s = stage, begin = SCENES.includes(C()[LEFT] as never) ? C()[LEFT] : 0, y = W.floor(STEP.x, STEP.z, P.y + 0.6).y, level = s.level;
    t = begin; seated = true; sound = new Sound(); sound.from(t); HUSHED.at = QUIET; SHRINE.busy = true; g.animals?.clear(); let held = 0;
    if (!begin && g.store.data.look.top === 'black') squeak(2500, 0.16, 1.18, 1.2, 0.5); // the invitation said so
    const act = show(g, {
      x: STEP.x, y, z: STEP.z, yaw: STEP.yaw, h: 0.17, title: 'Roscoe Street', leave: 'Get up', length: 1e9,
      update: (dt) => {
        t += dt; held += dt; if (held > 0.9 && !CLOSED.box) CLOSED.box = BOX; // by then the lens is down among them
        if (Math.floor(t * 2) !== Math.floor((t - dt) * 2) && sun() > -4) return true;
        g.ambience.hush = 0.65 * ease(held, 0, 2) + 0.35 * during(t, T.eyes, T.light, 0.1, 1.5);
        if (t >= T.end) { full(); return true; }
        const c = sceneOf(t); if (c !== (C()[LEFT] ?? 0)) { C()[LEFT] = c; g.store.touch(); }
      },
      view: (dt, cam) => {
        const k = ease(held, 0.1, begin ? 1.2 : 2.6); if (k < 1) g.rig.first(P.x, P.eyeY, P.z, P.yaw, -0.32); s.eye = [cam.position.x - cx, cam.position.y - s.at[1], cam.position.z - cz];
        film(cam, max(t, 0), s.at, level, k, held); g.closer.fov = lens(cam.aspect); g.closer.k = k < 1 ? ease(held, 0.1, 1.6) : 1; void dt; return true;
      },
      done: () => { seated = false; g.ambience.hush = 0; if (t >= T.end || t < 0) { clear(); return; } // over, or never begun
        scared = 0; if (CLOSED.box === BOX) CLOSED.box = null; g.hud.say('They will wait.', 3.5); squeak(3000, 0.07, 1.2, 1.2); },
    });
    act.game = 'wedding'; act.keys = act.keys?.filter((k) => k.code !== 'KeyV'); void act;
  };
  const full = () => { C()[LEFT] = 0; C()['wedding:day'] = day(); g.store.touch(); g.quests.complete('wedding'); };

  g.sites.add({ id: 'wedding', x: cx, z: cz, r: 60, build() {
    const y = W.surface(cx, cz).y, root = new THREE.Group(); home = root; mail = envelope(); mail.position.set(cx + 0.03, y + 0.022, cz - 0.02); mail.rotation.y = 0.9; mail.visible = false; root.add(mail); const dug = shoveled((x, z) => W.surface(cx + x, cz + z).y - y); dug.position.set(cx, y, cz); dug.visible = false; const worn = scratches(); { const q = SHRINE.coin; worn.position.set(q[0], q[1] + 0.0104, q[2]); } root.add(dug, worn); pram = new Pram(g); root.add(pram.root);
    room = { x: cx - 0.3, z: cz - 1.7, hx: 1.9, hz: 4.4, y0: y - 0.4, y1: y + 3.6, color: 0xffb36a, level: 0, keep: 1, soft: 0.9 } as Room;
    return { root, rooms: [room], update: (dt: number, dist: number) => {
      if (mail) mail.visible = night() && posted(); dug.visible = U.uSnow.value > 0.25 && !stage; worn.visible = g.quests.has('wedding');
      pram?.update(dt, dist, g.quests.has('wedding') && !stage && night() && strolls()); if (invited() && dist < 45 && t < 0 && dt > 0 && night()) made.step(3);
      if (stage && t >= 0) {
        if (scared >= 0) { scared += dt; stage.frozen = scared; if (scared > 3) { clear(); return; } }
        tick += dt; stage.set(t, seated ? dt : 0, tick); if (seated) sound.play(t, false); const lit = scared >= 0 ? 1 - ease(scared, 0.2, 0.4) : 1 - during(t, T.eyes, T.light + 0.9, 0.05, 1.2), all = lit * ease(t, 1, 6) * (1 - ease(t, T.leave + 5, T.shoe));
        // One box for the light: small and warm around the candles, as large as the street in front of the lens while they are out, and at last beside a shoe.
        if (room) {
          const out = scared >= 0 ? 0 : 1 - lit;
          if (out > 0.05) Object.assign(room, { x: cx, z: cz - 13, hx: 12, hz: 15.6, soft: undefined, keep: 1 - out * (0.92 - 0.26 * ease(t, T.eyes + 1.6, T.cat + 2.5)), level: 0.012 * out, color: 0x8fa6d8, y1: y + 16 });
          else if (t > T.shoe - 0.45 && scared < 0) Object.assign(room, { x: STEP.x - 0.35, z: STEP.z + 0.35, hx: 1.5, hz: 1.5, soft: 0.8, keep: 1, level: 0.20, color: 0xffc48a, y1: y + 3.6 });
          else Object.assign(room, { x: cx - 0.3, z: cz - 1.7, hx: 1.9, hz: 4.4, soft: 0.9, keep: 1, level: 0.11 * all * (1 + 0.05 * sin(tick * 7)), color: 0xffb36a, y1: y + 3.6 });
        }
        SHRINE.dark = scared >= 0 ? 0 : 1;
      }
    }, dispose: () => { if (t >= 0) clear(); made.drop(); pram?.dispose(); pram = null; mail = null; home = null; room = null; } };
  } });

  // The mail takes ten minutes of play. Saves from before the mail came have it at once.
  const early = !!C()['ext:coin'];
  g.each.push((dt) => {
    if (dt <= 0 || !g.settled) return; const c = C();
    if (c['ext:coin'] && !g.quests.has('wedding')) { if (c[DUE] === undefined) { c[DUE] = early ? 0 : POST; g.quests.hint('wedding'); g.store.touch(); } else if (c[DUE] > 0) { const q = c[DUE]; c[DUE] = max(0, q - dt); if (Math.floor(q / 15) !== Math.floor(c[DUE] / 15)) g.store.touch(); } }
    if (g.act || !g.input.active || !g.garage.walking || P.swimming) return;
    const d = hypot(P.x - cx, P.z - cz); if (d > 6) return;
    if (d < 1.9 && mail?.visible) g.prompts.offer({ label: 'Open the tiny envelope', dist: d * 0.6, act: () => { audio.hiss(2800, 1, 0.03, 0.1); invitation(g, () => { C()[READ] = 1; g.quests.step('wedding', 1); g.store.touch(); }); } });
    const e = hypot(P.x - STEP.x, P.z - STEP.z); if (e < 1.7 && invited() && night() && (scared < 0 || scared > 0.4)) g.prompts.offer({ label: 'Sit down on the step', dist: e * 0.8, act: sit });
  });
  Object.assign(g, { wedding: { sit, get t() { return t; }, set t(v: number) { t = v; sound.from(v); }, get stage() { return stage; }, get scared() { return scared; }, clear } }); // for tests and the console
}
