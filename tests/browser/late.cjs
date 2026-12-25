// The finished game, whose parts come when somebody is near: what is loaded before the start, files that come late, once more or never, browsers that lack something, and a newer version that goes online while somebody plays.
// It builds the game itself and serves it from a server of its own, so it needs no other. DIST=folder takes a build that is there.
const { createServer } = require('http'), { readFileSync, existsSync, mkdtempSync, rmSync } = require('fs'), { join, extname } = require('path'), { tmpdir } = require('os'), { gzipSync } = require('zlib'), { spawnSync } = require('child_process');
const root = join(__dirname, '../..'), dist = process.env.DIST ?? mkdtempSync(join(tmpdir(), 'late-')), KIND = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
if (!process.env.DIST) { const r = spawnSync(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', dist, '--emptyOutDir', '--logLevel', 'error'], { cwd: root, encoding: 'utf8' }); if (r.status) { console.log('FAIL the build', r.stderr); process.exit(1); } if (/have changed since/.test(r.stderr)) console.log(`     ${r.stderr.trim().slice(0, 300)}`); }
/** How the server behaves: `bad(path, times asked, with an address of its own)` gives a status for a file that does not come, or 'page' for the start page instead of it, as some hosts do. */
const now = { bad: () => 0, asked: new Map(), sent: new Map() };
const server = createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), f = join(dist, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)), n = (now.asked.get(u.pathname) ?? 0) + 1; now.asked.set(u.pathname, n);
  let bad = now.bad(u.pathname, n, !!u.search), there = f.startsWith(dist) && existsSync(f); if (!there && !bad) bad = 404;
  if (bad && bad !== 'page') { r.writeHead(bad, { 'content-type': 'text/plain' }); r.end('no'); return; }
  const b = readFileSync(bad ? join(dist, 'index.html') : f), kind = bad ? 'text/html' : KIND[extname(f)] ?? 'application/octet-stream';
  if (!bad && f.endsWith('.js') && q.method === 'GET') now.sent.set(u.pathname.split('/').pop(), gzipSync(b).length);
  r.writeHead(200, { 'content-type': kind, 'cache-control': 'no-store', 'content-length': b.length }); r.end(q.method === 'HEAD' ? undefined : b);
});
const PART = /^\/assets\/(?!index-|worker-).*\.js$/;
(async () => {
  await new Promise((go) => server.listen(0, '127.0.0.1', go)); process.env.URL = `http://127.0.0.1:${server.address().port}/`;
  const { open, suite } = require('./lib.cjs'), t = suite('late'), errors = [], S = { viewRadius: 320, renderScale: 0.5, shadows: false }, mine = (l) => l.filter((e) => !/ERR_|Failed to load resource|requestfailed|chunk \d+,\d+|MIME type|did not arrive|newer version/.test(e));
  /** Jump, wait for the landing, and say what is there. */
  const jump = (p, x, z, s = 60) => p.evaluate(async ([x, z, s]) => {
    const g = sim.game, t0 = performance.now(); g.goTo(x, z); while (!g.settled && performance.now() - t0 < s * 1000) { sim.advance(0.05, 0.05); await new Promise((r) => setTimeout(r, 15)); }
    const near = g.sites.list.filter((q) => q.files?.length || /^ext:/.test(q.id)).filter((q) => Math.hypot(q.x - x, q.z - z) < 150).map((q) => q.id); return { ok: g.settled && sim.world.isReady(sim.player.x, sim.player.z, 60), s: (performance.now() - t0) / 1000, near: near.length, live: near.filter((id) => g.sites.live.has(id)).length, all: g.sites.list.length, broken: g.sites.broken.size };
  }, [x, z, s]);

  // What comes before the start, and what comes later.
  let { b, p, errs } = await open({ settings: S }), sent = [...now.sent], main = sent.find(([n]) => /^index-/.test(n))[1], total = sent.reduce((q, [, n]) => q + n, 0), n0 = await p.evaluate(() => sim.game.sites.list.length);
  t.ok(main < 3.1e6 && total < 4.2e6, `before the start ${(total / 1e6).toFixed(2)} MB of program come in ${sent.length} files, the main one has ${(main / 1e6).toFixed(2)} (gzip)`);
  let r = await jump(p, -530, -3085); t.ok(r.ok && r.live > 10 && r.all > n0 + 100 && !r.broken, `at the ballpark ${r.live} hand-made places stand on landing, after ${r.s.toFixed(1)} s; ${n0} were known at the start, ${r.all} now`);
  // Every file fails once.
  now.asked.clear(); now.bad = (f, n) => (PART.test(f) && n === 1 ? 503 : 0);
  r = await jump(p, -2230, 1065); t.ok(r.ok && r.live > 10 && !r.broken, `files that fail once are asked for again (Milwaukee Avenue, ${r.live} places after ${r.s.toFixed(1)} s)`);
  // As in browsers that remember a failure: under its own address a file never comes, only under another one.
  now.bad = (f, n, other) => (/\/(northcenter|works|zoohouses)-[^/]*\.js$/.test(f) && !other ? 503 : 0);
  r = await jump(p, -2480, -1900); const north = await p.evaluate(() => sim.game.sites.list.filter((s) => /^ext:nc-/.test(s.id)).length); t.ok(r.ok && north > 10 && !r.broken, `a browser that does not ask twice for the same address gets it under another (North Center, ${north} places after ${r.s.toFixed(1)} s)`);
  errors.push(...mine(errs));

  // A newer version goes online. The files of this one are gone: first with 404, then with the start page in their place.
  for (const [how, x, z, id] of [[404, -2800, 2160, 'ext:uv-win'], ['page', -480, 214, 'ext:lw:']]) { // Ukrainian Village and Lincoln Park west of Halsted, where nobody has been yet
    if (how === 'page') { now.bad = () => 0; await b.close(); ({ b, p, errs } = await open({ settings: S })); }
    now.bad = (f) => (/^\/assets\/.*\.js$/.test(f) ? how : 0);
    r = await jump(p, x, z, 40); const ask = await p.evaluate(async () => { sim.advance(1); const q = sim.game.question.root; return { on: !q.hidden, text: q.textContent }; });
    const said = `${how === 404 ? 'a newer version takes the files away' : 'the start page comes in their place'}: the city goes on after ${r.s.toFixed(1)} s, with houses by the rules`;
    t.ok(r.ok && r.s < 30 && !r.broken && (await p.evaluate(([id, x, z]) => !sim.game.sites.list.some((s) => s.id.startsWith(id)) && sim.world.chunkAt(x, z).buildings > 20, [id, x, z])), said);
    t.ok(ask.on && /new version/.test(ask.text) && /Load it now/.test(ask.text) && /Later/.test(ask.text), `it is said in one line, with an offer (${ask.text})`);
    const walk = await p.evaluate(async () => { const P = sim.player, W = sim.world, a = [P.x, P.z]; sim.game.question.onPick(null); sim.advance(1); const closed = sim.game.question.root.hidden; for (let i = 0; i < 8; i++) { P.yaw = (i * Math.PI) / 4; hold(['KeyW'], 2); } return { closed, moved: Math.hypot(P.x - a[0], P.z - a[1]), on: W.isReady(P.x, P.z, 40), again: !sim.game.question.root.hidden }; });
    t.ok(walk.closed && !walk.again && walk.on, 'whoever says later can go on, and is not asked again right away');
    errors.push(...mine(errs)); errs.length = 0;
  }
  // The offer is taken: the new version is there, and one stands where one was.
  now.bad = () => 0; const was = await p.evaluate(() => { sim.advance(0.5); return [sim.player.x, sim.player.z]; });
  await p.evaluate(() => { const g = sim.game; g.now = 0; performance.now = ((f) => () => f() + 1e6)(performance.now.bind(performance)); sim.advance(0.5); }); const ask = await p.evaluate(() => !sim.game.question.root.hidden);
  await Promise.all([p.waitForNavigation({ timeout: 30000 }), p.evaluate(() => { sim.game.question.onPick(0); })]).catch((e) => t.ok(false, `the page loads again (${e.message.split('\n')[0]})`));
  await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled, null, { timeout: 90000 }); const at = await p.evaluate(() => [sim.player.x, sim.player.z, document.querySelector('.go').textContent]);
  t.ok(ask && Math.hypot(at[0] - was[0], at[1] - was[1]) < 3 && /^Continue/.test(at[2]), `asked again later and taken, it loads the page and one stands where one was ("${at[2]}", ${Math.hypot(at[0] - was[0], at[1] - was[1]).toFixed(1)} m away)`);
  errors.push(...mine(errs)); await b.close();

  // What Safari has not got: programs of the graphics chip made in the background, preloads of modules, idle time.
  ({ b, p, errs } = await open({ settings: S, before: async (c) => { await c.addInitScript(() => {
    const G = WebGL2RenderingContext.prototype; setTimeout(() => { const f = G.getExtension; G.getExtension = function (n) { return n === 'KHR_parallel_shader_compile' ? null : f.call(this, n); }; }, 0);
    const s = DOMTokenList.prototype.supports; DOMTokenList.prototype.supports = function (q) { return q === 'modulepreload' ? false : s.call(this, q); }; delete window.requestIdleCallback; delete window.cancelIdleCallback; delete window.scheduler; delete Error.captureStackTrace;
  }); } }));
  r = await jump(p, 1350, -160); t.ok(r.ok && r.live > 5 && !r.broken && !(await p.evaluate(() => 'requestIdleCallback' in window)), `without what Safari lacks it starts and lands at the zoo (${r.live} places after ${r.s.toFixed(1)} s)`);
  errors.push(...mine(errs)); await b.close(); server.close(); if (!process.env.DIST) rmSync(dist, { recursive: true, force: true });
  t.end(errors); process.exit();
})();
