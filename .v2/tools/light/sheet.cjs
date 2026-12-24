// The same places in many kinds of light, on one sheet: a row for every place, a column for every mood.
//   . .v2/setup; node .v2/tools/light/sheet.cjs out.jpg places moods [WxH]      names with commas, or `all`; or place:mood,place:mood and - for the moods; `phone` as a fourth word for the light version
const { writeFileSync } = require('fs');
const { open } = require('../../../tests/browser/lib.cjs');
// x, z, metres above the ground, yaw, pitch
const P = {
  side: [-67, 296, 1.7, 0.03, 0.08], belmont: [-62, -2224, 1.7, 1.45, 0.08], under: [-284, -2120, 1.7, 0.02, 0.1], wrigley: [-566, -2992, 1.7, -0.54, 0.12], path: [1493, 690, 1.7, 0.18, 0.06],
  pond: [1452, 330, 1.7, 2.9, 0.05], beach: [2060, 560, 1.7, -1.1, -0.05], surf: [2106, 575, 1.7, -0.25, -0.2], pondn: [938, -905, 1.7, -1.1, 0.0], boat: [2700, 900, 2.6, 1.35, 0.03], lakesun: [2500, 300, 2.2, -1.5, 0.0], harbor: [925, -2350, 1.7, -0.5, 0.0],
  drake: [2380, 1700, 3, -2.8, 0.12], roof: [-560, -1850, 14, -2.3, -0.12], air: [-500, -300, 150, -2.5, -0.2], alley: [-1250, -2345, 1.7, 1.57, 0.05], downtown: [2230, 1990, 1.7, 3.0, 0.1], rocks: [2222, 600, 2.4, 0.55, 0.0], river: [-520, 1040, 16, 0.9, -0.4],
};
const D = (md, hm, y = '2026') => `${y}-${md}T${hm}:00-05:00`, sum = '06-21', W = { cloud: 0.12, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [2.4, 0.8], thunder: false };
const M = {
  dawn: [D(sum, '05:00')], morning: [D(sum, '07:00')], noon: [D(sum, '12:50')], golden: [D(sum, '19:15')], sunset: [D(sum, '20:15')], dusk: [D(sum, '20:55')], night: [D('06-14', '23:30')], moon: [D('06-29', '23:50')],
  drift: [D('01-15', '13:00'), { cloud: 0.7, snowCover: 0.9, wind: [8, 5] }], leaves: [D('10-28', '14:00'), { cloud: 0.4, wind: [7, 5] }], june: [D('06-08', '17:30')], bolt: [D('07-20', '21:15'), { cloud: 1, rain: 0.3, wet: 1, visibility: 9000, wind: [6, 4] }],
  mist: [D('05-10', '06:05'), { wind: [0.6, 0.3], cloud: 0.2 }], broken: [D(sum, '15:00'), { cloud: 0.5, wind: [5, 2] }], towers: [D('07-20', '16:30'), { cloud: 0.35 }], overcast: [D(sum, '14:00'), { cloud: 1 }], november: [D('11-15', '13:00'), { cloud: 0.95, wind: [7, 3], wet: 0 }],
  rain: [D(sum, '14:00'), { cloud: 1, rain: 0.65, wet: 1, visibility: 7000, wind: [4, 3] }], rainnight: [D('09-20', '21:30'), { cloud: 1, rain: 0.65, wet: 1, visibility: 7000 }], wetnight: [D('09-20', '21:30'), { cloud: 0.7, wet: 1 }],
  storm: [D(sum, '17:00'), { cloud: 1, rain: 1, wet: 1, visibility: 4500, wind: [9, 7], thunder: true }], snowfall: [D('01-15', '13:00'), { cloud: 1, snow: 0.7, snowCover: 0.9, visibility: 3000, wind: [3, 2] }],
  snownight: [D('01-15', '20:00'), { cloud: 1, snow: 0.7, snowCover: 0.9, visibility: 3000 }], snowsun: [D('01-15', '14:30'), { snowCover: 0.9 }], snowgold: [D('01-15', '16:10'), { snowCover: 0.9 }], fog: [D('10-10', '10:00'), { cloud: 0.85, visibility: 260, wind: [0.7, 0.4] }],
  fognight: [D('10-10', '21:00'), { cloud: 0.85, visibility: 260 }], haze: [D('07-20', '15:00'), { cloud: 0.15, visibility: 7000, wind: [1, 0.5] }], fall: [D('10-24', '16:40'), { cloud: 0.3, wind: [5, 3] }], windy: [D('10-02', '14:00'), { cloud: 0.4, wind: [9, 8] }], winter: [D('01-15', '12:00'), { cloud: 0.6, wind: [6, 3] }],
};
exports.P = P; exports.M = M; exports.W = W;
(async () => {
  if (require.main !== module) return;
  const [out, ps, ms, size = '640x360', phone] = process.argv.slice(2), [w, h] = size.split('x').map(Number), pairs = ps.includes(':') ? ps.split(',').map((q) => q.split(':')) : null, pl = pairs ? [...new Set(pairs.map((q) => q[0]))] : ps === 'all' ? Object.keys(P) : ps.split(','), mo = pairs ? [ms] : ms === 'all' ? Object.keys(M) : ms.split(',');
  const { b, p, errs } = await open({ w, h, settings: phone ? { viewRadius: 320, shadows: true } : {}, save: { tutorial: true } }), shots = [], t0 = Date.now();
  await p.evaluate(() => { for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; });
  for (const k of pl) {
    const [x, z, up, yaw, pitch] = P[k];
    await p.evaluate(async ([x, z, yaw]) => { const at = sim.world.clampToPlay(x, z); await sim.teleport(at[0], at[1], yaw, 0); sim.game.avatar.root.visible = false; for (let i = 0; i < 4; i++) sim.advance(0.1, 1 / 10); sim.game.avatar.root.visible = false; }, [x, z, yaw]);
    for (const m of pairs ? pairs.filter((q) => q[0] === k).map((q) => q[1]) : mo) {
      await p.evaluate(async ([x, z, up, yaw, pitch, time, c, bolt]) => {
        const S = sim.stage, C = S.camera, on = sim.world.surface(x, z).y;
        S.conditions = { ...c, time: new Date(time) };
        C.position.set(x, Math.max(on, 0) + up, z); C.rotation.set(pitch, yaw, 0); sim.game.rooms.update(C.position); S.air.day = null; S.air.flash = 0;
        sim.world.see(C.position); for (let i = 0; i < 300; i++) { if (sim.world.beyond.settled()) break; await new Promise((r) => setTimeout(r, 20)); }
        S.render(0, up); S.render(5, up); if (bolt) { S.air.skyU.uBolt.value.set(Math.sin(1.35), -Math.cos(1.35), 23, 1.3); S.render(0, up); } if (Math.hypot(...c.wind) > 8 && x > 1200 && sim.game.breakers) { for (let i = 0; i < 40; i++) { sim.game.breakers.update(0.05, sim.world, sim.game.fx, C.position, c.wind, undefined, 0); sim.game.fx.update(0.05, innerHeight); } S.render(0, up); }
      }, [x, z, up, yaw, pitch, M[m][0], { ...W, ...(M[m][1] ?? {}) }, m === 'bolt']);
      shots.push([`${k} ${m}`, (await p.screenshot({ type: 'jpeg', quality: 88 })).toString('base64')]);
    }
  }
  const cols = pairs ? Math.min(3, shots.length) : mo.length === 1 ? Math.min(3, pl.length) : mo.length, rows = Math.ceil(shots.length / cols), q = await b.newPage({ viewport: { width: cols * w, height: rows * h } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px);font:600 14px sans-serif}div{position:relative}img{display:block;width:${w}px;height:${h}px}span{position:absolute;left:0;top:0;background:#000b;color:#fff;padding:1px 5px}</style>${shots.map(([n, s]) => `<div><img src="data:image/jpeg;base64,${s}"><span>${n}</span></div>`).join('')}`);
  writeFileSync(out, await q.screenshot({ type: 'jpeg', quality: 86 }));
  console.log(`${out} ${shots.length} views ${((Date.now() - t0) / 1000).toFixed(0)} s${errs.length ? '\n' + errs.join('\n').slice(0, 1500) : ''}`);
  await b.close();
})();
