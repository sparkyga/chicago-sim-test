// node look.cjs out.png "table.html?t=7" w h "js to run before each picture" ...   Several pictures of one table, side by side on one page.
const { chromium } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process');
(async () => {
  const [out, page0, w, h, ...js] = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', (m) => { if (m.type() === 'error' || m.text().startsWith('calls')) console.log(m.text().slice(0, 700)); }); p.on('pageerror', (e) => console.log(String(e).slice(0, 700)));
  await p.goto(`${process.env.URL ?? 'http://localhost:5173/'}.v2/tools/pinball/${page0}`); await p.waitForFunction('window.done', null, { timeout: 60000 });
  const files = []; for (const [i, j] of (js.length ? js : ['0']).entries()) { const d = await p.evaluate(`(() => { ${j}; return window.shot(); })()`); const f = `${out}.${i}.png`; fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); files.push(f); }
  await b.close();
  execFileSync(`${__dirname}/../../../.venv/bin/python`, ['-c', `import sys\nfrom PIL import Image\nim=[Image.open(f).convert('RGB') for f in sys.argv[3:]]\nn=int(sys.argv[2]); W=max(i.width for i in im); H=max(i.height for i in im); r=(len(im)+n-1)//n\no=Image.new('RGB',(W*n+4*(n-1),H*r+4*(r-1)),'#444')\n[o.paste(i,((k%n)*(W+4),(k//n)*(H+4))) for k,i in enumerate(im)]\no.save(sys.argv[1])`, out, process.env.COLS ?? String(Math.min(4, files.length)), ...files]);
  for (const f of files) fs.unlinkSync(f);
})();
