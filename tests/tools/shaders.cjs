// Do the shaders of the walls and of what stands before them still compile, also the lighter ones for phones? A few seconds.   PORT=5181 node tests/tools/shaders.cjs
process.env.URL ??= `http://localhost:${process.env.PORT}/`;
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), bad = [];
  p.on('console', (m) => { if (m.type() === 'error' || /ERROR|INVALID/.test(m.text())) bad.push(m.text().slice(0, 1500)); }); p.on('pageerror', (e) => bad.push(String(e)));
  await p.route('**/blank.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><canvas></canvas>' })); await p.goto(`${process.env.URL}blank.html`);
  const n = await p.evaluate(async () => {
    const M = await import('/src/render/materials.ts'), url = performance.getEntriesByType('resource').map((e) => e.name).find((u) => /deps\/three\.js/.test(u)), T = await import(url), R = new T.WebGLRenderer({ canvas: document.querySelector('canvas') });
    const g = new T.PlaneGeometry(2, 2), S = new T.Scene(), C = new T.PerspectiveCamera(); C.position.z = 3; for (const [k, n] of [['wuv', 4], ['inf', 4], ['lk', 4], ['pcol', 4], ['color', 4], ['cls', 1], ['ch', 1], ['fst', 2]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(4 * n), n));
    S.add(new T.DirectionalLight()); const lite = (big) => { const m = M.facadeMaterial(big); m.defines = { ...m.defines, LITE: 1 }; return m; }, deco = M.facadeMaterial(); deco.defines = { DECO: 1 };
    for (const m of [M.facadeMaterial(), M.facadeMaterial(true), lite(), lite(true), deco, M.propMaterial(true), M.propMaterial(), M.farMaterial(), M.groundMaterial()]) { const o = new T.Mesh(g, m); S.add(o); R.render(S, C); S.remove(o); }
    return R.info.programs.length;
  });
  await b.close(); console.log(bad.length ? bad.join('\n') : `${n} programs compile`); process.exit(bad.length ? 1 : 0);
})();
