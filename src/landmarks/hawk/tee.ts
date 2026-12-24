import type * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { solid } from '../../game/art';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { tamed } from '../baseball/flight';
import { CLUBS, hit, STEP, step, TOP, type Field, type Shot } from '../lawn/drive';
import { abs, clamp, clubShape, cos, D, Hold, hypot, Kit, lag, layClub, max, min, mix, PI, sin, snowy, swingPose, turnTo, yawTo, type Play, type V3 } from '../lawn/kit';
import { BOARD, fieldY, fromHome } from '../wrigley/plan';

/** A secret. No baseball has ever hit the hand-turned scoreboard of the ballpark, 143 m from home plate and as high as a house on a house. A golf ball did, in 1951.
 *  After dark somebody who knows the driving range can tee one up in front of the plate. Club, swing and ball are those of ../lawn/. */
const ID = 'smallball', DRIVER = CLUBS[CLUBS.length - 1], REACH = 0.74;
/** Where the ball is teed up, and the heading from there to the board. */
const [TX, TZ] = fromHome(2.1, 0), FLOOR = fieldY(TX, TZ), TEE: V3 = [TX, FLOOR + 0.075, TZ], MID = yawTo(TX, TZ, BOARD.x, BOARD.z);
/** Metres in front of the plates of the board, and along it to the right as one looks at it. */
const before = (x: number, z: number) => (x - BOARD.x) * BOARD.nx + (z - BOARD.z) * BOARD.nz, along = (x: number, z: number) => (x - BOARD.x) * BOARD.nz - (z - BOARD.z) * BOARD.nx;
export const onBoard = (x: number, y: number, z: number) => abs(along(x, z)) < BOARD.half && y > BOARD.y0 && y < BOARD.y1;

