import * as THREE from 'three';
import { key } from '../../core/input';
import { M, star } from '../../game/art';
import { ANKLE, HIP, type Pose } from '../../game/avatar';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { folk, type Person } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { audio, Boards, clamp, cos, D, Hold, hypot, type Kit, type Play, lag, Many, max, min, mix, PI, seeded, sin, turnTo, type V3, yawTo } from './kit';
import { APART, bag, BOARD, deck, friend, moving, points, STEP, step, strengthTo, toss, type Bag, type Heard } from './toss';

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
/** A pair of boards: middle of the lane and its direction, as in Shape.at. */
interface Lane { id: string; x: number; z: number; a: number; chairs: 1 | -1; art: Draw }

const fill = (c: CanvasRenderingContext2D, col: string, x: number, y: number, w: number, h: number) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
/** Artwork on the boards, back edge at the top. The hole sits at a fifth of the way down. */
const FLAG: Draw = (c, w, h) => { fill(c, '#f7f5ee', 0, 0, w, h); fill(c, '#8fcbe8', w * 0.12, 0, w * 0.17, h); fill(c, '#8fcbe8', w * 0.71, 0, w * 0.17, h); for (let i = 0; i < 4; i++) star(c, w / 2, h * (0.41 + i * 0.155), w * 0.135); };
const BRICKS: Draw = (c, w, h) => { fill(c, '#2f7d4f', 0, 0, w, h); fill(c, '#8a6a1c', w * 0.09, h * 0.045, w * 0.82, h * 0.91); const n = 13; for (let j = 0; j < n; j++) for (let i = -1; i < 4; i++) { const bw = (w * 0.82) / 3, x = w * 0.09 + (i + (j % 2) * 0.5) * bw, y = h * 0.045 + (j * h * 0.91) / n, a = max(x, w * 0.09), b = min(x + bw, w * 0.91); if (b - a > 6) fill(c, ['#eec23a', '#e6b52c', '#f3cd55'][(i * 7 + j * 5 + 20) % 3], a + 2, y + 2, b - a - 4, (h * 0.91) / n - 4); } };
const LINE: Draw = (c, w, h) => { fill(c, '#20262b', 0, 0, w, h); c.lineWidth = w * 0.13; c.lineJoin = 'round'; c.strokeStyle = '#2f7fc1'; c.beginPath(); c.moveTo(w * 0.24, h); c.lineTo(w * 0.24, h * 0.66); c.lineTo(w * 0.74, h * 0.42); c.lineTo(w * 0.74, 0); c.stroke(); c.fillStyle = '#fff'; for (const [x, y] of [[0.24, 0.92], [0.24, 0.76], [0.4, 0.585], [0.6, 0.487], [0.74, 0.34], [0.74, 0.08]]) { c.beginPath(); c.arc(w * x, h * y, w * 0.04, 0, 7); c.fill(); } c.strokeStyle = '#f7f5ee'; c.lineWidth = w * 0.03; c.strokeRect(w * 0.03, w * 0.03, w * 0.94, h - w * 0.06); };
const WEDGE: Draw = (c, w, h) => { fill(c, '#d9b27c', 0, 0, w, h); c.strokeStyle = '#c79d64'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo((i / 26) * w, 0); c.bezierCurveTo((i / 26) * w + 9, h * 0.3, (i / 26) * w - 9, h * 0.7, (i / 26) * w + 3, h); c.stroke(); } for (const [k, col] of [[1, '#24406e'], [0.84, '#f3ead2'], [0.72, '#24406e']] as const) { c.fillStyle = col; c.beginPath(); c.moveTo(w * (0.5 - 0.46 * k), h * 1.0); c.lineTo(w * (0.5 + 0.46 * k), h * 1.0); c.lineTo(w * 0.5, h * (1 - 0.94 * k)); c.fill(); } };
const PIN: Draw = (c, w, h) => { fill(c, '#1f4794', 0, 0, w, h); for (let i = 1; i < 10; i++) fill(c, '#e9edf5', (i / 10) * w - 1.5, 0, 3, h); c.strokeStyle = '#c62f34'; c.lineWidth = w * 0.09; c.strokeRect(w * 0.045, w * 0.045, w * 0.91, h - w * 0.09); c.fillStyle = '#f7f5ee'; c.beginPath(); c.arc(w / 2, h * 0.19, w * 0.25, 0, 7); c.fill(); };

