// What stays behind after games, quests and vehicles that are broken off in the middle. Goes round twice; nothing should grow from the first round to the second.
//   URL=… PART=0/3 [ONLY='^ride|^quest'] node .v2/tools/weight/leave.cjs
const { open } = require('../../../tests/browser/lib.cjs'), [part, of] = (process.env.PART ?? '0/1').split('/').map(Number);
(async () => {
  const { b, p, errs } = await open({ w: 640, h: 360, settings: { viewRadius: 320 }, save: { tutorial: true, xp: 1e5 }, before: async (c, q) => { await require('./noop.cjs')(c, q); await q.addInitScript(() => {
    const M = (window.MEM = { lis: new Map(), iv: new Map(), loops: new Set() }), at = () => new Error().stack.split('\n').slice(3, 6).map((l) => l.replace(/.*\/src\//, '').replace(/\?.*?:/, ':').replace(/\)$/, '')).join(' < ');
    const st = AudioBufferSourceNode.prototype.start, add = EventTarget.prototype.addEventListener, rem = EventTarget.prototype.removeEventListener, on = (e) => e === window || e === document;
    EventTarget.prototype.addEventListener = function (t, f, o) { if (on(this) && !o?.once) M.lis.set(f, t + ' ' + at()); return add.call(this, t, f, o); }; EventTarget.prototype.removeEventListener = function (t, f, o) { if (on(this)) M.lis.delete(f); return rem.call(this, t, f, o); };
    const si = setInterval, ci = clearInterval; window.setInterval = (f, ...a) => { const i = si(f, ...a); M.iv.set(i, at()); return i; }; window.clearInterval = (i) => { M.iv.delete(i); ci(i); };
    for (const C of [AudioBufferSourceNode, OscillatorNode, ConstantSourceNode]) { const P = C.prototype, S = AudioScheduledSourceNode.prototype; P.start = function (...a) { this.at = at(); if (C !== AudioBufferSourceNode || this.loop) M.loops.add(this); return (C === AudioBufferSourceNode ? st : S.start).apply(this, a); }; }
    const stop = AudioScheduledSourceNode.prototype.stop; AudioScheduledSourceNode.prototype.stop = function (...a) { M.loops.delete(this); return stop.apply(this, a); };
  }); await q.addInitScript(() => {}); } });
  await p.evaluate(async ([part, of, only]) => {
    const ALL = (await import('/src/game/vehicles.ts')).VEHICLES;
    const g = sim.game, P = sim.player, wait = (ms) => new Promise((r) => setTimeout(r, ms)), offer = () => { const e = document.querySelector('.prompt'); return e && e.offsetParent !== null ? e.textContent : ''; };
    const L = []; for (const q of g.games.list) { const s = q.spots?.[0] ?? q; if (s.x !== undefined) L.push(['game ' + q.id, s.x, s.z, s.look]); } for (const q of (await import('/src/game/quests.ts')).QUESTS) if (q.x !== undefined) L.push(['quest ' + q.id, q.x, q.z, q.look]);
    for (const v of ALL) L.push(['ride ' + v.id, null, null, null, v.id]);
    window.LIST = L.filter((q) => !only || new RegExp(only).test(q[0])).filter((_, i) => i % of === part);
    window.tour = async () => { const did = [];
      for (const [n, x, z, look, ride] of LIST) {
        if (ride) { await sim.teleport(1190, 900, 0); sim.garage.summon(ride); hold(['KeyW'], 2); did.push(n + (sim.garage.riding ? '' : ' -')); await sim.teleport(300, -900); continue; }
        await sim.teleport(x, z, look ? Math.atan2(x - look[0], z - look[1]) : 0); sim.advance(0.5, 1 / 30); let on = offer();
        for (let r = 1; r < 5 && !on; r += 1.3) for (let i = 0; i < 8 && !on; i++) { P.x = x + Math.cos(i * 0.785) * r; P.z = z + Math.sin(i * 0.785) * r; P.vx = P.vz = 0; sim.advance(0.07, 1 / 30); on = offer(); }
        if (on) { tap('KeyE'); sim.advance(1, 1 / 30); for (let i = 0; i < 4; i++) { tap('Digit1'); tap('Space'); sim.advance(0.8, 1 / 30); await wait(5); } sim.draw(); }
        did.push(`${n}${g.act ? `: ${g.act.title ?? 'act'}` : on ? ` (${on.slice(0, 24)})` : ' -'}`); g.leaveAct(); g.goTo(300, -900); for (let i = 0; i < 60 && !g.settled; i++) { sim.advance(0.1, 1 / 30); await wait(10); } sim.advance(0.5, 1 / 30);
      }
      return did; };
    window.state = async () => { sim.garage.retire?.(true); await sim.teleport(2067, 655, -2.95); for (let i = 0; i < 100 && sim.world.pending; i++) { sim.advance(1 / 60); await wait(20); } sim.advance(12, 1 / 20); sim.draw(); await wait(300); sim.draw(); const R = sim.stage.renderer.info; let nodes = 0; const N = {}; sim.stage.scene.traverse(() => nodes++); for (const c of sim.stage.scene.children) { const k = c.name || c.type; N[k] = (N[k] ?? 0) + 1; }
      const loops = {}; for (const s of MEM.loops) loops[s.at] = (loops[s.at] ?? 0) + 1;
      return { listeners: [...MEM.lis.values()].sort(), timers: [...MEM.iv.values()], loops, n: { solids: sim.world.collision.count, dynamic: sim.world.collision.moving?.length ?? sim.world.collision.moving?.size, floors: sim.world.walks.list?.length ?? sim.world.walks.all?.size, each: g.each.length, before: sim.stage.before.length, geometries: R.memory.geometries, textures: R.memory.textures, programs: R.programs.length, nodes, top: sim.stage.scene.children.length, dom: document.getElementsByTagName('*').length, body: document.body.children.length, hud: document.querySelector('.hud').children.length, rooms: g.rooms.list?.length, dismissed: g.locals?.people?.length }, N }; };
  }, [part, of, process.env.ONLY ?? '']);
  const say = (s) => console.log(JSON.stringify(s.n), 'listeners', s.listeners.length, 'timers', s.timers.length, 'loops', Object.values(s.loops).reduce((a, q) => a + q, 0)), S = [];
  S.push(await p.evaluate(() => state())); say(S[0]); for (let i = 0; i < 2; i++) { const d = await p.evaluate(() => tour()); if (!i) console.log(d.length, d.join('; ')); S.push(await p.evaluate(() => state())); say(S.at(-1)); }
  const [a, z] = S.slice(1), more = (x, y) => { const c = {}; for (const k of y) c[k] = (c[k] ?? 0) + 1; for (const k of x) c[k] = (c[k] ?? 0) - 1; return Object.entries(c).filter((e) => e[1] > 0); };
  console.log('new listeners', JSON.stringify(more(a.listeners, z.listeners))); console.log('timers', JSON.stringify(more(a.timers, z.timers)), 'loops', JSON.stringify(Object.entries(z.loops).filter(([k, n]) => n > (a.loops[k] ?? 0))), 'in the scene', JSON.stringify(Object.entries(z.N).filter(([k, n]) => n > (a.N[k] ?? 0)))); if (errs.length) console.log(errs.slice(0, 4).join('\n').slice(0, 900)); await b.close();
})();
