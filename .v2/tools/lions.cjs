// The sea lions where one meets them, on one page:   URL=$URL node .v2/tools/lions.cjs out.jpg [--time night] [--season winter] [--weather snow] [--back 3] [--side 0.4] [--size 640x420] [--hello seconds] [--cols 3] numbers
const { open } = require('../../tests/browser/lib.cjs'), { writeFileSync } = require('fs');
(async () => {
  const a = process.argv.slice(2), out = a.shift(), o = { back: 3, side: 0.5, size: '640x420', cols: 3, up: 1.5 }, st = {}, L = [];
  while (a.length) { const k = a.shift(); if (!k.startsWith('--')) L.push(+k); else if (['time', 'season', 'weather'].includes(k.slice(2))) st[k.slice(2)] = a.shift(); else o[k.slice(2)] = a.shift(); }
  const [w, h] = o.size.split('x').map(Number), { b, p, errs } = await open({ w, h, settings: st, save: { tutorial: true, xp: 9000 } }), shots = [];
  for (const n of L) {
    const err = await p.evaluate(async ([n, o]) => {
      const { OUT } = await import('/src/landmarks/seventeen/outing.ts'), { STRAYS } = await import('/src/landmarks/seventeen/plan.ts'), q = STRAYS[n - 1], P = sim.player, c = sim.stage.camera; for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden';
      await sim.teleport(q.stand[0], q.stand[1], 0, 0); if (n === 2) { P.y = 8; } sim.advance(o.hello ? 1 : +(o.wait ?? 1.6), 1 / 30); const O = OUT.get(n); if (!O) return `${n} is not there`; if (n === 4) { P.y = O.y; sim.advance(0.5, 1 / 30); }
      if (o.hello) { O.hello(); sim.advance(+o.hello, 1 / 30); }
      const V = { 4: [-271, 16.2, -1842], 9: [-1818, 32.5, 489], 3: [-463, 7.4, -3103], ...(o.close ? { 17: [-801.5, 5.6, 1448.3], 2: null, 10: [-2840.6, 6.2, -2581.6], 11: [308.2, 6.1, -2235.9], 6: [-2494.5, 7.6, -1940] } : {}) }[n]; const M = O.L, dx = q.stand[0] - q.at[0], dz = q.stand[1] - q.at[1], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, B = +o.back, S = B * +o.side, high = n === 15 ? 2.4 : n === 9 ? 1.2 : 0, X = M.x + ux * B - uz * S, Z = M.z + uz * B + ux * S; sim.game.avatar.root.visible = false; c.position.set(X, M.y + +o.up + high, Z); { const ex = M.x - X, ey = M.y + 0.55 - c.position.y, ez = M.z - Z; c.rotation.set(Math.atan2(ey, Math.hypot(ex, ez)), Math.atan2(-ex, -ez), 0); } if (V) { c.position.set(...V); const ex = M.x - V[0], ey = M.y + 0.55 - V[1], ez = M.z - V[2]; c.rotation.set(Math.atan2(ey, Math.hypot(ex, ez)), Math.atan2(-ex, -ez), 0); } sim.game.rooms.update(c.position); sim.stage.air.sheltered = !!sim.game.rooms.at(X, M.y + 1.5, Z); sim.stage.render(0, 2); return null;
    }, [n, o]);
    if (err) console.log(err); shots.push((await p.screenshot({ type: 'jpeg', quality: 88 })).toString('base64'));
  }
  const C = +o.cols, R = Math.ceil(shots.length / C), pg = await b.newPage({ viewport: { width: w * C, height: h * R } }); await pg.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${C},${w}px)">${shots.map((s, i) => `<div style="position:relative"><img src="data:image/jpeg;base64,${s}" style="display:block"><b style="position:absolute;left:0;top:0;background:#000;color:#fff;font:16px sans-serif;padding:2px 6px">${L[i]}</b></div>`).join('')}</body>`);
  writeFileSync(out, await pg.screenshot({ type: 'jpeg', quality: 80 })); console.log(out, errs.slice(0, 4).join('\n').slice(0, 500)); await b.close();
})().catch((e) => { console.log(e.message.slice(0, 600)); process.exit(1); });
