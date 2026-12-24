// The first seconds: a card before the program is there, how far the map is, and what one reads when something does not arrive.
const { open, suite } = require('./lib.cjs');
(async () => {
  const t = suite('load'), slow = (ms) => (r) => setTimeout(() => r.continue().catch(() => {}), ms);
  const { b, p, errs, ctx } = await open({ w: 1000, h: 640, start: false, settings: { viewRadius: 320, renderScale: 0.5, shadows: false }, before: async (ctx, p) => {
    await ctx.route('**/src/main.ts*', slow(900));
    await ctx.route('**/data/far/*.bin', slow(60));
    await p.addInitScript(() => {
      const seen = (window.seen = []), box = (e) => { const r = e?.getBoundingClientRect(); return r && [r.left, r.top, r.width].map(Math.round); };
      const look = () => { const a = document.querySelector('#boot div'), g = document.querySelector('.go'), s = a ? `boot ${a.querySelector('button').textContent}` : g ? g.textContent : ''; if (s && s !== seen.at(-1)?.s) seen.push({ s, at: box(a ?? document.querySelector('.card')) }); requestAnimationFrame(look); };
      requestAnimationFrame(look);
    });
  } });
  const seen = await p.evaluate(() => seen), n = seen.map((e) => Number(/, (\d+)%/.exec(e.s)?.[1] ?? -1)).filter((v) => v >= 0), start = seen.at(-1);
  t.ok(seen[0].s === 'boot Loading' && seen.some((e) => !/^boot/.test(e.s)), `a card is there before the program is (${[...new Set(seen.map((e) => e.s))].slice(0, 5).join(' > ')} ...)`);
  t.ok(seen.every((e) => Math.abs(e.at[0] - start.at[0]) < 2 && Math.abs(e.at[2] - start.at[2]) < 2), `it does not jump when the program takes over (${JSON.stringify(seen[0].at)}, ${JSON.stringify(start.at)})`);
  // It waits for the far tiles around the start only, so the last step is some percent wide.
  t.ok(n.length > 5 && n.every((v, i) => !i || v > n[i - 1]) && n.at(-1) > 90 && seen.findLastIndex((e) => /%/.test(e.s)) < seen.findIndex((e) => e.s === 'Building the city') && start.s === 'Start', `the map counts up while it loads (${n.join(' ')})`);

  // The program itself does not arrive: that is said, and one press tries again.
  errs.length = 0;
  await ctx.unroute('**/src/main.ts*'); await ctx.route('**/src/main.ts*', (r) => r.abort());
  await p.reload(); await p.waitForFunction(() => /did not arrive/.test(document.querySelector('#boot')?.textContent ?? ''), null, { timeout: 20000 }).catch(() => {});
  const said = await p.evaluate(() => ({ t: document.querySelector('#boot p')?.textContent, b: document.querySelector('#boot button')?.textContent, on: !document.querySelector('#boot button')?.disabled }));
  t.ok(/did not arrive/.test(said.t) && said.b === 'Try again' && said.on, `without the program the card says so (${said.t} ${said.b})`);
  // A piece of the map that never comes stops the start, and that is said as well.
  await ctx.unroute('**/src/main.ts*'); await ctx.route('**/data/overview.bin', (r) => r.fulfill({ status: 404, body: 'x' }));
  await Promise.all([p.waitForNavigation(), p.click('#boot button')]); await p.waitForFunction(() => document.querySelector('.go')?.textContent === 'Could not load', null, { timeout: 40000 }).catch(() => {});
  const bad = await p.evaluate(() => [...document.querySelectorAll('.card button')].filter((e) => !e.hidden).map((e) => e.textContent + (e.disabled ? ' (off)' : '')).join(', '));
  await p.waitForTimeout(600); const later = await p.evaluate(() => document.querySelector('.go').textContent);
  t.ok(bad === 'Could not load (off), Try again' && later === 'Could not load', `without the map too, and late news does not write over it (${bad})`);
  await ctx.unroute('**/data/overview.bin'); await Promise.all([p.waitForNavigation(), p.click('text=Try again')]); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled, null, { timeout: 90000 });
  t.ok(await p.evaluate(() => document.querySelector('.go').textContent === 'Start'), 'and trying again brings the game');
  t.end(errs.filter((e) => !/main\.ts|overview|ERR_|HTTP 404|404/.test(e)));
  await b.close();
})();
