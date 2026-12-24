// The same picture before and after trees, small plants and yards are sorted again: what differs is what jumps.
process.env.URL ??= `http://localhost:${process.env.PORT}/`;
const { open } = require(`${process.cwd()}/tests/browser/lib.cjs`), { writeFileSync } = require('fs');
(async () => {
  const { b, p, errs } = await open({ w: 640, h: 360, save: { tutorial: true } });
  await p.evaluate(() => { sim.game.outside = () => {}; for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; });
  for (const at of process.argv[2].split(';')) { const [x, z, yaw] = at.split(',').map(Number); await p.evaluate(async ([x, z]) => { await sim.teleport(x, z, 0, 0); }, [x, z]);
    for (const [name, t, q] of [['summer', '2026-07-01T13:30:00-05:00', {}], ['fall', '2026-10-22T14:00:00-05:00', {}], ['snow', '2026-01-20T12:30:00-06:00', { snowCover: 0.9 }]]) {
      const r = await p.evaluate(([x, z, yaw, t, q]) => {
        const S = sim.stage, W = sim.world, cam = S.camera, gl = S.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, shot = () => { S.render(0, 2); const d = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); return d; };
        S.conditions = { cloud: 0.18, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [0, 0], thunder: false, time: new Date(t), ...q }; S.air.apply(S.conditions, cam.position, 0);
        for (let i = 0; i < 6; i++) sim.advance(0.1, 0.05); sim.game.avatar.root.visible = false;
        const y = W.surface(x, z).y + 1.7, go = (d) => { cam.position.set(x - Math.sin(yaw) * d, y, z - Math.cos(yaw) * d); cam.rotation.set(0.1, yaw, 0); };
        const diff = (a, b) => { let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k + 1] - b[k + 1]) > 24) n++; return ((n / (w * h)) * 100).toFixed(2); };
        const out = {};
        go(0); W.grove.dirty = true; W.sprigs.at.x = W.yards.at.x = 1e9; shot(); go(6.9); const a = shot(), a2 = shot(); W.grove.dirty = true; const c = shot(); out.trees = diff(a, c); out.same = diff(a, a2);
        go(0); W.sprigs.at.x = 1e9; shot(); go(2.45); const e = shot(); W.sprigs.at.x = 1e9; out.plants = diff(e, shot());
        go(0); W.yards.at.x = 1e9; shot(); go(4.9); const f = shot(); W.yards.at.x = 1e9; out.yards = diff(f, shot());
        return out;
      }, [x, z, yaw, t, q]);
      console.log(at.padEnd(20), name.padEnd(7), 'percent of the picture that jumps: trees', r.trees, 'small plants', r.plants, 'yards', r.yards, '(nothing changed:', r.same + ')');
    }
  }
  console.log(errs.slice(0, 3).join('\n') || 'no errors'); await b.close();
})();
