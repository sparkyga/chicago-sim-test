// The North Side Echo in a browser: how large the headlines get with the real letters, what a page and a box cost, that a page fits a desktop and phones and can be read to its end,
// and where the two throwing buttons of the round lie. What stands on the page is tried in tests/sim/echo.sim.mjs, the round in tests/sim/papers.sim.mjs.
const { open, suite } = require('./lib.cjs');

(async () => {
  const t = suite('echo'), all = [], save = { xp: 900, tutorial: true, best: { homer: 431 }, quests: { dibs: 1.7e12, hotdog: 1.71e12 }, camera: { foot: 'third', ride: 'third' } };
  const begin = async (o) => {
    const q = await open({ save, ...o, settings: { time: 'morning', season: 'autumn', viewRadius: 200, ...(o.settings ?? {}) } });
    await q.p.evaluate(async () => {
      const X = await import('/src/landmarks/echo/box.ts'), b = X.BOXES[0], G = sim.game, P = sim.player; Object.assign(window, { X, G, P, b }); sim.input.lock = () => {}; window.tick = () => new Promise((r) => setTimeout(r, 0));
      window.ready = async (id) => { for (let i = 0; i < 800 && !(G.sites.ready(P.x, P.z) && G.sites.live.has(id)); i++) { sim.advance(1 / 30, 1 / 30); await tick(); } sim.advance(0.4); };
      window.stand = async () => { const x = b.x + Math.cos(b.a) * 1.1, z = b.z - Math.sin(b.a) * 1.1; await sim.teleport(x, z, Math.atan2(x - b.x, z - b.z)); await ready(`echo:${b.name}`); Object.assign(P, { x, z, yaw: Math.atan2(x - b.x, z - b.z) }); sim.advance(0.3); return G.prompts.current?.label; };
    });
    return q;
  };
  const read = (p) => p.evaluate(async () => {
    const say = await stand(); tap('KeyE'); sim.advance(1.5); const e = document.querySelector('.echo'); await new Promise((r) => setTimeout(r, 60)); await Promise.all(e.getAnimations({ subtree: true }).map((a) => a.finished)); // it comes up from below
    const c = e.querySelector('canvas'), r = c.getBoundingClientRect(); e.scrollTop = 1e5; const end = c.getBoundingClientRect().bottom; e.scrollTop = 0;
    return { say, on: e.classList.contains('on'), l: r.left, r: innerWidth - r.right, top: r.top, end, w: innerWidth, h: innerHeight, tall: r.height, long: e.classList.contains('long'), dots: c.width / r.width, words: e.getAttribute('aria-label').length };
  });

  // ---------------------------------------------------------------- a desktop
  {
    const { p, b, errs } = await begin({ w: 1280, h: 720 });
    let r = await p.evaluate(async () => {
      const D = await import('/src/landmarks/echo/draw.ts'), L = await import('/src/landmarks/echo/lines.ts'), N = await import('/src/landmarks/echo/paper.ts'), E = await import('/src/landmarks/echo/edition.ts'), F = await import('/src/core/save.ts');
      await document.fonts.load("850 40px 'Big Shoulders Variable'"); const K = N.desk(G), d = structuredClone(F.FRESH);
      for (const q of K.quests) d.quests[q.id] = 1.7e12; for (const g of K.games) d.best[g.id] = (g.medals?.[2] ?? 20) + 1; for (const c of K.courses) d.best[c.slot] = c.medals[0]; for (const f of K.fish) d.fish.kinds[f.id] = { n: 2, len: 30, lb: 1, at: 1 };
      const c = document.createElement('canvas').getContext('2d'), P = new D.Pen(c, true), heads = [...new Set([...L.facts(d, K), ...L.facts({ ...d, quests: {} }, K)].map((f) => f.head))], size = (w, s) => heads.map((h) => ({ h, ...P.size(h, w, s) })).sort((a, b) => a.s - b.s)[0], wide = size(1120, 104), slim = size(328, 58), rows = Math.max(...heads.map((h) => P.size(h, 328, 58).l.length));
      const page = E.edition(d, K, { day: 20800, box: b, weather: null }), time = (f) => { const l = []; for (let i = 0; i < 15; i++) { const t0 = performance.now(); f(); l.push(performance.now() - t0); } return l.sort((x, y) => x - y)[7]; };
      return { n: heads.length, wide: [wide.s, wide.h], slim: [slim.s, slim.h], rows, page: time(() => D.draw(page, 'sheet', 1200, 1, 790)), column: time(() => D.draw(page, 'column', 360, 2)), window: time(() => D.draw(page, 'window', 512, 1, 352)) };
    });
    t.ok(r.rows <= 2 && r.wide[0] > 38 && r.slim[0] > 15, `${r.n} headlines in two rows at most: the longest is ${r.wide[0].toFixed(0)} points high on a sheet and ${r.slim[0].toFixed(0)} on a phone (${r.slim[1]})`);
    t.ok(r.page < 8 && r.column < 8 && r.window < 8, `a page takes ${r.page.toFixed(1)} ms, a column ${r.column.toFixed(1)}, a window ${r.window.toFixed(1)}`);
    r = await read(p); t.ok(r.say === 'Take a paper' && r.on && !r.long && r.l > 8 && r.r > 200 && r.top > 0 && r.top + r.tall < r.h + 4, `1280 by 720: a sheet, whole, beside the list of keys (from ${r.top.toFixed(0)} to ${(r.top + r.tall).toFixed(0)} px, ${r.l.toFixed(0)} and ${r.r.toFixed(0)} px of room)`);
    t.ok(r.words > 200, 'its words are there for a screen reader');
    r = await p.evaluate(() => { tap('KeyE'); sim.advance(1); const R = sim.stage.renderer, o = G.sites.live.get(`echo:${b.name}`).root, cost = () => { sim.draw(); return [R.info.render.triangles, R.info.render.calls]; }, a = cost(); o.visible = false; const c = cost(); o.visible = true; return { gone: document.querySelector('.echo').hidden, act: !!G.act, tri: a[0] - c[0], calls: a[1] - c[1] }; });
    t.ok(r.gone && !r.act, 'E puts it away'); t.ok(r.tri < 2700 && r.calls <= 8, `a box costs ${r.tri} triangles in ${r.calls} calls, shadows and all`);
    all.push(...errs); await b.close();
  }
  // ---------------------------------------------------------------- phones
  for (const [w, h] of [[360, 740], [412, 860], [800, 360]]) {
    const { p, b, errs } = await begin({ device: { viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } }), r = await read(p), k = await p.evaluate(() => [...document.querySelectorAll('.pads button')].map((e) => { const q = e.getBoundingClientRect(); return [e.textContent, q.top, q.bottom]; }));
    t.ok(r.on && r.long && r.l >= 6 && r.r >= 6 && r.dots >= 1.9 && r.end < h - 90, `${w} by ${h}: one column, sharp, and its last line comes up above the buttons (${r.end.toFixed(0)} of ${h})`);
    t.ok(k.length === 2 && k.every(([, , e]) => e <= h) && ['Close', 'Keep'].every((q) => k.some(([l]) => l === q)), `buttons: ${k.map(([l]) => l).join(', ')}`);
    if (w === 412) {
      const q = await p.evaluate(async () => {
        tap('KeyE'); sim.advance(1); const S = await import('/src/landmarks/echo/street.ts'); await sim.teleport(S.BUNDLE.x - 0.5, S.BUNDLE.z + 1.1, 0); await ready('echo-round'); sim.store.data.counts['echo:note'] = 1; Object.assign(P, { x: S.BUNDLE.x - 0.4, z: S.BUNDLE.z + 1.1 }); sim.advance(0.3); const say = G.prompts.current?.label; tap('KeyE'); sim.advance(1); sim.draw();
        const at = (l) => { const e = [...document.querySelectorAll('.pads button')].find((o) => o.textContent === l)?.getBoundingClientRect(); return e ? [Math.round(e.left), Math.round(e.top), Math.round(e.right), Math.round(e.bottom)] : null; }; return { say, act: G.act?.game, left: at('Left'), right: at('Right'), hop: at('Hop'), run: at('Faster') };
      });
      t.ok(q.say === 'Take the round' && q.act === 'papers' && q.left && q.right && q.left[2] <= q.right[0] && Math.abs(q.left[3] - q.right[3]) < 24 && q.run && q.hop, `on the round the left hand is left of the right one (${JSON.stringify(q)})`);
    }
    all.push(...errs); await b.close();
  }
  t.end(all);
})();
