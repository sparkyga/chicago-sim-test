import * as THREE from 'three';
import { key } from '../../core/input';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { card, judge } from '../../ui/card';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { iceAt } from '../ice';
import { audio, clamp, cos, D, ease, Hold, hypot, type Kit, lag, Many, max, min, mix, PI, type Play, sin, turnTo, type V3, yawTo } from './kit';
import { Marks } from './marks';
import { onBank } from './moves';
import { at, buildPile, HAND, heap, PILES, stand, survey, type Bank, type Pile } from './piles';
import { fling, pick, spinOf, STEP, step, strength, tiltOf, touch, WHIP, type Event, type Stone } from './skip';
import { Skipper } from './skipper';
import { Rings, Swell, swell, Trail, type Ducks } from './water';
import { Poise } from '../courts/rooted';

/** Stones in a round, and how many of them may be exchanged. */
const TEN = 10, SWAPS = 3;
/** Where the gold lies: strengths from and to, at the best lean. The model says so for every pile, see the suite. */
export const GOLD = { lean: 0.38, from: 0.82, to: 0.94 };
/** A tap counts until this long after the stone has left the hand. */
const LATE = 0.15;
const COLORS = [0xb4b9bd, 0x9a9fa4, 0xc4baa9, 0x8a9198, 0xbdb0a0];
/** What one sees when one looks at a stone. */
const LOOKS: [number, string][] = [[1.35, 'A really flat one'], [1.13, 'A flat one'], [0.88, 'An ordinary stone'], [0.74, 'A thick one'], [0, 'More of a potato']];
const say = (n: number) => `${n} ${n === 1 ? 'skip' : 'skips'}`;

/** One stone with a paler vein, so that one sees it spin. It glows a little after dark. */
function pebble() { const S = new Shape(); S.ball(0, 0, 0, 1, 0.34, 0.86, 11, 0xd6d6d6, 128); S.ball(0.12, 0, 0, 0.15, 0.35, 0.862, 8, 0xffffff, 128); return S; }

