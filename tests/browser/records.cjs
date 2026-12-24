// Day jobs in a real browser: the loudspeaker over the shop door, the soundtrack that makes way for it, the window after a find, a page in the journal, buttons on a phone. The rules are in tests/sim/records*.sim.mjs.
const { open, suite } = require('./lib.cjs');
(async () => {
  const t = suite('records'), all = [], wait = (p, ms) => p.waitForTimeout(ms);
  {
    const { b, p, errs } = await open({ settings: { music: true, musicOften: 'rare' }, save: { tutorial: true, xp: 5000, counts: { 'record:met': 1, 'record:7': 1, 'song:bucket-brigade': 1 } } });
    await p.mouse.click(400, 300); await p.evaluate(() => sim.teleport(405.9, -2231.6, 0)); 
    const R = async () => p.evaluate(() => { const S = sim.game.records.speaker, d = S.deck.state; return { now: S.now?.id ?? null, d, open: S.open, box: sim.game.music.box.now?.id ?? null }; });
    const live = async (s) => { for (let i = 0; i < s * 10; i++) { await p.evaluate(() => { sim.advance(0.1, 0.05); }); await wait(p, 100); } };
    await live(7); const a = await R(); t.ok(a.now === 'bucket-brigade' && a.d.ready && a.d.playing && a.d.out > 0, `what has come back plays over the door (${a.now}, ${a.d.time.toFixed(1)} s, at ${a.d.out.toFixed(2)})`);
    await p.evaluate(() => sim.teleport(405.9, -2150, 0)); await live(2); const c = await R(); t.ok(!c.now && !c.d.playing, 'and stops when one has gone');
    await p.evaluate(() => sim.teleport(405.9, -2231.6, 0)); await p.evaluate(() => { sim.game.music.box.play('late-train'); }); await live(5); const e = await R(); t.ok(e.box === 'late-train' && !e.now, `a song from the journal goes first (${e.box})`);
    await p.evaluate(() => { sim.game.music.box.stop(sim.game.music.scene()); sim.game.records.book.take(3); }); await live(2); const n = await p.evaluate(() => { let n = 0; sim.game.sites.live.get('records-shop').root.traverse((o) => { if (o.name === 'record' && o.visible) n = Math.max(n, o.geometry.index.count / 3); }); return n; }); t.ok(n > 1000, `a record that was found stands in the window at once (${n} triangles)`);
    const rows = await p.evaluate(() => { sim.game.pages.open('finds'); return [...document.querySelectorAll('.quests li')].map((l) => l.textContent); }); await wait(p, 300); const rows2 = await p.evaluate(() => [...document.querySelectorAll('.quests li')].map((l) => l.textContent)); const l = rows2.length ? rows2 : rows; t.ok(l.some((q) => q.includes('Bucket Brigade') && q.includes('F sharp')) && l.some((q) => q.includes('One holds up a table.')) && !l.some((q) => q.includes('Side B')), `the journal has ${l.length} lines about them and gives nothing away`);
    all.push(...errs); await b.close();
  }
  {
    const { b, p, errs } = await open({ device: { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }, save: { tutorial: true, xp: 10 } });
    await p.evaluate(async () => { await sim.teleport(-1925.7, 1870.6, -2.8); sim.advance(1.5, 1 / 20); tap('KeyE'); sim.advance(2.6, 1 / 20); }); const keys = await p.evaluate(() => [...document.querySelectorAll('button')].filter((q) => q.offsetParent).map((q) => q.textContent.trim())); t.ok(['Left down', 'Right down', 'Let go'].every((k) => keys.includes(k)), 'on a phone the table has its buttons');
    await p.evaluate(async () => { sim.game.leaveAct(); await sim.teleport(-290, -1160, -0.2); sim.advance(9, 1 / 15); tap('KeyE'); sim.advance(0.3, 1 / 20); sim.draw(); }); const more = await p.evaluate(() => [...document.querySelectorAll('button')].filter((q) => q.offsetParent).map((q) => q.textContent.trim())); t.ok(['Throw', 'Put it down'].every((k) => more.includes(k)), `and so has the throw (${more.filter((k) => /Throw|Put|Left|Right/.test(k)).join(', ')})`);
    all.push(...errs); await b.close();
  }
  t.end(all);
})();
