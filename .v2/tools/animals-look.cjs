// Pictures of animals in the game, close up: node .v2/tools/animals-look.cjs out.png x,z,time kind[:n] ...   (kind in the city, or zoo:kind)
const { open } = require('../../tests/browser/lib.cjs'), { writeFileSync } = require('fs');
(async () => {
  const [out, place, ...want] = process.argv.slice(2), [x, z, time] = place.split(','), { b, p, errs } = await open({ w: 900, h: 560, settings: { time: time ?? 'noon', life: 1 }, save: { tutorial: true } }), shots = [];
  await p.evaluate(async ([x, z]) => { await sim.teleport(+x, +z, 0, 0); sim.advance(4, 1 / 30); }, [x, z]);
  for (const w of want) {
    const info = await p.evaluate(async (w) => {
      const zoo = w.startsWith('zoo:'), [kind, n = 0] = (zoo ? w.slice(4) : w).split(':'), F = sim.game.animals, P = sim.player, c = sim.stage.camera;
      const list = () => { if (kind === 'dog') return F.dogs.all.map((d) => ({ x: (d.c.x + d.who.p.x) / 2, y: d.c.y, z: (d.c.z + d.who.p.z) / 2, a: d.who.p.yaw + 1.57, l: 1.9, h: 1.5, say: `${d.kind} ${d.mind} ${d.c.mood} pace ${d.c.pace.toFixed(2)} taut ${d.taut.toFixed(2)}` })); if (zoo) return true ? (() => { const m = sim.game.sites.live, l = m instanceof Map ? [...m.values()] : [...m]; return l.map((s) => s.zone ?? s.built?.zone ?? s.b?.zone).filter(Boolean); })().flatMap((q) => q.animals).filter((a) => a.kind === kind && !a.a.away).map(({ a }) => ({ x: a.x, y: a.y, z: a.z, a: a.beast.a, l: a.body.half * 2 * a.size + 0.2, h: a.body.eyes * a.size })) : []; return F.bands.filter((q) => q.kind === kind).flatMap((q) => (q.all ?? [q.m ?? { bird: q.c }]).map((m) => m.bird)).map((q) => ({ x: q.x, y: q.y + (q.low ?? 0), z: q.z, a: q.yaw + 1.57, l: q.k.long * 2, h: q.k.tall })); };
      const A = list(); if (!A.length) return `no ${kind}`;
      const q = A.sort((s, t) => Math.hypot(s.x - P.x, s.z - P.z) - Math.hypot(t.x - P.x, t.z - P.z))[+n % A.length];
      for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden';
      sim.game.avatar.root.visible = false;
      const d = Math.max(0.55, Math.max(q.l, q.h) * 1.7), t = q.a - 1.0, X = q.x + Math.cos(t) * d, Z = q.z - Math.sin(t) * d, Y = q.y + q.h * 0.8 + d * 0.16;
      c.position.set(X, Y, Z); c.rotation.set(Math.atan2(q.y + q.h * 0.45 - Y, d), Math.atan2(X - q.x, Z - q.z), 0); sim.game.animals.draw(); sim.stage.render(0, 2); return `${kind} ${A.length} ${q.say ?? ''}`;
    }, w);
    console.log(info); shots.push((await p.screenshot()).toString('base64'));
  }
  const n = shots.length, cols = Math.min(3, n), q = await b.newPage({ viewport: { width: cols * 900, height: Math.ceil(n / cols) * 560 } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},900px)}img{display:block}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
  writeFileSync(out, await q.screenshot()); console.log(errs.length ? errs.join('\n').slice(0, 3000) : 'no console errors'); await b.close();
})();
