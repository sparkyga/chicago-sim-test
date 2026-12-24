// Clothes from a module in the Look tab: a secret keeps its name to itself, then it can be worn, and a save that wears something unknown still loads.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ w: 1100, h: 700, settings: { viewRadius: 320, shadows: false }, save: { tutorial: true, xp: 200, look: { hat: 'gone-hat', top: 'gone-tee', bottom: 'jeans', hair: 'short', hairColor: 'brown', skin: 'tan', glasses: 'none' } } }), t = suite('wardrobe'), run = (f, a) => p.evaluate(f, a);
  t.ok(await run(() => !!sim.game.avatar.root && sim.store.data.look.hat === 'gone-hat'), 'a save that wears something nobody knows loads');
  let r = await run(async () => {
    const W = await import('/src/anim/wardrobe.ts');
    W.hat({ id: 'kit-hat', name: 'Boater', color: 0xe6cf8a, need: { quest: 'dibs', text: '???' } }, (S) => S.cyl(0, 0, 0.17, 0.26, 0.15, 0.15, 16, 0xe6cf8a)); W.tee({ id: 'kit-tee', name: 'Zero tee', color: 0xf3f1ea, need: { quest: 'dibs' } }, (c, w, h) => { c.fillStyle = '#17252f'; c.fillRect(w * 0.3, h * 0.3, w * 0.4, h * 0.4); }); W.bottom({ id: 'kit-low', name: 'Shorts and snow boots', color: 0x4a6a8a }, { cut: 'short', boots: 0x7a4a2c });
    window.row = (slot) => [...document.querySelectorAll('.look section')].find((s) => s.querySelector('h3').firstChild.textContent === slot); window.find = (slot, name) => [...row(slot).querySelectorAll('button')].filter((q) => q.firstChild.nodeName === 'I' ? q.childNodes[1].textContent === name : q.firstChild.textContent === name);
    sim.menu.open('look'); sim.draw(); const q = find('Hat', '???')[0], u = find('Top', '???')[0], text = document.querySelector('.look').textContent; return { off: q?.disabled && u?.disabled, dye: !!q?.querySelector('.dye'), leak: /Boater|Zero tee/.test(text), low: !!find('Bottom', 'Shorts and snow boots')[0], cur: row('Hat').querySelector('h3 small').textContent };
  });
  t.ok(r.off && !r.dye && !r.leak && r.low && r.cur === 'No hat', 'what belongs to a secret is ??? with no colour, the rest has its name');
  r = await run(() => { sim.menu.close(); said(); sim.game.quests.complete('dibs'); const news = said(); sim.menu.open('look'); find('Hat', 'Boater')[0].click(); find('Top', 'Zero tee')[0].click(); find('Bottom', 'Shorts and snow boots')[0].click(); sim.draw(); return { news, look: sim.store.data.look, on: find('Hat', 'Boater')[0].className }; });
  t.ok(/New in Look: ([^.|]*, )?Dibs tee, Zero tee, Boater/.test(r.news) && r.look.hat === 'kit-hat' && r.look.top === 'kit-tee' && r.look.bottom === 'kit-low' && r.on === 'on', `after the quest: "${r.news}", and it can be worn`);
  if (process.env.SHOT) { await p.waitForTimeout(200); await p.screenshot({ path: process.env.SHOT }); }
  t.end(errs); await b.close();
})();
