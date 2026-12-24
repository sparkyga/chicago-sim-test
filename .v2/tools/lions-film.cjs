// Moments of the sea lions as film strips, a row each, the camera on the animal:   URL=$URL node .v2/tools/lions-film.cjs out.jpg [--n 9] [--back 3.4] [--time night] "16@0+1.2" "7@!+0.35" ...
//   number@from+step   seconds after it has come into sight, and between two pictures; ! begins with the hello
const { open } = require('../../tests/browser/lib.cjs'), { writeFileSync } = require('fs');
(async () => {
  const a = process.argv.slice(2), out = a.shift(), o = { n: 9, back: 3.4, up: 1.3, w: 230, h: 190 }, st = {}, L = []; while (a.length) { const k = a.shift(); if (!k.startsWith('--')) L.push(k); else if (['time', 'season', 'weather'].includes(k.slice(2))) st[k.slice(2)] = a.shift(); else o[k.slice(2)] = +a.shift(); }
  const { b, p, errs } = await open({ w: o.w, h: o.h, settings: { ...st, viewRadius: 260 }, save: { tutorial: true, xp: 9000 } }), rows = [];
  for (const q of L) {
    const [n, rest] = q.split('@'), hello = rest[0] === '!', [t0, dt] = hello ? [0, +rest.slice(2)] : rest.split('+').map(Number), S = [];
    await p.evaluate(async ([n, hello, t0]) => { const { OUT } = await import('/src/landmarks/seventeen/outing.ts'), { STRAYS } = await import('/src/landmarks/seventeen/plan.ts'), q = STRAYS[n - 1], P = sim.player; for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; await sim.teleport(...q.stand, 0, 0); if (n === 2) P.y = 8.2; sim.advance(1, 1 / 30); if (n === 4) { P.y = OUT.get(4).y; sim.advance(0.3, 1 / 30); } window.__o = OUT.get(n); window.__q = q; if (hello) __o.hello(); else sim.advance(Math.max(0.03, t0), 1 / 30); }, [+n, hello, t0]);
    for (let i = 0; i < o.n; i++) {
      await p.evaluate(([dt, o]) => { if (dt) sim.advance(dt, 1 / 60); const M = __o.L, q = __q, c = sim.stage.camera, dx = q.stand[0] - q.at[0], dz = q.stand[1] - q.at[1], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, B = o.back, X = M.x + ux * B - uz * B * 0.5, Z = M.z + uz * B + ux * B * 0.5; sim.game.avatar.root.visible = false; c.position.set(X, M.y + o.up, Z); const ex = M.x - X, ey = M.y + 0.55 - c.position.y, ez = M.z - Z; c.rotation.set(Math.atan2(ey, Math.hypot(ex, ez)), Math.atan2(-ex, -ez), 0); sim.game.rooms.update(c.position); sim.stage.air.sheltered = !!sim.game.rooms.at(X, c.position.y, Z); sim.stage.render(0, 2); }, [i ? dt : 0, o]);
      S.push((await p.screenshot({ type: 'jpeg', quality: 85 })).toString('base64'));
    }
    rows.push(S);
  }
  const pg = await b.newPage({ viewport: { width: o.w * o.n, height: o.h * rows.length } }); await pg.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${o.n},${o.w}px)">${rows.flat().map((s) => `<img style="display:block" src="data:image/jpeg;base64,${s}">`).join('')}`); writeFileSync(out, await pg.screenshot({ type: 'jpeg', quality: 80 })); console.log(out, errs.slice(0, 3).join('\n').slice(0, 300)); await b.close();
})().catch((e) => { console.log(e.message.slice(0, 500)); process.exit(1); });
