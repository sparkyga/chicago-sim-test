import { audio } from '../../core/audio';
import { key } from '../../core/input';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { tamed } from '../baseball/flight';
import { Bag, CLUBS, type Field, type Shot } from '../lawn/drive';
import { abs, clamp, hypot, Kit, PI, turnTo, yawTo, type Play, type V3 } from '../lawn/kit';
import { teeOf } from '../lawn/pins';
import { BOARD, fieldY, fromHome } from '../wrigley/plan';

/** A secret. No baseball has ever hit the hand-turned scoreboard of the ballpark, 143 m from home plate and as high as a house on a house. A golf ball did, in 1951.
 *  After dark somebody who knows the driving range can tee one up in front of the plate. Club, swing and ball are those of the driving range (../lawn/). */
const ID = 'smallball', DRIVER = CLUBS.length - 1, HOW = ['Aim with A and D. Hold Space to swing back, let go at the top, tap when the ring is closed', 'Drag to aim. Hold Swing, let go at the top, tap when the ring is closed'] as const;
/** Where the ball is teed up, and the heading from there to the board. */
const [TX, TZ] = fromHome(2.1, 0), FLOOR = fieldY(TX, TZ), TEE: V3 = [TX, FLOOR + 0.075, TZ], MID = yawTo(TX, TZ, BOARD.x, BOARD.z);
/** Metres in front of the plates of the board, and along it to the right as one looks at it. */
const before = (x: number, z: number) => (x - BOARD.x) * BOARD.nx + (z - BOARD.z) * BOARD.nz, along = (x: number, z: number) => (x - BOARD.x) * BOARD.nz - (z - BOARD.z) * BOARD.nx;
export const onBoard = (x: number, y: number, z: number) => abs(along(x, z)) < BOARD.half && y > BOARD.y0 && y < BOARD.y1;

