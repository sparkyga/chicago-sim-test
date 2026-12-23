import * as THREE from 'three';
import { key } from '../../core/input';
import { solid } from '../../game/art';
import type { Game } from '../../game/game';
import { ahead, HOLES, MOST, PAR, toLocal, toWorld, type Hole } from './course';
import { buildCourse, clearCourse, course, HUT, MID } from './greens';
import { audio, clamp, clubShape, cos, Hold, hypot, type Kit, type Play, lag, layClub, min, PI, sin, swingPose, turnTo, type V3, yawTo } from './kit';
import { ball, hit, R, STEP, step, type Heard, type P2 } from './putt';

/** Seconds from nothing to full strength. */
const RISE = 1.35;
const strength = (t: number) => { const k = (t / RISE) % 2; return k < 1 ? k : 2 - k; };
/** Golfer's place beside the ball. */
const STANCE = 0.68, SHAFT = 0.92;
const LEAVE = 78;

/** Nine holes behind the driving range on Diversey. */
export function minigolf(g: Game, kit: Kit) {
  clearCourse(g);
  g.games.add({ id: 'minigolf', name: 'Mini golf', low: true, say: (n) => `nine holes in ${n}`, x: HUT.x - 2.2, z: HUT.z });
  g.sites.add({ id: 'minigolf', x: MID.x, z: MID.z, r: 210, build: () => buildCourse(g, kit) });

  /** Strokes by hole, 0 for not played yet. Null without a putter. */
  let card: number[] | null = null, putter: THREE.Mesh | null = null, drops = 0;
  const P = g.player, sum = () => card!.reduce((a, b) => a + b, 0), done = () => card!.filter(Boolean).length;
  const nextHole = (from: number) => { for (let i = 1; i <= 9; i++) { const h = HOLES[(from - 1 + i) % 9]; if (!card![h.id]) return h; } return null; };
  const face = (h: Hole) => { const [x, z] = toWorld(h, h.tee[0], h.tee[1]); P.yaw = yawTo(P.x, P.z, x, z); P.pitch = -0.08; };

  g.each.push(() => {
    const d = hypot(P.x - MID.x, P.z - MID.z);
    if (card && d > LEAVE) { card = null; if (g.settled) g.hud.say('You left the putter at the hut.'); }
    if (d > 60 || g.act || !g.input.active || !g.garage.walking || !course.base[1] || !g.sites.live.has('minigolf')) return;
    const hd = hypot(P.x - (HUT.x - 1.7), P.z - HUT.z);
    if (hd < 1.9) g.prompts.offer(card ? { label: 'Give back the putter', dist: hd, act: () => { card = null; audio.play('click'); g.hud.say('Come back any time.'); } } : { label: 'Take a putter', dist: hd, act: () => { card = Array(10).fill(0); audio.play('mount'); face(HOLES[0]); g.hud.say(`Nine holes, par ${PAR}. Play them in any order.`, 3); } });
    for (const h of HOLES) {
      if (card?.[h.id]) continue;
      const [x, z] = toLocal(h, P.x, P.z), q = hypot(x + 0.35, z);
      if (q < 1.7 && Math.abs(P.y - course.base[h.id]) < 1.3) g.prompts.offer({ label: `Play hole ${h.id}`, dist: q, act: () => { card ??= Array(10).fill(0); tee(h); } });
    }
  });

  function tee(h: Hole) {
    const base = course.base[h.id], b = ball(...h.tee), hold = new Hold(kit), at = (x: number, z: number, y = 0): V3 => { const [X, Z] = toWorld(h, x, z); return [X, base + y, Z]; }, H = (x: number, z: number) => h.h(x, z, course.clock[h.id]);
    let phase: 'aim' | 'swing' | 'roll' | 'end' = 'aim', n = 0, s = 0, mark = -1, wait = 0, acc = 0, swing = 0, from: P2 = [...h.tee], high = false, dist = 2.2, sunk = 0, tip = kit.how('golf', 'Hold Space for strength, let go to putt', 'Drag to aim. Hold Putt, let go to hit');
    // The golfer, who walks after the ball.
    const you = { x: P.x, z: P.z, yaw: P.yaw, v: 0 };
    const lineUp = () => { const to = ahead(h, b.x, b.z).to, [X, , Z] = at(b.x, b.z), [tx, , tz] = at(to[0], to[1]); return yawTo(X, Z, tx, tz); };
    P.yaw = lineUp(); P.pitch = -0.27;
    if (!putter) { putter = solid(clubShape('putter', SHAFT)); putter.name = 'lawn-putter'; }
    g.stage.scene.add(putter);
    const near = () => audio.near(...at(b.x, b.z).filter((_, i) => i !== 1) as [number, number], 30);
    const heard: Heard = (what, f) => {
      const L = near();
      if (what === 'wall') { audio.tone(620 + f * 160, 0.05 * min(1, f / 1.4) * L, 0.05, 'triangle', 0, 0.001, 420); audio.hiss(1500, 1.4, 0.16 * min(1, f / 1.6) * L, 0.035, 0, 0.001); }
      if (what === 'cup') { for (let i = 0; i < 3; i++) audio.tone(520 - i * 70, 0.10 * L, 0.05, 'triangle', i * 0.055, 0.001, 360); audio.hiss(320, 0.9, 0.3 * L, 0.10, 0.02); }
      if (what === 'lip') audio.tone(780, 0.06 * L, 0.05, 'triangle', 0, 0.001, 600);
      if (what === 'splash') { audio.play('splash', 0.5 * L); const [x, y, z] = at(b.x, b.z, -0.28); g.fx.burst(x, y, z, 14, 1.1, { color: 0xe8f4f8, size: 0.07, life: 0.6, up: 2.2 }); }
      if (what === 'hop') audio.hiss(500, 0.9, 0.12 * min(1, f) * L, 0.04);
      if (what === 'pipe') audio.hiss(260, 2, 0.14 * L, 0.3, 0, 0.05);
      if (what === 'out') audio.hiss(900, 0.6, 0.08 * L, 0.1);
    };
    const finish = (score: number, word: string) => {
      phase = 'end'; wait = 0; card![h.id] = score;
      const [x, y, z] = at(h.cup[0], h.cup[1], (h.h(h.cup[0], h.cup[1], 0) ?? 0) + 0.78);
      if (word) kit.word(word, x, y, z, 2);
      if (score === 1) { audio.play('found', 0.8); g.fx.burst(x, y - 0.5, z, 26, 1.3, { color: [0xe4002b, 0x8fcbe8, 0xffffff], size: 0.06, life: 1.3, up: 3, fall: 5 }); }
    };
    const leave = () => {
      if (n && !card![h.id]) { card![h.id] = MOST; g.hud.say(`Picked up. Hole ${h.id} counts ${MOST}.`); }
      kit.stop();
    };

    const a: Play = {
      title: '', keys: [], why: g.hud.how('Finish the hole first, or leave it with E', 'Finish the hole first, or tap Leave'),
      peek: () => ({ hole: h.id, phase, strokes: n, x: b.x, y: b.y, z: b.z, state: b.state, card }),
      update: (dt) => {
        const I = g.input, T = course.clock[h.id], rate = h.id === 3 ? 0.72 + min(1, hypot(...g.stage.conditions.wind) / 14) * 0.65 : 1;
        a.title = `Hole ${h.id}, par ${h.par}`;
        a.note = tip || `${n ? (n === 1 ? '1 stroke' : `${n} strokes`) : h.name}${done() && phase !== 'end' ? `, ${sum()} so far` : ''}`;
        a.keys = [key('Space', 'Space', 'Putt'), key('KeyE', 'E', 'Leave'), key('KeyV', 'V', 'View'), ...(g.hud.touch ? [] : [key('KeyA', 'A D', 'Aim')])];
        if (kit.viewKey()) { high = !high; P.pitch = high ? -0.95 : -0.27; }
        if (I.hit('KeyE')) { I.eat('KeyE'); leave(); return; }
        // Look around the ball at any time; up and down tilts the view.
        kit.aim(dt, 0, 9, phase === 'aim' ? 1.15 : 1.9);
        P.pitch = clamp(P.pitch + kit.lean() * 0.7 * dt, -1.25, 0.05);
        dist += ((high ? 4.6 : 2.2) - dist) * lag(5, dt);

        if (phase === 'aim') {
          // The floor can move: a bridge leaf may tip the ball off again.
          step(h, b, T, heard);
          if (b.state !== 'rest') { phase = 'roll'; hold.take(); return; }
          const e = hold.step(dt);
          s = hold.on ? strength(hold.t) : 0;
          if (e === 'up') { s = strength(hold.take()); mark = s; phase = 'swing'; swing = 0; tip = ''; from = [b.x, b.z]; }
        } else if (phase === 'swing') {
          swing += dt;
          if (swing > 0.1) {
            hit(b, h.a - P.yaw - PI / 2, s); n++; phase = 'roll'; acc = 0;
            const L = near(); audio.tone(1150, 0.07 + 0.08 * s, 0.045, 'triangle', 0, 0.001, 760); audio.hiss(2300, 1.6, (0.12 + 0.3 * s) * L, 0.03, 0, 0.001);
          }
        } else if (phase === 'roll') {
          swing += dt; acc += dt;
          for (let k = 0; acc >= STEP; k++) { acc -= STEP; step(h, b, T + k * STEP * rate, heard); }
          if (b.state === 'in') finish(n, n === 1 ? 'Hole in one' : `In ${n}`);
          else if (b.state === 'lost') { if ((wait += dt) > 0.9) { wait = 0; Object.assign(b, ball(...from)); if (!drops++) g.hud.say('Back to where it was. The stroke counts.'); settle(); } }
          else if (b.state === 'rest' || b.run > 26) { b.state = 'rest'; b.vx = b.vz = 0; settle(); }
        } else {
          sunk = min(1, sunk + dt * 4);
          if ((wait += dt) > 1.5) { over(); return; }
        }
        // The golfer follows on foot.
        const [X, , Z] = at(b.x, b.z), side = P.yaw + PI / 2, still = phase === 'aim' || phase === 'swing';
        let tx = X - sin(side) * STANCE, tz = Z - cos(side) * STANCE;
        if (phase === 'roll' && b.run < 0.55) { you.v = 0; } else {
          const dx = tx - you.x, dz = tz - you.z, d = hypot(dx, dz), v = hold.on || phase === 'swing' ? 99 : still && d < 0.12 ? 99 : phase === 'roll' ? (d > 1.1 ? 3 : 0) : 4.4, m = min(d, v * dt);
          if (d > 1e-4) { you.x += (dx / d) * m; you.z += (dz / d) * m; }
          you.v = v > 50 ? 0 : m / Math.max(dt, 1e-3);
          if (you.v > 0.4) you.yaw += turnTo(you.yaw, yawTo(0, 0, dx, dz)) * lag(12, dt);
        }
        const q = g.world.collision.resolve(you.x, you.z, base, base + 1.8, 0.16, 0.6);
        you.x = q.x; you.z = q.z;
        kit.feet(you.x, you.z, g.world.floor(you.x, you.z, base + 1).y);
        // Dots along the green, lit by strength.
        if (phase === 'aim' && b.state === 'rest') { const th = h.a - P.yaw - PI / 2; let y = b.y; kit.line((k) => { const l = 0.1 + k * 1.25, x = b.x + cos(th) * l, z = b.z + sin(th) * l, q = H(x, z); if (q !== null) y = q; return at(x, z, y + 0.03); }, 9, s, mark, 0.02, true); } else kit.noLine();
        const [bx, by, bz] = at(b.x, b.z, b.y + R - (phase === 'end' && b.state === 'in' ? sunk * 0.09 : 0));
        if (b.state === 'pipe' || (b.state === 'lost' && wait > 0.1) || (phase === 'end' && sunk >= 1)) kit.noBall(); else kit.ball(bx, by, bz, R);
      },
      view: (dt, cam) => { const [x, y, z] = at(b.x, b.z, b.state === 'lost' ? 0 : b.y); return kit.behind(dt, cam, [x, y, z], P.yaw, P.pitch, dist, 0.22, high ? 0.2 : 0.62, phase === 'roll' ? 9 : 6); },
      pose: (dt) => {
        const A = g.avatar, C = g.stage.camera.position;
        // Out of the picture while the view moves past.
        A.root.visible = hypot(C.x - you.x, C.z - you.z) > 1.25;
        if (you.v > 0.4) { A.root.position.set(you.x, P.y, you.z); A.root.rotation.set(0, you.yaw + PI / 2, 0); A.update(dt, 'stand', you.v); putter!.visible = false; return; }
        const back = hold.on ? 0.12 + 0.62 * s : 0, f = phase === 'swing' ? (0.12 + 0.62 * s) * (1 - swing / 0.1) : phase === 'roll' && b.run < 0.7 ? -(0.1 + 0.55 * s) * sin(min(1, b.run / 0.35) * (PI / 2)) * (1 - Math.max(0, b.run - 0.45) / 0.25) : back;
        const yaw = phase === 'roll' || phase === 'end' ? you.yaw : (you.yaw = P.yaw - PI / 2), { pose, hands, shaft } = swingPose(f), q = yaw + PI / 2, c = cos(q), z = sin(q);
        kit.figure(dt, you.x, P.y, you.z, yaw, pose);
        putter!.visible = A.root.visible;
        layClub(putter!, kit.near(you.x, P.y, you.z, yaw, hands), [shaft[0] * c + shaft[2] * z, shaft[1], -shaft[0] * z + shaft[2] * c], [-sin(yaw + PI / 2), -cos(yaw + PI / 2)]);
      },
    };
    const settle = () => { if (n >= MOST - 1) { finish(MOST, `Picked up, ${MOST}`); return; } phase = 'aim'; hold.take(); P.yaw += turnTo(P.yaw, lineUp()); };
    const over = () => {
      const last = done() === 9, total = sum(), nx = nextHole(h.id);
      kit.stop(true);
      if (last) {
        card = null;
        g.hud.say(`Nine holes in ${total}. ${total < PAR ? `${PAR - total} under par.` : total === PAR ? 'Exactly par.' : `Par is ${PAR}.`}`, 7);
        audio.play(total <= PAR ? 'fanfare' : 'ching', 0.6);
        g.games.result('minigolf', total);
      } else if (nx) { face(nx); const n = done(); g.hud.say(`Hole ${nx.id} is next. ${total} ${total === 1 ? 'stroke' : 'strokes'} after ${n} ${n === 1 ? 'hole' : 'holes'}.`); }
    };
    kit.start(a, () => { putter?.removeFromParent(); });
  }
}
