// Lincoln Park Zoo on a phone: say hello, milk the cow and ride the carousel with real touches.
const { devices } = require('playwright'), { open, suite } = require('./lib.cjs');
const t = suite('zoo-phone');

(async () => {
  const { b, p, errs, ctx } = await open({ device: { ...devices['iPhone 14 Pro'], deviceScaleFactor: 1 }, settings: { viewRadius: 320, renderScale: 0.6, shadows: false } }), cdp = await ctx.newCDPSession(p);
  /** Touch the prompt or a round button by its words. Says what was in the way, or null when it is not there. */
  const touch = async (re) => {
    const at = await p.evaluate((re) => {
      sim.draw();
      const e = [...document.querySelectorAll('.prompt, .pads button')].find((e) => new RegExp(re).test(e.textContent) && e.offsetParent !== null);
      if (!e) return null;
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
      return { x, y, over: top === e || e.contains(top) ? '' : top?.className || top?.tagName };
    }, re);
    if (!at) return null;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ id: 3, x: at.x, y: at.y }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await p.waitForTimeout(70); await p.evaluate(() => sim.advance(0.12));
    return at.over || 'touched';
  };
  const act = () => p.evaluate(() => sim.game.act?.title ?? null);

  let r = await p.evaluate(async () => { await sim.teleport(1433.5, 161.9, -1.57); sim.advance(1); return [sim.store.data.counts['zoo:camel'] ?? 0, sim.store.data.xp]; });
  let hit = null; for (let i = 0; i < 20 && !hit; i++) { hit = await touch('Say hello to the camel'); if (!hit) await p.evaluate(() => sim.advance(1)); }
  let now = await p.evaluate(() => [sim.store.data.counts['zoo:camel'] ?? 0, sim.store.data.xp]);
  t.ok(hit === 'touched' && now[0] === 1 && now[1] === r[1] + 10, `a touch says hello (${hit}, ${now[1] - r[1]} XP)`);

  r = await p.evaluate(async () => { await sim.teleport(1358, 262, 0); sim.advance(1); Object.assign(sim.player, { x: 1358.7, z: 252.6, yaw: -1.2 }); sim.advance(0.5); return sim.store.data.xp; });
  hit = await touch('Milk the cow'); const on = await act();
  let n = 0; while (n < 40 && (await act())) if (!(await touch(n++ % 2 ? '^Right' : '^Left'))) break;
  now = await p.evaluate(() => { sim.advance(3); return [sim.game.act?.title ?? null, sim.store.data.counts['zoo:milk'] ?? 0, sim.store.data.xp]; });
  t.ok(hit === 'touched' && on === 'Milking' && now[0] === null && now[1] === 1 && now[2] >= r + 15, `two thumbs milk the cow (${hit}, ${n} pulls, ${now[2] - r} XP)`);

  await p.evaluate(async () => { await sim.teleport(1448, -167, -1.55); sim.advance(1.5); for (let i = 0; i < 24 && !/^Ride/.test(sim.game.prompts.current?.label ?? ''); i++) { sim.player.yaw = -1.5; sim.input.set('KeyW', true); sim.advance(0.25); sim.input.set('KeyW', false); } });
  hit = await touch('Ride the'); await p.evaluate(() => sim.advance(3)); const up = await act(), off = await touch('Get off'); await p.evaluate(() => sim.advance(0.5));
  t.ok(hit === 'touched' && /^On the /.test(up ?? '') && off === 'touched' && (await act()) === null, `and one gets on and off the carousel (${up}, ${off})`);
  t.end(errs);
  await b.close();
})();
