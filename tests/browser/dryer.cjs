// Dryer No. 7 in a browser: what the row, the laundry and a picture of the film cost, that the film is really on the glass, that nothing is left behind, and how it fits a phone.
// The show itself is tried in tests/sim/dryer.sim.mjs, the film is looked at with tests/tools/reel.cjs.
const { open, suite } = require('./lib.cjs'); // before Playwright: it says where the browser is
const { devices } = require('playwright');

(async () => {
  const t = suite('dryer'), all = [];
  const begin = async (o) => {
    const q = await open({ settings: { time: 'night', season: 'winter', viewRadius: 320, ...(o.settings ?? {}) }, save: { xp: 100, tutorial: true }, ...o });
    await q.p.evaluate(async () => {
      const plan = await import('/src/landmarks/dryer/plan.ts'), B = plan.builder(), P = sim.player, G = sim.game, D = (await import('/src/landmarks/dryer.ts')).shows[0];
      Object.assign(window, { plan, B, P, G, D }); window.tick = () => new Promise((r) => setTimeout(r, 0)); sim.input.lock = () => {};
      window.ready = async () => { for (let i = 0; i < 600 && !(G.sites.ready(P.x, P.z) && G.sites.live.has('dryer-room')); i++) { sim.advance(1 / 30, 1 / 30); await tick(); } sim.advance(0.3); };
      const [X, , Z] = B.world(-2.4, 0, plan.DOOR.z); await sim.teleport(X, Z, B.yaw(1, 0)); await ready();
      window.stand = (x, z, dx = 1, dz = 0) => { const [X, Y, Z] = B.world(x, 0, z); Object.assign(P, { x: X, z: Z, vx: 0, vy: 0, vz: 0, yaw: B.yaw(dx, dz), pitch: 0 }); P.y = sim.world.floor(X, Z, Y + 0.4).y; P.eyeY = P.y + 1.66; sim.advance(0.3); };
      window.sit = () => { stand(plan.CHAIR.x - 0.75, plan.CHAIRS[3]); const l = G.prompts.current?.label; tap('KeyE'); return l; };
      window.until = (turn, dt = 1 / 24) => { for (let i = 0; i < 6000 && G.act && (D.turns === null || D.turns < turn); i++) sim.advance(dt, dt); };
    });
    return q;
  };

  // ---------------------------------------------------------------- what it costs
  {
    const { b, p, errs } = await begin({ w: 960, h: 540 }), run = (f, a) => p.evaluate(f, a);
    let r = await run(() => {
      const R = sim.stage.renderer, IDS = ['dryer-row', 'dryer-room'], roots = () => IDS.map((id) => G.sites.live.get(id).root); let tri = 0, calls = 0;
      for (const o of roots()) o.traverseVisible((m) => { const g = m.geometry; if (!g || !m.isMesh) return; const n = m.isInstancedMesh ? m.count : 1; tri += ((g.index ? g.index.count : g.getAttribute('position').count) / 3) * n; calls++; });
      const cost = () => { sim.draw(); return [R.info.render.triangles, R.info.render.calls]; }, drawn = () => { const o = roots(), a = cost(), was = o.map((q) => q.visible); o.forEach((q) => { q.visible = false; }); const c = cost(); o.forEach((q, i) => { q.visible = was[i]; }); return [a[0] - c[0], a[1] - c[1]]; };
      stand(-9, plan.MIDDLE); const street = drawn(); stand(3, plan.MIDDLE); const inside = drawn(); return { tri: Math.round(tri), calls, street, inside };
    });
    t.ok(r.tri <= 60000 && r.calls <= 25, `row and room: ${r.tri} triangles in ${r.calls} pieces; with shadows ${r.street} seen from the street, ${r.inside} from inside`);
    r = await run(async () => {
      const R = sim.stage.renderer, out = {}, mem = () => { sim.draw(); return [R.info.memory.geometries, R.info.memory.textures]; };
      const again = async (id) => { const ms = []; for (let i = 0; i < 7; i++) { const s = G.sites.list.find((q) => q.id === id), build = s.build; s.build = () => { const t0 = performance.now(), n = build.call(s); ms.push(performance.now() - t0); return n; }; G.sites.drop(id); await ready(); s.build = build; sim.draw(); /* what is never drawn is never counted */ await tick(); } return ms.sort((a, c) => a - c); };
      for (const id of ['dryer-row', 'dryer-room']) { const ms = await again(id); out[id] = [ms[0], ms[3], ms[6]]; }
      // The city around the map comes in the background, the lamps and cars of its night last of all (eight geometries). The count begins when nothing is on its way and the number has stood still for half a second.
      const Y = sim.world.beyond, coming = () => !Y.ready || Y.busy > 0 || Y.lit === 'asked' || Y.wide === 'asked' || sim.world.pending > 0 || Y.patches.some((q) => q.state === 'asked' || q.laid === 'asked');
      let still = 0, n = mem()[0]; for (let i = 0; i < 1500 && still < 25; i++) { sim.advance(1 / 30, 1 / 30); await new Promise((r) => setTimeout(r, 20)); const k = mem()[0]; still = k === n && !coming() ? still + 1 : 0; n = k; }
      // Whatever else is near has been drawn once and stays. From here on only a leak would grow, by seven at least, because every round is drawn.
      const m0 = mem(); for (const id of ['dryer-row', 'dryer-room']) await again(id); return { ...out, still, m0, m1: mem() };
    });
    t.ok(r['dryer-row'][0] < 25 && r['dryer-room'][0] < 25, `built in ${r['dryer-row'].map((v) => v.toFixed(0))} ms (row) and ${r['dryer-room'].map((v) => v.toFixed(0))} ms (room): quickest, median and worst of seven`); // the quickest counts, because another program may be busy meanwhile
    t.ok(r.still >= 25, 'before that everything around has arrived');
    t.ok(r.m1[0] <= r.m0[0] + 3 && r.m1[1] <= r.m0[1] + 1, `another seven times built and dropped, nothing is left: ${r.m0} geometries and textures before, ${r.m1} after`);

    // A picture of the film: what the game waits for, and what the canvas still owes when it returns.
    r = await run(async () => {
      const { Film, PER, TURNS } = await import('/src/landmarks/dryer/film.ts'), F = new Film(512), e = document.createElement('canvas'), c = (e.width = e.height = 1, e.getContext('2d', { willReadFrequently: true })), done = () => { c.drawImage(F.canvas, 0, 0, 1, 1); c.getImageData(0, 0, 1, 1); }; while (!F.warm()); done();
      const cost = (f) => { const t0 = performance.now(); F.picture(f); const s = performance.now() - t0; done(); return [s, performance.now() - t0]; }, turns = [], med = (l) => [...l].sort((a, b) => a - b)[l.length >> 1]; let script = 0, whole = 0, worst = 0;
      for (let k = 0; k < TURNS; k++) { const l = []; for (let i = 0; i < 13; i++) l.push(cost(k * PER + 4 + i * 4)); const s = med(l.map((q) => q[0])), w = med(l.map((q) => q[1])); script += s / TURNS; whole += w / TURNS; worst = Math.max(worst, s); turns.push(w.toFixed(1)); }
      let first = 0; { const N = new Film(512); while (!N.warm()); for (let k = 0; k < TURNS; k++) { const t0 = performance.now(); N.picture(k * PER + 20); first = Math.max(first, performance.now() - t0); } }
      let step = 0, steps = 0; { const N = new Film(512); for (let ok = false; !ok; steps++) { const t0 = performance.now(); ok = N.warm(); step = Math.max(step, performance.now() - t0); } }
      return { script, whole, worst, turns, first, step, steps };
    });
    t.ok(r.script < 1.5 && r.worst < 3, `a picture of the film takes the game ${r.script.toFixed(2)} ms on average, ${r.worst.toFixed(2)} in the most expensive turn; with everything painted, without a graphics chip, ${r.whole.toFixed(1)} (by turn ${r.turns.join(' ')})`);
    t.ok(r.step < 30 && r.first < 25 && r.steps < 140, `what it needs is cut and sewn while the drum slows down, in ${r.steps} steps of at most ${r.step.toFixed(0)} ms; the first picture of a turn then takes ${r.first.toFixed(0)}`);

    all.push(...errs); await b.close();
  }

  // ---------------------------------------------------------------- from the chair to the end, with the picture really on the glass
  const whole = async () => {
    const { b, p, errs } = await begin({ w: 480, h: 270 }), run = (f, a) => p.evaluate(f, a);
    const r = await run(() => {
      const l = sit(), out = { l, seen: [] }, H = () => D.hands, c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d', { willReadFrequently: true }), mean = () => { g.drawImage(H().film.canvas, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return s / 256; };
      until(0.02); out.night = H().room.level; const lum = []; for (let i = 0; i < 1500 && D.playing; i++) { sim.advance(1 / 12, 1 / 12); lum.push([D.turns, mean()]); } out.n = lum.length;
      // Flashes: a brighter picture and a darker one after it, a tenth of the whole range each way. Not more than three in any second.
      const turn = []; let dir = 0, peak = lum[0][1], at = 0; for (const [k, v] of lum) { if (dir >= 0) { if (v > peak) { peak = v; at = k; } else if (peak - v > 25) { turn.push(at); dir = -1; peak = v; at = k; } } if (dir <= 0) { if (v < peak) { peak = v; at = k; } else if (v - peak > 25) { turn.push(at); dir = 1; peak = v; at = k; } } }
      out.flash = Math.max(0, ...turn.map((a) => turn.filter((q) => q >= a && q < a + 3 / 16).length)); out.turns = turn.length; out.range = [Math.min(...lum.map((q) => q[1])), Math.max(...lum.map((q) => q[1]))];
      for (let i = 0; i < 200 && G.act; i++) sim.advance(1 / 24, 1 / 24); sim.advance(1); out.after = [!!G.act, D.waiting, D.open, H().pair.visible, G.prompts.current?.label]; return out;
    });
    t.ok(r.l === 'Sit down' && r.n > 1000 && r.night < 0.3 && r.range[0] < 40 && r.range[1] > 180, `${r.n} pictures from "${r.l}" to the end, from dark (${r.range[0].toFixed(0)}) to white (${r.range[1].toFixed(0)})`);
    t.ok(r.flash <= 6, `the film never flashes more than three times in a second: at most ${r.flash} changes between light and dark, ${r.turns} in all of it`);
    t.ok(r.after.join() === 'false,true,1,true,Take them', `then: ${r.after}`);
    all.push(...errs); await b.close();
  };

  // ---------------------------------------------------------------- how it fits: three screens at once
  const SCREENS = [['a desktop', { w: 1280, h: 720 }], ['a phone upright', 'iPhone 14 Pro'], ['a phone on its side', 'iPhone 14 Pro landscape']];
  const film = whole(), seen = await Promise.all(SCREENS.map(async ([, o]) => {
    let q = o; if (typeof o === 'string') { const { defaultBrowserType, ...device } = devices[o]; void defaultBrowserType; q = { device: { ...device, deviceScaleFactor: 1 }, settings: { viewRadius: 320, renderScale: 0.6, shadows: false } }; }
    const { b, p, errs } = await begin(q), r = await p.evaluate(async () => {
      sit(); until(2.4, 1 / 12); sim.draw(); const cam = sim.stage.camera, W = innerWidth, H = innerHeight, G0 = D.hands.glass, V = cam.position.clone(), at = (dy, dz) => { const v = V.clone().set(-0.02, dy, dz).applyMatrix4(G0.matrix).applyMatrix4(G0.parent.matrixWorld).project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; }, R = 0.27, mid = at(0, 0), side = at(0, R), top = at(R, 0), r = Math.hypot(side[0] - mid[0], side[1] - mid[1]), up = Math.hypot(top[0] - mid[0], top[1] - mid[1]);
      const box = [mid[0] - r, mid[1] - up, mid[0] + r, mid[1] + up], over = []; for (const e of document.querySelectorAll('.hud *')) { const s = getComputedStyle(e); if (!e.textContent.trim() || e.children.length || s.visibility === 'hidden' || s.display === 'none') continue; let o = 1; for (let k = e; k; k = k.parentElement) o *= +getComputedStyle(k).opacity; if (o < 0.1) continue; const q = e.getBoundingClientRect(); if (!q.width || !q.height) continue; const x = Math.max(q.left, Math.min(mid[0], q.right)), y = Math.max(q.top, Math.min(mid[1], q.bottom)); if (Math.hypot(x - mid[0], y - mid[1]) < r * 0.94) over.push(e.textContent.trim().slice(0, 24)); }
      return { W, H, r, box: box.map(Math.round), over, wide: (2 * r) / Math.min(W, H), round: up / r, mid: mid.map(Math.round), px: D.hands.film.pen.px };
    });
    await b.close(); return [r, errs];
  }));
  await film;
  for (const [i, [r, errs]] of seen.entries()) {
    t.ok(r.wide > 0.72 && r.wide <= 1 && r.box[0] >= -1 && r.box[1] >= -1 && r.box[2] <= r.W + 1 && r.box[3] <= r.H + 1 && Math.abs(r.round - 1) < 0.04, `on ${SCREENS[i][0]} (${r.W} by ${r.H}) the window is ${Math.round(r.r * 2)} across, ${Math.round(r.wide * 100)} percent of the shorter side, drawn with ${r.px}`);
    t.ok(!r.over.length, `and nothing is written over it${r.over.length ? `: ${[...new Set(r.over)].join(', ')}` : ''}`); all.push(...errs);
  }
  t.end(all);
})();
