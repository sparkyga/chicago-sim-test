// Pictures of "Walk" at its moments, taken by somebody who walks beside him.
//   node tests/tools/making/walk.cjs out.png [--stage 2] [--cols 4] [--size 720x405] [--weather snow] [--season winter] [--third] [--phone] [--ui] moment[+seconds] ...     moments are T.now in walk/tale.ts
if (!process.env.URL) process.env.URL = `http://localhost:${process.env.PORT || 5173}/`;
const { writeFileSync } = require('fs'), { open } = require('../../browser/lib.cjs');
(async () => {
  const a = process.argv.slice(2), out = a.shift(), o = { cols: 4, size: '720x405', stage: 0 }, want = [];
  for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2); o[k] = ['third', 'ui', 'phone', 'nolamp'].includes(k) ? true : a[++i]; } else want.push(a[i]);
  const [w, h] = o.size.split('x').map(Number), st = { time: 'night', weather: o.weather ?? 'clear', season: o.season ?? 'summer' };
  const { b, p, errs } = await open({ w, h, settings: st, save: { tutorial: true, counts: o.stage ? { 'walk:at': Number(o.stage) } : {} }, ...(o.phone ? { device: { viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1' } } : {}) });
  const shots = [], start = { 0: [-1157, -3003], 2: [-1155.5, -3098], 3: [-1156.5, -3145], 4: [-1158.5, -3216], 5: [-1158, -3278] }[o.stage];
  await p.evaluate(async ([start, third, ui, nolamp, near]) => { window.NOLAMP = nolamp; window.NEAR = near;
    sim.store.data.camera.foot = third ? 'third' : 'first'; await sim.teleport(start[0], start[1], 0, 0);
    if (!ui) for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden';
    const { tales } = await import('/src/landmarks/walk.ts'), { follow } = await import('/tests/sim/walkbot.mjs');
    window.T = tales[0]; window.bot = (u, most = 300) => follow({ player: sim.game.player, garage: sim.game.garage, world: sim.world, quests: sim.game.quests, frame: (dt) => sim.advance(dt, dt) }, T, { until: u, most, near: Number(NEAR),  ...(NOLAMP ? { lamp: () => false } : {}) });
    let was = '', spent = 0; window.shot = async (now, s) => { const r = bot((T) => T.now === now); if (now !== was) { was = now; spent = 0; } const more = s - spent; spent = s; bot(() => false, more); await new Promise((q) => setTimeout(q, 60)); sim.hud?.tick?.(0.01); sim.draw(); return `${now} ${r.time.toFixed(0)} s, at ${(T.man.S + T.M.at.off).toFixed(1)}`; };
  }, [start, !!o.third, !!o.ui, !!o.nolamp, o.near ?? 3.4]);
  for (const m of want) { const [now, s] = m.split('+'), t0 = Date.now(); console.log(await p.evaluate(([n, s]) => shot(n, s), [now, Number(s ?? 0.03)]), ((Date.now() - t0) / 1000).toFixed(0) + 's'); shots.push([m, (await p.screenshot()).toString('base64')]); }
  const cols = Math.min(Number(o.cols), shots.length), rows = Math.ceil(shots.length / cols), q = await b.newPage({ viewport: { width: cols * w, height: rows * h } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px);font:600 15px sans-serif}div{position:relative}img{display:block;width:${w}px;height:${h}px}span{position:absolute;left:0;top:0;background:#000b;color:#fff;padding:2px 7px}</style>${shots.map(([m, s]) => `<div><img src="data:image/png;base64,${s}"><span>${m}</span></div>`).join('')}`);
  writeFileSync(out, await q.screenshot()); console.log(errs.length ? errs.join('\n').slice(0, 2500) : 'no console errors'); await b.close();
})();
