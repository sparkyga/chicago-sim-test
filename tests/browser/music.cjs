// The soundtrack in a real browser: nothing is downloaded before a song begins or while music is off, a song starts, steps back, fades and stops with the page hidden.
const { open, suite } = require('./lib.cjs');
(async () => {
  const t = suite('music'), asked = [], watch = (ctx, p) => p.on('request', (r) => { if (/\/music\/.*\.mp3/.test(r.url())) asked.push(r.url().replace(/^.*\/music\//, '')); });
  const small = { viewRadius: 320, shadows: false };
  const { b, p, errs } = await open({ w: 640, h: 360, settings: small, before: watch }), nap = (ms) => p.waitForTimeout(ms), state = () => p.evaluate(() => sim.game.music.deck.state);
  await p.mouse.click(5, 5); // browsers want a press before there is sound
  await p.evaluate(() => { sim.advance(20, 0.1); });
  let s = await state();
  t.ok(s.ready && !asked.length && !s.src, `nothing is fetched in the first minute (${asked.join()})`);

  const first = await p.evaluate(async () => { const M = sim.game.music; M.box.wait = 0.05; sim.advance(1.5, 0.1); return M.box.now?.id ?? M.songs[0].id; });
  await p.evaluate((id) => { const M = sim.game.music; if (!M.box.now) M.box.play(id); }, first);
  await p.waitForFunction(() => sim.game.music.deck.state.time > 0.8, null, { timeout: 20000 });
  s = await state();
  t.ok(asked.length && asked.every((a) => a === `${first}.mp3`) && s.playing, `a song starts and only that one is fetched: ${first}`);
  t.ok(await p.evaluate(() => { const e = document.querySelector('.song'), before = e.textContent; sim.advance(0.1); return !before && /^♪ /.test(e.textContent) && e.getBoundingClientRect().height > 8 && e.getAttribute('role') === 'status'; }), 'its title shows as soon as it is heard');
  // Is there really sound? Listen on the way to the loudspeaker.
  const heard = await p.evaluate(async () => { const D = sim.game.music.deck, a = D.c.createAnalyser(); a.fftSize = 32768; D.out.connect(a); const d = new Float32Array(32768); let top = 0; for (let i = 0; i < 12; i++) { await new Promise((r) => setTimeout(r, 250)); a.getFloatTimeDomainData(d); for (const v of d) top = Math.max(top, Math.abs(v)); } return top; });
  t.ok(heard > 0.004 && heard < 0.6, `it can be heard and is not loud (peak ${heard.toFixed(3)})`);

  await p.evaluate(() => { sim.game.hud.line('Rosa', 'You hear that?'); sim.advance(0.1); }); await nap(700);
  const low = (await state()).duck; await p.evaluate(async () => { for (let i = 0; i < 52; i++) { await new Promise((r) => setTimeout(r, 100)); sim.advance(1 / 60); } }); await nap(1500);
  t.ok(low < 0.65 && (await state()).duck > 0.85, `steps back while somebody speaks and comes up again (${low.toFixed(2)}, ${(await state()).duck.toFixed(2)})`);
  await p.evaluate(() => { const G = sim.game; G.music.box.chosen = false; G.music.from = false; Object.defineProperty(G, 'inside', { configurable: true, get: () => ({ keep: 0.1 }), set() {} }); sim.advance(0.1); }); await nap(1600);
  const wall = (await state()).wall; await p.evaluate(() => { delete sim.game.inside; sim.game.inside = null; sim.advance(0.2); }); await nap(1800);
  t.ok(wall < 1400 && (await state()).wall > 15000, `behind a wall it is dull (${wall.toFixed(0)} Hz), outside it is not`);

  // The page out of sight, such as a locked phone.
  const hide = (on) => p.evaluate((on) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => on }); document.dispatchEvent(new Event('visibilitychange')); }, on);
  await hide(true); await nap(300); const h0 = await state(); await nap(700); const h1 = await state(); await hide(false); await nap(900); const h2 = await state();
  t.ok(!h0.playing && h1.time === h0.time && h2.playing && h2.time > h1.time, 'stops with the page hidden and goes on after');
  // The menu hushes the world, not the music.
  await p.evaluate(() => { sim.menu.open('settings'); }); await nap(500); s = await state(); t.ok(s.playing && s.out > 0.05, 'goes on while the menu is open');
  await p.evaluate(() => { sim.game.pages.open('music'); }); await nap(300);
  const page = await p.evaluate(() => { const e = document.querySelector('.pane.journal'); return e.innerText; });
  t.ok(/Now/.test(page) && /Next/.test(page) && /Stop/.test(page), 'the page in the journal shows what plays');
  if (process.env.OUT) await p.screenshot({ path: `${process.env.OUT}/music-page.png` });
  await p.evaluate(() => [...document.querySelectorAll('.pane.journal button')].find((q) => q.textContent === 'Next').click()); await nap(1800);
  const other = await p.evaluate(() => sim.game.music.box.now.id);
  t.ok(other !== first && (await state()).src.includes(other), `Next goes to another one: ${other}`);
  await p.evaluate(() => [...document.querySelectorAll('.pane.journal button')].find((q) => q.textContent === 'Stop').click()); await nap(600);
  const mid = (await state()).fade; await nap(1200); s = await state();
  t.ok(mid > 0.05 && mid < 0.95 && !s.src && !s.playing, `Stop fades it out (${mid.toFixed(2)} on the way) and lets go of the file`);
  await p.evaluate(() => { sim.menu.open('settings'); }); await nap(300);
  if (process.env.OUT) await p.screenshot({ path: `${process.env.OUT}/music-settings.png` });
  await p.evaluate(() => { sim.menu.close(); });
  // Somebody presses pause on the headset or the lock screen.
  await p.evaluate((id) => { sim.game.music.box.play(id); }, first); await p.waitForFunction(() => sim.game.music.deck.state.time > 0.3, null, { timeout: 20000 });
  await p.evaluate(() => { const D = sim.game.music.deck; D.slots[D.i].el.pause(); }); await nap(300); await p.evaluate(() => sim.advance(0.2)); t.ok(await p.evaluate(() => sim.game.music.box.now === null), 'a pause from outside ends the song instead of holding everything up');
  // A song that came to its end must not begin again when somebody comes back to the page.
  await p.evaluate((id) => { sim.game.music.box.play(id); }, first); await p.waitForFunction(() => { const D = sim.game.music.deck, e = D.slots[D.i].el; return e.currentTime > 0.2 && e.duration > 10; }, null, { timeout: 20000 });
  await p.evaluate(() => { const D = sim.game.music.deck, e = D.slots[D.i].el; sim.advance(0.1); e.currentTime = e.duration - 0.5; }); await p.waitForFunction(() => sim.game.music.deck.over, null, { timeout: 15000 }); await p.evaluate(() => sim.advance(0.1));
  const done = await state(); await hide(true); await nap(200); await hide(false); await nap(500); const later = await state();
  t.ok(!done.src && !later.playing && await p.evaluate(() => sim.game.music.box.now === null), 'a song that is over stays over when one leaves the page and comes back');
  // Two quick presses on Next.
  const last = await p.evaluate(async () => { const B = sim.game.music.box, at = sim.game.music.scene(); B.next(at); await new Promise((r) => setTimeout(r, 250)); B.next(at); await new Promise((r) => setTimeout(r, 120)); return B.next(at).id; }); await p.waitForFunction(() => sim.game.music.deck.state.time > 0.2, null, { timeout: 20000 }); await nap(1500);
  t.ok(await p.evaluate((id) => { const D = sim.game.music.deck; return D.state.src.includes(id) && D.state.playing && D.state.fade > 0.95 && D.slots[1 - D.i].el.paused && !D.slots[1 - D.i].src; }, last), `three quick presses on Next leave one song playing: ${last}`);
  t.end(errs.filter((e) => !/requestfailed.*music.*ERR_ABORTED/.test(e))); await b.close();

  const n = asked.length, off = await open({ w: 480, h: 270, settings: { ...small, music: false }, before: watch });
  await off.p.mouse.click(5, 5);
  await off.p.evaluate(() => { sim.game.music.box.wait = 1; sim.advance(200, 0.25); });
  const quiet = await off.p.evaluate(() => sim.game.music.box.now === null), idle = await off.p.evaluate(() => sim.game.music.deck.slots.every((s) => !s.free && !s.el.currentSrc));
  const u = suite('music off'); u.ok(asked.length === n && quiet, 'nothing is downloaded when music is off'); u.ok(idle, 'and no player is touched, so the music of other apps goes on'); u.end(off.errs); await off.b.close();
})();
