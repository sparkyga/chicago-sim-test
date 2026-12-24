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
  await run(() => { window.P = sim.player; window.S = sim.store.data; window.peek = () => sim.game.act?.peek?.() ?? null; window.settle = (n = 900) => { for (let i = 0; i < n; i++) { sim.advance(1 / 30, 1 / 60); const q = peek(); if (!q || q.phase === 'card' || (q.phase === 'aim' && (q.state ?? 'rest') !== 'roll')) return q; } return peek(); }; window.toward = (x, z) => { P.yaw = Math.atan2(P.x - x, P.z - z); P.pitch = 0; }; });
  /** Walk with the left thumb toward a point until the prompt shows. */
  const thumbTo = async (x, z, label) => { const sx = 86, sy = H - 92; await run(([x, z]) => toward(x, z), [x, z]); await down(1, sx, sy); await move(1, sx, sy - 56); for (let i = 0; i < 40; i++) { const l = await run(([x, z]) => { toward(x, z); sim.advance(0.1); return sim.game.prompts.current?.label ?? ''; }, [x, z]); if (l === label) break; } await up(1); await adv(0.2); return run(() => sim.game.prompts.current?.label ?? ''); };

  // Mini golf.
  await run(() => sim.teleport(1243.4, -1539.4, 0)); await adv(0.4);
  let l = await thumbTo(1246.4, -1537.2, 'Take a putter');
  await look('hut'); await tap('.prompt'); await adv(0.2);
  l += `, ${await thumbTo(1246.6, -1533.6, 'Play hole 1')}`;
  await tap('.prompt'); await adv(0.8); await look('the look at a hole');
  const skip = await tap('.pads button', 'Skip'); await adv(0.3); await look('hole');
  const k0 = await pads(), y0 = await run(() => P.yaw);
  await down(2, W * 0.75, H * 0.4); for (let i = 1; i <= 5; i++) await move(2, W * 0.75 - i * 8, H * 0.4); await up(2); await adv(0.1);
  const y1 = await run(() => P.yaw);
  await run((y) => { P.yaw = y; }, y0);
  await press('Putt', 36);
  let r = await run(() => settle());
  t.ok(l === 'Take a putter, Play hole 1' && skip && /Putt/.test(k0) && /Leave/.test(k0) && Math.abs(y1 - y0) > 0.1, `golf: walks to the hut and the tee with one thumb, drags to aim (${k0})`);
  t.ok(r?.strokes === 1 && Math.hypot(r.x, r.z) > 1, `golf: holding Putt and letting go plays a stroke of ${Math.hypot(r?.x ?? 0, r?.z ?? 0).toFixed(1)} m`);
  // Both hands: hold the button and look around at the same time.
  { const q = await at('.pads button', 'Putt'); await down(3, ...q); await adv(0.3); const a = await run(() => P.yaw); await down(2, W * 0.7, H * 0.4); await move(2, W * 0.7 - 30, H * 0.4); await adv(0.1); const c = await run(() => P.yaw); await up(2); await adv(0.05); const still = await run(() => peek()?.phase); await up(3); await adv(0.4); t.ok(Math.abs(c - a) > 0.05 && still === 'aim', `golf: a second finger aims while the first one holds the button (${(c - a).toFixed(2)}, ${still})`); }
  // To the card and on to the next tee, all with one button.
  r = await run(() => { let n = 0; while (peek() && peek().phase !== 'card' && n++ < 8) { settle(); if (peek()?.phase === 'card') break; sim.input.set('Space', true); sim.advance(0.35); sim.input.set('Space', false); sim.advance(0.4); settle(); } return peek()?.phase; }); await adv(0.8); await look('golf, the card');
  const k9 = await pads(), sheet = await run(() => { const c = document.querySelector('.result').getBoundingClientRect(), hits = [...document.querySelectorAll('.pads button')].filter((e) => { const q = e.getBoundingClientRect(); return e.offsetParent !== null && q.left < c.right && c.left < q.right && q.top < c.bottom && c.top < q.bottom; }).map((e) => e.textContent); return { on: c.left >= 0 && c.right <= innerWidth && c.top >= 0 && c.bottom <= innerHeight, hits, boxes: document.querySelectorAll('.result .boxes b').length }; });
  const nextTee = await tap('.pads button', 'Hole 2'); await adv(0.2); const two = await run(() => peek()?.hole);
  t.ok(r === 'card' && sheet.on && !sheet.hits.length && sheet.boxes === 9 && nextTee && two === 2, `golf: the card with nine boxes leaves the buttons free (${k9}), "Hole 2" goes on${sheet.hits.length ? `; under it: ${sheet.hits}` : ''}`);
  await tap('.pads button', 'Leave'); await adv(0.3);
  t.ok(await run(() => !sim.game.act), 'golf: Leave ends it');

  // Driving range.
  await run(() => sim.teleport(1231.2, -1560.5, 0)); await adv(0.5);
  l = await thumbTo(1231.2, -1567, 'Long drive, five balls'); await look('bay'); await tap('.prompt'); await adv(0.6); await look('range');
  const k1 = await pads();
  await press('Swing', 57); await adv(0.34 - 1 / 60); await press('Swing', 1); await adv(0.2); const swung = await run(() => ({ e: peek()?.e, phase: peek()?.phase })); await adv(2.2); await look('range, the flight'); r = await run(() => { for (let i = 0; i < 300 && peek().phase !== 'aim'; i++) sim.advance(1 / 30, 1 / 60); return peek(); });
  t.ok(l === 'Long drive, five balls' && r?.longest > 200 && r.left === 4 && Math.abs(swung.e) < 0.03, `range: a drive of ${r?.longest} yards with the thumb, the tap is ${Math.round((swung.e ?? 9) * 1000)} thousandths off (${k1})`);
  await tap('.pads button', 'Leave'); await adv(0.2);

  // Ten balls at the flags on the upper tier: the left thumb changes the club, the buttons are the same.
  await run(async () => { const R = (await import(new URL('/src/landmarks/lawn/range.ts', location.href).href)).RANGE, b = R.bays[12], [x, z] = R.out(b, -1.6, -0.3); await sim.teleport(x, z, 0); P.y = R.deck + 0.05; }); await adv(0.6);
  l = await run(() => sim.game.prompts.current?.label ?? ''); await tap('.prompt'); await adv(0.6); await look('flags');
  const club0 = await run(() => peek()?.club); await down(1, 86, H - 92); await move(1, 86, H - 150); await adv(0.12); await up(1); await adv(0.1); const club1 = await run(() => peek()?.club);
  await press('Swing', 40); await adv(0.34 - 1 / 60); await press('Swing', 1); await adv(2.5); await look('flags, the flight'); r = await run(() => { for (let i = 0; i < 300 && peek().phase !== 'aim'; i++) sim.advance(1 / 30, 1 / 60); return peek(); });
  t.ok(l === 'Ten balls at the flags' && club0 && club1 !== club0 && r?.left === 9, `flags: the left thumb changes the club from ${club0} to ${club1}, a ball is hit with the thumb`);
  await tap('.pads button', 'Leave'); await adv(0.2);

  // Bags: the board from above stands where the clock was and leaves the buttons free.
  const lane = await run(async () => { const L = await import(new URL('/src/landmarks/lawn/lanes.ts', location.href).href), l = L.LANES[0]; await sim.teleport(...L.at(l, -5.6, 4), 0); return L.at(l, -5.6, 1.2); }); await adv(0.5);
  l = await thumbTo(...lane, 'Play bags with Ray'); await tap('.prompt'); await adv(0.1); await p.waitForTimeout(260); await look('question');
  const q1 = await tap('.answers button', '1Play a game'); await adv(0.3); await run(() => settle()); await look('bags');
  const k2 = await pads(), over = await run(() => { const s = document.querySelector('.sight canvas').getBoundingClientRect(), hit = (e) => { const r = e.getBoundingClientRect(); return e.offsetParent !== null && r.width > 0 && r.left < s.right && s.left < r.right && r.top < s.bottom && s.top < r.bottom; }; return { on: s.width > 90 && s.right <= innerWidth && s.bottom < innerHeight, hits: [...document.querySelectorAll('.pads button, .live, .ride, .stick')].filter(hit).map((e) => e.className || e.textContent) }; });
  await press('Throw', 56); r = await run(() => { for (let i = 0; i < 90 && !peek().thrown.length; i++) sim.advance(1 / 60); const w = peek().thrown.length; sim.advance(1.4); return { w, first: peek().thrown[0], shot: peek().shot }; });
  t.ok(l === 'Play bags with Ray' && q1 && r.w >= 1 && r.first.mine && /Throw/.test(k2), `bags: asked, answered and thrown with one finger (${k2}); the bag is ${r.first?.at === 'in' ? 'in' : r.first?.on ? 'on the board' : 'on the grass'}`);
  t.ok(over.on && !over.hits.length, `bags: the board from above covers nothing${over.hits.length ? `, but ${over.hits}` : ''}`);
  await run(() => settle()); await down(1, 86, H - 92); await move(1, 86, H - 150); await adv(0.3); await up(1); await adv(0.1);
  t.ok(r.shot === 'slide' && (await run(() => peek().shot)) === 'air', 'bags: the left thumb changes the shot');
  await tap('.pads button', 'Leave'); await adv(0.2);

  // Stones.
  const heap = await run(async () => { const L = await import(new URL('/src/landmarks/lawn/piles.ts', location.href).href), q = L.PILES.find((e) => e.id === 'lagoon'); await sim.teleport(...L.at(q, -5, 1), q.a - Math.PI / 2); return L.heap(q); }); await adv(0.5);
  l = await thumbTo(...heap, 'Skip a stone'); await tap('.prompt'); await adv(0.8); await look('stones'); await run(() => settle());
  const k3 = await pads(); await tap('.pads button', 'Another stone'); await adv(0.1); const swaps = await run(() => peek().swaps); await run(() => settle());
  await down(1, 86, H - 92); await move(1, 86, H - 36); await adv(0.29); await up(1); await adv(0.1);
  const lean = await run(() => peek().lean); await press('Throw', 48); await adv(0.18); await press('Throw', 1);
  r = await run(() => { for (let i = 0; i < 400 && peek().phase !== 'end'; i++) sim.advance(1 / 30); return peek(); }); await look('stones, the end');
  t.ok(l === 'Skip a stone' && lean < 0.45 && lean > 0.3 && r?.hops >= 3 && r.spin > 0.4, `stones: ${r?.hops} skips with two thumbs and a tap for the flick (${k3})`);
  t.ok(/Another stone/.test(k3) && swaps === 2, 'stones: a button of its own for another stone');
  await tap('.pads button', 'Leave'); await adv(0.2);
  t.ok(await run(() => !sim.game.act) && !probs.length, `buttons are big enough, on screen and apart in all four${probs.length ? `:\n     ${probs.join('\n     ')}` : ''}`);

  // A gamepad: A swings, X leaves, the stick aims.
  r = await run(async () => {
    const pad = { mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) }, set = (i, v) => { pad.buttons[i].pressed = v; }, out = {};
    navigator.getGamepads = () => [pad];
    await sim.teleport(1257.7, -1527.7, -1.9); sim.advance(0.5); out.label = sim.game.prompts.current?.label;
    set(2, true); sim.advance(0.1); set(2, false); sim.advance(0.6); out.act = sim.game.act?.title; if (peek()?.phase === 'look') { set(0, true); sim.advance(0.05); set(0, false); sim.advance(0.1); }
    const y = P.yaw; pad.axes[0] = 0.8; sim.advance(0.6); pad.axes[0] = 0; out.turn = P.yaw - y; P.yaw = y;
    set(0, true); sim.advance(0.5); set(0, false); out.n = settle()?.strokes;
    set(2, true); sim.advance(0.1); set(2, false); sim.advance(0.1); out.left = !sim.game.act; navigator.getGamepads = () => []; sim.advance(0.1);
    return out;
  });
  t.ok(r.label === 'Play hole 2' && /Hole 2/.test(r.act) && r.turn < -0.05 && r.n === 1 && r.left, `gamepad: starts a hole, aims with the stick, putts and leaves (${r.act})`);

  // Ten balls at the flags with the pad: A swings back and taps, the left stick aims and changes the club, X leaves.
  r = await run(async () => {
    const pad = { mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) }, set = (i, v) => { pad.buttons[i].pressed = v; }, stick = (x, y, s) => { pad.axes[0] = x; pad.axes[1] = y; sim.advance(s, 1 / 60); pad.axes[0] = pad.axes[1] = 0; sim.advance(1 / 60); }, out = {};
    navigator.getGamepads = () => [pad];
    const R = (await import(new URL('/src/landmarks/lawn/range.ts', location.href).href)).RANGE, b = R.bays[14], [x, z] = R.out(b, -1.6, -0.3);
    await sim.teleport(x, z, 0); P.y = R.deck + 0.05; sim.advance(0.6); out.label = sim.game.prompts.current?.label; set(2, true); sim.advance(0.1); set(2, false); sim.advance(0.6); out.game = peek()?.game;
    const c0 = peek().club; stick(0, -0.9, 0.1); out.club = [c0, peek().club]; const y = P.yaw; stick(0.8, 0, 0.5); out.turn = P.yaw - y; P.yaw = y;
    set(0, true); sim.advance(0.7, 1 / 60); set(0, false); sim.advance(20 / 60, 1 / 60); set(0, true); sim.advance(1 / 60, 1 / 60); set(0, false); sim.advance(0.2); out.e = peek().e; out.phase = peek().phase; for (let i = 0; i < 400 && peek().phase !== 'aim'; i++) sim.advance(1 / 30, 1 / 60); out.left = peek().left;
    set(2, true); sim.advance(0.1); set(2, false); sim.advance(0.3); out.gone = !sim.game.act; navigator.getGamepads = () => []; sim.advance(0.1); return out;
  });
  t.ok(r.game === 'pins' && r.club[0] !== r.club[1] && r.turn < -0.02 && r.phase === 'fly' && Math.abs(r.e) < 0.04 && r.left === 9 && r.gone, `gamepad: flags, the stick aims and changes ${r.club?.join(' to ')}, A swings and taps ${Math.round((r.e ?? 9) * 1000)} thousandths off, X leaves${r.gone && r.left === 9 ? '' : JSON.stringify(r)}`);

  // The same pad with bags and stones: A throws and flicks, B takes other bags or another stone, X leaves, Y is the view, the left stick aims and leans.
  r = await run(async () => {
    const pad = { mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) }, set = (i, v) => { pad.buttons[i].pressed = v; }, hit = (i) => { set(i, true); sim.advance(1 / 60); set(i, false); sim.advance(1 / 60); }, stick = (x, y, s) => { pad.axes[0] = x; pad.axes[1] = y; sim.advance(s); pad.axes[0] = pad.axes[1] = 0; sim.advance(1 / 60); }, out = {}, wait = () => new Promise((q) => setTimeout(q, 20));
    navigator.getGamepads = () => [pad];
    const L = await import(new URL('/src/landmarks/lawn/lanes.ts', location.href).href), Q = await import(new URL('/src/landmarks/lawn/piles.ts', location.href).href), lane = L.LANES[0], pile = Q.PILES.find((e) => e.id === 'lagoon');
    S.counts[`bags:won:${lane.id}`] = 1; // somebody's bags to change to
    await sim.teleport(...L.at(lane, -5.6, 1.2), 0); sim.advance(0.5); hit(2); await wait(); out.ask = !document.querySelector('.ask').hidden; hit(0); await wait(); if (!sim.game.act) { sim.tap?.('Digit1'); } if (!sim.game.act) { sim.input.set('Digit1', true); sim.advance(1 / 60); sim.input.set('Digit1', false); await wait(); }
    settle(); const a0 = peek().aim; stick(0.9, 0, 0.6); out.aim = peek().aim - a0; stick(0, -0.9, 0.2); out.shot = peek().shot; stick(0, 0.9, 0.2); out.back = peek().shot; const set0 = S.counts['bags:set'] ?? 0; hit(1); out.bags = (S.counts['bags:set'] ?? 0) !== set0;
    set(0, true); sim.advance(0.93); set(0, false); for (let i = 0; i < 60 && !peek().thrown.length; i++) sim.advance(1 / 60); out.thrown = peek().thrown.length; hit(2); sim.advance(0.2); out.left = !sim.game.act;
    await sim.teleport(...Q.heap(pile), pile.a - Math.PI / 2); sim.advance(0.5); hit(2); sim.advance(0.2); out.stones = sim.game.act?.title; settle(); const y = P.yaw; stick(0.9, 0, 0.6); out.turn = P.yaw - y; P.yaw = y; const l0 = peek().lean; stick(0, 0.9, 0.25); out.lean = peek().lean - l0; hit(1); sim.advance(0.1); out.swaps = peek().swaps; settle();
    set(0, true); sim.advance(0.8); set(0, false); sim.advance(0.2); hit(0); out.spin = peek().spin; const e0 = sim.stage.camera.position.y; for (let i = 0; i < 300 && peek().phase !== 'end'; i++) sim.advance(1 / 30); out.hops = peek().hops; settle(); hit(3); sim.advance(0.4); out.view = Math.abs(sim.stage.camera.position.y - e0) > 0.1; hit(2); sim.advance(0.2); out.gone = !sim.game.act;
    navigator.getGamepads = () => []; sim.advance(0.1); return out;
  });
  t.ok(r.ask && r.aim > 0.03 && r.shot === 'air' && r.back === 'slide' && r.bags && r.thrown >= 1 && r.left, `gamepad: bags, the stick aims and changes the shot, B takes other bags, A throws, X leaves${r.left && r.bags ? '' : JSON.stringify(r)}`);
  t.ok(r.stones === 'Skipping stones' && r.turn < -0.03 && r.lean < -0.05 && r.swaps === 2 && r.spin > 0.5 && r.hops > 2 && r.gone, `gamepad: stones, ${r.hops} skips with a flick of the A button${r.gone && r.spin > 0.5 ? '' : JSON.stringify(r)}`);

  t.end(errs);
  await b.close();
})();
