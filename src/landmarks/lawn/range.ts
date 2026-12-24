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
import { card, judge } from '../../ui/card';
import { at as at_, GATES } from '../wrigley/plan';
import { Bag, CLUBS, fly, mild, YARD, type Field, type Shot } from './drive';
import { golf as sound } from './golfsounds';
import { audio, Boards, clamp, cos, D, hypot, type Kit, type Play, lag, letters, Many, max, min, mix, PI, seeded, sin, SWEPT, turnTo, type V3, yawTo } from './kit';
import { Flags, pins, teeOf } from './pins';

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
const TEE = -0.95;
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
  W.clearing(NET, { furniture: false, cars: false }); // no trees inside the nets
  // The front of the deck stands on the slim posts between the bays, not on a column every few metres that would be in front of somebody's ball.
  W.clearing([...FRONT.map(([x, z]): P2 => [x, z - 1.2]), ...[...FRONT].reverse().map(([x, z]): P2 => [x, z + 1.6])], { trees: false, furniture: false, cars: false, posts: true });
  const at = { x: 1239.4, z: -1553, look: [1217, -1567.5] as [number, number] };
  g.games.add({ id: 'drive', name: 'Long drive', say: (n) => `${n} yards`, medals: [215, 240, 252], top: 258, ...at }, { id: 'pins', name: 'Ten balls at the flags', say: (n) => `${n} of 100`, medals: [40, 65, 85], top: 95, ...at, spots: [{ name: 'Diversey, upper tier', ...at }, { name: 'Wrigley Field, upper deck', x: GATES.main.x, z: GATES.main.z, look: at_(26.5, 0) }] });
  g.sites.add({ id: 'range', x: 1262, z: -1598, r: 260, build });
  // One arrives at the foot of the stairs. Until the first ball, say where the bays are.
  const go = g.goTo.bind(g); let sent = false;
  g.goTo = (x, z, o = {}) => { go(x, z, o); sent = x === at.x && z === at.z; };
  g.each.push(() => { if (!sent || !g.settled) return; sent = false; if (g.store.data.best.drive === undefined && g.store.data.best.pins === undefined) g.hud.say('The tees are up the stairs, on the upper tier', 6); });

  const ringNet = new Float32Array(NET.flat());
  const field = (): Field => ({
    ground: (x, z) => W.surface(x, z).y + W.snow(x, z), wind: [0, 0], touch: bump, // balls lie on the snow
    net: (x0, z0, x1, z1, y) => inRing(ringNet, x0, z0) && !inRing(ringNet, x1, z1) && z1 < -1572 && y < W.surface(x1, z1).y + HIGH,
  });

  g.each.push(() => {
    if (g.act || !g.input.active || !g.garage.walking || Math.abs(P.x - 1256) > 60 || Math.abs(P.z + 1578) > 26 || !g.sites.live.has('range')) return;
    const up = P.y > UNDER - 0.3, floor = up ? DECK : FLOOR;
    if (Math.abs(P.y - floor) > 0.7) return;
    let best: [number, Bay] | null = null;
    for (const b of BAYS) { const [x, z] = out(b, TEE - 0.4, -0.35), d = hypot(P.x - x, P.z - z); if (d < 1.95 && (!best || d < best[0])) best = [d, b]; }
    if (best) { const b = best[1]; g.prompts.offer(up ? { label: 'Ten balls at the flags', dist: best[0], act: () => flagged(b) } : { label: 'Long drive, five balls', dist: best[0], act: () => long(b) }); }
  });

  /** Upstairs nothing is in the way of the view. */
  function flagged(b: Bay) {
    const [x, z] = out(b, TEE, 0), level = W.surface(GREENS[1].x, GREENS[1].z).y;
    pins(g, kit, { name: 'Diversey, upper tier', tee: [x, DECK + 0.075, z], floor: DECK, drop: DECK - level, pins: GREENS.map((q) => ({ x: q.x, y: W.surface(q.x, q.z).y, z: q.z })), flags, field: { ...field(), touch: (s) => { bump(s); } } });
  }

  /** Five drives as far as they go. No wind, and the net at the end of the field does not count: everybody gets the same. */
  function long(b: Bay) {
    const T = teeOf(g, kit), sw = T.swing, [x, z] = out(b, TEE, 0), tee: V3 = [x, FLOOR + 0.075, z], mid = b.a - PI / 2, level = W.surface(GREENS[1].x, GREENS[1].z).y, F = field(), flat: Field = { ground: () => level, wind: [0, 0] }, HOW = ['Hold Space, let go at the top, tap when the ring closes', 'Hold Swing, let go at the top, tap when the ring is closed'] as const;
    let phase: 'aim' | 'fly' | 'told' | 'card' = 'aim', left = 5, longest = 0, yards = 0, clock = 0, wait = 0, cut = false, jump = true, landed = false, tip = kit.how('swing', ...HOW), spot: V3 = [x, level, z];
    const got: number[] = [];
    sw.bag = new Bag(FLOOR - level); P.yaw = mid; P.pitch = 0;
    kit.room((u, w, y) => (Math.abs(y - FLOOR) > 2 ? 9 : hypot(u - x, w - z) - 1.3));
    const next = () => { phase = 'aim'; clock = 0; cut = landed = false; jump = true; sw.ready(); T.trail.clear(); };
    const far = (s: { x: number; z: number }) => Math.round(hypot(s.x - tee[0], s.z - tee[2]) / YARD);
    const end = () => {
      phase = 'card'; wait = 0; T.words.clear();
      const r = judge(g, 'drive', longest); if (r.record) sound.best();
      card(g).show({ title: 'Long drive', big: String(longest), unit: 'yards', ...r, facts: got.map((n, i): [string, string] => [`Ball ${i + 1}`, `${n} yards`]).filter(([, v]) => !v.startsWith('0')).sort((p, q) => parseInt(q[1]) - parseInt(p[1])).slice(0, 3) }, Infinity);
    };
    const count = () => {
      const s = fly(sw.shot!, F); phase = 'told'; wait = 0; left--; got.push(yards); longest = max(longest, yards); landed = false;
      T.words.at(0, `${yards} yards`, s.x, s.y + 1, s.z, 1.2, 34); scatter?.(s.x, s.y, s.z);
      if (yards >= longest) audio.play('ching', 0.6);
    };
    const a: Play = {
      title: 'Long drive', keys: [], game: 'drive', music: 'game', why: g.hud.how('Finish the five balls first, or leave with E', 'Finish the five balls first, or tap Leave'),
      peek: () => ({ game: 'drive', phase, left, longest, yards, club: CLUBS[sw.club].id, full: sw.full, swing: sw.phase, e: sw.e, clock, cut, x: sw.shot?.x, y: sw.shot?.y, z: sw.shot?.z, state: sw.shot?.state ?? 'tee', net: !!sw.shot?.net, yaw: mid }),
      update: (dt) => {
        const I = g.input;
        a.note = phase === 'card' ? '' : tip || (phase === 'aim' ? `Ball ${6 - left} of 5${longest ? `, longest ${longest} yards` : ''}` : phase === 'told' ? `${sw.word}. ${yards} yards` : sw.word);
        a.keys = phase === 'card' ? [key('Space', 'Space', 'Again'), key('KeyE', 'E', 'Leave')] : [key('Space', 'Space', phase === 'aim' ? 'Swing' : 'Next'), key('KeyE', 'E', 'Leave'), ...(phase === 'aim' ? [key('KeyV', 'V', 'View')] : []), ...(g.hud.touch ? [] : [key('KeyA', 'A D', 'Aim')])];
        if (kit.viewKey()) T.view();
        if (I.hit('KeyE') && (phase !== 'card' || wait > 0.25)) { I.eat('KeyE'); kit.stop(phase === 'card'); return; }
        if (phase === 'card') { wait += dt; if (I.hit('Space')) { I.eat('Space'); if (wait > 0.6) { kit.stop(true); long(b); } } return; }
        if (phase === 'aim' && sw.phase !== 'gone') kit.aim(dt, mid, 0.35, 0.4);
        if (phase === 'aim' || (phase === 'fly' && sw.phase === 'gone')) {
          const e = sw.update(dt, tee, P.yaw, F);
          if (e === 'hit') { phase = 'fly'; clock = 0; tip = ''; }
          if (e === 'off' && !tip) tip = g.hud.how(...HOW);
        }
        if (phase === 'fly') {
          clock += dt;
          const s = sw.shot!;
          if (!cut && clock > 1.5 && !sw.open) {
            // What counts is where it would end in still air on an empty field. The eye waits where the real one comes down.
            const c = fly({ ...s, net: false, land: null }, flat), r = fly({ ...s, land: null }, F, 12);
            yards = far(c); cut = jump = true; spot = [r.land?.[0] ?? r.x, level, r.land?.[1] ?? r.z]; sw.skip(max(0, (r.down || r.t) - 2 - s.t), F); T.trail.clear();
          }
          if ((s.land || s.net) && !landed) { landed = true; if (s.net) sound.net(0.7); else sound.land(cut ? 0.9 : 0.3); }
          if (s.state === 'rest' || clock > 5.1 || (clock > 0.35 && I.hit('Space') && !sw.open)) { const hurry = I.hit('Space'); I.eat('Space'); if (!cut) { yards = far(fly({ ...s, net: false, land: null }, flat)); const r = fly({ ...s, land: null }, F, 12); spot = [r.x, level, r.z]; cut = jump = true; } count(); if (hurry) wait = 0.35; }
        } else if (phase === 'told') { if ((wait += dt) > 0.9 || (wait > 0.12 && I.hit('Space'))) { I.eat('Space'); if (left > 0) next(); else end(); } }
        const [fx, fz] = sw.stance(x, z, P.yaw); kit.feet(fx, fz, FLOOR);
        sw.signs(dt, x, FLOOR + 0.045, z, P.yaw); T.words.update(dt); T.draw(tee, phase === 'aim' ? null : sw.shot, true);
      },
      view: (dt, cam) => { const c = jump; jump = false; if (cut && sw.shot) T.beside(dt, cam, spot, tee, sw.shot, c, [1236, -1690]); else T.behind(dt, cam, tee, P.yaw, phase === 'aim' ? null : sw.shot, c, 5.2); return true; },
      pose: (dt) => { g.avatar.root.visible = true; const [fx, fz] = sw.stance(x, z, P.yaw), s = sw.shot; sw.body(dt, fx, FLOOR, fz, P.yaw, tee, s ? [PI / 2 + turnTo(P.yaw, yawTo(x, z, s.x, s.z)), -clamp(Math.atan2(s.y - tee[1] - 1.4, hypot(s.x - x, s.z - z)), -0.2, 0.6)] : [PI / 2, 0], phase === 'told' && yards >= 250 ? 'yes' : 'swing'); },
    };
    sw.take(4); next();
    kit.start(a, () => { T.end(); card(g).close(); P.pitch = 0; g.games.keep('drive', longest); });
  }
  /** The ball picker is a large, slow target. */
  function bump(q: Shot) {
    if (hypot(q.x - cart.x, q.z - cart.z) > 1.5 || q.y > W.surface(cart.x, cart.z).y + 2.3) return;
    const L = 0.35 + 0.65 * audio.near(q.x, q.z, 260);
    audio.tone(410, 0.2 * L, 0.3, 'triangle', 0, 0.001, 380); audio.tone(1130, 0.1 * L, 0.2, 'sine', 0, 0.001); audio.hiss(1700, 1.2, 0.3 * L, 0.05, 0, 0.001);
    q.vx *= -0.2; q.vz *= -0.2; q.vy = 2.5; q.spin = 0; q.x += q.vx * 0.1; q.z += q.vz * 0.1; cart.hit = 1.5;
    kit.word('Clank', q.x, q.y + 1.4, q.z, 1.8);
    if (!S.counts.clank) { S.counts.clank = 1; g.store.touch(); g.progress.gain(15, 'Hit the ball picker'); }
  }
  /** The five flags, while the field is built. */
  let flags: Flags | null = null;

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
        // The mats are swept, upstairs too.
        S = dry; at(b, y);
        S.box(TEE - 0.15, 0.02, -0.25, 1.5, 0.04, 2.3, 0x2f7a50, M.FABRIC, 'b'); S.box(TEE, 0.042, 0.02, 0.06, 0.02, 0.5, 0x1f2724, 0, 'b'); S.cyl(TEE, 0, 0.04, 0.072, 0.008, 0.012, 5, 0xe88a3a);
        if (up ? i % 2 === 0 : true) { const x = TEE - 0.55, z = 1.12; S.cyl(x, z, 0, 0.24, 0.13, 0.16, 8, 0xd8a92c); S.ball(x, 0.235, z, 0.145, 0.045, 0.145, 6, 0xe9e9e2, 0, 0, 1); for (const k of [0.6, 3.4]) S.ball(x + cos(k) * 0.065, 0.268, z + sin(k) * 0.065, 0.04, 0.04, 0.04, 4, 0xfbfbf6); }
        S = up ? S0 : dry; at(b, y);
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
    flags = new Flags(GREENS.map((v) => ({ x: v.x, y: ground(v.x, v.z), z: v.z, color: v.flag })), MID.x, MID.z);
    const blow = flags;

    // Names on the south side, over the way in.
    { const s = signs.draw(7.2, 0.44, (c, w, h) => { c.fillStyle = '#2d5a45'; c.fillRect(0, 0, w, h); letters(c, 'DIVERSEY DRIVING RANGE', w / 2, h / 2, w * 0.92, h * 0.78, '#f7f5ee', 800); }), [X, Z] = L(1230.5, -1562.22); signs.put(s, X, 6.52, Z, -PI / 2 - 0.02); }
    const art = signs.mesh(0.8);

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
      extra: [art, deck, balls.mesh, picker, nets, blow.mesh], rooms: [flood],
      update: (dt, dist) => {
        flood.level = 0.34 * U.uNight.value;
        blow.update(dt, mild(g.stage.conditions.wind));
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
      dispose: () => { balls.dispose(); picker.geometry.dispose(); scatter = null; if (flags === blow) flags = null; audio.loop('motor', 0, 1); },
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
