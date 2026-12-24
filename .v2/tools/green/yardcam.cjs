// Front yards as a walker sees them: a camera on the sidewalk before random houses, found by their steps.
//   node .v2/tools/green/yardcam.cjs out/ x,z[,seed] [cond,cond] [n] [size] [back]      `back`: looks into the yards behind the houses instead
process.env.URL ??= `http://localhost:${process.env.PORT}/`;
const { mkdirSync } = require('fs'), { open } = require(`${process.cwd()}/tests/browser/lib.cjs`);
const [out, at, conds = 'summer,snow', n = 6, size = '640x360', back] = process.argv.slice(2), [X, Z, seed = 1] = at.split(',').map(Number);
const T = { summer: ['2026-07-01T13:30:00-05:00', {}], fall: ['2026-10-26T14:00:00-05:00', {}], spring: ['2026-05-04T13:00:00-05:00', {}], june: ['2026-06-15T10:00:00-05:00', {}], winter: ['2026-01-20T12:30:00-06:00', {}], snow: ['2026-01-20T12:30:00-06:00', { snowCover: 0.9, cloud: 0.35 }], xmas: ['2026-12-24T14:00:00-06:00', { snowCover: 0.3, cloud: 0.6 }], night: ['2026-12-20T18:30:00-06:00', { snowCover: 0.8 }], halloween: ['2026-10-30T17:40:00-05:00', {}] };
(async () => {
  mkdirSync(out, { recursive: true });
  const [w, h] = size.split('x').map(Number), { b, p, errs } = await open({ w, h, save: { tutorial: true } });
  await p.evaluate(() => { sim.game.outside = () => {}; for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; });
  const cams = await p.evaluate(async ([X, Z, seed, n, back]) => {
    await sim.teleport(X, Z, 0, 0);
    const near = sim.world.collision.near(X, Z, 230).filter((q) => q.style === 16 && !q.roof), out = []; let s = seed * 7919;
    const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
    for (let k = 0; k < 400 && out.length < n; k++) {
      const q = near[Math.floor(rnd() * near.length)], R = q.rings[0], cx = (R[0] + R[4]) / 2, cz = (R[1] + R[5]) / 2; // corners: out right, out left, in left, in right
      let nx = (R[4] + R[6]) / 2 - (R[0] + R[2]) / 2, nz = (R[5] + R[7]) / 2 - (R[1] + R[3]) / 2; const l = Math.hypot(nx, nz); nx /= l; nz /= l;
      const W = sim.world; let d = 1; while (d < 14 && [11, 12].includes(W.classAt(cx + nx * d, cz + nz * d))) d += 0.25;
      if (!back && (d < 1.8 || d > 12)) continue;
      const side = rnd() < 0.5 ? 1 : -1, off = 2.2 + 2.2 * rnd(), x = cx + nx * (d + 0.9) - nz * off * side, z = cz + nz * (d + 0.9) + nx * off * side;
      if (out.some((o) => Math.hypot(o[0] - x, o[2] - z) < 9)) continue;
      if (back) { // over the roof into the back yard
        let e = 14; while (e < 40 && ![3, 4].includes(W.classAt(cx - nx * e, cz - nz * e))) e += 0.5; const bx = cx - nx * (e - 1), bz = cz - nz * (e - 1), y = W.surface(bx, bz).y + 5.5; if (e > 38 || W.collision.blocked(bx, bz, y - 1, y + 1) || [...W.chunkAt(bx, bz).trees].some((_, i, T) => i % 16 === 12 && Math.hypot(T[i] + W.chunkAt(bx, bz).x0 - bx, T[i + 2] + W.chunkAt(bx, bz).z0 - bz) < Math.hypot(T[i - 12], T[i - 10]) + 1)) continue; out.push([bx, y, bz, Math.atan2(-(cx - nx * 14 - bx), -(cz - nz * 14 - bz)), -0.42]); continue; }
      if (W.collision.near(x, z, 0.4).length || ![6, 7, 11, 25].includes(W.classAt(x, z))) continue;
      out.push([x, W.surface(x, z).y + 1.68, z, Math.atan2(-(cx - x + nz * side * 0.6), -(cz - z - nx * side * 0.6)), -0.13]);
    }
    return out;
  }, [X, Z, seed, Number(n), !!back]);
  for (let i = 0; i < cams.length; i++) for (const c of conds.split(',')) {
    const r = await p.evaluate(async ([[x, y, z, yaw, pitch], [t, q]]) => {
      const S = sim.stage, cam = S.camera;
      if (Math.hypot(sim.player.x - x, sim.player.z - z) > 60) { const a = sim.world.clampToPlay(x, z); await sim.teleport(a[0], a[1], 0, 0); }
      S.conditions = { cloud: 0.18, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [2.4, 0.8], thunder: false, time: new Date(t), ...q };
      S.air.apply(S.conditions, cam.position, 0);
      for (let k = 0; k < 2; k++) sim.advance(0.1, 0.05);
      sim.game.avatar.root.visible = false; cam.position.set(x, y, z); cam.rotation.set(pitch, yaw, 0);
      S.render(0, 2); return [S.renderer.info.render.calls, S.renderer.info.render.triangles];
    }, [cams[i], T[c]]);
    await p.screenshot({ path: `${out}/${String(i + 1).padStart(2, '0')}_${cams[i].slice(0, 3).map((v) => v.toFixed(0)).join('~')}_${c}.png` });
  }
  console.log(cams.length, 'yards', errs.length ? errs.join('\n').slice(0, 1800) : 'no console errors'); await b.close();
})();
