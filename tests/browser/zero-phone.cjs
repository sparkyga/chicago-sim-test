// Nothing to nothing on a phone, upright and sideways: the board fills the picture and nothing covers the big plates.
const { open, suite } = require('./lib.cjs');
const { devices } = require('playwright');

(async () => {
  const t = suite('zero-phone'), all = [];
  const begin = async (o) => {
    const q = await open({ settings: { time: 'night', season: 'winter', viewRadius: 320 }, save: { xp: 100, tutorial: true, places: ['wrigley'] }, ...o });
    await q.p.evaluate(async () => {
      sim.input.lock = () => {}; const faces = await import('/src/landmarks/wrigley/faces.ts'), chair = await import('/src/landmarks/wrigley/zero/chair.ts'), story = await import('/src/landmarks/wrigley/zero/story.ts'); Object.assign(window, { G: sim.game, faces, story }); sim.store.data.camera.foot = 'first';
      await sim.teleport(chair.CHAIR.x + 0.9, chair.CHAIR.z + 0.6, chair.CHAIR.yaw); for (let i = 0; i < 400 && !(G.sites.live.has('wrigley:hands') && G.sites.live.has('wrigley:boards')); i++) { sim.advance(1 / 30, 1 / 30); await new Promise((r) => setTimeout(r, 2)); } sim.advance(1.5, 1 / 30);
      window.Z = sim.stage.scene.getObjectByName('ballgame').userData.zero; window.board = () => { let e; faces.touch('board', (c) => { e = c.getImageData(0, 0, 1280, 480).data.slice(); return false; }); return e; };
      window.sit = async () => { tap('KeyE'); await new Promise((r) => setTimeout(r, 30)); sim.advance(0.05, 1 / 60); return Z.t !== null; };
    });
    return q;
  };
  for (const [name, d] of [['upright', 'iPhone 13'], ['sideways', 'iPhone 13 landscape']]) {
    const { b, p, errs } = await begin({ device: { ...devices[d], deviceScaleFactor: 1 } });
    const r = await p.evaluate(async () => {
      const { BOARD } = await import('/src/landmarks/wrigley/plan.ts'); await sit(); G.act.cues.skip(20); sim.advance(3.5, 1 / 30); sim.draw(); const c = sim.stage.camera, W = innerWidth, H = innerHeight; c.updateMatrixWorld(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const e of [-1, 1]) for (const y of [BOARD.y0, BOARD.y1]) { const v = c.position.clone().set(BOARD.x + BOARD.nz * e * BOARD.half, y, BOARD.z - BOARD.nx * e * BOARD.half).project(c), X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      const over = [...document.querySelectorAll('.touch button, .corner > *, .topkeys')].filter((e) => { const q = e.getBoundingClientRect(), st = getComputedStyle(e); return q.width > 4 && st.visibility !== 'hidden' && st.display !== 'none' && !e.closest('.corner:not(.br)') && q.left < x1 - 2 && q.right > x0 + 2 && q.top < y0 + (y1 - y0) * 0.5 && q.bottom > y0; }).map((e) => e.className || e.textContent);
      return { box: [x0, x1, y0, y1].map(Math.round), W, H, over };
    });
    t.ok(r.box[0] >= -2 && r.box[1] <= r.W + 2 && r.box[2] >= 0 && r.box[1] - r.box[0] > r.W * 0.55 && !r.over.length, `a phone ${name}: the board fills ${r.box[1] - r.box[0]} of ${r.W} points, and nothing covers the big plates${r.over.length ? `: ${r.over.join(', ')}` : ''}`);
    all.push(...errs); await b.close();
  }
  t.end(all);
})();
