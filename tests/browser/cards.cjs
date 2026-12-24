// Think of a card, in a browser: can all 28 cards be read on small screens, does anything lie over them, is the question beside the card, and does it draw without errors.
const { open, suite } = require('./lib.cjs'), t = suite('cards');
const ONLY = process.env.ONLY, SCREENS = [['a phone of 360, upright', 360, 740, true], ['a phone of 412, upright', 412, 860, true], ['a phone, sideways', 740, 360, true], ['1280 by 720', 1280, 720, false], ['a small window', 800, 450, false]];
(async () => {
  const errs = [];
  const one = async ([name, w, h, touch]) => {
    const { b, p, errs: e } = await open({ w, h, settings: { viewRadius: 120, time: 'night' }, save: { tutorial: true, xp: 0, counts: { 'cards:met': 1 }, camera: { foot: 'third', ride: 'third' } }, ...(touch ? { device: { viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } } : {}) });
    try {
      const r = await p.evaluate(async () => {
        const C = await import('/src/landmarks/cards.ts'), plan = await import('/src/landmarks/cards/plan.ts'), orders = await import('/src/landmarks/cards/orders.ts'), B = plan.builder(), me = C.evenings.at(-1), sleep = (ms) => new Promise((q) => setTimeout(q, ms));
        const [X, Y, Z] = B.world(plan.TABLES[0].x + 1.4, 0, plan.TABLES[0].z), P = sim.game.player; await sim.teleport(X, Z, B.yaw(-1, 0), 0); for (let i = 0; i < 100 && !me.hands; i++) { sim.advance(1 / 30); await sleep(20); } Object.assign(P, { x: X, z: Z, y: Y + 0.05 }); sim.advance(0.5, 1 / 30);
        const until = async (f, m = 90) => { for (let q = 0; q < m && !f(); q += 1 / 30) { sim.advance(1 / 30, 1 / 30); if (Math.round(q * 30) % 20 === 0) await sleep(0); } return f(); }, tap = (k) => { sim.input.set(k, true); sim.advance(1 / 60); sim.input.set(k, false); sim.advance(1 / 60); };
        const box = (l, W, H) => { const c = sim.stage.camera, o = me.hands.trick.root; c.updateMatrixWorld(true); o.updateWorldMatrix(true, false); const q = []; for (const a of [-1, 1]) for (const b of [-1, 1]) { const v = l.p.clone().set((a * W * l.size) / 2, (b * H * l.size) / 2, 0).applyQuaternion(l.q).add(l.p).applyMatrix4(o.matrixWorld).project(c); q.push([((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]); } return { x0: Math.min(...q.map((v) => v[0])), x1: Math.max(...q.map((v) => v[0])), y0: Math.min(...q.map((v) => v[1])), y1: Math.max(...q.map((v) => v[1])) }; };
        const over = (b) => [...document.querySelectorAll('.hud .note, .hud .ride, .hud .ask, .hud .task, .touch button, .pads > *, .stick, .topkeys > *, .mini, .tr > *, .tl > *')].filter((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 2 && s.visibility !== 'hidden' && s.display !== 'none' && r.left < b.x1 - 3 && r.right > b.x0 + 3 && r.top < b.y1 - 3 && r.bottom > b.y0 + 3; }).map((e) => { const r = e.getBoundingClientRect(); return `${e.className || e.tagName}: ${e.textContent.slice(0, 20)} from ${r.left.toFixed(0)}, ${r.top.toFixed(0)} over a card to ${b.x1.toFixed(0)}, ${b.y1.toFixed(0)}`; });
        const label = sim.game.prompts.current?.label; tap('KeyE'); const K = me.hands.trick; await until(() => K.state === 'count'); await until(() => false, 1.5); sim.hud.line('Leopold', 'Spell it, land on a new one, spell that. Go on until a word does not fit any more. Remember where you stand.', 9); await sleep(300); sim.draw();
        const cards = K.cards.all.slice(0, 28).map((l) => box(l, plan.W, plan.H)), out = cards.filter((q) => q.x0 < 0 || q.y0 < 0 || q.x1 > innerWidth || q.y1 > innerHeight).length, hit = cards.flatMap(over), high = Math.min(...cards.map((q) => q.y1 - q.y0)), wide = Math.min(...cards.map((q) => q.x1 - q.x0)), order = K.order;
        tap('KeyE'); await until(() => K.state === 'ask'); await until(() => false, 2.2); await sleep(400); sim.draw(); const star = box(K.star, plan.W, plan.H), there = over(star), ask = !!document.querySelector('.ask:not([hidden])'), face = K.star.face, right = orders.ORDERS[order][orders.ends[order]], info = sim.stage.renderer.info.render;
        return { label, out, hit: [...new Set(hit)], high, wide, star, there, ask, ok: face === right, in: star.x0 > 0 && star.y0 > 0 && star.x1 < innerWidth && star.y1 < innerHeight, calls: info.calls, tris: info.triangles };
      });
      t.ok(r.label === 'Sit down' && !r.out && !r.hit.length, `${name}: all 28 cards are in the picture and nothing lies over them${r.hit.length ? ` (${r.hit})` : ''}`);
      t.ok(r.high * 0.4 > 13 && r.wide > 28, `${name}: the smallest card is ${r.wide.toFixed(0)} by ${r.high.toFixed(0)} pixels, its value ${(r.high * 0.4).toFixed(0)} high`);
      t.ok(r.ask && r.ok && r.in && !r.there.length, `${name}: the right card, ${(r.star.y1 - r.star.y0).toFixed(0)} pixels high, stands beside the question${r.there.length ? ` (${r.there})` : ''}`);
    } catch (x) { t.ok(false, `${name}: ${x.message.slice(0, 300)}`); }
    errs.push(...e); await b.close();
  };
  // Two at a time: each of them keeps a core or more busy.
  const list = SCREENS.filter((s) => !ONLY || s[0].includes(ONLY)); await Promise.all([0, 1].map(async () => { for (let s = list.shift(); s; s = list.shift()) await one(s); }));
  t.end([...new Set(errs)]);
})();
