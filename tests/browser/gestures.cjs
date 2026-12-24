// The gesture wheel: hold T and push the mouse, or tap T and press a number; and with 26 gestures its pages, by mouse, keys, controller and on a phone
// both ways up. `--picture out.png` puts the pictures on one sheet.
const { writeFileSync } = require('fs');
const { devices } = require('playwright');
const { open, suite } = require('./lib.cjs');
const shots = [], snap = async (p, name) => { await p.evaluate(() => sim.draw()); shots.push([name, (await p.screenshot()).toString('base64'), p.viewportSize()]); };
/** The first ten, and sixteen made up for this: some of them locked, one a secret, one that keeps quiet until it is earned. */
const more = async (p) => p.evaluate(async () => {
  const { EMOTES } = await import('/src/game/emotes.ts'), real = EMOTES.splice(10).length, names = ['Stretch', 'Bow', 'Facepalm', 'Lean back', 'Push-ups', 'Jumping jacks', 'Air guitar', 'Zombie', 'Look at the phone', 'Salsa', 'Point at the sky', 'Laugh'];
  names.forEach((name, i) => EMOTES.splice(8, 0, { id: `x${i}`, name, icon: EMOTES[(i * 3 + 1) % 8].icon, pose: EMOTES[i % 8].pose, motion: EMOTES[i % 8].motion, length: 1 }));
  EMOTES.splice(3, 0, { id: 'sock', name: 'Sock', icon: EMOTES[1].icon, pose: EMOTES[0].pose, motion: EMOTES[0].motion, need: { quest: 'dibs', text: 'Respect the lawn chair' } }, { id: 'hold', name: 'Hold it', icon: EMOTES[2].icon, pose: EMOTES[0].pose, motion: EMOTES[0].motion, need: { quest: 'movie', hush: true } }, { id: 'ork', name: 'Ork', icon: EMOTES[4].icon, pose: EMOTES[0].pose, motion: EMOTES[0].motion, need: { quest: 'zoo', text: '???' } }, { id: 'last', name: 'Last', icon: EMOTES[5].icon, pose: EMOTES[0].pose, motion: EMOTES[0].motion, need: { xp: 1e6, text: 'A million XP' } });
  window.real = real; window.W = sim.game.wheel; window.hub = () => document.querySelector('.hub').textContent; window.onRing = () => [...document.querySelectorAll('.ring button:not(.turn):not([hidden])')].map((b) => b.getAttribute('aria-label'));
  window.shut = () => { W.close(); sim.game.emote = null; sim.advance(0.05); };
  return EMOTES.length;
});
(async () => {
  const t = suite('gestures'), { b, p, errs } = await open({ settings: { viewRadius: 320, shadows: false } }), run = (f, a) => p.evaluate(f, a);
  let r = await run(() => { const o = {}; sim.input.set('KeyT', true); sim.advance(0.1); o.open = sim.game.wheel.on; const yaw = sim.player.yaw; sim.input.turn(0, -60); sim.advance(0.05); o.pick = document.querySelector('.hub').textContent; o.still = sim.player.yaw === yaw && sim.player.pitch < 0.2; sim.input.set('KeyT', false); sim.advance(0.1); o.id = sim.game.emote?.e.id; o.closed = !sim.game.wheel.on; o.third = !sim.game.first; o.seen = sim.game.avatar.root.visible; return o; });
  t.ok(r.open && r.pick === 'Wave' && r.still && r.id === 'wave' && r.closed, `hold T, push up, let go: ${r.pick}. The view does not turn meanwhile`);
  t.ok(r.third && r.seen, 'the view steps back so the player can see it');
  t.ok(await run(() => { sim.advance(4); return !sim.game.emote && sim.game.first; }), 'it ends by itself and the view goes back');
  r = await run(() => { tap('KeyT'); sim.advance(0.2); const on = sim.game.wheel.on; tap('Digit5'); sim.advance(1); const id = sim.game.emote?.e.id, bike = sim.garage.current; sim.advance(6); const goes = !!sim.game.emote; hold(['KeyW'], 0.3); return { on, id, bike: !!bike, goes, stop: !sim.game.emote }; });
  t.ok(r.on && r.id === 'dance' && !r.bike && r.goes && r.stop, 'tap T, press 5: dancing goes on until the player walks, and no vehicle appears');
  r = await run(async () => { // the real ones, on their pages
    const { EMOTES } = await import('/src/game/emotes.ts'), all = EMOTES.length, plain = EMOTES.filter((e) => !e.need).length, ids = new Set(EMOTES.map((e) => e.id)).size, o = { all, plain, ids, done: 0 };
    sim.store.data.xp = 0; const G = sim.game; for (const e of EMOTES.filter((q) => !q.need)) { G.gesture(EMOTES.indexOf(e)); sim.advance(0.4); if (G.emote?.e === e) o.done++; hold(['KeyW'], 0.2); sim.advance(1.8); G.emote = null; } return o;
  });
  t.ok(r.all >= 19 && r.ids === r.all && r.plain >= 14 && r.done === r.plain, `${r.all} gestures of our own, ${r.plain} from the start, ${r.done} of them can be made`);
  r = await run(() => { sim.advance(0.5); said(); const find = () => { tap('KeyT'); const W = sim.game.wheel; for (let k = 0; k < 4; k++) { const B = [...document.querySelectorAll('.ring button:not(.turn):not([hidden])')], i = B.findIndex((b) => b.getAttribute('aria-label') === 'Fly the W'); if (i >= 0) { tap('Digit' + ((i + 1) % 10)); return W.page; } tap('Tab'); } }; find(); const s = said(), e = sim.game.emote; sim.store.data.xp = 700; find(); return { s, e: !!e, now: sim.game.emote?.e.id }; });
  t.ok(/600 XP/.test(r.s) && !r.e && r.now === 'fly', `a locked one says what it needs ("${r.s}") and works once earned`);
  r = await run(() => { hold(['KeyW'], 0.2); tap('KeyT'); tap('Backspace'); const closed = !sim.game.wheel.on; sim.garage.summon('bike'); sim.advance(0.3); said(); tap('KeyT'); tap('Digit1'); const s = said(); return { closed, s, e: !!sim.game.emote, riding: sim.garage.riding }; });
  t.ok(r.closed && /Get off first/.test(r.s) && !r.e && r.riding, 'Backspace closes the wheel, and riding comes first');
  r = await run(() => { sim.garage.leave(true); sim.advance(0.5); let got = ''; sim.game.onEmote.push((id) => { got = id; }); sim.game.gesture(5); sim.advance(1); const y = sim.stage.camera.position.y - sim.player.y; sim.menu.open('map'); sim.menu.close(); sim.advance(0.1); sim.game.goTo(sim.player.x + 5, sim.player.z); const gone = !sim.game.emote; return { got, y, gone }; });
  t.ok(r.got === 'sit' && r.gone, 'others are told about a gesture, and a teleport ends it');

  // ---- pages
  const all = await more(p);
  r = await run(() => { sim.store.data.xp = 700; W.page = 0; said(); tap('KeyT'); const one = onRing(), dots = document.querySelectorAll('.leaves i').length, key = document.querySelector('.leaves kbd').textContent; tap('Tab'); const two = onRing(); tap('Tab'); const three = onRing(), dim = document.querySelectorAll('.ring button.locked:not([hidden])').length; tap('Tab'); const round = W.page; sim.input.set('ShiftLeft', true); tap('Tab'); sim.input.set('ShiftLeft', false); const back = W.page; return { one, two, three, dim, dots, key, round, back, focus: document.activeElement === document.body }; });
  t.ok(all === 26 && r.one.length === 10 && r.two.length === 10 && r.three.length === 5 && new Set([...r.one, ...r.two, ...r.three]).size === 25 && r.dots === 3 && r.key === 'Tab', `26 gestures: ${r.one.length}, ${r.two.length} and ${r.three.length} on three pages, one keeps quiet`);
  t.ok(r.three.join() === 'Fly the W,Sock,Locked,Last,Goat' && r.dim === 4, `what is locked comes last (${r.three.join(', ')})`);
  t.ok(r.round === 0 && r.back === 2 && r.focus, 'Tab goes on, round and round, with Shift back, and the browser does not take it');
  r = await run(() => { const o = { third: W.at(2) }; tap('Digit3'); o.no = said(); o.on = W.on; tap('KeyT'); o.again = W.page; tap('Digit2'); o.sock = said(); tap('KeyT'); tap('Digit9'); o.empty = { on: W.on, ride: sim.garage.riding, e: !!sim.game.emote }; tap('Tab'); tap('Tab'); tap('Digit3'); o.page = W.page; o.e = sim.game.emote?.e.name; o.name = onRing()[2]; shut(); return o; });
  t.ok(/^Not yet$/.test(r.no) && !r.on && r.again === 2 && /Sock: Respect the lawn chair/.test(r.sock), `a secret one says "${r.no}", another "${r.sock}"; opened again, the page is the same`);
  t.ok(r.empty.on && !r.empty.ride && !r.empty.e && r.page === 1 && r.e === r.name, `a digit without a gesture does nothing; on page 2 the 3 is "${r.e}"`);
  r = await run(() => { const o = {}; tap('KeyT'); W.page = 0; W.turn(0); sim.input.turn(60, 0); sim.advance(0.05); o.a = hub(); const roll = (dy, n = 1) => { for (let i = 0; i < n; i++) { sim.input.wheel = dy; sim.advance(1 / 60); } }; roll(100); o.p1 = W.page; o.b = hub(); roll(100); o.p2 = W.page; roll(-100); o.p3 = W.page; return o; });
  const pads = await run(async () => { await new Promise((q) => setTimeout(q, 350)); const p0 = W.page; for (let i = 0; i < 25; i++) { sim.input.wheel = 9; sim.advance(1 / 60); } const p1 = W.page; await new Promise((q) => setTimeout(q, 350)); for (let i = 0; i < 25; i++) { sim.input.wheel = -9; sim.advance(1 / 60); } const p2 = W.page, name = hub(); sim.input.edge.add('Mouse0'); sim.advance(1 / 60); const e = sim.game.emote?.e.name; shut(); return { p0, p1, p2, name, e }; });
  t.ok(r.p1 === 1 && r.p2 === 2 && r.p3 === 1 && r.a !== r.b, `a page for every notch of the mouse wheel, and the direction stays: "${r.a}", then "${r.b}"`);
  t.ok(pads.p1 === pads.p0 + 1 && pads.p2 === pads.p0 && pads.e === pads.name, `one push on a trackpad is one page; a click takes "${pads.e}"`);
  r = await run(() => { sim.store.data.quests.movie = 1; tap('KeyT'); W.page = 0; W.turn(0); const has = onRing().includes('Hold it'); sim.store.data.quests = {}; shut(); return has; });
  t.ok(r, 'the quiet one is there once it is earned');
  if (process.argv.includes('--picture')) { await run(() => { sim.advance(2); document.querySelector('.notes').replaceChildren(); tap('KeyT'); W.page = 0; W.turn(0); sim.input.turn(60, 60); sim.advance(0.05); }); await snap(p, 'keyboard, page 1'); await run(() => { tap('Tab'); tap('Tab'); sim.input.turn(-160, -160); sim.advance(0.05); }); await snap(p, 'page 3'); await run(() => shut()); }
  // ---- controller
  r = await run(async () => {
    const B = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), G = { mapping: 'standard', connected: true, buttons: B, axes: [0, 0, 0, 0] }, real = navigator.getGamepads; navigator.getGamepads = () => [G];
    const hit = (i) => { B[i].pressed = true; B[i].value = 1; sim.advance(1 / 30, 1 / 60); B[i].pressed = false; B[i].value = 0; sim.advance(1 / 30, 1 / 60); }, o = {}, y = sim.player.y, { audio } = sim, play = audio.play; let honk = 0; audio.play = (n) => { if (/bell|horn/.test(n)) honk++; };
    W.page = 0; hit(15); o.on = W.on; o.key = document.querySelector('.leaves kbd').textContent; hit(5); o.p1 = W.page; hit(5); hit(4); o.p2 = W.page; G.axes[2] = 1; sim.advance(0.15); G.axes[2] = 0; sim.advance(0.05); o.name = hub(); hit(0); o.e = sim.game.emote?.e.name; o.shut = !W.on; o.ground = Math.abs(sim.player.y - y) < 0.02; o.honk = honk; shut();
    hit(15); hit(1); o.b = !W.on; navigator.getGamepads = real; audio.play = play; sim.advance(0.1); return o;
  });
  t.ok(r.on && r.key === 'RB' && r.p1 === 1 && r.p2 === 1 && r.name !== 'Gestures' && r.e === r.name && r.shut && r.ground && !r.honk && r.b, `controller: RB and LB turn the page, the stick finds "${r.name}", A takes it, B closes ${JSON.stringify(r)}`);
  t.ok(errs.length === 0, `no console errors so far${errs.join()}`); await b.close();

  // ---- phones
  for (const [name, w, h] of [['upright', 390, 844], ['small, upright', 360, 600], ['sideways', 844, 390], ['small, sideways, with the bars of a browser', 740, 300]]) {
    const { defaultBrowserType, ...d } = devices['iPhone 14 Pro'], q = await open({ device: { ...d, viewport: { width: w, height: h }, deviceScaleFactor: 1 }, settings: { viewRadius: 320, renderScale: 0.6, shadows: false }, save: { xp: 700 } }), P = q.p;
    await more(P);
    const tap = async (sel, i = 0) => { const c = await P.evaluate(([s, k]) => { const e = [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length)[k]?.getBoundingClientRect(); return e && [e.x + e.width / 2, e.y + e.height / 2]; }, [sel, i]); if (!c) return false; await P.touchscreen.tap(...c); await P.evaluate(() => sim.advance(0.1)); return true; };
    await tap('.topkeys button', 2); await P.waitForTimeout(250); // it opens with a small movement
    const a = await P.evaluate(() => { const box = (e) => e.getBoundingClientRect(), T = [...document.querySelectorAll('.ring .turn')].map(box), S = [...document.querySelectorAll('.ring button:not(.turn)')].map(box), near = (m, n) => Math.hypot(m.x + m.width / 2 - n.x - n.width / 2, m.y + m.height / 2 - n.y - n.height / 2) - (m.width + n.width) / 2; return { on: W.on, page: W.page, key: !!document.querySelector('.leaves kbd'), size: Math.min(...T.map((e) => e.width)), inside: [...T, ...S].every((e) => e.x >= 0 && e.y >= 0 && e.right <= innerWidth && e.bottom <= innerHeight), gap: Math.min(...T.flatMap((m) => S.map((n) => near(m, n)))) }; });
    if (process.argv.includes('--picture')) { await tap('.onward'); await snap(P, name); await tap('.backward'); }
    await tap('.onward'); const p1 = await P.evaluate(() => W.page); await tap('.backward'); await tap('.backward'); const p2 = await P.evaluate(() => W.page); await tap('.onward'); await tap('.onward');
    const want = await P.evaluate(() => onRing()[4]); await tap('.ring button:not(.turn)', 4); const c = await P.evaluate(() => ({ e: sim.game.emote?.e.name, on: W.on }));
    await P.evaluate(() => { shut(); }); await tap('.topkeys button', 2); const stays = await P.evaluate(() => W.page); await P.touchscreen.tap(4, h / 2); const out = await P.evaluate(() => { sim.advance(0.1); return !W.on; });
    t.ok(a.on && !a.key && a.size >= 44 && a.inside && a.gap > 2 && p1 === 1 && p2 === 2 && c.e === want && !c.on && stays === 1 && out, `phone ${name}: arrows of ${a.size.toFixed(0)} pixels, ${a.gap.toFixed(0)} from the next button, turn the page (${p1}, ${p2}); a tap takes "${c.e}", one beside the ring closes it`);
    t.ok(!q.errs.length, `no console errors ${q.errs.join().slice(0, 300)}`); await q.b.close();
  }
  if (process.argv.includes('--picture')) {
    const { chromium } = require('playwright'), z = await chromium.launch(), g = await z.newPage({ viewport: { width: 1500, height: 900 } });
    await g.setContent(`<style>body{margin:0;background:#888;display:flex;flex-wrap:wrap;gap:8px;font:600 14px sans-serif}div{position:relative}span{position:absolute;left:4px;top:4px;background:#e4002bdd;color:#fff;padding:1px 6px}img{display:block}</style>${shots.map(([n, d, v]) => `<div><img style="width:${v.width * 0.75}px" src="data:image/png;base64,${d}"><span>${n}</span></div>`).join('')}`);
    writeFileSync(process.argv[process.argv.indexOf('--picture') + 1], await g.screenshot({ fullPage: true })); await z.close();
  }
  t.end([]);
})();
