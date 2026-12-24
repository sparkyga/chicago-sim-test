// A link to a spot, "…/#2436N-912W": for somebody new, for somebody who has played before, and while the game runs. And the button that makes one.
const { open, suite } = require('./lib.cjs');
const t = suite('links'), all = [];
const card = (p) => p.evaluate(() => [...document.querySelectorAll('.card button')].filter((e) => !e.hidden).map((e) => e.textContent));
const land = (p) => p.evaluate(async () => { const t0 = performance.now(); do { sim.advance(1 / 30); await new Promise((r) => setTimeout(r, 8)); } while (!sim.game.settled && performance.now() - t0 < 60000); sim.advance(0.3); return [sim.player.x, sim.player.z]; });
const S = { viewRadius: 200, renderScale: 0.5, shadows: false };
/** Metres between the player and an address. */
const off = (p, a) => p.evaluate((a) => { const F = sim.game.finder, q = F.search(a, 1)[0]; return Math.hypot(q.x - sim.player.x, q.z - sim.player.z); }, a);

async function fresh() {
  const { b, p, errs } = await open({ w: 1280, h: 720, start: false, q: '#2436N-912W', settings: S });
  const c = await card(p), hash = await p.evaluate(() => location.hash), before = await p.evaluate(() => sim.store.data.at);
  await p.click('.go'); await land(p); const d = await off(p, '2436 N 912 W'), task = await p.evaluate(() => document.querySelector('.task').hidden ? '' : document.querySelector('.ttext').textContent);
  t.ok(c.join() === 'Start at 2436 N, 912 W,Go to the beach' && hash === '' && d < 30 && /Look around/.test(task), `somebody new: "${c.join('", "')}", ${d.toFixed(0)} m from the address, and the first steps begin there`);
  t.ok(!before || Math.abs(before.x) < 1e9, 'looking at the card alone moves nobody');
  all.push(...errs); await b.close();
}
async function known() {
  const at = { x: -459, z: -3018, yaw: 0.3 }, { b, p, errs } = await open({ w: 1280, h: 720, start: false, q: '#2436n-912w', settings: S, save: { xp: 640, tutorial: true, at } });
  const c = await card(p), kept = await p.evaluate(() => sim.store.data.at);
  t.ok(c[0] === 'Start at 2436 N, 912 W' && /^Continue in /.test(c[1]) && Math.hypot(kept.x - at.x, kept.z - at.z) < 1, `somebody who has played: "${c.join('", "')}", and the place in the save is still the old one`);
  await p.click('.card .plain'); let q = await land(p); t.ok(Math.hypot(q[0] - at.x, q[1] - at.z) < 12, `"${c[1]}" goes on where one was`);
  // While the game runs, in the same tab.
  await p.evaluate(() => { said(); location.hash = '#3750N-450W'; }); await p.waitForTimeout(120); await land(p); const d = await off(p, '3750 N 450 W'), r = await p.evaluate(() => ({ said: sim.hud.told.map((q) => q.text).filter((t) => /^This is/.test(t)).pop() ?? said(), hash: location.hash, menu: sim.menu.isOpen })); q = [await p.evaluate(() => sim.player.x), await p.evaluate(() => sim.player.z)];
  t.ok(d < 40 && /This is 3750 N, 450 W/.test(r.said) && r.hash === '' && !r.menu, `a link in the same tab: ${d.toFixed(0)} m from the address (${r.said.slice(0, 60)})`);
  await p.evaluate(() => { location.hash = '#nowhere'; }); await p.waitForTimeout(120); await p.evaluate(() => sim.advance(0.5));
  t.ok(await p.evaluate(([x, z]) => Math.hypot(sim.player.x - x, sim.player.z - z) < 2 && location.hash === '', q), 'one that says nothing changes nothing');
  // The button on the card of the map makes one, and it leads back to the same spot.
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await p.evaluate(() => { sim.menu.open('map'); sim.menu.map.select({ x: 1347, z: -160, label: 'Here' }, 1); }); await p.click('.spot >> text=Copy this spot'); await p.waitForTimeout(80);
  const text = await p.evaluate(() => navigator.clipboard.readText()), b2 = await p.evaluate((u) => { const m = /#(.*)$/.exec(u), q = sim.game.finder.search(m[1], 1)[0]; return q ? Math.hypot(q.x - 1347, q.z + 160) : 1e9; }, text), says = await p.evaluate(() => [...document.querySelectorAll('.spot button')].some((e) => e.textContent === 'Copied'));
  t.ok(/^http:\/\/localhost:\d+\/.*#\d+N-\d+[EW]$/.test(text) && b2 < 3 && says, `"Copy this spot" gives ${text}, ${b2.toFixed(1)} m from where it was made`);
  all.push(...errs); await b.close();
}
async function odd() {
  // In the lake, and far outside. Nobody drowns, nobody is lost.
  for (const [q, want] of [['#2400N-300E', 'on the lake'], ['#9900N-9900W', 'outside the map'], ['#%E0%A4%A', 'broken']]) {
    const { b, p, errs } = await open({ w: 960, h: 540, start: false, q, settings: S }), c = await card(p); await p.click('.go'); await land(p);
    const r = await p.evaluate(() => { sim.advance(1); return { y: sim.player.y, play: sim.world.inPlay(sim.player.x, sim.player.z), swim: sim.player.swimming, ride: sim.garage.def?.id ?? '', x: sim.player.x, z: sim.player.z }; });
    t.ok(r.play && Number.isFinite(r.y) && !errs.length, `${want} (${q}): "${c[0]}", then ${r.ride ? `in the ${r.ride}` : r.swim ? 'swimming' : 'on dry land'}`);
    all.push(...errs); await b.close();
  }
}
(async () => { await Promise.all([fresh(), known()]); await odd(); t.end(all); })();
