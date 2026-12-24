// Over the edge of the map on land, wherever it happens to be: on foot, by bike, cab and bus. Everybody gets home.
//   SPOTS=300 WHY=1 node tests/sim/run.mjs over-land      for more spots, and a line about each trip that did not come round by itself
import { boot, dice, pause, suite } from './boot.mjs';
import { clear, rim, trip } from './rim.mjs';

const t = suite('over-land'), s = await boot({ save: { xp: 1e6 } }), { game, garage: G, player: P, world: W } = s, rnd = dice(23), { at } = rim(W), bad = [], tally = {}, WHY = !!process.env.WHY;
for (let i = 0; i < 400 && !game.border?.openings.some((o) => o.plan); i++) { s.frame(); await pause(10); }
const begin = async (how, x, z, yaw) => { await s.go(x, z, { yaw }); G.retire(true); if (how !== 'foot') { G.summon(how); if (!G.riding) return false; G.current.yaw = yaw; } P.yaw = yaw; return true; };
/** Out and back, with everything one may expect of it. */
const over = async (how, x, z, yaw) => {
  const T = (tally[how] ??= { n: 0, out: 0, self: 0, magic: 0, far: -1e9 }), name = `${how} at ${x.toFixed(0)}, ${z.toFixed(0)}`;
  if (!(await begin(how, x, z, yaw))) return;
  const r = await trip(s, ['KeyW', 'ShiftLeft'], 45);
  T.n++; T.far = Math.max(T.far, r.most); if (r.most > 12) T.out++; if (r.veil) T.magic++; else if (r.home) T.self++;
  if (r.most > 91) bad.push(`${name} got ${r.most.toFixed(0)} m out`);
  if (r.jump > 3) bad.push(`${name} jumped ${r.jump.toFixed(1)} m`);
  if (!clear(s)) bad.push(`${name} in a wall at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`);
  if (r.most > 50 && !r.home && !r.veil && r.d > r.most - 12) bad.push(`${name} stays out at ${r.d.toFixed(0)} m`);
  if (WHY && r.most > 12 && !r.home) console.log(`     ${name}: ${r.most.toFixed(0)} m out, now ${r.d.toFixed(0)} at ${P.x.toFixed(0)}, ${P.z.toFixed(0)}${r.veil ? ', fetched' : ''}`);
  if (W.past(P.x, P.z)[0] > 0) { s.tap('KeyR'); if (!W.inPlay(P.x, P.z)) bad.push(`${name}: R leaves them out at ${P.x.toFixed(0)}, ${P.z.toFixed(0)}`); }
};

// ------------------------------------------------------ all along the line --
const N = Number(process.env.SPOTS ?? 90), KIND = ['foot', 'bike', 'cab', 'foot', 'bus'];
for (let k = 0, n = 0; n < N && k < N * 4; k++) { const [x, z, yaw] = at(rnd(), -9); if (W.surface(x, z).water) continue; await over(KIND[n++ % KIND.length], x, z, yaw); }
const past = Object.values(tally).reduce((a, b) => a + b.out, 0);
t.ok(!bad.length, `${N} spots on land, ${past} of them led out${bad.length ? `; ${bad.length} went wrong: ${bad.splice(0).slice(0, 10).join('; ')}` : ', and everybody got home'}`);

// -------------------------------------------------------------- the letter R --
{
  let n = 0;
  for (let k = 0; k < 240; k++) {
    const [x, z] = at(rnd(), 5 + rnd() * 90), c = W.surface(x, z);
    if (c.water || W.collision.blocked(x, z, c.y + 0.1, c.y + 1.7)) continue;
    if (!W.isReady(x, z, 40)) await s.go(x, z);
    Object.assign(P, { x, z, y: W.floor(x, z, c.y + 0.6).y, vx: 0, vy: 0, vz: 0, grounded: true }); s.frame(); n++;
    s.tap('KeyR');
    if (!W.inPlay(P.x, P.z)) bad.push(`${x.toFixed(0)}, ${z.toFixed(0)}`); else if (!clear(s)) bad.push(`in a wall from ${x.toFixed(0)}, ${z.toFixed(0)}`);
  }
  t.ok(n > 60 && !bad.length, `R brings people back from ${n} places outside${bad.length ? `, but not from ${bad.slice(0, 8).join('; ')}` : ''}`);
}
console.log(Object.entries(tally).map(([k, v]) => `     ${k}: ${v.n} trips, ${v.out} got past the works, ${v.self} came round by themselves, ${v.magic} were fetched, at most ${v.far.toFixed(0)} m out`).join('\n'));
t.done();
