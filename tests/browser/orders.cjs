// The three keys in all six orders, leaving the game and coming back after every single one.
const { open, suite } = require('./lib.cjs');
const { bot, reload } = require('../tools/bot.cjs');

(async () => {
  const { b, p, errs } = await open({ settings: { viewRadius: 200 }, save: { tutorial: true } }), t = suite('orders');
  await bot(p);
  /* the buckets in Walsh Park stand beside the climbing dome: come from the south */
  const SPOT = { beach: { x: 2006.6, z: 574.3, look: [2007.8, 572.9] }, hamlin: { x: -2514.7, z: -1809.6, look: [-2513.9, -1808.8] }, walsh: { x: -1545.7, z: 677.1, look: [-1545.65, 675.65] } };
  const others = (have) => Object.keys(SPOT).filter((k) => !have.includes(k));
  /** Come back to the game right at a spot with everything saved so far, and take the key there. */
  const take = async (save, id) => {
    const s = SPOT[id];
    await reload(p, { ...save, at: { x: s.x, z: s.z, yaw: 0 } });
    return p.evaluate(async ([id, s]) => {
      const S = document.querySelectorAll('.slots .slot'), on = () => [...S].filter((e) => e.classList.contains('on')).length, D = sim.store.data, P = sim.player;
      for (let i = 0; i < 400 && !sim.game.settled; i++) { sim.advance(0.05); await new Promise((q) => setTimeout(q, 5)); }
      sim.advance(0.3);
      const far = Math.hypot(P.x - s.x, P.z - s.z), before = on(), xp = D.xp;
      document.body.classList.add('bare'); // with the interface hidden the key does not fly to its slot, which saves time
      lookAt(...s.look); sim.advance(0.1); said();
      if (id === 'beach') hold(['KeyE'], 3.2); else if (id === 'hamlin') tap('KeyE'); else for (let i = 0; i < 3; i++) { tap('KeyE'); sim.advance(0.9); }
      const gain = D.xp - xp, text = await heard(/of 3/), again = (sim.advance(0.1), prompt_());
      sim.store.touch(); sim.store.flush();
      return { far, before, after: on(), gain, text, again, save: JSON.parse(localStorage.getItem('chicago-sim.save')) };
    }, [id, s]);
  };
  const fine = (r, have, id) => r.far < 3 && r.before === have.length && r.after === have.length + 1 && r.save.keys.join() === [...have, id].join() && (r.gain === 50 || r.gain === 150) && r.text.includes(`${have.length + 1} of 3`) && !/Dig|balls|bucket|one/.test(r.again ?? '') && r.save.door === false;
  const start = { v: 1, tutorial: true, xp: 0, hoods: [], places: [] };
  for (const one of Object.keys(SPOT)) {
    const a = await take(start, one), good = [fine(a, [], one)], bad = good[0] ? [] : [one, a];
    for (const two of others([one])) {
      const c = await take(a.save, two), three = others([one, two])[0], d = await take(c.save, three);
      const ok = fine(c, [one], two) && fine(d, [one, two], three) && /Sheffield/.test(d.text) && good[0];
      if (!ok) bad.push([two, c], [three, d]);
      t.ok(ok, `${one}, ${two}, ${three}: every key counts, with a new start before each (${d.text})${ok ? '' : ' ' + JSON.stringify(bad).slice(0, 900)}`);
    }
  }
  t.end(errs);
  await b.close();
})();
