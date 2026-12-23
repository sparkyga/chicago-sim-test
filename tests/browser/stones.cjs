// Flat stones at the calmest and the roughest shore: find the pile on foot, skip a few, leave. All four are in tests/sim/lawn.sim.mjs.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open(), t = suite('stones'), run = (f, a) => p.evaluate(f, a), go = (x, z, yaw = 0) => p.evaluate((a) => sim.teleport(...a), [x, z, yaw]);
  await run(async () => {
    window.stones = await import(new URL('/src/landmarks/lawn/stones.ts', location.href).href);
    window.P = sim.player; window.S = sim.store.data; window.G = sim.game; window.peek = () => G.act?.peek?.() ?? null; window.label = () => G.prompts.current?.label ?? '';
    window.walk = (x, z, near = 0.4, stop = null) => { for (let i = 0; i < 400; i++) { const d = Math.hypot(x - P.x, z - P.z); if (d < near || (stop && stop.test(label()))) return d; P.yaw = Math.atan2(P.x - x, P.z - z); hold(['KeyW'], Math.min(0.1, d / 4)); } return Math.hypot(x - P.x, z - P.z); };
    /** Open a menu and close it again, with time for the browser to hand the mouse back and forth. */
    window.glance = async (tab) => { const beat = () => new Promise((r) => setTimeout(r, 120)); sim.menu.open(tab); await beat(); sim.advance(0.3); sim.menu.close(); await beat(); sim.advance(0.5); return sim.input.active && !sim.menu.isOpen; };
    window.clean = () => { const g = sim.stage.scene.children; return !G.act && !g.find((o) => o.name === 'lawn-dots').visible && sim.stage.zoom === 0; };
  });
  const piles = await run(() => stones.PILES.filter((q) => q.id === 'lagoon' || q.id === 'rocks').map(({ id, x, z, a }) => ({ id, x, z, a }))), hops = {}, waves = {};
  for (const q of piles) {
    await go(q.x - 5 * Math.cos(q.a), q.z + 5 * Math.sin(q.a), q.a - Math.PI / 2);
    const r = await run(async (q) => {
      sim.advance(0.6); const heap = G.sites.live.get(`stones:${q.id}`)?.root.position, out = { from: +Math.hypot(P.x - heap.x, P.z - heap.z).toFixed(1), far: label() };
      const d = walk(heap.x, heap.z, 0.6, /Skip a stone/); out.at = Math.hypot(P.x - heap.x, P.z - heap.z); out.label = label(); out.dry = !P.swimming;
      tap('KeyE'); sim.advance(0.6); const s = peek(); if (!s) return out;
      out.hops = [];
      hold(['KeyS'], 0.27); // a little flatter than it starts
      for (let i = 0; i < 8; i++) { sim.input.set('Space', true); sim.advance(0.9 + (i % 4) * 0.05); sim.input.set('Space', false); let n = 0; for (let j = 0; j < 500; j++) { sim.advance(1 / 30, 1 / 30); const v = peek(); n = v.hops; if (v.phase === 'end') break; } out.hops.push(n); for (let j = 0; j < 90 && peek().phase !== 'aim'; j++) sim.advance(1 / 30, 1 / 30); }
      out.shore = peek().shore; tap('KeyE'); sim.advance(0.2); out.clean = clean(); const x = P.x, z = P.z; P.yaw = q.a + Math.PI / 2; hold(['KeyW'], 1); out.back = Math.hypot(P.x - x, P.z - z); out.wet = P.swimming; out.d = d;
      return out;
    }, q);
    hops[q.id] = (r.hops ?? []).reduce((x, y) => x + y, 0) / 8; waves[q.id] = r.shore?.rough ?? 0;
    t.ok(r.far === '' && r.at < 1.85 && r.label === 'Skip a stone' && r.dry && r.clean && r.back > 1.5 && !r.wet, `stones at ${q.id}: offered ${r.at?.toFixed(1)} m from the pile, not at ${r.from}; skips ${(r.hops ?? []).join(' ')} (hand ${r.shore?.hand.toFixed(1)} m up, waves ${r.shore?.rough.toFixed(2)}, ${r.shore?.reach.toFixed(0)} m of water)`);
  }
  t.ok(Object.values(hops).every((h) => h > 1.5) && waves.lagoon < waves.rocks, `the harbor is calmer than the open lake; on average ${Object.entries(hops).map(([k, v]) => `${v.toFixed(1)} at ${k}`).join(', ')}`);
  const r = await run(() => ({ best: S.best.skips, rounds: S.counts['rounds:skips'], games: G.games.list.filter((g) => ['bags', 'minigolf', 'drive', 'skips'].includes(g.id)).map((g) => g.say(g.id === 'skips' ? 9 : 7)).join(', ') }));
  t.ok(r.best >= 2 && r.rounds >= 1, `best throw kept: ${r.best} skips; all four games are listed (${r.games})`);

  // Away in the middle of a throw.
  await go(1586, -99.3, -1.4);
  const mid = await run(async () => { sim.advance(0.6); const o = G.sites.live.get('stones:lagoon').root.position; walk(o.x, o.z, 0.6, /Skip a stone/); tap('KeyE'); sim.advance(0.5); sim.input.set('Space', true); sim.advance(1); const on = await glance('map'), held = peek().thrown; sim.input.set('Space', false); sim.advance(0.2); sim.input.set('Space', true); sim.advance(0.9); sim.input.set('Space', false); sim.advance(0.4); const q = peek(); G.goTo(1793, 214, { yaw: 0 }); return { on, held, flying: q.phase === 'fly', hops: q.hops }; });
  const after = await run(async () => { const t0 = performance.now(); do { sim.advance(1 / 30); await new Promise((q) => setTimeout(q, 10)); } while (!G.settled && performance.now() - t0 < 20000); sim.advance(0.5); return { clean: clean(), words: [...document.querySelectorAll('.hud > div')].filter((e) => !e.hidden && /^\d+( skips?)?$/.test(e.textContent)).map((e) => e.textContent) }; });
  t.ok(mid.on && mid.held === 0 && mid.flying, `opening the map with the arm drawn back does not throw the stone${mid.on && mid.held === 0 && mid.flying ? '' : JSON.stringify(mid)}`);
  t.ok(after.clean && !after.words.length, `teleporting away from a stone in the air leaves nothing behind ${after.words.join(' ')}`);

  t.end(errs);
  await b.close();
})();
