import * as THREE from 'three';
import { key } from '../../core/input';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { WEAR, type Person } from '../../render/people';
import { U } from '../../render/materials';
import { card, judge } from '../../ui/card';
import type { Fleet } from '../trains/fleet';
import { BagSet, patternOf, PATTERNS } from './bagart';
import { audio, clamp, cos, D, Hold, hypot, type Kit, type Play, lag, max, min, mix, PI, sin, turnTo, type V3, yawTo } from './kit';
import { at, buildLane, footing, HALF, home, into, LANES, seat, type Lane } from './lanes';
import { Marks } from './marks';
import { CATCH, FLIP, thrower, UP } from './moves';
import { Sight } from './sight';
import { Thrower } from './thrower';
import { against, APART, bag, BOARD, deck, HAND, hangs, inGold, K, LADDER, moving, plan, points, ringAt, RING, type Rows, seek, settle, shake, slippery, STEP, step, throwTo, type Bag, type Heard, type Shot } from './toss';
import { Poise } from '../courts/rooted';

const TURNS = 8, GOAL = 21, MOST = 12, SPREAD = 0.42;
/** Seconds a whole run of the ring takes; after that it starts again. */
const ROUND = RING.t0 + (2 * (RING.to - RING.from)) / RING.v + RING.rest;
/** The other arm goes back as soon as a bag has landed, and comes through this long after it has come to rest. It takes at least DRAW to go back. */
const PAUSE = 0.35, DRAW = 0.4;
/** Where the feet of a thrower are in the frame of the toss, and how far they turn toward the board: so that the bag leaves the hand of the figure where the toss begins. */
const STAND = (mine: boolean) => { const [u, w] = HAND(mine), turn = Math.atan2(w * 0.86, -u), c = cos(turn), s = sin(turn); return { u: u - 0.86 * c - 0.175 * s, w: w - 0.175 * c + 0.86 * s, turn }; };
const ME = STAND(true), THEY = STAND(false);
const gauss = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * cos(6.2832 * Math.random());
/** Best five turns in a row out of all that were played, or all of them while there are fewer. */
export const five = (turns: number[]) => { let best = 0; for (let i = 0; i < turns.length; i++) best = max(best, turns.slice(i, i + 5).reduce((a, b) => a + b, 0)); return best; };

interface Here { l: Lane; many: BagSet; mate: Person | null; busy: boolean; end: number; t: number; tremble: (y: number) => void; they: Thrower | null }

