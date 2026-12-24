// Ballhawk and Strikeout with real touch events on an emulated iPhone, upright and on its side: the stick, the buttons, what is on the screen. SHOT=folder saves pictures.
const { mkdirSync } = require('fs');
const { devices } = require('playwright');
const { open, suite } = require('./lib.cjs');

(async () => {
  const t = suite('hawk-phone'), all = [], dir = process.env.SHOT; if (dir) mkdirSync(dir, { recursive: true });
  for (const [side, name] of [['upright', 'iPhone 14 Pro'], ['sideways', 'iPhone 14 Pro landscape']]) {
    const { defaultBrowserType, ...device } = devices[name];
    const { b, p, errs, ctx } = await open({ device: { ...device, deviceScaleFactor: 1 }, settings: { viewRadius: 260, renderScale: dir ? 1 : 0.6, shadows: !!dir }, save: { tutorial: true, xp: 400, counts: {} } });
    const cdp = await ctx.newCDPSession(p), H = p.viewportSize().height, on = new Map();
    const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...on.entries()].map(([id, [x, y]]) => ({ id, x, y })) });
    const down = async (id, x, y) => { on.set(id, [x, y]); await send('touchStart'); }, move = async (id, x, y) => { on.set(id, [x, y]); await send('touchMove'); }, up = async (id) => { const [x, y] = on.get(id); on.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: on.size ? [{ id, x, y }] : [] }); }; // of two fingers the one that is named comes up
    const run = (f, a) => p.evaluate(f, a), adv = (s) => run((s) => sim.advance(s), s), shot = async (n) => { if (!dir) return; await run(() => { sim.hud.tick(0.05); sim.draw(); }); await p.waitForTimeout(150); await p.screenshot({ path: `${dir}/${side}-${n}.png` }); };
    const at = (sel, text) => run(([s, tx]) => { const e = [...document.querySelectorAll(s)].find((q) => q.offsetParent !== null && (!tx || q.textContent.trim() === tx)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [sel, text]);
    const tap = async (sel, text) => { const q = await at(sel, text); if (!q) return false; await down(9, q[0], q[1]); await up(9); await p.waitForTimeout(60); return true; };
    /** Buttons and panels: large enough, on the screen, none over another; empty when all is well. */
    const layout = () => run(async () => {
      // A note that is still sliding in is not where it is going to be.
      await Promise.race([Promise.all(document.getAnimations().filter((q) => q.effect?.getTiming().iterations !== Infinity).map((q) => q.finished.catch(() => {}))), new Promise((ok) => setTimeout(ok, 1500))]);
      const L = [...document.querySelectorAll('.pads button, .hud .prompt, .corner.br, .result, .notes .note')].filter((e) => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden' && !e.classList.contains('out')).map((e) => [e.textContent.trim().slice(0, 18), e.getBoundingClientRect(), e.tagName === 'BUTTON', e.classList.contains('note')]), bad = [];
      for (const [n, r, k, note] of L) { if (k && (r.width < 40 || r.height < 40)) bad.push(`${n} is small`); if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push(`${n} is off screen`); for (const [m, q, , o] of L) if (n < m && !(note && o) && r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) bad.push(`${n} overlaps ${m}`); }
      return bad.join(', ');
    });
    /** Is something said where one can read it: seen, on the screen, in the upper part? Messages wait for their turn, so any of them will do. */
    const said = async () => {
      const read = () => run(() => [...document.querySelectorAll('.notes .note')].some((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return c.visibility !== 'hidden' && !e.classList.contains('out') && c.opacity > 0.9 && r.width > 60 && r.top >= 0 && r.left >= 0 && r.right <= innerWidth + 1 && r.bottom < innerHeight * 0.62; }));
      await run(() => { sim.game.hud.say('Is anybody there?', 6); sim.advance(0.1); });
      for (let q = 0; q < 12; q++) { await p.waitForTimeout(200); if (await read()) return true; } return false;
    };
    const bad = [], sx = 86, sy = H - 92;

    // ---- Ballhawk ----
    await run(async () => { window.K = sim.game.hawk; window.S = sim.game.strikeout; await sim.teleport(-457.6, -3232.4, 0.2); sim.advance(0.5); });
    let label = await run(() => document.querySelector('.prompt')?.textContent); await tap('.prompt'); await adv(3);
    let r = await run(() => ({ act: sim.game.act?.title, note: sim.game.act?.note, z: K.peek().round.me.z, map: getComputedStyle(document.querySelector('.mini')).display })); bad.push(await layout()); t.ok(await said(), `${side}: Ballhawk: what is said can be read, in the upper part of the screen`); await shot('hawk');
    t.ok(/Pick up the glove/.test(label) && r.act === 'Ballhawk' && r.map === 'none', `${side}: a tap picks up the glove, and the game has the screen to itself ("${r.note}")`);
    await down(1, sx, sy); await move(1, sx, sy - 56); await adv(0.9); const far = await run((z) => K.peek().round.me.z - z, r.z); await up(1); await adv(0.6);
    t.ok(far > 3 && (await run(() => K.peek().round.me.speed < 0.2)), `${side}: the left thumb runs ${far.toFixed(1)} m toward the ballpark, and lets go`);
    // A step too far away, a third of a second before it is there: the button reaches.
    const seen = []; for (let i = 0; i < 2; i++) {
      await run(() => { for (let q = 0; q < 6000; q++) { const R = K.peek().round; if (R.phase === 'air' && !R.hit.dud && R.left < 0.24 && R.me.free) { R.me.x = R.grab.spot.x + 1.55; R.me.z = R.grab.spot.z; R.me.vx = R.me.vz = 0; break; } sim.advance(1 / 60); } });
      await tap('.pads button', 'Reach'); await adv(0.03); seen.push(await run(() => K.peek().round.me.doing)); await adv(2);
    }
    t.ok(seen.some((q) => ['stretch', 'dive', 'leap'].includes(q)), `${side}: Reach is a long arm (${seen.join(', ')})`);
    await run(() => { for (let q = 0; q < 9000 && ['throw', 'mine'].includes(K.peek().round.phase); q++) sim.advance(1 / 60); sim.advance(0.05); }); // while a throw is due there are other buttons
    await tap('.pads button', 'View'); await adv(0.1); const first = await run(() => K.peek().first); await tap('.pads button', 'View'); await adv(0.1);
    r = await run(() => { for (let q = 0; q < 9000 && K.peek().round.phase !== 'over'; q++) sim.advance(1 / 60); sim.advance(1.2); document.querySelector('.notes').replaceChildren(); return { keys: [...document.querySelectorAll('.pads button')].filter((e) => e.offsetParent).map((e) => e.textContent.trim()).sort().join(), pic: document.querySelector('.result canvas')?.offsetHeight ?? 0 }; }); bad.push(await layout()); await shot('hawk-card');
    t.ok(first && r.keys === 'Again,Leave' && r.pic > 60, `${side}: View looks through one's own eyes; at the end there is the card with its map, Again and Leave${first && r.keys === 'Again,Leave' ? '' : ` (${first}, ${r.keys}, ${r.pic})`}`);
    await tap('.pads button', 'Again'); await adv(0.3); const again = await run(() => K.peek().round.phase); await tap('.pads button', 'Leave'); await adv(0.3);
    t.ok(again === 'lull' && (await run(() => !sim.game.act && !document.body.classList.contains('hawking'))), `${side}: Again plays again, Leave leaves`);

    // ---- Strikeout ----
    await run(async () => { await sim.teleport(-1568.4, -1001.4, 1.57); sim.advance(0.5); }); await tap('.prompt'); await adv(2.2); await run(() => { for (let q = 0; q < 600 && S.peek().duel.phase !== 'set'; q++) sim.advance(1 / 60); }); bad.push(await layout()); t.ok(await said(), `${side}: Strikeout: what is said can be read, in the upper part of the screen`); await shot('strikeout');
    await down(1, sx, sy); await move(1, sx + 40, sy - 40); await adv(0.6); r = await run(() => ({ ...S.peek().duel.spot })); const was = await run(() => S.peek().duel.kind);
    const f = await run(() => [...document.querySelectorAll('.pads button')].map((e) => e.textContent.trim()).find((q) => ['Heater', 'Let-up', 'Curve', 'Slider'].includes(q))); await tap('.pads button', f); await adv(0.05); const now = await run(() => S.peek().duel.kind);
    t.ok(r.x > 0.2 && r.y > 1 && was !== now, `${side}: the thumb puts the spot up and in (${(r.x * 100).toFixed(0)} cm, ${(r.y * 100).toFixed(0)} cm up), a button makes the ${was} a ${now}`);
    const q = await at('.pads button', 'Pitch'); await down(3, q[0], q[1]); await adv(0.95); await shot('strikeout-ring'); await up(3); await adv(0.02);
    r = await run(() => { const p = S.peek().duel.pitch; return p && { e: p.e, ax: p.ax }; }); await up(1);
    t.ok(r && Math.abs(r.e) < 0.05 && r.ax > 0.2, `${side}: holding Pitch and letting go with the ring throws it there (${r ? (1000 * r.e).toFixed(0) : '?'} ms off)`);
    // A hit: the picture from the wall, nothing on top of the pitcher.
    r = await run(() => { sim.game.strikeout.peek().duel.runs = 2; for (let i = 0, u = 0; i < 20000 && S.peek().duel.phase !== 'over'; i++) { const d = S.peek().duel; sim.input.set('Space', d.phase === 'set' ? d.t > 0.3 : d.phase === 'wind' && d.t < 0.94); sim.advance(1 / 60); } sim.input.set('Space', false); sim.advance(1.2); document.querySelector('.notes').replaceChildren(); return S.peek().duel.phase; }); bad.push(await layout()); await shot('strikeout-card');
    t.ok(r === 'over' && (await run(() => !!document.querySelector('.result')?.offsetParent)), `${side}: after three runs there is the card`); await tap('.pads button', 'Leave'); await adv(0.3); t.ok(await run(() => !sim.game.act), `${side}: Leave leaves`);
    t.ok(!bad.some(Boolean), `${side}: buttons, panel, notes and card are on the screen and none lies on another ${bad.filter(Boolean).join('; ')}`);
    all.push(...errs); await b.close();
  }
  t.end(all);
})().catch((e) => { console.error(e); process.exit(1); });
