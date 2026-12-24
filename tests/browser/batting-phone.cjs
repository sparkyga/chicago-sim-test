// Batting practice with real touch events on an emulated iPhone, upright and on its side.
const { open, suite } = require('./lib.cjs');
const { devices } = require('playwright');

(async () => {
  const t = suite('batting-phone'), all = [];
  for (const [side, name] of [['upright', 'iPhone 14 Pro'], ['sideways', 'iPhone 14 Pro landscape']]) {
    const { defaultBrowserType, ...device } = devices[name];
    const { b, p, errs, ctx } = await open({ device: { ...device, deviceScaleFactor: 1 }, settings: { viewRadius: 320, renderScale: 0.6, shadows: false }, save: { tutorial: true } });
    const cdp = await ctx.newCDPSession(p), H = p.viewportSize().height, on = new Map();
    const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...on.entries()].map(([id, [x, y]]) => ({ id, x, y })) });
    const down = async (id, x, y) => { on.set(id, [x, y]); await send('touchStart'); }, move = async (id, x, y) => { on.set(id, [x, y]); await send('touchMove'); }, up = async (id) => { on.delete(id); await send('touchEnd'); };
    const run = (f, a) => p.evaluate(f, a), adv = (s) => run((s) => sim.advance(s), s);
    const at = (sel, text) => run(([s, tx]) => { const e = [...document.querySelectorAll(s)].find((q) => q.offsetParent !== null && (!tx || q.textContent.trim() === tx)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [sel, text]);
    const tap = async (sel, text) => { const q = await at(sel, text); if (!q) return false; await down(9, ...q); await up(9); await p.waitForTimeout(60); return true; };
    /** Buttons on screen, large enough and apart from each other; empty when all is well. */
    const layout = () => run(() => {
      const L = [...document.querySelectorAll('.pads button, .topkeys button, .hud .prompt, .ride')].filter((e) => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden').map((e) => [e.textContent.trim().slice(0, 18), e.getBoundingClientRect(), e.classList.contains('ride')]), bad = [];
      for (const [n, r, plain] of L) { if (!plain && (r.width < 40 || r.height < 40)) bad.push(`${n} is small`); if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push(`${n} is off screen`); for (const [m, q] of L) if (n < m && r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) bad.push(`${n} overlaps ${m}`); }
      return bad.join(', ');
    });
    await run(async () => {
      const [plan, sw] = await Promise.all([import('/src/landmarks/wrigley/plan.ts'), import('/src/landmarks/baseball/swing.ts')]);
      Object.assign(window, { plan, sw });
      await sim.teleport(...plan.fromHome(-1.3, 1.3), plan.YAW_OUT); sim.advance(0.5); sim.hud.tick(20); sim.hud.tick(20);
      window.B = sim.stage.scene.children.find((c) => c.name === 'ballgame').userData.batting;
      /** On to the moment at which one should press for the next pitch, with the bat where a home run needs it. */
      window.due = (late = 0) => { const P = B.plate; let n = 0; while (!(P.pitch && !P.gone && !P.asked) && n++ < 900) sim.advance(1 / 60); const q = P.pitch, T = q.time - sw.SWING + 0.05 + late; P.free = true; P.want.x = P.mark.x = q.r; P.want.y = P.mark.y = q.y - 0.03 / (1 - P.assist); while (P.t < T - 1e-5) { const d = Math.min(1 / 60, T - P.t); sim.advance(d, d); } B.button.fake = 0; };
      window.done = () => { let n = 0; while (!['ready', 'over'].includes(B.peek().phase) && n++ < 1500) sim.advance(1 / 60); return B.round; };
      /** A place at the plate on the screen, in pixels: metres toward the pitcher, to the right, up. */
      window.spot = (f, x, y) => { const [X, Z] = plan.fromHome(f, x), C = sim.stage.camera, v = C.position.clone().set(X, plan.fieldY(X, Z) + y, Z).project(C); return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2]; };
    });
    const label = await run(() => document.querySelector('.prompt')?.textContent);
    await tap('.prompt'); await adv(1.3);
    // The line that says what to do does not lie on the ring it is about.
    let r = await run(() => { sim.draw(); const n = document.querySelector('.notes .note').getBoundingClientRect(), [x, y] = spot(0.75, 0, 0.85), R = Math.abs(spot(0.75, 0, 0.6)[1] - y); return { text: document.querySelector('.notes').textContent, ring: y + R, note: n.top, clear: y + R < n.top || y - R > n.bottom || x + R < n.left || x - R > n.right }; });
    t.ok(r.clear, `${side}: "${r.text}" begins at ${r.note.toFixed(0)}, below the ring, which ends at ${r.ring.toFixed(0)}`);
    r = await run(() => ({ act: sim.game.act?.title, keys: [...document.querySelectorAll('.pads button')].map((e) => e.textContent.trim()), said: said() }));
    t.ok(/Step up/.test(label) && r.act === 'Batting practice' && r.keys.join() === 'Swing,Leave,View,Side' && /Tap Swing/.test(r.said), `${side}: a tap steps up, the buttons are ${r.keys.join(', ')} ("${r.said}")`);
    const bad = await layout();
    t.ok(!bad, `${side}: nothing in the way of anything ${bad}`);
    // Everybody is in the picture, and clear of the thumbs.
    r = await run(() => { sim.draw(); const q = (...a) => { const [x, y] = spot(...a); return [(100 * x) / innerWidth, (100 * y) / innerHeight]; }; return { batter: q(0.42, -0.97, 1.6), plate: q(0.75, 0, 0.85), pitcher: q(18, 0, 1.6) }; });
    t.ok(Object.values(r).every(([x, y]) => x > 8 && x < 92 && y > 12 && y < 78), `${side}: batter, ball and pitcher are in the picture (${Object.entries(r).map(([k, v]) => `${k} ${v.map((n) => n.toFixed(0)).join('/')}%`).join(', ')})`);
    // The first home run there ever was. When it lands, and when one looks at the batter, words, panel, messages and buttons keep out of each other's way; the news about the quest waits.
    // Messages go by the clock on the wall, which hardly moves here: by the time that ball is down the first hint is gone.
    const clash = () => run(() => {
      for (const a of document.getAnimations()) a.finish(); // the messages slide in
      // The letters fill about two thirds of the height of a line.
      const ink = (e) => { const q = document.createRange(); q.selectNodeContents(e); const { left, right, top, bottom, height: h } = q.getBoundingClientRect(); return { left, right, top: top + 0.15 * h, bottom: bottom - 0.15 * h }; }, on = (e) => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
      const L = [...[...document.querySelectorAll('.hud > .word')].map((e) => ['word', e]), ['panel', document.querySelector('.ride')], ['card', document.querySelector('.result')], ...[...document.querySelectorAll('.pads button, .topkeys button')].map((e) => ['button', e]), ...[...document.querySelectorAll('.notes .note')].map((e) => ['message', e])].filter(([, e]) => e && on(e)).map(([n, e]) => [n, n === 'word' ? ink(e) : e.getBoundingClientRect(), e.textContent]), bad = [];
      for (const [i, [n, a, x]] of L.entries()) for (const [m, b, y] of L.slice(i + 1)) if (n !== m && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(`"${x}" lies on "${y}"`);
      return { bad: bad.join(', '), text: L.filter(([n]) => n === 'word').map(([, , x]) => x).join(', '), quest: /Quest done/.test(document.querySelector('.arrive:not([hidden])')?.textContent ?? '') };
    });
    await run(() => { for (let i = 0; i < 5; i++) sim.hud.tick(20); for (const e of document.querySelectorAll('.notes .note')) e.remove(); due(); });
    await down(3, ...await at('.pads button', 'Swing')); await run(() => sim.advance(1e-4, 1e-4)); await up(3);
    await run(() => { let n = 0; while (!B.peek().fly?.feet && n++ < 900) sim.advance(1 / 60); sim.advance(0.2); sim.draw(); });
    const lands = await clash(), homer = await run(() => B.peek().fly.homer);
    await run(() => { let n = 0; while (B.peek().phase !== 'hero' && n++ < 300) sim.advance(1 / 60); sim.advance(0.5); sim.draw(); });
    const hero = await clash();
    t.ok(homer && /^\d+ ft$/.test(lands.text) && /^Home run, \d+ ft, \d+ mph$/.test(hero.text) && !lands.bad && !hero.bad && !lands.quest && !hero.quest, `${side}: at the first home run nothing lies on anything (${lands.text}; ${hero.text}) ${lands.bad} ${hero.bad}`);
    // The left thumb puts the bat somewhere, the right one swings.
    await run(() => done());
    await down(1, 86, H - 92); await move(1, 86, H - 92 + 56); await adv(0.5);
    const low = await run(() => B.plate.peek().mark.y); await up(1); await adv(0.6);
    const back = await run(() => B.plate.peek().mark.y);
    t.ok(low < 0.6 && Math.abs(back - 0.8) < 0.03, `${side}: the stick lowers the bat to ${low.toFixed(2)} m, and it comes back to ${back.toFixed(2)}`);
    let hits = 0;
    for (let i = 0; i < 3; i++) {
      await run(() => due());
      const s = i < 2 ? await at('.pads button', 'Swing') : await run(() => { sim.draw(); return spot(0.75, 0.1, 0.85); }); // the last time on the ring itself
      await down(3, ...s); await run(() => sim.advance(1e-4, 1e-4)); await up(3);
      hits += await run(() => (['miss', 'take'].includes(done().marks.at(-1)) ? 0 : 1));
    }
    t.ok(hits === 3, `${side}: the big button and a tap on the ring meet the ball ${hits} times out of 3`);
    // The rest of the round without swinging. The notes stay clear of the buttons, even the longest there can be, and so does the card.
    const wide = [], widest = async () => { const n = await run(() => { const s = B.round.t, was = [s.hits, s.homers, s.longest]; s.hits = s.homers = 10; s.longest = 488; sim.advance(1 / 60); sim.draw(); window.was = was; return document.querySelector('.ridenote').textContent; }); wide.push(await layout()); await run(() => { const s = B.round.t; [s.hits, s.homers, s.longest] = was; }); return n; };
    const during = await widest();
    await run(() => { let n = 0; while (B.peek().phase !== 'over' && n++ < 6000) sim.advance(1 / 30); sim.advance(1); sim.draw(); });
    const card = await clash(), big = await run(() => { const b = document.querySelector('.result').getBoundingClientRect(); return { text: document.querySelector('.result strong').textContent, in: b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight }; });
    { // On the smallest phones too, no number sticks out of the card.
      const was = p.viewportSize(), wide = was.width > was.height; await p.setViewportSize(wide ? { width: 640, height: 360 } : { width: 360, height: 640 });
      const out = await run(() => { sim.advance(0.1); const c = document.querySelector('.result').getBoundingClientRect(); return [...document.querySelectorAll('.result *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < c.left || r.right > c.right || r.bottom > c.bottom); }).map((e) => e.textContent.trim().slice(0, 12)); });
      t.ok(!out.length, `the card keeps everything inside on a small phone${out.length ? `, but not ${out.join(', ')}` : ''}`); await p.setViewportSize(was); await run(() => sim.advance(0.1)); }
    wide.push(await layout());
    r = await run(() => [...document.querySelectorAll('.pads button')].map((e) => e.textContent.trim()).join());
    t.ok(!wide.join('') && /^\d+ of 10, 10 hits$/.test(during) && r === 'Again,Derby,Nine,Leave' && /ft$/.test(big.text) && big.in && !card.bad, `${side}: "${during}" is clear of the buttons, and the card (${big.text}) of ${r} ${wide.join(' ')} ${card.bad}`);
    await tap('.pads button', 'Leave'); await adv(0.4);
    t.ok(await run(() => !sim.game.act && [...document.querySelectorAll('.pads button')].some((e) => e.textContent.trim() === 'Jump')), `${side}: Leave goes back to walking`);
    all.push(...errs);
    await b.close();
  }
  t.end(all);
})();