/** Flat stones at the water, ten a round. */
export function stones(g: Game, kit: Kit) {
  const W = g.world, P = g.player, scene = g.stage.scene, rings = new Rings(), trail = new Trail(), waves = new Swell(), ducks = new Map<string, Ducks>();
  let shown: Many | null = null;
  scene.add(rings.mesh);
  const spots = PILES.map((p) => { const [x, z] = p.from ?? at(p, -0.6, 0.35), [lx, lz] = at(p, 9, 0); return { name: p.name, x, z, look: [lx, lz] as [number, number] }; }), first = spots[PILES.findIndex((p) => p.id === 'lagoon')];
  g.games.add({ id: 'skips', name: 'Skipping stones', say, x: first.x, z: first.z, look: first.look, spots, medals: [12, 20, 28], top: 34 });
  for (const p of PILES) g.sites.add({ id: `stones:${p.id}`, x: p.x, z: p.z, r: 100, build: () => { const b = buildPile(g, p); if (b.ducks) ducks.set(p.id, b.ducks); return { ...b, dispose: () => { ducks.delete(p.id); b.ducks?.dispose(); b.dispose?.(); } }; } });
  const frozen = (p: Pile) => { const [x, z] = at(p, 7, 0); return iceAt(x, z) !== null; };

  g.each.push((dt) => {
    rings.update(dt);
    if (g.act || !g.input.active || !g.garage.walking || P.swimming) return;
    for (const p of PILES) {
      if (Math.abs(p.x - P.x) + Math.abs(p.z - P.z) > 7 || !g.sites.live.has(`stones:${p.id}`)) continue;
      const [x, z] = heap(p), d = hypot(P.x - x, P.z - z);
      if (d < 3 && Math.abs(P.y - stand(g, p)) < 1.6) g.prompts.offer({ label: frozen(p) ? 'Throw stones on the ice' : 'Skip a stone', dist: d, act: () => play(p) });
    }
  });

  function play(p: Pile) {
    const mid = p.a - PI / 2, Y = stand(g, p), hold = new Hold(kit), me = new Skipper(), marks = new Marks(4), show = card(g), flock = ducks.get(p.id) ?? null, many = (shown ??= new Many(pebble(), 2 + TEN, false)); many.mesh.name = 'lawn-stones';
    const bank = survey(g, p, mid), ice = !!bank.ice, [left, right] = p.room ?? [38, 38];
    const HOW: readonly [string, string] = ice ? ['Hold Space, let go, and listen', 'Hold Throw, let go, and listen'] : ['Hold Space, let go on the gold, tap as the arm comes through', 'Hold Throw, let go on the gold, tap as the arm comes through'];
    let tip = kit.how(ice ? 'icestones' : 'stones', ...HOW), eyes = true;
    /** pick: until the next stone is ready to be thrown. aim: and while the arm goes back. swing: let go, the stone is not gone yet. */
    let st: 'pick' | 'aim' | 'swing' | 'fly' | 'end' | 'last' | 'over' = 'pick', lean = 0.46, power = 0, dir = mid, flat = 1, color = COLORS[0], swaps = SWAPS, rows: number[] = [], best = 0, done = false, rang = false, last = '';
    let stone: Stone | null = null, shore: Bank = bank, calm = 1, off: number | null = null, spun = 0, since = 9, wait = 0, acc = 0, clock = 0, sea = Math.random() * 9, quack = false, flash = 0, sunk: V3 | null = null, gap: V3 = [0, 0, 0], cut = true, lens = 45, drawn = 0;
    let tossed: { p: V3; v: V3; t: number; lies: boolean } | null = null;

    /** The feet find the ground, which falls toward the water at some places. Worked out again when the direction has changed. */
    let footed = 99;
    const foot = () => {
      if (Math.abs(turnTo(footed, P.yaw)) < 0.06) return;
      footed = P.yaw; const c = -sin(P.yaw), s = -cos(P.yaw), h = (x: number, z: number) => W.floor(p.x + c * x - s * z, p.z + s * x + c * z, Y + 0.5).y - Y;
      if ([[0.6, -0.11], [0.13, -0.11], [-0.02, 0.13]].some(([x, z]) => Math.abs(h(x, z)) > 0.012)) me.moves = onBank(h);
    };
    /** Stones that have come to rest on the ice. */
    const lying: { x: number; y: number; z: number; turn: number; flat: number; color: number }[] = [];

    /** A point at some distance from the hand along the throw, and to the right of it. */
    const from = (d: number, w: number, yaw = P.yaw): [number, number] => { const [x, , z] = kit.near(p.x, Y, p.z, yaw, HAND); return [x - sin(yaw) * d + cos(yaw) * w, z - cos(yaw) * d - sin(yaw) * w]; };
    const where = (s: Stone): V3 => { const [x, z] = from(s.x, 0, dir), e = max(0, 1 - s.x / 1.8) ** 2; return [x + gap[0] * e, shore.y + s.y + gap[1] * e, z + gap[2] * e]; };
    const lie = (d: number, w: number): V3 => { const [x, z] = from(d, w); return [x, bank.y + 0.03, z]; };
    const lull = () => (bank.lake ? swell(sea, touch(GOLD.to, GOLD.lean, bank.hand)) : 1), good = (l: number) => Math.exp(-(((l - GOLD.lean) / 0.13) ** 2));
    const chord = () => [392, 494, 587].forEach((q, i) => audio.tone(q, 0.05, 1.6, 'triangle', i * 0.03, 0.05));
    const word = (t: string, x: number, y: number, z: number, s: number) => kit.word(t, x, y, z, s, 'skips');

    // ---- the throw ----
    const release = () => { power = strength(hold.take()); dir = P.yaw; shore = survey(g, p, dir); calm = lull(); shore.rough = clamp(shore.rough * calm); me.go(); st = 'swing'; since = g.input.late('Space'); off = null; spun = 0; stone = null; audio.hiss(700, 0.7, 0.05 + 0.1 * power, WHIP + 0.06, 0, WHIP * 0.8, 'bandpass', 1900); };
    const tapped = () => {
      off = since - g.input.late('Space') - WHIP; spun = spinOf(off); if (stone) stone.spin = spun; flash = 1;
      if (spun > 0.7) { audio.hiss(3400, 1.6, 0.13, 0.035, 0, 0.001); audio.tone(1240, 0.05, 0.06, 'triangle', 0, 0.001, 1700); tip = ''; } else audio.hiss(1300, 0.9, 0.1, 0.05, 0, 0.002);
    };
    const launch = () => {
      const h = held(), [x, z] = from(0, 0, dir);
      gap = [h.x - x, h.y - shore.y - shore.hand, h.z - z]; if (hypot(...gap) > 0.7) gap = [0, 0, 0];
      stone = fling(power, lean, shore, Math.random, flat, spinOf(off)); st = 'fly'; acc = 0; quack = false; trail.clear(); sunk = null;
    };
    const drop = (what: Event) => {
      const s = stone!, [x, y, z] = where(s), L = 0.3 + 0.7 * audio.near(x, z, 95), k = 1.06 ** min(s.hops, 20);
      if (ice) { chirp(what, s, x, y, z); return; }
      // On the beach in front of the water a stone just lies there.
      if (s.x + HAND[0] < shore.from - 0.1 && what !== 'wall') { s.done = true; s.hops = 0; sunk = [x, W.surface(x, z).y, z]; audio.hiss(420, 0.7, 0.25, 0.09); return; }
      if (what === 'hop' || what === 'tick') {
        const big = what === 'hop';
        rings.add(x, y + 0.02, z, big ? 0.62 + s.vx * 0.045 : 0.34, big ? 4 : 2.6, big ? 0.95 : 0.8);
        audio.tone((big ? 250 : 330) * k, (big ? 0.15 : 0.07) * L, big ? 0.08 : 0.035, 'sine', 0, 0.002, (big ? 470 : 640) * k); audio.hiss(big ? 2100 : 3000, 0.8, (big ? 0.1 : 0.05) * L, big ? 0.05 : 0.025, 0, 0.001);
        for (let i = 0; i < (big ? 5 : 2); i++) g.fx.add(x, y + 0.04, z, -sin(dir) * s.vx * 0.12 + (Math.random() - 0.5), 0.6 + Math.random() * (big ? 1.1 : 0.4), -cos(dir) * s.vx * 0.12 + (Math.random() - 0.5), 0.35, big ? 0.05 : 0.03, 0xf2fafc, 0.7, 0, 8);
        word(String(s.hops), x, y + 0.32 + s.x * 0.004, z, 1);
      } else if (what === 'wall') {
        audio.tone(1900, 0.2 * L, 0.05, 'triangle', 0, 0.001, 900); audio.hiss(2600, 1.4, 0.3 * L, 0.03, 0, 0.001); g.fx.burst(x, y + 0.25, z, 5, 0.5, { color: 0xc9c4ba, size: 0.05, life: 0.4, up: 0.8 });
        word(`${s.hops}, off the wall`, x, y + 0.5, z, 1.4);
      } else if (what === 'bank') audio.hiss(380, 0.8, 0.2 * L, 0.08);
      if (what === 'plop') { rings.add(x, y + 0.02, z, 1.15, 4); rings.add(x, y + 0.02, z, 0.6, 2.2, 0.7); audio.tone(330, 0.16 * L, 0.16, 'sine', 0.02, 0.004, 120); audio.hiss(900, 0.6, 0.16 * L, 0.16); g.fx.burst(x, y + 0.05, z, 8, 0.6, { color: 0xf2fafc, size: 0.07, life: 0.45, up: 1.8 }); }
      if (flock?.hit(x, z)) { s.done = quack = true; [0, 0.17, 0.4].forEach((t, i) => audio.tone(620 - i * 40, 0.13 * L, 0.11, 'sawtooth', t, 0.012, 430, [900, 3.5])); }
      if (s.done) sunk = [x, y, z];
    };
    /** Ice answers every hop: a high note that falls, and the farther away the longer it takes to fall and to arrive. */
    const chirp = (what: Event, s: Stone, x: number, y: number, z: number) => {
      const k = clamp(s.x / 70), L = 0.35 + 0.65 * (1 - k), late = s.x / 340;
      if (what === 'hop') { const v = clamp(Math.abs(s.vy) / 1.6, 0.25, 1); audio.tone(3000, 0.17 * L * v, mix(0.09, 0.25, k), 'sine', late, 0.002, 500); audio.tone(2300, 0.05 * L * v, mix(0.2, 0.6, k), 'sine', late + 0.03, 0.01, 420); audio.hiss(5200, 1.2, 0.05 * L * v, 0.02, late, 0.001); g.fx.burst(x, y + 0.03, z, 4, 0.5, { color: 0xeef6fb, size: 0.04, life: 0.35, up: 0.8, alpha: 0.7 }); if (s.left < 0) audio.hiss(900, 1.1, 0.05 * L, 1.6, late, 0.1, 'bandpass', 420); }
      if (what === 'bank') audio.hiss(420, 0.7, 0.16 * L, 0.09, late);
      if (s.done) sunk = [x, y, z];
    };
    /** What cost the most, if anything did. */
    const advice = () => {
      const t = tiltOf(lean), rough = bank.rough * calm, list: [number, string][] = [
        [(1 - spun) * 13 - 1.5, off === null ? 'Tap as the arm comes through' : off < 0 ? 'The flick came too early' : 'The flick came too late'],
        [power < GOLD.from ? (GOLD.from - power) * 30 : (power - GOLD.to) * 75, power < GOLD.from ? 'More speed' : 'All out, it wobbled'],
        [Math.max(0, Math.abs(lean - GOLD.lean) - 0.03) * 62, t > 0.3 ? g.hud.how('Flatter, with S', 'Flatter, stick down') : g.hud.how('Too flat, lean it up with W', 'Too flat, stick up')],
        [bank.lake && calm > 1.05 ? rough * 26 * (calm - 0.6) : 0, 'The waves took it. Wait for a lull'],
        [(1 - flat) * 12, 'A flatter stone goes farther']];
      const [n, s] = list.reduce((a, b) => (b[0] > a[0] ? b : a)); return n > 2.6 ? s : '';
    };
    const ended = () => {
      const n = stone!.hops, was = g.games.best('skips') ?? 0, [x, y, z] = sunk ?? where(stone!);
      st = 'end'; wait = 0; if (ice) { tip = ''; if (lying.length === TEN) lying.shift(); lying.push({ x, y, z, turn: clock * 7, flat, color }); lying.forEach((q, i) => many.put(2 + i, q.x, q.y + 0.014, q.z, { s: 0.067 * Math.sqrt(q.flat), sy: 1 / q.flat ** 1.2, ry: q.turn, color: q.color })); return; }
      rows.push(n);
      word(quack ? `${say(n)}, and a duck` : say(n), x, y + 0.42 + stone!.x * 0.006, z, 2);
      const hint = quack ? 'The ducks have seen it' : advice(); last = `${say(n)}${hint ? `. ${hint}` : ''}`;
      if (n > best) { best = n; if (n > was && was && !rang) { rang = true; chord(); } }
    };
    /** Back to whoever threw it. */
    const back = () => { const n = stone?.hops ?? 0, top = !ice && n === best && n > 7; cut = true; me.more = ice || rows.length < TEN; me.rest(ice || quack ? 0 : top ? 1 : n < 2 && Math.random() < 0.5 ? -1 : 0, !ice && !quack && best > 5 && n >= best - 2); stone = null; st = me.more ? 'pick' : 'last'; wait = 0; };
    const finish = () => {
      st = 'over'; wait = 0; done = true; marks.clear();
      const j = judge(g, 'skips', best);
      show.show({ title: 'Ten stones', big: String(best), unit: best === 1 ? 'skip' : 'skips', ...j, dots: rows.map((n) => (n ? Array<number>(n).fill(n === best ? 1 : 0) : [-1])) }, Infinity);
      if (j.good && !rang) chord();
    };
    const again = () => { show.close(); rows = []; best = 0; swaps = SWAPS; done = rang = false; last = ''; st = 'pick'; me.more = true; me.mode = 'home'; };

    const title = ice ? 'Stones on the ice' : 'Skipping stones';
    const a: Play = {
      title, game: 'skips', keys: [], why: g.hud.how('Leave the stones first with E', 'Leave the stones first'),
      peek: () => ({ phase: st === 'aim' && hold.on ? 'hold' : st, n: rows.length, rows: [...rows], best, hops: stone?.hops ?? 0, x: stone?.x ?? 0, lean, power, flat, swaps, since, off, spin: spun, clock, calm: lull(), shore: { ...shore }, bank: { ...bank }, pile: p.id, wall: !!stone?.wall, quack, ducks: flock?.all.map((d) => ({ x: d.x, z: d.z, a: d.a, cross: d.cross })) }),
      update: (dt) => {
        const I = g.input; clock += dt; sea += dt; wait += dt; since += dt; flash = max(0, flash - dt * 3);
        const picked = me.loaded && (st === 'aim' || me.time > 0.95);
        a.note = st === 'over' ? '' : tip || (ice ? 'Nobody counts here' : st === 'fly' || st === 'swing' ? '' : st === 'end' || st === 'last' || (st === 'pick' && !picked && last) ? last : `Stone ${min(TEN, rows.length + 1)} of ${TEN}${best ? `, best ${best}` : ''}. ${picked ? LOOKS.find((q) => flat >= q[0])![1] : ''}`);
        a.keys = st === 'over' ? [key('Space', 'Space', 'Again'), key('KeyE', 'E', 'Leave')] : [key('Space', 'Space', 'Throw'), key('KeyE', 'E', 'Leave'), key('KeyV', 'V', 'View'), ...(swaps && !ice ? [key('KeyC', 'C', 'Another stone')] : []), ...(g.hud.touch ? [] : [key('KeyA', 'A D', 'Aim'), key('KeyW', 'W S', 'Lean')])];
        if (kit.viewKey()) { eyes = !eyes; cut = true; }
        if (I.hit('KeyE') && (st !== 'over' || wait > 0.6)) { I.eat('KeyE'); kit.stop(); return; }
        if (frozen(p) !== ice) { kit.stop(); g.hud.say(ice ? 'The ice has gone, and the game with it.' : 'The water has frozen over. Stones sound different now.', 5); return; } // another season was chosen in the settings
        kit.feet(p.x, p.z, Y);
        if (st === 'over') { me.update(dt); P.yaw = dir; P.pitch = 0; if (I.hit('Space')) { I.eat('Space'); if (wait > 0.6) again(); } return; }

        // Aim and lean stay where they were left. While a stone is on its way nothing moves.
        if (st === 'pick' || st === 'aim') { kit.aim(dt, mid, PI, 0.7); P.yaw = mid + clamp(turnTo(mid, P.yaw), -right * D, left * D); me.stance.turned(turnTo(dir, P.yaw)); dir = P.yaw; lean = clamp(lean + kit.lean() * 0.5 * dt, 0.05, 0.85); } else P.yaw = dir;
        P.pitch = clamp(P.pitch, -0.3, 0.25);

        if (st === 'pick') {
          if (I.hit('Space')) { I.eat('Space'); me.hurry = true; }
          if (me.ready) { st = 'aim'; if (me.hurry && I.held('Space')) { hold.t = 0; kit.broken = false; } me.hurry = false; }
        } else if (st === 'aim') {
          const e = hold.step(dt, 0.15);
          if (e === 'tap') { tip = g.hud.how(...HOW); me.drop(); }
          if (e === 'off') me.drop();
          if (e === 'up') { foot(); release(); }
          else if (hold.on) { power = strength(hold.t); me.back(hold.t, dt); } else {
            power = 0;
            if (I.hit('KeyC') && swaps && !ice) { I.eat('KeyC'); swaps--; me.away(); st = 'pick'; last = ''; }
          }
        } else if (st === 'swing' || st === 'fly') {
          if (I.hit('Space')) { I.eat('Space'); if (off === null && since > 0.04 && since < WHIP + LATE) tapped(); else if (since > 1 && stone) { for (let i = 0; i < 90 / STEP && !stone.done; i++) { const w = step(stone, shore); if (w) drop(w); } } }
        } else if (st === 'end') {
          if (I.hit('Space')) { I.eat('Space'); wait = 9; }
          if (wait > (stone && stone.hops > 1 ? 1.25 : 0.8)) back();
        } else if (st === 'last') { if (I.hit('Space')) { I.eat('Space'); me.hurry = true; } if (me.mode === 'stand' || wait > 2.4) finish(); }

        me.update(me.mode === 'go' && off === null && since < dt ? since : dt); // the arm begins to come through when the button is let go
        if (me.took) { flat = pick(); color = COLORS[Math.floor(Math.random() * COLORS.length)]; audio.tone(900 + Math.random() * 400, 0.04, 0.03, 'triangle', 0, 0.001, 700); audio.hiss(1700, 1.2, 0.07, 0.05); }
        if (me.gone) launch();
        if (me.tossed) { const h = held(), c = -sin(P.yaw), s = -cos(P.yaw); tossed = { p: [h.x, h.y, h.z], v: [-c * 3.4 - s * 0.9, 2.7, -s * 3.4 + c * 0.9], t: 0, lies: false }; }
        if (st === 'fly' && stone) {
          acc += dt;
          while (acc >= STEP && !stone.done) { acc -= STEP; const w = step(stone, shore); if (w) drop(w); }
          if (stone.x - drawn > 0.3 || stone.x < drawn) { drawn = stone.x; const [x, y, z] = where(stone); trail.add(x, y, z); }
          if (stone.done) ended();
        }
        if (tossed) fall(dt);
        signs(dt);
      },
      view: (dt, cam) => look(dt, cam),
      pose: (dt) => body(dt),
    };
    /** The one that went over the shoulder. */
    const fall = (dt: number) => {
      const q = tossed!; q.t += dt;
      if (q.lies) { if (q.t > 5) tossed = null; return; }
      q.v[1] -= 9.81 * dt; for (let i = 0; i < 3; i++) q.p[i] += q.v[i] * dt;
      const [x, , z] = q.p, s = W.surface(x, z), f = W.floor(x, z, Y + 0.7), y = max(s.y, f.y) + 0.02;
      if (q.p[1] > y) return;
      if (s.water && f.kind === 'water') { rings.add(x, y, z, 0.8, 2.4); audio.tone(300, 0.1, 0.14, 'sine', 0, 0.004, 130); tossed = null; } else { q.p[1] = y; q.lies = true; audio.hiss(500, 0.8, 0.16, 0.07); }
    };

    /** Ring, gold and glow on the water, and the waves that come in. */
    const signs = (dt: number) => {
      void dt;
      const night = U.uNight.value, on = hold.on || (st === 'swing') || (st === 'fly' && since < WHIP + LATE), d = touch(on ? power : GOLD.from, lean, bank.hand), r = 0.34 + 0.014 * d, wet = !ice;
      if (on) {
        const [x, y, z] = lie(d, 0), hit = wet && power >= GOLD.from && power <= GOLD.to && good(lean) > 0.5, snap = spun > 0.7;
        marks.flat(0, Marks.RING, x, y, z, r * (1 + 0.35 * flash * (off === null ? 0 : 1)), { gold: off !== null ? (snap ? 1 : 0) : hit ? 1 : 0, line: 0.17 });
        // After the button is let go a wide ring closes around it: when they meet, the arm comes through.
        if (!hold.on && off === null) { const k = clamp(1 - since / WHIP, -0.35, 1); marks.flat(1, Marks.RING, x, y + 0.004, z, r * (1 + 2.6 * k), { gold: Math.abs(since - WHIP) < 0.04 ? 1 : 0, line: 0.09, alpha: k < 0 ? 1 + k * 2.4 : 1 }); } else marks.hide(1);
      } else { marks.hide(0); marks.hide(1); }
      const a0 = touch(GOLD.from, lean, bank.hand), a1 = touch(GOLD.to, lean, bank.hand), q = wet && (st === 'aim' || st === 'swing' || (st === 'pick' && me.time > 0.9 && me.loaded)) ? max(0.24, good(lean) * clamp(1.62 - 0.72 * lull(), 0.3, 1)) : 0;
      marks.gold(Array.from({ length: 13 }, (_, i): [number, number, number] => { const w = (i / 6 - 1) * 0.62, e = 0.3 * (1 - Math.sqrt(max(0, 1 - (w / 0.66) ** 2))); return [w, a0 + e * (a1 - a0), a1 - e * (a1 - a0)]; }), lie, q * (on ? 0.85 : 0.75), 1);
      const s = st === 'fly' ? stone : null;
      if (s && !s.done) { const [x, , z] = where(s); marks.flat(2, Marks.SHADE, x, shore.y + 0.012, z, 0.12 + 0.05 * s.y, { alpha: (ice ? 1 : 0.7) * clamp(1.1 - s.y / 2) * (1 - 0.6 * night) }); if (night > 0.3) marks.flat(3, Marks.GLOW, x, shore.y + 0.014, z, 0.6, { alpha: 0.34 * night * clamp(1.2 - s.y / 1.4), gold: 0.25 }); else marks.hide(3); } else { marks.hide(2); marks.hide(3); }
      if (bank.lake) waves.show(sea, bank.rough);
    };

    // ---- the picture ----
    const V = new THREE.Vector3(), X = new THREE.Vector3(), N = new THREE.Vector3(), Z = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), M4 = new THREE.Matrix4();
    /** Middle of the stone between thumb and fingers; `Q` is how it is turned. */
    const held = () => {
      const o = g.avatar.hand(0); g.avatar.root.updateMatrixWorld(true); o.getWorldPosition(V); o.getWorldQuaternion(Q2);
      X.set(0, -1, 0).applyQuaternion(Q2); N.set(0, 0, -1).applyQuaternion(Q2); Z.crossVectors(X, N); Q.setFromRotationMatrix(M4.makeBasis(X, N, Z));
      return V.addScaledVector(X, 0.092).addScaledVector(N, 0.031);
    };
    const size = (r: number) => ({ s: 0.042 * Math.sqrt(flat) * r, sy: 1 / flat ** 1.2, color });
    const poise = new Poise(1.5);
    const body = (dt: number) => {
      const A = g.avatar; A.root.visible = true; A.root.position.set(p.x, Y, p.z); A.root.rotation.set(0, dir + PI / 2, 0);
      if (me.jump) { A.change(me.jump); me.jump = 0; }
      A.update(dt, 'ride', 0, { motion: me.play }); poise.settle(A, dt);
      const s = st === 'fly' ? stone : null;
      if (me.loaded) { const h = held(); many.put(0, h.x, h.y, h.z, { ...size(eyes ? 1.3 : 1.05), quat: Q }); } else if (s && !s.done) {
        // It lies flat in the air with its front edge up, and spins.
        const [x, y, z] = where(s), c = g.stage.camera, far = hypot(x - c.position.x, y - c.position.y, z - c.position.z), px = (far * 2 * Math.tan((c.fov * D) / 2)) / innerHeight, k = max(mix(1.3, 1.6, clamp(s.x / 2)), (px * 4) / 0.042);
        Q.setFromEuler(E.set(0, dir + PI / 2, s.tilt * 0.8, 'YXZ')).multiply(Q2.setFromEuler(E.set(0, s.t * (18 + 50 * s.spin), 0, 'YXZ')));
        many.put(0, x, y + 0.014, z, { ...size(k), quat: Q });
      } else many.hide(0);
      if (tossed) many.put(1, ...tossed.p, { ...size(1.3), color: COLORS[1], ry: tossed.lies ? 0 : tossed.t * 9, rx: tossed.lies ? 0 : tossed.t * 7 }); else many.hide(1);
      trail.update(dt, g.stage.camera.position, !!s && !s.done);
    };

    // ---- the camera ----
    const O = new THREE.Vector3(), T = new THREE.Vector3(), now = new THREE.Vector3(), seen = new THREE.Vector3(), V2 = new THREE.Vector3();
    const look = (dt: number, cam: THREE.PerspectiveCamera): true | 'own' => {
      const tall = cam.aspect < 1, eye = !eyes && st !== 'over', away = !!stone && ((st === 'fly' && since > WHIP + LATE * 0.7) || st === 'end'), y0 = Y;
      const spot = (v: THREE.Vector3, u: number, w: number, y: number) => v.set(p.x - sin(dir) * u + cos(dir) * w, y, p.z - cos(dir) * u - sin(dir) * w);
      let want = 45, soft = 9, turn = 9;
      if (eye) {
        // Through one's own eyes: the head goes down for a stone, and turns after the one that is gone.
        const A = g.avatar, n = A.joint('neck'); A.root.updateMatrixWorld(true); O.set(n[0] + 0.13, n[1] + 0.17, n[2]).applyMatrix4(A.root.matrixWorld); soft = 26;
        if (away) { const [x, y, z] = stone!.done && sunk ? sunk : where(stone!); T.set(x, y + 0.2, z); want = mix(46, 22, clamp((stone!.x - 4) / 38)); } else {
          // Ahead, and in between down to the heap and at the stone in the hand.
          const t = me.mode === 'pick' ? me.time : 9, heapward = ease((t - 0.1) / 0.3) * ease((1.0 - t) / 0.25), handward = ease((t - 0.8) / 0.25) * ease((1.75 - t) / 0.3), e = max(heapward, handward);
          T.set(-sin(P.yaw), Math.tan(P.pitch - 0.14), -cos(P.yaw)).normalize();
          if (e > 0.001) { const [hx, hy, hz] = kit.near(p.x, Y, p.z, P.yaw, [0.12, 0.1, 0.6]), h = held(); V2.set(mix(hx, h.x, handward), mix(hy, h.y, handward), mix(hz, h.z, handward)).sub(O).normalize(); T.lerp(V2, e * 0.86).normalize(); }
          T.multiplyScalar(10).add(O); want = mix(46, 40, handward);
        }
      } else if (away) {
        // Low over the water behind the stone, closer to it the longer it takes.
        const s = stone!, x = s.x, u = HAND[0] + x - (3.6 + 0.07 * x), shoreward = clamp((u + 1.5 - shore.from) / 3);
        spot(O, u, HAND[2] + 0.75, mix(y0 + 1.75, shore.y + 1.1, shoreward)); spot(T, HAND[0] + x + 0.4, HAND[2] - 0.1, shore.y + 0.28 + 0.4 * s.y); want = mix(45, 22, clamp((x - 2) / 32)); soft = 7; turn = 9;
      } else if (st === 'over') {
        // Whoever has thrown stands beside the card: left of it, above it on a phone held upright, right of it on one held sideways.
        const w = tall ? 0.35 : g.hud.touch ? -0.62 : 1.35; spot(O, tall ? -4.6 : -3.9, w, y0 + 1.7); spot(T, 6, w + (tall ? -0.4 : 0.25), y0 + (tall ? -0.9 : 0.75)); want = tall ? 52 : 42;
      } else {
        const down = Math.atan2(y0 + 1.95 - bank.y, touch(0.88, GOLD.lean, bank.hand) + 4) * 0.62;
        spot(O, tall ? -4.3 : -3.5, tall ? 0.62 : 0.98, y0 + (tall ? 2.15 : 1.95)); T.set(O.x - sin(P.yaw) * 10, O.y - Math.tan(down - P.pitch) * 10, O.z - cos(P.yaw) * 10); want = tall ? 56 : 45;
      }
      if (!eye) {
        if (!away) { let far = 1; for (let k = 0.2; k <= 1.04; k += 0.08) if (W.collision.blocked(mix(p.x, O.x, k), mix(p.z, O.z, k), O.y - 0.12, O.y + 0.12)) { far = max(0.2, k - 0.14); break; } if (far < 1) { O.x = mix(p.x, O.x, far); O.z = mix(p.z, O.z, far); } }
        O.y = max(O.y, W.surface(O.x, O.z).y + 0.35);
      }
      if (cut) { now.copy(O); seen.copy(T); lens = want; cut = false; } else { now.lerp(O, lag(soft, dt)); seen.lerp(T, lag(away ? turn : eye ? 14 : 24, dt)); lens += (want - lens) * lag(4, dt); }
      cam.position.copy(now); cam.rotation.set(Math.atan2(seen.y - now.y, hypot(seen.x - now.x, seen.z - now.z)), yawTo(now.x, now.z, seen.x, seen.z), 0);
      const sg = g.stage, across = 2 * Math.atan(Math.tan((lens * D) / 2) * cam.aspect), v = across < 24 * D ? (2 * Math.atan(Math.tan(12 * D) / cam.aspect)) / D : lens;
      sg.zoom = 0; sg.lens(); sg.zoom = g.settings.fov * (v / cam.fov - 1); sg.lens();
      return eye ? 'own' : true;
    };

    P.yaw = mid; P.pitch = 0;
    kit.room((x, z) => hypot(x - p.x, z - p.z) - 1.4);
    foot(); scene.add(marks.root, trail.mesh, waves.mesh, many.mesh); marks.root.visible = true;
    if (bank.lake) waves.lay(p.x, bank.y, p.z, p.a, (x, z) => { const s = W.surface(x, z); return s.water && s.cls === C.LAKE; });
    kit.start(a, () => {
      // One result for a round that was left in the middle.
      if (!done && best) { done = true; g.games.result('skips', best); }
      show.close(); marks.dispose(); trail.clear(); for (const m of [trail.mesh, waves.mesh, many.mesh]) m.removeFromParent();
      waves.mesh.visible = false; for (let i = 0; i < many.n; i++) many.hide(i); P.pitch = 0;
    });
  }
}

export { PILES };