export function bags(g: Game, kit: Kit) {
  const W = g.world, P = g.player, S = () => g.store.data, sight = new Sight(g.hud.root), live = new Map<string, Here>(), won = (l: Lane) => !!S().counts[`bags:won:${l.id}`], beaten = () => LANES.filter(won).length;
  const around = (l: Lane) => !l.last || LANES.every((o) => o.last || won(o)) || won(l);
  const spots = LANES.map((l) => { const [x, z] = at(l, -(HALF + 2.3), 1.1); return { name: l.name, x, z, look: [l.x, l.z] as [number, number] }; });
  // Games and rounds from before there were five turns to count.
  { const c = S().counts; if (c['rounds:bags'] && c['rounds:bags5'] === undefined) c['rounds:bags5'] = c['rounds:bags']; }
  g.games.add({ id: 'bags5', name: 'Bags', say: (n) => `${n} in five turns`, x: spots[0].x, z: spots[0].z, look: spots[0].look, spots, medals: [24, 38, 48], top: 56, also: () => (S().best.bags ? `best turn ${S().best.bags}` : '') });
  g.quests.add({ id: 'bags-all', name: 'Nine sets of bags', what: 'Beat the regulars at bags, one in every place where there are boards. Whoever loses hands over their bags.', xp: 400, x: spots[0].x, z: spots[0].z, look: spots[0].look, steps: ['Beat the regulars at bags, one in every place where there are boards.', 'Eight are beaten. Somebody is waiting at the boards in Walsh Park.'], count: () => `${beaten()} of ${LANES.length}` });

  for (const l of LANES) {
    const p = (x: number, z: number) => at(l, x, z);
    W.clearing([p(-8.4, -2.7), p(8.4, -2.7), p(8.4, 2.7), p(-8.4, 2.7)], { cars: false });
    g.sites.add({ id: `bags:${l.id}`, x: l.x, z: l.z, r: 120, build: () => build(l) });
  }

  g.each.push(() => {
    if (g.act || !g.input.active || !g.garage.walking || !g.question.root.hidden) return;
    for (const l of LANES) {
      const here = Math.abs(l.x - P.x) + Math.abs(l.z - P.z) > 14 ? null : live.get(l.id);
      if (!here) continue;
      const d = min(...[-1, 1].map((e) => { const [x, z] = at(l, e * (HALF + 0.5), 0); return hypot(P.x - x, P.z - z); }));
      if (d < 2.2) g.prompts.offer({ label: here.mate ? `Play bags with ${l.who.name}` : 'Throw some bags', dist: d, act: () => ask(l) });
    }
  });
  const ask = (l: Lane) => {
    const w = l.who;
    if (!live.get(l.id)?.mate) { play(l, false); return; }
    void g.ask(w.name, `${w.job[0].toUpperCase()}${w.job.slice(1)}. First to ${GOAL}, ${TURNS} turns at most.`, ['Play a game', 'Twenty bags alone']).then((i) => { if (i !== null && !g.act && live.has(l.id)) play(l, i === 0); });
  };

  // ------------------------------------------------------------ the lane --
  function build(l: Lane): Built {
    const wood = buildLane(g, l), many = new BagSet(8), cold = g.stage.conditions.snow > 0 || g.settings.season === 'winter', w = l.who, look = cold ? { ...w.folk, top: w.coat!, wear: ((w.folk.wear & ~WEAR.skirt & ~WEAR.apron & ~WEAR.cap & ~WEAR.vest) | WEAR.coat | WEAR.beanie) } : w.folk;
    const here: Here = { l, many, mate: null, busy: false, end: 1, t: Math.random() * 6, tremble: wood.tremble, they: null };
    live.set(l.id, here);
    const flip = { motion: FLIP, t: 0 }, eye = { x: 0, y: 0, z: 0 };
    const arrive = () => { const [x, z] = home(l, 1); here.mate = kit.people.add({ x, y: W.surface(x, z).y, z, yaw: l.a - PI / 2, mode: 'stand', folk: look, scale: w.scale ?? 1, move: flip }); here.mate.holds = [new THREE.Object3D(), new THREE.Object3D()]; here.they = new Thrower(thrower(w.drop, w.swing)); };
    if (around(l)) arrive();
    dress(here, 0); idle(here);
    g.stage.scene.add(many.mesh);
    return { ...wood, update: (dt, d) => {
      wood.update?.(dt, d);
      const m = here.mate;
      if (!m) { if (around(l) && !here.busy && d > 25) arrive(); return; }
      m.hidden = d > 100;
      if (here.busy || !dt) return;
      // Between games: weighs a bag, throws it up a little, looks at whoever comes close.
      here.t = (here.t + dt) % FLIP.length; flip.t = here.t; m.move = flip;
      const near = hypot(P.x - m.x, P.z - m.z), to = l.a - PI / 2 + (here.end < 0 ? PI : 0);
      m.look = near < 5 ? Object.assign(eye, { x: P.x, y: P.y + 1.55, z: P.z }) : null;
      m.yaw += turnTo(m.yaw, near < 3.2 ? to + clamp(turnTo(to, yawTo(m.x, m.z, P.x, P.z)), -0.9, 0.9) : to) * lag(4, dt);
      if (d < 60) flipped(here);
    }, dispose: () => { live.delete(l.id); if (here.mate) kit.people.remove(here.mate); many.dispose(); wood.dispose?.(); } };
  }
  /** Which pattern everybody's bags have. The player never throws the same as the other one. */
  const mineNow = () => { const p = PATTERNS[S().counts['bags:set'] ?? 0]; return p && (p.id === 'red' || S().counts[`bags:won:${p.id}`]) ? patternOf(p.id) : 0; };
  function dress(h: Here, mine = mineNow()) { const theirs = patternOf(h.l.id); for (let i = 0; i < 8; i++) h.many.look(i, i < 4 ? mine : theirs === mine ? 1 : theirs); }
  /** Bags that nobody is using: four in a pile beside the board, three beside the other one, whose fourth is in the hand. */
  function idle(h: Here) { for (let i = 0; i < 8; i++) if (i > 4 || i < 4 || !h.mate) pile(h, i); if (h.mate) flipped(h); }
  function pile(h: Here, i: number, all = false) { const { l, many } = h, k = i % 4 - (i > 4 && h.mate && !all ? 1 : 0), [x, z] = at(l, -h.end * (HALF + 0.75), (i < 4 ? 1 : -1) * h.end * (BOARD.half + 0.24)); many.put(i, x, W.surface(x, z).y + 0.022 + k * 0.032, z, l.a + k * 0.5 + i); }
  /** The bag that a waiting regular throws up and catches. */
  function flipped(h: Here) {
    const q = palm(h, 0), t = h.t;
    if (t > UP && t < CATCH) { const u = (t - UP) / (CATCH - UP), a = tossed; if (!a.on) { a.on = true; a.y = q.at.y; } h.many.put(4, q.at.x, max(q.at.y, mix(a.y, a.y - 0.1, u) + 4.9 * (CATCH - UP) ** 2 * u * (1 - u)), q.at.z, h.l.a + u * 6.28, 1.1); } else { tossed.on = false; h.many.put(4, q.at.x, q.at.y, q.at.z, q.turn, 1.1); }
  }
  const tossed = { on: false, y: 0 };
  /** Middle of a bag that lies on the palm of a regular, and how it is turned. `k` bags lie below it. */
  function palm(h: Here, i: 0 | 1, k = 0) { const o = h.mate!.holds![i]!; return lay(o.position, o.quaternion, i, k); }
  const V = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M4 = new THREE.Matrix4(), LAID = { at: new THREE.Vector3(), turn: new THREE.Quaternion() };
  function lay(p: THREE.Vector3, q: THREE.Quaternion, i: 0 | 1, k: number) {
    X.set(0, -1, 0).applyQuaternion(q); Y.set(0, 0, i ? 1 : -1).applyQuaternion(q); Z.crossVectors(X, Y); // along the fingers, out of the palm
    LAID.at.copy(p).addScaledVector(X, 0.095).addScaledVector(Y, 0.034 + 0.031 * k); LAID.turn.setFromRotationMatrix(M4.makeBasis(X, Y, Z));
    return LAID;
  }

  // ------------------------------------------------------------- the game --
  function play(l: Lane, versus: boolean) {
    const here = live.get(l.id)!, { many, mate } = here, they = here.they, who = l.who, rung = LADDER[LANES.indexOf(l)], hold = new Hold(kit), me = new Thrower(thrower()), set: Bag[] = Array.from({ length: 8 }, (_, i) => bag(i < 4)), marks = new Marks(12), foot = [footing(g, l, -1), footing(g, l, 1)], show = card(g);
    const HOW = ['Hold Space, let go while the ring is on the gold', 'Hold Throw, let go while the ring is on the gold'] as const;
    let tip = kit.how('bags', ...HOW), eyes = true, shot: Shot = 'slide', aim = 0, push = 0, leaned = 0;
    /** s: +1 throws from the first board to the second. It starts at the end where the player is. */
    let s = into(l, P.x, P.z)[0] > 0 ? -1 : 1, stage: 'play' | 'count' | 'over' = 'play', turn = 1, you = 0, them = 0, first = true, turns: number[] = [], thrown: Bag[] = [], note = '', done = false;
    /** Seconds since everything lies still; since this stage began; in their throw; since the last bag of mine left; and all of it. */
    let still = 0, wait = 0, theirs = 0, flown = 9, clock = 0, hurry = false, acc = 0, sway: [number, number] = [0, 0], said = 0, shook = 0, lens = 40, watch = 0, cut = true, cur: Bag | null = null;
    let aimed: { u: number; w: number; shot: Shot } | null = null, plot: { u: number; w: number; shot: Shot } | null = null;
    const off: Record<string, V3> = {}, dents: { x: number; y: number; z: number; a: number }[] = [], ring = { u: RING.from, w: 0, on: false, good: false };

    // The lane from the thrower's side: u and w of toss.ts to the world.
    const lane = () => (s > 0 ? l.a : l.a + PI) - PI / 2, base = () => foot[s > 0 ? 1 : 0], spot = (u: number, w: number) => at(l, s * (u + HALF), s * w), ground = (u: number, w: number) => { const [x, z] = spot(u, w); return W.surface(x, z).y; };
    const place = (b: { u: number; w: number; y: number }): V3 => { const [x, z] = spot(b.u, b.w); return [x, base() + b.y, z]; }, onDeck = (u: number, w: number) => u > 0 && u < BOARD.len && Math.abs(w) < BOARD.half;
    /** A point of the board or the ground beside it, a hair above it. */
    const lie = (u: number, w: number): V3 => { const [x, z] = spot(u, w); return [x, onDeck(u, w) ? base() + deck(u) + 0.008 : W.surface(x, z).y + 0.012, z]; };
    /** Four bags each, and when it is a tie after the last turn one each: whoever is ahead then has won, or whoever is closer to the hole. */
    const each = () => (turn > TURNS ? 1 : 4), mineLeft = () => each() - thrown.filter((b) => b.mine).length, theirLeft = () => (versus ? each() - thrown.filter((b) => !b.mine).length : 0);
    /** Whose bag it is: one after the other, whoever won the last turn begins. */
    const next = (): 'me' | 'them' | '' => (!mineLeft() && !theirLeft() ? '' : !versus ? 'me' : (thrown.length % 2 === 0) === first ? 'me' : 'them');

    // ---- weather ----
    const breeze: [number, number] = [0, 0];
    /** Along the lane and across it. Only on the open beach does it count. */
    const wind = (): [number, number] => {
      if (!l.wind) return [0, 0];
      let [x, z] = g.stage.conditions.wind; const v = hypot(x, z), k = (v < 1.2 ? 1 : min(1, 4 / v)) * (0.82 + 0.18 * sin(clock * 0.41 + 1.3) * sin(clock * 0.17)); if (v < 1.2) { x = -1.4; z = 0.3; } // never quite calm there
      const a = s > 0 ? l.a : l.a + PI; breeze[0] = (x * cos(a) - z * sin(a)) * k; breeze[1] = (x * sin(a) + z * cos(a)) * k; return breeze;
    };
    /** Gold for both shots in this weather, worked out a little in every frame. */
    const found = new Map<string, Rows>(), gold: Record<Shot, Rows> = { slide: [], air: [] }; let seeking: { k: string; shot: Shot; it: ReturnType<typeof seek> } | null = null;
    const prospect = (ms: number) => {
      const c = g.stage.conditions, w = wind(), q = 0.4, near: [number, number] = [Math.round(w[0] / q) * q, Math.round(w[1] / q) * q];
      K.slide = Math.round(slippery(c.wet, c.snowCover, l.rough) * 100) / 100; K.turf = l.ground === 'sand' ? 1.6 : 0.85;
      const id = (e: Shot) => `${e}${K.slide}:${near}`, t0 = performance.now();
      for (const e of [shot, shot === 'air' ? 'slide' : 'air'] as Shot[]) {
        const k = id(e), r = found.get(k); if (r) { gold[e] = r; continue; }
        if (seeking?.k !== k) { if (seeking && e !== shot) return; seeking = { k, shot: e, it: seek(e, near) }; }
        while (performance.now() - t0 < ms) { const n = seeking.it.next(); if (n.done) { found.set(k, (gold[e] = n.value)); seeking = null; break; } }
        return;
      }
    };
    /** Is a train on the line overhead? The boards tremble while it is. */
    const fleet = l.train ? (g as unknown as { trains?: { fleet: Fleet } }).trains?.fleet : undefined, overhead = () => { if (fleet) for (const t of fleet.around(l.x, l.z, 9)) if (t.v > 2) return true; return false; };
    let train = false;

    // ---- sound ----
    const heard: Heard = (what, f, b) => {
      const [x, y, z] = place(b), L = audio.near(x, z, 60) * (cut ? 0.6 : 1);
      if (what === 'wood') { audio.hiss(330, 0.9, 0.5 * min(1, f / 7) * L, 0.09, 0, 0.001); audio.tone(168, 0.28 * min(1, f / 7) * L, 0.11, 'sine', 0, 0.001, 96); const v = hypot(b.vu, b.vw); if (v > 0.5) audio.hiss(1500, 0.6, 0.045 * min(1, v / 3) * L, min(0.55, v / (K.slide * 9)), 0.03, 0.02, 'bandpass', 900); }
      if (what === 'grass') { audio.hiss(620, 0.6, 0.22 * min(1, f / 6) * L, 0.1); const snow = U.uSnow.value > 0.35; if (snow) { dents.push({ x, y: W.surface(x, z).y, z, a: b.a }); if (dents.length > 8) dents.shift(); } if (snow || l.ground === 'sand') g.fx.burst(x, y + 0.03, z, 7, 0.7, { color: snow ? 0xf4f8fb : 0xd9c08c, size: 0.06, life: 0.5, up: 1.1, alpha: 0.6 }); }
      if (what === 'push') audio.hiss(800, 0.7, 0.15 * L, 0.12);
      if (what === 'hole') { audio.hiss(220, 0.9, 0.4 * L, 0.14); audio.tone(118, 0.2 * L, 0.12, 'sine', 0.13, 0.002, 72); audio.tone(b.mine ? 587 : 392, 0.06 * L, 0.35, 'triangle', 0.05); if (b.mine) kit.word('In', x, y + 0.5, z, 1.2, 'bags'); if (train && !shook) shook = 1; }
    };
    const chord = () => [392, 494, 587].forEach((q, i) => audio.tone(q, 0.05, 1.6, 'triangle', i * 0.03, 0.05));

    // ---- course of the game ----
    /** Everybody stands at this end with four bags in the left hand. */
    const fresh = () => { thrown = []; cur = null; set.forEach((b) => { b.at = 'hand'; b.on = false; b.drop = 0; b.a = 0; }); me.reset(); they?.reset(); dents.length = 0; still = wait = theirs = 0; flown = 9; aimed = plot = null; shook = 0; for (const k in off) delete off[k]; here.end = s; stand(); cut = true; hold.take(); ring.on = false; };
    const stand = () => { const [x, z] = spot(ME.u, ME.w); kit.feet(x, z); P.yaw = lane(); P.pitch = 0; if (mate && versus) { const [X, Z] = spot(THEY.u, THEY.w); Object.assign(mate, { x: X, z: Z, y: W.surface(X, Z).y, yaw: lane() + THEY.turn }); } };
    const swayAt = (t: number) => 0.035 * sin(sway[0] + (t * 2 * PI) / 1.9) * min(1, t / 0.25) + (t > 1.3 ? min(0.05, (t - 1.3) * 0.045) * sin(sway[1] + t * 5.1) : 0);
    const launch = (mine: boolean, q: { u: number; w: number; shot: Shot }) => {
      const b = set[(mine ? 0 : 4) + thrown.filter((e) => e.mine === mine).length], f = HAND(mine); // the same height over the board everywhere, or every lane would play differently
      thrown.push(b); throwTo(b, f, q.u, q.w, q.shot); cur = b; still = 0; acc = 0;
      // From the hand of the figure into the arc, without a jump.
      const h = mine ? inHand(0) : palm(here, 0), p = place(b); off[thrown.length - 1] = [h.at.x - p[0], h.at.y - p[1], h.at.z - p[2]];
      if (hypot(...off[thrown.length - 1]) > 0.8) off[thrown.length - 1] = [0, 0, 0];
      const [x, z] = spot(f[0], f[1]); audio.hiss(800, 0.6, 0.10 * audio.near(x, z, 40), 0.14, 0, 0.02, 'bandpass', 400);
      if (mine) flown = 0;
    };
    /** What the regular tries, and how it comes out. */
    const think = () => { const [e, u] = plan(thrown, false, Math.random() < rung[2]), f = HAND(false), w = l.wind ? wind() : ([0, 0] as [number, number]), [U, V] = l.wind ? against(u, 0, e, f, [w[0] * 0.85, w[1] * 0.85]) : [u, 0]; return { shot: e, u: U + ((gauss() * rung[0]) / 1000) * RING.v, w: V + (gauss() * rung[1]) / 100 }; };
    /** How far from the hole somebody's only bag lies: that settles a tie. */
    const gap = (mine: boolean) => { const b = thrown.find((q) => q.mine === mine); return !b ? 9 : b.at === 'in' ? 0 : hypot(b.u - BOARD.hole, b.w); };
    const tally = () => {
      const a = points(thrown, true), b = points(thrown, false), close = versus && turn > TURNS && a === b ? Math.sign(gap(false) - gap(true)) : 0, d = a - b + close, p = place({ u: 0.62, w: -0.1, y: 0.42 });
      if (turn <= TURNS) turns.push(a); stage = 'count'; wait = 0; cut = true;
      if (versus) { if (d > 0) you += d; else them -= d; if (d) first = d > 0; note = close ? `${close > 0 ? 'You are' : `${who.name} is`} closer to the hole` : d > 0 ? `+${d} for you` : d < 0 ? `+${-d} for ${who.name}` : a ? `${a} each, no points` : 'No points'; } else note = `${a} ${a === 1 ? 'point' : 'points'}`;
      kit.word(note, ...p, 1.6, 'bags');
      const best = S().best;
      if (a > (best.bags ?? 0)) { best.bags = a; g.store.touch(); g.progress.check(); }
      if (a === 12) { chord(); g.hud.say('Four in the hole.', 4); }
    };
    const over = () => (versus ? you >= GOAL || them >= GOAL || (turn >= TURNS && you !== them) || turn >= MOST : turn >= 5);
    /** Something to say, now and then, and never while the player holds a bag. */
    const talk = () => { if (!versus || said > 1 || hold.on) return; const n = turn + said * 2; if ((shook === 1 && !said) || (n > 2 && Math.random() < 0.3)) { g.hud.line(who.name, who.lines[l.train && shook !== 1 && !said ? 1 : said], 4.2); said++; } shook = shook ? 2 : 0; };
    /** The end of a round: one result, whatever happened. */
    const finish = () => {
      stage = 'over'; wait = 0; cut = true; done = true; sight.close(); hold.take(); ring.on = false;
      const n = five(turns), mine = you > them, was = beaten(), j = judge(g, 'bags5', n), new_ = versus && mine && !won(l);
      if (new_) { S().counts[`bags:won:${l.id}`] = 1; g.store.touch(); if (!g.quests.at('bags-all')) g.quests.step('bags-all', 1); if (was + 1 === LANES.length - 1) g.quests.step('bags-all', 2); }
      if (versus) show.show({ title: mine ? `You beat ${who.name}` : you === them ? 'Nobody wins' : `${who.name} wins`, big: `${you} : ${them}`, medal: j.medal, good: j.good || new_, note: new_ ? `Their bags are yours: ${PATTERNS[patternOf(l.id)].name}. ${g.hud.how('C changes them', 'A button changes them')}` : `Five turns in a row: ${n}. ${j.note}`, next: j.next, who: who.name, says: mine ? who.won : who.lost }, Infinity);
      else show.show({ title: 'Twenty bags', big: String(n), unit: 'of 60', ...j, dots: rows }, Infinity);
      if (j.good || new_) chord();
      if (new_) { g.progress.gain(40, `Beat ${who.name} at bags`); S().counts['bags:set'] = patternOf(l.id); if (beaten() === LANES.length) g.quests.complete('bags-all'); }
      me.reset(); they?.reset(); me.more = false; if (they) they.more = false; clap = 0;
    };
    let rows: number[][] = [], clap = 0;
    const again = () => { show.close(); turn = 1; you = them = 0; turns = []; rows = []; first = true; done = false; said = 0; stage = 'play'; s = -s; dress(here); fresh(); sight.open(); };
    const go = () => { turn++; s = -s; stage = 'play'; fresh(); };
    /** Space while there is nothing to throw: whatever is under way has happened. */
    const skip = () => {
      hurry = true;
      if (stage === 'count') { wait = 9; return; }
      if (aimed) return;
      if (thrown.some(moving)) { settle(thrown, wind(), 9, heard); for (const b of thrown) if (moving(b)) b.at = 'still'; still = 9; return; }
      if (next() === 'them') { launch(false, plot ?? think()); plot = null; theirs = 0; if (they) { they.mode = 'out'; they.jump = 0; } settle(thrown, wind(), 9, heard); still = 9; }
    };

    const a: Play = {
      title: versus ? `Bags with ${who.name}` : 'Twenty bags', game: 'bags5', keys: [], why: g.hud.how('Finish the game first, or leave it with E', 'Finish the game first, or tap Leave'),
      peek: () => ({ phase: stage !== 'play' ? stage : hold.on ? 'hold' : aimed ? 'swing' : next() === 'them' ? 'them' : free() ? 'aim' : 'fly', turn, you, them, turns: [...turns], five: five(turns), shot, aim, ring: { ...ring }, s, gold, clock, end: s, thrown: thrown.map((b) => ({ mine: b.mine, at: b.at, u: b.u, w: b.w, on: b.on })) }),
      update: (dt) => {
        const I = g.input; clock += dt; wait += dt; flown += dt;
        const n = points(thrown, true), k = thrown.filter((b) => b.mine).length, own = mineNow(), sets = LANES.filter(won).length, sum = turns.reduce((p, q) => p + q, 0) + (stage === 'play' ? n : 0);
        a.note = tip ? tip : stage === 'over' ? '' : versus ? `You ${you}, ${who.name} ${them}. ${turn > TURNS ? 'Tied, one bag each, closest wins' : `Turn ${turn} of ${TURNS}`}` : `${sum === 1 ? '1 point' : `${sum} points`}. Turn ${turn} of 5${k < 4 ? `, ${4 - k} ${k === 3 ? 'bag' : 'bags'} left` : ''}`;
        a.keys = stage === 'over' ? [key('Space', 'Space', 'Again'), key('KeyE', 'E', 'Leave')] : [key('Space', 'Space', 'Throw'), key('KeyE', 'E', 'Leave'), key('KeyV', 'V', 'View'), ...(sets ? [key('KeyC', 'C', PATTERNS[own].name)] : []), ...(g.hud.touch ? [] : [key('KeyA', 'A D', 'Aim'), key('KeyW', 'W S', 'Shot')])];
        if (kit.viewKey()) eyes = !eyes;
        if (I.hit('KeyE') && (stage !== 'over' || wait > 0.6)) { I.eat('KeyE'); kit.stop(); return; }
        if (stage === 'over') { theEnd(dt); if (wait > 0.6 && I.hit('Space')) { I.eat('Space'); again(); } else if (I.hit('Space')) I.eat('Space'); P.yaw = lane(); P.pitch = 0; return; }
        if (I.hit('KeyC') && sets) { I.eat('KeyC'); let p = own; do p = (p + 1) % PATTERNS.length; while (p !== 0 && !(p > 1 && won(LANES.find((q) => q.id === PATTERNS[p].id)!))); S().counts['bags:set'] = p; g.store.touch(); dress(here); audio.play('click', 0.7); }

        // Aim: the mouse or a finger moves the ring sideways, and so do the keys and the stick. It stays where it was left.
        const room = turnTo(lane(), P.yaw), side = I.move(false)[1] + (I.held('ArrowRight') ? 1 : 0) - (I.held('ArrowLeft') ? 1 : 0), want = clamp(side, -1, 1);
        push = Math.abs(want) > 0.05 ? min(1, push + dt * 1.6) : 0;
        aim = clamp(aim - room * 1.43 + want * Math.abs(want) * 0.62 * (0.16 + 0.84 * push * push) * dt, -SPREAD, SPREAD);
        P.yaw = lane(); P.pitch = 0;
        const lean = kit.lean(), way = lean > 0.5 ? 1 : lean < -0.5 ? -1 : 0;
        if (way && way !== leaned && !hold.on && !aimed) { const e: Shot = way > 0 ? 'air' : 'slide'; if (e !== shot) { shot = e; audio.play('click', 0.6); } }
        if (Math.abs(lean) < 0.3 || way) leaned = way;
        prospect(clock < 0.1 ? 30 : 1.6);

        const can = stage === 'play' && free();
        if (can || hold.on) {
          // Space may be down already since before.
          if (can && !hold.on && hurry && I.held('Space')) { I.eat('Space'); hold.t = 0; kit.broken = false; started(); }
          const e = hold.step(dt, 0.28);
          if (e === 'down') started();
          if (e === 'tap') { tip = g.hud.how(...HOW); me.drop(); }
          if (e === 'off') me.drop();
          if (hold.on) { if (hold.t > ROUND) hold.t -= ROUND - RING.t0; me.shot = shot; me.back(hold.t, dt); ring.u = ringAt(hold.t); ring.w = aim + swayAt(hold.t); ring.on = true; } else if (e !== 'up') { ring.on = false; ring.u = RING.from; ring.w = aim; }
          if (e === 'up') { const t = hold.take(); ring.u = ringAt(t); ring.w = aim + swayAt(t); aimed = { u: ring.u, w: ring.w, shot }; me.go(); tip = ''; }
        } else { if (I.hit('Space')) { I.eat('Space'); skip(); } if (!aimed) { ring.on = false; ring.u = RING.from; ring.w = aim; } }
        if (!I.held('Space')) hurry = false;
        ring.good = inGold(gold[shot], ring.u, ring.w);

        me.more = mineLeft() > 0; me.update(dt);
        if (me.gone && aimed) { launch(true, aimed); aimed = null; }

        // The other one throws when everything lies still.
        const on = train; train = overhead(); if (train !== on && fleet) audio.hiss(90, 0.5, 0.1, 0.6);
        here.tremble(train ? 0.004 * sin(clock * 61) : 0);
        const rolling = thrown.some(moving); still = rolling || aimed ? 0 : still + dt;
        if (versus && they && stage === 'play') {
          they.more = theirLeft() > 0;
          if (next() === 'them' && !aimed && !thrown.some((b) => b.at === 'air')) {
            if (they.mode !== 'go') { theirs += dt; they.back(min(0.8, theirs * 2.1), dt); }
            if (they.mode === 'back' && still > PAUSE && theirs > DRAW) { plot = think(); they.shot = plot.shot; they.go(); }
          }
          they.update(dt);
          if (they.gone && plot) { launch(false, plot); plot = null; theirs = 0; }
        }

        if (thrown.some(moving)) {
          acc += dt; const w = wind();
          while (acc >= STEP) { acc -= STEP; if (train) shake(thrown); step(thrown, w, heard); }
          if (!thrown.some(moving)) landed();
        } else if (train && thrown.some(hangs)) { acc = 0; shake(thrown); step(thrown, [0, 0], heard); }
        if (still > 7 && still < 9 && thrown.some(moving)) for (const b of thrown) if (moving(b)) b.at = 'still';
        if (!next() && stage === 'play' && still > 0.3 && !train) { if (!versus) rows.push(set.slice(0, 4).map((b) => (b.at === 'in' ? 2 : b.on ? 1 : 0))); tally(); }
        if (stage === 'count' && wait > 1.6) { talk(); if (over()) finish(); else go(); }

        const [x, z] = spot(ME.u, ME.w); kit.feet(x, z);
        if (mate && !versus) { const b = cur ?? null, p = b ? place(b) : place({ u: 0.7, w: 0, y: 0.2 }); mate.look = Object.assign(gaze, { x: p[0], y: p[1], z: p[2] }); }
        if (mate && versus) { const b = cur && moving(cur) ? place(cur) : null; if (b) Object.assign(gaze, { x: b[0], y: b[1], z: b[2] }); else if (hold.on) Object.assign(gaze, { x, y: P.y + 1.3, z }); else { const p = place({ u: 0.7, w: 0, y: 0.2 }); Object.assign(gaze, { x: p[0], y: p[1], z: p[2] }); } mate.look = theirs || they?.mode === 'go' ? null : gaze; mate.move = they!.play; }
        lay3d(dt);
        sight.draw(l.id, l.ground, g.stage.conditions.snowCover, { bags: thrown, look: (b) => pattern(set.indexOf(b)), ring: stage === 'play' && (can || hold.on || aimed) ? ring : null, gold: gold[shot], shot, pulse: clock });
      },
      view: (dt, cam) => look(dt, cam),
      pose: (dt) => body(dt),
    };
    const gaze = { x: 0, y: 0, z: 0 }, pattern = (i: number) => { const own = mineNow(), t = patternOf(l.id); return i < 4 ? own : t === own ? 1 : t; };
    /** May the player throw? As soon as the other bag has left the hand; one does not have to wait until it lies. */
    const free = () => next() === 'me' && !aimed && !thrown.some((b) => b.mine && b.at === 'air') && (!versus || !thrown.some((b) => b.mine && moving(b)));
    const started = () => { sway = [Math.random() * 6.28, Math.random() * 6.28]; me.shot = shot; me.jump = 0; };
    /** The last bag has come to rest. */
    const landed = () => {
      still = 0;
      const b = cur; if (!b) return;
      const d = hypot(b.u - BOARD.hole, b.w), t = b.mine ? me : they, how = b.at === 'in' ? (Math.random() < 0.35 ? 1 : 0) : d < 0.16 && b.on ? (Math.random() < 0.35 ? -1 : 0) : 0;
      if (b.mine && b.at !== 'in' && !b.on) kit.word(b.u < 0 ? 'Short' : b.u > BOARD.len ? 'Long' : 'Wide', ...place({ u: b.u, w: b.w, y: 0.45 }), 1.1, 'bags');
      if (t && (b.mine ? mineLeft() : theirLeft())) t.rest(how, b.at !== 'in' && d < 0.16); else if (t && how) t.rest(how, b.at !== 'in' && d < 0.16);
    };
    /** Ring, gold, dents and glow on the ground of the world. */
    const lay3d = (dt: number) => {
      void dt;
      const on = stage === 'play' && (hold.on || !!aimed), night = U.uNight.value, r = 0.115, c = cos(s > 0 ? l.a : l.a + PI), n = sin(s > 0 ? l.a : l.a + PI);
      if (on) { const p = lie(ring.u, ring.w), up = onDeck(ring.u, ring.w) ? (BOARD.high - BOARD.low) / BOARD.len : 0; marks.put(0, Marks.RING, p, [c * r, up * r, -n * r], [n * r, 0, c * r], { gold: ring.good ? 1 : 0, line: 0.17 }); } else marks.hide(0);
      marks.gold(gold[shot], lie, stage === 'play' && (on || free()) ? (ring.good ? 0.75 : 0.42) : 0);
      for (let i = 0; i < 8; i++) { const e = dents[i]; if (e) marks.flat(1 + i, Marks.DENT, e.x, e.y + 0.015, e.z, 0.11, { turn: e.a }); else marks.hide(1 + i); }
      const b = cur && cur.at === 'air' ? cur : null;
      if (b && b.u > -APART) { const p = lie(b.u, b.w); marks.flat(9, Marks.SHADE, p[0], p[1] + 0.004, p[2], 0.13 + 0.05 * b.y, { alpha: clamp(1 - b.y / 5) * (1 - 0.5 * night) }); if (night > 0.3) marks.flat(10, Marks.GLOW, p[0], p[1] + 0.006, p[2], 0.55, { alpha: 0.35 * night * clamp(1.2 - b.y / 2.4), gold: 0.4 }); else marks.hide(10); } else { marks.hide(9); marks.hide(10); }
    };

    // ---- the picture ----
    const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), SLOPE = Math.atan((BOARD.high - BOARD.low) / BOARD.len);
    const tilt = (h: number, spin: number) => Q.setFromEuler(E.set(0, h, SLOPE, 'YXZ')).multiply(Q2.setFromEuler(E.set(0, -spin, 0, 'YXZ')));
    /** In the air it spins flat, its front edge a little up, and flutters. */
    const wobble = (h: number, b: Bag) => Q.setFromEuler(E.set(0.13 * sin(b.a * 1.7), h, 0.3 + 0.1 * cos(b.a * 1.7), 'YXZ')).multiply(Q2.setFromEuler(E.set(0, -b.a, 0, 'YXZ')));
    /** How high a bag lies on others that came before it. */
    const pileUp = (b: Bag) => { let n = 0; for (const o of thrown) { if (o === b) break; if (o.on && hypot(o.u - b.u, o.w - b.w) < 0.1) n++; } return n * 0.026; };
    const inHand = (i: 0 | 1, k = 0) => { const o = g.avatar.hand(i); g.avatar.root.updateMatrixWorld(true); o.getWorldPosition(V); o.getWorldQuaternion(Q2); return lay(V, Q2, i, k); };
    const showBags = () => {
      const turned = s > 0 ? l.a : l.a + PI;
      thrown.forEach((b, i) => {
        const p = place(b), deckside = b.at === 'board' || (b.at === 'still' && b.on), under = b.at === 'in', lawn = b.at === 'grass' || (b.at === 'still' && !b.on), o = off[i];
        if (o && b.at === 'air') { const v = clamp((b.u - HAND(b.mine)[0]) / 1.6), e = (1 - v) * (1 - v); p[0] += o[0] * e; p[1] += o[1] * e; p[2] += o[2] * e; }
        many.put(set.indexOf(b), p[0], under ? base() + 0.03 : lawn ? W.surface(p[0], p[2]).y + 0.02 + pileUp(b) : p[1] + 0.018 - b.drop + (deckside ? pileUp(b) : 0), p[2], deckside ? tilt(turned, b.a) : b.at === 'air' ? wobble(turned, b) : turned - b.a, b.at === 'air' ? 1.2 : 1);
      });
      for (const mine of [true, false]) {
        if (!mine && !versus) { for (let i = 4; i < 8; i++) pile(here, i, true); continue; }
        const t = mine ? me : they!, gone = thrown.filter((b) => b.mine === mine).length, left = stage === 'over' ? 0 : each() - gone, first = (mine ? 0 : 4) + gone, right = left > 0 && t.loaded ? 1 : 0;
        for (let k = 0; k < left; k++) { const h = k < right ? (mine ? inHand(0) : palm(here, 0)) : mine ? inHand(1, left - 1 - k) : palm(here, 1, left - 1 - k); many.put(first + k, h.at.x, h.at.y, h.at.z, h.turn, 1.12); }
        for (let i = gone + left; i < 4; i++) many.hide((mine ? 0 : 4) + i);
      }
    };
    let ways = 0; const poise = new Poise(1.5);
    const body = (dt: number) => {
      const A = g.avatar, [x, z] = spot(ME.u, ME.w), yaw = lane() + ME.turn;
      A.root.visible = true; A.root.position.set(x, W.surface(x, z).y, z); A.root.rotation.set(0, (stage === 'over' ? yaw + ways : yaw) + PI / 2, 0);
      if (me.jump) { A.change(me.jump); me.jump = 0; }
      A.update(dt, 'ride', 0, { motion: me.play }); poise.settle(A, dt);
      showBags();
    };
    /** After the last turn both stand at the boards; whoever won is pleased. */
    const theEnd = (dt: number) => {
      clap += dt; ways += (0 - ways) * lag(3, dt);
      if (clap > 0.35 && clap - dt <= 0.35) { me.mode = 'out'; me.rest(!versus ? (five(turns) > 23 ? 1 : 0) : you > them ? 1 : -1); if (they && versus) { they.mode = 'out'; they.rest(you > them ? -1 : 1); } }
      me.update(dt); if (versus && they && mate) { they.update(dt); mate.move = they.play; mate.look = clap > 1.8 ? Object.assign(gaze, { x: P.x, y: P.y + 1.5, z: P.z }) : null; }
      marks.clear();
    };

    // ---- the camera ----
    const C = new THREE.Vector3(), T = new THREE.Vector3(), now = new THREE.Vector3(), seen = new THREE.Vector3();
    const look = (dt: number, cam: THREE.PerspectiveCamera): true | 'own' => {
      const tall = cam.aspect < 1, eye = !eyes && stage === 'play', flying = !!cur && (moving(cur) || still < 0.45) && !hold.on && stage === 'play' && (flown > 0.12 || !cur.mine);
      watch += ((flying ? 1 : 0) - watch) * lag(flying ? 5 : 7, dt);
      const set3 = (v: THREE.Vector3, u: number, w: number, y: number) => { const [x, z] = spot(u, w); v.set(x, y, z); }, y0 = ground(ME.u, ME.w), yb = base();
      let want: number, soft = 9;
      if (stage === 'play') {
        // Behind the two of them and between: both people, both boards and the bag in the hand. In flight the lens goes in on the far board.
        if (tall) { set3(C, ME.u - 3.2, ME.w - 0.5, y0 + 1.75); set3(T, 0.55, 0.32, yb + 0.6); } else { set3(C, ME.u - 3.1, ME.w - 0.7, y0 + 1.6); set3(T, 0.55, mix(1.0, 0.45, watch), yb + 0.7); }
        const b = cur; if (b && watch > 0.01) { const p = place(b); T.lerp(V.set(p[0], min(p[1], yb + 2.2), p[2]), 0.32 * watch); T.y -= 0.28 * watch; }
        want = mix(40, 30, watch);
        if (eye) { const A = g.avatar, n = A.joint('neck'); A.root.updateMatrixWorld(true); C.set(n[0] + 0.13, n[1] + 0.17, n[2]).applyMatrix4(A.root.matrixWorld); want = mix(46, 32, watch); soft = 26; }
      } else if (stage === 'count') { set3(C, -0.75, 1.15, yb + 0.72); set3(T, 0.72, -0.02, yb + 0.16); want = tall ? 58 : 40; } else {
        // From in front, the two of them left of the card.
        const m = versus ? (ME.w + THEY.w) / 2 : ME.w; set3(C, ME.u + (tall ? 5.4 : 4.4), m - 0.9, y0 + 1.5); set3(T, ME.u, m - (tall ? 0 : 0.95), y0 + (tall ? 0.55 : 1.02)); want = 40;
      }
      // Something solid in between, or the ground, moves it in.
      if (stage === 'play' && !eye) { const [ox, oz] = spot(ME.u, ME.w); let far = 1; for (let k = 0.25; k <= 1.05; k += 0.08) if (W.collision.blocked(mix(ox, C.x, k), mix(oz, C.z, k), C.y - 0.12, C.y + 0.12)) { far = max(0.2, k - 0.14); break; } if (far < 1) { C.x = mix(ox, C.x, far); C.z = mix(oz, C.z, far); } }
      C.y = max(C.y, W.surface(C.x, C.z).y + 0.3);
      if (cut) { now.copy(C); seen.copy(T); lens = want; watch = 0; cut = false; } else { now.lerp(C, lag(soft, dt)); seen.lerp(T, lag(6.5, dt)); lens += (want - lens) * lag(5, dt); }
      cam.position.copy(now); if (train) cam.position.y += 0.004 * sin(clock * 47);
      cam.rotation.set(Math.atan2(seen.y - now.y, hypot(seen.x - now.x, seen.z - now.z)), yawTo(now.x, now.z, seen.x, seen.z), 0);
      // The lens is in degrees from top to bottom, wherever the settings are. A phone held upright sees at least 25 degrees across.
      const st = g.stage, across = 2 * Math.atan(Math.tan((lens * D) / 2) * cam.aspect), v = across < 25 * D ? (2 * Math.atan(Math.tan(12.5 * D) / cam.aspect)) / D : lens;
      st.zoom = 0; st.lens(); st.zoom = g.settings.fov * (v / cam.fov - 1); st.lens();
      return eye ? 'own' : true;
    };

    kit.room((x, z) => { const [u, w] = into(l, x, z); return max(Math.abs(u) - HALF - 4, Math.abs(w) - 2.2); });
    here.busy = true; dress(here); g.stage.scene.add(marks.root); fresh(); sight.open();
    // Whoever is not playing sits down and watches.
    if (mate && !versus) { const [x, z, yaw] = seat(l); Object.assign(mate, { x, z, y: W.surface(x, z).y, yaw, move: null, mode: 'sit', seat: 0.42 }); }
    kit.start(a, () => {
      // One result for a round that was left in the middle, if there was a whole turn.
      if (!done && turns.length) { done = true; g.games.result('bags5', five(turns)); }
      show.close(); sight.close(); marks.dispose(); here.tremble(0);
      if (live.get(l.id) === here) { here.busy = false; here.end = s; if (mate) { const [x, z] = home(l, s); Object.assign(mate, { x, z, y: W.surface(x, z).y, look: null, yaw: lane(), mode: 'stand' }); } idle(here); }
      P.pitch = 0; P.yaw = lane();
    });
  }
}
