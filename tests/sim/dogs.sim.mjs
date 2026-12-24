// Dogs on a leash: with their person, never farther than the leash is long, out of walls, on feet that hold still, and with a mind of their own.
import { WEAR } from '../../src/render/people';
import { boot, dice, pause, suite } from './boot.mjs';

Math.random = dice(+(process.env.SEED ?? 5)); // the same walks every time
const t = suite('dogs'), s = await boot({ radius: 420, save: { tutorial: true } }), { game, player: P, world: W, conditions: sky } = s, F = game.animals, all = F.dogs.all;
await pause(300); // the net of streets and sidewalks
const go = async (x, z) => { sky.time = new Date('2026-06-21T13:00:00-05:00'); await s.go(x, z); for (let i = 0; i < 900 && !W.isReady(P.x, P.z, 260); i++) { s.frame(); await pause(2); } F.fresh = true; s.run(0.5); };
/** Whoever walks by gets a dog, until there are a few: who has one is a matter of luck otherwise. */
const lend = (n, reach = 90) => { let have = all.filter((q) => !q.post && Math.hypot(q.c.x - P.x, q.c.z - P.z) < reach).length; for (const f of game.street.walkers.all) { if (have >= n) return; const p = f.p; if (Math.hypot(p.x - P.x, p.z - P.z) < reach && !all.some((d) => d.who === f) && p.mode === 'walk' && !(p.folk.wear & (WEAR.bag | WEAR.tray))) { all.push(F.dogs.join(f)); have++; } } };
const step = (x, z) => { P.x = x; P.z = z; P.y = W.surface(x, z).y; P.vx = P.vy = P.vz = 0; F.last = [x, z]; };

// ------------------------------------------------------------------ on a walk --
const bad = {}, note = (k, w) => { (bad[k] ??= []).push(w); }, told = () => Object.entries(bad).map(([k, l]) => `\n     ${k} ${l.length}x, ${l[0]}`).join(''), minds = new Set(); let looks = 0, most = 0, over = -9, close = 9, slide = 0, strain = 0, turn = 0;
for (const [x, z] of [[-307, -2215], [1480, 480], [-1430, 1816], [860, -3210], [-307, -2215]]) { // until enough of them have come by
  if (looks > 5000 && ['heel', 'ahead', 'sniff'].every((m) => minds.has(m))) break;
  await go(x, z); const last = new Map(); let f = 0;
  s.run(28, () => {
    if (f++ % 120 === 60) lend(5);
    most = Math.max(most, all.length);
    for (const d of all) {
      const c = d.c, p = d.who.p, D = Math.hypot(c.x - p.x, c.z - p.z), S = c.body.S, o = last.get(d), at = `${d.kind} at ${c.x.toFixed(1)}, ${c.z.toFixed(1)}, ${d.mind}`; looks++; minds.add(d.mind);
      if (![c.x, c.y, c.z, c.yaw, ...S.x].every(Number.isFinite)) { note('nowhere', at); continue; }
      over = Math.max(over, D - d.long); close = Math.min(close, D); if (W.collision.blocked(c.x, c.z, c.y + 0.1, c.y + 0.3)) note('in a wall', at);
      const y = W.surface(c.x, c.z); if (y.water) note('on the water', at); else if (Math.abs(F.land.ground(c.x, c.z, c.y + 0.1) - c.y) > 0.15) note('above or below the ground', at);
      if (o && o.n > 30) { // the first moments are spent finding its feet
        turn = Math.max(turn, Math.abs(Math.atan2(Math.sin(c.yaw - o.yaw), Math.cos(c.yaw - o.yaw))) * 60); if (Math.hypot(c.x - o.x, c.z - o.z) * 60 > 6) note('jumps', at);
        for (let i = 0; i < 4; i++) if (S.down[i] && o.down[i]) slide = Math.max(slide, Math.hypot(S.x[i] - o.fx[i], S.z[i] - o.fz[i]));
        if (c.body.strain > strain) { strain = c.body.strain; if (process.env.TELL) console.log(`strain ${(strain * 100).toFixed(1)} cm ${at} pace ${c.pace.toFixed(2)} spin ${S.spin.toFixed(2)} rate ${S.rate.toFixed(2)} run ${S.run.toFixed(1)} leap ${S.leap.toFixed(1)} down ${S.down.join('')} ahead ${[...S.ahead].map((v) => v.toFixed(2))} aside ${[...S.aside].map((v) => v.toFixed(2))} q ${[...S.q].map((v) => v.toFixed(2))} tall ${c.body.tall.toFixed(2)} hip ${c.body.q.hip.toFixed(2)} slope ${(F.land.ground(c.x - Math.sin(c.yaw) * 0.3, c.z - Math.cos(c.yaw) * 0.3, c.y + 0.1) - F.land.ground(c.x + Math.sin(c.yaw) * 0.3, c.z + Math.cos(c.yaw) * 0.3, c.y + 0.1)).toFixed(2)}`); }
      }
      last.set(d, { n: (o?.n ?? 0) + 1, x: c.x, z: c.z, yaw: c.yaw, down: [...S.down], fx: [...S.x], fz: [...S.z] });
    }
  });
}
t.ok(looks > 1500 && !Object.keys(bad).length && ['heel', 'ahead', 'sniff'].every((m) => minds.has(m)), `${looks} looks at up to ${most} dogs at a time: they heel, pull and sniff, and none is in a wall, on the water or in the air${told()}`);
// The leash is drawn four hundredths longer than it is, so that it can hang.
t.ok(over < 0.05 && close > 0.2, `no leash is longer than it is (over by ${(Math.max(0, over) * 100).toFixed(1)} cm), nobody walks through their dog (${close.toFixed(2)} m)`);
t.ok(slide < 0.005 && strain < 0.05 && turn < 6, `feet hold still (${(slide * 100).toFixed(2)} cm), legs reach them (${(strain * 100).toFixed(1)} cm short at most), turns up to ${turn.toFixed(1)} rad/s`);

