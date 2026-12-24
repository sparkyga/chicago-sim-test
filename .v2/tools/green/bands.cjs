// Trees and triangles in every band of distance, and in the shadow lists: node .v2/tools/green/bands.cjs "x,z,up,yaw,pitch;x,z,..." [summer,fall,snow]
process.env.URL ??= `http://localhost:${process.env.PORT}/`;
const { open } = require(`${process.cwd()}/tests/browser/lib.cjs`);
const T = { summer: ['2026-07-01T13:30:00-05:00', {}], snow: ['2026-01-20T12:30:00-06:00', { snowCover: 0.9, cloud: 0.35 }], fall: ['2026-10-22T14:00:00-05:00', {}] };
(async () => {
  const { b, p } = await open({ w: 640, h: 360, save: { tutorial: true } });
  await p.evaluate(() => { sim.game.outside = () => {}; });
  for (const at of process.argv[2].split(';')) { const [x, z, up, yaw, pitch] = at.split(',').map(Number);
    await p.evaluate(async ([x, z]) => { await sim.teleport(x, z, 0, 0); }, [x, z]);
    for (const c of (process.argv[3] ?? 'summer,fall,snow').split(',')) console.log(at, c, await p.evaluate(([x, z, up, yaw, pitch, [t, q]]) => {
      const S = sim.stage, cam = S.camera; S.conditions = { cloud: 0.18, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [2.4, 0.8], thunder: false, time: new Date(t), ...q };
      S.air.apply(S.conditions, cam.position, 0); for (let i = 0; i < 3; i++) sim.advance(0.1, 0.05);
      cam.position.set(x, sim.world.surface(x, z).y + up, z); cam.rotation.set(pitch, yaw, 0); S.render(0, up);
      const G = sim.world.grove.stand, f = (B, n) => `${n}/${B.n} x ${B.mesh.geometry.drawRange.count / 3}`;
      return `${(S.renderer.info.render.triangles / 1e6).toFixed(2)} M, seen ${G.seen.map((B) => f(B, B.mesh.geometry.instanceCount)).join(' | ')}  shade ${[...G.shade, G.twigs, G.firs].map((B) => (B.mesh.visible ? f(B, B.mesh.userData.count) : "off")).join(' | ')}, small plants ${sim.world.sprigs.drawn}`;
    }, [x, z, up, yaw, pitch, T[c]]));
  }
  await b.close();
})();
