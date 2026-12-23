// Long rides: the Red Line back to Belmont, the Brown Line to its last stop on the map, where everybody gets off, and back.
const { open, suite } = require('./lib.cjs');
const { readFileSync } = require('fs');
(async () => {
  const { b, p, errs } = await open({ save: { tutorial: true } });
  const t = suite('trains-brown');
  await p.evaluate(readFileSync(`${__dirname}/trains.page.js`, 'utf8'));

  const more = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, S = sim.store.data, out = {};
    const ride = async (from, r, to) => {
      const tr = await meet(from, r), xp = S.xp, stops = []; tap('KeyE'); const on = !!g.act;
      const said2 = await until(() => { if (tr.halt >= 0 && tr.open > 0.9) { const id = tr.line.halts[tr.halt].id; if (id !== from && !stops.includes(id)) stops.push(id); } return !g.act || stops.includes(to); }, 700, 0.1);
      const last = tr.halt === tr.line.halts.length - 1;
      if (last) said2.push(...await until(() => !g.act, 40)); else tap('KeyE');
      return { on, stops, off: !g.act && onPlat(to), xp: S.xp - xp, last, end: said2[said2.length - 1] };
    };
    out.back = await ride('addison-red', 3, 'belmont');
    const paid = S.quests.lride;
    out.brown = await ride('belmont', 1, 'sedgwick');
    // The train that ends here takes nobody.
    go(26); const tr = await meet('sedgwick', 1); out.no = g.prompts.current?.label ?? null; hold(['KeyW'], 1); out.shut = !g.act; out.why = said();
    out.home = await ride('sedgwick', 0, 'belmont');
    out.once = !!paid && S.quests.lride === paid;
    return out;
  });
  t.ok(more.back.on && more.back.off && more.back.stops.join() === 'belmont' && more.back.xp >= 200 && more.once, `Addison to Belmont on the Red Line, quest paid once (${more.back.xp} XP)`);
  t.ok(more.brown.off && more.brown.stops.join() === 'wellington,diversey,fullerton,armitage,sedgwick' && more.brown.last, `Belmont to Sedgwick on the Brown Line, everybody off: ${more.brown.stops.join(', ')}; ${more.brown.end}`);
  t.ok(!more.no && more.shut && /leaves the map/.test(more.why), `nobody boards where the line leaves the map: ${more.why}`);
  t.ok(more.home.off && more.home.stops.join() === 'armitage,fullerton,diversey,wellington,belmont', `Sedgwick to Belmont: ${more.home.stops.join(', ')}`);
  t.end(errs);
  await b.close();
})();
