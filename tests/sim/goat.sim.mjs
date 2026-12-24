// Goat against the six regulars, played to the end by a bot: letters, turns and card are right, and the odds are what was planned.
import { boot, dice, suite } from './boot.mjs';

const t = suite('goat'), s = await boot({ radius: 160, settings: { life: 0 } }), { game: g, player: P, input, said } = s, rnd = dice(Number(process.env.SIM_SEED ?? 23)), gauss = () => Math.sqrt(-2 * Math.log(1 - rnd() * 0.999999)) * Math.cos(6.2832 * rnd());
Math.random = dice(9);
/** Court, who plays there, and how often somebody with a spread of 60 ms should beat them, in percent. */
const WHO = { curtis: [21, 225.6, -168.8, 93], milo: [7, -2648.3, -2836.9, 87], noor: [35, 1651.6, 447.9, 81], theresa: [33, 951.4, 1959.2, 58], lou: [20, -175.2, 766.1, 43], arlene: [22, -69.2, -3125.4, 26] };
const { sin, cos, atan2, hypot, abs } = Math;
let H = null, K = null;
const go = async ([id, x, z]) => { await s.put(x, z, 0); for (const m of g.sites.live.get(`courts:${id}`).root.children) if (m.userData.corner) { K = m.userData.corner; H = m.userData.hoops; } return K; };
const base = g.each.length, quick = (dt) => { g.act?.update(dt); H.each(dt); for (const f of g.each.slice(base)) f(dt); input.endFrame(); }, whole = (dt) => s.frame(dt);
/** Play a game. `sd` is how unsteady the hand is, in seconds, and `skip` how fast somebody presses Space who does not want to watch. Gives what happened. */
function play(frame, sd, dt = 1 / 60, skip = 0.1) {
  const G = K.goat, h = G.hoop, out = { time: 0, calls: 0, shots: 0, in: 0 };
  G.begin();
  let want = 0, spot = null, was = '', thrown = 0, idle = 0;
  const at = (x, z) => { P.x = x; P.z = z; P.y = K.court.at(x, z); P.vx = P.vz = P.vy = 0; P.yaw = atan2(x - h.x, z - h.z); };
  while (G.phase !== 'card' && out.time < 400) {
    if (G.phase !== was || G.calls !== out.calls) { was = G.phase; out.calls = G.calls; spot = null; }
    const act = G.phase === 'answer' || G.phase === 'call', runs = G.style === 'layup' || G.style === 'dunk';
    input.set('KeyW', false); input.set('ShiftLeft', false);
    if (H.state === 'load' && H.move) { if (H.move.t + dt >= H.move.rise + 0.01 + want) input.set('Space', false); /* the finger lifts somewhere in a frame, and the game hears of it at its end */ }
    else if (act && H.state === 'hands') {
      if (!spot) {
        want = sd * gauss();
        if (G.phase === 'answer' && !runs) spot = [G.called.x, G.called.z];
        else { const a = atan2(h.dz, h.dx) + (rnd() - 0.5) * 2, d = runs ? 6 : rnd() < 0.5 ? 3.5 : 4.5; spot = [h.x + cos(a) * d, h.z + sin(a) * d]; if (!runs) H.style = rnd() < 0.6 ? 'jump' : 'under'; }
        at(...spot); idle = 0;
      }
      idle += dt;
      if (runs) { P.yaw = atan2(P.x - h.x, P.z - h.z); input.set('KeyW', true); input.set('ShiftLeft', G.style === 'dunk'); if (hypot(P.x - h.x, P.z - h.z) < 3 && hypot(P.vx, P.vz) > (G.style === 'dunk' ? 4 : 2.6)) { input.set('Space', true); out.shots++; } } else if (G.ready && idle > 0.3) { input.set('Space', true); out.shots++; }
    } else if (G.skips && rnd() < skip) input.set('Space', true); else input.set('Space', false);
    frame(dt); out.time += dt;
  }
  input.set('Space', false); input.set('KeyW', false); input.set('ShiftLeft', false);
  Object.assign(out, { won: G.theirs === 4, mine: G.mine, theirs: G.theirs, calls: G.calls, phase: G.phase });
  frame(dt);
  return out;
}
const only = process.env.ONLY?.split(','), N = Number(process.env.GAMES ?? 60), off = [], odd = [], long = [], slow = [], twice = [];
for (const [id, where] of Object.entries(WHO)) {
  if (only && !only.includes(id)) continue;
  await go(where);
  const t0 = performance.now(), R = Array.from({ length: N }, () => play(quick, 0.06, 1 / 30)), won = Math.round((100 * R.filter((r) => r.won).length) / N), calls = R.reduce((a, r) => a + r.calls, 0) / N, time = R.reduce((a, r) => a + r.time, 0) / N;
  for (const r of R) if (r.phase !== 'card' || Math.max(r.mine, r.theirs) !== 4 || Math.min(r.mine, r.theirs) > 3) odd.push(`${id} ${r.phase} ${r.mine}:${r.theirs}`);
  console.log(`     ${id.padEnd(8)} beaten ${won} % (planned ${where[3]}), ${calls.toFixed(1)} calls, ${time.toFixed(0)} s a game, one in ten over ${R.map((r) => r.calls).sort((a, b) => a - b)[Math.floor(N * 0.9)]} calls (${((performance.now() - t0) / 1000).toFixed(1)} s)`);
  if (abs(won - where[3]) > 8 + 150 / Math.sqrt(N) * 0.5) off.push(`${id} ${won} for ${where[3]}`);
  if (time > 130) long.push(id);
  // Whoever skips nothing is not bored either, and does not hear the same thing over and over.
  const M = Math.min(12, N), Q = Array.from({ length: M }, () => { said.length = 0; const r = play(quick, 0.06, 1 / 30, 0), l = said.filter((x) => x.includes(': ')); l.forEach((x, i) => { if (l.slice(Math.max(0, i - 2), i).includes(x)) twice.push(x); }); return r; }), each = Q.reduce((a, r) => a + r.time, 0) / Q.reduce((a, r) => a + r.calls, 0);
  slow.push(each); if (each > 10) long.push(`${id} ${each.toFixed(1)} s a call`);
  H.leave();
}
t.ok(!odd.length, `every game ends with four letters for one of the two${odd.length ? `: ${odd.slice(0, 5).join(', ')}` : ''}`);
t.ok(!off.length, `the odds are as planned${off.length ? `: ${off.join(', ')}` : ''}`);
t.ok(!long.length, `no game drags on (${(slow.reduce((a, b) => a + b, 0) / slow.length).toFixed(1)} s a call for whoever watches everything)${long.length ? `: ${long.join(', ')}` : ''}`);
t.ok(!twice.length, `nobody says the same thing over and over${twice.length ? `: ${twice.slice(0, 5).join('; ')}` : ''}`);
void sin; void whole;
t.done();