export const LANES: Lane[] = [
  { id: 'beach', x: 1806, z: 275, a: 120 * D, chairs: 1, art: FLAG },
  { id: 'oz', x: 411, z: -102, a: 120 * D, chairs: 1, art: BRICKS },
  { id: 'wicker', x: -2244, z: 1306, a: 90 * D, chairs: 1, art: LINE },
  { id: 'hamlin', x: -2494, z: -1836, a: 165 * D, chairs: -1, art: WEDGE },
  { id: 'gallagher', x: -580, z: -3142, a: 0, chairs: -1, art: PIN },
];
const HALF = APART / 2, SIDE = 0.82, BACK = 0.62, PERIOD = 1.3, RED = 0xd0243a, BLUE = 0x4aa3d6;
const TURNS = 8, GOAL = 21;
/** Dull shirts for the figures, none of them near a skin tone. */
const SHIRTS = [0x5f7d92, 0x64805f, 0x8b8f93, 0x75617c, 0x55686f];
/** The arm swings like a pendulum while the button is held. */
const strength = (t: number) => 0.5 - 0.5 * cos((PI * t) / PERIOD);
const timeOf = (s: number) => (Math.acos(1 - 2 * clamp(s)) * PERIOD) / PI;
const gauss = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * cos(6.2832 * Math.random());

/** Underhand throw. `f` is the angle of the arm: 0 straight down, positive forward. */
function armPose(f: number, k: number): { pose: Pose; hand: V3 } {
  const hand: V3 = [0.03 + 0.5 * sin(f), 1.33 - 0.5 * cos(f), 0.235], go = clamp(f / 1.3);
  return { hand, pose: { hip: [0.05 * go, HIP - 0.03 - 0.05 * k, 0], lean: 0.1 + 0.14 * k + 0.1 * go, twist: -0.14 * k + 0.22 * go, look: 0.05, hands: [hand, [0.12 - 0.2 * go, 0.95, -0.27]], bend: [[-0.6, -0.2, 0.8], [-1, -0.5, -0.4]], feet: [[-0.1 - 0.16 * go, ANKLE + 0.05 * go, 0.11], [0.12 + 0.16 * go, ANKLE, -0.1]], toe: [-0.45 * go, 0] } };
}

