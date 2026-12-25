// The games as somebody plays them for minutes on end: for strip.mjs scene:playhoops and the like, and for games.sim.mjs, which counts what no body does.
// Each brings the player into the game and gives { length, each(t, dt) }: hands on the keys, good but not perfect, the same every time.
import { SLOW } from '../../src/landmarks/baseball/button';
import { SWING } from '../../src/landmarks/baseball/swing';
import { fromHome } from '../../src/landmarks/wrigley/plan';
import { ahead } from '../../src/landmarks/baseball/plate';
import { diamond, FIELDS } from '../../src/landmarks/fields/plan';
import { LINCOLN, WAVELAND } from '../../src/landmarks/hawk/places';
import { at as onLane, LANES } from '../../src/landmarks/lawn/lanes';
import { RANGE } from '../../src/landmarks/lawn/range';
import { PILES } from '../../src/landmarks/lawn/stones';
import { PLACES as NETS } from '../../src/landmarks/volley/court';
import { Frame, YARDS } from '../../src/landmarks/strikeout/places';
import { Keys } from './rackets.mjs';
import { dice } from './boot.mjs';
import { Hand, PLAYERS, random } from './volleybot.mjs';

const { sin, cos, hypot, atan2, max } = Math, WALK = ['KeyW', 'KeyA', 'KeyS', 'KeyD'];
/** Keys so that the player goes to a place, seen from where the camera looks. True when there. */
const towards = (s, x, z, near = 0.4, fast = false) => {
  const P = s.player, dx = x - P.x, dz = z - P.z, d = hypot(dx, dz), a = P.yaw, f = -(dx * sin(a) + dz * cos(a)), r = dx * cos(a) - dz * sin(a), on = d > near;
  for (const [k, v] of [['KeyW', f], ['KeyS', -f], ['KeyD', r], ['KeyA', -r]]) s.input.set(k, on && v > d * 0.38); s.input.set('ShiftLeft', on && fast); return !on;
};

