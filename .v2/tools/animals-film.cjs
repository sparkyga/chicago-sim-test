// A film strip of an animal in the game: node .v2/tools/animals-film.cjs out.png x,z,time kind[:n] step count [stop]   (dog: with its person, seen from the side; stop: the person stands still)
const { open } = require('../../tests/browser/lib.cjs'), { writeFileSync } = require('fs');
(async () => {
  const [out, place, want, step = '0.12', count = '8', mode = ''] = process.argv.slice(2), [x, z, time] = place.split(','), [kind, n = 0] = want.split(':'), { b, p, errs } = await open({ w: 640, h: 470, settings: { time: time ?? 'noon', life: 1 }, save: { tutorial: true } }), shots = [];
  await p.evaluate(async ([x, z]) => { await sim.teleport(+x, +z, 0, 0); sim.advance(6, 1 / 30); }, [x, z]);
  for (let i = 0; i < +count; i++) {
    const say = await p.evaluate(([kind, n, step, mode, i]) => {
      const F = sim.game.animals, c = sim.stage.camera, P = sim.player;
      for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden';
      sim.game.avatar.root.visible = false;
      const zoo = kind.startsWith('zoo-'), pick = () => { if (kind === 'dog') { if (!F.dogs.all.length) { const W = sim.game.street.walkers.all.slice().sort((a, b) => Math.hypot(a.p.x - P.x, a.p.z - P.z) - Math.hypot(b.p.x - P.x, b.p.z - P.z)); if (W.length) F.dogs.all.push(F.dogs.join(W[0])); sim.advance(1, 1 / 30); } const l = F.dogs.all.slice().sort((a, b) => Math.hypot(a.c.x - P.x, a.c.z - P.z) - Math.hypot(b.c.x - P.x, b.c.z - P.z)); return l[+n % l.length]; } if (zoo) { const m = sim.game.sites.live, s = m instanceof Map ? [...m.values()] : [...m]; return s.map((q) => q.zone ?? q.built?.zone ?? q.b?.zone).filter(Boolean).flatMap((q) => q.animals).filter((a) => a.kind === kind.slice(4) && !a.a.away)[+n]?.a; } return F.bands.filter((q) => q.kind === kind).flatMap((q) => (q.all ?? [q.m ?? { bird: q.c }]).map((m) => m.bird))[+n]; };
      const d = (window.__film ??= pick()); if (!d) return `no ${kind}`;
      if (mode === 'stop' && d.who) d.who.pace = 0;
      // The player walks along beside somebody with a dog: people take real steps only for whoever is close by.
      const along = () => { const o = d.who.p, t = (window.__a ??= o.yaw + 1.57), x = (d.c.x + o.x) / 2 + Math.cos(t - 1.57) * 4, z = (d.c.z + o.z) / 2 - Math.sin(t - 1.57) * 4; P.x = x; P.z = z; P.y = sim.world.surface(x, z).y; P.vx = P.vy = P.vz = 0; F.last = [x, z]; };
      if (d.who && !i) for (let t = 0; t < 1.5; t += 1 / 60) { along(); sim.advance(1 / 60, 1 / 60); }
      if (i) for (let t = 0; t < +step - 1e-6; t += 1 / 60) { if (d.who) along(); sim.advance(1 / 60, 1 / 60); }
      const q = d.c ?? d, o = d.who?.p ?? q, a = d.who ? o.yaw + 1.57 : q.yaw !== undefined ? q.yaw + 1.57 : q.beast.a, A = (window.__a ??= a), X = (q.x + o.x) / 2, Z = (q.z + o.z) / 2, h = d.who ? 0.75 : q.body?.tall ? q.body.tall * (q.size ?? 1) * 0.8 : 0.3, D = d.who ? 3.1 : Math.max(0.7, (q.body?.half ?? 0.3) * (q.size ?? 1) * 5), t = A - 1.35;
      const cx = X + Math.cos(t) * D, cz = Z - Math.sin(t) * D, cy = q.y + h + D * 0.1; c.position.set(cx, cy, cz); c.rotation.set(Math.atan2(q.y + h - cy, D), Math.atan2(cx - X, cz - Z), 0);
      F.draw(); sim.game.street?.walkers?.people.update(c.position); sim.stage.render(0, 2); return d.who ? `${(i * step).toFixed(2)} ${d.kind} ${d.mind}/${q.mood} pace ${q.pace.toFixed(2)} taut ${d.taut.toFixed(2)}` : `${(i * step).toFixed(2)} ${kind}`;
    }, [kind, n, step, mode, i]);
    console.log(say); shots.push((await p.screenshot()).toString('base64'));
  }
  const m = shots.length, cols = Math.min(4, m), q = await b.newPage({ viewport: { width: cols * 640, height: Math.ceil(m / cols) * 470 } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},640px)}img{display:block}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
  writeFileSync(out, await q.screenshot()); console.log(errs.length ? errs.join('\n').slice(0, 3000) : 'no console errors'); await b.close();
})();
