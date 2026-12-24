// Contact sheet of a bench with a plate: node .v2/tools/benches-film.cjs out.png hat [--from -5 --to 40 --every 3] [--third] [--time night] [--weather snow] [--season winter] [--size 640x360] [--cols 4] [--phone] [--turn 0.5] [--pitch 0.1] [--js "…"]
const { writeFileSync } = require('fs');
const { open } = require('../../tests/browser/lib.cjs');
(async () => {
  const a = process.argv.slice(2), out = a.shift(), id = a.shift(), o = { from: -4, to: 40, every: 3, size: '640x360', cols: 4 }, st = {};
  for (let i = 0; i < a.length; i++) { const k = a[i].slice(2); if (k === 'third' || k === 'phone' || k === 'hud') o[k] = true; else if (['time', 'weather', 'season', 'life'].includes(k)) { st[k] = a[++i]; if (k === 'life') st[k] = +st[k]; } else o[k] = a[++i]; }
  const [w, h] = o.size.split('x').map(Number), { b, p, errs } = await open({ w, h, settings: st, save: { tutorial: true, ...(o.save ? JSON.parse(o.save) : {}) }, ...(o.phone ? { device: { viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true } } : {}) });
  const info = await p.evaluate(async ([id, third, js, hud]) => {
    const { NOOKS } = await import('/src/landmarks/plates/list.ts'), P = await import('/src/landmarks/plates.ts'); window.PL = P.playing; const n = NOOKS.find((q) => q.id === id), f = [n.x - Math.sin(n.yaw) * 0.9, n.z - Math.cos(n.yaw) * 0.9];
    sim.store.data.camera.foot = third ? 'third' : 'first'; await sim.teleport(f[0], f[1], n.yaw, 0); window.NK = n; if (!hud) document.body.classList.add('bare'); if (js) (0, eval)(js); sim.advance(1.2, 1 / 30); const l = sim.game.prompts.current?.label; sim.input.set('KeyE', true); sim.advance(1 / 30, 1 / 30); sim.input.set('KeyE', false); for (let i = 0; i < 200 && !PL.now; i++) sim.advance(1 / 30, 1 / 30); return [l, !!PL.now, PL.now?.t, sim.game.act?.title];
  }, [id, !!o.third, o.js || '', !!o.hud]);
  console.log(JSON.stringify(info));
  const shots = [], notes = [];
  for (let t = Number(o.from); t <= Number(o.to); t += Number(o.every)) {
    const q = await p.evaluate(async ([t, turn, pitch, tap]) => { const S = sim; let g = 0; while (PL.now && PL.now.t < t && g++ < 4000) { if (tap && !window.tapped && PL.now.t >= tap[0]) { window.tapped = 1; S.input.set(tap[1], true); S.advance(1 / 30, 1 / 30); S.input.set(tap[1], false); } S.advance(1 / 30, 1 / 30); } await new Promise((r) => setTimeout(r, 20)); if (turn !== null) S.game.player.yaw = NK.yaw + turn; if (pitch !== null) S.game.player.pitch = pitch; S.advance(1 / 30, 1 / 30); S.draw(); const i = S.renderer?.info?.render ?? S.stage?.renderer?.info?.render; return [PL.now?.t ?? null, i?.triangles, i?.calls]; }, [t, o.turn === undefined ? null : Number(o.turn), o.pitch === undefined ? null : Number(o.pitch), o.tap ? [Number(o.tap.split(':')[0]), o.tap.split(':')[1]] : null]);
    notes.push(`${t.toFixed(1)}`); shots.push((await p.screenshot()).toString('base64')); if (q[0] === null) { console.log('over at', t); break; }
  }
  const cols = Math.min(Number(o.cols), shots.length), rows = Math.ceil(shots.length / cols), q = await b.newPage({ viewport: { width: cols * w, height: rows * h } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px);font:600 14px sans-serif}div{position:relative}img{display:block;width:${w}px;height:${h}px}span{position:absolute;left:0;top:0;background:#000b;color:#fff;padding:2px 6px}</style>${shots.map((s, i) => `<div><img src="data:image/png;base64,${s}"><span>${notes[i]}</span></div>`).join('')}`);
  writeFileSync(out, await q.screenshot(out.endsWith('.jpg') ? { type: 'jpeg', quality: 80 } : {})); console.log(out, errs.length ? errs.join('\n').slice(0, 2500) : 'no console errors'); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
