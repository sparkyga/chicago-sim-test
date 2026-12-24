// Pictures of a race in the real game, driven by a simple pilot:   node .v2/tools/race/film.cjs out.png course "what,what,..." [--cols 3] [--size 960x540] [--phone portrait|landscape] [--set '{"time":"night"}'] [--save '{...}'] [--pre js]
// what: stand (as "Go there" leaves one), card, fly, lights, a number of seconds into the race, gate:N (just before it), over, js:code
const { writeFileSync } = require('fs'), { open } = require('../../../tests/browser/lib.cjs');
(async () => {
  const [out, id, list, ...a] = process.argv.slice(2), o = { cols: 3, size: '960x540' };
  for (let i = 0; i < a.length; i += 2) o[a[i].slice(2)] = a[i + 1];
  const [w, h] = o.phone ? (o.phone === 'portrait' ? [390, 844] : [844, 390]) : o.size.split('x').map(Number);
  const { b, p, errs } = await open({ w, h, settings: JSON.parse(o.set ?? '{}'), save: { tutorial: true, xp: 9000, ...JSON.parse(o.save ?? '{}') }, ...(o.phone ? { device: { viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } } : {}) });
  await p.evaluate(async (lines) => {
    window.bot = { ...(await import('/tests/sim/pilot.mjs')), lines };
    const g = sim.game, R = g.races, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    window.R = R; sim.hud.waiting.length = 0; document.querySelector('.notes').remove(); // unlocks of the made-up save
    window.pilot = (sec, stop) => { for (let t = 0; t < sec; t += 1 / 60) {
      const r = R.on, I = sim.input; if (!r) break;
      if (r.state === 'run' && r.v?.hull) { if (bot.r !== r || r.t < bot.t) bot.p = new bot.Pilot(r.course, bot.lines[r.course.id]); bot.r = r; bot.t = r.t; r.v.auto = bot.p.drive(r.v, 1 / 60, r.next); }
      I.set('KeyW', r.state === 'lights' ? r.lamps === 3 && r.clock > 2.95 : r.state === 'run');
      sim.advance(1 / 60); if (stop?.(r)) break; } };
    window.settle = async () => { for (let i = 0; i < 3000 && (!g.settled || !sim.world.isReady(sim.player.x, sim.player.z, sim.world.radius) || !g.sites.ready(sim.player.x, sim.player.z)); i++) { sim.advance(1 / 60); await new Promise((r) => setTimeout(r, 5)); } };
  }, JSON.parse(require('fs').readFileSync(`${__dirname}/../../../tests/sim/lines.json`)));
  if (o.pre) await p.evaluate(o.pre);
  const shots = [];
  for (const k of list.split(list.includes('|') ? '|' : ',')) {
    await p.evaluate(async ([id, k]) => {
      if (k.startsWith('js:')) await (0, eval)(`(async () => { ${k.slice(3)} })()`);
      else if (k === 'stand' || k === 'card') { R.visit(id); await settle(); sim.advance(0.5); if (k === 'stand') { R.close(); sim.advance(0.3); } }
      else if (!R.on) { R.begin(id, k === 'fly'); await settle(); }
      if (k === 'fly') sim.advance(0.4); else if (k === 'lights') { if (R.on.state === 'fly') pilot(3.2); pilot(1.6); }
      else if (/^[\d.]+$/.test(k)) pilot(400, (r) => r.state === 'run' && r.time >= +k); else if (k.startsWith('gate:')) pilot(400, (r) => r.next >= +k.slice(5)); else if (k === 'over') { pilot(600, (r) => r.state === 'over'); pilot(2); }
      sim.hud.tick(0.01); sim.draw();
    }, [id, k]);
    shots.push((await p.screenshot()).toString('base64')); console.log(k, await p.evaluate(() => R.on ? `${R.on.state} ${R.on.time.toFixed(2)} gate ${R.on.next} v ${R.on.v?.speed.toFixed(1)} missed ${R.on.misses}` : 'no race'));
  }
  const cols = Math.min(+o.cols, shots.length), q = await b.newPage({ viewport: { width: cols * w, height: Math.ceil(shots.length / cols) * h } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px)}img{display:block;width:${w}px;height:${h}px}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
  writeFileSync(out, await q.screenshot()); console.log(out, errs.length ? errs.join('\n').slice(0, 2500) : 'no errors'); await b.close();
})().catch((e) => { console.log(e.message.slice(0, 600)); process.exit(1); });