// -------------------------------------------------- somebody stops, somebody comes --
{
  await go(-307, -2215); let d = null; s.run(30, () => { lend(1, 140); return !!(d = all.filter((q) => !q.post && Math.hypot(q.c.x - P.x, q.c.z - P.z) < 140)[0]); });
  const w = d?.who, moods = new Set(), said = new Set();
  const stay = () => { w.pace = 0; w.p.speed = 0; moods.add(d.c.mood); said.add(d.mind); };
  if (d) s.run(16, stay);
  t.ok(d && all.includes(d) && said.has('wait') && moods.has('sit') && Math.hypot(d.c.x - w.p.x, d.c.z - w.p.z) < 1.2, `its person stops: ${d?.kind} waits and sits down beside them (${[...moods].join(', ')})`);
  if (d) { const n = Math.ceil(Math.hypot(w.p.x + 2 - P.x, w.p.z + 0.5 - P.z) / 2), x0 = P.x, z0 = P.z; for (let i = 1; i <= n; i++) { step(x0 + ((w.p.x + 2 - x0) * i) / n, z0 + ((w.p.z + 0.5 - z0) * i) / n); s.run(0.1, stay); } said.clear(); let wag = 0; s.run(14, () => { stay(); wag = Math.max(wag, d.c.body.wag); }); t.ok(said.has('greet') && wag > 0.1, `the player stands there: it comes and wags its tail (${[...said].join(', ')})`); }
  if (d) { said.clear(); for (let i = 0; i < 60; i++) { step(w.p.x - 9 + i * 0.3, w.p.z + 1.6); P.vx = 9; s.run(1 / 30, stay); } t.ok(said.has('shy') || d.mind === 'shy', `somebody rushes past: it hides behind its person (${[...said].join(', ')})`); }
}

// ------------------------------------------------------------- one that has a place --
{
  await go(792, -2809); const it = () => all.find((q) => q.post), far = () => { const d = it(); return d ? Math.hypot(d.c.x - d.who.p.x, d.c.z - d.who.p.z) : 9; }; let worst = 0; s.run(20, () => !!it()); s.run(8, () => { worst = Math.max(worst, far()); });
  const there = !!it(); game.settings.life = 0; s.run(3); const still = !!it() && all.every((q) => q.post); game.settings.life = 1;
  await go(-307, -2215); s.run(1.5);
  t.ok(there && worst < 2.2 && still && !it(), `the neighbour's dog stays beside its person (${worst.toFixed(2)} m), with no street life as well, and only there`);
}
t.done();
