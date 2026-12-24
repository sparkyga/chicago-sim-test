// Message in a bottle: can the letters be read on every screen, do fingers find their way through them, and does the light on the horizon end up in a photo?
//   URL=http://localhost:5173/ node tests/browser/bottle.cjs
const { open, suite } = require('./lib.cjs');
const t = suite('bottle'), PHONE = (width, height) => ({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });

(async () => {
  const errs = [];
  // -------------------------------------------------- letters on four screens --
  // Two browsers at a time: each draws without a graphics card.
  const SCREENS = [[360, 740, true], [412, 915, true], [740, 360, true], [1280, 720, false]], one = async ([w, h, touch], k) => {
    const n = k === 1 ? 5 : 1, { b, p, errs: e } = await open({ ...(touch ? { device: PHONE(w, h) } : { w, h }), settings: { life: 0, viewRadius: 220 }, save: { tutorial: true, xp: 500, counts: { 'step:bottle': 1, 'bottle:told': 9, 'bottle:n': n, 'bottle:read': n - 1, 'bottle:a4': 1 } } }), js = (f, a) => p.evaluate(f, a), name = `${w} by ${h}`;
    try {
      await js(async () => { await sim.teleport(2150.4, 601.2, -1.57, -0.5); sim.advance(0.6); said(); for (let i = 0; i < 4; i++) sim.hud.tick(20); });
      const ask = () => js(() => !document.querySelector('.ask').hidden), box = (s) => js((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, s);
      const label = await js(() => document.querySelector('.prompt span').textContent);
      if (touch) await p.locator('.prompt').tap(); else await js(() => tap('KeyE'));
      await js(() => { sim.advance(0.05); sim.advance(2.6); }); await p.waitForTimeout(800);
      const page = await box('.mailsheet'), ink = await js(() => { const e = document.querySelector('.mailsheet canvas'), c = e.getContext('2d'), d = c.getImageData(0, 0, e.width, e.height).data; let dark = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 300 && d[i + 3] > 200) dark++; return [e.width, dark / (d.length / 4)]; });
      t.ok(label === 'Pick up the bottle' && page && page.l >= -4 && page.r <= w + 4 && page.t >= -6 && ink[1] > 0.004, `${name}: the page is ${Math.round(page?.w)} wide on the screen and ${ink[0]} in ink`);
      const letter = (page.w * 0.82) / 34; t.ok(letter >= 7.7, `${name}: ${letter.toFixed(1)} pixels a letter`);
      if (n === 5) { // two pages: a tap on the paper turns them
        t.ok(!(await ask()), `${name}: no question before the last page`); await p.locator('.mailhold').tap({ force: true, timeout: 5000 }); await js(() => sim.advance(0.2)); await p.waitForTimeout(700); t.ok((await js(() => document.querySelectorAll('.mailsheet').length)) === 1, `${name}: a tap turns the page`);
      }
      await js(() => sim.advance(1.2)); await p.waitForTimeout(250);
      const a = await box('.ask'), q = await box('.mailsheet'), text = { ...q, b: Math.min(h, q.t + q.h * 0.62) }, over = Math.max(0, Math.min(a.r, text.r) - Math.max(a.l, text.l)) * Math.max(0, Math.min(a.b, text.b) - Math.max(a.t, text.t));
      t.ok((await ask()) && a.l >= 0 && a.r <= w && a.t >= 0 && a.b <= h && over < 60, `${name}: the answers are on the screen and off the text (${Math.round(over)})`);
      // "Later" puts it back, and then it is all there again.
      if (touch) await p.locator('.answers .leave').tap(); else await js(() => tap('Backspace')); // with a mouse the pointer belongs to the view: keys answer
      await js(() => sim.advance(0.5)); await p.waitForTimeout(600);
      t.ok(await js(() => !sim.game.act && document.querySelector('.mail').hidden && !document.body.classList.contains('reading') && document.querySelector('.ask').hidden), `${name}: Later puts it back`);
      if (k === 0) { // and all the way with a finger
        await p.locator('.prompt').tap(); await js(() => sim.advance(4.4)); await p.waitForTimeout(400); await p.locator('.answers button').nth(1).tap(); await js(() => sim.advance(0.2)); await p.waitForTimeout(100); t.ok(await js(() => !document.querySelector('.mailslip').hidden), `${name}: the note is written`); await js(() => sim.advance(3.2)); await p.waitForTimeout(500);
        const pad = p.locator('.pads button', { hasText: 'Throw' }), r = await pad.boundingBox(); await p.touchscreen.tap(1, h - 1); await js(() => { sim.input.set('Space', true); sim.advance(0.6); sim.input.set('Space', false); sim.advance(4.5); }); t.ok(!!r && r.width > 40 && (await js(() => sim.store.data.counts['bottle:out'] === 1 && !sim.game.act)), `${name}: a round button throws it`);
      }
    } finally { errs.push(...e.filter((l) => !/WebGL|GPU/.test(l))); await b.close(); }
  };

  // ------------------------------------------------------------- in a photo --
  const photo = async () => {
    const { b, p, errs: e } = await open({ w: 1280, h: 720, settings: { life: 0, time: 'night', viewRadius: 220 }, save: { tutorial: true, xp: 500, counts: { 'step:bottle': 1, 'bottle:told': 9, 'bottle:n': 6, 'bottle:read': 6, 'bottle:hat': 1 } } }), js = (f, a) => p.evaluate(f, a);
    try {
      await js(async () => { await sim.teleport(2150.6, 601.5, -1.5, -0.02); sim.advance(0.6); said(); for (let i = 0; i < 4; i++) sim.hud.tick(20); });
      /** The brightest yellow spot near the horizon in the picture that K would save. The red lamps on the water crib may stay. */
      const spot = () => js(() => { sim.draw(); const s = sim.stage.renderer.domElement, e = document.createElement('canvas'); e.width = s.width; e.height = s.height; const c = e.getContext('2d'); c.drawImage(s, 0, 0); const y0 = Math.round(e.height * 0.40), H = Math.round(e.height * 0.2), d = c.getImageData(0, y0, e.width, H).data; let best = 0, at = null; for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] - d[i + 2] * 0.6; if (d[i] > 190 && d[i + 1] > 150 && d[i] >= d[i + 2] + 25 && v > best) { best = v; at = [(i / 4) % e.width, y0 + Math.floor(i / 4 / e.width)]; } } return at; });
      await js(() => { tap('KeyE'); sim.advance(4.6); }); const dark = await spot(); let lit = null; for (let i = 0; i < 8 && !lit; i++) { await js(() => sim.advance(0.15)); lit = await spot(); }
      t.ok(!dark && lit && Math.abs(lit[0] - 640) < 60 && Math.abs(lit[1] - 355) < 30, `nothing while the surf is alone (${dark}), then one yellow point at ${lit}`);
      const shy = await js(() => ['.tl', '.tr', '.bl', '.mid'].every((q) => Number(getComputedStyle(document.querySelector(q)).opacity) < 0.99)); await p.waitForTimeout(1000); t.ok(shy || (await js(() => Number(getComputedStyle(document.querySelector('.tl')).opacity) < 0.05)), 'the interface steps back meanwhile');
      await js(() => sim.advance(24)); t.ok(await js(() => /Message in a bottle/.test(document.querySelector('.arrive').textContent) && /54 miles/.test(document.querySelector('.arrive').textContent) && !document.body.classList.contains('hushed')), 'and at the end: Message in a bottle, 54 miles');
    } finally { errs.push(...e); await b.close(); }
  };
  await Promise.all([(async () => { await one(SCREENS[0], 0); await one(SCREENS[2], 2); })(), (async () => { await one(SCREENS[1], 1); await one(SCREENS[3], 3); await photo(); })()]);
  t.end(errs);
})();
