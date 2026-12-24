// On a phone: a derby at Wrigley Field, the phone turned in the middle, a menu, and away.
const { start } = require('./rig.cjs');
(async () => {
  const r = await start({ phone: true, settings: { time: 'noon', weather: 'clear', season: 'summer', auto: false, viewRadius: 320, renderScale: 0.7, shadows: false }, save: { v: 1, tutorial: true, xp: 1300, counts: { 'rounds:homer': 1 }, hoods: ['Wrigleyville'], places: ['wrigley'], known: ['scooter', 'swan', 'moped', 'cab', 'top:flag', 'top:parka', 'gesture:fly'] } }), { p } = r;
  await p.tap('.go'); await r.pause();
  await r.run(async () => { sim.game.goTo(-480.5, -3101.7, { face: [-482.5, -3100.3] }); for (let i = 0; i < 600 && !sim.game.settled; i++) { sim.advance(1 / 30); await new Promise((q) => setTimeout(q, 20)); } sim.advance(1, 1 / 30); });
  await r.frame('at the plate');
  const mode = Number(process.argv[2] ?? 2);
  await r.run((m) => { tap('KeyE'); }, mode); await p.waitForTimeout(150); await r.run(() => sim.advance(0.2, 1 / 30)); await r.frame('asked'); await r.run((m) => { tap(`Digit${m}`); }, mode); await p.waitForTimeout(150); await r.run(() => sim.advance(4.2, 1 / 30)); await r.frame('begun');
  const swing = () => r.run(() => { const b = sim.stage.scene.children.find((o) => o.name === 'ballgame').userData.batting; for (let i = 0; i < 400; i++) { const k = b.peek(); if (k.phase === 'pitch' && k.t > (k.pitch?.time ?? 0.5) - 0.2) { sim.input.set('Space', true); sim.advance(0.05, 1 / 60); sim.input.set('Space', false); return k.t; } sim.advance(1 / 60, 1 / 60); } return null; });
  console.log('swing', await swing()); await r.run(() => sim.advance(0.6, 1 / 60)); await r.frame('swung');
  await p.setViewportSize({ width: 852, height: 393 }); await p.waitForTimeout(250); await r.run(() => sim.advance(1.2, 1 / 30)); await r.frame('turned while the ball flies');
  console.log('swing', await swing()); await r.run(() => sim.advance(1.2, 1 / 60)); await r.frame('sideways, next one');
  await p.setViewportSize({ width: 393, height: 852 }); await p.waitForTimeout(250); await r.run(() => sim.advance(0.5, 1 / 30)); await r.frame('back upright');
  await r.run(() => sim.menu.open('journal')); await p.waitForTimeout(400); await r.snap('journal in the middle'); await r.run(() => sim.menu.close()); await r.run(() => sim.advance(1, 1 / 30)); await r.frame('after the journal');
  console.log(JSON.stringify(await r.run(() => ({ act: sim.game.act?.title ?? null, note: sim.game.act?.note, playing: document.body.classList.contains('playing') }))));
  await r.run(async () => { sim.game.goTo(2067, 655); for (let i = 0; i < 600 && !sim.game.settled; i++) { sim.advance(1 / 30); await new Promise((q) => setTimeout(q, 20)); } sim.advance(1, 1 / 30); }); await r.frame('teleported away');
  console.log(JSON.stringify(await r.run(() => ({ act: sim.game.act?.title ?? null, playing: document.body.classList.contains('playing'), camera: sim.store.data.camera, notes: notes() }))));
  await r.sheet(`/tmp/v2out/play/phone2.png`, 5, 0.62); await r.end();
})();
