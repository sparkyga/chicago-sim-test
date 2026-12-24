// node snap.cjs out.png "art.html?field&k=1.5" [w h] [x y w h]   One picture of a page of the workbench.
const { chromium } = require('playwright');
(async () => {
  const [out, page0, w = 1000, h = 1700, ...clip] = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Number(w), height: Number(h) } });
  p.on('console', (m) => { if (m.type() === 'error' || m.text().startsWith('calls')) console.log(m.text().slice(0, 400)); }); p.on('pageerror', (e) => console.log(String(e).slice(0, 600)));
  await p.goto(`${process.env.URL ?? 'http://localhost:5173/'}.v2/tools/pinball/${page0}`); await p.waitForFunction('window.done', null, { timeout: 60000 });
  await p.screenshot({ path: out, ...(clip.length ? { clip: { x: +clip[0], y: +clip[1], width: +clip[2], height: +clip[3] } } : {}) }); await b.close();
})();
