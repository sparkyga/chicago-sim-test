// Sound and screen while somebody plays: sounds end with the place they belong to, come back after a phone call, and the screen stays lit as long as somebody is there.
const { open, suite } = require('./lib.cjs');
const t = suite('after');
/** A slow clock would make this test take minutes: the look at the screen every five seconds comes at once, and `skip` moves the time on. */
const fake = (pad) => (_c, p) => p.addInitScript((pad) => {
  const si = window.setInterval, now = performance.now.bind(performance); window.setInterval = (f, ms, ...a) => si(f, ms === 5000 ? 60 : ms, ...a); window.skip = 0; performance.now = () => now() + window.skip;
  window.lamp = { asked: 0, lit: null, refuse: false };
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { lamp.asked++; if (lamp.refuse) throw new DOMException('no', 'NotAllowedError'); const w = { released: false, release: async () => { w.released = true; if (lamp.lit === w) lamp.lit = null; } }; lamp.lit = w; return w; } } });
  if (pad) { const B = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), G = { index: 0, mapping: 'standard', connected: true, buttons: B, axes: [0, 0, 0, 0] }; navigator.getGamepads = () => [G]; 
    // Real browsers let nothing sound before a click or a key, and a press on a controller is neither. The one of the tests is not so strict.
    const A = window.AudioContext; window.AudioContext = class extends A { constructor() { super(); this.may = false; super.suspend(); for (const t of ['pointerdown', 'keydown']) addEventListener(t, (e) => { if (e.isTrusted) this.may = true; }, true); } resume() { return this.may ? super.resume() : new Promise(() => {}); } };
    window.hit = (i) => { B[i].pressed = true; B[i].value = 1; sim.advance(1 / 30, 1 / 60); B[i].pressed = false; B[i].value = 0; sim.advance(1 / 30, 1 / 60); }; }
}, pad);
const wait = (p, ms) => p.waitForTimeout(ms);

