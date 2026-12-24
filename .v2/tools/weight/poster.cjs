// How long the pieces of the poster of Extra wanted take on the main thread, without painting.   URL=… [PAINT=1] node .v2/tools/weight/poster.cjs
const { open } = require('../../../tests/browser/lib.cjs');
(async () => {
  const { b, p, errs } = await open({ w: 640, h: 360, save: { tutorial: true }, ...(process.env.PAINT ? {} : { before: require('./noop.cjs') }) });
  const r = await p.evaluate(async () => {
    const T = await import('/src/landmarks/extra/takes.ts'), { Cinema } = await import('/src/landmarks/extra/cinema.ts'), out = [], tick = (k, f) => { const t = performance.now(), v = f(); out.push([k, +(performance.now() - t).toFixed(1)]); return v; };
    const p = { v: T.VERSION, look: { ...sim.store.data.look }, snow: 0, takes: T.ORDER.map((id) => ({ id, keys: '0fff' })) }, r = sim.stage.renderer;
    for (const round of ['cold', 'warm']) {
      out.push([round]); tick('review', () => { for (const t of p.takes) T.review(t); }); const k = tick('studio', () => new Cinema(p, () => r)), S = k.studio;
      let q; tick('compile call', () => { q = S.ready(r); }); const t0 = performance.now(); await q; out.push(['compile waited', Math.round(performance.now() - t0)]);
      out.push(['programs', r.info.programs.length]); const had = new Set(r.info.programs.map((q) => q.cacheKey)); const R = tick('play up to the moment', () => k.seek(1, 4)); tick('take', () => { S.aim(R.lens(), R); S.settle(R); S.take(r); }); out.push(['programs', r.info.programs.length, r.info.programs.filter((q) => !had.has(q.cacheKey)).map((q) => q.name + '/' + q.cacheKey.length).join(' ')]); tick('read', () => S.read(r)); tick('away', () => k.dispose());
    }
    return out;
  });
  console.log(r.map((e) => e.join(' ')).join(', ')); if (errs.length) console.log(errs.slice(0, 2).join('\n')); await b.close();
})();
