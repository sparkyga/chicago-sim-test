// Pictures of parts of "Think of a card" without the city: node look.cjs out.png WxH "js that sets X.scene and X.cam" ["next picture" ...]
const { chromium } = require('playwright'), { writeFileSync } = require('fs');
(async () => {
  const [out, size, ...jobs] = process.argv.slice(2), [w, h] = size.split('x').map(Number), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 900 } }), errs = [];
  p.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/ReadPixels/.test(m.text())) errs.push(m.text().slice(0, 900)); }); p.on('pageerror', (e) => errs.push(e.message + (e.stack || '').slice(0, 300)));
  await p.goto(`${process.env.URL || 'http://localhost:5173/'}.v2/tools/cards/look.html`); await p.waitForFunction('window.ready', null, { timeout: 60000 });
  const shots = []; for (const j of jobs) { try { await p.evaluate(`(async () => { ${j} })()`); shots.push(await p.evaluate(([w, h]) => shoot(w, h), [w, h])); } catch (e) { errs.push(e.message.slice(0, 700)); } }
  const n = Math.min(+(process.env.COLS || 3), shots.length || 1), url = await p.evaluate(async ([s, w, h, n]) => { const c = document.createElement('canvas'); c.width = w * n; c.height = h * Math.ceil(s.length / n); const q = c.getContext('2d'); for (let i = 0; i < s.length; i++) { const m = new Image(); m.src = s[i]; await m.decode(); q.drawImage(m, (i % n) * w, Math.floor(i / n) * h); } return c.toDataURL('image/png'); }, [shots, w, h, n]);
  writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log(out, shots.length, errs.length ? [...new Set(errs)].slice(0, 5).join('\n') : 'no errors'); await b.close();
})();
