import * as THREE from 'three';
import { key } from '../../core/input';
import { M, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { lambert, U } from '../../render/materials';
import { geometry } from '../../render/models';
import type { Room } from '../../render/rooms';
import { Shape } from '../../world/build/shape';
import { inRing } from '../../world/collision';
import { CLUBS, fly, hit, STEP, step, TOP, YARD, type Field, type Shot } from './drive';
import { audio, Boards, clamp, clubShape, cos, D, Hold, hypot, type Kit, type Play, lag, layClub, letters, Many, max, min, mix, PI, seeded, sin, snowy, SWEPT, swingPose, turnTo, type V3, yawTo } from './kit';

type P2 = [number, number];
/** Middle of the drawing. The site itself is centred on the deck, so that the ground there is loaded. */
const MID = { x: 1240, z: -1600 };
/** Front edge of the curved deck, west to east, and its back edge. The slab is in the map data: underside and top. */
const FRONT: P2[] = [[1209.43, -1569.16], [1220.39, -1568.1], [1231.23, -1567.96], [1242.25, -1568.87], [1252.92, -1570.74], [1263.71, -1573.73], [1273.67, -1577.36], [1283.57, -1582.02], [1290.44, -1585.9], [1297.26, -1590.39], [1301.7, -1594.28]];
const BACK: P2[] = [[1208.45, -1563.4], [1225, -1562.45], [1237.4, -1562.75], [1254.35, -1564.9], [1268.8, -1569.13], [1281.95, -1575.02], [1300.2, -1586], [1305.5, -1589.05]];
const FLOOR = 3.25, UNDER = 6.28, DECK = 6.78;
const STAIR = { x0: 1239.33, z0: -1554.64, x1: 1238.46, z1: -1562.62, w: 1.7 };
/** Nets around the field, following the mapped fence. */
const NET: P2[] = [[1208.9, -1566.4], [1203.93, -1569.61], [1199.34, -1593.58], [1192.73, -1597.7], [1179.24, -1602.8], [1174.13, -1627.03], [1169.58, -1648.55], [1168.43, -1658.63], [1164.48, -1700.62], [1168.52, -1749.07], [1166.6, -1782.64], [1177.96, -1785.81], [1207.06, -1791.31], [1243.63, -1798.66], [1263.03, -1802.14], [1273.37, -1772.39], [1316.38, -1680.13], [1304.63, -1667.75], [1301.18, -1655.58], [1304.01, -1628.23], [1304.37, -1613.01], [1312.96, -1609.37], [1317.79, -1599.89], [1304.6, -1590.4]];
const HIGH = 12;

/** The five mapped greens: what they are called, how much a ball on them counts, their outline. */
interface Green { yards: number; points: number; flag: number; x: number; z: number; ring: Float32Array }
const green = (yards: number, points: number, flag: number, x: number, z: number, rx: number, rz: number, turn = 0): Green => ({ yards, points, flag, x, z, ring: new Float32Array(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * PI * 2, u = cos(a) * rx, v = sin(a) * rz; return [x + u * cos(turn) - v * sin(turn), z + u * sin(turn) + v * cos(turn)]; }).flat()) });
const GREENS: Green[] = [green(60, 1, 0xf0c33c, 1223.7, -1621.8, 11.8, 10.3), green(90, 2, 0x3a8fd0, 1275.2, -1635.5, 14.3, 11.6), green(110, 2, 0xe4002b, 1227.6, -1670.3, 16.8, 12, -0.12), green(160, 3, 0xf3efe4, 1250.4, -1714.4, 18, 12.2, 0.06), green(190, 4, 0xe88a3a, 1202.8, -1740.4, 13.9, 11.9)];

/** Round the field with a cage and a brush. It has seen everything. */
const ROUND: P2[] = [[1195, -1606], [1240, -1601], [1285, -1602], [1293, -1618], [1255, -1647], [1200, -1639], [1186, -1660], [1207, -1690], [1262, -1684], [1284, -1694], [1262, -1742], [1240, -1766], [1207, -1770], [1182, -1752], [1179, -1705], [1181, -1640]];
const LOOP: P2[] = ROUND.flatMap((_, i) => { const n = ROUND.length, [a, b, c, d] = [-1, 0, 1, 2].map((k) => ROUND[(i + k + n) % n]); return Array.from({ length: 12 }, (_, k): P2 => { const t = k / 12, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); return [f(0), f(1)]; }); });

