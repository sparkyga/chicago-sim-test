// The postcards of 1909 in a real browser: the card lies on the picture of the street to the pixel, the brown runs over it, nothing of it stays, by keys and by touch.
//   URL=… node tests/browser/postcards.cjs [id]      with an id the comparison for that card alone; `all` for every one of them
const { open, suite } = require('./lib.cjs');
const want = process.argv[2], t = suite('postcards');

const go = async (id) => {
  const g = sim.game, P = g.postcards, c = P.cards.find((q) => q.id === id), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  window.C = c; g.goTo(c.x, c.z); do { sim.advance(0.1, 0.1); await wait(15); } while (!g.settled);
  for (let i = 0; i < 300 && (i < 12 || g.world.pending); i++) { sim.advance(0.05, 0.05); await wait(12); }
  const p = g.player; Object.assign(p, { x: c.x + 0.3, z: c.z, yaw: c.yaw + 0.3, pitch: c.up }); p.y = g.world.floor(p.x, p.z, p.y + 2).y; P.take(c); sim.advance(1, 1 / 30);
  const i = document.querySelector('.pcard img'); await i.decode().catch(() => {}); return i.naturalWidth;
};
/** How far the edges on the card lie beside those of the street behind it: the shift at which the two agree best, in pixels of the screen. */
const beside = async () => {
  const g = sim.game, P = g.postcards, n = P.now, wait = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  for (let i = 0; i < 400 && !(n.phase === 'spill' && n.t > 0.6 + P.day.past.long); i++) sim.advance(1 / 30, 1 / 30);
  sim.draw(); await wait();
  const r = document.querySelector('.pcard img').getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height), e = document.createElement('canvas'), x = e.getContext('2d', { willReadFrequently: true }); e.width = W; e.height = H;
  const lum = () => { const D = x.getImageData(0, 0, W, H).data, L = new Float32Array(W * H); for (let i = 0; i < W * H; i++) L[i] = D[i * 4] * 0.3 + D[i * 4 + 1] * 0.59 + D[i * 4 + 2] * 0.11; const G = new Float32Array(W * H); for (let y = 1; y < H - 1; y++) for (let q = 1; q < W - 1; q++) { const i = y * W + q; G[i] = Math.min(60, Math.hypot(L[i + 1] - L[i - 1], L[i + W] - L[i - W])); } return G; };
  x.drawImage(document.querySelector('.pcard img'), 0, 0, W, H); const A = lum();
  g.stage.render(0, 2); const o = g.stage.renderer.domElement, k = o.width / innerWidth; x.drawImage(o, r.left * k, r.top * k, r.width * k, r.height * k, 0, 0, W, H); const B = lum();
  const at = (dx, dy, x0 = 0, x1 = W, y0 = 0, y1 = H) => { let s = 0, a = 0, b = 0; for (let y = Math.max(y0, 8); y < Math.min(y1, H - 8); y++) for (let q = Math.max(x0, 8); q < Math.min(x1, W - 8); q++) { const u = A[y * W + q], v = B[(y + dy) * W + q + dx]; s += u * v; a += u * u; b += v * v; } return s / Math.sqrt(a * b || 1); };
  const best = (...box) => { let m = -1, d = [0, 0]; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const v = at(dx, dy, ...box); if (v > m) { m = v; d = [dx, dy]; } } return { d, m }; };
  const h = W >> 1, all = best(), parts = [[0, h, 0, H], [h, W, 0, H]].map((q) => best(...q)); return { all, parts, w: W };
};

(async () => {
  const { b, p, errs } = await open({ w: 1200, h: 675, settings: { viewRadius: 380 } });
  const ids = want === 'all' ? await p.evaluate(() => sim.game.postcards.cards.map((c) => c.id)) : [want ?? 'armitage'];
  for (const id of ids) {
    const px = await p.evaluate(go, id); t.ok(px === 768, `${id}: the picture is there`);
    if (id === ids[0]) {
      t.ok(await p.evaluate(() => { tap('KeyE'); sim.advance(0.8, 1 / 30); return /rotateY\(180/.test(document.querySelector('.pleaf').style.transform); }), 'E turns the card');
      t.ok(await p.evaluate(() => { tap('Space'); sim.advance(1, 1 / 30); const s = document.querySelector('.pcard'); return sim.game.postcards.now.phase === 'card' && Number(s.style.opacity) === 1; }), 'held up and looking past it, it is a card and nothing else');
    } else await p.evaluate(() => { tap('Space'); sim.advance(0.7, 1 / 30); });
    await p.evaluate(() => { sim.game.player.yaw = C.yaw + 0.02; }); const r = await p.evaluate(beside), off = Math.max(...[r.all, ...r.parts].map((q) => Math.hypot(...q.d)));
    t.ok(off <= 2, `${id}: the card and the street lie on each other, ${off.toFixed(1)} pixels apart at most (alike by ${(r.all.m * 100).toFixed(0)} %, card ${r.w} px wide)`);
    const end = await p.evaluate(() => { const P = sim.game.postcards; for (let i = 0; i < 1500 && P.now; i++) sim.advance(1 / 30, 1 / 30); sim.draw(); const shrinks = !!document.querySelector('.pstill'); sim.advance(9, 1 / 30); sim.draw(); return { given: P.given(C), shrinks, left: document.querySelectorAll('.pstill, .pcard').length + (P.day ? 1 : 0) + (document.body.classList.contains('postcard') ? 1 : 0) }; });
    t.ok(end.given && end.shrinks && !end.left, `${id}: delivered, the last picture shrinks away, and nothing stays on the screen`);
  }
  if (!want) {
    await p.evaluate(() => { for (const c of sim.game.postcards.cards) sim.store.data.counts[`card:${c.id}`] = 2; sim.game.quests.complete('postcards'); sim.game.pages.open('postcards'); }); await p.waitForTimeout(700);
    t.ok(await p.evaluate(async () => { const l = [...document.querySelectorAll('.pcards img')]; await Promise.all(l.map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })); return l.length === 8 && l.every((i) => i.naturalWidth === 768); }), 'the journal shows all eight pictures');
  }
  await b.close();
  if (!want) {
    const F = await open({ device: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, settings: { viewRadius: 300 } });
    await F.p.evaluate(go, 'cafe');
    const press = async (name) => { const e = F.p.locator('.pads button, .touch button').filter({ hasText: name }).first(); await e.tap(); await F.p.evaluate(() => sim.advance(0.9, 1 / 30)); };
    await press('Turn it'); t.ok(await F.p.evaluate(() => sim.game.postcards.now.view.turned), 'on a phone: "Turn it"');
    await press('Hold it up'); const w = await F.p.evaluate(() => { const r = document.querySelector('.pcard img').getBoundingClientRect(); return [r.left, r.right, innerWidth, sim.game.postcards.now.view.held]; });
    t.ok(w[3] === 'up' && w[0] >= 0 && w[1] <= w[2], `on a phone: "Hold it up", and all of it is on the screen (${w.slice(0, 2).map(Math.round)} of ${w[2]})`);
    await press('Put it away'); t.ok(await F.p.evaluate(() => !sim.game.act && !document.querySelector('.pcard')), 'on a phone: "Put it away"');
    errs.push(...F.errs); await F.b.close();
  }
  t.end(errs);
})();
