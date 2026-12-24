// node in.cjs out.png WxH cols [--phone] "js" "js" ...   The game at night on Division Street; each piece of js runs, then a picture of what the game shows.
// In there: P the module (parlor), at(x, z) shop to world, stand(x, z, dx, dz), run(s), play(s, who) lets a made-up player go on.
const { open } = require('../../../tests/browser/lib.cjs'); const { writeFileSync } = require('fs');
(async () => {
  const [out, size, cols, ...rest] = process.argv.slice(2), phone = rest[0] === '--phone'; if (phone) rest.shift(); const [w, h] = size.split('x').map(Number), t0 = Date.now();
  const { b, p, errs } = await open({ w, h, ...(phone ? { device: { viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true } } : {}), settings: { time: process.env.TIME ?? 'night' }, save: { tutorial: true, counts: JSON.parse(process.env.COUNTS ?? '{"pinball:in":1}'), quests: JSON.parse(process.env.QUESTS ?? '{}') } });
  await p.evaluate(async () => {
    const m = await import('/src/landmarks/pinball.ts'), plan = await import('/src/landmarks/pinball/plan.ts'), bot = await import('/tests/sim/pinbot.mjs'), rules = await import('/src/landmarks/pinball/ball.ts'), B = plan.builder(), g = sim.game;
    window.P = m; window.B = B; window.plan = plan;
    window.at = (x, z) => { const q = B.world(x, 0, z); return [q[0], q[2]]; };
    window.stand = (x, z, dx = 1, dz = 0) => { const [X, Z] = at(x, z), Q = g.player; Q.x = X; Q.z = Z; Q.y = x > 0 ? plan.SHOP.y : sim.world.surface(X, Z).y; Q.eyeY = Q.y + 1.66; Q.yaw = B.yaw(dx, dz); Q.pitch = 0; Q.vx = Q.vz = 0; g.rig.cut?.(); };
    window.run = (s, dt = 1 / 30) => sim.advance(s, dt);
    window.go = async (s) => { for (let i = 0; i < s * 2; i++) { sim.advance(0.5, 1 / 30); await new Promise((q) => setTimeout(q)); } }; // for whatever waits for somebody to finish speaking
    window.tap = (c) => { sim.game.input.set(c, true); sim.advance(1 / 30, 1 / 30); sim.game.input.set(c, false); sim.advance(1 / 30, 1 / 30); };
    window.play = (s, who = 'good') => { const r = m.parlor.play.round; if (!window.bot || window.bot.r !== r) window.bot = new bot.Player(r, bot.SKILL[who], 7, (k, d) => sim.game.input.set({ L: 'KeyA', R: 'KeyD', P: 'Space' }[k], d)); const step = r.step.bind(r); r.step = () => { window.bot.press(); step(); }; sim.advance(s, 1 / 30); r.step = step; };
    window.begin = () => { stand(14.25, 3.66); run(0.3); tap('KeyE'); };
    const [x, z] = at(-1.6, 1.4); await sim.teleport(x, z, B.yaw(1, 0), 0); run(1);
  });
  const shots = []; for (const js of rest) { const r = await p.evaluate(async (s) => { const v = await (0, eval)(`(async () => { ${s} })()`); sim.hud.tick(0.1); sim.draw(); return v; }, js); if (r !== undefined) console.log(JSON.stringify(r)); shots.push((await p.screenshot()).toString('base64')); }
  const n = Math.min(+cols, shots.length), q = await b.newPage({ viewport: { width: n * w, height: Math.ceil(shots.length / n) * h } }); await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${n},${w}px)}img{display:block;width:${w}px;height:${h}px}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`); writeFileSync(out, await q.screenshot());
  console.log(out, `${((Date.now() - t0) / 1000).toFixed(0)} s`, errs.length ? errs.join('\n').slice(0, 1800) : 'no console errors'); await b.close();
})();