export function smallball(g: Game) {
  const W = g.world, P = g.player; let kit: Kit | null = null;
  g.quests.add({ id: ID, name: 'It takes a smaller ball', what: 'No baseball has ever hit the scoreboard at Wrigley Field. A golf ball did, in 1951, from home plate. Now there are two.', xp: 250, secret: true });
  g.each.push(() => {
    if (g.act || !g.input.active || !g.garage.walking || U.uNight.value < 0.6 || !(g.games.rounds('drive') || g.games.best('drive'))) return;
    const d = hypot(P.x - TX, P.z - TZ);
    if (d < 1.8 && abs(P.y - FLOOR) < 0.8 && g.claims.free('wrigley', ID)) g.prompts.offer({ label: 'Tee it up', dist: d * 0.4, act: start });
  });

  function start() {
    if (!g.claims.take('wrigley', ID)) return;
    const K = (kit ??= new Kit(g)), T = teeOf(g, K), sw = T.swing;
    let phase: 'aim' | 'fly' = 'aim', wait = 0, since = 0, jump = true, note = '', told = false, tip = K.how('tee', ...HOW);
    const F: Field = {
      ground: (x, z) => W.floor(x, z, (sw.shot?.y ?? FLOOR) + 0.4).y, wind: tamed(g.stage.conditions.wind), net: (x0, z0, x1, z1, y) => before(x0, z0) > 0 && before(x1, z1) <= 0 && onBoard(x1, y, z1),
      touch: (q) => { if (told || sw.open || before(q.x, q.z) > 1.5) return; told = true; passed(q); },
    };
    sw.bag = new Bag(); sw.take(DRIVER); sw.ready(); T.trail.clear();
    P.yaw = MID + 0.10; P.pitch = 0.03; K.room((x, z) => hypot(x - TX, z - TZ) - 1.3); // the first look goes a little to the left of it
    const next = () => { phase = 'aim'; told = false; wait = since = 0; jump = true; sw.ready(); T.trail.clear(); };
    const a: Play = {
      title: 'One golf ball', keys: [], why: g.hud.how('Finish the swing first, or leave it with E', 'Finish the swing first, or tap Leave'), peek: () => ({ phase, swing: sw.phase, e: sw.e, shot: sw.shot, hit: !!sw.shot?.net }),
      update: (dt) => {
        const I = g.input; a.note = tip || note || 'The board is 470 feet away and has never minded a baseball';
        a.keys = [key('Space', 'Space', 'Swing'), key('KeyE', 'E', 'Leave'), ...(phase === 'aim' ? [key('KeyV', 'V', 'View')] : []), ...(g.hud.touch ? [] : [key('KeyA', 'A D', 'Aim')])];
        if (K.viewKey()) T.view();
        if (I.hit('KeyE')) { I.eat('KeyE'); K.stop(); return; }
        if (sw.phase !== 'gone') K.aim(dt, MID, 0.5, 0.5);
        const e = sw.update(dt, TEE, P.yaw, F), q = sw.shot;
        if (e === 'hit') { phase = 'fly'; tip = ''; audio.hiss(900, 0.7, 0.14, 0.08, 0.7, 0.004); } // and once more from the empty stands
        if (e === 'off' && !tip) tip = g.hud.how(...HOW);
        if (phase === 'fly' && q && !sw.open) {
          if (!q.net) note = sw.word;
          if (q.net && !told) { told = true; passed(q); }
          if (q.net && !g.quests.has(ID) && (since += dt) > 1.7) g.quests.complete(ID); // one sees it hit and fall before the title covers it
          if (q.state !== 'fly') { if (!told) { told = true; K.word('Short', q.x, q.y + 1.2, q.z, 2); } if ((wait += dt) > (q.net ? 2.6 : 1.2)) next(); }
        }
        const [fx, fz] = sw.stance(TEE[0], TEE[2], P.yaw); K.feet(fx, fz, FLOOR);
        sw.signs(dt, TEE[0], FLOOR + 0.03, TEE[2], P.yaw); T.words.update(dt); T.draw(TEE, phase === 'aim' ? null : sw.shot, true);
      },
      view: (dt, cam) => { const c = jump; jump = false; T.behind(dt, cam, TEE, P.yaw, phase === 'aim' ? null : sw.shot, c); return true; }, // from behind; then the eye goes with the ball to the board
      pose: (dt) => { g.avatar.root.visible = true; const [fx, fz] = sw.stance(TEE[0], TEE[2], P.yaw), s = sw.shot; sw.body(dt, fx, FLOOR, fz, P.yaw, TEE, s ? [PI / 2 + turnTo(P.yaw, yawTo(TX, TZ, s.x, s.z)), -clamp(Math.atan2(s.y - TEE[1] - 1.4, hypot(s.x - TX, s.z - TZ)), -0.2, 0.6)] : [PI / 2, 0], s?.net ? 'yes' : 'swing'); },
    };
    /** It is where the board is, or beside it. */
    function passed(q: Shot) {
      const e = along(q.x, q.z);
      if (!q.net) { K.word(q.y > BOARD.y1 ? 'Over it' : abs(e) > BOARD.half ? (e < 0 ? 'Left of it' : 'Right of it') : 'Under it', q.x, q.y + 1.5, q.z, 2.2); return; }
      // Steel plates, 143 m away: 0.42 seconds.
      for (const [f, l, d] of [[212, 0.34, 0.9], [318, 0.2, 0.7], [571, 0.13, 0.5], [1240, 0.07, 0.3]]) audio.tone(f, l, d, 'triangle', 0.42, 0.001, f * 0.985); audio.hiss(1700, 0.8, 0.3, 0.06, 0.42, 0.001); audio.hiss(620, 0.7, 0.12, 0.5, 0.5, 0.02);
      K.word('Clang', q.x, q.y + 1.5, q.z, 1.6); note = 'That makes two';
    }
    K.start(a, () => { const hit = !!sw.shot?.net; T.end(); P.pitch = 0; g.claims.give('wrigley', ID); if (hit && !g.quests.has(ID)) g.quests.complete(ID); }); // whoever leaves in between has hit it all the same
  }
}