/** Shooting around: every style in turn, from the places a person goes to, half of them late or early. */
export const playhoops = (court, id = 21) => async (s) => {
  const c = await court(s, id, 5, 0), { H, h } = c, r = dice(9), P = s.player, STYLES = ['jump', 'jump', 'layup', 'under', 'jump', 'hook', 'layup', 'back', 'glass']; let i = -1, style = 'jump', spot = null, up = 0, off = 0, busy = false;
  const next = () => { i++; style = STYLES[i % STYLES.length]; const a = atan2(h.dz, h.dx) + (r() - 0.5) * 2, d = style === 'layup' ? 6.5 : style === 'jump' ? 3.4 + 2.4 * r() : 2.6 + r(); spot = [h.x + cos(a) * d, h.z + sin(a) * d]; up = 0; off = (r() - 0.45) * (i % 2 ? 0.02 : 0.24); };
  next();
  let last = '', now = ''; const say = () => { const k = `${H.state} ${H.doll.was}`; if (k !== now) { last = now; now = k; } return `${last} > ${now} ${H.t.toFixed(2)}`; };
  return { H, say, length: 180, with: c.with, each(t, dt) {
    s.input.set('KeyE', false);
    if (H.state === 'load' && H.move) { busy = true; for (const k of WALK) s.input.set(k, false); if (H.move.t + dt >= H.move.rise + off) s.input.set('Space', false); return; }
    if (H.state === 'hands') {
      if (busy) { busy = false; next(); }
      const run = style === 'layup'; H.style = run ? 'jump' : style;
      if (spot) { const d = hypot(P.x - spot[0], P.z - spot[1]); P.yaw += (atan2(P.x - h.x, P.z - h.z) - P.yaw) * 0; if (towards(s, ...spot, 0.5) || d < 0.5) { spot = null; up = 0; } return; }
      P.yaw = atan2(P.x - h.x, P.z - h.z); up += dt;
      if (run) { s.input.set('KeyW', true); if (hypot(P.x - h.x, P.z - h.z) < 3 && hypot(P.vx, P.vz) > 2.6) { s.input.set('KeyW', false); s.input.set('Space', true); } } else if (up > 0.35 + 0.5 * (i % 3)) s.input.set('Space', true);
    } else { s.input.set('Space', false); const b = H.ball; if (b && H.state === 'loose' && H.t > 0.7 && b.y - P.y < 1.4) towards(s, b.x, b.z, 0.3); else for (const k of WALK) s.input.set(k, false); if (busy) { busy = false; next(); } }
  } };
};
/** Points against somebody at a net, again and again. */
export const playtennis = (take, name = 'Irene', x = 588.8, z = -3379, answer = 1) => async (s) => {
  await take(s, `Play with ${name}`, x, z, { r: 9, answer }); s.run(0.4); let T = null, far = 1e9; for (const [, b] of s.game.sites.live) for (const m of b.root?.children ?? []) { const q = m.userData.tennis; if (!q?.rally) continue; const [X, Z] = m.userData.court.mate.spot.world(0, 0), d = hypot(X - s.player.x, Z - s.player.z); if (d < far) { far = d; T = q; } }
  const key = new Keys(s, 'good', dice(11)); return { T, length: 180, each(t, dt) { if (T.rally.done && T.rally.t - T.rally.since > 3) s.input.set('Space', Math.floor(t * 4) % 2 === 0); else key.frame(T, dt); } };
};
/** Pairs on the sand. */
export const playvolley = (take) => async (s) => {
  const p = NETS[0], c = cos(p.a), n = sin(p.a); s.store.data.counts['volley:taught'] = 1; await take(s, 'Join in', p.x - 3.2 * c + 5.2 * n, p.z + 3.2 * n + 5.2 * c);
  const V = s.game.sites.live.get('volley:north').root.userData.volley, hand = new Hand(V, s.input, PLAYERS.good, random(6)); return { V, length: 180, each: () => hand.step() };
};
/** Balls over the wall. */
export const playhawk = (take, p = WAVELAND) => async (s) => {
  const H = s.game.hawk, on = () => H.peek().round, r = dice(5); await take(s, p.park ? 'Play center field' : 'Pick up the glove', p.chair[0] - 1, p.chair[1] - 1, { r: 2 }); let n = -1, short = 0;
  return { H, length: 170, each() {
    const R = on(); if (!R) return; const E = H.peek().eye, m = R.me, S = R.grab?.spot, to = (R.phase === 'air' || R.phase === 'loose') && S && R.T > 1.8 ? [S.x, S.z] : R.phase === 'lull' ? p.start : null, press = [];
    if (R.n !== n) { n = R.n; short = r() < 0.4 ? 1.5 + 0.5 * r() : 0; }
    if (to) { const dx = to[0] - m.x, dz = to[1] - m.z, d = hypot(dx, dz), a = E.yaw + E.off, f = -dx * sin(a) - dz * cos(a), q = dx * cos(a) - dz * sin(a); if (d > max(0.45, R.left > 0.33 ? short : 0)) { if (f > d * 0.38) press.push('KeyW'); if (f < -d * 0.38) press.push('KeyS'); if (q > d * 0.38) press.push('KeyD'); if (q < -d * 0.38) press.push('KeyA'); } }
    for (const k of WALK) s.input.set(k, press.includes(k)); s.input.set('Space', R.phase === 'throw' ? R.since > 0.7 && !R.flung && R.wind < 0.94 : !!short && R.phase === 'air' && R.left < 0.32 && R.left > 0.2);
  } };
};
/** Pitching to the box on the wall. */
export const playstrike = (take) => async (s) => {
  const F = new Frame(YARDS[0]), S = s.game.strikeout, r = dice(3); await take(s, 'Pitch to the box', F.x(14.9, 0.5), F.z(14.9, 0.5)); let i = 0, n = -1, off = 0;
  return { S, length: 170, each() { const d = S.peek().duel; if (!d) return; const p = d.phase; if (d.n !== n) { n = d.n; off = (r() - 0.5) * 0.12; } i++; s.input.set('Space', p === 'set' ? d.t > 0.25 : p === 'wind' ? d.t < 0.94 + off : p === 'play' && d.play.spot ? d.coming < 0.02 && d.coming > -0.2 : p === 'over' && i % 90 === 0); } };
};
/** A round at the plate: `B` is the game and `P` its plate; off by up to `ms`, one in five let go. */
const batter = (s, B, P, ms = 0.05) => { const r = dice(7); let p = null, T = 0, skip = false; return (t, dt) => {
  if (P.pitch && !P.gone && !P.asked) { if (P.pitch !== p) { p = P.pitch; T = p.time - SWING + SLOW.keys + (r() - 0.5) * 2 * ms; skip = r() < 0.2; const A = P.assist; P.free = true; P.want.x = P.mark.x = p.r - ((r() - 0.5) * 0.03) / (1 - A); P.want.y = P.mark.y = p.y - (0.03 + (r() - 0.5) * 0.05) / (1 - A); } if (!skip && P.t + dt >= T) { B.button.fake = P.t + dt - T; s.input.set('Space', true); return; } }
  s.input.set('Space', B.phase === 'over' && Math.floor(t * 2) % 4 === 0); }; };
