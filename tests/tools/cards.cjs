// Takes the pictures for the postcards of 1909 (src/landmarks/postcards) in the game itself, tints them by hand and writes public/cards/<id>.jpg.
//   node tests/tools/cards.cjs [id ...]           all of them, or some
//   node tests/tools/cards.cjs --out DIR [id ...]  somewhere else, with the untouched pictures beside each, brown and in colour: <id>-plain.png, <id>-real.png
// Do this again after anything has changed that is to be seen on them: streets, houses, trees, landmarks. The dev server is URL, or http://localhost:$PORT/.
const { writeFileSync, mkdirSync } = require('fs');
if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require('../browser/lib.cjs');
const a = process.argv.slice(2); let out = `${__dirname}/../../public/cards`, raw = false;
if (a[0] === '--out') { a.shift(); out = a.shift(); raw = true; }

(async () => {
  const { b, p, errs } = await open({ w: 640, h: 400, settings: { viewRadius: 480 }, save: { tutorial: true } });
  mkdirSync(out, { recursive: true });
  const ids = await p.evaluate(() => sim.game.postcards.cards.map((c) => c.id));
  for (const id of a.length ? a : ids) {
    const r = await p.evaluate(async (id) => {
      const g = sim.game, P = g.postcards, c = P.cards.find((q) => q.id === id); for (const q of P.cards) sim.store.data.counts[`card:${q.id}`] = 1; /* no glint in any mailbox */ const wait = (ms) => new Promise((q) => setTimeout(q, ms));
      g.goTo(c.x, c.z); do { sim.advance(0.1, 0.1); await wait(20); } while (!g.settled);
      for (let i = 0; i < 400 && (i < 25 || g.world.pending); i++) { sim.advance(0.1, 0.1); await wait(15); }
      P.pose(c, true);
      // The part of the view that is on the card, twice as large.
      const F = P.field, k = (768 * 2) / (2 * F.w), S = g.stage, R = S.renderer, cam = S.camera, T = 0.5, Q = 0.75;
      R.setPixelRatio(1); R.setSize(1536, 1024); cam.aspect = Q / T; cam.fov = (2 * Math.atan(T) * 180) / Math.PI;
      const place = () => { cam.position.set(c.x, P.height(c), c.z); cam.rotation.set(c.up, c.yaw, 0); cam.setViewOffset(2 * Q * k, 2 * T * k, (Q - F.w) * k, (T + F.low - F.h) * k, 1536, 1024); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
      place(); const eye = S.resize; S.resize = () => {}; g.world.see(cam.position);
      const shot = (old) => { P.tone(old); place(); g.world.view(cam, S.air.yearday, 340, 2); S.render(0, 2); const e = document.createElement('canvas'); e.width = 768; e.height = 512; const q = e.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(R.domElement, 0, 0, 768, 512); return e; };
      for (let i = 0; i < 3; i++) { shot(1); await wait(60); }
      const old = shot(1), now = shot(0), o = old.getContext('2d'), A = o.getImageData(0, 0, 768, 512), B = now.getContext('2d').getImageData(0, 0, 768, 512).data, D = A.data, W = 768, H = 512;
      // Four flat colours, laid on with a brush: where the colour of the real thing says so, and never quite to the edge.
      const M = [0, 1, 2, 3].map(() => new Float32Array(W * H)), PAINT = [[150, 186, 196], [128, 142, 84], [176, 92, 66], [226, 190, 116]];
      for (let i = 0; i < W * H; i++) { const r = B[i * 4], gr = B[i * 4 + 1], b = B[i * 4 + 2], mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), sat = mx ? (mx - mn) / mx : 0; if (sat < 0.05) continue; const h = mx === mn ? 0 : mx === r ? ((gr - b) / (mx - mn) + 6) % 6 : mx === gr ? 2 + (b - r) / (mx - mn) : 4 + (r - gr) / (mx - mn); const wet = id === 'cafe' && i / W > 175 && h > 1.2 && h < 4.4 && sat < 0.42 && !(i / W < 215 && sat > 0.3); /* a pond that mirrors its trees is still a pond */ const w = wet || h > 2.7 && h < 4.4 ? 0 : h > 1.05 && h <= 2.7 ? 1 : (h < 0.55 || h > 5.4) && sat > 0.28 ? 2 : h >= 0.55 && h <= 1.05 && sat > 0.3 ? 3 : -1; if (w === 0) M[0][i] = wet ? 1.5 : Math.min(1.15, sat * 4.5); else if (w > 0 && sat > 0.10) M[w][i] = Math.min(1, sat * 2.6); }
      const blur = (m, n) => { const t = new Float32Array(W * H); for (let y = 0; y < H; y++) { let s = 0; for (let x = -n; x < W; x++) { s += (x + n < W ? m[y * W + x + n] : 0) - (x - n - 1 >= 0 ? m[y * W + x - n - 1] : 0); if (x >= 0) t[y * W + x] = s / (2 * n + 1); } } for (let x = 0; x < W; x++) { let s = 0; for (let y = -n; y < H; y++) { s += (y + n < H ? t[(y + n) * W + x] : 0) - (y - n - 1 >= 0 ? t[(y - n - 1) * W + x] : 0); if (y >= 0) m[y * W + x] = s / (2 * n + 1); } } return m; };
      M.forEach((m, k) => blur(blur(m, k ? 2 : 5), k ? 1 : 3));
      let s = id.length * 7919 + 13; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, dust = new Float32Array(W * H); for (let i = 0; i < W * H; i++) dust[i] = rnd() - 0.5; blur(dust, 1);
      for (let i = 0; i < W * H; i++) for (let j = 0; j < 3; j++) { let v = D[i * 4 + j]; const lum = (D[i * 4] * 0.34 + D[i * 4 + 1] * 0.53 + D[i * 4 + 2] * 0.13) / 200; for (let k = 0; k < 4; k++) { const m = M[k][i] * [0.44, 0.42, 0.42, 0.34][k], pale = k ? 0 : 0.18; v += (Math.min(250, PAINT[k][j] * Math.min(1.22, 0.30 + pale + 0.80 * lum)) - v) * m; } D[i * 4 + j] = v + dust[i] * 16; }
      o.putImageData(A, 0, 0);
      // A hundred years in a mailbox: specks, a crease across one corner, paler and browner at the rim.
      for (let i = 0; i < 70; i++) { const x = rnd() * W, y = rnd() * H, q = 0.4 + rnd() * rnd() * 2.4; o.fillStyle = rnd() < 0.55 ? `rgba(248,238,212,${0.25 + rnd() * 0.4})` : `rgba(70,44,24,${0.15 + rnd() * 0.3})`; o.beginPath(); o.ellipse(x, y, q, q * (0.5 + rnd()), rnd() * 3, 0, 7); o.fill(); }
      { const x = W * (0.80 + rnd() * 0.08), y = H * (0.18 + rnd() * 0.08); o.lineCap = 'round'; for (const [d, c, w] of [[0, 'rgba(250,240,216,.50)', 1.5], [1.4, 'rgba(74,46,26,.26)', 1.6]]) { o.strokeStyle = c; o.lineWidth = w; o.beginPath(); o.moveTo(x + d, -4); o.quadraticCurveTo(x + (W - x) * 0.46 + d, y * 0.42 + d, W + 4, y + d); o.stroke(); } }
      { const q = o.createRadialGradient(W / 2, H / 2, H * 0.52, W / 2, H / 2, H * 0.95); q.addColorStop(0, 'rgba(96,60,30,0)'); q.addColorStop(1, 'rgba(96,60,30,.26)'); o.fillStyle = q; o.fillRect(0, 0, W, H); }
      let q = 0.86, u = old.toDataURL('image/jpeg', q); while (u.length * 0.75 > 59000 && q > 0.3) u = old.toDataURL('image/jpeg', (q -= 0.04));
      const plain = shot(1).toDataURL('image/png'), real = shot(0).toDataURL('image/png'); S.resize = eye; cam.clearViewOffset(); S.resize(); P.pose(c, false);
      return { u, plain, real, q };
    }, id);
    const f = Buffer.from(r.u.split(',')[1], 'base64'); writeFileSync(`${out}/${id}.jpg`, f); if (raw) for (const k of ['plain', 'real']) writeFileSync(`${out}/${id}-${k}.png`, Buffer.from(r[k].split(',')[1], 'base64'));
    console.log(`${id}: ${(f.length / 1024).toFixed(0)} KB, quality ${r.q.toFixed(2)}`);
  }
  if (errs.length) console.log(errs.slice(0, 4).join('\n'));
  await b.close();
})();
