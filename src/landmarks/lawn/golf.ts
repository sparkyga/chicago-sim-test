import * as THREE from 'three';
import { key } from '../../core/input';
import { solid } from '../../game/art';
import { ANKLE, HIP, type Load, type Pose } from '../../game/avatar';
import type { Game } from '../../game/game';
import { ahead, HOLES, MOST, PAR, toLocal, toWorld, type Hole } from './course';
import { buildCourse, clearCourse, course, HUT, MID } from './greens';
import { audio, clamp, clubShape, cos, Hold, hypot, type Kit, type Play, lag, layClub, max, min, PI, sin, swingPose, turnTo, type V3, yawTo } from './kit';
import { ball, hit, play, R, STEP, step, type Heard, type P2 } from './putt';

/** Seconds from nothing to full strength. */
const RISE = 1.35;
const strength = (t: number) => { const k = (t / RISE) % 2; return k < 1 ? k : 2 - k; };
/** Golfer's place beside the ball. */
const STANCE = 0.68, SHAFT = 0.92;
/** Upright, the putter in the right hand like a walking stick. */
const WATCH: Pose = { hip: [0, HIP, 0], lean: 0.05, twist: 0, look: 0.12, hands: [[0.20, 0.93, 0.28], [0.05, 0.86, -0.26]], feet: [[0.03, ANKLE, 0.11], [-0.02, ANKLE, -0.1]], toe: [0, 0], bar: [[0.40, -0.91, 0.10], null] }, REST: V3 = [0.40, -0.91, 0.10];
const LEAVE = 78;

