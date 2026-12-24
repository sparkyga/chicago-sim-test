// Pictures of the wedding's actors without the game: node .v2/tools/wedding/studio.cjs out.png --js "code" [--size 420x420] [--cols 6]
// The code gets `shot(label, { rats: [[dress, pose, size]], cam: [x, y, z], to: [x, y, z], fov, lights: [[x, y, z, s]] })`.
const { writeFileSync } = require('fs');
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium } = require('playwright'), url = process.env.URL || `http://localhost:${process.env.PORT || 5173}/`;
(async () => {
  const a = process.argv.slice(2), out = a.shift(), o = { size: '420x420', cols: 6 }; for (let i = 0; i < a.length; i += 2) o[a[i].slice(2)] = a[i + 1];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1600, height: 1000 } }), errs = [];
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/ReadPixels/.test(m.text())) errs.push(m.text().slice(0, 1500)); if (m.type() === 'log') console.log(m.text()); }); p.on('pageerror', (e) => errs.push((e.stack || e.message).slice(0, 900)));
  await p.route(`${url}__studio`, (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0;background:#111"></body>' })); await p.goto(`${url}__studio`);
  const r = await p.evaluate(async (o) => {
    const T = await import('/@id/three');
    const { rat, Body, BONES, standing } = await import('/src/landmarks/wedding/rat.ts'), { Flesh } = await import('/src/landmarks/wedding/flesh.ts'), { Skin, GLOW } = await import('/src/landmarks/wedding/skin.ts'), { U } = await import('/src/render/materials.ts');
    const [w, h] = o.size.split('x').map(Number), R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(w, h); R.toneMapping = T.ACESFilmicToneMapping; const cells = [];
    U.uNight.value = 1;
    window.standing = standing;
    window.shot = (label, q) => {
      const S = new T.Scene(), F = new Flesh(); q.rats.forEach(([d], i) => rat(F, i * BONES, d)); const K = new Skin(F, q.rats.length * BONES); q.rats.forEach(([, p, size], i) => { const B = new Body(K.table, i * BONES, size ?? 1); B.put(p); if (q.own) B.flame(...q.own); }); K.flush();
      S.add(K.mesh); const amb = new T.AmbientLight(0x8fa0c8, q.amb ?? 0.35); S.add(amb); if (q.sun) { const s = new T.DirectionalLight(0xffffff, q.sun); s.position.set(1, 2, 1.5); S.add(s); }
      const g = new T.Mesh(new T.PlaneGeometry(3, 3), new T.MeshLambertMaterial({ color: 0x55504a })); g.rotation.x = -Math.PI / 2; S.add(g); S.background = new T.Color(0x15171c);
      GLOW.uCand.value.forEach((v, i) => v.set(...((q.lights ?? [])[i] ?? [0, 0, 0, 0])));
      const c = new T.PerspectiveCamera(q.fov ?? 25, w / h, 0.02, 20); c.position.set(...q.cam); c.lookAt(...q.to); R.render(S, c); const e = document.createElement('canvas'); e.width = w; e.height = h; e.getContext('2d').drawImage(R.domElement, 0, 0); cells.push([e, `${label}`]); window.tris = F.triangles;
    };
    await (0, eval)(`(async () => { ${o.js} })()`); console.log('triangles', window.tris);
    const cols = Math.min(Number(o.cols), cells.length); document.body.innerHTML = `<div id="s" style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:3px;width:${cols * (w + 3)}px;font:600 13px sans-serif;color:#fff"></div>`;
    for (const [e, l] of cells) { const d = document.createElement('div'); d.style.position = 'relative'; d.append(e); const s = document.createElement('span'); s.textContent = l; s.style.cssText = 'position:absolute;left:3px;top:0'; d.append(s); document.getElementById('s').append(d); }
    return { w: cols * (w + 3), h: Math.ceil(cells.length / cols) * (h + 7) };
  }, o).catch((e) => { errs.push(String(e).slice(0, 900)); return null; });
  if (r) { await p.setViewportSize({ width: r.w, height: r.h }); writeFileSync(out, await p.screenshot()); }
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close();
})();
