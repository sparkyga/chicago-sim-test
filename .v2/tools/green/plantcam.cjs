// Small plants from close by, one picture for each kind and season.
//   node .v2/tools/green/plantcam.cjs out/ x,z kind,kind cond,cond [size] [distance] [height] [which]      kinds as in src/world/build/sprigs.ts
process.env.URL ??= `http://localhost:${process.env.PORT}/`;
const { mkdirSync } = require('fs'), { open } = require(`${process.cwd()}/tests/browser/lib.cjs`);
const [out, at, kinds, conds = 'summer', size = '480x360', dist = 2.2, high = 1.6, which = 0] = process.argv.slice(2), [X, Z] = at.split(',').map(Number);
const T = { summer: ['2026-07-01T13:30:00-05:00', {}], fall: ['2026-10-26T14:00:00-05:00', {}], spring: ['2026-05-04T13:00:00-05:00', {}], june: ['2026-06-15T10:00:00-05:00', {}], winter: ['2026-01-20T12:30:00-06:00', {}], snow: ['2026-01-20T12:30:00-06:00', { snowCover: 0.9, cloud: 0.35 }] };
(async () => {
  mkdirSync(out, { recursive: true });
  const [w, h] = size.split('x').map(Number), { b, p, errs } = await open({ w, h, save: { tutorial: true } });
  await p.evaluate(async ([X, Z]) => { sim.game.outside = () => {}; for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; await sim.teleport(X, Z, 0, 0); }, [X, Z]);
  for (const k of kinds.split(',').map(Number)) {
    const cam = await p.evaluate(([X, Z, k, dist, high, which]) => {
      const all = []; for (const l of sim.world.sprigs.lots.values()) for (let q = 0; q < l.g.dat.length / 4; q++) if (l.g.dat[q * 4] === k) { const P = [l.g.pos[q * 3], l.g.pos[q * 3 + 1], l.g.pos[q * 3 + 2]], d = Math.hypot(P[0] - X, P[2] - Z); if (d < 130) all.push([d, ...P, l.g.dat[q * 4 + 1]]); }
      if (!all.length) return null;
      all.sort((a, b) => a[0] - b[0]); const [, x, y, z] = all[Math.min(all.length - 1, which)];
      // From the side where the way is free.
      for (let i = 0; i < 16; i++) { const a = i * 0.3927 + 0.6, cx = x + Math.cos(a) * dist, cz = z + Math.sin(a) * dist; if (!sim.world.collision.blocked(cx, cz, y + 0.5, y + 2) && !sim.world.collision.blocked((x + cx) / 2, (z + cz) / 2, y + 0.5, y + 2)) return [cx, y + high, cz, Math.atan2(-(x - cx), -(z - cz)), -Math.atan2(high - 0.35, dist), all.length]; }
      return null;
    }, [X, Z, k, Number(dist), Number(high), Number(which)]);
    if (!cam) { console.log('no', k); continue; }
    console.log('kind', k, cam[5], 'within 130 m, seen from', cam.slice(0, 3).map((v) => v.toFixed(1)).join(' '));
    for (const c of conds.split(',')) {
      await p.evaluate(([[x, y, z, yaw, pitch], [t, q]]) => {
        const S = sim.stage, cam = S.camera; S.conditions = { cloud: 0.18, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [2.4, 0.8], thunder: false, time: new Date(t), ...q };
        S.air.apply(S.conditions, cam.position, 0); for (let i = 0; i < 2; i++) sim.advance(0.1, 0.05);
        sim.game.avatar.root.visible = false; cam.position.set(x, y, z); cam.rotation.set(pitch, yaw, 0); S.render(0, 2);
      }, [cam, T[c]]);
      await p.screenshot({ path: `${out}/${String(k).padStart(2, '0')}_${c}.png` });
    }
  }
  console.log(errs.length ? errs.slice(0, 5).join('\n').slice(0, 1500) : 'no console errors'); await b.close();
})();
