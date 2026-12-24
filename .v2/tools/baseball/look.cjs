// node look.cjs out.jpg [--size WxH] [--cols N] [--time ..] [--weather ..] [--season ..] [--phone up|side] [--w 640] scenario.js
// The scenario is a list of "name | js" lines; one picture after each. Lines that begin with ! only run.
const { readFileSync, writeFileSync } = require('fs');
process.argv[1] = '/x/batting.cjs';
const { open } = require('../../../tests/browser/lib.cjs'), pw = require('../../../node_modules/playwright');
(async () => {
  const a = process.argv.slice(2), out = a.shift(), o = { size: '1280x720', cols: 2, w: 0 }, st = {}, files = [];
  for (let i = 0; i < a.length; i++) { const k = a[i]; if (!k.startsWith('--')) files.push(k); else if (['time', 'weather', 'season'].includes(k.slice(2))) st[k.slice(2)] = a[++i]; else o[k.slice(2)] = k === "--raw" ? true : a[++i]; }
  let [w, h] = o.size.split('x').map(Number), device;
  if (o.phone) { const d = pw.devices[o.phone === 'side' ? 'iPhone 13 landscape' : 'iPhone 13']; device = { ...d, deviceScaleFactor: 1.5 }; ({ width: w, height: h } = d.viewport); }
  const t0 = Date.now(), { b, p, errs } = await open({ w, h, settings: st, device, save: { tutorial: true, xp: 5000 } });
  await p.evaluate(readFileSync(__dirname + '/page.js', 'utf8'));
  const shots = [], lines = files.flatMap((f) => readFileSync(f, 'utf8').split('\n')).filter((l) => l.trim() && !l.startsWith('//'));
  for (const l of lines) {
    const quiet = l.startsWith('!'), i = l.indexOf('|'), name = quiet ? '' : l.slice(0, i).trim(), js = quiet ? l.slice(1) : l.slice(i + 1);
    let r; try { r = await p.evaluate(`(async () => { ${js}\n })()`); } catch (e) { console.log('ERR', name || js.slice(0, 60), String(e).slice(0, 400)); break; }
    if (r !== undefined) console.log(name || '!', JSON.stringify(r));
    if (quiet) continue;
    if (!o.raw) await p.evaluate(() => { sim.draw(); sim.hud.tick?.(0); });
    shots.push([name, (await p.screenshot({ type: 'jpeg', quality: 88 })).toString('base64')]);
  }
  if (shots.length) {
    const W = Number(o.w) || w, H = Math.round((W * h) / w), cols = Math.min(Number(o.cols), shots.length), rows = Math.ceil(shots.length / cols), q = await b.newPage({ viewport: { width: cols * W, height: rows * H } });
    await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${W}px);font:600 14px sans-serif}div{position:relative}img{display:block;width:${W}px;height:${H}px}span{position:absolute;right:0;top:0;background:#000b;color:#fff;padding:1px 6px}</style>${shots.map(([n, s]) => `<div><img src="data:image/jpeg;base64,${s}"><span>${n}</span></div>`).join('')}`);
    await q.waitForTimeout(150);
    writeFileSync(out, await q.screenshot({ type: 'jpeg', quality: 85 }));
  }
  console.log(`${out}: ${shots.length} pictures in ${((Date.now() - t0) / 1000).toFixed(0)} s${errs.length ? `\n${errs.join('\n').slice(0, 3000)}` : ', no console errors'}`);
  await b.close();
})();