export function smallball(g: Game) {
  const W = g.world, P = g.player; let kit: Kit | null = null, club: THREE.Mesh | null = null;
  g.quests.add({ id: ID, name: 'It takes a smaller ball', what: 'No baseball has ever hit the scoreboard at Wrigley Field. A golf ball did, in 1951, from home plate. Now there are two.', xp: 250, secret: true });
  g.each.push(() => {
    if (g.act || !g.input.active || !g.garage.walking || U.uNight.value < 0.6 || !(g.games.rounds('drive') || g.games.best('drive'))) return;
    const d = hypot(P.x - TX, P.z - TZ);
    if (d < 1.8 && abs(P.y - FLOOR) < 0.8 && g.claims.free('wrigley', ID)) g.prompts.offer({ label: 'Tee it up', dist: d * 0.4, act: start });
  });

  function start() {
    if (!g.claims.take('wrigley', ID)) return;
    const K = (kit ??= new Kit(g)), hold = new Hold(K);
    let phase: 'aim' | 'through' | 'fly' = 'aim', swing = 0, early = 0, wait = 0, acc = 0, look = 0, since = 0, height = 0, blip = false, shot: Shot | null = null, trail: V3[] = [], note = '', told = false, tip = K.how('tee', 'Aim with A and D. Hold Space, let go at the blue dot', 'Drag to aim. Hold Swing, let go at the blue dot');
    const F: Field = { ground: (x, z) => W.floor(x, z, height + 0.4).y, wind: tamed(g.stage.conditions.wind), net: (x0, z0, x1, z1, y) => before(x0, z0) > 0 && before(x1, z1) <= 0 && onBoard(x1, y, z1) };
    const stand = (): [number, number] => { const a = P.yaw + PI / 2; return [TEE[0] - sin(a) * REACH, TEE[2] - cos(a) * REACH]; }, feel = () => (abs(early) < 0.03 ? 'Clean' : `${abs(early) > 0.15 ? 'Much too' : 'A little'} ${early < 0 ? 'early' : 'late'}`);
    if (!club) { club = solid(clubShape('wood', 0.985)); club.name = 'tee-club'; } g.stage.scene.add(club);
    P.yaw = MID + 0.10; P.pitch = 0.03; K.room((x, z) => hypot(x - TX, z - TZ) - 1.3); // the first look goes a little to the left of it
    const a: Play = {
      title: 'One golf ball', keys: [], why: g.hud.how('Finish the swing first, or leave it with E', 'Finish the swing first, or tap Leave'), peek: () => ({ phase, early, shot, hit: !!shot?.net }),
      update: (dt) => {
        const I = g.input; a.note = tip || note || 'The board is 470 feet away and has never minded a baseball'; a.keys = [key('Space', 'Space', 'Swing'), ...(g.hud.touch ? [] : [key('KeyA', 'A D', 'Aim')]), key('KeyE', 'E', 'Leave')];
        if (I.hit('KeyE')) { I.eat('KeyE'); K.stop(); return; }
        if (phase !== 'fly') K.aim(dt, MID, 0.5, 0.5);
        if (phase === 'aim') {
          const e = hold.step(dt); if (e === 'down') blip = false;
          if (hold.on && !blip && hold.t > TOP - 0.05) { blip = true; audio.hiss(700, 0.8, 0.13, 0.12, 0, 0.03, 'bandpass', 1400); }
          if (hold.on && hold.t > TOP + 0.75) hold.take();
          if (e === 'up') { early = hold.take() - TOP; if (early > -0.72) { phase = 'through'; swing = 0; tip = ''; } }
        } else if ((swing += dt) > 0.13 && phase === 'through') {
          shot = hit(DRIVER, TEE, P.yaw, early); phase = 'fly'; acc = wait = since = 0; trail = []; told = false; note = feel(); const q = 1 - min(1, abs(early) / 0.3);
          audio.hiss(1500 + 1300 * q, 1.3, 0.55, 0.045, 0, 0.001); audio.tone(1480 * (0.7 + 0.3 * q), 0.10 + 0.08 * q, 0.09, 'triangle', 0, 0.001, 620); audio.hiss(900, 0.7, 0.14, 0.08, 0.7, 0.004); // and once more from the empty stands
        } else if (phase === 'fly') {
          const q = shot!; acc += dt;
          while (acc >= STEP) { acc -= STEP; const x = q.x, z = q.z; height = q.y; step(q, F); if (!told && before(x, z) > 0 && (q.net || before(q.x, q.z) <= 0)) { told = true; passed(q); } }
          if (!q.net && q.state === 'fly' && q.t > trail.length * 0.12 && trail.length < 60) trail.push([q.x, q.y, q.z]);
          if (q.net && !g.quests.has(ID) && (since += dt) > 1.7) g.quests.complete(ID); // one sees it hit and fall before the title covers it
          if (q.state !== 'fly') { if (!told) { told = true; K.word('Short', q.x, q.y + 1.2, q.z, 2); } if ((wait += dt) > (q.net ? 2.6 : 1.2)) { shot = null; phase = 'aim'; hold.take(); } }
        }
        K.feet(...stand(), FLOOR);
        const white = snowy() ? 0xff6a1a : 0xffffff, cam = g.stage.camera, size = (x: number, y: number, z: number, px: number) => (hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z) * px * Math.tan((cam.fov * D) / 2) * 2) / innerHeight;
        if (phase !== 'fly') { const up = DRIVER.up + 0.05; K.line((k) => { const l = 0.25 + k * 2.6; return [TEE[0] - sin(P.yaw) * cos(up) * l, TEE[1] + sin(up) * l, TEE[2] - cos(P.yaw) * cos(up) * l]; }, 11, hold.on ? (hold.t / TOP) * 0.8 : 0, 0.8, 0.026); K.ball(...TEE, 0.024, white); } else if (shot) {
          for (let i = 0; i < 14; i++) { const p = trail[trail.length - 1 - i * 2]; if (p) K.dots.put(i, ...p, { s: size(...p, 1.5 - i * 0.07), color: white }); else K.dots.hide(i); }
          K.ball(shot.x, shot.y, shot.z, max(0.024, size(shot.x, shot.y, shot.z, 3)), white);
        }
      },
      view: (dt, cam) => { // from behind; then the eye goes with the ball to the board
        const watch = phase === 'fly' && shot && swing > 0.3 ? 1 : 0; look += (watch - look) * lag(watch ? 2.4 : 5, dt); let yaw = P.yaw, pitch = P.pitch;
        if (shot && look > 0.01) { const c = cam.position, d = hypot(shot.x - c.x, shot.z - c.z); yaw += turnTo(yaw, yawTo(c.x, c.z, shot.x, shot.z)) * look * 0.8; pitch = mix(pitch, clamp(Math.atan2(shot.y - c.y, d), -0.3, 0.6), look * 0.8); }
        g.stage.zoom = -g.settings.fov * mix(0.30, 0.62, look); g.stage.lens();
        K.behind(dt, cam, [TEE[0], FLOOR, TEE[2]], P.yaw, 0, mix(4.4, 2.6, look), mix(0.5, 1.2, look), 1.5, 9); cam.rotation.set(pitch, yaw, 0); return true;
      },
      pose: (dt) => {
        const yaw = P.yaw - PI / 2, k = clamp(hold.t / TOP, 0, 1.12), f = phase === 'aim' ? (hold.on ? 2.55 * (1 - (1 - k) ** 2) : 0) : phase === 'through' ? 2.55 * clamp((early + TOP) / TOP, 0, 1) * (1 - swing / 0.13) : -2.7 * sin(clamp((swing - 0.13) / 0.3) * (PI / 2)) * (1 - 0.25 * clamp((swing - 1.2) / 0.8));
        const [x, z] = stand(), { pose, hands, shaft } = swingPose(f, { full: true }), q = yaw + PI / 2, c = cos(q), s = sin(q);
        K.figure(dt, x, FLOOR, z, yaw, pose); layClub(club!, K.near(x, FLOOR, z, yaw, hands), [shaft[0] * c + shaft[2] * s, shaft[1], -shaft[0] * s + shaft[2] * c], [-sin(P.yaw), -cos(P.yaw)]);
      },
    };
    /** It is where the board is, or beside it. */
    function passed(q: Shot) {
      const e = along(q.x, q.z);
      if (!q.net) { K.word(q.y > BOARD.y1 ? 'Over it' : abs(e) > BOARD.half ? (e < 0 ? 'Left of it' : 'Right of it') : 'Under it', q.x, q.y + 1.5, q.z, 2.2); return; }
      // Steel plates, 143 m away: 0.42 seconds.
      for (const [f, l, d] of [[212, 0.34, 0.9], [318, 0.2, 0.7], [571, 0.13, 0.5], [1240, 0.07, 0.3]]) audio.tone(f, l, d, 'triangle', 0.42, 0.001, f * 0.985); audio.hiss(1700, 0.8, 0.3, 0.06, 0.42, 0.001); audio.hiss(620, 0.7, 0.12, 0.5, 0.5, 0.02);
      K.word('Clang', q.x, q.y + 1.5, q.z, 1.6); note = 'That makes two';
    }
    K.start(a, () => { club?.removeFromParent(); P.pitch = 0; g.claims.give('wrigley', ID); if (shot?.net && !g.quests.has(ID)) g.quests.complete(ID); }); // whoever leaves in between has hit it all the same
  }
}
