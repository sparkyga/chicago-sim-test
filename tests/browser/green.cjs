// Trees, yards, small plants, snow and ice as they are drawn: all shaders of the year run, colours follow the season, few draw calls, and nothing jumps
// when the lists are sorted again. Rules and numbers are in tests/sim/green.sim.mjs.
const { open, suite } = require('./lib.cjs');
const DAYS = {
  july: ['2026-07-01T13:30:00-05:00', {}], october: ['2026-10-22T14:00:00-05:00', {}], january: ['2026-01-20T12:30:00-06:00', {}], snow: ['2026-01-20T12:30:00-06:00', { snowCover: 0.9 }],
  may: ['2026-05-04T13:00:00-05:00', {}], december: ['2026-12-20T18:20:00-06:00', { snowCover: 0.3 }],
};
(async () => {
  const t = suite('green');
  for (const lite of [false, true]) {
    const { b, p, errs } = await open({ w: 400, h: 225, settings: lite ? { viewRadius: 320 } : {}, save: { tutorial: true } });
    await p.evaluate(() => {
      const S = sim.stage, W = sim.world, gl = S.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      sim.game.outside = () => {}; for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden';
      window.day = ([t, q]) => { S.conditions = { cloud: 0.15, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [0, 0], thunder: false, time: new Date(t), ...q }; S.air.apply(S.conditions, S.camera.position, 0); for (let i = 0; i < 4; i++) sim.advance(0.1, 0.05); };
      window.stand = (x, z, yaw, pitch = 0.05, up = 1.7) => { sim.game.avatar.root.visible = false; S.camera.position.set(x, W.surface(x, z).y + up, z); S.camera.rotation.set(pitch, yaw, 0); };
      window.shot = () => { S.render(0, 2); const d = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); return d; };
      /** What one object adds to the picture: its share in percent, and the middle color of its pixels. */
      window.part = (o) => { const a = shot(), all = []; o.traverse((q) => all.push(q)); for (const q of all) q.layers.set(9); const c = shot(); for (const q of all) q.layers.set(0); let n = 0; const s = [0, 0, 0]; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k] - c[k]) + Math.abs(a[k + 1] - c[k + 1]) + Math.abs(a[k + 2] - c[k + 2]) > 30) { n++; for (let i = 0; i < 3; i++) s[i] += a[k + i]; } return { share: (n / (w * h)) * 100, color: s.map((v) => Math.round(v / Math.max(1, n))) }; };
      window.differs = (a, c, by = 24) => { let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k + 1] - c[k + 1]) > by) n++; return (n / (w * h)) * 100; };
      window.calls = () => { const R = S.renderer, orig = R.renderBufferDirect, out = {}; R.renderBufferDirect = function (cam, scene, geo, mat, obj, group) { const n = R.info.render.calls; orig.call(this, cam, scene, geo, mat, obj, group); const k = `${/Depth/.test(mat.type) ? 'shadow ' : ''}${obj.name || [obj.material].flat()[0].name}`; out[k] = (out[k] ?? 0) + R.info.render.calls - n; }; S.render(0, 2); R.renderBufferDirect = orig; return out; };
    });
    const at = lite ? 'phone' : 'desktop', year = {}, say = (d) => `${d} ${year[d].trees.color.join('/')}`;
    if (!lite) { // a road through the park, with elms, maples and oaks on both sides
      await p.evaluate(() => sim.teleport(1318, 330, 0, 0));
      for (const d of ['july', 'october', 'january']) year[d] = { trees: await p.evaluate((q) => { day(q); stand(1318, 330, 0.35, 0.12); return part(sim.world.grove.root); }, DAYS[d]) };
      const [a, o, j] = ['july', 'october', 'january'].map((d) => year[d].trees.color);
      t.ok(a[1] > a[0] * 1.08 && a[1] > a[2] * 1.25, `crowns are green in summer (${say('july')})`);
      t.ok(o[0] > o[1] * 1.1 && o[1] > o[2] * 1.1, `gold to red in October (${say('october')})`);
      t.ok(Math.abs(j[1] - j[0]) < 30 && j[1] < j[0] * 1.05 && year.january.trees.share > 2, `brown and gray in January (${say('january')})`);
    }
    // A front yard in Lakeview.
    await p.evaluate(() => sim.teleport(-1296, -2275, 0, 0));
    for (const d of lite ? ['july', 'snow'] : ['may', 'july', 'october', 'snow']) year[d] = await p.evaluate((q) => { day(q); stand(-1296, -2286, 1.0, -0.2); const W = sim.world; return { yards: part(W.yards.mesh), plants: part(W.sprigs.mesh), calls: calls() }; }, DAYS[d]);
    const Y = Object.entries(year).filter(([, y]) => y.yards), most = (k) => Math.max(...Y.map(([, y]) => y.calls[k] ?? 0));
    t.ok(Y.every(([, y]) => y.yards.share > 0.4) && (lite || year.july.plants.share > 0.02), `${at}: yards are there on every day (${Y.map(([d, y]) => `${d} ${y.yards.share.toFixed(1)}`).join(', ')} percent of the picture) and small plants grow (${year.july.plants.share.toFixed(2)} percent)`);
    t.ok(most('grove') <= 4 && most('shadow grove-shade') <= 7 && most('yards') <= 1 && most('shadow yards') <= 2 && most('sprigs') <= 1 && most('drift') <= 5, `${at}: all trees in ${most('grove')} draw calls and ${most('shadow grove-shade')} for their shadows, yards in ${most('yards')} and ${most('shadow yards')}, small plants in ${most('sprigs')}, snow in ${most('drift')}`);
    // Strings of lights on some evergreens and hedges, from the end of November until the first days of January.
    const lit = await p.evaluate((D) => D.map((q) => { day(q); let n = 0; for (const [x, z, yaw] of [[-1296, -2275, 1.57], [-1296, -2286, 1.0], [-1296, -2330, 1.2]]) { stand(x, z, yaw, 0); const d = shot(); for (let k = 0; k < d.length; k += 4) { const m = Math.max(d[k], d[k + 1], d[k + 2]); if (m > 120 && m - Math.min(d[k], d[k + 1], d[k + 2]) > 70) n++; } } return n; }), [DAYS.december, ['2026-02-10T18:50:00-06:00', { snowCover: 0.3 }]]);
    t.ok(lit[0] > lit[1] + 12, `${at}: lights in the hedges at dusk in December (${lit[0]} bright colored points, ${lit[1]} in February)`);
    if (!lite) {
      // Sorted again seven metres on: a jump in detail would show here.
      const jump = await p.evaluate((D) => { const W = sim.world, out = []; for (const q of D) { day(q); const go = (d) => stand(-1296 - d, -2279, 1.57, 0.1); go(0); W.grove.dirty = true; W.sprigs.at.x = W.yards.at.x = 1e9; shot(); go(6.9); const a = shot(); W.grove.dirty = true; W.yards.at.x = 1e9; out.push(differs(a, shot())); } return out; }, [DAYS.july, DAYS.snow]);
      t.ok(Math.max(...jump) < 0.8, `at most ${Math.max(...jump).toFixed(2)} percent of the picture jumps when detail changes`);
      await p.evaluate(() => sim.teleport(2004, 470, 0, 0));
      const ice = await p.evaluate((D) => D.map((q) => { day(q); stand(2004, 470, -0.5, -0.3, 6); const d = shot(); let n = 0; for (let k = 0; k < d.length; k += 4) if (d[k] > 165 && d[k + 1] > 165 && d[k + 2] > 165) n++; return (n / (d.length / 4)) * 100; }), [DAYS.snow, DAYS.july]);
      t.ok(ice[0] > ice[1] + 6, `the shore is white with snow and ice in January (${ice[0].toFixed(0)} percent of the picture, ${ice[1].toFixed(0)} in July)`);
    }
    t.ok(!errs.length, `${at}: no console errors${errs.length ? `:\n${errs.join('\n').slice(0, 1500)}` : ''}`);
    await b.close();
  }
  t.end([]);
})();
