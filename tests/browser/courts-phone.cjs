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

    // Tennis: stick and one button.
    await run(async () => { await sim.teleport(466, -28, 0); sim.advance(0.4); window.T = find('tennis').tennis; window.Y = find('tennis').court; const c = Y.mate.spot, [x, z] = c.world(-1.4, c.side * 5.6); stand(x, z, 0.3); sim.advance(0.4); });
    await tap('.prompt'); await adv(2.6);
    bad.push(await layout());
    r = await run(() => ({ act: sim.game.act?.title, keys: [...document.querySelectorAll('.pads button')].map((e) => e.textContent.trim()), note: sim.game.act?.note, seen: (() => { const C = sim.stage.camera; C.updateMatrixWorld(); const q = sim.game.avatar.root.position.clone().project(C); return Math.abs(q.x) < 0.7 && Math.abs(q.y) < 0.95; })() }));
    t.ok(r.act === 'Tennis' && r.keys.includes('Serve') && r.keys.includes('Stop') && !r.keys.includes('Jump') && r.seen, `${side}: racket in hand, buttons ${r.keys.join(', ')} ("${r.note}")`);
    let best = 0;
    for (let k = 0; k < 4 && best < 6; k++) {
      await tap('.pads button', 'Serve'); await adv(0.7);
      for (let i = 0; i < 9; i++) {
        const w = await run(() => { const q = T.rally; for (let s = 0; s < 240 && q.phase === 'live' && q.turn !== 1; s++) sim.advance(1 / 60); if (q.phase !== 'live') return null; const m = q.near, due = q.path.when(m.x + 0.35); if (due === null) return null; const b = q.path.at(due); return [due - 0.13 - q.t, b.z - (b.z > m.z ? 1 : -1) * 0.75 - m.z]; });
        if (!w) break;
        if (Math.abs(w[1]) > 0.25) { await down(1, sx, sy); await move(1, sx + Math.sign(w[1]) * 56, sy); await adv(Math.max(0.05, Math.min(w[0] - 0.12, Math.abs(w[1]) / 5))); await up(1); }
        const left = await run(() => { const q = T.rally, d = q.path.when(q.near.x + 0.35); return d === null ? 0 : d - 0.13 - q.t; });
        if (left > 0) await adv(left);
        await tap('.pads button', 'Swing'); await adv(0.3);
      }
      best = Math.max(best, await run(() => Math.max(T.rally.n, sim.store.data.best.tennis ?? 0)));
      await run(() => { for (let s = 0; s < 400 && T.rally.phase === 'live'; s++) sim.advance(1 / 60); sim.advance(0.6); });
    }
    t.ok(best >= 5, `${side}: a rally of ${best} with thumb stick and button`);
    await tap('.pads button', 'Stop'); await adv(0.5);
    t.ok(await run(() => !sim.game.act && sim.stage.camera.near === 0.12 && [...document.querySelectorAll('.pads button')].some((e) => e.textContent.trim() === 'Jump')), `${side}: Stop goes back to walking`);
    t.ok(!bad.filter(Boolean).length, `${side}: the buttons are large enough and clear of each other ${bad.filter(Boolean).join('; ')}`);
    all.push(...errs);
    await b.close();
  }
  t.end(all);
})();