export function bags(g: Game, kit: Kit) {
  const W = g.world, P = g.player, S = g.store.data;
  g.games.add({ id: 'bags', name: 'Bags', say: (n) => `a turn worth ${n}`, x: LANES[0].x, z: LANES[0].z });
  /** What stands there now: the bags and the figure that plays along. */
  const live = new Map<string, { many: Many; mate: Person }>();
  for (const l of LANES) {
    const p = (x: number, z: number) => at(l, x, z);
    W.clearing([p(-7.2, -1.9), p(7.2, -1.9), p(7.2, 1.9), p(-7.2, 1.9)], { cars: false });
    g.sites.add({ id: `bags:${l.id}`, x: l.x, z: l.z, r: 120, build: () => build(l) });
  }

  g.each.push(() => {
    if (g.act || !g.input.active || !g.garage.walking || !g.question.root.hidden) return;
    for (const l of LANES) {
      if (Math.abs(l.x - P.x) + Math.abs(l.z - P.z) > 14 || !live.has(l.id)) continue;
      const d = min(...[-1, 1].map((e) => { const [x, z] = at(l, e * (HALF + 0.5), 0); return hypot(P.x - x, P.z - z); }));
      if (d < 2.2) g.prompts.offer({ label: 'Play bags', dist: d, act: () => { void g.ask('Bags', `First to ${GOAL}, ${TURNS} turns at most.`, ['Play a game', 'Just throw']).then((i) => { if (i !== null && !g.act && live.has(l.id)) play(l, i === 0); }); } });
    }
  });

  function build(l: Lane): Built {
    const y0 = W.surface(l.x, l.z).y, B = new Builder(l.x, y0, l.z, l.a), G = B.draw, signs = new Boards(512, 400), rnd = seeded(Math.abs(Math.round(l.x)) + 7), ground = (x: number, z: number) => { const [X, Z] = at(l, x, z); return W.surface(X, Z).y - y0; };
    const art = signs.draw(0.61, 1.2, l.art), PLY = 0xcaa06a, EDGE = 0xb98d58;
    for (const e of [-1, 1]) {
      const y = ground(e * (HALF + 0.6), 0) + 0.005, L = BOARD.len, H = BOARD.half, T = 0.085;
      // Its own frame: +x from the front edge to the back.
      G.at(e * HALF, y, 0, e > 0 ? 0 : PI);
      const q = (u: number, w: number, d = 0): V3 => [u, deck(u) - d, w];
      for (const s of [1, -1]) { const a = [q(0, s * H, T), q(L, s * H, T), q(L, s * H, 0), q(0, s * H, 0)]; if (s > 0) G.quad(a[0], a[1], a[2], a[3], PLY); else G.quad(a[1], a[0], a[3], a[2], PLY); G.beam([L - 0.12, 0, s * (H - 0.05)], [L - 0.12, deck(L - 0.12) - 0.02, s * (H - 0.05)], 0.05, EDGE); }
      G.quad([0, 0, -H], [0, 0, H], [0, deck(0), H], [0, deck(0), -H], PLY); // front
      G.quad(q(L, H, T), q(L, -H, T), q(L, -H), q(L, H), PLY); // back
      G.quad(q(0, -H, T), q(L, -H, T), q(L, H, T), q(0, H, T), 0x7a5a36); // underside
      // Hole: a dark cup under the deck.
      const n = 18, h = BOARD.hole, r = BOARD.hr, ring = (i: number, d: number): V3 => { const a = (i / n) * PI * 2, u = h + cos(a) * r; return [u, deck(u) - d, sin(a) * r]; };
      for (let i = 0; i < n; i++) { G.quad(ring(i, 0.05), ring(i + 1, 0.05), ring(i + 1, 0), ring(i, 0), 0x8a6a42); const c: V3 = [h, deck(h) - 0.045, 0]; G.quad(c, c, ring(i, 0.045), ring(i + 1, 0.045), 0x14110e); G.quad(c, c, ring(i + 1, 0.045), ring(i, 0.045), 0x14110e); }
      // The deck in pieces around the hole, a hair above the plywood.
      const c0 = e > 0 ? 1 : -1, lift = 0.004, put = (pts: [number, number][]) => signs.skew(art, pts.map(([u, w]): V3 => [e * HALF + c0 * u, y + deck(u) + lift, c0 * w]), pts.map(([u, w]) => [(w + H) / (2 * H), u / L]));
      const rect = (a: number, b: number, c: number, d: number) => put([[a, d], [b, d], [b, c], [a, c]]), k = 0.13;
      rect(0, h - k, -H, H); rect(h + k, L, -H, H); rect(h - k, h + k, -H, -k); rect(h - k, h + k, k, H);
      for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, b = ((i + 1) / n) * PI * 2, sq = (t: number): [number, number] => { const m = k / max(Math.abs(cos(t)), Math.abs(sin(t))); return [h + cos(t) * m, sin(t) * m]; }, ci = (t: number): [number, number] => [h + cos(t) * r, sin(t) * r]; put([ci(a), ci(b), sq(b), sq(a)]); }
      B.block(([[0, -H], [L, -H], [L, H], [0, H]] as [number, number][]).map(([u, w]) => [e * HALF + c0 * u, c0 * w]), y - 0.1, y + 0.2);
    }
    // Chairs and a cooler for whoever waits.
    const s = l.chairs;
    [[-0.9, 0], [0.5, 1]].forEach(([x, i]) => { const z = s * 2.75, y = ground(x, z); G.at(x, y, z, s > 0 ? PI / 2 + 0.25 - i * 0.5 : -PI / 2 - 0.25 + i * 0.5); chair(G, [0x3f8f5b, 0x3a7fb8][i]); B.block([[x - 0.27, z - 0.27], [x + 0.27, z - 0.27], [x + 0.27, z + 0.27], [x - 0.27, z + 0.27]], y - 0.1, y + 0.42); });
    { const x = 1.5, z = s * 2.7, y = ground(x, z); G.at(x, y, z, 0.3); G.box(0, 0.17, 0, 0.56, 0.32, 0.34, 0xc9382f); G.box(0, 0.36, 0, 0.58, 0.07, 0.36, 0xf3efe4); G.box(0, 0.40, 0, 0.3, 0.02, 0.05, 0xc9382f); B.block([[x - 0.3, z - 0.2], [x + 0.3, z - 0.2], [x + 0.3, z + 0.2], [x - 0.3, z + 0.2]], y - 0.1, y + 0.4); }
    const many = new Many(bagShape(), 8);
    many.mesh.position.set(0, 0, 0);
    const [mx, mz] = at(l, -(HALF + BACK) - 0.2, -SIDE - 0.15), cold = g.stage.conditions.snow > 0 || g.settings.season === 'winter', mate = kit.people.add({ x: mx, y: W.surface(mx, mz).y, z: mz, yaw: l.a - PI / 2 - 0.4, mode: 'stand', folk: { ...folk(rnd, { cold }), top: SHIRTS[LANES.indexOf(l)] } });
    live.set(l.id, { many, mate });
    for (let i = 0; i < 8; i++) { many.tint(i, i < 4 ? RED : BLUE); rest(l, many, i, 1, i % 4); }
    g.stage.scene.add(many.mesh);
    return B.built({ extra: [signs.mesh(0.3)], update: (_, d) => { mate.hidden = d > 100; }, dispose: () => { live.delete(l.id); kit.people.remove(mate); many.dispose(); } });
  }
  /** A bag in the pile beside the throwing board. `s` is the direction of the throw, `k` its place in the pile. */
  function rest(l: Lane, many: Many, i: number, s: number, k: number) {
    const [x, z] = at(l, -s * (HALF + BACK + 0.02), i < 4 ? SIDE + 0.36 : -SIDE - 0.36);
    many.put(i, x, W.surface(x, z).y + 0.022 + k * 0.032, z, { ry: l.a + k * 0.5 + i });
  }

  function play(l: Lane, versus: boolean) {
    const { many, mate } = live.get(l.id)!, hold = new Hold(kit), set: Bag[] = Array.from({ length: 8 }, (_, i) => bag(i < 4)), side0 = mate.yaw, games = S.counts['how:bags'] ?? 0; // how often it was played before, up to three
    /** s: +1 throws from the first board to the second. */
    let s = 1, phase: 'walk' | 'aim' | 'swing' | 'fly' | 'them' | 'count' | 'over' = 'walk', turn = 1, you = 0, them = 0, thrown: Bag[] = [], first = true, lead = true, loft = 36 * D, power = 0, mark = -1, swing = 0, wait = 0, acc = 0, rest0 = 0, best = 0, called = false, last = -1, watch = 0, note = '', eyes = true, cur: Bag | null = null, tip = kit.how('bags', 'Hold Space to swing back, let go to throw', 'Hold Throw to swing back, let go');
    const me = { x: P.x, z: P.z, yaw: P.yaw, v: 0 }, he = { x: mate.x, z: mate.z, v: 0 };
    const lane = () => (s > 0 ? l.a : l.a + PI) - PI / 2, target = () => { const [x, z] = at(l, s * (HALF + 0.6), 0); return W.surface(x, z).y + 0.005; };
    const spot = (mine: boolean): [number, number] => at(l, -s * (HALF + BACK), (mine ? 1 : -1) * SIDE);
    /** Lane frame of the toss to the world. */
    const place = (b: Bag): V3 => { const [x, z] = at(l, s * (b.u + HALF), s * b.w); return [x, target() + b.y, z]; };
    const heights = () => { const [x, z] = spot(true); return W.surface(x, z).y - target(); };
    const from = (mine: boolean): [number, number, number] => [-(APART + BACK) + 0.42, s * (mine ? 1 : -1) * SIDE + 0.235, 0.93 + heights()];
    const count = (mine: boolean) => points(thrown, mine), left = (mine: boolean) => 4 - thrown.filter((b) => b.mine === mine).length;
    const heard: Heard = (what, f, b) => {
      const [x, , z] = place(b), L = audio.near(x, z, 60);
      if (what === 'wood') { audio.hiss(330, 0.9, 0.5 * min(1, f / 7) * L, 0.09, 0, 0.001); audio.tone(168, 0.28 * min(1, f / 7) * L, 0.11, 'sine', 0, 0.001, 96); audio.hiss(1300, 0.7, 0.05 * L, 0.28, 0.03, 0.02); }
      if (what === 'grass') audio.hiss(620, 0.6, 0.22 * min(1, f / 6) * L, 0.1);
      if (what === 'push') audio.hiss(800, 0.7, 0.08 * L, 0.12);
      if (what === 'hole') { audio.hiss(220, 0.9, 0.4 * L, 0.14); audio.tone(b.mine ? 587 : 392, 0.07 * L, 0.35, 'triangle', 0.05); if (b.mine) { const p = place(b); kit.word('In', p[0], p[1] + 0.45, p[2], 1.3); } }
    };
    const near = (p: { x: number; z: number; v: number }, to: [number, number], v: number, dt: number) => { const dx = to[0] - p.x, dz = to[1] - p.z, d = hypot(dx, dz), m = min(d, v * dt); if (d > 1e-4) { p.x += (dx / d) * m; p.z += (dz / d) * m; } p.v = m / max(dt, 1e-3); return d < 0.05; };
    const fresh = () => { thrown = []; set.forEach((b, i) => { b.at = 'hand'; b.on = false; b.drop = 0; rest(l, many, i, s, i % 4); }); first = lead; mark = last; audio.hiss(600, 0.7, 0.08, 0.12); };
    const next = () => { // whose bag it is
      if (left(true) + (versus ? left(false) : 0) === 0) { phase = 'count'; wait = 0; tally(); return; }
      const mine = !versus || (left(true) && left(false) ? (first ? left(true) >= left(false) : left(true) > left(false)) : left(true) > 0);
      phase = mine ? 'aim' : 'them'; wait = 0; swing = 0; hold.take();
    };
    const record = () => { if (best > (g.games.best('bags') ?? 0) || !called) { called = true; g.games.result('bags', best); } };
    const tally = () => {
      const a = count(true), b = count(false), p = place({ u: 0.7, w: 0, y: 1 } as Bag);
      best = max(best, a);
      if (versus) { const d = a - b; if (d > 0) you += d; else them -= d; if (d) lead = d > 0; note = d > 0 ? `+${d} for you` : d < 0 ? `+${-d} for them` : a ? `${a} each, no points` : 'No points'; kit.word(note, ...p, 1.9); } else { note = `${a} ${a === 1 ? 'point' : 'points'}`; kit.word(note, ...p, 1.6); }
      if (a === 12) { audio.play('fanfare', 0.6); g.hud.say('Four in the hole.', 5); }
      if (a > (g.games.best('bags') ?? 0)) record();
    };
    const ended = () => versus && (you >= GOAL || them >= GOAL || (turn >= TURNS && you !== them));
    const throwIt = (mine: boolean, st: number, dir: number, lo: number) => { const b = set[(mine ? 0 : 4) + thrown.filter((q) => q.mine === mine).length]; thrown.push(b); toss(b, from(mine), clamp(st), dir, lo); cur = b; acc = 0; const [x, z] = spot(mine); audio.hiss(800, 0.6, 0.10 * audio.near(x, z, 40), 0.14, 0, 0.02, 'bandpass', 400); };
    const straight = (mine: boolean) => { const f = from(mine); return Math.atan2(-f[1], BOARD.hole - f[0]); };
    const wind = (): [number, number] => { const [wx, wz] = g.stage.conditions.wind, a = s > 0 ? l.a : l.a + PI; return [wx * cos(a) - wz * sin(a), wx * sin(a) + wz * cos(a)]; };

    const a: Play = {
      title: 'Bags', keys: [], why: g.hud.how('Finish the game first, or leave it with E', 'Finish the game first, or tap Leave'),
      peek: () => ({ phase, turn, you, them, best, loft, thrown: thrown.map((b) => ({ mine: b.mine, at: b.at, u: b.u, w: b.w, on: b.on })) }),
      update: (dt) => {
        const I = g.input;
        const n = count(true), k = thrown.length;
        a.note = tip ? tip : phase === 'over' ? note : versus ? `You ${you}, them ${them}. ${turn > TURNS ? 'Tied, so one more' : `Turn ${turn} of ${TURNS}`}` : `${k ? `${n} ${n === 1 ? 'point' : 'points'} with ${k} ${k === 1 ? 'bag' : 'bags'}` : 'Four bags a turn'}${best ? `, best ${best}` : ''}`;
        a.keys = [key('Space', 'Space', 'Throw'), key('KeyE', 'E', 'Leave'), key('KeyV', 'V', 'View'), ...(g.hud.touch ? [] : [key('KeyA', 'A D', 'Aim'), key('KeyW', 'W S', 'Arc')])];
        if (kit.viewKey()) eyes = !eyes;
        if (I.hit('KeyE')) { I.eat('KeyE'); if (best) record(); kit.stop(); return; }
        const aiming = phase === 'aim' || phase === 'swing';
        if (phase !== 'walk') { kit.aim(dt, lane(), 11 * D, 0.2); P.pitch = clamp(P.pitch, -0.4, 0.3); }
        if (phase === 'aim' && !hold.on) loft = clamp(loft + kit.lean() * 24 * D * dt, 27 * D, 54 * D);

        if (phase === 'walk') {
          const p = near(me, spot(true), 3.3, dt), q = !versus || near(he, spot(false), 3.2, dt);
          if (hypot(me.x - spot(true)[0], me.z - spot(true)[1]) < 2.5 || p) P.yaw += turnTo(P.yaw, lane()) * lag(5, dt); else P.yaw += turnTo(P.yaw, yawTo(me.x, me.z, ...spot(true))) * lag(4, dt);
          if (p && q && Math.abs(turnTo(P.yaw, lane())) < 0.12) { P.yaw = lane() - straight(true); P.pitch = -0.02; fresh(); next(); }
        } else if (phase === 'aim') {
          const e = hold.step(dt);
          power = hold.on ? strength(hold.t) : 0;
          if (e === 'up') { power = strength(hold.take()); last = mark = power; phase = 'swing'; swing = 0; tip = ''; }
        } else if (phase === 'swing') {
          swing += dt;
          if (swing > 0.15) { throwIt(true, power + gauss() * 0.006, -turnTo(lane(), P.yaw) + gauss() * 0.12 * D, loft + gauss() * 0.6 * D); phase = 'fly'; wait = rest0 = 0; }
        } else if (phase === 'them') {
          const was = wait; wait += dt; swing = clamp(wait / 1.15);
          if (was < 0.68 && wait >= 0.68) {
            const off = friend(them - you, games), f = from(false), lo = 36 * D, t = timeOf(strengthTo(BOARD.hole - 0.42, f, lo)) + gauss() * off.t;
            throwIt(false, strength(clamp(t, 0, 2 * PERIOD)), straight(false) + gauss() * off.d, lo + gauss() * D);
          }
          if (wait > 1.15 && !thrown.some(moving)) next();
        } else if (phase === 'fly') { swing += dt; wait += dt; if (!thrown.some(moving) && (rest0 += dt) > 0.35) next(); } else if (phase === 'count') {
          if ((wait += dt) > (versus ? 1.7 : 1.3)) {
            if (ended()) { phase = 'over'; wait = 0; record(); note = you > them ? `You win, ${you} to ${them}` : `They win, ${them} to ${you}`; g.hud.say(`${note}. ${best ? `Best turn ${best}.` : ''}`, 6); audio.play(you > them ? 'cheer' : 'clap', 0.5); mate.mode = you > them ? 'clap' : 'cheer'; } else { turn++; s = -s; phase = 'walk'; cur = null; }
          }
        } else if ((wait += dt) > 2.6) { kit.stop(true); return; }

        if (thrown.some(moving) && wait > 8) for (const q of thrown) if (moving(q)) q.at = 'still'; // never wait for a bag that does not settle
        if (thrown.some(moving)) { acc += dt; const w = wind(); while (acc >= STEP) { acc -= STEP; step(thrown, w, heard); } }
        // Show every bag where it is: in the pile, in a hand, or where it was thrown.
        const pile = [0, 0];
        set.forEach((b, i) => {
          const mine = i < 4;
          if (thrown.includes(b)) { const p = place(b), t = b.at === 'board' || (b.at === 'still' && b.on), under = b.at === 'in', lift = t ? stack(b) : 0; many.put(i, p[0], (under ? target() + 0.03 : p[1] + 0.018 - b.drop) + lift, p[2], { ry: (s > 0 ? l.a : l.a + PI) - b.a, rz: 0, quat: t ? tilt(s > 0 ? l.a : l.a + PI, b.a) : undefined, sy: b.at === 'air' ? 1.25 : 1 }); return; }
          const k = pile[mine ? 0 : 1]++, inHand = k === 0 && phase !== 'walk' && phase !== 'count' && phase !== 'over' && (mine ? aiming : versus && phase === 'them' && wait < 0.68);
          if (inHand) { const h = mine ? hand() : their(); many.put(i, h[0], h[1] - 0.045, h[2], { ry: l.a, sy: 1.4 }); } else if (phase !== 'walk' && phase !== 'count') rest(l, many, i, s, k);
        });
        const [px, pz] = [me.x, me.z];
        kit.feet(px, pz);
        mate.speed = phase === 'walk' && he.v > 0.5 ? he.v : phase === 'them' ? swing : 0;
        mate.mode = phase === 'over' ? mate.mode : phase === 'walk' && he.v > 0.5 ? 'walk' : phase === 'them' && wait < 1.3 ? 'toss' : 'stand';
        if (versus) { mate.x = he.x; mate.z = he.z; mate.y = W.surface(he.x, he.z).y; mate.yaw += turnTo(mate.yaw, phase === 'walk' && he.v > 0.5 ? yawTo(he.x, he.z, ...spot(false)) : lane() - straight(false)) * lag(8, dt); }
        // A short piece of the arc shows direction and height, not how far it will go.
        if (phase === 'aim') { const [hx, hy, hz] = start(), v = 8.9; kit.line((k) => { const t = 0.02 + k * 0.27, h = v * cos(loft) * t; return [hx - sin(P.yaw) * h, hy + v * sin(loft) * t - 4.9 * t * t, hz - cos(P.yaw) * h]; }, 11, power, mark, 0.024); } else kit.noLine();
      },
      view: (dt, cam) => {
        const looking = (phase === 'fly' && swing > 0.2) || (phase === 'them' && wait > 0.75) || phase === 'count' ? 1 : 0;
        watch += (looking - watch) * lag(looking ? 4.2 : 5, dt);
        const zoom = mix(phase === 'walk' ? 0 : -0.36, -0.66, watch);
        g.stage.zoom += (zoom * g.settings.fov - g.stage.zoom) * lag(7, dt); g.stage.lens();
        const y = W.surface(me.x, me.z).y, first = !eyes;
        kit.behind(dt, cam, [me.x, y, me.z], P.yaw, P.pitch, first ? 0.02 : mix(3.3, 0.45, watch), first ? 0 : -mix(0.95, 0.5, watch) * s, first ? 1.62 : 1.72, first ? 30 : 9);
        const b = cur && thrown.includes(cur) ? place(cur) : place({ u: 0.6, w: 0, y: 0.2 } as Bag), c = cam.position, q = place({ u: 0.55, w: 0, y: 0.25 } as Bag), f = 0.35, X = mix(q[0], b[0], f), Y = mix(q[1], b[1], f), Z = mix(q[2], b[2], f);
        cam.rotation.set(mix(P.pitch - 0.05, Math.atan2(Y - c.y, hypot(X - c.x, Z - c.z)), watch), P.yaw + turnTo(P.yaw, yawTo(c.x, c.z, X, Z)) * watch, 0);
        return true;
      },
      pose: (dt) => {
        const A = g.avatar, y = W.surface(me.x, me.z).y;
        A.root.visible = eyes;
        if (phase === 'walk' && me.v > 0.5) { me.yaw += turnTo(me.yaw, yawTo(me.x, me.z, ...spot(true))) * lag(10, dt); A.root.position.set(me.x, y, me.z); A.root.rotation.set(0, me.yaw + PI / 2, 0); A.update(dt, 'stand', me.v); return; }
        me.yaw = P.yaw;
        kit.figure(dt, me.x, y, me.z, me.yaw, armPose(angle(), hold.on ? power : 0).pose);
      },
    };
    const angle = () => (phase === 'aim' ? (hold.on ? 0.55 - 1.75 * power : 0.55) : phase === 'swing' ? mix(0.55 - 1.75 * power, 1.0, clamp(swing / 0.15)) : phase === 'fly' ? 1.0 + 0.65 * sin(clamp((swing - 0.15) / 0.25) * PI / 2) - 1.4 * clamp((swing - 0.7) / 0.5) : 0.15);
    const hand = (): V3 => kit.near(me.x, W.surface(me.x, me.z).y, me.z, P.yaw, armPose(angle(), power).hand);
    const start = (): V3 => { const f = from(true), [x, z] = at(l, s * (f[0] + HALF), s * f[1]); return [x, target() + f[2], z]; };
    const their = (): V3 => { const k = clamp(swing / 0.48), r = clamp((swing - 0.5) / 0.2), sh = mix(mix(0.55, -0.95, k), 1.45, r); return kit.near(mate.x, mate.y, mate.z, mate.yaw, [0.54 * sin(sh) + 0.02, 1.385 - 0.54 * cos(sh), 0.22]); };
    /** How high a bag lies on others that came before it. */
    const stack = (b: Bag) => { let n = 0; for (const o of thrown) { if (o === b) break; if (o.on && hypot(o.u - b.u, o.w - b.w) < 0.1) n++; } return n * 0.026; };
    const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), SLOPE = Math.atan((BOARD.high - BOARD.low) / BOARD.len);
    const tilt = (h: number, spin: number) => Q.setFromEuler(E.set(0, h, SLOPE, 'YXZ')).multiply(Q2.setFromEuler(E.set(0, -spin, 0, 'YXZ')));

    if (!versus) { const [x, z] = at(l, 1.6 * (l.chairs > 0 ? -1 : 1), l.chairs * -2.6); mate.x = x; mate.z = z; mate.y = W.surface(x, z).y; mate.yaw = yawTo(x, z, l.x, l.z); }
    P.pitch = -0.05;
    kit.start(a, () => {
      set.forEach((_, i) => { if (live.has(l.id)) rest(l, many, i, 1, i % 4); });
      const [x, z] = at(l, -(HALF + BACK) - 0.2, -SIDE - 0.15);
      Object.assign(mate, { x, z, y: W.surface(x, z).y, yaw: side0, mode: 'stand', speed: 0 });
      P.pitch = 0;
    });
  }
}