(async () => {
  const { b, p, errs } = await open({ start: false, save: { tutorial: true, xp: 1e5 }, before: fake(false) }), run = (f, a) => p.evaluate(f, a);
  let r = await run(() => ({ asked: lamp.asked })); await p.click('.go'); await run(() => sim.advance(0.2)); await wait(p, 300);
  r.lit = await run(() => !!lamp.lit); t.ok(!r.asked && r.lit, 'the screen is kept lit from the start of the game on, not before');

  // Sounds. Every loop writes down how loud it was set last.
  await run(() => { sim.input.active = true; window.level = () => Object.fromEntries([...sim.audio.loops].map(([k, l]) => { if (!l.last) { const f = l.set; l.last = { v: 1 }; l.set = (v, q) => { l.last.v = v; f(v, q); }; } return [k, +l.last.v.toFixed(4)]; })); });
  r = await run(async () => { await sim.teleport(1700, 500); sim.garage.summon('heli'); hold(['Space'], 2); level(); sim.advance(0.3); const flying = level(); sim.garage.forget(); sim.garage.summon('heli'); hold(['Space'], 1); sim.game.goTo(-2600, 1500); sim.advance(0.1); const veil = !sim.game.settled; sim.advance(1.2, 1 / 30); return { flying, veil, after: level() }; });
  t.ok(r.flying.rotor > 0.01 && r.veil && Object.values(r.after).every((v) => v < 0.002), `behind the veil of a teleport it gets quiet: rotor ${r.flying.rotor} before, ${JSON.stringify(r.after)} after`);
  // A call takes the sound away; the next touch or key brings it back.
  const state = () => run(() => sim.audio.ctx.state);
  for (const [what, act] of [['a touch', () => p.mouse.click(400, 300)], ['a key', () => p.keyboard.press('KeyZ')]]) {
    await run(() => { sim.input.lock = () => {}; return sim.audio.ctx.suspend(); }); const gone = await state(); await act(); await wait(p, 200); t.ok(gone === 'suspended' && (await state()) === 'running', `after a call ${what} brings the sound back (${gone}, then ${await state()})`);
  }
  // Nobody there for six minutes: the screen may go dark. A key lights it again, and a browser that refuses does no harm.
  r = await run(async () => { const s = () => new Promise((f) => setTimeout(f, 200)); const a = !!lamp.lit; skip += 5 * 60000; await s(); const b = !!lamp.lit; skip += 2 * 60000; await s(); return [a, b, !!lamp.lit]; });
  await p.keyboard.press('KeyZ'); await wait(p, 250); r.push(await run(() => !!lamp.lit));
  t.ok(r.join() === 'true,true,false,true', `lit while playing and five minutes later, dark after seven, lit again after a key (${r.join()})`);
  r = await run(async () => { lamp.refuse = true; if (lamp.lit) { lamp.lit.released = true; lamp.lit = null; } const n = lamp.asked; await new Promise((f) => setTimeout(f, 300)); return lamp.asked - n; }); t.ok(r > 1, `a browser that refuses is asked again later and nothing breaks (${r} times)`);
  // Another app needs the graphics memory: the picture is gone, one line says so, and it comes back as it was.
  r = await run(async () => {
    const cv = sim.stage.renderer.domElement, small = document.createElement('canvas'), c = small.getContext('2d', { willReadFrequently: true }), s = (ms) => new Promise((f) => setTimeout(f, ms)), look = () => { sim.draw(); c.drawImage(cv, 0, 0, 64, 36); return c.getImageData(0, 0, 64, 36).data; }, line = () => { sim.advance(1 / 60); return [...document.querySelectorAll('.hud *')].map((e) => (e.children.length || !e.offsetParent ? '' : e.textContent)).find((q) => /picture/.test(q)) ?? ''; };
    await sim.teleport(2067, 655, -2.95); sim.advance(1); look(); const was = [...look()], e = sim.stage.renderer.getContext().getExtension('WEBGL_lose_context');
    { const told = new Promise((f) => cv.addEventListener('webglcontextlost', f, { once: true })); e.loseContext(); await told; } /* on a busy machine the browser says so late */ await s(100); const soon = line(); skip += 3000; const later = line(); e.restoreContext(); await s(300); let off = 255; for (let i = 0; i < 20 && off > 6; i++) { await s(150); const now = look(); off = was.reduce((q, v, k) => q + Math.abs(v - now[k]), 0) / was.length; }
    return { soon, later, off: +off.toFixed(1), after: line(), plain: was.every((v, k) => k % 4 === 3 || v === was[k % 4]) };
  });
  t.ok(!/picture/.test(r.soon) && /The picture is gone.*reload the page/i.test(r.later) && !/picture/.test(r.after) && r.off < 6 && !r.plain, `without its graphics memory the game says so ("${r.later}"), and the picture comes back the same (${r.off} of 255 off)`);
  // The keyboard of a phone can leave the page shifted.
  r = await run(async () => { document.documentElement.style.cssText = document.body.style.cssText = 'height:3000px;overflow:auto;position:static'; const i = document.body.appendChild(document.createElement('input')); i.style.cssText = 'position:absolute;top:900px'; i.focus(); scrollTo(0, 300); const y = scrollY; i.blur(); await new Promise((f) => setTimeout(f, 200)); return [y, scrollY]; });
  t.ok(r[0] > 50 && r[1] === 0, `after typing the page is back in its place (${r.join(' to ')})`);
  await b.close();

  // A controller and nothing else: no sound until a click or a key, and one line says so. It lies there unused: the screen may go dark.
  const c = await open({ start: false, save: { tutorial: true }, before: fake(true) }), go = (f, a) => c.p.evaluate(f, a);
  await go(() => { hit(0); sim.advance(0.3); }); await wait(c.p, 1700);
  r = await go(() => { sim.advance(0.1); return { on: sim.input.active, state: sim.audio.ctx?.state, said: said(), lit: !!lamp.lit }; });
  await c.p.keyboard.press('KeyZ'); await wait(c.p, 200); r.then = await go(() => sim.audio.ctx.state); r.line = r.said.split(' | ').find((q) => /sound/.test(q)) ?? 'nothing about it';
  t.ok(r.on && r.lit && r.state === 'suspended' && /No sound yet: this browser wants a click or a key first/.test(r.line) && r.then === 'running', `started with A there is no sound yet, and the game says so ("${r.line}"); after a key it is ${r.then}`);
  r = await go(async () => { const s = () => new Promise((f) => setTimeout(f, 200)), out = []; skip += 7 * 60000; await s(); out.push(!!lamp.lit); hit(3); await s(); out.push(!!lamp.lit); return out; });
  t.ok(r.join() === 'false,true', `a controller nobody touches does not keep the screen lit (${r.join()})`);
  await c.b.close(); t.end([...errs, ...c.errs]);
})().catch((e) => { console.log('FAIL', e.stack); process.exit(1); });
