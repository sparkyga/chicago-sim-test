// Nine benches in the browser: each begins without an error in a shader, the plate can be read, the interface stands aside, the journal has the rubbings,
// and a plate of one's own goes up. OUT=dir keeps pictures.
const { open, suite } = require('./lib.cjs');
(async () => {
  const t = suite('plates'), { b, p, errs } = await open({ w: 960, h: 540 }), pic = async (n) => { if (process.env.OUT) await p.screenshot({ path: `${process.env.OUT}/plates-${n}.png` }); };
  await p.evaluate(async () => {
    const { NOOKS } = await import('/src/landmarks/plates/list.ts'); window.PL = (await import('/src/landmarks/plates.ts')).playing; window.NOOKS = NOOKS;
    window.sitAt = async (x, z, yaw) => { if (sim.game.act) sim.game.leaveAct(); await sim.teleport(x - Math.sin(yaw) * 0.95, z - Math.cos(yaw) * 0.95, yaw, 0); sim.advance(1.2, 1 / 30); tap('KeyE'); for (let i = 0; i < 140 && !(sim.game.act && sim.game.act.music === 'none') && i < 100; i++) sim.advance(1 / 30, 1 / 30); };
  });
  const ids = await p.evaluate(() => NOOKS.map((n) => n.id)), no = [], heavy = [], WHEN = { geese: 16, race: 8, bus: 11, train: 16, moving: 32, hat: 5, leash: 9, basket: 9, martha: 44 };
  let plate = false, calm = false, back = true;
  for (const id of ids) {
    const r = await p.evaluate(async ([id, when]) => {
      const n = NOOKS.find((q) => q.id === id); await sitAt(n.x, n.z, n.yaw); sim.advance(0.6, 1 / 30); const read = !!document.querySelector('.brassplate canvas'); sim.draw();
      const ok = PL.now?.id === id; for (let i = 0; i < 3000 && PL.now && PL.now.t < when; i++) sim.advance(1 / 30, 1 / 30); await new Promise((r) => setTimeout(r, 30)); sim.draw();
      return { ok: ok && !!PL.now, read, calm: document.body.classList.contains('benched'), gone: !document.querySelector('.brassplate') };
    }, [id, WHEN[id]]);
    if (!r.ok) no.push(id); if (!r.read || !r.gone) heavy.push(id); plate ||= r.read; calm ||= r.calm; await pic(id);
  }
  t.ok(!no.length, `all nine begin${no.length ? `, but not ${no}` : ''}`);
  t.ok(!heavy.length, `the plate can be read and goes away again${heavy.length ? `, but not at ${heavy}` : ''}`);
  t.ok(calm, 'the interface stands aside');
  back = await p.evaluate(() => { tap('KeyE'); sim.advance(2, 1 / 30); return !document.body.classList.contains('benched') && !sim.game.act; });
  t.ok(back, 'and is back when one gets up');
  const j = await p.evaluate(async () => {
    const c = sim.store.data.counts; for (const n of NOOKS.slice(0, 5)) c[`bench:${n.id}`] = 1; sim.game.pages.get('benches'); const d = sim.game.pages.get('benches').build({ again() {}, show() {}, close() {} });
    const half = [d.querySelectorAll('canvas').length, d.querySelectorAll('li').length]; for (const n of NOOKS) c[`bench:${n.id}`] = 1; sim.game.menu('journal', 'finds'); await new Promise((r) => setTimeout(r, 400)); const seen = document.querySelectorAll('.rubbings canvas').length; document.querySelector('.rubbings')?.scrollIntoView(); return { half, seen };
  });
  t.ok(j.half[0] === 5 && j.half[1] === 4 && j.seen === 9, `the journal has the rubbings: ${j.half} at five, ${j.seen} at nine`); await pic('journal');
  const o = await p.evaluate(async () => {
    tap('Escape'); document.querySelector('.menu .close')?.click(); sim.play?.(); sim.input.active = true; const w = () => new Promise((r) => setTimeout(r, 20)), B = [1007.4, -857, -43 / 57.3];
    await sitAt(...B); sim.advance(1, 1 / 30); const may = sim.game.act?.keys.some((k) => k.label === 'Put up a plate'); tap('KeyF'); sim.advance(0.2, 1 / 30); await w(); const asks = document.querySelector('.ask')?.textContent ?? ''; tap('Digit4'); await w(); sim.advance(0.2); tap('Digit1'); await w(); sim.advance(0.4); return { may, asks, n: sim.store.data.counts['plate:n'], read: !!document.querySelector('.brassplate') };
  });
  t.ok(o.may && /I was here/.test(o.asks) && o.n === 4 && o.read, `a plate of one's own: ${JSON.stringify(o).slice(0, 200)}`); await p.evaluate(() => { sim.advance(0.4); sim.draw(); }); await pic('own');
  await p.evaluate(() => { tap('KeyE'); sim.advance(4, 1 / 30); sim.game.player.pitch = -0.25; sim.store.data.camera.foot = 'first'; const P = sim.game.player; P.x += -Math.sin(-0.75) * 0.8; P.z += -Math.cos(-0.75) * 0.8; P.yaw = -0.75 + Math.PI; sim.advance(0.3, 1 / 30); sim.draw(); }); await pic('ownbench');
  t.end(errs); await b.close();
})();