/** Lane frame (x along it, z to the right) to the world. */
const at = (l: { x: number; z: number; a: number }, x: number, z: number): [number, number] => { const c = cos(l.a), s = sin(l.a); return [l.x + x * c + z * s, l.z - x * s + z * c]; };

/** A square bag of corn, slightly puffed. Its colour shows a little at night, like the boards. */
function bagShape() {
  const S = new Shape(), n = 4, r = 0.077, y = (x: number, z: number) => 0.0165 * (1 - (x / r) ** 4) ** 0.5 * (1 - (z / r) ** 4) ** 0.5 + 0.002;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const s of [1, -1]) {
    const f = (k: number) => clamp(-1 + (2 * k) / n, -0.999, 0.999) * r, a = f(i), b = f(i + 1), c = f(j), d = f(j + 1), p = (x: number, z: number): V3 => [x, s * y(x, z), z];
    if (s > 0) S.quad(p(a, d), p(b, d), p(b, c), p(a, c), 0xffffff, 128); else S.quad(p(a, c), p(b, c), p(b, d), p(a, d), 0xffffff, 128);
  }
  return S;
}

/** Folding lawn chair, facing +x. */
function chair(S: Shape, color: number) {
  const A = 0xc8ccce;
  for (const s of [-1, 1]) { const z = s * 0.26; S.beam([-0.22, 0.0, z], [0.24, 0.42, z], 0.025, A); S.beam([0.24, 0.0, z], [-0.2, 0.42, z], 0.025, A); S.beam([-0.2, 0.42, z], [-0.38, 0.92, z], 0.025, A); S.beam([-0.27, 0.62, z], [0.24, 0.62, z], 0.03, A); S.beam([0.24, 0.42, z], [0.24, 0.62, z], 0.022, A); }
  for (let i = 0; i < 6; i++) { const x = -0.17 + i * 0.075; S.box(x, 0.415, 0, 0.055, 0.008, 0.5, i % 2 ? 0xf3efe4 : color, M.FABRIC); const f = i / 5, h = 0.47 + f * 0.42, k = -0.218 - f * 0.151; S.quad([k + 0.006, h - 0.03, 0.25], [k + 0.006, h - 0.03, -0.25], [k - 0.014, h + 0.028, -0.25], [k - 0.014, h + 0.028, 0.25], i % 2 ? 0xf3efe4 : color, M.FABRIC, true); }
}
