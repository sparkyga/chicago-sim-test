// Five crates, played to the end by people with a steadier or a shakier hand: the points must be what was planned, whatever the frame rate.
import { boot, dice, suite } from './boot.mjs';

const t = suite('crates'), s = await boot({ radius: 160, settings: { life: 0 } }), { game: g, player: P, input, store } = s, rnd = dice(Number(process.env.SIM_SEED ?? 11)), gauss = () => Math.sqrt(-2 * Math.log(1 - rnd() * 0.999999)) * Math.cos(6.2832 * rnd());
const part = (id, k) => { for (const m of g.sites.live.get(`courts:${id}`)?.root.children ?? []) if (m.userData[k]) return m.userData[k]; return null; };
Math.random = dice(5);
const PLACE = { 21: [225.6, -168.8], 35: [1651.6, 447.9], 33: [951.4, 1959.2], 20: [-175.2, 766.1], 22: [-69.2, -3125.4] };
let H = null;
const go = async (id) => { await s.put(...PLACE[id], 0); H = part(id, 'hoops'); return part(id, 'corner'); };
/** One round. `sd` and `bias` are the spread and the usual lateness of the hand in seconds, `dither` how long somebody looks before pressing. */
function play(corner, sd, bias, dither, dt = 1 / 60, each) {
  corner.play();
  const C = corner.crates;
  let want = 0, wait = 0, pressed = false, time = 0;
  const more = () => { want = bias + sd * gauss(); wait = dither * (0.2 + 0.4 * rnd()); };
  more();
  for (; time < 75 && C.phase !== 'card'; time += dt) {
    if (H.state === 'load' && H.move) { if (pressed && H.move.t + dt >= H.move.rise + 0.01 + dt / 2 + want) { input.set('Space', false); pressed = false; more(); } } else if (H.state === 'hands' && C.ready) { if ((wait -= dt) <= 0 && !pressed) { input.set('Space', true); pressed = true; } }
    s.frame(dt); each?.(C, time);
  }
  input.set('Space', false);
  const r = { points: C.points, thrown: C.n, left: C.clock, time, got: [...C.got], phase: C.phase };
  s.frame(dt);
  return r;
}
/** Only the game on the court, without the city around it: ten times as fast. */
const base = g.each.length, quick = (dt) => { g.act?.update(dt); H.each(dt); for (const f of g.each.slice(base)) f(dt); input.endFrame(); };
const med = (a, k = 0.5) => [...a].sort((x, y) => x - y)[Math.floor(a.length * k)];
/** Spread, bias and hesitation of five people, and the points the plan gives them. */
const HANDS = { 'first time': [0.12, 0.03, 1, 7], newcomer: [0.085, 0.02, 0.8, 10], ordinary: [0.06, 0.01, 0.6, 13], good: [0.042, 0, 0.45, 17], 'very good': [0.03, 0, 0.35, 21] };
const one = await go(35);
{
  const t0 = performance.now(), r = play(one, 0.03, 0, 0.35);
  t.ok(r.phase === 'card' && r.thrown === 25 && r.points > 9, `a whole round: ${r.points} points, ${r.thrown} balls, ${r.left.toFixed(1)} s left (${((performance.now() - t0) / 1000).toFixed(1)} s)`);
}
{
  const N = Number(process.env.ROUNDS ?? 40), off = [], frame = s.frame, t0 = performance.now();
  s.frame = quick;
  for (const [name, [sd, bias, dither, plan]] of Object.entries(HANDS)) { const R = Array.from({ length: N }, () => play(one, sd, bias, dither)), m = med(R.map((r) => r.points)); console.log(`     ${name.padEnd(10)} median ${m} (planned ${plan}), one in ten under ${med(R.map((r) => r.points), 0.1)} or over ${med(R.map((r) => r.points), 0.9)}, balls ${med(R.map((r) => r.thrown))}`); if (Math.abs(m - plan) > 2) off.push(`${name} ${m} instead of ${plan}`); }
  s.frame = frame;
  t.ok(!off.length, `medians of ${N} rounds are within 2 points of the plan${off.length ? `: ${off.join(', ')}` : ''} (${((performance.now() - t0) / 1000).toFixed(0)} s)`);
}
t.done();
