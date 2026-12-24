// Bags, mini golf, the driving range and stones with fingers on an emulated iPhone, and with a gamepad.
const { devices } = require('playwright');
const { open, suite } = require('./lib.cjs');

(async () => {
  const { defaultBrowserType, ...device } = devices['iPhone 14 Pro'], t = suite('lawnphone');
  const { b, p, errs, ctx } = await open({ device: { ...device, deviceScaleFactor: 1 }, settings: { viewRadius: 320, renderScale: 0.6, shadows: false }, save: { xp: 400 } });
  const cdp = await ctx.newCDPSession(p), W = p.viewportSize().width, H = p.viewportSize().height, on = new Map();
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...on.entries()].map(([id, [x, y]]) => ({ id, x, y })) });
  const down = async (id, x, y) => { on.set(id, [x, y]); await send('touchStart'); }, move = async (id, x, y) => { on.set(id, [x, y]); await send('touchMove'); }, up = async (id) => { on.delete(id); await send(on.size ? 'touchMove' : 'touchEnd'); }; // a move without a finger lifts that one only
  const at = (sel, text) => p.evaluate(([s, tx]) => { const e = [...document.querySelectorAll(s)].find((q) => q.offsetParent !== null && (!tx || q.textContent.trim() === tx)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [sel, text]);
  const tap = async (sel, text) => { const q = await at(sel, text); if (!q) return false; await down(9, ...q); await up(9); await p.waitForTimeout(80); return true; };
  const run = (f, a) => p.evaluate(f, a), adv = (s) => run((s) => sim.advance(s), s), pads = () => run(() => [...document.querySelectorAll('.pads button')].map((e) => e.textContent).join(' '));
  /** Hold a round button for so many frames. */
  const press = async (label, frames) => { const q = await at('.pads button', label); if (!q) return false; await down(3, ...q); await adv(frames / 60 + 0.001); await up(3); return true; };
  const probs = [];
  const look = async (what) => { const q = await run((what) => {
    const L = [...document.querySelectorAll('.pads button, .hud .prompt, .answers button')].filter((e) => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden').map((e) => ({ n: e.textContent.trim().slice(0, 16), round: getComputedStyle(e).borderRadius === '50%', r: e.getBoundingClientRect() })), bad = [];
    for (const a of L) { if (a.r.width < 40 || a.r.height < 40) bad.push(`${a.n} is small`); if (a.r.left < 0 || a.r.top < 0 || a.r.right > innerWidth + 0.5 || a.r.bottom > innerHeight + 0.5) bad.push(`${a.n} is off screen`); for (const c of L) if (a !== c && a.n < c.n && !(a.round && c.round && Math.hypot(a.r.x - c.r.x, a.r.y - c.r.y) >= a.r.width) && a.r.left < c.r.right - 1 && c.r.left < a.r.right - 1 && a.r.top < c.r.bottom - 1 && c.r.top < a.r.bottom - 1) bad.push(`${a.n} over ${c.n}`); }
    const n = document.querySelector('.ridenote'), r = n && n.offsetParent !== null ? n.getBoundingClientRect() : null;
    if (r && (r.right > innerWidth + 1 || r.left < -1 || n.scrollWidth > n.clientWidth + 1)) bad.push('the note is cut off');
    return bad.length ? `${what}: ${bad.join(', ')}` : '';
  }, what); if (q) probs.push(q); };
  await run(() => { window.P = sim.player; window.S = sim.store.data; window.peek = () => sim.game.act?.peek?.() ?? null; window.settle = (n = 900) => { for (let i = 0; i < n; i++) { sim.advance(1 / 30, 1 / 60); const q = peek(); if (!q || (q.phase === 'aim' && (q.state ?? 'rest') !== 'roll')) return q; } return peek(); }; window.toward = (x, z) => { P.yaw = Math.atan2(P.x - x, P.z - z); P.pitch = 0; }; });
  /** Walk with the left thumb toward a point until the prompt shows. */
  const thumbTo = async (x, z, label) => { const sx = 86, sy = H - 92; await run(([x, z]) => toward(x, z), [x, z]); await down(1, sx, sy); await move(1, sx, sy - 56); for (let i = 0; i < 40; i++) { const l = await run(([x, z]) => { toward(x, z); sim.advance(0.1); return sim.game.prompts.current?.label ?? ''; }, [x, z]); if (l === label) break; } await up(1); await adv(0.2); return run(() => sim.game.prompts.current?.label ?? ''); };

  // Mini golf.
  await run(() => sim.teleport(1243.4, -1539.4, 0)); await adv(0.4);
  let l = await thumbTo(1246.4, -1537.2, 'Take a putter');
  await look('hut'); await tap('.prompt'); await adv(0.2);
  l += `, ${await thumbTo(1246.6, -1533.6, 'Play hole 1')}`;
  await tap('.prompt'); await adv(0.8); await look('hole');
  const k0 = await pads(), y0 = await run(() => P.yaw);
  await down(2, W * 0.75, H * 0.4); for (let i = 1; i <= 5; i++) await move(2, W * 0.75 - i * 8, H * 0.4); await up(2); await adv(0.1);
  const y1 = await run(() => P.yaw);
  await run((y) => { P.yaw = y; }, y0);
  await press('Putt', 36);
  let r = await run(() => settle());
  t.ok(l === 'Take a putter, Play hole 1' && /Putt/.test(k0) && /Leave/.test(k0) && Math.abs(y1 - y0) > 0.1, `golf: walks to the hut and the tee with one thumb, drags to aim (${k0})`);
  t.ok(r?.strokes === 1 && Math.hypot(r.x, r.z) > 1, `golf: holding Putt and letting go plays a stroke of ${Math.hypot(r?.x ?? 0, r?.z ?? 0).toFixed(1)} m`);
  // Both hands: hold the button and look around at the same time.
  { const q = await at('.pads button', 'Putt'); await down(3, ...q); await adv(0.3); const a = await run(() => P.yaw); await down(2, W * 0.7, H * 0.4); await move(2, W * 0.7 - 30, H * 0.4); await adv(0.1); const c = await run(() => P.yaw); await up(2); await adv(0.05); const still = await run(() => peek()?.phase); await up(3); await adv(0.4); t.ok(Math.abs(c - a) > 0.05 && still === 'aim', `golf: a second finger aims while the first one holds the button (${(c - a).toFixed(2)}, ${still})`); }
  await tap('.pads button', 'Leave'); await adv(0.2);
  t.ok(await run(() => !sim.game.act), 'golf: Leave ends it');

  // Driving range.
  await run(() => sim.teleport(1231.2, -1560.5, 0)); await adv(0.5);
  l = await thumbTo(1231.2, -1567, 'Hit ten balls'); await look('bay'); await tap('.prompt'); await adv(0.6); await look('range');
  const k1 = await pads();
  await press('Swing', 63); await adv(0.4); r = await run(() => settle());
  const far = await run(() => peek()?.longest); await tap('.pads button', 'Club'); await adv(0.1); const club = await run(() => peek()?.club);
  t.ok(l === 'Hit ten balls' && far > 190 && r?.left === 9 && club === 'wood', `range: a drive of ${far} yards with the thumb, Club changes the club (${k1})`);
  await tap('.pads button', 'Leave'); await adv(0.2);

  // Bags.
  await run(() => sim.teleport(1803.6, 283.2, -0.9)); await adv(0.5);
  l = await thumbTo(1808.6, 279.4, 'Play bags'); await tap('.prompt'); await adv(0.1); await p.waitForTimeout(260); await look('question');
  const q1 = await tap('.answers button', '1Play a game'); await adv(5); await look('bags');
  const k2 = await pads();
  await press('Throw', 46); await adv(0.3); r = await run(() => settle(200));
  t.ok(l === 'Play bags' && q1 && r?.thrown?.some((x) => x.mine) && /Throw/.test(k2), `bags: asked, answered and thrown with one finger (${k2}); the bag is ${r?.thrown?.[0].at === 'in' ? 'in' : r?.thrown?.[0].on ? 'on the board' : 'on the grass'}`);
  { const lo = await run(() => peek().loft); await down(1, 86, H - 92); await move(1, 86, H - 150); await adv(0.5); await up(1); await adv(0.1); const hi = await run(() => peek().loft); t.ok(hi > lo + 0.05, 'bags: the left thumb raises the arc'); }
  await tap('.pads button', 'Leave'); await adv(0.2);

  // Stones.
  await run(() => sim.teleport(1585.4, -99.3, -1.45)); await adv(0.5);
  const heap = await run(() => { const o = sim.game.sites.live.get('stones:lagoon').root.position; return [o.x, o.z]; });
  l = await thumbTo(...heap, 'Skip a stone'); await tap('.prompt'); await adv(0.8); await look('stones');
  await down(1, 86, H - 92); await move(1, 86, H - 36); await adv(0.35); await up(1);
  // One throw in ten sinks at once, as real ones do: whoever throws all out has a wobbly stone. Three such in a row would be a fault.
  const skips = [];
  for (let k = 0; k < 3 && !skips.some((n) => n >= 1); k++) { await press('Throw', 62); r = await run(() => { for (let i = 0; i < 400 && peek().phase !== 'end'; i++) sim.advance(1 / 30); const q = { ...peek() }; for (let i = 0; i < 60 && peek().phase !== 'aim'; i++) sim.advance(1 / 30); return q; }); skips.push(r?.hops); }
  t.ok(l === 'Skip a stone' && skips.some((n) => n >= 1) && r.lean < 0.6, `stones: ${skips.join(', then ')} skips with two thumbs`);
  await tap('.pads button', 'Leave'); await adv(0.2);
  t.ok(await run(() => !sim.game.act) && !probs.length, `buttons are big enough, on screen and apart in all four${probs.length ? `:\n     ${probs.join('\n     ')}` : ''}`);

  // A gamepad: A swings, X leaves, the stick aims.
  r = await run(async () => {
    const pad = { mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) }, set = (i, v) => { pad.buttons[i].pressed = v; }, out = {};
    navigator.getGamepads = () => [pad];
    await sim.teleport(1257.7, -1527.7, -1.9); sim.advance(0.5); out.label = sim.game.prompts.current?.label;
    set(2, true); sim.advance(0.1); set(2, false); sim.advance(0.6); out.act = sim.game.act?.title;
    const y = P.yaw; pad.axes[0] = 0.8; sim.advance(0.6); pad.axes[0] = 0; out.turn = P.yaw - y; P.yaw = y;
    set(0, true); sim.advance(0.5); set(0, false); out.n = settle()?.strokes;
    set(2, true); sim.advance(0.1); set(2, false); sim.advance(0.1); out.left = !sim.game.act; navigator.getGamepads = () => []; sim.advance(0.1);
    return out;
  });
  t.ok(r.label === 'Play hole 2' && /Hole 2/.test(r.act) && r.turn < -0.05 && r.n === 1 && r.left, `gamepad: starts a hole, aims with the stick, putts and leaves (${r.act})`);

  t.end(errs);
  await b.close();
})();
