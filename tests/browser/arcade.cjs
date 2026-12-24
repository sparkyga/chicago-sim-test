// Trains on a tower and the jump rope, in a real browser: how loud they are beside one's own steps, the buttons on a phone, a finger that steers, and no errors.
const { open, suite } = require('./lib.cjs');
const t = suite('arcade');
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true };
const ready = (p) => p.evaluate(async () => {
  const A = await import('/src/landmarks/arcade/fourteen.ts'), B = await import('/src/landmarks/arcade/rope/index.ts'), C = await import('/src/landmarks/arcade/rope/rules.ts');
  Object.assign(window, { F: A.seat.it, R: B.ropes.it, SLAPS: C.SLAPS, g: sim.game, to: (f, n = 900) => { for (let i = 0; i < n && !f(); i++) sim.advance(1 / 30, 1 / 30); return f(); } });
});
/** Sounds, drawn into memory while the game runs. */
const listen = (p) => p.evaluate(async () => {
  const { audio } = sim, out = {}, R = 44100;
  const biquad = (x, [b0, b1, b2, a1, a2]) => { const y = new Float64Array(x.length); let p = 0, q = 0, r = 0, s = 0; for (let i = 0; i < x.length; i++) { y[i] = b0 * x[i] + b1 * p + b2 * q - a1 * r - a2 * s; q = p; p = x[i]; s = r; r = y[i]; } return y; };
    const rise = (x, f) => { const k = Math.exp((-2 * Math.PI * f) / 44100), y = new Float64Array(x.length); let p = 0, q = 0; for (let i = 0; i < x.length; i++) { q = k * (q + x[i] - p); p = x[i]; y[i] = q; } return y; };
    const lufs = (d) => { const k = biquad(biquad(d, [1.5308412300503478, -2.6509799951547297, 1.169079079921587, -1.6636551132560204, 0.7125954280732254]), [1, -2, 1, -1.9891696736297957, 0.9891990357870394]), l = []; for (let i = 0; i + 17640 <= k.length; i += 4410) { let s = 0; for (let j = 0; j < 17640; j++) s += k[i + j] ** 2; l.push(s / 17640); } const mean = (a) => a.reduce((m, v) => m + v, 0) / (a.length || 1), on = l.filter((v) => v > 1e-7), g = mean(on) / 10; return -0.691 + 10 * Math.log10(mean(on.filter((v) => v > g)) + 1e-12); };
    const meter = (d) => { const a = rise(rise(rise(rise(d, 20.6), 20.6), 107.7), 737.9); let e = 0, m = 0; const k = Math.exp(-1 / (44100 * 0.125)); for (const v of a) { e = e * k + v * v * 1.585 * (1 - k); m = Math.max(m, e); } return 10 * Math.log10(m + 1e-12); };
  const hear = async (name, sec, each) => {
    let off, now = 0; const real = window.AudioContext, was = { ctx: audio.ctx, out: audio.out, noise: audio.noise, loops: audio.loops, onStart: audio.onStart };
    window.AudioContext = function () { off = new OfflineAudioContext(1, R * sec, R); const at = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime'); Object.defineProperty(off, 'currentTime', { configurable: true, get: () => now ?? at.get.call(off) }); return off; };
    audio.ctx = null; audio.loops = new Map(); audio.onStart = []; audio.start(); audio.out.gain.value = 1; window.AudioContext = real;
    for (let i = 0; i < sec * 30 - 12; i++) { now = i / 30; each(i); }
    now = null; const d = (await off.startRendering()).getChannelData(0); Object.assign(audio, was); audio.loops = was.loops;
    out[name] = { peak: 20 * Math.log10(d.reduce((m, v) => Math.max(m, Math.abs(v)), 0) + 1e-9), loud: lufs(d), ear: meter(d) };
  };
  await hear('steps', 4, (i) => { if (i % 15 === 5) audio.play('step', 0.5); });
  await sim.teleport(402, 1584, 0.9, 0); g.input.set('KeyE', false); sim.advance(1, 1 / 30);
  await hear('ropes', 5, () => { window.R.update(1 / 30, 2); });
  tap('KeyE'); to(() => window.R.stage === 'wait'); sim.advance(1, 1 / 30);
  await hear('rhyme', 6, () => { window.R.update(1 / 30, 2); });
  tap('KeyE');
  await hear('train', 4, (i) => { F.beat++; if (i % 6 === 0) { audio.hiss(F.beat % 2 ? 1500 : 1150, 1.4, 0.09, 0.022); audio.tone(F.beat % 2 ? 168 : 126, 0.05, 0.035, 'triangle'); } });
  await hear('chime', 3, (i) => { if (i === 5) F.chime(5); });
  return out;
});
(async () => {
  const work = process.argv[2] === 'phone' ? [] : ['sound'];
  if (work.length) {
    const { b, p, errs } = await open({ w: 480, h: 270, settings: { shadows: false } }); await ready(p); const o = await listen(p); await b.close();
    for (const [k, v] of Object.entries(o)) console.log(`     ${k.padEnd(8)} peak ${v.peak.toFixed(1)} dBFS, ${v.loud.toFixed(1)} LUFS, meter ${v.ear.toFixed(1)}`);
    t.ok(o.ropes.ear > o.steps.ear - 6 && o.ropes.ear < o.steps.ear + 12, 'the ropes are heard over one\'s own steps, and do not drown them'); t.ok(o.rhyme.loud > o.ropes.loud - 1, 'the rhyme adds to them'); t.ok(Object.values(o).every((v) => v.peak < -6), 'nothing gets near the limit'); t.ok(o.chime.ear < o.steps.ear + 8 && o.chime.ear > o.train.ear && o.train.ear > o.steps.ear - 14, 'a passenger is louder than the train, and the train can be heard');
    t.ok(!errs.length, `no console errors${errs.length ? `: ${errs[0]}` : ''}`);
  }
  if (process.argv[2] !== 'sound') {
    const { b, p, errs } = await open({ device: PHONE, settings: { shadows: false, time: 'night' } }); await ready(p); const labels = () => p.evaluate(() => { sim.advance(0.1, 1 / 30); return [...document.querySelectorAll('.touch button, .pads button, button')].filter((e) => e.offsetParent && e.textContent).map((e) => e.textContent); });
    await p.evaluate(async () => { await sim.teleport(2067, 655, 2.72, 0.1); g.claims.answer('fourteen'); sim.advance(3.5, 1 / 30); }); t.ok((await p.evaluate(() => g.prompts.current?.label)) === 'Blink back', 'on a phone one may blink back');
    await p.evaluate(() => { tap('KeyE'); to(() => F.text.length > 0); }); t.ok((await labels()).includes('Go on'), 'Go on is a button');
    await p.evaluate(() => { for (let i = 0; i < 400 && F.stage !== 'play'; i++) { sim.advance(0.5, 1 / 30); tap('Space'); } }); t.ok((await labels()).includes('Leave'), 'so is Leave');
    const cdp = await p.context().newCDPSession(p), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), swipe = async (dx, dy) => { await touch('touchStart', 280, 420); for (let i = 1; i <= 5; i++) { await touch('touchMove', 280 + dx * i / 5, 420 + dy * i / 5); await p.evaluate(() => sim.advance(1 / 60, 1 / 60)); } await touch('touchEnd'); await p.evaluate(() => sim.advance(0.22, 1 / 60)); };
    await swipe(70, 0); t.ok((await p.evaluate(() => F.game.going && F.game.way)) === 1, 'a swipe to the right leaves to the right'); await swipe(0, -70); t.ok((await p.evaluate(() => F.game.way)) === 0, 'and one upward turns up');
    await p.evaluate(async () => { tap('KeyE'); await sim.teleport(402, 1584, 0.9, 0); sim.advance(1, 1 / 30); tap('KeyE'); to(() => R.stage === 'wait'); }); t.ok((await labels()).includes('Jump in'), 'Jump in is a button');
    await p.evaluate(() => { for (let i = 0; i < 200; i++) { const q = R.turn() / 2; if (Math.abs(q - Math.round(q)) < 0.015) break; sim.advance(1 / 60, 1 / 60); } }); await touch('touchStart', 200, 300); await p.evaluate(() => sim.advance(1 / 60, 1 / 60)); await touch('touchEnd'); t.ok((await p.evaluate(() => R.stage === 'in' && !R.wrong)), 'and so is the whole picture: a tap anywhere');
    const fit = await p.evaluate(() => { const l = document.querySelector('.br, .ride'), r = l?.getBoundingClientRect(); return !r || (r.left >= 0 && r.right <= innerWidth + 1); }); t.ok(fit, 'nothing reaches out of the picture');
    t.ok(!errs.length, `no console errors${errs.length ? `: ${errs[0]}` : ''}`); await b.close();
  }
  t.end([]);
})();