interface Bay { x: number; z: number; /** Turn toward the field, as in Shape.at. */ a: number }
const WIDE = 3.05;
const lens = FRONT.slice(1).map((p, i) => hypot(p[0] - FRONT[i][0], p[1] - FRONT[i][1])), LENGTH = lens.reduce((a, b) => a + b, 0);
/** A point on the front edge and the way out from there. Corners are rounded a little so the bays fan out evenly. */
function edge(s: number): Bay {
  const at = (q: number): P2 => { let l = clamp(q, 0, LENGTH - 1e-6), i = 0; while (l > lens[i]) l -= lens[i++]; const f = l / lens[i]; return [mix(FRONT[i][0], FRONT[i + 1][0], f), mix(FRONT[i][1], FRONT[i + 1][1], f)]; };
  const [x, z] = at(s), p = at(s - 3), q = at(s + 3), dx = q[0] - p[0], dz = q[1] - p[1];
  return { x, z, a: Math.atan2(dx, dz) };
}
const COUNT = Math.floor(LENGTH / WIDE), BAYS: Bay[] = Array.from({ length: COUNT }, (_, i) => edge((LENGTH - COUNT * WIDE) / 2 + (i + 0.5) * WIDE));
const TEE = -0.95, REACH = 1.0;
/** From the frame of a bay (+x out over the field, +z right) to the world. */
const out = (b: Bay, x: number, z: number): P2 => { const c = cos(b.a), s = sin(b.a); return [b.x + x * c + z * s, b.z - x * s + z * c]; };
const REF = BAYS[Math.floor(COUNT / 3)];
export const RANGE = { bays: BAYS, tee: TEE, greens: GREENS, floor: FLOOR, deck: DECK, net: NET, out };

/** Golf netting: a mesh of threads close up, a thin haze with seams from farther away. */
const NETTING = lambert({
  name: 'lawn-net',
  color: `vec2 q = vec2(dot(w, normalize(vec2(-n.z, n.x) + vec2(1e-5, 0.0))), vWP.y);
    float px = max(length(fwidth(q)), 1e-4), fine = 1.0 - smoothstep(0.006, 0.022, px);
    vec2 f = abs(fract(vec2(q.x + q.y, q.x - q.y) / 0.085) - 0.5), g = abs(fract(q / vec2(4.0, 3.0) + 0.5) - 0.5) * vec2(4.0, 3.0);
    float thread = smoothstep(0.44 - px * 6.0, 0.47, max(f.x, f.y)), seam = 1.0 - smoothstep(0.012 + px, 0.02 + px * 2.0, min(g.x, g.y));
    diffuseColor.a = clamp(mix(0.13, thread * 0.62, fine) + seam * 0.16 / (1.0 + px * 6.0), 0.0, 1.0);`,
}, { color: 0x1d2a25, transparent: true, depthWrite: false, side: THREE.DoubleSide });

/** The ball picker. `hold` keeps it where it is, for tests. */
const cart = { x: ROUND[0][0], z: ROUND[0][1], yaw: 0, i: 0, f: 0, hit: 0, hold: false };

