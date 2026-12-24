// Contact sheets of a film that is drawn on a canvas, without starting the game.
//   node tests/tools/reel.cjs out.png --js "code" [--size 256] [--cols 8]     code draws one picture after another: sheet.add(canvas, 'label')
//   node tests/tools/reel.cjs out.png --turns 1-3 [--per 12] [--size 200]      twelve pictures of every turn of the film in the dryer, a row or two each
//   node tests/tools/reel.cjs out.png --cuts 1-17                              the last picture before every fin, the fin, and the first after it
//   node tests/tools/reel.cjs out.png --from 5.25 --to 5.75                    every picture in between, in turns
//   --round shows them as the glass does (default), --flat the bare canvas. --time prints what a picture costs.
// The dev server is URL, or http://localhost:$PORT/, or http://localhost:5173/.
const { writeFileSync } = require('fs');
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium } = require('playwright');
const url = process.env.URL || `http://localhost:${process.env.PORT || 5173}/`;

(async () => {
  const a = process.argv.slice(2), out = a.shift(), o = { size: 200, per: 12, px: 512 };
  for (let i = 0; i < a.length; i++) { const n = a[i].slice(2); if (['round', 'flat', 'time'].includes(n)) o[n] = true; else o[n] = a[++i]; }
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 1000 } }), errs = [];
  p.on('console', (m) => { if (m.type() === 'log') console.log(m.text()); else if (m.type() === 'error') errs.push(m.text().slice(0, 600)); }); p.on('pageerror', (e) => errs.push((e.stack || e.message).slice(0, 900)));
  await p.route(`${url}__reel`, (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0;background:#26262c"></body>' }));
  await p.goto(`${url}__reel`);
  const r = await p.evaluate(async (o) => {
    const S = Number(o.size), cells = [];
    window.sheet = { add(e, label, round = !o.flat) {
      const q = document.createElement('canvas'); q.width = S; q.height = S; const c = q.getContext('2d'); c.imageSmoothingQuality = 'high';
      if (round) { c.beginPath(); c.arc(S / 2, S / 2, S / 2, 0, 7); c.clip(); }
      c.drawImage(e, 0, 0, S, S); cells.push([q, label]);
    } };
    let cols = Number(o.cols || 0);
    const range = (s) => { const [f, t = f] = String(s).split('-').map(Number); return Array.from({ length: t - f + 1 }, (_, i) => f + i); };
    if (o.js) await (0, eval)(`(async () => { ${o.js} })()`);
    else {
      const { Film, PER } = await import('/src/landmarks/dryer/film.ts'), F = new Film(Number(o.px)); let cost = 0, worst = 0, n = 0;
      const show = (f, label) => { const t0 = performance.now(); F.picture(f); if (o.time) F.pen.c.getImageData(0, 0, 1, 1); const d = performance.now() - t0; if (n++) { cost += d; worst = Math.max(worst, d); } sheet.add(F.canvas, label); };
      if (o.cuts) { cols ||= 8; for (const k of range(o.cuts)) for (const d of [-5, -2, -1, 0, 1, 2, 4, 7]) show(Math.max(0, k * PER + d), `${k}|${k + 1} ${d}`); }
      else if (o.from !== undefined) { cols ||= 10; for (let f = Math.round(o.from * PER); f <= Math.round(o.to * PER); f += Number(o.every || 1)) show(f, `${(f / PER).toFixed(2)}  b${((f % PER) / (PER / 8)).toFixed(1)}`); }
      else { const per = Number(o.per); cols ||= per > 8 ? 6 : per; for (const k of range(o.turns ?? '1-17')) for (let i = 0; i < per; i++) { const f = (k - 1) * PER + Math.round(((i + 0.5) / per) * PER); show(f, `${k}  b${((f % PER) / (PER / 8)).toFixed(1)}`); } }
      if (o.time) console.log(`${n} pictures at ${o.px}: ${(cost / (n - 1)).toFixed(2)} ms each, worst ${worst.toFixed(2)}`);
    }
    cols ||= 8;
    document.body.innerHTML = `<div id="s" style="display:grid;grid-template-columns:repeat(${cols},${S}px);gap:4px;padding:4px;width:${cols * (S + 4) + 4}px;font:600 13px sans-serif;color:#fff"></div>`;
    const g = document.getElementById('s');
    for (const [q, l] of cells) { const d = document.createElement('div'); d.style.position = 'relative'; d.append(q); const s = document.createElement('span'); s.textContent = l; s.style.cssText = 'position:absolute;left:2px;top:0;text-shadow:0 0 3px #000,0 0 3px #000'; d.append(s); q.style.display = 'block'; g.append(d); }
    return { n: cells.length, w: g.offsetWidth, h: g.offsetHeight };
  }, o).catch((e) => { errs.push(String(e).slice(0, 900)); return null; });
  if (r) { await p.setViewportSize({ width: Math.min(8000, r.w), height: Math.min(8000, r.h) }); writeFileSync(out, await p.screenshot()); }
  console.log(`${out}: ${r?.n ?? 0} pictures${errs.length ? `\n${errs.join('\n')}` : ''}`);
  await b.close();
})();
