// Pictures of the seaplane in the game, one browser, one sheet.   node .v2/tools/plane/pic.cjs out.png [--cols 2] [--size 960x540] [--time noon] [--season summer] [--first] [--ui] [--phone portrait|landscape] view ...
// A view is  code | camera   The code runs with sim, v (the plane), adv(seconds, ...keys held). The camera is  right,up,ahead[,look up]  in metres beside the plane, or empty for the game's own view.
const { writeFileSync } = require('fs');
if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require('../../../tests/browser/lib.cjs');
(async () => {
  const a = process.argv.slice(2), out = a.shift(), views = [], o = { cols: 2, size: '960x540', at: '2400,1400,0' }, st = { weather: 'clear', season: 'summer', time: 'noon' };
  while (a.length) { const k = a.shift(); if (k === '--first' || k === '--ui') o[k.slice(2)] = true; else if (k.startsWith('--')) { const n = k.slice(2); if (n in st) st[n] = a.shift(); else o[n] = a.shift(); } else views.push(k); }
  if (o.near) st.viewRadius = Number(o.near);
  const [w, h] = o.phone ? (o.phone === 'portrait' ? [390, 844] : [844, 390]) : o.size.split('x').map(Number), { b, p, errs } = await open({ w, h, ...(o.phone ? { device: { viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true } } : {}), settings: st, save: { tutorial: true, xp: 9999, camera: { foot: 'third', ride: o.first ? 'first' : 'third' } } }), shots = [];
  await p.evaluate(async (at) => { await sim.teleport(...at); sim.garage.summon('plane'); window.v = sim.garage.current; sim.hud.waiting.length = 0; for (const e of document.querySelectorAll('.notes .note, .arrive')) e.remove(); { const put = sim.hud.put.bind(sim.hud); sim.hud.put = (n, s) => { if (!/^Unlocked|^New (in|gesture)/.test(n.textContent)) put(n, s); }; } window.adv = (s, ...k) => { for (const c of k) sim.input.set(c, true); sim.advance(s); for (const c of k) sim.input.set(c, false); }; sim.advance(0.5);
    // pick(n): choose from the mechanic's list as a player does (1 first flight, 2 landing, 3 tricks, 4 races). til(seconds, test, step): fly on until something is true.
    window.settle = async () => { for (let i = 0; i < 3000 && (!sim.game.settled || !sim.world.isReady(sim.player.x, sim.player.z, Math.min(400, sim.world.radius)) || !sim.game.sites.ready(sim.player.x, sim.player.z)); i++) { sim.advance(1 / 60); await new Promise((r) => setTimeout(r, 5)); } window.v = sim.garage.current; };
    window.pick = async (n) => { const g = sim.game, L = g.locals.list.find((l) => l.id === 'seaplane-mechanic'); g.goTo(1729, -604); await settle(); L.then(g); await 0; sim.advance(0.2); sim.input.set('Digit' + n, true); sim.advance(1 / 60); sim.input.set('Digit' + n, false); await new Promise((r) => setTimeout(r, 20)); await settle(); for (let i = 0; i < 400 && !sim.game.act; i++) { sim.advance(1 / 60); await new Promise((r) => setTimeout(r, 5)); } window.v = sim.garage.current; };
    window.til = (s, ok, each) => { for (let t = 0; t < s; t += 1 / 30) { each?.(t); sim.advance(1 / 30, 1 / 30); if (ok?.(t)) return t; } return s; };
  }, o.at.split(',').map(Number));
  for (const q of views) {
    const [code, cam] = q.split(/(?<!\|)\|(?!\|)/).map((s) => s.trim());
    await p.evaluate(async ([code, cam, ui]) => {
      await (0, eval)(`(async () => { ${code} })()`);
      for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = cam || !ui ? 'hidden' : '';
      if (!cam) { sim.draw(); return; }
      const n = cam.split(',').map(Number), c = sim.stage.camera, R = v.model.root.position, s = Math.sin(v.yaw), k = Math.cos(v.yaw), z = sim.stage.zoom; sim.stage.zoom = 0; sim.stage.lens();
      c.position.set(R.x + k * n[0] - s * n[2], v.y + 1.9 + n[1], R.z - s * n[0] - k * n[2]); c.lookAt(R.x, v.y + 1.9 + (n[3] || 0), R.z); sim.game.avatar.ghost('none'); sim.game.avatar.root.visible = true;
      sim.stage.render(0, c.position.y); sim.stage.zoom = z; sim.stage.lens();
    }, [code, cam, !!o.ui]);
    shots.push((await p.screenshot()).toString('base64'));
  }
  const cols = Math.min(Number(o.cols), shots.length), q = await b.newPage({ viewport: { width: cols * w, height: Math.ceil(shots.length / cols) * h } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px)}img{display:block}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
  writeFileSync(out, await q.screenshot()); console.log(out, errs.length ? errs.join('\n').slice(0, 1500) : 'no errors'); await b.close();
})();
