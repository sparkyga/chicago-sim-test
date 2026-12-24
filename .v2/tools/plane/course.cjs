// Pictures of an air race in the real game, seen by whoever flies it.   node .v2/tools/plane/course.cjs out.png course "what,what,…" [--cols 3] [--size 800x450] [--first] [--phone portrait|landscape] [--set '{…}'] [--save '{…}'] [--pre js] [--with best|off|gold]
// what: stand (as "Go there" leaves one), card, fly, lights, seconds into the race, gate:N (just after gate N), before:N:S (S seconds before gate N is crossed), over, js:code
// The pilot looks at the middle of the next gate as somebody with a mouse would, and at the one after it when this one is close.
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
        const v = r.v, f = v.flight, n = r.plan.length, l = r.plan[r.next % n], m = r.next + 1 < r.total ? r.plan[(r.next + 1) % n] : null, W = sim.world, ahead = -((v.x - l.x) * l.nx + (v.z - l.z) * l.nz), t = m && ahead < 14 ? m : l;
        const y = W.surface(t.x, t.z).y + (t.lo > -1e8 ? (t.mark === 'ring' ? (t.lo + t.hi) / 2 : Math.max(t.lo + 3, Math.min(8, t.hi - 4))) : 6), yaw = Math.atan2(v.x - t.x, v.z - t.z), e = wrap(yaw - v.yaw), on = l.g.tint === 0xf0691e && ahead < 48 && ahead > -4;
        I.set('KeyW', true); I.set('ShiftLeft', Math.abs(e) < 0.4); I.set('KeyQ', on);
        if (v.grounded) { I.set('KeyA', e > 0.1); I.set('KeyD', e < -0.1); } else { I.set('KeyA', false); I.set('KeyD', false); if (!f.trick) { f.aimYaw = v.yaw + clamp(e, -2.4, 2.4); f.aimPitch = clamp(Math.atan2(y - v.y, Math.max(20, Math.hypot(t.x - v.x, t.z - v.z))), -0.7, 0.6); } }
      } else free();
      sim.advance(1 / 30, 1 / 30); if (stop?.(r)) break; } };
    window.settle = async () => { for (let i = 0; i < 3000 && (!g.settled || !sim.world.isReady(sim.player.x, sim.player.z, Math.min(400, sim.world.radius)) || !g.sites.ready(sim.player.x, sim.player.z)); i++) { sim.advance(1 / 60); await new Promise((r) => setTimeout(r, 5)); } };
    window.load = async () => { for (let i = 0; i < 3000 && !sim.world.isReady(sim.player.x, sim.player.z, sim.world.radius * 0.9); i++) { sim.world.update(sim.player.x, sim.player.z); await new Promise((r) => setTimeout(r, 5)); } };
  });
  if (o.pre) await p.evaluate(o.pre);
  const shots = [];
  // A run without pictures first, to know when each gate is crossed.
  let at = null;
  if (/before:/.test(list)) at = await p.evaluate(async (id) => { R.begin(id, false); await settle(); const s = []; for (let i = 0; i < 400 && R.on?.state !== 'over'; i++) { pilot(0.5, (r) => { if (r.next > s.length) s.push(r.t); return r.state === 'over'; }); await new Promise((q) => setTimeout(q, 0)); } free(); const n = R.on?.misses; R.on?.stop(); return { s, n }; }, id);
  if (at) console.log('gates at', at.s.map((q) => q.toFixed(1)).join(' '), 'missed', at.n);
  for (const k of list.split(',')) {
    const info = await p.evaluate(async ([id, k, at]) => {
      if (k.startsWith('js:')) await (0, eval)(`(async () => { ${k.slice(3)} })()`);
      else if (k === 'stand' || k === 'card') { R.visit(id); await settle(); sim.advance(0.5); if (k === 'stand') { R.close(); sim.advance(0.3); } }
      else if (!R.on) { R.begin(id, k === 'fly'); await settle(); }
      const run = async (stop) => { for (let i = 0; i < 800; i++) { let hit = false; pilot(0.5, (r) => (hit = stop(r) || r.state === 'over')); if (hit || !R.on) break; await new Promise((q) => setTimeout(q, 0)); } await load(); };
      if (k === 'fly') sim.advance(0.4); else if (k === 'lights') { if (R.on.state === 'fly') pilot(3.2); pilot(1.6); }
      else if (/^[\d.]+$/.test(k)) await run((r) => r.state === 'run' && r.t >= +k); else if (k.startsWith('gate:')) await run((r) => r.next >= +k.slice(5)); else if (k.startsWith('before:')) { const [, n, s] = k.split(':').map(Number); await run((r) => r.state === 'run' && r.t >= at.s[n - 1] - s); } else if (k === 'over') { await run((r) => r.state === 'over'); pilot(2); }
      sim.advance(1 / 60); sim.hud.tick(0.01); sim.draw();
      const r = R.on; return r ? `${r.state} ${r.time.toFixed(2)} gate ${r.next} v ${r.v?.speed.toFixed(1)} missed ${r.misses} at ${r.v?.x.toFixed(0)},${r.v?.y.toFixed(0)},${r.v?.z.toFixed(0)}` : 'no race';
    }, [id, k, at]);
    shots.push((await p.screenshot()).toString('base64')); console.log(k, info);
  }
  const cols = Math.min(+o.cols, shots.length), q = await b.newPage({ viewport: { width: cols * w, height: Math.ceil(shots.length / cols) * h } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px)}img{display:block;width:${w}px;height:${h}px}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
  writeFileSync(out, await q.screenshot()); console.log(out, errs.length ? errs.join('\n').slice(0, 2500) : 'no errors'); await b.close();
})();