export const playbat = (take, answer) => async (s) => { const G = () => s.stage.scene.children.find((o) => o.name === 'ballgame').userData.batting; if (answer) s.store.data.counts['rounds:homer'] ??= 1; await take(s, 'Step up to the plate', ...fromHome(-1.4, 1.3), { r: 2, answer }); const B = G(); return { B, length: 170, each: batter(s, B, B.plate) }; };
export const playsoft = (take, id = 'south') => async (s) => { const d = diamond(FIELDS.find((p) => p.id === id), s.world); s.store.data.counts['how:bat'] = 9; await take(s, 'Bat an inning', ...ahead(d, -1.3, 1.4), { r: 2 }); const S = s.stage.scene.children.find((o) => o.name === 'softball').userData.softball; return { S, length: 170, each: batter(s, S, S.plate, 0.035) }; };
/** Bags against a regular. */
export const playbags = (take, id = 'gallagher') => async (s) => { const l = LANES.find((q) => q.id === id), r = dice(4); for (const q of LANES) if (l.last && !q.last) s.store.data.counts[`bags:won:${q.id}`] = 1; await take(s, l.who ? 'Play bags' : 'Throw', ...onLane(l, -5.2, 0.8), { r: 2, answer: 1 }); let held = 0, want = 0.95; return { length: 170, each(t, dt) { const q = s.game.act?.peek?.(); if (!q) return; if (q.phase === 'aim') { held = 0; want = 0.9 + 0.12 * (r() - 0.5); s.input.set('Space', t % 1.5 > 0.7); } else if (q.phase === 'hold') { held += dt; s.input.set('Space', held < want); } else s.input.set('Space', /over|end|won|card/.test(q.phase) && Math.floor(t * 2) % 3 === 0); } }; };
/** Balls at the flags, or as far as they go. */
export const playrange = (take, up = true) => async (s) => { const [x, z] = RANGE.out(RANGE.bays[up ? 12 : 4], RANGE.tee - 0.4, -0.35), r = dice(8); await take(s, up ? 'Ten balls at the flags' : 'Long drive, five balls', x, z, { r: 2, y: (up ? RANGE.deck : RANGE.floor) + 0.2 }); let at = 0, was = '', full = 0.95; return { length: 150, each(t, dt) { const q = s.game.act?.peek?.(); if (!q) return; if (q.swing !== was) { was = q.swing; at = 0; full = 0.75 + 0.25 * r(); } at += dt; /* the first press is the way up, the second the tap at the ball */ s.input.set('Space', /over|card/.test(q.phase) ? Math.floor(t * 2) % 3 === 0 : q.swing === 'down' ? at > 0.32 : q.swing === 'back' ? at < full : q.swing === 'ready' && t % 3 > 2); } }; };
/** Stones over the water. */
export const playskip = (take, id = 'lagoon') => async (s) => { const p = PILES.find((q) => q.id === id); await take(s, 'Skip a stone', p.x, p.z, { r: 3 }); let at = 0, was = ''; const r = dice(2); let hold = 0.85; return { length: 150, each(t, dt) { const q = s.game.act?.peek?.(); if (!q) return; if (q.phase !== was) { was = q.phase; at = 0; hold = 0.75 + 0.2 * r(); } at += dt; s.input.set('Space', q.phase === 'aim' ? at > 0.6 : q.phase === 'hold' ? at < hold : q.phase === 'swing' || q.phase === 'throw' ? at > 0.17 && at < 0.22 : /end|card|over/.test(q.phase) && at > 1.6 && Math.floor(t * 2) % 2 === 0); } }; };
/** The same dice every time, in every tool. */
export const same = (list) => Object.fromEntries(Object.entries(list).map(([k, f]) => [k, async (s) => { Math.random = dice(41); return f(s); }]));
/** A jump shot with these legs and this end of the arm, and what comes of it. */
export const shotway = (court, legs, stays, end = 0, way = 0) => async (s) => {
  const { H, with: w } = await court(s, 21, 5.2, 0); H.takes = 0; return { length: 3, with: w, each(t) { s.input.set('Space', t > 0.1 && t < 0.79 + (end < 0 ? 0.14 : 0)); if (H.move) { Object.assign(H.move, { legs, stays }); if (H.move.end) { if (end) H.move.end = end; H.move.way = way; } } } };
};
/** Standing about without a ball: how, after a run or not. */
export const waiting = (court, puff = 0, hows = 0) => async (s) => { const { H } = await court(s, 21, 9, 0), P = s.player; H.state = 'loose'; H.t = 1; H.move = null; const b = H.ball; b.place(P.x + 6, P.y + 0.12, P.z + 3); b.still = true; H.puff = puff; H.hows = hows; return { length: 4, each() { H.puff = puff; } }; };
/** A swing at nothing, `late` seconds off, and which of the ways to miss it is. */
export const missing = (take, late, n) => async (s) => { await take(s, 'Step up to the plate', ...fromHome(-1.4, 1.3), { r: 2 }); const B = s.stage.scene.children.find((o) => o.name === 'ballgame').userData.batting, P = B.plate; s.run(20, () => P.pitch && !P.gone); P.misses = n; const p = P.pitch, T = p.time - SWING + SLOW.keys + late; let done = false; P.free = true; P.want.y = P.mark.y = p.y + 0.5; s.run(4, () => P.t + 1 / 30 >= T - 0.1); return { length: 3.2, each(t, dt) { const on = !done && P.t + dt >= T; if (on) { done = true; B.button.fake = P.t + dt - T; } s.input.set('Space', on); } }; };
/** A rod at the lake wall, for as long as it takes: cast, wait, strike, play it, look at it. */
export const playfish = (fresh) => async (s) => {
  await fresh(s, 1893.9, 214.5, -2.75); s.run(2.6); const F = s.game.fishing; s.tap('KeyE'); s.run(1.2); const r = dice(5); let at = 0, was = '', want = 0.8;
  return { say: () => F.angler?.phase ?? '', length: 170, each(t, dt) { const a = F.angler; if (!a) return; if (a.phase !== was) { was = a.phase; at = 0; want = 0.5 + 0.6 * r(); } at += dt; const f = a.fish; s.input.set('KeyA', !!f && f.dir > 0); s.input.set('KeyD', !!f && f.dir < 0); s.input.set('Space', a.phase === 'ready' ? at > 0.8 : a.phase === 'load' ? at < want : a.phase === 'wait' ? a.biting && a.t > a.plan.at + 0.3 : f ? a.tension < a.limit * 0.84 && f.move.name !== 'jump' : a.phase === 'land' && at > 2.5 && Math.floor(t * 3) % 2 === 0); } };
};