export function range(g: Game, kit: Kit) {
  const W = g.world, P = g.player, S = g.store.data;
  // Laser returns that are lamps and people on the deck, not trees.
  W.clearing([[1207, -1561], [1240, -1561], [1256, -1563.6], [1270, -1568], [1283, -1573.8], [1305, -1587.6], [1301, -1596.5], [1289, -1588], [1272, -1579.6], [1252, -1573.4], [1232, -1570.6], [1207, -1571.6]], { furniture: false, cars: false });
  g.games.add({ id: 'drive', name: 'Driving range', say: (n) => `${n} yards`, x: 1239.4, z: -1553, look: [1217, -1567.5] });
  g.sites.add({ id: 'range', x: 1262, z: -1598, r: 260, build });
  let club: THREE.Mesh | null = null, clubKind = '', chosen = 4;

  const ringNet = new Float32Array(NET.flat());
  const field = (): Field => ({
    ground: (x, z) => W.surface(x, z).y, wind: g.stage.conditions.wind,
    net: (x0, z0, x1, z1, y) => inRing(ringNet, x0, z0) && !inRing(ringNet, x1, z1) && z1 < -1572 && y < W.surface(x1, z1).y + HIGH,
  });

  g.each.push(() => {
    if (g.act || !g.input.active || !g.garage.walking || Math.abs(P.x - 1256) > 60 || Math.abs(P.z + 1578) > 26 || !g.sites.live.has('range')) return;
    const up = P.y > UNDER - 0.3, floor = up ? DECK : FLOOR;
    if (Math.abs(P.y - floor) > 0.7) return;
    let best: [number, Bay] | null = null;
    for (const b of BAYS) { const [x, z] = out(b, TEE - 0.4, -0.35), d = hypot(P.x - x, P.z - z); if (d < 1.95 && (!best || d < best[0])) best = [d, b]; }
    if (best) { const b = best[1]; g.prompts.offer({ label: 'Hit ten balls', dist: best[0], act: () => basket(b, floor) }); }
  });

  function basket(bay: Bay, floor: number) {
    const [bx, bz] = out(bay, TEE, 0), tee: V3 = [bx, floor + 0.075, bz], mid = bay.a - PI / 2, hold = new Hold(kit), F = field();
    const HOW = ['Hold Space to swing back, let go at the blue dot', 'Drag to aim. Hold Swing, let go at the blue dot'] as const;
    let left = 10, points = 0, longest = 0, phase: 'aim' | 'through' | 'fly' | 'end' = 'aim', swing = 0, early = 0, wait = 0, shot: Shot | null = null, first = false, note = '', acc = 0, blip = false, look = 0, trail: V3[] = [], step0 = 0, tip = kit.how('drive', ...HOW);
    P.yaw = mid; P.pitch = -0.04;
    kit.room((x, z, y) => (Math.abs(y - floor) > 2 ? 9 : hypot(x - bx, z - bz) - 1.3));
    /** How the swing was, for whoever wants to do better. */
    const feel = () => { const e = Math.abs(early); return e < 0.06 ? 'Clean' : `${e > 0.2 ? 'Much too' : 'A little'} ${early < 0 ? 'early' : 'late'}`; };
    const take = () => { const k = chosen === 0 || chosen === 1 ? 'iron' : 'wood'; if (k !== clubKind) { club?.removeFromParent(); club?.geometry.dispose(); club = solid(clubShape(k, k === 'iron' ? 0.95 : 0.985)); clubKind = k; club.name = 'lawn-club'; } g.stage.scene.add(club!); };
    take();
    const far = () => shot ? Math.round(hypot(shot.x - tee[0], shot.z - tee[2]) / YARD) : 0;
    const count = () => {
      const q = shot!, y = far(), on = q.net ? undefined : GREENS.find((v) => inRing(v.ring, q.x, q.z) || (q.land && inRing(v.ring, q.land[0], q.land[1])));
      if (on) { points += on.points; audio.play('ching', 0.7); }
      if (y > longest) longest = y;
      note = `${q.net ? `Net, ${y} yards` : `${y} yards${on ? `, ${on.yards} green` : ''}`}. ${feel()}`;
      kit.word(on ? `${y} yards, +${on.points}` : q.net ? 'Net' : `${y} yards`, q.x, q.y + 1.2, q.z, 2.2);
      scatter?.(q.x, q.y, q.z);
    };
    const record = () => { if (longest > (g.games.best('drive') ?? 0) || (left <= 0 && longest > 0)) g.games.result('drive', longest); };
    const a: Play = {
      music: 'game', keys: [], why: g.hud.how('Finish the basket first, or leave it with E', 'Finish the basket first, or tap Leave'),
      peek: () => ({ phase, left, points, longest, club: CLUBS[chosen].id, x: shot?.x, y: shot?.y, z: shot?.z, state: shot?.state, landed: !!shot?.land, net: !!shot?.net }),
      update: (dt) => {
        const I = g.input;
        a.title = CLUBS[chosen].name + (CLUBS[chosen].id === 'driver' ? '' : `, about ${CLUBS[chosen].yards} yards`);
        a.note = tip || phase === 'end' ? tip || note : `${note ? `${note}. ` : ''}${left} ${left === 1 ? 'ball' : 'balls'} left${points ? `, ${points} ${points === 1 ? 'point' : 'points'}` : ''}`;
        a.keys = [key('Space', 'Space', 'Swing'), key('KeyE', 'E', 'Leave'), ...(g.hud.touch ? [key('KeyC', 'C', 'Club')] : [key('KeyA', 'A D', 'Aim'), key('KeyW', 'W S', 'Club')])];
        kit.viewKey(); // there is one view here, and the one for walking stays as it is
        if (I.hit('KeyE')) { I.eat('KeyE'); record(); kit.stop(); return; }
        // W and S, the stick, or one button on a phone choose the club.
        const v = kit.lean(), want = v > 0.6 ? 1 : v < -0.6 ? -1 : 0;
        if (!hold.on && phase !== 'through') {
          if (want && want !== step0) { chosen = clamp(chosen + want, 0, CLUBS.length - 1); audio.play('click'); take(); }
          if (I.hit('KeyC')) { I.eat('KeyC'); chosen = (chosen + CLUBS.length - 1) % CLUBS.length; audio.play('click'); take(); }
        }
        step0 = want;
        if (phase === 'aim' || phase === 'through') kit.aim(dt, mid, 0.62, 0.62);
        if (phase === 'aim') {
          const e = hold.step(dt);
          if (e === 'down') blip = false;
          if (e === 'tap') tip = g.hud.how(...HOW);
          if (hold.on && !blip && hold.t > TOP - 0.05) { blip = true; audio.hiss(700, 0.8, 0.13, 0.12, 0, 0.03, 'bandpass', 1400); }
          if (hold.on && hold.t > TOP + 0.75) { hold.take(); g.hud.say('Let go near the blue dot', 2.4); }
          if (e === 'up') { early = hold.take() - TOP; if (early > -0.72) { phase = 'through'; swing = 0; tip = ''; } else tip = g.hud.how(...HOW); }
        } else if (phase === 'through') {
          swing += dt;
          if (swing > 0.13) {
            const c = CLUBS[chosen];
            shot = hit(c, tee, P.yaw, early); phase = 'fly'; first = true; acc = 0; wait = 0; left--; note = feel(); trail = [];
            const pure = 1 - min(1, Math.abs(early) / 0.3); // a mishit sounds dull
            audio.hiss(1500 + 1300 * pure, 1.3, 0.55 * (c.id === 'wedge' ? 0.5 : 1), 0.045, 0, 0.001); audio.tone((c.id === 'driver' ? 1480 : 980) * (0.7 + 0.3 * pure), 0.10 + 0.08 * pure, 0.05 + 0.04 * pure, 'triangle', 0, 0.001, 620); audio.hiss(500, 0.6, 0.16, 0.5, 0.02, 0.02, 'bandpass', 180);
          }
        } else if (phase === 'fly') {
          swing += dt; acc += dt;
          const q = shot!, was = q.net, landed = !!q.land;
          while (acc >= STEP) { acc -= STEP; if (q.state === 'fly') bump(q); step(q, F); }
          if (q.net && !was) { audio.hiss(900, 0.7, 0.35 * audio.near(q.x, q.z, 260), 0.25); }
          if (q.land && !landed) audio.hiss(300, 0.8, 0.5 * audio.near(q.x, q.z, 240), 0.09);
          if (q.state === 'fly' && q.t > trail.length * 0.17 && trail.length < 40) trail.push([q.x, q.y, q.z]);
          if (q.state === 'rest' || wait > 0) { if (first) { first = false; count(); } wait += dt; }
          // The next ball can be hit as soon as this one is down.
          if ((wait > 1.9 || (q.land && I.hit('Space')))) {
            if (first) { first = false; fly(q, F); count(); }
            shot = null; wait = 0;
            if (left > 0) { phase = 'aim'; hold.take(); if (I.hit('Space')) hold.step(dt); } else { phase = 'end'; note = `Ten balls, ${points} points, longest ${longest} yards`; }
          }
        } else if ((wait += dt) > 0.6) { g.hud.say(`Ten balls: ${points} ${points === 1 ? 'point' : 'points'}, longest ${longest} yards.`, 6); record(); kit.stop(true); return; }

        kit.feet(...stand(), floor);
        // Orange balls in the snow, as anywhere.
        const white = snowy() ? 0xff6a1a : 0xffffff, cam = g.stage.camera, size = (x: number, y: number, z: number, px: number) => (hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z) * px * Math.tan((cam.fov * D) / 2) * 2) / innerHeight;
        if (phase === 'aim' || phase === 'through') {
          const c = CLUBS[chosen], n = 11, up = c.up + 0.05;
          kit.line((k) => { const l = 0.25 + k * 2.6; return [tee[0] - sin(P.yaw) * cos(up) * l, tee[1] + sin(up) * l, tee[2] - cos(P.yaw) * cos(up) * l]; }, n, hold.on ? (hold.t / TOP) * 0.8 : 0, 0.8, 0.026);
          kit.ball(...tee, 0.024, white);
        } else if (shot) {
          for (let i = 0; i < 14; i++) { const p = trail[trail.length - 1 - i * (trail.length > 22 ? 2 : 1)]; if (p) kit.dots.put(i, ...p, { s: size(...p, 1.5 - i * 0.07), color: white }); else kit.dots.hide(i); }
          kit.ball(shot.x, shot.y, shot.z, max(0.024, size(shot.x, shot.y, shot.z, 2.6)), white);
        } else kit.clear();
      },
      view: (dt, cam) => {
        // From behind, then the eye goes with the ball and comes back.
        const watch = phase === 'fly' && shot && swing > 0.35 ? 1 : 0;
        look += (watch - look) * lag(watch ? 2.6 : 5, dt);
        let yaw = P.yaw, pitch = P.pitch, zoom = 0;
        if (shot && look > 0.01) {
          const c = cam.position, d = hypot(shot.x - c.x, shot.z - c.z);
          yaw += turnTo(yaw, yawTo(c.x, c.z, shot.x, shot.z)) * look; pitch = mix(pitch, clamp(Math.atan2(shot.y - c.y, d), -0.35, 0.7), look);
          zoom = -min(0.55, d / 260) * look;
        }
        g.stage.zoom = zoom * g.settings.fov; g.stage.lens();
        kit.behind(dt, cam, [tee[0], floor, tee[2]], P.yaw, 0, mix(3.1, 0.35, look), mix(0.32, 0.1, look), mix(1.45, 1.6, look), 9);
        cam.rotation.set(pitch, yaw, 0);
        return true;
      },
      pose: (dt) => {
        const yaw = P.yaw - PI / 2, k = clamp(hold.t / TOP, 0, 1.12), f = phase === 'aim' ? (hold.on ? 2.55 * (1 - (1 - k) ** 2 * 1) : 0) : phase === 'through' ? 2.55 * clamp((early + TOP) / TOP, 0, 1) * (1 - swing / 0.13) : phase === 'fly' ? -2.7 * sin(clamp((swing - 0.13) / 0.3) * (PI / 2)) * (1 - clamp((swing - 2.2) / 0.6)) : 0;
        const [x, z] = stand(), { pose, hands, shaft } = swingPose(f, { full: true }), q = yaw + PI / 2, c = cos(q), s = sin(q);
        kit.figure(dt, x, floor, z, yaw, pose);
        layClub(club!, kit.near(x, floor, z, yaw, hands), [shaft[0] * c + shaft[2] * s, shaft[1], -shaft[0] * s + shaft[2] * c], [-sin(P.yaw), -cos(P.yaw)]);
      },
    };
    const stand = (): P2 => { const side = P.yaw + PI / 2; return [tee[0] - sin(side) * REACH, tee[2] - cos(side) * REACH]; };
    /** The ball picker is a large, slow target. */
    const bump = (q: Shot) => {
      if (hypot(q.x - cart.x, q.z - cart.z) > 1.5 || q.y > W.surface(cart.x, cart.z).y + 2.3) return;
      const L = 0.35 + 0.65 * audio.near(q.x, q.z, 260);
      audio.tone(410, 0.2 * L, 0.3, 'triangle', 0, 0.001, 380); audio.tone(1130, 0.1 * L, 0.2, 'sine', 0, 0.001); audio.hiss(1700, 1.2, 0.3 * L, 0.05, 0, 0.001);
      q.vx *= -0.2; q.vz *= -0.2; q.vy = 2.5; q.spin = 0; q.x += q.vx * 0.1; q.z += q.vz * 0.1; cart.hit = 1.5;
      kit.word('Clank', q.x, q.y + 1.4, q.z, 1.8);
      if (!S.counts.clank) { S.counts.clank = 1; g.store.touch(); g.progress.gain(15, 'Hit the ball picker'); }
    };
    kit.start(a, () => { club?.removeFromParent(); P.pitch = 0; });
  }

  /** Leave a ball where one came to rest. Set while the field exists. */
  let scatter: ((x: number, y: number, z: number) => void) | null = null;

  function build(): Built {
    const BB = new Builder(MID.x, 0, MID.z, 0), S0 = BB.draw, dry = new Shape(), N = new Shape(), rnd = seeded(23), ground = (x: number, z: number) => W.surface(x, z).y, signs = new Boards(1024, 110), GREEN = 0x2d5a45, WHITE = 0xeeeae0, STEEL = 0x5a6468;
    const L = (x: number, z: number): P2 => [x - MID.x, z - MID.z], at = (b: Bay, y: number) => S.at(b.x - MID.x, y, b.z - MID.z, b.a);
    /** Whatever stands under the roof is drawn apart, so that it does not snow in there. */
    let S = dry;

    // Floor of the lower deck, between its two edges.
    const back = (f: number): P2 => { const l = BACK.slice(1).map((p, i) => hypot(p[0] - BACK[i][0], p[1] - BACK[i][1])); let q = f * l.reduce((a, b) => a + b, 0), i = 0; while (i < l.length - 1 && q > l[i]) q -= l[i++]; const k = min(1, q / l[i]); return [mix(BACK[i][0], BACK[i + 1][0], k), mix(BACK[i][1], BACK[i + 1][1], k)]; };
    const n = 34, fr = Array.from({ length: n + 1 }, (_, i) => { const e = edge((i / n) * LENGTH); return L(e.x, e.z); }), bk = Array.from({ length: n + 1 }, (_, i) => L(...back(i / n)));
    for (let i = 0; i < n; i++) {
      const a = fr[i], b = fr[i + 1], c = bk[i + 1], d = bk[i], v = (p: P2, y: number): V3 => [p[0], y, p[1]];
      S.quad(v(d, FLOOR), v(c, FLOOR), v(b, FLOOR), v(a, FLOOR), 0xb9b4a8, M.CONCRETE);
      S.quad(v(b, 2.55), v(a, 2.55), v(a, FLOOR), v(b, FLOOR), 0x9c978b, M.CONCRETE); S.quad(v(d, 2.55), v(c, 2.55), v(c, FLOOR), v(d, FLOOR), 0x9c978b, M.CONCRETE);
      const w = (p: P2): V3 => [p[0] + MID.x, FLOOR, p[1] + MID.z];
      BB.floors.quad(w(a), w(b), w(c), w(d), 0.6);
    }
    for (const [p, q] of [[fr[0], bk[0]], [bk[n], fr[n]]]) S.quad([p[0], 2.55, p[1]], [q[0], 2.55, q[1]], [q[0], FLOOR, q[1]], [p[0], FLOOR, p[1]], 0x9c978b, M.CONCRETE);

    BAYS.forEach((b, i) => {
      for (const [y, up] of [[FLOOR, false], [DECK, true]] as const) {
        S = up ? S0 : dry;
        at(b, y);
        S.box(TEE - 0.15, 0.02, -0.25, 1.5, 0.04, 2.3, 0x2f7a50, M.FABRIC, 'b'); S.box(TEE, 0.042, 0.02, 0.06, 0.02, 0.5, 0x1f2724, 0, 'b'); S.cyl(TEE, 0, 0.04, 0.072, 0.008, 0.012, 5, 0xe88a3a);
        if (up ? i % 2 === 0 : true) { const x = TEE - 0.55, z = 1.12; S.cyl(x, z, 0, 0.24, 0.13, 0.16, 8, 0xd8a92c); S.ball(x, 0.235, z, 0.145, 0.045, 0.145, 6, 0xe9e9e2, 0, 0, 1); for (const k of [0.6, 3.4]) S.ball(x + cos(k) * 0.065, 0.268, z + sin(k) * 0.065, 0.04, 0.04, 0.04, 4, 0xfbfbf6); }
        // Panel on the right of each bay, and one more on the far left.
        for (const z of i ? [WIDE / 2] : [WIDE / 2, -WIDE / 2]) {
          S.box(-1.45, 0.62, z, 1.7, 0.95, 0.05, GREEN, 0, 't'); S.box(-1.45, 1.12, z, 1.76, 0.05, 0.08, WHITE); for (const x of [-0.64, -2.26]) S.box(x, 0.55, z, 0.06, 1.1, 0.06, STEEL, 0, 'tb');
          const p = L(...out(b, -0.6, z)), q = L(...out(b, -2.3, z)); BB.fence(p[0], p[1], q[0], q[1], y - 0.1, y + 1.1);
          if (!up && (i % 2 || !i)) { S.cyl(-0.22, z, -0.4, UNDER - y, 0.075, 0.075, 8, STEEL, 0, false); S.cyl(-4.9, z, -0.4, UNDER - y, 0.075, 0.075, 8, STEEL, 0, false); for (const x of [-0.22, -4.9]) { const r = L(...out(b, x, z)); BB.post(r[0], r[1], 0.08, y, UNDER); } }
          if (up) { S.box(-0.12, 0.53, z, 0.05, 1.06, 0.05, STEEL, 0, 'b'); }
        }
        if (up) { for (const h of [0.5, 1.04]) S.beam([-0.12, h, -WIDE / 2], [-0.12, h, WIDE / 2], 0.018, STEEL); const p = L(...out(b, -0.12, -WIDE / 2 - 0.05)), q = L(...out(b, -0.12, WIDE / 2 + 0.05)); BB.fence(p[0], p[1], q[0], q[1], y - 0.2, y + 1.05); } else {
          S.box(-2.6, UNDER - y - 0.05, 0, 0.14, 0.07, 1.5, 0xfff0cf, M.LAMP, 't');
          if (i % 3 === 1) { S.box(-4.45, 0.43, 0, 0.42, 0.05, 1.9, 0x9a7347, M.BOARDS); for (const z of [-0.75, 0.75]) S.box(-4.45, 0.2, z, 0.36, 0.42, 0.06, STEEL); const r = [[-4.66, -0.95], [-4.24, -0.95], [-4.24, 0.95], [-4.66, 0.95]].map(([x, z]) => L(...out(b, x, z))); BB.block(r, y, y + 0.45); }
        }
      }
    });
    // Rail along the back and the ends of the upper deck, open at the stairs.
    S = S0;
    S.at(0, 0, 0);
    const rail = (p: P2, q: P2) => { const l = hypot(q[0] - p[0], q[1] - p[1]); if (l > 0.3) BB.rail(p[0], DECK, p[1], q[0], DECK, q[1], 1.07, 0x4b5559); }, gate = [STAIR.x1 - STAIR.w / 2 - 0.06, STAIR.x1 + STAIR.w / 2 + 0.06];
    for (let i = 0; i + 1 < BACK.length; i++) { const a = BACK[i], b = BACK[i + 1], cut = (x: number): P2 => [x, mix(a[1], b[1], (x - a[0]) / (b[0] - a[0]))]; if (a[0] < gate[0] && b[0] > gate[1]) { rail(L(...a), L(...cut(gate[0]))); rail(L(...cut(gate[1])), L(...b)); } else rail(L(...a), L(...b)); }
    for (const [i, j] of [[0, 0], [FRONT.length - 1, BACK.length - 1]]) rail(L(...FRONT[i]), L(...BACK[j]));
    // The mapped steps up to it.
    { const p = L(STAIR.x0, STAIR.z0), q = L(STAIR.x1, STAIR.z1), y0 = ground(STAIR.x0, STAIR.z0 + 0.4) - 0.02, ux = (q[0] - p[0]) / hypot(q[0] - p[0], q[1] - p[1]), uz = (q[1] - p[1]) / hypot(q[0] - p[0], q[1] - p[1]), w = STAIR.w / 2;
      BB.stairs(p[0], y0, p[1], q[0], DECK, q[1], STAIR.w, 0xb3aea2, M.CONCRETE);
      for (const s of [-1, 1]) { const ox = -uz * w * s, oz = ux * w * s; BB.rail(p[0] + ox, y0, p[1] + oz, q[0] + ox, DECK, q[1] + oz, 1.0, 0x4b5559); S.beam([p[0] + ox, y0 - 0.15, p[1] + oz], [q[0] + ox, DECK - 0.2, q[1] + oz], 0.2, 0x5a6468); }
      for (const f of [0.55, 0.98]) for (const s of [-1, 1]) { const x = mix(p[0], q[0], f) - uz * w * s, z = mix(p[1], q[1], f) + ux * w * s; S.beam([x, 2.6, z], [x, mix(y0, DECK, f) - 0.3, z], 0.12, 0x5a6468); } }

    // Nets on tall poles.
    for (let i = 0; i + 1 < NET.length; i++) {
      const a = NET[i], b = NET[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]), k = max(1, Math.round(l / 15));
      for (let j = 0; j < k; j++) {
        const p: P2 = [mix(a[0], b[0], j / k), mix(a[1], b[1], j / k)], q: P2 = [mix(a[0], b[0], (j + 1) / k), mix(a[1], b[1], (j + 1) / k)], yp = ground(...p), yq = ground(...q), [px, pz] = L(...p), [qx, qz] = L(...q);
        N.quad([px, yp - 0.3, pz], [qx, yq - 0.3, qz], [qx, yq + HIGH, qz], [px, yp + HIGH, pz], 0xffffff);
        S.cyl(px, pz, yp - 1.2, yp + HIGH + 0.3, 0.13, 0.09, 7, 0x39453f); S.beam([px, yp + HIGH, pz], [qx, yq + HIGH, qz], 0.035, 0x39453f);
        BB.fence(px, pz, qx, qz, min(yp, yq) - 1, min(yp, yq) + HIGH);
      }
    }

    // Distance signs left and right, measured from the middle bays, and a pin on every green.
    const [rx, rz] = out(REF, TEE, 0);
    for (const [yards, l, r] of [[50, -38, 30], [100, -31, 21], [150, -23, 13], [200, -20, 9]]) {
      const s = signs.draw(2.3, 1.25, (c, w, h) => { c.fillStyle = '#f7f5ee'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2d5a45'; c.lineWidth = 9; c.strokeRect(5, 5, w - 10, h - 10); letters(c, String(yards), w / 2, h * 0.5, w * 0.84, h * 0.86, '#2d5a45', 850); });
      for (const d of [l, r]) { const f = d * D, x = rx + sin(f) * yards * YARD, z = rz - cos(f) * yards * YARD, y = ground(x, z), a = Math.atan2(-(rz - z), rx - x), [X, Z] = L(x, z); S.at(X, y, Z, a); S.box(-0.05, 1.72, 0, 0.07, 1.33, 2.38, GREEN); for (const q of [-0.8, 0.8]) S.box(-0.05, 0.7, q, 0.09, 2, 0.09, 0x6b5a40); signs.put(s, X + cos(a) * -0.008, y + 1.72, Z - sin(a) * -0.008, a); }
    }
    for (const v of GREENS) { const y = ground(v.x, v.z), [X, Z] = L(v.x, v.z); S.at(X, y, Z, 0.35); S.cyl(0, 0, 0, 2.9, 0.03, 0.022, 6, WHITE); S.quad([0, 2.1, 0.03], [0, 2.25, 0.95], [0, 2.7, 0.95], [0, 2.85, 0.03], v.flag, 0, true); S.cyl(0, 0, 0.01, 0.03, 0.75, 0.75, 16, WHITE); S.cyl(0, 0, 0.02, 0.045, 0.55, 0.55, 16, v.flag); }

    // Names on the south side, over the way in.
    { const s = signs.draw(7.2, 0.44, (c, w, h) => { c.fillStyle = '#2d5a45'; c.fillRect(0, 0, w, h); letters(c, 'DIVERSEY DRIVING RANGE', w / 2, h / 2, w * 0.92, h * 0.78, '#f7f5ee', 800); }), [X, Z] = L(1230.5, -1562.22); signs.put(s, X, 6.52, Z, -PI / 2 - 0.02); }
    const art = signs.mesh(0.25);

    // Balls on the grass.
    const B = new Shape(); B.ball(0, 0, 0, 1, 1, 1, 4, 0xffffff, 255);
    const balls = new Many(B, 130, false), spots: { x: number; y: number; z: number; gone: number }[] = [], ringF = new Float32Array(NET.flat());
    const lay = (i: number, x: number, z: number) => { const y = ground(x, z) + 0.03; spots[i] = { x, y, z, gone: 0 }; balls.put(i, x - MID.x, y, z - MID.z, { s: 0.045 }); };
    const anywhere = (): P2 => { for (;;) { const v = GREENS[Math.floor(rnd() * 5)], near = rnd() < 0.55, a = rnd() * PI * 2, r = 4 + rnd() * 20, x = near ? v.x + cos(a) * r : 1168 + rnd() * 145, z = near ? v.z + sin(a) * r : -1790 + rnd() * 212; if (inRing(ringF, x, z) && z < -1579 - max(0, x - 1250) * 0.4) return [x, z]; } };
    for (let i = 0; i < balls.n; i++) lay(i, ...anywhere());
    let nextBall = 0, turn = 0;
    scatter = (x, _y, z) => { lay(nextBall, x, z); nextBall = (nextBall + 1) % balls.n; };

    const nets = new THREE.Mesh(geometry(N.done()), NETTING), deck = solid(dry);
    nets.renderOrder = 3; deck.material = SWEPT;
    const picker = solid(tractor());
    picker.rotation.order = 'YXZ';
    // Over the field, the deck and the forecourt, into the light of the course. It fades out toward the sides, see EVENING.
    const flood = { x: 1240, z: -1668, a: 0, hx: 80, hz: 137, y0: 0, y1: 34, level: 0, keep: 1, soft: 17, color: 0xeef3ff } as Room;
    const built = BB.built({
      extra: [art, deck, balls.mesh, picker, nets], rooms: [flood],
      update: (dt, dist) => {
        flood.level = 0.34 * U.uNight.value;
        // The picker goes round and round.
        const a = LOOP[cart.i], b = LOOP[(cart.i + 1) % LOOP.length], l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
        cart.hit = max(0, cart.hit - dt);
        cart.f += (dt * (cart.hit > 0.7 ? 0 : 2.3)) / l;
        if (cart.f >= 1) { cart.f -= 1; cart.i = (cart.i + 1) % LOOP.length; }
        if (!cart.hold) { cart.x = mix(a[0], b[0], cart.f); cart.z = mix(a[1], b[1], cart.f); }
        cart.yaw += turnTo(cart.yaw, yawTo(a[0], a[1], b[0], b[1])) * lag(3, dt);
        const y = ground(cart.x, cart.z), fx = -sin(cart.yaw), fz = -cos(cart.yaw), y1 = ground(cart.x + fx, cart.z + fz), shake = sin(U.uTime.value * 31) * 0.006;
        picker.position.set(cart.x - MID.x, y + shake, cart.z - MID.z); picker.rotation.set(0, cart.yaw + PI / 2, Math.atan2(y1 - y, 1));
        if (dist < 200 && g.garage.walking) audio.loop('motor', 0.05 * audio.near(cart.x, cart.z, 60), 0.55); // the scooter uses the same sound
        // What it drives over is gone for a while, then somebody has hit it back.
        for (let k = 0; k < 6; k++) { turn = (turn + 1) % balls.n; const s = spots[turn]; if (s.gone > 0) { s.gone -= dt * (balls.n / 6); if (s.gone <= 0) lay(turn, ...anywhere()); } else if (hypot(s.x - cart.x, s.z - cart.z) < 1.5) { s.gone = 70; balls.hide(turn); } }
      },
      dispose: () => { balls.dispose(); picker.geometry.dispose(); scatter = null; audio.loop('motor', 0, 1); },
    });
    built.root!.userData.cart = cart; // for tests
    return built;
  }
}

