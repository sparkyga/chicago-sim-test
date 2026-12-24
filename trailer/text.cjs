// Draws the words of the film, picture by picture, on nothing: captions, chapter names, key caps, fades, and the phone around its shot.
//   node trailer/text.cjs [shot ...] [--clips dir] [--out dir]        without shots: all of the cut
// Key caps go down when the shot pressed the key (clips/<shot>.keys.json). Pictures that look the same are drawn once. The dev server is URL.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { css, LAYER } = require('./layer.cjs');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(`--${k}`); return i < 0 ? d : a.splice(i, 2)[1]; }, clips = path.resolve(opt('clips', path.join(__dirname, 'clips'))), out = path.resolve(opt('out', path.join(__dirname, 'text')));
const cut = JSON.parse(fs.readFileSync(path.join(__dirname, 'cut.json'), 'utf8')), url = process.env.URL || 'http://localhost:5173/', FPS = 30, SRC = fs.readFileSync(path.join(__dirname, 'layer.cjs'), 'utf8') + fs.readFileSync(__filename, 'utf8');
/** The body of a phone with a hole for the picture: 1083 by 500 points 52 points from the top of 1280 by 720. */
const phone = `<div class="phone" style="position:absolute;left:98.5px;top:52px;width:1083px;height:500px;border-radius:44px;box-shadow:0 0 0 3px #4a5560,0 0 0 20px #11181d,0 0 0 22px #56616b,0 26px 70px 14px #05090ccc"></div>`;
(async () => {
  const list = a.length ? cut.filter((c) => a.includes(c.shot)) : cut, b = await chromium.launch(), t0 = Date.now(); let made = 0, kept = 0;
  try {
    const work = [...list], one = async () => {
      const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 }); p.on('pageerror', (e) => console.log(e.message));
      await p.route('**/quiet.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>quiet</title><script type="module">FONTS;document.fonts.ready.then(async()=>{await Promise.all(["800 62px Big Shoulders Variable","700 20px Overpass","600 21px Overpass"].map((f)=>document.fonts.load(f,"Chicago 59")));window.ok=1})</script><body></body>'.replace('FONTS', fonts()) }));
      await p.goto(new URL('quiet.html', url).href); await p.waitForFunction(() => window.ok); await p.addStyleTag({ content: 'html, body { background: transparent !important; }' }); await p.evaluate(LAYER, css);
      for (let S = work.shift(); S; S = work.shift()) {
        const dir = path.join(out, S.shot), kf = path.join(clips, `${S.shot}.keys.json`), press = fs.existsSync(kf) ? JSON.parse(fs.readFileSync(kf, 'utf8')) : [], stamp = crypto.createHash('md5').update(JSON.stringify([S, press]) + SRC).digest('hex'), mark = path.join(dir, 'stamp');
        if (fs.existsSync(mark) && fs.readFileSync(mark, 'utf8') === stamp) { kept++; continue; }
        fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
        const seen = new Map(), N = Math.round(S.seconds * FPS), from = Math.round((S.from ?? 0) * FPS);
        for (let f = 0; f < N; f++) {
          const html = await p.evaluate(([t, S, press, phone]) => { FILM.write(t, S, press); if (phone) FILM.film.insertAdjacentHTML('afterbegin', phone); return FILM.film.innerHTML; }, [f / FPS, S, press.map(([g, k, v]) => [g - from, k, v]), S.phone ? phone : '']);
          const file = path.join(dir, `${String(f).padStart(5, '0')}.png`), old = seen.get(html);
          if (old) fs.linkSync(old, file); else { await p.screenshot({ path: file, omitBackground: true }); seen.set(html, file); made++; }
        }
        fs.writeFileSync(mark, stamp);
      }
      await p.close();
    };
    await Promise.all([one(), one(), one()]);
  } finally { await b.close(); }
  console.log(`${list.length} shots, ${kept} as they were, ${made} pictures drawn in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
})();
/** The same fonts and colours as the game: whatever style sheets main.ts takes in. */
function fonts() { return [...fs.readFileSync(path.join(__dirname, '../src/main.ts'), 'utf8').matchAll(/^import '([^']+)';/gm)].map(([, f]) => `import '${f.startsWith('.') ? `/src/${f.slice(2)}` : `/node_modules/${f}`}'`).join(';'); }
