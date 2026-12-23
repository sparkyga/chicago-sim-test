// The browser may take the graphics card away, which phones do in the background. The picture has to come back.
const { open, suite } = require('./lib.cjs');
(async () => {
  const t = suite('gpu'), { b, p, errs } = await open({ w: 640, h: 360, settings: { viewRadius: 320 } });
  const look = () => p.evaluate(async () => {
    sim.draw();
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 64; c.height = 36; x.drawImage(sim.stage.renderer.domElement, 0, 0, 64, 36);
    return [...x.getImageData(0, 0, 64, 36).data].filter((_, i) => i % 4 < 3);
  });
  await p.evaluate(async () => { await sim.teleport(-2230, 1065, 0.6); sim.advance(0.2); });
  const a = await look();
  const lost = await p.evaluate(async () => {
    const g = sim.stage.renderer.getContext(), e = g.getExtension('WEBGL_lose_context');
    window.back = new Promise((r) => sim.stage.renderer.domElement.addEventListener('webglcontextrestored', () => setTimeout(r, 50), { once: true }));
    e.loseContext(); await new Promise((r) => setTimeout(r, 300));
    const was = g.isContextLost(); sim.advance(0.5); sim.draw();
    e.restoreContext(); await window.back;
    return was;
  });
  const c = await look(), d = a.reduce((s, v, i) => s + Math.abs(v - c[i]), 0) / a.length;
  t.ok(lost && Math.max(...a) > 100, 'the context was really lost');
  t.ok(d < 6, `the picture is the same after it came back (mean difference ${d.toFixed(2)} of 255)`);
  t.end(errs.filter((e) => !/Context Lost|Context Restored|CONTEXT_LOST/i.test(e)));
  await b.close();
})();
