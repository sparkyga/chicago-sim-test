// A batter for the headless suites: waits for a pitch, puts the bat somewhere, and presses at an exact moment, whatever the frame rate.
import { SLOW } from '../../src/landmarks/baseball/button';
import { SWING } from '../../src/landmarks/baseball/swing';
import { YAW_OUT, fromHome } from '../../src/landmarks/wrigley/plan';

/** What belongs to the ballpark's game, once the player is there. */
export const ballgame = (s) => s.stage.scene.children.find((o) => o.name === 'ballgame').userData;
/** Stand beside the plate and begin a round. `seed` makes pitches and fielders the same every time. */
export async function step(s, mode = 'practice', seed = 0) {
  await s.put(...fromHome(-1.4, 1.3), YAW_OUT); s.run(0.4);
  const G = ballgame(s), B = G.batting;
  if (seed) { let a = seed; B.rnd = B.plate.rnd = () => (a = (a * 16807) % 2147483647) / 2147483647; }
  if (mode) { B.start(mode); s.frame(); }
  return { G, B };
}
/** On until something is so, or for `most` seconds. */
export const until = (s, is, most = 30, dt = 1 / 60) => { for (let t = 0; t < most; t += dt) { if (is()) return true; s.frame(dt); } return is(); };
/** Swing at the next pitch, `late` seconds after the right moment, with the ball `dx` beside and `dy` above the bat after the assist has done its part. `pitch` changes what is thrown.
 *  Gives the pitch, or null if none came. `code` is the button. */
export function swing(s, B, { late = 0, dx = 0, dy = 0.03, pitch = {}, dt = 1 / 60, code = 'Space', aim = true } = {}) {
  const P = B.plate, slow = s.input.padded ? SLOW.pad : s.game.hud.touch ? SLOW.touch : SLOW.keys;
  if (!until(s, () => (P.pitch && !P.gone && !P.asked) || !B.on || B.phase === 'over', 40, dt) || !P.pitch || P.gone || P.asked) return null;
  const p = Object.assign(P.pitch, pitch), T = p.time - SWING + late + slow;
  if (aim) { const A = P.assist; P.free = true; P.want.x = P.mark.x = p.r - dx / (1 - A); P.want.y = P.mark.y = p.y - dy / (1 - A); }
  while (P.t + dt < T) { s.frame(dt); if (P.pitch !== p) return null; }
  B.button.fake = P.t + dt - T; s.input.set(code, true); s.frame(dt); s.input.set(code, false);
  return p;
}
/** Until whatever has been hit has come to an end and the next pitch may come. */
export const rest = (s, B, dt = 1 / 60) => until(s, () => !B.on || ['ready', 'over', 'title'].includes(B.phase), 20, dt);
/** What is left of a round that should be over: a list of words, empty if all is well. */
export const gone = (s) => {
  const { game } = s, G = ballgame(s), B = G.batting, L = [], look = (n) => s.stage.scene.children.find((o) => o.name === n)?.visible, say = (v, w) => { if (v) L.push(w); };
  say(game.act, 'act'); say(game.avatar.root.children.find((o) => o.name === 'bat'), 'bat'); say(look('plate'), 'plate'); say(look('batting'), 'balls'); say(G.scores.score, 'board'); say(s.stage.zoom, 'lens'); say(!game.avatar.part('head').visible, 'head'); say(B.on, 'on');
  say(G.hawks.two.length, 'hawks'); say(G.crew.field.some((f) => f.p.hidden), 'hidden'); say(G.crew.arm !== null, 'arm'); say((game.avatar.hidden === 'none') === !!game.avatar.figure.ghost, 'ghost'); // hidden in first person, and only then
  return L;
};
/** A whole round with a list of swings, over and over; null lets one go. `o` goes to every swing. */
export function play(s, B, list, o = {}) {
  const P = B.plate, there = () => P.pitch && !P.gone && !P.asked;
  for (let i = 0; i < 260 && B.on && B.phase !== 'over'; i++) {
    const q = list[i % list.length];
    if (q) swing(s, B, { ...q, ...o }); else if (until(s, () => there() || B.phase === 'over', 40, o.dt)) until(s, () => !P.pitch || P.gone, 4, o.dt);
    if (B.round?.mode !== 'derby') rest(s, B, o.dt);
  }
  until(s, () => B.phase === 'over' || !B.on, 15, o.dt);
  return B.round;
}
