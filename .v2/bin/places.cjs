// Places on contact sheets, each from three sides: two free spots at eye height, as far apart as can be, and one from above. For lists of faults.
//   node .v2/bin/places.cjs places.json outdir [--size 480x300] [--rows 4] [--far 9] [--season summer] [--weather clear] [--time noon] [--up 13]      places.json: [[x, z, label, y?]]; y metres over the ground the eye looks at (0.8)
const { writeFileSync, readFileSync, mkdirSync } = require('fs');
if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require('../../tests/browser/lib.cjs');
(async () => {
  const a = process.argv.slice(2), [list, out] = a, o = { from: 0, to: 1e9, cols: 2, rows: 4, size: '480x300', far: 9, near: 260, up: 13, time: 'noon', weather: 'clear', season: 'summer' };
  for (let i = 2; i < a.length; i += 2) o[a[i].slice(2)] = a[i + 1];
  mkdirSync(out, { recursive: true });
  const [w, h] = o.size.split('x').map(Number), all = JSON.parse(readFileSync(list, 'utf8')).slice(Number(o.from), Number(o.to)), per = o.cols * o.rows;
  const { b, p, errs } = await open({ w, h, settings: { time: o.time, weather: o.weather, season: o.season, life: 0, viewRadius: Number(o.near) }, save: { tutorial: true } });
  await p.evaluate(() => { for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; });
  const q = await b.newPage({ viewport: { width: o.cols * 3 * w, height: o.rows * h } }); let shots = [], n = 0;
  for (let i = 0; i < all.length; i++) {
    const [x, z, label = '', up = 0.8] = all[i], pics = [];
    const views = await p.evaluate(async ([x, z, up, far, high]) => {
      const W = sim.world, at = W.clampToPlay(x, z); await sim.teleport(at[0], at[1], 0, 0); sim.advance(0.2, 0.1);
      const y0 = W.surface(x, z).y, ty = y0 + up, ok = [];
      for (let k = 0; k < 24; k++) for (const r of [far, far * 0.7, far * 0.45]) {
        const t = k * Math.PI / 12, ex = x + Math.sin(t) * r, ez = z + Math.cos(t) * r, ey = Math.max(W.surface(ex, ez).y, W.floor(ex, ez, y0 + 1).y) + 1.6; if (Math.abs(ey - 1.6 - y0) > 3) continue;
        let free = 0, open = true; for (let s = 0; s < r - 1; s += 0.35) { const f = s / r, px = ex + (x - ex) * f, pz = ez + (z - ez) * f, py = ey + (ty - ey) * f; if (W.collision.blocked(px, pz, py - 0.1, py + 0.1)) { open = false; break; } free = s; }
        if (open) { ok.push([t, r, ex, ey, ez]); break; }
      }
      let best = ok.length ? [ok[0], ok[0]] : [], d = -1; for (const p of ok) for (const q of ok) { let e = Math.abs(p[0] - q[0]); e = Math.min(e, 2 * Math.PI - e); const s = Math.min(e, 2.2) + (p[1] + q[1]) / far * 0.6; if (s > d) { d = s; best = [p, q]; } }
      const v = best.map(([t, r, ex, ey, ez]) => [ex, ey, ez]); while (v.length < 2) v.push([x + (v.length ? 6 : -6), y0 + 9, z + 8]); v.push([x + 0.6, y0 + high, z + high * 0.55]); return v.map((e) => [...e, x, ty, z]);
    }, [x, z, up, Number(o.far), Number(o.up)]);
    for (const v of views) { await p.evaluate((v) => { const c = sim.stage.camera, dx = v[3] - v[0], dy = v[4] - v[1], dz = v[5] - v[2]; sim.game.avatar.root.visible = false; c.position.set(v[0], v[1], v[2]); c.rotation.set(Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(-dx, -dz), 0); sim.stage.render(0, 1.6); }, v); pics.push((await p.screenshot({ type: 'jpeg', quality: 88 })).toString('base64')); }
    shots.push(pics.map((s, k) => `<div><img src="data:image/jpeg;base64,${s}"><span>${k ? '' : `${i} ${label} `}${k ? '' : `${x},${z}`}</span></div>`).join(''));
    if (shots.length === per || i === all.length - 1) { await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${o.cols * 3},${w}px);font:600 15px sans-serif}div{position:relative}div::after{content:'+';position:absolute;left:calc(50% - 5px);top:calc(50% - 10px);color:#f0f8;font-size:18px}img{display:block;width:${w}px;height:${h}px}span{position:absolute;left:0;top:0;background:#000b;color:#fff}</style>${shots.join('')}`); writeFileSync(`${out}/${String(n).padStart(2, '0')}.jpg`, await q.screenshot({ type: 'jpeg', quality: 86 })); console.log(`${out}/${String(n).padStart(2, '0')}.jpg`); n++; shots = []; }
  }
  if (errs.length) console.log(errs.join('\n').slice(0, 1500)); await b.close();
})();
