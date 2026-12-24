// Ballhawk and Strikeout as one sees them: what is in the picture at which moment, what the card says, what it all costs. SHOT=folder saves the moments as pictures: one ball in eight at every place, then a strikeout, a hit across the arcs, the card.
const { mkdirSync } = require('fs');
const { open, suite } = require('./lib.cjs');
const t = suite('hawk'), dir = process.env.SHOT;
(async () => {
  const { b, p, errs } = await open({ w: 1280, h: 720, settings: { viewRadius: 300 }, save: { tutorial: true, xp: 400, counts: {} } }), run = (f, a) => p.evaluate(f, a); let n = 0;
  if (dir) mkdirSync(dir, { recursive: true });
  const shot = async (name) => { if (!dir) return; await run(() => { sim.hud.tick(0.05); sim.draw(); }); await p.waitForTimeout(150); await p.screenshot({ path: `${dir}/${String(++n).padStart(2, '0')}-${name}.png` }); };
  await run(() => {
    let s = 7; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const G = sim.game, C = G.stage.camera, H = G.hawk, K = ['KeyW', 'KeyS', 'KeyA', 'KeyD'], v = C.position.clone(), gl = G.stage.renderer.getContext();
    Object.assign(window, {
      G, C, H, S: G.strikeout,
      /** Where a point is in the picture: -1 to 1 each way, or null behind the camera. */
      see: (x, y, z) => { C.updateMatrixWorld(); v.set(x, y, z).project(C); return v.z < 1 ? [v.x, v.y] : null; },
      inside: (q, most = 0.98) => !!q && Math.abs(q[0]) < most && Math.abs(q[1]) < most,
      pixels: () => { sim.draw(); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, d = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); return { w, h, d }; },
      /** How many pixels change when these things are left out: so many can be seen of them. */
      drawn: (...L) => { const M = []; for (const o of L) o.traverse((m) => M.push(m)); const a = pixels(); M.forEach((m) => m.layers.disable(0)); const c = pixels(); M.forEach((m) => m.layers.enable(0)); let q = 0; for (let i = 0; i < a.d.length; i += 4) if (Math.abs(a.d[i] - c.d[i]) + Math.abs(a.d[i + 1] - c.d[i + 1]) + Math.abs(a.d[i + 2] - c.d[i + 2]) > 24) q++; return q; },
      cost: (...L) => { const I = G.stage.renderer.info.render, M = []; for (const o of L) o.traverse((m) => M.push(m)); sim.draw(); const a = [I.calls, I.triangles]; M.forEach((m) => m.layers.disable(0)); sim.draw(); const c = [I.calls, I.triangles]; M.forEach((m) => m.layers.enable(0)); return [a[0] - c[0], Math.round((a[1] - c[1]) / 1000)]; },
      scene: (name) => G.stage.scene.children.find((o) => o.name === name),
      /** Is everything on a card inside its box, and is the panel below it free? */
      whole: (e) => { const a = e.getBoundingClientRect(), b = document.querySelector('.corner.br')?.getBoundingClientRect(); return { inside: [...e.children].every((c) => c.getBoundingClientRect().bottom <= a.bottom + 1), free: !b?.width || a.bottom <= b.top + 1 || a.right <= b.left || b.right <= a.left }; },
      /** Go there and wait until something is on offer: a busy machine takes a while to build a place. */
      go: async (x, z, yaw, label) => { await sim.teleport(x, z, yaw); for (let i = 0; i < 300 && !label.test(G.prompts.current?.label ?? ''); i++) { sim.advance(1 / 30); await new Promise((r) => setTimeout(r, 15)); } return G.prompts.current?.label ?? ''; },
      /** Somebody who runs to the ring, with the keys. */
      chase: () => { const { round: R, eye: E, place: q } = H.peek(), g = R.grab?.spot, to = R.phase === 'lull' ? q.start : R.phase === 'loose' && !g ? [R.ball.x, R.ball.z] : (R.phase === 'air' || R.phase === 'loose') && g && R.T > 1.8 ? [g.x, g.z] : null, on = []; if (to) { const dx = to[0] - R.me.x, dz = to[1] - R.me.z, d = Math.hypot(dx, dz), a = E.yaw + E.off, f = -dx * Math.sin(a) - dz * Math.cos(a), r = dx * Math.cos(a) - dz * Math.sin(a); if (d > 0.45) { if (f > d * 0.38) on.push('KeyW'); if (f < -d * 0.38) on.push('KeyS'); if (r > d * 0.38) on.push('KeyD'); if (r < -d * 0.38) on.push('KeyA'); } } for (const k of K) sim.input.set(k, on.includes(k)); sim.input.set('Space', R.phase === 'throw' && R.since > 0.6 && !R.flung && R.wind < 0.95); },
      play: (f, most = 130) => { for (let q = 0; q < most * 60; q++) { if (f(H.peek().round)) return true; chase(); sim.advance(1 / 60); } return false; },
      /** Somebody who pitches heaters down the middle, or anything to the corners. */
      pitch: (f, corners, most = 200) => { let was = ''; for (let q = 0; q < most * 60; q++) { const d = S.peek().duel; if (!d || f(d)) return !!d; if (d.phase !== was) { was = d.phase; if (was === 'set' && corners) { d.kind = ['heater', 'letup', 'curve', 'slider'][Math.floor(Math.random() * 4)]; const x = Math.random() < 0.5, y = Math.random() < 0.5; for (const k of K) sim.input.set(k, k === (x ? 'KeyA' : 'KeyD') || k === (y ? 'KeyW' : 'KeyS')); } } sim.input.set('Space', d.phase === 'set' ? d.t > 0.3 : d.phase === 'wind' && d.t < 0.94); sim.advance(1 / 60); } return false; },
    });
  });

  // ---- Ballhawk, on both streets and in the park ----
  for (const [i, name, x, z, yaw] of [[0, 'waveland', -457.6, -3232.4, 0.2], [1, 'sheffield', -350.3, -3140.6, 1.2], [2, 'lincoln', 600.4, -3463.2, 2.6]]) {
    let r = await run(([x, z, yaw]) => go(x, z, yaw, /glove|center field/), [x, z, yaw]);
    const park = name === 'lincoln'; t.ok((park ? /Play center field/ : /Pick up the glove/).test(r), `${name}: at the chair it says "${r}"`); await shot(`${name}-corner`);
    await run(() => { tap('KeyE'); play((R) => R.T > -0.6); }); await shot(`${name}-wait`);
    if (park) {
      r = await run(() => { play((R) => R.phase === 'air' && !R.hit.dud && R.T > 0.12 && R.T < 0.3); const g = scene('hawk'), at = g.children.find((o) => o.name === 'bat').position, b = H.peek().round.ball; return { bat: inside(see(at.x, at.y, at.z)), ball: inside(see(b.x, b.y, b.z), 1), team: scene('softball-people').visible }; });
      t.ok(r.bat && r.ball && !r.team, `${name}: one sees who bats, and the ball from the first moment on`); await shot(`${name}-bat`);
    } else {
      r = await run(() => { play((R) => R.phase === 'air' && !R.hit.dud && R.T > 2.1); const L = H.peek().live; return { rail: L.rail.filter((q) => inside(see(q.x, q.y + 1.3, q.z))).length, seen: drawn(L.people.root), bars: L.bars.visible, low: document.body.classList.contains('hawking') }; });
      t.ok(r.rail >= 1 && r.seen > 150 && r.bars && r.low, `${name}: ${r.rail} of the people at the rail are in the picture when the ball comes over, the street is closed`); await shot(`${name}-rail`);
    }
    await run(() => play((R) => R.phase === 'air' && H.peek().seen && R.left < 1.9)); await shot(`${name}-sight`);
    r = await run(() => { play((R) => R.phase === 'air' && R.left < 1.1); const R = H.peek().round, s = R.grab.spot, g = scene('hawk'), signs = g.children.find((o) => o.name === 'signs'); return { px: drawn(signs) }; });
    await shot(`${name}-ring`);
    // Not one picture, which may catch a jump over a car, but all of them until the last third of a second.
    Object.assign(r, await run(() => { let n = 0, ring = 0, me = 0; play(() => { const R = H.peek().round, s = R.grab?.spot; if (R.phase !== 'air' || !s || R.left < 0.35) return true; n++; if (inside(see(s.x, R.me.y, s.z))) ring++; if (inside(see(R.me.x, R.me.y + 1.2, R.me.z))) me++; return false; }); return { n, ring: ring / n, me: me / n }; }));
    t.ok(r.n > 25 && r.ring > 0.75 && r.me > 0.95 && r.px > 1500, `${name}: in the last second one sees the ring in ${(100 * r.ring).toFixed(0)}% of the pictures and oneself in ${(100 * r.me).toFixed(0)}% (${r.px} pixels of the ring)`);
    await run(() => play((R) => R.phase !== 'air' || R.left < 0.03)); await shot(`${name}-catch`);
    r = await run(() => { play((R) => R.phase === 'mine' && R.since > 0.6); const m = H.peek().round.me, dx = C.position.x - m.x, dz = C.position.z - m.z; return { front: (-Math.sin(m.yaw) * dx - Math.cos(m.yaw) * dz) / Math.hypot(dx, dz), ball: inside(see(...H.peek().ball.toArray())), word: [...document.querySelectorAll('.hud *')].some((e) => /^(On the fly|After one hop|Picked up|Flat out|Off the ground|At full stretch|From under a car), \d$/.test(e.textContent)) }; });
    t.ok(r.ball && r.word, `${name}: whoever has it is looked at from the ${r.front > 0.3 ? 'front' : 'side'}, with the ball in the hand and what it was worth`); await shot(`${name}-mine`);
    if (!i) { r = await run(() => { play((R) => R.phase === 'air' && R.left < 1.1); const L = H.peek().live; return cost(scene('hawk'), L.people.root, L.root, ...G.avatar.hand(1).children.filter((o) => o.name === 'glove')); }); t.ok(r[0] <= 18 && r[1] < 70, `${name}: the game adds ${r[0]} draw calls and ${r[1]}k triangles, shadows included`); }
    r = await run(() => { play((R) => R.phase === 'over'); sim.advance(1.2); const e = document.querySelector('.result'), c = e?.querySelector('canvas'), q = c?.getBoundingClientRect(); return { text: e?.innerText.replace(/\s+/g, ' ') ?? '', pic: q ? [Math.round(q.width), Math.round(q.height)] : null, points: H.peek().round.points, best: sim.store.data.best.hawk, low: document.body.classList.contains('hawking'), ...whole(e) }; });
    t.ok(r.inside && r.free && r.text.includes(`${r.points} of 31`) && /On the fly/.test(r.text) && r.pic?.[1] > 90 && r.best >= r.points && !r.low, `${name}: the card says ${r.points} of 31, with a map of the place (${r.pic})`); await shot(`${name}-card`);
    r = await run((name) => { tap('KeyE'); sim.advance(0.5); return { act: !!G.act, bars: H.peek().live.bars.visible || !(scene('softball-people')?.visible ?? true) && name === 'lincoln', card: !!document.querySelector('.result:not([hidden])')?.offsetParent, group: scene('hawk').visible }; }, name); t.ok(!r.act && !r.bars && !r.card && !r.group, `${name}: E puts everything away`);
  }
  // Through one's own eyes: the ball stays in the picture, and the ring closes on it.
  { const r = await run(async () => { await go(-457.6, -3232.4, 0.2, /glove/); tap('KeyE'); sim.advance(0.5); tap('KeyV'); let on = 0, all = 0; play((R) => { if (R.phase === 'air' && H.peek().seen && R.left < 2 && R.left > 0.2) { all++; if (inside(see(R.ball.x, R.ball.y, R.ball.z), 1)) on++; } return R.n > 2 && R.phase === 'mine'; }); play((R) => R.phase === 'air' && H.peek().seen && R.left < 1.2 && R.left > 0.8); return { on: on / all, head: G.avatar.part('head').visible, hoop: drawn(scene('hawk').children.filter((o) => o.name === 'signs')[1]) }; }); t.ok(r.on > 0.97 && !r.head && r.hoop > 60, `through one's own eyes the ball is in the picture ${(100 * r.on).toFixed(0)}% of the time, with a ring around it`); await shot('eyes'); await run(() => { for (let i = 0; i < 3 && G.act; i++) { tap('KeyE'); sim.advance(0.3); } }); }

  // ---- Strikeout ----
  let r = await run(async () => { const say = await go(-1568.4, -1001.4, 1.57, /Pitch/); tap('KeyE'); if (!S.peek().duel) return { say: `${say}, act ${G.act?.title}` }; pitch((d) => d.phase === 'set' && d.t > 0.25, true); const d = S.peek().duel, F = d.frame, a = see(F.x(0, -0.26), d.y + 0.48, F.z(0, -0.26)), c = see(F.x(0, 0.26), d.y + 1.12, F.z(0, 0.26)); return { say, wide: Math.round(((c[0] - a[0]) * innerWidth) / 2), box: inside(a) && inside(c), batter: drawn(S.peek().live.people.root), painted: drawn(S.peek().live.root.children.find((o) => o.name === 'painted')) }; });
  t.ok(r.say === 'Pitch to the box' && r.box && r.wide >= 60 && r.batter > 1500 && r.painted > 600, `Strikeout: the box is ${r.wide} pixels wide, and somebody stands beside it`); await shot('strikeout-set');
  await run(() => pitch((d) => d.phase === 'wind' && d.t > 0.6, true)); await shot('strikeout-throw');
  r = await run(() => { pitch((d) => d.phase === 'set' && d.ks.length > 0, true); const d = S.peek().duel, e = [...S.peek().live.root.children].find((o) => o.name === 'painted'); const a = pixels(); S.peek().live.drawn.chalk([], 0); const c = pixels(); S.peek().live.drawn.chalk(d.ks, d.runs); let q = 0; for (let i = 0; i < a.d.length; i += 4) if (Math.abs(a.d[i] - c.d[i]) > 24) q++; return { ks: d.ks.length, q, e: !!e }; });
  t.ok(r.ks > 0 && r.q > 40, `a strikeout is a K in chalk on the wall (${r.q} pixels)`); await shot('strikeout-k');
  r = await run(() => { pitch((d) => d.phase === 'play' && !d.play.spot && d.play.worth && d.t > 0.6); const q = S.peek(), b = see(...q.ball.toArray()), F = q.duel.frame, [u] = F.uv(C.position.x, C.position.z); return { out: q.out, u, arcs: drawn(q.live.root.children.find((o) => o.name === 'lines' && o.visible)), cost: cost(scene('strikeout'), q.live.people.root, q.live.root) }; });
  await shot('strikeout-hit'); const fly = await run(() => { let n = 0, on = 0; pitch(() => { const q = S.peek(); if (q.duel?.phase !== 'play') return true; n++; if (inside(see(...q.ball.toArray()), 1)) on++; return false; }); return { n, on: on / n }; });
  t.ok(r.out && r.u < 2 && fly.n > 20 && fly.on > 0.7 && r.arcs > 400, `a hit is seen from over the windows: the ball in ${(100 * fly.on).toFixed(0)}% of the pictures from there on, and ${r.arcs} pixels of the arcs`); t.ok(r.cost[0] <= 18 && r.cost[1] < 40, `the game adds ${r.cost[0]} draw calls and ${r.cost[1]}k triangles, shadows included`);
  r = await run(() => { pitch((d) => d.phase === 'over'); sim.advance(1.2); const e = document.querySelector('.result'), q = e?.querySelector('canvas')?.getBoundingClientRect(); return { text: e?.innerText.replace(/\s+/g, ' ') ?? '', ks: S.peek().duel.ks.length, pic: q ? [Math.round(q.width), Math.round(q.height)] : null, ...whole(e) }; });
  t.ok(r.text.includes(`${r.ks} strikeout`) && r.pic?.[1] > 90 && r.inside && r.free, `the card says ${r.ks}, with a map of the yard (${r.pic}), all of it in its box and clear of the panel`); await shot('strikeout-card');
  // A lamp for the evening: the box is brighter with it than without.
  r = await run(() => { tap('KeyE'); sim.settings.time = 'night'; G.clock = 0; sim.advance(2); const d = S.peek().live, F = d.F, lamp = d.drawn.rooms[0], light = () => { const y = G.player.y + 0.8, a = see(F.x(0.1, -1), y, F.z(0.1, -1)), c = see(F.x(0.1, 1), y + 0.6, F.z(0.1, 1)), q = pixels(); let s = 0, n = 0; for (let i = Math.round(((a[0] + 1) / 2) * q.w); i < ((c[0] + 1) / 2) * q.w; i += 2) for (let j = Math.round(((a[1] + 1) / 2) * q.h); j < ((c[1] + 1) / 2) * q.h; j += 2) { const k = (j * q.w + i) * 4; s += q.d[k] + q.d[k + 1] + q.d[k + 2]; n += 3; } return s / n; }; G.player.yaw = F.yaw(-1, 0); sim.advance(0.5); sim.draw(); sim.draw(); const on = light(), rooms = G.rooms.list; G.rooms.list = []; const off = (G.rooms.update(C.position), light()); G.rooms.list = rooms; return { on, off, level: lamp.level }; });
  t.ok(r.on > r.off * 1.3, `at night a lamp hangs over the box (${r.off.toFixed(0)} without it, ${r.on.toFixed(0)} with it)`); await shot('strikeout-night');
  t.end(errs); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
