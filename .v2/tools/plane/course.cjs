// Pictures of an air race in the real game, seen by whoever flies it.   node .v2/tools/plane/course.cjs out.png course "what,what,…" [--cols 3] [--size 800x450] [--first] [--phone portrait|landscape] [--set '{…}'] [--save '{…}'] [--pre js] [--with best|off|gold]
// what: stand (as "Go there" leaves one), card, fly, lights, seconds into the race, gate:N (just after gate N), jump:N:S (put down S seconds before gate N, without flying there), over, js:code
// The pilot follows the dotted line as somebody with a mouse would.
const { writeFileSync } = require('fs');
if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require('../../../tests/browser/lib.cjs');
(async () => {
  const [out, id, list, ...a] = process.argv.slice(2), o = { cols: 3, size: '800x450', with: 'off' };
  while (a.length) { const k = a.shift().slice(2); if (k === 'first') o.first = true; else o[k] = a.shift(); }
  const [w, h] = o.phone ? (o.phone === 'portrait' ? [390, 844] : [844, 390]) : o.size.split('x').map(Number);
  const { b, p, errs } = await open({ w, h, settings: { raceAgainst: o.with, ...JSON.parse(o.set ?? '{}') }, save: { tutorial: true, xp: 9000, camera: { foot: 'third', ride: o.first ? 'first' : 'third' }, ...JSON.parse(o.save ?? '{}') }, ...(o.phone ? { device: { viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true } } : {}) });
  await p.evaluate(() => {
    const g = sim.game, R = g.races, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    window.R = R; sim.hud.waiting.length = 0; for (const e of document.querySelectorAll('.notes .note')) e.remove(); sim.hud.put = () => {}; // unlocks of the made-up save
    const free = () => { for (const k of ['KeyW', 'ShiftLeft', 'KeyQ', 'KeyA', 'KeyD', 'KeyS']) sim.input.set(k, false); };
    window.free = free;
    window.pilot = (sec, stop) => { for (let t = 0; t < sec; t += 1 / 30) {
      const r = R.on, I = sim.input; if (!r) break;
      if (r.state === 'run' && r.v) {
        const v = r.v, f = v.flight, n = r.plan.length, i = r.next % n, l = r.plan[i], p = r.marks.trail.path, loop = (r.course.laps ?? 1) > 1, ahead = -((v.x - l.x) * l.nx + (v.z - l.z) * l.nz);
        let k = 0, best = 1e9; p.forEach((q, j) => { if (q.gate === i) { const d = Math.hypot(q.x - v.x, q.z - v.z); if (d < best) { best = d; k = j; } } });
        let far = Math.max(28, f.v * 1.15); for (; far > 0 && (loop || k + 1 < p.length); k++) far -= Math.hypot(p[(k + 1) % p.length].x - p[k % p.length].x, p[(k + 1) % p.length].z - p[k % p.length].z);
        const q = p[k % p.length], yaw = Math.atan2(v.x - q.x, v.z - q.z), e = wrap(yaw - v.yaw), on = l.g.tint === 0xf0691e && ahead < 46 && ahead > -4;
        I.set('KeyW', true); I.set('ShiftLeft', Math.abs(e) < 0.4); I.set('KeyQ', on);
        if (v.grounded) { I.set('KeyA', e > 0.1); I.set('KeyD', e < -0.1); } else { I.set('KeyA', false); I.set('KeyD', false); if (!f.trick) { f.aimYaw = v.yaw + clamp(e, -2.4, 2.4); f.aimPitch = clamp(Math.atan2(q.y - v.y, Math.max(16, Math.hypot(q.x - v.x, q.z - v.z))), -0.7, 0.6); } }
      } else free();
      sim.advance(1 / 30, 1 / 30); if (stop?.(r)) break; } };
    window.settle = async () => { for (let i = 0; i < 3000 && (!g.settled || !sim.world.isReady(sim.player.x, sim.player.z, Math.min(400, sim.world.radius)) || !g.sites.ready(sim.player.x, sim.player.z)); i++) { sim.advance(1 / 60); await new Promise((r) => setTimeout(r, 5)); } };
    window.load = async () => { for (let i = 0; i < 3000 && !sim.world.isReady(sim.player.x, sim.player.z, sim.world.radius * 0.9); i++) { sim.world.update(sim.player.x, sim.player.z); await new Promise((r) => setTimeout(r, 5)); } };
  });
  if (o.pre) await p.evaluate(o.pre);
  const shots = [];
  for (const k of list.split(',')) {
    const info = await p.evaluate(async ([id, k]) => {
      if (k.startsWith('js:')) await (0, eval)(`(async () => { ${k.slice(3)} })()`);
      else if (k === 'stand' || k === 'card') { R.visit(id); await settle(); sim.advance(0.5); if (k === 'stand') { R.close(); sim.advance(0.3); } }
      else if (!R.on) { R.begin(id, k === 'fly'); await settle(); }
      const run = async (stop) => { for (let i = 0; i < 800; i++) { let hit = false; pilot(0.5, (r) => (hit = stop(r) || r.state === 'over')); if (hit || !R.on) break; await new Promise((q) => setTimeout(q, 0)); } await load(); };
      if (k === 'fly') sim.advance(0.4); else if (k === 'lights') { if (R.on.state === 'fly') pilot(3.2); pilot(1.6); }
      else if (/^[\d.]+$/.test(k)) await run((r) => r.state === 'run' && r.t >= +k); else if (k.startsWith('gate:')) await run((r) => r.next >= +k.slice(5)); else if (k.startsWith('jump:')) {
        const [, n, t] = k.split(':').map(Number); if (R.on.state !== 'run') await run((r) => r.state === 'run');
        const r = R.on, v = r.v, i = (n - 1) % r.plan.length, p = r.marks.trail.path, end = p.map((q) => q.gate).lastIndexOf(i); let j = end, far = (t + 1.2) * 56;
        for (; far > 0 && j > 0; j--) far -= Math.hypot(p[j].x - p[j - 1].x, p[j].z - p[j - 1].z);
        const q = p[j], u = p[Math.min(p.length - 1, j + 2)]; v.place(q.x, q.y, q.z, Math.atan2(q.x - u.x, q.z - u.z)); v.flight.launch(56); v.flight.hold = q.y; r.next = q.gate + (n - 1 - i); r.t = Math.max(r.t, n * 4); r.splits.length = 0; for (let e = 0; e < r.next; e++) r.splits.push(e * 4);
        Object.assign(sim.player, { x: q.x, y: q.y, z: q.z }); r.here(r.now); Object.assign(r.was, r.now); await load(); pilot(1.2); await load();
      } else if (k === 'over') { await run((r) => r.state === 'over'); pilot(2); }
      sim.advance(1 / 60); sim.hud.tick(0.01); sim.draw();
      const r = R.on; return r ? `${r.state} ${r.time.toFixed(2)} gate ${r.next} v ${r.v?.speed.toFixed(1)} missed ${r.misses} at ${r.v?.x.toFixed(0)},${r.v?.y.toFixed(0)},${r.v?.z.toFixed(0)}` : 'no race';
    }, [id, k]);
    shots.push((await p.screenshot()).toString('base64')); console.log(k, info);
  }
  const cols = Math.min(+o.cols, shots.length), q = await b.newPage({ viewport: { width: cols * w, height: Math.ceil(shots.length / cols) * h } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px)}img{display:block;width:${w}px;height:${h}px}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
  writeFileSync(out, await q.screenshot()); console.log(out, errs.length ? errs.join('\n').slice(0, 2500) : 'no errors'); await b.close();
})();
