// Extra wanted, what needs a picture: the shaders of the film camera, the buttons on a phone both ways up, the film on the screen of the Music Box and the poster. PIC=dir keeps the pictures.
const { open, suite } = require('./lib.cjs');
const { devices } = require('playwright');
const LOOK = { skin: 'tan', hair: 'short', hairColor: 'brown', top: 'red', bottom: 'jeans', hat: 'none', glasses: 'none', walk: 'plain' }, SET = { viewRadius: 320, renderScale: 0.6, shadows: true, time: 'noon', weather: 'clear', season: 'summer' };
/** On the lot, hired, `t` seconds after the first slate. */
const hired = async (p) => p.evaluate(async () => {
  const L = await import('/src/landmarks/extra/lot.ts'), wait = () => new Promise((r) => setTimeout(r, 20)); window.X = await import('/src/landmarks/extra.ts');
  await sim.teleport(L.HIRE.x, L.HIRE.z, -1.57); sim.advance(2, 1 / 15); const offer = sim.game.prompts.current?.label ?? ''; tap('KeyE');
  for (let i = 0; i < 2; i++) { for (let k = 0; k < 40 && sim.game.question.root.hidden; k++) { sim.advance(0.2, 1 / 15); await wait(); } tap('Digit1'); await wait(); }
  sim.advance(0.2, 1 / 15); return `${offer}, ${!!X.now.shoot}`;
});
/** How much black, middle and white there is on the canvas. */
const tones = (p) => p.evaluate(() => { const S = X.now.shoot.studio ?? X.now.shoot['studio'], r = S.read(sim.stage.renderer); let a = 0, b = 0, c = 0; for (let i = 0; i < r.length; i += 40) { const v = r[i]; if (v < 0.05) a++; else if (v > 0.55) c++; else b++; } const n = a + b + c; return [a / n, b / n, c / n].map((v) => +v.toFixed(2)); });
const keep = async (p, name) => { await p.evaluate(() => { sim.hud.tick(1); sim.draw(); }); if (process.env.PIC) await p.screenshot({ path: `${process.env.PIC}/${name}.png` }); };

(async () => {
  const t = suite('extra'), all = [];
  const desk = async () => {
    const { b, p, errs } = await open({ w: 960, h: 540, settings: SET, save: { tutorial: true, xp: 100, look: LOOK } }), h = await hired(p); t.ok(/Cleo.*true/.test(h), `hired: ${h}`);
    await p.evaluate(() => sim.advance(8.6, 1 / 15)); await keep(p, 'desk-plank'); const q = await tones(p); t.ok(q.every((v) => v > 0.06), `the film has black, gray and white in it: ${q.join(', ')}`);
    const bare = await p.evaluate(() => getComputedStyle(document.querySelector('.mini')).display); t.ok(bare === 'none', 'nothing but the picture and its keys on the screen');
    await p.evaluate(() => { sim.game.leaveAct(); sim.advance(0.1); sim.draw(); }); t.ok(await p.evaluate(() => !sim.stage.instead && !X.now.shoot), 'after leaving the city is drawn again'); all.push(...errs); await b.close();
  };
  const phone = async (side, name) => {
    const { defaultBrowserType, ...device } = devices[name], { b, p, errs } = await open({ device: { ...device, deviceScaleFactor: 1 }, settings: { ...SET, shadows: false }, save: { tutorial: true, xp: 100, look: LOOK } }); await p.evaluate(() => { sim.input.touch = true; document.body.classList.add('is-touch'); });
    await hired(p); await p.evaluate(() => sim.advance(8.4, 1 / 15)); await keep(p, `${side}-plank`);
    const buttons = () => p.evaluate(() => [...document.querySelectorAll('.touch button')].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), w: Math.round(r.width), in: r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 }; }));
    let l = await buttons(); t.ok(['Duck', 'Jump', 'Leave'].every((n) => l.some((e) => e.t.includes(n) && e.w >= 40 && e.in)), `${side}: ${l.map((e) => e.t).join(', ')}`);
    await p.evaluate(() => sim.advance(27, 1 / 10)); await keep(p, `${side}-house`); l = await buttons(); t.ok(['Left', 'Right'].every((n) => l.some((e) => e.t.includes(n) && e.in)), `${side}, scene two: ${l.map((e) => e.t).join(', ')}`); all.push(...errs); await b.close();
  };
  const cinema = async () => {
    const { b, p, errs } = await open({ w: 960, h: 540, settings: SET, save: { tutorial: true, xp: 100, look: LOOK, quests: { extra: 1 } } });
    await p.evaluate(async (look) => { const T = await import('/src/landmarks/extra/takes.ts'), M = await import('/src/landmarks/musicbox.ts'), P = await import('/src/landmarks/musicbox/plan.ts'), B = P.builder(), at = B.world(P.MID, 0.4, 17); window.M = M; sim.store.data.film = T.pack({ v: T.VERSION, look, snow: 1, takes: T.ORDER.map((id) => ({ id, keys: '02' })) }); await sim.teleport(at[0], at[2], 0); sim.player.y = at[1]; sim.advance(1, 1 / 10); M.house.show.start(13, 13, M.house.guest.bill()); M.house.show.t = 25.2 + 20; sim.advance(0.8, 1 / 10); }, LOOK);
    await keep(p, 'cinema-film'); t.ok(await p.evaluate(() => M.house.show.film > 20 && M.house.show.bill.map === M.house.show.hands.screen.material.map), 'the film is on the screen of the Music Box');
    await p.evaluate(() => { M.house.show.t = 25.2 + M.house.show.bill.length - 0.2; sim.advance(3.2, 1 / 10); }); await keep(p, 'cinema-end'); t.ok(await p.evaluate(() => sim.game.act?.note === 'They have noticed'), 'they have noticed'); all.push(...errs); await b.close();
  };
  await Promise.all([desk(), phone('upright', 'iPhone 14 Pro')]); await Promise.all([phone('sideways', 'iPhone 14 Pro landscape'), cinema()]);
  t.end(all);
})().catch((e) => { console.log(e); process.exit(1); });