/** Small tractor in a cage, with a brush in front that picks up balls. Faces +x. */
function tractor() {
  const S = new Shape(), G = 0x2f7d46, Y = 0xe3b22d, K = 0x26292b;
  S.box(0.55, 0.72, 0, 1.1, 0.42, 0.62, G); S.box(1.12, 0.72, 0, 0.05, 0.34, 0.5, K); for (const s of [-1, 1]) S.box(1.15, 0.8, s * 0.2, 0.03, 0.1, 0.1, 0xfff4d0, M.LAMP);
  S.box(-0.35, 0.6, 0, 0.9, 0.3, 0.7, K); S.box(-0.5, 0.86, 0, 0.42, 0.1, 0.46, K); S.box(-0.74, 1.1, 0, 0.09, 0.42, 0.46, K);
  for (const s of [-1, 1]) { S.wheel(-0.55, 0.48, s * 0.58, 0.48, 0.28, 14, K, Y); S.wheel(0.75, 0.3, s * 0.5, 0.3, 0.2, 12, K, Y); S.box(-0.55, 1.0, s * 0.58, 0.8, 0.05, 0.3, G); }
  // Driver, a plain figure in a cap.
  S.tube([[-0.48, 0.92, 0], [-0.46, 1.38, 0]], [[0.17, 0.12], [0.18, 0.12]], 8, 0x6d7a80); S.ball(-0.44, 1.58, 0, 0.1, 0.12, 0.1, 8, 0x9a6038); S.ball(-0.45, 1.62, 0, 0.112, 0.1, 0.112, 8, Y, 0, 0, 1); S.box(-0.32, 1.63, 0, 0.12, 0.015, 0.14, Y); for (const s of [-1, 1]) { S.beam([-0.45, 1.32, s * 0.2], [-0.12, 1.08, s * 0.14], 0.07, 0x6d7a80); S.beam([-0.42, 0.92, s * 0.1], [0.0, 0.82, s * 0.12], 0.11, 0x3d4650); }
  // The cage.
  const c = (x: number, y: number, z: number) => [x, y, z]; for (const s of [-0.62, 0.62]) { S.beam(c(-0.95, 0.7, s), c(-0.95, 2.05, s), 0.045, Y); S.beam(c(0.2, 0.9, s), c(0.12, 2.05, s), 0.045, Y); S.beam(c(-0.95, 2.05, s), c(0.12, 2.05, s), 0.045, Y); for (let i = 1; i < 6; i++) S.beam(c(-0.95 + i * 0.18, 0.95, s), c(-0.95 + i * 0.18, 2.05, s), 0.012, K); for (const y of [1.25, 1.55, 1.85]) S.beam(c(-0.95, y, s), c(0.15, y, s), 0.012, K); }
  S.box(-0.42, 2.07, 0, 1.14, 0.05, 1.3, Y); for (let i = 0; i < 6; i++) S.beam(c(0.15, 1.05 + i * 0.17, -0.62), c(0.15, 1.05 + i * 0.17, 0.62), 0.012, K);
  // The picker, wider than the tractor.
  for (const z of [-0.95, 0, 0.95]) { S.cylZ(1.75, 0.2, z, 0.2, 0.86, 10, 0x51585c); for (let i = 0; i < 6; i++) S.cylZ(1.75, 0.2, z - 0.35 + i * 0.14, 0.225, 0.02, 10, Y); S.box(1.5, 0.42, z, 0.34, 0.26, 0.86, 0x7a8287); }
  S.beam([1.15, 0.45, 0], [1.75, 0.45, 0], 0.08, K); S.beam([1.55, 0.5, -1.35], [1.55, 0.5, 1.35], 0.07, Y);
  return S;
}
