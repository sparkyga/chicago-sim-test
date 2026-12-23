// The hunt and the jobs without a keyboard: with fingers on a phone, then with a gamepad.
const { devices } = require('playwright');
const { open, suite } = require('./lib.cjs');
const { bot } = require('../tools/bot.cjs');

(async () => {
  const t = suite('hands'), all = [], { defaultBrowserType, ...device } = devices['iPhone 14 Pro'];

  // ---- Fingers.
  {
    const { b, p, errs, ctx } = await open({ device: { ...device, deviceScaleFactor: 1 }, settings: { viewRadius: 260, renderScale: 0.6, shadows: false }, save: { tutorial: true } });
    await bot(p);
    const cdp = await ctx.newCDPSession(p), on = new Map(), send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...on.entries()].map(([id, [x, y]]) => ({ id, x, y })) });
    const down = async (id, q) => { on.set(id, q); await send('touchStart'); }, up = async (id) => { on.delete(id); await send('touchEnd'); }, run = (f, a) => p.evaluate(f, a), adv = (s) => run((s) => sim.advance(s), s);
    const at = (sel, text) => run(([s, tx]) => { const e = [...document.querySelectorAll(s)].find((q) => q.offsetParent !== null && (!tx || q.textContent.trim() === tx)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width, r.height]; }, [sel, text ?? null]);
    const tap = async (sel, text) => { const q = await at(sel, text); if (!q) return false; await down(9, q.slice(0, 2)); await adv(0.05); await up(9); await p.waitForTimeout(90); await adv(0.1); return true; };

    // Ring run: the box in the middle puts the jetpack on, Stop ends the run.
    await run(async () => { await sim.teleport(1475.5, 270.6, 0); sim.advance(0.4); });
    let ok = await tap('.prompt'), r = await run(() => { const id = sim.garage.def?.id; fly([[1484, 9, 300]], { max: 8 }); return import('/src/landmarks/jobs/rings.ts').then((m) => { fly(m.RINGS.slice(0, 2), { max: 30 }); return { id, job: job(), keys: document.querySelector('.job small').hidden, box: document.querySelector('.job').getBoundingClientRect().toJSON(), w: innerWidth }; }); });
    // With the other thumb resting on the screen, as it does while steering.
    await down(1, [60, r.w > 500 ? 300 : 560]); const stop = await at('.job button'), did = await tap('.job button'); await up(1);
    const end = await run(() => ({ job: job(), s: said(), fly: sim.garage.riding }));
    t.ok(ok && r.id === 'jetpack' && /of 11/.test(r.job ?? '') && r.keys && r.box.left >= 0 && r.box.right <= r.w + 0.5, `a tap on the box starts the ring run, and its line fits the screen (${r.job})`);
    t.ok(did && stop[3] >= 40 && end.job === null && /stopped/.test(end.s) && end.fly, `Stop is a button here, ${stop?.slice(2).map(Math.round).join('x')}, and only ends the run`);

    // The chest: a finger that rests on the box digs.
    await run(async () => { sim.garage.forget(); await sim.teleport(2006.6, 574.3, 0); lookAt(2007.8, 572.9); sim.advance(0.3); });
    const q = await at('.prompt'); await down(9, q.slice(0, 2)); await adv(1.2); const half = await run(() => sim.game.prompts.progress); await adv(2.2); await up(9);
    t.ok(half > 0.3 && half < 0.6 && (await run(() => sim.store.data.keys.join())) === 'beach', 'a finger held on the box digs up the chest');

    // Swing and slide: every key they need is a button.
    r = await run(async () => { await sim.teleport(-1550.5, 666, 0); walkTo(-1550.5, 663.1, 0.3, 6); lookAt(-1550.5, 660); sim.advance(0.1); return prompt_(); });
    ok = await tap('.prompt');
    const keys = await run(() => sim.game.act?.keys.map((k) => k.label).join()), names = await run(() => [...document.querySelectorAll('.pads button')].filter((e) => e.offsetParent !== null).map((e) => e.textContent.trim()).join());
    t.ok(r === 'Sit on the swing' && ok && keys === 'Pump,Hop off' && /Pump/.test(names) && /Hop off/.test(names), `the swing shows its buttons (${names})`);
    await tap('.pads button', 'Hop off');
    t.ok(await run(() => { sim.advance(1); return !sim.game.act; }), 'and Hop off is one of them');
    all.push(...errs);
    await b.close();
  }

  // ---- Gamepad: left stick moves, right stick looks, X uses things, A climbs.
  {
    const { b, p, errs } = await open({ settings: { viewRadius: 260 }, save: { tutorial: true } });
    await bot(p);
    const r = await p.evaluate(async () => {
      const pad = { mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) }, P = sim.player, res = {};
      navigator.getGamepads = () => [pad];
      const press = (i, s = 0.1) => { pad.buttons[i].pressed = true; sim.advance(s); pad.buttons[i].pressed = false; sim.advance(0.05); };
      const { RINGS } = await import('/src/landmarks/jobs/rings.ts');
      await sim.teleport(1475.5, 270.6, 0); sim.advance(0.4); press(2); res.id = sim.garage.def?.id;
      // Up with A, forward with the stick, turning with the other one.
      pad.buttons[0].pressed = true; for (let i = 0; i < 200 && P.y < RINGS[0][1] - 1; i++) sim.advance(0.05); pad.buttons[0].pressed = false;
      let n = 0; for (; n < 500 && !job(); n++) { const a = Math.atan2(P.x - RINGS[0][0], P.z - RINGS[0][2]); let e = (a - P.yaw) % 6.2832; if (e > Math.PI) e -= 6.2832; if (e < -Math.PI) e += 6.2832; pad.axes[2] = Math.max(-1, Math.min(1, -e * 1.6)); pad.axes[1] = Math.abs(e) < 0.12 ? -1 : 0; const dy = RINGS[0][1] - P.y - 1; pad.buttons[0].pressed = dy > 0.7; pad.buttons[1].pressed = dy < -0.7; sim.advance(0.05); }
      pad.axes[1] = pad.axes[2] = 0; pad.buttons[0].pressed = pad.buttons[1].pressed = false; res.job = job(); said(); press(2); sim.advance(0.1); res.end = [job(), said()];
      // The boat from the pier, straight out through the gate.
      sim.garage.forget(); await sim.teleport(1294, -2402.5, 0); sim.advance(0.3); press(2); sim.advance(0.2); res.boat = sim.garage.def?.id;
      pad.axes[1] = -1; for (let i = 0; i < 240 && !/of 10/.test(job() ?? ''); i++) { const B = sim.garage.current, a = Math.atan2(P.x - 1388, P.z + 2437); let e = (a - B.yaw) % 6.2832; if (e > Math.PI) e -= 6.2832; if (e < -Math.PI) e += 6.2832; pad.axes[0] = P.x < 1384 ? Math.max(-1, Math.min(1, -e * 3)) : 0; sim.advance(0.05); }
      res.slalom = job(); pad.axes[0] = pad.axes[1] = 0; press(2); sim.advance(8); res.off = job();
      // B stops a run on foot, and turns a question down.
      sim.garage.forget(); const { TRAIL } = await import('/src/landmarks/jobs/trail.ts'), way = (s) => { const [x, y, z] = [TRAIL.at(s)[0], TRAIL.at(s)[2], TRAIL.at(s)[1]]; return { x, y, z }; }, from = way(84);
      await sim.teleport(from.x, from.z, 0); P.y = from.y; pad.axes[1] = -1;
      for (let i = 0; i < 400 && !job(); i++) { const q = way(TRAIL.near(P.x, P.z).s + 5); P.yaw = Math.atan2(P.x - q.x, P.z - q.z); sim.advance(0.1); }
      pad.axes[1] = 0; res.trail = job(); press(1); res.stopped = job();
      sim.game.ask('Cook', 'What do you want?', ['A hot dog', 'Fries']).then((i) => { res.no = i; }); sim.advance(0.1); press(1); await new Promise((q) => setTimeout(q, 0));
      return res;
    });
    t.ok(r.id === 'jetpack' && /2 of 11/.test(r.job ?? '') && r.end[0] === null && /stopped/.test(r.end[1]), `gamepad: X puts the jetpack on, A and the sticks fly it through the first ring, X stops (${r.job})`);
    t.ok(r.boat === 'boat' && /1 of 10/.test(r.slalom ?? '') && r.off === null, `gamepad: the boat goes out through the gate, and getting off ends it (${r.slalom})`);
    t.ok(r.trail && r.stopped === null && r.no === null, `gamepad: B stops a run on foot and turns a question down (${r.trail})`);
    all.push(...errs);
    await b.close();
  }
  t.end(all);
})();
