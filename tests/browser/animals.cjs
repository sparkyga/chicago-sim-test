// The animals of the city, drawn: do the shaders work, what do they cost, are they heard, does the journal keep count.
// What they do, and where, is checked in tests/sim/animals.sim.mjs.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ w: 640, h: 360, settings: { viewRadius: 420, shadows: false } }), t = suite('animals');

  // ---------------------------------------------------------------- the beach --
  const beach = await p.evaluate(async () => {
    const F = sim.game.animals, G = sim.game, I = sim.stage.renderer.info.render;
    await sim.teleport(2098, 640, -1.2, -0.05); sim.advance(1.5, 1 / 30);
    /** Triangles and draw calls of the animals alone, and how much of the picture they change. */
    window.cost = () => {
      const g = sim.stage.renderer.getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, shot = () => { const a = new Uint8Array(w * h * 4); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, a); return a; }, r = [];
      for (const on of [true, false]) { F.root.visible = on; F.land.carts.mesh.visible = on && F.land.carts.n > 0; sim.stage.renderer.info.reset(); sim.stage.render(0, 2); r.push([I.triangles, I.calls, shot()]); }
      F.root.visible = true; F.land.carts.mesh.visible = F.land.carts.n > 0;
      let n = 0; for (let i = 0; i < w * h * 4; i += 4) if (Math.abs(r[0][2][i] - r[1][2][i]) + Math.abs(r[0][2][i + 1] - r[1][2][i + 1]) + Math.abs(r[0][2][i + 2] - r[1][2][i + 2]) > 40) n++;
      return { triangles: r[0][0] - r[1][0], calls: r[0][1] - r[1][1], pixels: n };
    };
    /** Look at one from close by. */
    window.eye = (q, d, up) => { const c = sim.stage.camera, W = sim.world; for (let i = 0; i < 20; i++) { const a = i * 0.7, x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d, y = Math.max(q.y + up, W.surface(x, z).y + 0.3); if (!F.land.sky(x, y, z, 0.2, 0.1) || !F.land.sees(x, y, z, q.x, q.y + 0.2, q.z)) continue; c.position.set(x, y, z); c.rotation.set(Math.atan2(q.y + 0.1 - y, d), Math.atan2(x - q.x, z - q.z), 0); break; } G.avatar.root.visible = false; F.draw(); };
    const all = cost(), kinds = {}; for (const b of F.bands) kinds[b.kind] = (kinds[b.kind] ?? 0) + b.seen().length;
    eye(F.find('gull'), 1.6, 0.5);
    const gull = cost(), near = F.fowl.near.n;
    // The city asks for a gull's call and gets the place of one.
    const c = G.ambience.caller();
    const ms = []; for (let i = 0; i < 61; i++) { sim.advance(1 / 60); ms.push(F.ms); }
    return { all, gull, near, kinds, call: c && Math.hypot(c.x - sim.player.x, c.z - sim.player.z), ms: ms.sort((x, y) => x - y)[30] };
  });
  console.log(`     beach: ${JSON.stringify(beach.kinds)}, ${beach.all.triangles} triangles in ${beach.all.calls} draw calls, ${beach.ms.toFixed(2)} ms in half of all frames`);
  t.ok(beach.kinds.gull > 5 && beach.all.triangles > 1000 && beach.all.triangles < 25000 && beach.all.calls <= 8 && beach.ms < 1, 'gulls on the beach, within the budget');
  t.ok(beach.near > 0 && beach.gull.pixels > 250, `a gull close up fills ${beach.gull.pixels} pixels`);
  t.ok(beach.call > 0 && beach.call < 200, `the call of a gull comes from one ${beach.call?.toFixed(0)} m away`);

  // ------------------------------------------------- pigeons, spotting, journal --
  const flock = await p.evaluate(async () => {
    const F = sim.game.animals, P = sim.player, C = sim.store.data.counts;
    await sim.teleport(-1430, 1816, 0, 0); sim.advance(1, 1 / 30);
    // Now and then the flock is in the air just then: wait until it is down again.
    const down = () => F.bands.find((b) => b.kind === 'pigeon' && !b.perched && !b.flying);
    for (let i = 0; i < 60 && !down(); i++) sim.advance(0.5, 1 / 30);
    const f = down(), n = f.all.length;
    for (let i = 0; i < 24; i++) { const a = i * 0.26, x = f.x + Math.cos(a) * 10, z = f.z + Math.sin(a) * 10; if (F.land.free(x, z, 0.35) && F.land.clear(x, z, f.x, f.z, 0.2)) { P.x = x; P.z = z; F.last = [x, z]; break; } }
    // As if none had been seen yet.
    for (const k of Object.keys(C)) if (k.startsWith('seen:')) delete C[k];
    F.eyed.clear(); document.querySelector('.gains')?.replaceChildren();
    const look = () => { P.yaw = Math.atan2(P.x - f.x, P.z - f.z); P.pitch = -0.12; }, xp = sim.store.data.xp;
    for (let i = 0; i < 30 && !C['seen:pigeon']; i++) { F.hush = 0; look(); sim.advance(0.1); }
    const line = document.querySelector('.gains')?.textContent, got = sim.store.data.xp - xp, cost0 = (sim.draw(), cost());
    sim.input.set('KeyW', true); let up = false; for (let i = 0; i < 50 && !up; i++) { look(); sim.advance(0.1); up = f.flying; } sim.input.set('KeyW', false);
    sim.advance(1.2, 1 / 30); const high = Math.max(...f.all.map((m) => m.bird.y)) - P.y, cost1 = (sim.draw(), cost());
    // Away in the middle of it.
    await sim.teleport(1226, -286, 0, -0.1); sim.advance(0.5, 1 / 30);
    const left = F.bands.includes(f), far = F.bands.filter((b) => Math.hypot(b.x - P.x, b.z - P.z) > 330).length;
    sim.draw(); const cost2 = cost();
    sim.menu.open('journal', 'wildlife');
    const h = [...document.querySelectorAll('h3')].find((e) => e.textContent.startsWith('Wildlife')), chips = [...(h?.nextElementSibling?.children ?? [])].map((e) => [e.textContent, e.classList.contains('on')]);
    sim.menu.close();
    return { n, line, got, up, high, left, far, cost0, cost1, cost2, title: h?.textContent, chips, seen: Object.keys(C).filter((k) => k.startsWith('seen:')).length };
  });
  console.log(`     ${JSON.stringify([flock.cost0, flock.cost1, flock.cost2])}`);
  t.ok(flock.n >= 5 && flock.got >= 5 && /Spotted: /.test(flock.line ?? ''), `${flock.n} pigeons, "${flock.line}"`);
  t.ok(flock.up && flock.high > 1.5, `they go up when walked into (${flock.high.toFixed(1)} m after a second)`);
  t.ok(!flock.left && !flock.far, 'nothing of them is left after a teleport in the middle of it');
  t.ok([flock.cost0, flock.cost1, flock.cost2].every((c) => c.triangles < 25000 && c.calls <= 8), 'the square and the garden stay within the budget');
  t.ok(flock.title === `Wildlife, ${flock.seen} of 11` && flock.chips.length === 11 && flock.chips.filter((c) => c[1]).length === flock.seen && flock.chips.some((c) => c[0] === 'Pigeon' && c[1]), `the journal says "${flock.title}"`);

  // -------------------------------------------------------- off, and by night --
  const night = await p.evaluate(async () => {
    const F = sim.game.animals, S = sim.settings;
    S.life = 0; sim.game.applySettings(); sim.advance(0.2); const off = { n: F.count, seen: F.root.visible };
    S.life = 1; S.time = 'night'; sim.game.applySettings(); sim.game.clock = 0;
    await sim.teleport(-1716, -2390, 0.4, -0.12); sim.advance(1, 1 / 30); sim.draw();
    // In front of the nearest row of carts.
    const P = sim.player, near = [...F.land.carts.rows.values()].flatMap((r) => r.carts).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0], fx = Math.cos(near.a), fz = -Math.sin(near.a), cam = sim.stage.camera;
    cam.position.set(near.x + fx * 3.4, near.y + 1.66, near.z + fz * 3.4); cam.rotation.set(-0.35, Math.atan2(fx, fz), 0); sim.game.avatar.root.visible = false; F.draw();
    const c = cost(), kinds = [...new Set(F.bands.map((b) => b.kind))], carts = F.land.carts.n;
    return { off, c, kinds, carts };
  });
  t.ok(night.off.n === 0 && !night.off.seen, 'none with the setting for life at 0');
  t.ok(night.carts > 3 && night.c.pixels > 1500 && night.c.calls <= 8 && !night.kinds.includes('squirrel'), `an alley by night: ${night.carts} carts (${night.c.pixels} pixels), ${night.kinds.join(', ')}, ${night.c.calls} draw calls`);

  // ----------------------------------------------------------------- voices --
  const loud = await p.evaluate(async () => {
    const { audio } = sim, V = sim.game.animals.voices, P = sim.player, out = {};
    for (const [name, f] of [['wings', () => V.wings(P.x + 3, P.z, 9)], ['honk', () => V.honk(P.x + 4, P.z)], ['hiss', () => V.hiss(P.x + 2, P.z)], ['quack', () => V.quack(P.x + 5, P.z, true)], ['peep', () => V.peep(P.x + 4, P.z)], ['squeak', () => V.squeak(P.x + 4, P.z)], ['splash', () => V.splash(P.x + 5, P.z)]]) {
      let off;
      const real = window.AudioContext, was = { ctx: audio.ctx, out: audio.out, noise: audio.noise, loops: audio.loops, onStart: audio.onStart };
      window.AudioContext = function () { return (off = new OfflineAudioContext(2, 44100 * 2, 44100)); };
      audio.ctx = null; audio.loops = new Map(); audio.onStart = []; /* the music has players of its own, which cannot be recorded this way */ audio.start(); audio.out.gain.value = 1; window.AudioContext = real;
      V.quiet = {}; f();
      const B = await off.startRendering(); let peak = 0; const side = [0, 0];
      for (const c of [0, 1]) for (const v of B.getChannelData(c)) { peak = Math.max(peak, Math.abs(v)); side[c] += v * v; }
      Object.assign(audio, was); out[name] = [+peak.toFixed(3), side];
    }
    return out;
  });
  t.ok(Object.values(loud).every(([v]) => v > 0.003 && v < 0.16), `voices are there and soft: ${Object.entries(loud).map(([k, [v]]) => `${k} ${v}`).join(', ')}`);
  t.end(errs); await b.close();
})();
