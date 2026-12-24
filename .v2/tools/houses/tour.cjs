// All spots in one browser, several lights at each stop.  slot web node .v2/tools/houses/tour.cjs $OUT/before [--cond bare,night,snow] [--ids a,b] [--night a,b] [--size WxH] [--lite] [--near 300] [--file spots.json] [--part 1/2: every second spot, for two browsers at once, see tour2]
// A spot: { id, x, z, yaw, pitch, up } or { id, look:[x,y,z,tx,ty,tz] } (y are metres above the ground there). Pictures go to outdir/<id>_<cond>.jpg, numbers to outdir/info.json
const { writeFileSync, readFileSync, mkdirSync, existsSync } = require('fs');
process.env.URL ??= `http://localhost:${process.env.PORT}/`;
const { open } = require(`${__dirname}/../../../tests/browser/lib.cjs`);
const a = process.argv.slice(2), out = a.shift(), o = { cond: 'bare', size: '960x540', near: '300', file: `${__dirname}/spots.json` };
while (a.length) { const k = a.shift().slice(2); if (['lite', 'missing', 'raw'].includes(k)) o[k] = 1; else o[k] = a.shift(); }
const COND = {
  summer: ['2026-07-01T14:30:00-05:00', {}], bare: ['2026-03-24T13:30:00-05:00', {}], bare2: ['2026-03-24T10:00:00-05:00', {}], fall: ['2026-10-22T14:00:00-05:00', {}], boo: ['2026-10-30T18:40:00-05:00', {}],
  snow: ['2026-01-20T13:00:00-06:00', { snowCover: 0.9, cloud: 0.35 }], xmas: ['2026-12-24T14:00:00-06:00', { snowCover: 0.3, cloud: 0.6 }],
  night: ['2026-03-24T20:45:00-05:00', {}], eve: ['2026-12-20T18:30:00-06:00', { snowCover: 0.7, cloud: 0.3 }], late: ['2026-03-24T23:50:00-05:00', {}], dusk: ['2026-03-24T19:15:00-05:00', {}], rain: ['2026-07-01T14:00:00-05:00', { cloud: 1, rain: 0.6, wet: 1, visibility: 7000 }],
};
(async () => {
  mkdirSync(out, { recursive: true });
  const [w, h] = o.size.split('x').map(Number), ids = o.ids?.split(','), t0 = Date.now(), [part, parts] = (o.part ?? '1/1').split('/').map(Number), IF = `${out}/info${parts > 1 ? part : ''}.json`, info = existsSync(IF) ? JSON.parse(readFileSync(IF, 'utf8')) : {};
  let spots = JSON.parse(readFileSync(o.file, 'utf8')); if (ids) spots = ids.map((i) => spots.find((s) => s.id === i)).filter(Boolean);
  spots = spots.filter((_, i) => i % parts === part - 1);
  const { b, p, errs } = await open({ w, h, settings: { viewRadius: Number(o.near), ...(o.lite ? { renderScale: 0.8 } : {}) }, save: { tutorial: true } });
  await p.evaluate(() => { sim.game.outside = () => {}; for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; });
  await p.evaluate((lite) => { sim.world.lite = lite; }, !!o.lite); // the short view alone would switch the game to what phones show
  if (o.pre) await p.evaluate(o.pre);
  console.log(`open after ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  for (const s of spots) {
    const conds = (s.cond ?? o.cond).split(',').filter((c) => !o.missing || !existsSync(`${out}/${s.id}_${c}.jpg`));
    if (!conds.length) continue;
    const t1 = Date.now(), L = s.look;
    await p.evaluate(async (s) => { const L = s.look, [x, z] = L ? [L[0], L[2]] : [s.x, s.z], at = sim.world.clampToPlay(x, z); await sim.teleport(at[0], at[1], 0, 0); sim.game.avatar.root.visible = false; }, s);
    for (const c of conds) {
      const r = await p.evaluate(async ([s, [t, q]]) => {
        const S = sim.stage, cam = S.camera, W = sim.world;
        S.conditions = { cloud: 0.18, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [2.4, 0.8], thunder: false, time: new Date(t), ...q };
        S.air.apply(S.conditions, cam.position, 0);
        for (let i = 0; i < 3; i++) sim.advance(0.1, 0.05);
        sim.game.avatar.root.visible = false;
        let g;
        if (s.look) { const n = s.look; g = W.surface(n[0], n[2]).y; const gt = W.surface(n[3], n[5]).y, e = [n[0], g + n[1], n[2]], f = [n[3], gt + n[4], n[5]], d = f.map((v, i) => v - e[i]); cam.position.set(...e); cam.rotation.set(Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(-d[0], -d[2]), 0); }
        else { g = W.surface(s.x, s.z).y; cam.position.set(s.x, g + (s.up ?? 1.7), s.z); cam.rotation.set(s.pitch ?? 0.12, s.yaw ?? 0, 0); }
        const t0 = performance.now();
        S.render(0, cam.position.y - g);
        const r = S.renderer.info.render;
        return [r.calls, r.triangles, performance.now() - t0];
      }, [s, COND[c]]);
      (info[s.id] ??= {})[c] = r;
      writeFileSync(`${out}/${s.id}_${c}.jpg`, await p.screenshot({ type: 'jpeg', quality: 92 }));
    }
    console.log(`${s.id} ${((Date.now() - t1) / 1000).toFixed(1)} s ${conds.map((c) => `${c} ${info[s.id][c][0]} calls ${(info[s.id][c][1] / 1e6).toFixed(2)} M`).join(', ')}`);
    writeFileSync(IF, JSON.stringify(info));
  }
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s${errs.length ? `\n${errs.join('\n').slice(0, 2500)}` : ', no console errors'}`);
  await b.close();
})();
