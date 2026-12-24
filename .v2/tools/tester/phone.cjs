// Somebody on a phone: start, tutorial by thumb, map, a game, the phone turned in the middle, a teleport away.
const { start } = require('./rig.cjs');
(async () => {
  const r = await start({ phone: true, settings: { time: 'sunset', weather: 'clear', season: 'summer', auto: false, viewRadius: 320, renderScale: 0.7, shadows: false }, save: process.argv[2] === 'known' ? { v: 1, tutorial: true, xp: 1300, counts: { 'rounds:homer': 1 } } : null }), { p, ctx } = r;
  const cdp = await ctx.newCDPSession(p), T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([id, x, y]) => ({ id, x, y })) });
  await r.snap('start');
  await p.tap('.go'); await r.pause(); await r.frame('started', 1.5);
  // Left thumb walks, then the right side looks.
  await T('touchStart', [[1, 90, 640]]); await T('touchMove', [[1, 90, 580]]); await r.run(() => sim.advance(3, 1 / 30)); await r.frame('walking'); await T('touchEnd', []);
  await T('touchStart', [[2, 300, 420]]); for (let i = 1; i < 8; i++) await T('touchMove', [[2, 300 - i * 16, 420]]); await T('touchEnd', []); await r.run(() => sim.advance(0.3, 1 / 30)); await r.frame('looked');
  // Rides button.
  const btn = async (re) => { const b = await p.evaluateHandle((s) => [...document.querySelectorAll('button')].find((e) => e.offsetParent !== null && new RegExp(s).test(e.textContent)), re); const box = b.asElement() && await b.asElement().boundingBox(); if (!box) return false; await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); return true; };
  console.log('rides', await btn('^Rides')); await p.waitForTimeout(500); await r.snap('garage');
  await r.run(() => sim.menu.close()); await r.run(() => { sim.store.data.tutorial = true; sim.game.tutorial.stop(false); sim.advance(1, 1 / 30); });
  await r.run(async () => { sim.game.goTo(-478, -3104, { face: [-482.5, -3100.3] }); for (let i = 0; i < 600 && !sim.game.settled; i++) { sim.advance(1 / 30); await new Promise((q) => setTimeout(q, 20)); } sim.advance(1, 1 / 30); });
  await r.frame('at the plate');
  await r.run(() => { tap('KeyE'); sim.advance(0.3, 1 / 30); if (sim.game.asking) tap('Digit1'); sim.advance(2, 1 / 30); }); await r.frame('batting upright');
  await p.setViewportSize({ width: 852, height: 393 }); await p.waitForTimeout(300); await r.run(() => sim.advance(0.5, 1 / 30)); await r.frame('turned in the middle');
  await r.run(() => { for (let i = 0; i < 80; i++) { const b = sim.stage.scene.children.find((o) => o.name === 'ballgame')?.userData.batting; if (b?.phase === 'pitch' && b.t > 0.3) { sim.input.set('Space', true); sim.advance(0.1, 1 / 60); sim.input.set('Space', false); break; } sim.advance(0.1, 1 / 30); } sim.advance(2, 1 / 30); }); await r.frame('after a swing, sideways');
  await p.setViewportSize({ width: 393, height: 852 }); await p.waitForTimeout(300); await r.run(() => sim.advance(0.5, 1 / 30)); await r.frame('and back upright');
  console.log(JSON.stringify(await r.run(() => ({ act: sim.game.act?.title ?? null, playing: document.body.classList.contains('playing') }))));
  await r.run(() => { sim.menu.open('map'); }); await p.waitForTimeout(800); await r.snap('map from the game');
  const tele = await r.run(() => { const m = sim.menu.map; return { stuck: sim.game.stuck, btns: [...document.querySelectorAll('.menu button')].filter((b) => b.offsetParent).map((b) => b.textContent).slice(0, 12) }; }); console.log(JSON.stringify(tele));
  await r.run(() => sim.menu.close()); await r.frame('back in the game', 0.5);
  await r.run(async () => { sim.game.goTo(2067, 655); for (let i = 0; i < 600 && !sim.game.settled; i++) { sim.advance(1 / 30); await new Promise((q) => setTimeout(q, 20)); } sim.advance(1, 1 / 30); }); await r.frame('home by goTo');
  console.log(JSON.stringify(await r.run(() => ({ act: sim.game.act?.title ?? null, playing: document.body.classList.contains('playing'), notes: notes() }))));
  await r.sheet(`/tmp/v2out/play/phone${process.argv[2] ? '-' + process.argv[2] : ''}.png`, 5, 0.75); await r.end();
})();
