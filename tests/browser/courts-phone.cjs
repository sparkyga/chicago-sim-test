// Both court games with real touch events on an emulated iPhone, upright and on its side.
const { devices } = require('playwright');
const { open, suite } = require('./lib.cjs');

(async () => {
  const t = suite('courts-phone'), all = [];
  for (const [side, name] of [['upright', 'iPhone 14 Pro'], ['sideways', 'iPhone 14 Pro landscape']]) {
    const { defaultBrowserType, ...device } = devices[name];
    const { b, p, errs, ctx } = await open({ device: { ...device, deviceScaleFactor: 1 }, settings: { viewRadius: 320, renderScale: 0.6, shadows: false }, save: { tutorial: true, xp: 400 } });
    const cdp = await ctx.newCDPSession(p), H = p.viewportSize().height, on = new Map();
    const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...on.entries()].map(([id, [x, y]]) => ({ id, x, y })) });
    const down = async (id, x, y) => { on.set(id, [x, y]); await send('touchStart'); }, move = async (id, x, y) => { on.set(id, [x, y]); await send('touchMove'); }, up = async (id) => { on.delete(id); await send('touchEnd'); };
    const run = (f, a) => p.evaluate(f, a), adv = (s) => run((s) => sim.advance(s), s);
    const at = (sel, text) => run(([s, tx]) => { const e = [...document.querySelectorAll(s)].find((q) => q.offsetParent !== null && (!tx || q.textContent.trim() === tx)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width, r.height, r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5]; }, [sel, text]);
    const tap = async (sel, text) => { const q = await at(sel, text); if (!q) return false; await down(9, q[0], q[1]); await up(9); await p.waitForTimeout(80); return true; };
    /** Buttons on screen, large enough and apart from each other; empty when all is well. */
    const layout = () => run(() => {
      const L = [...document.querySelectorAll('.pads button, .topkeys button, .hud .prompt')].filter((e) => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden').map((e) => [e.textContent.trim(), e.getBoundingClientRect()]), bad = [];
      for (const [n, r] of L) { if (r.width < 40 || r.height < 40) bad.push(`${n} is small`); if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push(`${n} is off screen`); for (const [m, q] of L) if (n < m && r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) bad.push(`${n} overlaps ${m}`); }
      return bad.join(', ');
    });
    await run(async () => {
      window.P = sim.player;
      window.stand = (x, z, yaw = 0) => { P.x = x; P.z = z; P.y = sim.world.floor(x, z, P.y + 2).y; P.vx = P.vy = P.vz = 0; P.yaw = yaw; };
      window.find = (k) => { for (const [id, s] of sim.game.sites.live) if (id.startsWith('courts')) for (const m of s.root.children) if (m.userData[k]) return m.userData; };
      await sim.teleport(1651.6, 447.9, 0); sim.advance(0.3); sim.hud.tick(20);
      window.H = find('hoops').hoops; window.Y = find('hoops').yard; window.B = Y.balls[0];
      stand(B.x + 0.7, B.z + 0.6, 0.4); sim.advance(0.3);
    });

    // Basketball: the prompt, the stick, and a long press on Shoot.
    const sx = 86, sy = H - 92, label = await run(() => document.querySelector('.prompt')?.textContent);
    await tap('.prompt'); await adv(0.6);
    let r = await run(() => ({ act: sim.game.act?.title, note: sim.game.act?.note, x: P.x, z: P.z }));
    const bad = [await layout()];
    t.ok(/Pick up the ball/.test(label) && r.act === 'Shooting hoops' && /Shoot/.test(r.note), `${side}: a tap picks up the ball ("${r.note}")`);
    await down(1, sx, sy); await move(1, sx, sy - 56); await adv(1);
    const far = await run(([x, z]) => Math.hypot(P.x - x, P.z - z), [r.x, r.z]);
    await up(1); await adv(0.4);
    t.ok(far > 2.4 && (await run(() => H.state === 'hands' && Math.hypot(B.x - P.x, B.z - P.z) < 1)), `${side}: the left thumb walks ${far.toFixed(1)} m with it`);
    await run(() => { const h = Y.courts[0].hoops[1]; stand(h.x + h.dx * 4.2, h.z + h.dz * 4.2, Math.atan2(h.dx, h.dz)); sim.advance(0.2); });
    r = await run(() => {
      window.inPicture = () => { const C = sim.stage.camera; C.updateMatrixWorld(); const h = Y.courts[0].hoops[1], q = (x, y, z) => { const v = C.position.clone().set(x, y, z).project(C); return [v.x * C.aspect, v.y]; }, b = q(B.x, B.y, B.z), r = q(h.x, h.y, h.z), d = Math.hypot(B.x - C.position.x, B.y - C.position.y, B.z - C.position.z), size = 0.12 / d / Math.tan((C.fov * Math.PI) / 360); return { ball: b, on: Math.abs(b[0]) < C.aspect - size * 0.5 && Math.abs(b[1]) < 1 - size * 0.3, clear: Math.hypot(b[0] - r[0], b[1] - r[1]) - size }; };
      P.pitch = 0.25; sim.advance(0.2); let seen = 0; for (let i = 0; i < 60; i++) { sim.advance(1 / 60); if (inPicture().on) seen++; }
      sim.input.set('Space', true); sim.advance(0.68); const top = inPicture(), arms = H.arms.mesh.visible; sim.advance(0.8); sim.input.set('Space', false); sim.advance(0.2); P.pitch = 0; // held too long, it comes down again
      return { seen, top: top.on, clear: +top.clear.toFixed(2), arms };
    });
    t.ok(r.seen >= 18 && r.top && r.clear > 0.05 && r.arms, `${side}: the ball and the hands show, and the ring stays clear of them ${JSON.stringify(r)}`);
    let made = 0;
    for (let i = 0; i < 2; i++) {
      const s = await at('.pads button', 'Shoot');
      await down(3, s[0], s[1]); await adv(0.735); await up(3); await adv(1.7);
      made += await run(() => (H.run ? 1 : 0));
      await run(() => { for (let k = 0; k < 200 && H.state !== 'hands'; k++) { if (k > 60) stand(B.x, B.z); sim.advance(1 / 30); } const h = Y.courts[0].hoops[1]; stand(h.x + h.dx * 4.2, h.z + h.dz * 4.2, Math.atan2(h.dx, h.dz)); sim.advance(0.3); });
    }
    t.ok(made > 0, `${side}: holding Shoot and letting go at the top scores ${made} of 2`);
    await tap('.pads button', 'Put down'); await adv(0.6);
    t.ok(await run(() => !sim.game.act && !H.arms.mesh.parent && sim.game.avatar.hidden === 'own'), `${side}: Put down gives the hands back`);

    // Tennis: the stick, a big button that is held and let go, and a second one for soft strokes.
    await run(async () => { window.HM = await import('/tests/sim/rackets.mjs'); window.court = (id) => { for (const [k, s] of sim.game.sites.live) if (k.startsWith(id)) for (const m of s.root.children) if (m.userData.tennis && m.userData.court.kind === 'tennis') return m.userData; }; await sim.teleport(466, -28, 0); sim.advance(0.4); window.T = court('courts').tennis; window.Y = court('courts').court; const c = Y.mate.spot, [x, z] = c.world(-1.4, c.side * 5.6); stand(x, z, 0.3); sim.advance(0.4); });
    await tap('.prompt'); await adv(2.8);
    bad.push(await layout());
    r = await run(() => ({ act: sim.game.act?.title, keys: [...document.querySelectorAll('.pads button')].map((e) => e.textContent.trim()), note: sim.game.act?.note, seen: (() => { const C = sim.stage.camera; C.updateMatrixWorld(); const q = sim.game.avatar.root.position.clone().project(C); return Math.abs(q.x) < 0.7 && Math.abs(q.y) < 0.95; })() }));
    t.ok(r.act === 'Tennis' && r.keys.includes('Serve') && r.keys.includes('Stop') && !r.keys.includes('Jump') && r.seen, `${side}: racket in hand, buttons ${r.keys.join(', ')} ("${r.note}")`);
    // Until the ball comes, to where it can be hit, and then until the rings have `left` seconds to go.
    const come = async (left) => {
      const w = await run(() => { const q = T.rally; for (let s = 0; s < 240 && q.phase === 'live' && q.turn !== 1; s++) sim.advance(1 / 60); if (q.phase !== 'live') return null; const p = new HM.Hand({ ...HM.PEOPLE['very good'], aim: 0, load: 0 }, Math.random).read(q); return p ? [p.x - q.near.x, p.z - q.near.z, q.cue?.left ?? 1] : null; });
      if (!w) return false;
      const d = Math.hypot(w[0], w[1]);
      if (d > 0.25) { await down(1, sx, sy); await move(1, sx + (w[1] / d) * 56, sy - (w[0] / d) * 56); await adv(Math.max(0.05, Math.min(w[2] - left - 0.1, d / 5))); await up(1); }
      const wait = await run((left) => (T.rally.cue?.left ?? 0) - left, left);
      if (wait > 0) await adv(wait);
      return true;
    };
    let best = 0;
    for (let k = 0; k < 4 && best < 6; k++) {
      await tap('.pads button', 'Serve'); await adv(0.8);
      for (let i = 0; i < 9 && (await come(0)); i++) { await tap('.pads button', 'Swing'); await adv(0.3); }
      best = Math.max(best, await run(() => Math.max(T.rally.n, sim.store.data.best.tennis ?? 0)));
      await run(() => { for (let s = 0; s < 400 && T.rally.phase === 'live'; s++) sim.advance(1 / 60); sim.advance(0.6); });
    }
    t.ok(best >= 5, `${side}: a rally of ${best} with thumb stick and button`);
    // Held, with the other thumb to the right: it is sent to the right.
    let sent = null;
    for (let k = 0; k < 5 && !sent; k++) {
      await tap('.pads button', 'Serve'); await adv(0.8);
      if (!(await come(0.36))) continue;
      const s = await at('.pads button', 'Swing'); await down(3, s[0], s[1]); await adv(0.05); await down(1, sx, sy); await move(1, sx + 56, sy);
      await adv(Math.max(0.05, await run(() => T.rally.cue?.left ?? 0.3))); const n = await run(() => T.rally.n), aim = await run(() => T.rally.aim()?.[1] ?? 0); await up(3); await up(1); await adv(0.3);
      sent = await run(([n, aim]) => { const q = T.rally; return q.n > n && q.path.net === null ? { aim, z: q.path.at(q.path.bounce(1)).z, load: +(q.near.stroke?.load ?? 0).toFixed(2) } : null; }, [n, aim]);
      await run(() => { for (let s = 0; s < 400 && T.rally.phase === 'live'; s++) sim.advance(1 / 60); sim.advance(0.6); });
    }
    t.ok(sent && sent.aim > 2 && sent.z > 0.8 && sent.load > 0.4, `${side}: held with the stick to the right, the ball goes there ${JSON.stringify(sent)}`);
    bad.push(await layout());
    await adv(0.4); /* right after a rally the button does nothing on purpose */ await tap('.pads button', 'Stop'); await adv(0.5);
    t.ok(await run(() => !sim.game.act && sim.stage.camera.near === 0.12 && [...document.querySelectorAll('.pads button')].some((e) => e.textContent.trim() === 'Jump')), `${side}: Stop goes back to walking (${await run(() => JSON.stringify([sim.game.act?.title, sim.stage.camera.near, [...document.querySelectorAll('.pads button')].map((e) => e.textContent.trim()).join()]))})`);
    // A regular: the question with its answers, the card at the end, and its two buttons.
    r = await run(async () => { const h = sim.game.locals.list.find((l) => l.id === 'irene'); await sim.teleport(h.x, h.z, 0); sim.advance(1.4); window.T = court('courts:29').tennis; window.Y = court('courts:29').court; const c = Y.mate.spot, [x, z] = c.world(1.1, c.side * (c.w + 0.3)); stand(x, z, 0); sim.advance(0.4); return document.querySelector('.prompt')?.textContent; });
    await tap('.prompt'); await adv(0.1);
    const answers = await run(() => [...document.querySelectorAll('.ask .answers button')].filter((e) => e.offsetParent).map((e) => { const q = e.getBoundingClientRect(); return [e.textContent, q.height >= 38 && q.left >= 0 && q.right <= innerWidth && q.bottom <= innerHeight]; }));
    const points = await at('.ask .answers button:nth-child(2)'); if (points) { await down(9, points[0], points[1]); await up(9); await p.waitForTimeout(80); }
    await adv(3.6);
    const now = await run(() => ({ act: sim.game.act?.title, mode: T.rally.mode, keys: [...document.querySelectorAll('.pads button')].map((e) => e.textContent.trim()).join() }));
    t.ok(/Irene/.test(r) && answers.length === 3 && answers.every((q) => q[1]) && now.act === 'Tennis' && now.mode === 'points', `${side}: "${r}", then ${answers.map((q) => q[0]).join(' / ')}, buttons ${now.keys}`);
    bad.push(await layout());
    await run(() => { const q = T.rally; q.pts = [6, 3]; q.phase = 'live'; q.n = 9; q.turn = -1; q.end('wide', 1); sim.advance(1.4); });
    const end = await run(() => { const c = document.querySelector('.result:not([hidden])'), q = c?.textContent.includes('7 : 3') ? c.getBoundingClientRect() : null, pads = [...document.querySelectorAll('.pads button')].filter((e) => e.offsetParent).map((e) => [e.textContent.trim(), e.getBoundingClientRect()]); return { keys: pads.map((b) => b[0]).join(), inside: !!q && q.left >= -1 && q.right <= innerWidth + 1 && q.top >= -1 && q.bottom <= innerHeight + 1, over: q ? pads.filter(([, b]) => b.left < q.right - 1 && q.left < b.right - 1 && b.top < q.bottom - 1 && q.top < b.bottom - 1).map((b) => b[0]).join() : 'no card' }; });
    t.ok(/Again/.test(end.keys) && /Leave/.test(end.keys) && end.inside && !end.over, `${side}: the card after a game fits and leaves its buttons free ${JSON.stringify(end)}`);
    bad.push(await layout());
    await tap('.pads button', 'Leave'); await adv(0.5);
    t.ok(await run(() => !sim.game.act), `${side}: Leave ends it`);
    t.ok(!bad.filter(Boolean).length, `${side}: the buttons are large enough and clear of each other ${bad.filter(Boolean).join('; ')}`);
    all.push(...errs);
    await b.close();
  }
  t.end(all);
})();
