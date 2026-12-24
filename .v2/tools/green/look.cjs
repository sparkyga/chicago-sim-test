// Many spots under many conditions in one browser, with draw calls and triangles for each (shadows included).
//   node .v2/tools/green/look.cjs .v2/tools/green/spots.json $OUT/pics/before --cond summer,snow [--only 1,2,roscoe] [--size 640x360] [--lite] [--near 560] [--pre js]
// Run it from the top of the repository. URL or PORT says which game server. The conditions are listed below.
const { writeFileSync, readFileSync, mkdirSync } = require('fs');
process.env.URL ??= `http://localhost:${process.env.PORT}/`;
const R = process.cwd();
const { open } = require(`${R}/tests/browser/lib.cjs`);
const a = process.argv.slice(2), spots = JSON.parse(readFileSync(a.shift(), 'utf8')), out = a.shift(), o = { cond: 'summer', size: '640x360', cols: '4' };
while (a.length) { const k = a.shift().slice(2); if (k === 'lite') o.lite = 1; else o[k] = a.shift(); }
const COND = {
  summer: ['2026-07-01T13:30:00-05:00', {}], fall: ['2026-10-22T14:00:00-05:00', {}], spring: ['2026-05-04T13:00:00-05:00', {}],
  winter: ['2026-01-20T12:30:00-06:00', {}], snow: ['2026-01-20T12:30:00-06:00', { snowCover: 0.9, cloud: 0.35 }], snowfall: ['2026-01-20T15:00:00-06:00', { snowCover: 0.7, cloud: 1, snow: 0.7, visibility: 3000 }],
  night: ['2026-07-01T22:15:00-05:00', {}], snownight: ['2026-01-20T19:15:00-06:00', { snowCover: 0.8 }], xmas: ['2026-12-24T14:00:00-06:00', { snowCover: 0.3, cloud: 0.6 }], morning: ['2026-07-01T06:40:00-05:00', {}], rain: ['2026-07-01T14:00:00-05:00', { cloud: 1, rain: 0.6, wet: 1, visibility: 7000 }],
  april: ['2026-04-22T13:00:00-05:00', {}], november: ['2026-11-08T13:00:00-06:00', {}], late: ['2026-10-30T14:00:00-05:00', {}], sunset: ['2026-07-01T19:50:00-05:00', {}], thaw: ['2026-01-20T12:30:00-06:00', { snowCover: 0.45, cloud: 0.5, wet: 0.5 }],
};
(async () => {
  mkdirSync(out, { recursive: true });
  const [w, h] = o.size.split('x').map(Number), only = o.only?.split(',').map((q) => (isNaN(q) ? q : Number(q)));
  const { b, p, errs } = await open({ w, h, settings: { ...(o.lite ? { viewRadius: 320, renderScale: 0.8 } : {}), ...(o.near ? { viewRadius: Number(o.near) } : {}) }, save: { tutorial: true } });
  await p.evaluate(() => { sim.game.outside = () => {}; for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; });
  if (o.pre) await p.evaluate(o.pre);
  const conds = o.cond.split(','), info = {}, t0 = Date.now();
  for (let i = 0; i < spots.length; i++) {
    const s = spots[i], [name, kind, ...n] = s;
    if (only && !only.includes(i + 1) && !only.includes(name)) continue;
    const t1 = Date.now();
    await p.evaluate(async ([kind, n]) => {
      const x = n[0], z = kind === 'free' ? n[1] : n[2], at = sim.world.clampToPlay(x, z);
      await sim.teleport(at[0], at[1], 0, 0);
      sim.game.avatar.root.visible = false;
    }, [kind, n]);
    for (const c of conds) {
      const r = await p.evaluate(async ([kind, n, [t, q]]) => {
        const S = sim.stage, cam = S.camera;
        S.conditions = { cloud: 0.18, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [2.4, 0.8], thunder: false, time: new Date(t), ...q };
        S.air.apply(S.conditions, cam.position, 0);
        for (let i = 0; i < 3; i++) sim.advance(0.1, 0.05);
        sim.game.avatar.root.visible = false;
        const [x, z] = kind === 'free' ? [n[0], n[1]] : [n[0], n[2]], g = sim.world.surface(x, z).y;
        if (kind === 'free') { cam.position.set(x, g + (n[2] || 1.7), z); cam.rotation.set(n[4] || 0, n[3] || 0, 0); }
        else if (kind === 'cam') { cam.position.set(x, n[1], z); cam.rotation.set(n[4] || 0, n[3] || 0, 0); }
        else { const d = [n[3] - n[0], n[4] - n[1], n[5] - n[2]]; cam.position.set(n[0], n[1], n[2]); cam.rotation.set(Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(-d[0], -d[2]), 0); }
        const t0 = performance.now();
        sim.stage.render(0, cam.position.y - g);
        const r = S.renderer.info.render;
        return [r.calls, r.triangles, performance.now() - t0];
      }, [kind, n, COND[c]]);
      (info[name] ??= {})[c] = r;
      writeFileSync(`${out}/${String(i + 1).padStart(2, '0')}_${name}_${c}.png`, await p.screenshot());
    }
    console.log(`${i + 1} ${name} ${((Date.now() - t1) / 1000).toFixed(1)} s ${conds.map((c) => `${c} ${info[name][c][0]} calls ${(info[name][c][1] / 1e6).toFixed(2)} M`).join(', ')}`);
  }
  writeFileSync(`${out}/info${o.tag ?? ''}.json`, JSON.stringify(info));
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s${errs.length ? `\n${errs.join('\n').slice(0, 2500)}` : ', no console errors'}`);
  await b.close();
})();
