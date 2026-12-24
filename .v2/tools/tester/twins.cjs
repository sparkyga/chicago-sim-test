// The same places in version 1 and now, from where a player arrives, side by side on one sheet.
//   URL=… OLD=http://localhost:5201/ node .v2/tools/tester/twins.cjs out.png [--night|--winter|--third] "name:x,z,lookX,lookZ" …     Without OLD only the new one.
const { writeFileSync } = require('fs'), path = require('path'), { open } = require(path.join(__dirname, '../../../tests/browser/lib.cjs'));
(async () => {
  const a = process.argv.slice(2), out = a.shift(), flags = a.filter((q) => q.startsWith('--')), list = a.filter((q) => !q.startsWith('--')).map((q) => { const [n, p] = q.split(':'); return [n, ...p.split(',').map(Number)]; });
  const settings = { time: flags.includes('--night') ? 'night' : 'noon', season: flags.includes('--winter') ? 'winter' : 'summer' }, W = 800, H = 450, sites = [...(process.env.OLD ? [['V1', process.env.OLD]] : []), ['now', process.env.URL]];
  const shots = await Promise.all(sites.map(async ([tag, url]) => {
    process.env.URL = url; const o = open({ w: W, h: H, settings }), { b, p, errs } = await o, l = [];
    await p.addStyleTag({ content: 'body > :not(canvas):not(:has(canvas)), .hud, #hud { visibility: hidden !important }' });
    for (const [n, x, z, lx, lz] of list) {
      const s = await p.evaluate(async ([x, z, lx, lz, third]) => { const yaw = Math.atan2(-(lx - x), -(lz - z)); sim.store.data.camera && (sim.store.data.camera.foot = third ? 'third' : 'first'); await sim.teleport(x, z, yaw); for (let i = 0; i < 90; i++) { sim.advance(1 / 30); await new Promise((r) => setTimeout(r, 12)); } sim.player.yaw = yaw; sim.player.pitch = 0.08; sim.advance(0.05); sim.draw(); const r = sim.stage.renderer.info.render; return `${r.calls} calls, ${(r.triangles / 1000).toFixed(0)}k`; }, [x, z, lx, lz, flags.includes('--third')]);
      l.push([`${n} ${tag}: ${s}`, (await p.screenshot({ type: 'jpeg', quality: 80 })).toString('base64')]);
    }
    if (errs.length) console.log(tag, 'ERRORS', errs.slice(0, 3).join(' | ').slice(0, 500));
    return { b, p, l };
  }));
  const rows = list.map((_, i) => shots.map((q) => q.l[i])), pg = shots[0].p;
  await pg.goto('about:blank'); await pg.setViewportSize({ width: W * sites.length, height: H * list.length });
  await pg.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${sites.length},${W}px)">${rows.flat().map(([t, d]) => `<div style="position:relative;height:${H}px"><img src="data:image/jpeg;base64,${d}" width=${W}><b style="position:absolute;left:6px;top:${H - 24}px;font:14px sans-serif;background:#000a;color:#fff;padding:2px 6px">${t}</b></div>`).join('')}`);
  writeFileSync(out, await pg.screenshot()); console.log(rows.flat().map((r) => r[0]).join('\n')); for (const q of shots) await q.b.close();
})();
