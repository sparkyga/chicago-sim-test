// node film.cjs out.jpg "setup js" "person js" step n [--cols N] [--size 260] [--side deg] [--dist m] [--up m]   Film strip of somebody during a game: camera close by, turning with them.
const { writeFileSync, readFileSync } = require('fs');
process.argv[1] = '/x/batting.cjs';
const { open } = require('../../../tests/browser/lib.cjs');
(async () => {
  const a = process.argv.slice(2), o = { cols: 8, size: 250, side: 70, dist: 4.2, up: 1.2, time: 'noon', fov: 34 }, pos = []; for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) o[a[i].slice(2)] = a[++i]; else pos.push(a[i]);
  const [out, setup, who, step, n] = pos, S = Number(o.size), { b, p, errs } = await open({ w: S, h: S, settings: { time: o.time }, save: { tutorial: true, xp: 5000 } });
  await p.evaluate(readFileSync(__dirname + '/page.js', 'utf8')); await p.evaluate(`(async () => { ${setup}\n })()`);
  await p.evaluate(() => { for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; });
  const shots = [];
  for (let i = 0; i < Number(n); i++) {
    const t = await p.evaluate(([who, o, i]) => { const q = (0, eval)(who), C = sim.stage.camera, a = q.yaw + (Number(o.side) * Math.PI) / 180, d = Number(o.dist); window.fx = window.fx === undefined ? q.x : fx + (q.x - fx) * 1; window.fz = q.z; C.position.set(q.x + Math.sin(a) * d, q.y + Number(o.up), q.z + Math.cos(a) * d); C.lookAt(q.x, q.y + 0.95, q.z); C.fov = Number(o.fov); C.aspect = 1; C.updateProjectionMatrix(); C.updateMatrixWorld(); for (const g of sim.stage.scene.children) if (/people|ground/.test(g.name)) g.userData.ground?.people.update(C.position); sim.stage.render(0, 2); return (window.X?.B?.latest?.t ?? window.Y?.S?.since ?? i).toFixed?.(2) ?? i; }, [who, o, i]);
    shots.push([t, (await p.screenshot({ type: 'jpeg', quality: 88 })).toString('base64')]);
    await p.evaluate((s) => sim.advance(s, s / Math.ceil(s * 60)), Number(step));
  }
  const cols = Number(o.cols), rows = Math.ceil(shots.length / cols), q = await b.newPage({ viewport: { width: cols * S, height: rows * S } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${S}px);font:600 12px sans-serif}div{position:relative}img{display:block}span{position:absolute;left:0;top:0;background:#000b;color:#fff;padding:0 4px}</style>${shots.map(([n, s]) => `<div><img src="data:image/jpeg;base64,${s}"><span>${n}</span></div>`).join('')}`); await q.waitForTimeout(120);
  writeFileSync(out, await q.screenshot({ type: 'jpeg', quality: 86 })); console.log(out, errs.join('\n').slice(0, 800)); await b.close();
})();
