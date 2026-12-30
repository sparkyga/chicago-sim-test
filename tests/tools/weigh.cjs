// What the start of a finished build fetches: until one can press the button, and until nothing has loaded for six seconds. Serves the build itself, packed as a real host does it.
//   npx vite build && [TIME=noon|night] [CLICK=1] [LIST=1] node tests/tools/weigh.cjs dist [phone|desk] [2436N-912W]
// Nothing is painted, so it is quick. By night the lamps of the whole city come too. LIST names every file.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const { chromium } = require('playwright');
const [dist0, kind = 'desk', at = ''] = process.argv.slice(2), dist = path.resolve(dist0), cache = new Map();
const pack = /\.(js|css|html|json|svg|webmanifest|txt)$/;
const type = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const t00 = Date.now(), log = [];
const server = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split(/[?#]/)[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(dist, u);
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  if (!cache.has(f)) { const b = fs.readFileSync(f); cache.set(f, pack.test(f) ? [zlib.gzipSync(b, { level: 6 }), 1] : [b, 0]); }
  const [b, z] = cache.get(f), h = { 'content-type': type[path.extname(f)] ?? 'application/octet-stream', 'cache-control': 'max-age=3600' }; if (z) h['content-encoding'] = 'gzip';
  r.writeHead(200, h); r.end(b); log.push({ u, n: b.length, t: Date.now() });
}).listen(0, async () => {
  const PORT = server.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'] });
  const { devices } = require('playwright'), ctx = await b.newContext(kind === 'phone' ? { ...devices['iPhone 13'], defaultBrowserType: undefined, deviceScaleFactor: 1 } : { viewport: { width: 640, height: 360 } }), p = await ctx.newPage(); p.setDefaultTimeout(100000);
  await p.addInitScript(() => { const G = WebGL2RenderingContext.prototype; for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) G[k] = () => {}; const g = G.getExtension; G.getExtension = function (n) { const e = g.call(this, n); if (e && n === 'WEBGL_multi_draw') for (const k of ['multiDrawElementsWEBGL', 'multiDrawArraysWEBGL', 'multiDrawElementsInstancedWEBGL', 'multiDrawArraysInstancedWEBGL']) e[k] = () => {}; return e; }; });
  if (process.env.TIME) await p.addInitScript((t) => { try { localStorage.setItem('chicago-sim.settings', JSON.stringify({ time: t })); } catch {} }, process.env.TIME); const t0 = Date.now(); await p.goto(`http://localhost:${PORT}/${at ? '#' + at : ''}`); await p.waitForFunction(() => document.querySelector('.go') && !document.querySelector('.go').disabled, null, { polling: 50 });
  const go = Date.now(), n0 = log.length; if (process.env.CLICK) await p.click('.go').catch(() => {});
  for (let last = Date.now(); Date.now() - Math.max(last, log.at(-1).t) < 6000 && Date.now() - go < 60000;) await p.waitForTimeout(300);
  await b.close();
  const sum = (L) => (L.reduce((s, e) => s + e.n, 0) / 1e6).toFixed(2), group = (u) => u.startsWith('/data/c/') ? 'data/c' : u.startsWith('/data/far') ? 'data/far' : u.startsWith('/data/beyond') ? 'data/beyond' : u.startsWith('/data/') ? u : /\/index-.*js$/.test(u) ? 'main js' : /worker/.test(u) ? 'worker js' : /\.js$/.test(u) ? 'part js' : /woff2/.test(u) ? 'fonts' : /\.css/.test(u) ? 'css' : u;
  console.log(`${kind}: until the button ${sum(log.slice(0, n0))} MB in ${n0} files; until quiet ${sum(log)} MB in ${log.length} files (${((log.at(-1).t - t0) / 1000).toFixed(1)} s; button ${((go - t0) / 1000).toFixed(1)} s)`);
  const g = {}; log.forEach((e, i) => { const k = group(e.u); g[k] ??= [0, 0, 0, 0]; g[k][i < n0 ? 0 : 2] += e.n; g[k][i < n0 ? 1 : 3]++; });
  for (const [k, v] of Object.entries(g).sort((a, b) => b[1][0] + b[1][2] - a[1][0] - a[1][2])) console.log(`${k.padEnd(28)} before ${(v[0] / 1e3).toFixed(0).padStart(6)} kB ${String(v[1]).padStart(3)}   after ${(v[2] / 1e3).toFixed(0).padStart(6)} kB ${String(v[3]).padStart(3)}`);
  if (process.env.LIST) for (const e of log) console.log(e.u, e.n);
  process.exit(0);
});