/** Nine holes behind the driving range on Diversey. */
export function minigolf(g: Game, kit: Kit) {
  clearCourse(g);
  g.games.add({ id: 'minigolf', name: 'Mini golf', low: true, say: (n) => `nine holes in ${n}`, x: HUT.x - 2.2, z: HUT.z, look: [HUT.x, HUT.z] });
  g.sites.add({ id: 'minigolf', x: MID.x, z: MID.z, r: 210, build: () => buildCourse(g, kit) });

  /** Strokes by hole, 0 for not played yet. Null without a putter. */
  let card: number[] | null = null, putter: THREE.Mesh | null = null, drops = 0, playing = false;
  /** Holes somebody walked away from: strokes so far, and where the ball lies. */
  const open = new Map<number, { n: number; at: P2 }>();
  const P = g.player, sum = () => card!.reduce((a, b) => a + b, 0), done = () => card!.filter(Boolean).length;
  const fresh = () => { card = Array(10).fill(0); open.clear(); };
  const nextHole = (from: number) => { for (let i = 1; i <= 9; i++) { const h = HOLES[(from - 1 + i) % 9]; if (!card![h.id]) return h; } return null; };
  const face = (h: Hole) => { const [x, z] = toWorld(h, h.tee[0], h.tee[1]); P.yaw = yawTo(P.x, P.z, x, z); P.pitch = -0.08; };
  const strokes = (n: number) => `${n} ${n === 1 ? 'stroke' : 'strokes'}`;
  /** Out of the hands and off the scene, wherever it was. */
  const LOAD: Load = { hands: [[0.13, 0.93, 0.27], null], bar: [[0.9, -0.44, -0.05], null] };
  const away = () => { if (g.avatar.carrying === LOAD) g.avatar.carrying = null; if (putter?.parent) { putter.removeFromParent(); putter.material = (putter.userData.mat as THREE.Material | undefined) ?? putter.material; } };
  const makePutter = () => { if (!putter) { putter = solid(clubShape('putter', SHAFT)); putter.name = 'lawn-putter'; } return putter; };
  /** On the way from hole to hole the putter hangs in the hand. */
  const carry = () => {
    const hand = card && !g.act && g.garage.walking && !P.swimming && !g.emote ? g.avatar.hand(0) : null;
    if (!hand) { if (putter?.parent && !playing) away(); return; }
    if (putter?.parent === hand) return;
    away(); hand.add(makePutter()); putter!.position.set(-0.03, -0.064, -0.032); putter!.rotation.set(0, 0, Math.PI / 2); putter!.visible = true; g.avatar.carrying = LOAD;
  };
  /** All nine are done. */
  const total = () => {
    const n = sum();
    card = null; open.clear();
    g.hud.say(`Nine holes in ${n}. ${n < PAR ? `${PAR - n} under par.` : n === PAR ? 'Exactly par.' : `Par is ${PAR}.`}`, 7);
    audio.play(n <= PAR ? 'fanfare' : 'ching', 0.6);
    g.games.result('minigolf', n);
  };

  g.each.push(() => {
    const d = hypot(P.x - MID.x, P.z - MID.z);
    if (card && d > LEAVE) { card = null; if (g.settled) g.hud.say('You left the putter at the hut.'); }
    carry();
    if (d > 60 || g.act || !g.input.active || !g.garage.walking || !course.base[1] || !g.sites.live.has('minigolf')) return;
    const hd = hypot(P.x - (HUT.x - 1.7), P.z - HUT.z);
    if (hd < 1.9) g.prompts.offer(card ? { label: 'Give back the putter', dist: hd, act: () => { card = null; audio.play('click'); g.hud.say('Come back any time.'); } } : { label: 'Take a putter', dist: hd, act: () => { fresh(); audio.play('mount'); face(HOLES[0]); g.hud.say(`Nine holes, par ${PAR}. Play them in any order.`, 3); } });
    for (const h of HOLES) {
      if (card?.[h.id] || Math.abs(P.y - course.base[h.id]) > 1.3) continue;
      const [x, z] = toLocal(h, P.x, P.z), was = card ? open.get(h.id) : undefined, q = min(hypot(x + 0.35, z), was ? hypot(x - was.at[0], z - was.at[1]) : 9);
      if (q < 1.7) g.prompts.offer({ label: was ? `Go on with hole ${h.id}` : `Play hole ${h.id}`, dist: q, act: () => { if (!card) fresh(); tee(h); } });
    }
  });

  function tee(h: Hole) {
    const base = course.base[h.id], b = ball(...h.tee), hold = new Hold(kit), at = (x: number, z: number, y = 0): V3 => { const [X, Z] = toWorld(h, x, z); return [X, base + y, Z]; }, H = (x: number, z: number) => h.h(x, z, course.clock[h.id]);
    const HOW = ['Hold Space for strength, let go to putt', 'Drag to aim. Hold Putt, let go to hit'] as const, was = open.get(h.id);
    let phase: 'aim' | 'swing' | 'roll' | 'end' = 'aim', n = was?.n ?? 0, s = 0, mark = -1, wait = 0, acc = 0, swing = 0, from: P2 = [...h.tee], high = false, dist = 2.2, sunk = 0, tip = kit.how('golf', ...HOW);
    if (was) Object.assign(b, ball(...was.at));
    kit.room((x, z) => { const [u, w] = toLocal(h, x, z); return min(...h.path.slice(1).flatMap(([c, d], i) => { const [p, q] = h.path[i]; return [0, 0.25, 0.5, 0.75, 1].map((t) => hypot(u - p - (c - p) * t, w - q - (d - q) * t)); })) - 1.6; });
    // The golfer stands beside the ball, watches it roll, and steps up to it again where it stopped.
    const you = { x: P.x, z: P.z, yaw: P.yaw, v: 0 };
    const stance = (yaw = P.yaw): P2 => { const [X, , Z] = at(b.x, b.z), side = yaw + PI / 2; return [X - sin(side) * STANCE, Z - cos(side) * STANCE]; };
    const stepUp = () => {
      const yaw = turning ? lineUp() : P.yaw, [x, z] = stance(yaw), side = yaw + PI / 2, d = hypot(x - you.x, z - you.z);
      const open = (X: number, Z: number) => { const l = hypot(x - X, z - Z); for (let k = 0; k < l - 0.2; k += 0.15) { const r = g.world.collision.resolve(X + ((x - X) * k) / l, Z + ((z - Z) * k) / l, base, base + 1.8, 0.16, 0.6); if (r.hx || r.hz) return false; } return true; };
      // A short open way is walked. From farther off they come in from outside the picture, not through a windmill or over the water.
      let wet = false;
      if (h.wet) for (let k = 0; k <= 1; k += 0.1) wet ||= h.h(...toLocal(h, you.x + (x - you.x) * k, you.z + (z - you.z) * k), 0) === null;
      if (d < 2.4 && !wet && open(you.x, you.z)) return;
      let q = 2.2;
      while (q > 0 && !open(x - sin(side) * q, z - cos(side) * q)) q -= 0.2;
      you.x = x - sin(side) * max(0, q); you.z = z - cos(side) * max(0, q); you.yaw = yaw - PI / 2;
    };
    const lineUp = () => { const to = ahead(h, b.x, b.z).to, [X, , Z] = at(b.x, b.z), [tx, , tz] = at(to[0], to[1]); return yawTo(X, Z, tx, tz); };
    /** The view turns by itself with the lane, until the player looks somewhere. */
    let turning = false, yaw1 = 0, looked = 0;
    P.yaw = yaw1 = lineUp(); P.pitch = -0.27;
    if (was) stepUp(); // the ball may lie on the other side of the mill
    away(); g.stage.scene.add(makePutter()); playing = true;
    const near = () => audio.near(...at(b.x, b.z).filter((_, i) => i !== 1) as [number, number], 30);
    const heard: Heard = (what, f) => {
      const L = near();
      if (what === 'wall') { audio.tone(620 + f * 160, 0.10 * min(1, f / 1.4) * L, 0.05, 'triangle', 0, 0.001, 420); audio.hiss(1500, 1.4, 0.28 * min(1, f / 1.6) * L, 0.035, 0, 0.001); }
      if (what === 'cup') { for (let i = 0; i < 3; i++) audio.tone(520 - i * 70, 0.10 * L, 0.05, 'triangle', i * 0.055, 0.001, 360); audio.hiss(320, 0.9, 0.3 * L, 0.10, 0.02); }
      if (what === 'lip') audio.tone(780, 0.06 * L, 0.05, 'triangle', 0, 0.001, 600);
      if (what === 'splash') { audio.play('splash', 0.5 * L); const [x, y, z] = at(b.x, b.z, -0.28); g.fx.burst(x, y, z, 14, 1.1, { color: 0xe8f4f8, size: 0.07, life: 0.6, up: 2.2 }); }
      if (what === 'hop') audio.hiss(500, 0.9, 0.12 * min(1, f) * L, 0.04);
      if (what === 'pipe') audio.hiss(260, 2, 0.14 * L, 0.3, 0, 0.05);
      if (what === 'out') audio.hiss(900, 0.6, 0.08 * L, 0.1);
    };
    const finish = (score: number, word: string) => {
      phase = 'end'; wait = 0; card![h.id] = score; open.delete(h.id);
      const [x, y, z] = at(h.cup[0], h.cup[1], (h.h(h.cup[0], h.cup[1], 0) ?? 0) + 0.78);
      if (word) kit.word(word, x, y, z, 2);
      if (score === 1) { audio.play('found', 0.8); g.fx.burst(x, y - 0.5, z, 26, 1.3, { color: [0xe4002b, 0x8fcbe8, 0xffffff], size: 0.06, life: 1.3, up: 3, fall: 5 }); }
    };
    const leave = () => {
      if (n && !card![h.id]) {
        // A ball that is still rolling rolls to its end first.
        if (phase === 'roll') play(h, b, course.clock[h.id]);
        if (b.state === 'in' || n >= MOST - 1) { card![h.id] = b.state === 'in' ? n : MOST; open.delete(h.id); g.hud.say(b.state === 'in' ? `It went in. Hole ${h.id} in ${n}.` : `Picked up. Hole ${h.id} counts ${MOST}.`); } else { open.set(h.id, { n, at: b.state === 'lost' ? from : [b.x, b.z] }); g.hud.say(`Hole ${h.id} waits with ${strokes(n)}.`); }
      }
      kit.stop();
      if (done() === 9) total();
    };

    const a: Play = {
      title: '', music: 'game', keys: [], why: g.hud.how('Finish the hole first, or leave it with E', 'Finish the hole first, or tap Leave'),
      peek: () => ({ hole: h.id, phase, strokes: n, x: b.x, y: b.y, z: b.z, state: b.state, card }),
      update: (dt) => {
        const I = g.input, T = course.clock[h.id], rate = h.id === 3 ? 0.72 + min(1, hypot(...g.stage.conditions.wind) / 14) * 0.65 : 1;
        a.title = `Hole ${h.id}, par ${h.par}`;
        a.note = tip || (phase === 'end' ? strokes(n) : n ? `${strokes(n)}${done() ? `, ${sum() + n} in all` : ''}` : `${h.name}${done() ? `, ${sum()} so far` : ''}`);
        a.keys = [key('Space', 'Space', 'Putt'), key('KeyE', 'E', 'Leave'), key('KeyV', 'V', 'View'), ...(g.hud.touch ? [] : [key('KeyA', 'A D', 'Aim')])];
        if (kit.viewKey()) { high = !high; P.pitch = high ? -0.95 : -0.27; }
        if (I.hit('KeyE')) { I.eat('KeyE'); leave(); return; }
        // Look around the ball at any time; up and down tilts the view.
        kit.aim(dt, 0, 9, phase === 'aim' ? 1.15 : 1.9);
        if (Math.abs(turnTo(yaw1, P.yaw)) > 1e-4) { turning = false; looked = 1.2; } else looked -= dt;
        if (phase === 'roll' && looked <= 0) { // round a bend, behind the ball
          const to = h.a - ahead(h, b.x, b.z).way - PI / 2, d = turnTo(P.yaw, to);
          if (Math.abs(d) > 0.5) turning = true; else if (Math.abs(d) < 0.05) turning = false;
          if (turning) P.yaw += d * lag(3, dt);
        } else if (phase === 'aim' && turning) { const d = turnTo(P.yaw, lineUp()); P.yaw += d * lag(6, dt); if (Math.abs(d) < 0.004) turning = false; }
        yaw1 = P.yaw;
        P.pitch = clamp(P.pitch + kit.lean() * 0.7 * dt, -1.25, 0.05);
        dist += ((high ? 4.6 : 2.2) - dist) * lag(5, dt);

        if (phase === 'aim') {
          // The floor can move: a bridge leaf may tip the ball off again.
          step(h, b, T, heard);
          if (b.state !== 'rest') { phase = 'roll'; hold.take(); return; }
          // Close to the cup a mere touch is a tap-in.
          const e = hold.step(dt, hypot(h.cup[0] - b.x, h.cup[1] - b.z) < 1.4 ? 0 : 0.1);
          s = hold.on ? strength(hold.t) : 0;
          if (e === 'tap') tip = g.hud.how(...HOW);
          if (e === 'up') { s = strength(hold.take()); mark = s; phase = 'swing'; swing = 0; tip = ''; from = [b.x, b.z]; }
        } else if (phase === 'swing') {
          swing += dt;
          if (swing > 0.1) {
            hit(b, h.a - P.yaw - PI / 2, s); n++; phase = 'roll'; acc = 0;
            const L = near(); audio.tone(1150, 0.09 + 0.08 * s, 0.045, 'triangle', 0, 0.001, 760); audio.hiss(2300, 1.6, (0.18 + 0.3 * s) * L, 0.03, 0, 0.001);
          }
        } else if (phase === 'roll') {
          swing += dt; acc += dt;
          for (let k = 0; acc >= STEP; k++) { acc -= STEP; step(h, b, T + k * STEP * rate, heard); }
          if (b.state === 'in') finish(n, n === 1 ? 'Hole in one' : `In ${n}`);
          else if (b.state === 'lost') { if ((wait += dt) > 0.9) { wait = 0; Object.assign(b, ball(...from)); if (!drops++) g.hud.say('Back to where it was. The stroke counts.'); settle(); } }
          else if (b.state === 'rest' || b.run > 26) { b.state = 'rest'; b.vx = b.vz = 0; settle(); }
        } else {
          sunk = min(1, sunk + dt * 4);
          if ((wait += dt) > 1.5 || (wait > 0.4 && I.hit('Space'))) { I.eat('Space'); over(); return; }
        }
        // The golfer steps up to the ball, or stays where the last stroke was and watches.
        const X0 = you.x, Z0 = you.z;
        if (phase === 'aim' || phase === 'swing') {
          const [tx, tz] = stance(), dx = tx - you.x, dz = tz - you.z, d = hypot(dx, dz), m = hold.on || phase === 'swing' || d < 0.12 ? d : min(d, 3.4 * dt);
          if (d > 1e-4) { you.x += (dx / d) * m; you.z += (dz / d) * m; }
        }
        const q = g.world.collision.resolve(you.x, you.z, base, base + 1.8, 0.16, 0.6);
        you.x = q.x; you.z = q.z;
        { const dx = you.x - X0, dz = you.z - Z0, d = hypot(dx, dz); you.v = d > 0.12 || hold.on || phase === 'swing' ? 0 : d / max(dt, 1e-3); if (you.v > 1.6) you.yaw += turnTo(you.yaw, yawTo(0, 0, dx, dz)) * lag(14, dt); }
        kit.feet(you.x, you.z, g.world.floor(you.x, you.z, base + 1).y);
        // Dots along the green, lit by strength.
        if (phase === 'aim' && b.state === 'rest') { const th = h.a - P.yaw - PI / 2; let y = b.y; kit.line((k) => { const l = 0.1 + k * 1.25, x = b.x + cos(th) * l, z = b.z + sin(th) * l, q = H(x, z); if (q !== null) y = q; return at(x, z, y + 0.03); }, 9, s, mark, 0.02, true); } else kit.noLine();
        const [bx, by, bz] = at(b.x, b.z, b.y + R - (phase === 'end' && b.state === 'in' ? sunk * 0.09 : 0));
        if (b.state === 'pipe' || (b.state === 'lost' && wait > 0.1) || (phase === 'end' && sunk >= 1)) kit.noBall(); else kit.ball(bx, by, bz, R);
      },
      view: (dt, cam) => {
        const [x, y, z] = at(b.x, b.z, b.state === 'lost' ? 0 : b.y);
        kit.behind(dt, cam, [x, y, z], P.yaw, P.pitch, dist, 0.22, high ? 0.2 : 0.62, phase === 'roll' ? 9 : 6);
        // With a wall close behind the ball the camera looks down more, so that the ball stays in the picture.
        const C = cam.position, down = Math.atan2(C.y - y, hypot(C.x - x, C.z - z)), room = (cam.fov * PI) / 360 * 0.7;
        tilt += ((phase === 'roll' ? 0 : min(0, room - down - P.pitch)) - tilt) * lag(7, dt);
        cam.rotation.x = max(-1.45, P.pitch + tilt);
        return true;
      },
      pose: (dt) => {
        const A = g.avatar, C = g.stage.camera.position, club = putter!, [bx, by, bz] = at(b.x, b.z, b.y);
        // Out of the picture while the view moves past.
        A.root.visible = club.visible = hypot(C.x - you.x, C.z - you.z) > 1.25;
        const lay = (yaw: number, hands: V3, shaft: V3) => { const q = yaw + PI / 2, c = cos(q), z = sin(q); layClub(club, kit.near(you.x, P.y, you.z, yaw, hands), [shaft[0] * c + shaft[2] * z, shaft[1], -shaft[0] * z + shaft[2] * c], [-sin(yaw + PI / 2), -cos(yaw + PI / 2)]); };
        if (you.v > 1.6) { A.root.position.set(you.x, P.y, you.z); A.root.rotation.set(0, you.yaw + PI / 2, 0); A.update(dt, 'stand', you.v); club.visible = false; return; }
        if ((phase === 'roll' && b.run > 0.75) || phase === 'end') { // watching
          if (hypot(bx - you.x, bz - you.z) > 0.5) you.yaw += turnTo(you.yaw, yawTo(you.x, you.z, bx, bz)) * lag(4, dt);
          kit.figure(dt, you.x, P.y, you.z, you.yaw, WATCH); lay(you.yaw, WATCH.hands[0], REST); return;
        }
        const back = hold.on ? 0.12 + 0.62 * s : 0, f = phase === 'swing' ? (0.12 + 0.62 * s) * (1 - swing / 0.1) : phase === 'roll' ? -(0.1 + 0.55 * s) * sin(min(1, b.run / 0.35) * (PI / 2)) * (1 - clamp((b.run - 0.45) / 0.3)) : back;
        const yaw = phase === 'roll' ? you.yaw : (you.yaw = P.yaw - PI / 2);
        if (phase !== 'roll') {
          // Beside the lane the ground lies lower or higher than the felt, and next to the mill or the rock there is no room to stand: the arms make up for both.
          const [tx, tz] = stance(), dx = tx - you.x, dz = tz - you.z, d = hypot(dx, dz), k = d > 0.9 ? 0 : min(1, 0.5 / max(0.01, d));
          rise = clamp(by - P.y, -0.15, 0.4); reach = [(-sin(yaw) * dx - cos(yaw) * dz) * k, (cos(yaw) * dx - sin(yaw) * dz) * k];
        }
        const { pose, hands, shaft } = swingPose(f, { rise, reach });
        kit.figure(dt, you.x, P.y, you.z, yaw, pose);
        lay(yaw, hands, shaft);
      },
    };
    let rise = 0, reach: P2 = [0, 0], tilt = 0;
    const settle = () => { if (n >= MOST - 1) { finish(MOST, `Picked up, ${MOST}`); return; } phase = 'aim'; hold.take(); if (looked < 0.6) { turning = true; yaw1 = P.yaw; } stepUp(); };
    const over = () => {
      kit.stop(true);
      if (done() === 9) { total(); return; }
      const nx = nextHole(h.id)!, k = done();
      face(nx); g.hud.say(`Hole ${nx.id} is next. ${strokes(sum())} after ${k} ${k === 1 ? 'hole' : 'holes'}.`);
    };
    kit.start(a, () => { playing = false; away(); });
  }
}
