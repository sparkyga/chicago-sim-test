// One picture of each bench at a chosen second, in one browser: node .v2/tools/benches-sheet.cjs out.jpg geese:28.4 race:8.9 … [--time night] [--season winter] [--weather snow] [--phone WxH] [--cols 3] [--size 640x360]
const { writeFileSync } = require('fs'), { open } = require('../../tests/browser/lib.cjs');
(async () => {
  const a = process.argv.slice(2), out = a.shift(), list = [], o = { size: '640x360', cols: 3 }, st = {};
  for (let i = 0; i < a.length; i++) { if (!a[i].startsWith('--')) { list.push(a[i].split(':')); continue; } const k = a[i].slice(2); if (['time', 'season', 'weather'].includes(k)) st[k] = a[++i]; else o[k] = a[++i]; }
  const [w, h] = (o.phone ?? o.size).split('x').map(Number), { b, p, errs } = await open({ w, h, settings: st, save: { tutorial: true, xp: 1e5 }, ...(o.phone ? { device: { viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true } } : {}) }), shots = [];
  for (const [id, t] of list) {
    await p.evaluate(async ([id, t, bare]) => {
      const { NOOKS } = await import('/src/landmarks/plates/list.ts'), PL = (await import('/src/landmarks/plates.ts')).playing, n = NOOKS.find((q) => q.id === id); if (sim.game.act) sim.game.leaveAct(); document.body.classList.toggle('bare', bare); sim.store.data.camera.foot = 'first';
      await sim.teleport(n.x - Math.sin(n.yaw) * 0.95, n.z - Math.cos(n.yaw) * 0.95, n.yaw, 0); sim.advance(1.2, 1 / 30); tap('KeyE'); for (let i = 0; i < 200 && !PL.now; i++) sim.advance(1 / 30, 1 / 30); for (let i = 0; i < 3000 && PL.now && PL.now.t < t; i++) sim.advance(1 / 30, 1 / 30); await new Promise((r) => setTimeout(r, 60)); document.querySelector('.notes')?.replaceChildren(); sim.draw();
    }, [id, +t, !o.phone]); shots.push((await p.screenshot()).toString('base64'));
  }
  const c = Math.min(+o.cols, shots.length), rows = Math.ceil(shots.length / c), q = await b.newPage({ viewport: { width: c * w, height: rows * h } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${c},${w}px)}img{display:block}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`); writeFileSync(out, await q.screenshot({ type: 'jpeg', quality: 82 })); console.log(out, errs.length ? errs.join('\n').slice(0, 900) : 'ok'); await b.close();
})();
