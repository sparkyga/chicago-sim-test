// Nothing to nothing in a browser: what a picture of the board costs, that the board is afterwards what it was before, pixel for pixel. Phones: zero-phone.cjs.
const { open, suite } = require('./lib.cjs');

(async () => {
  const t = suite('zero'), all = [];
  const begin = async (o) => {
    const q = await open({ settings: { time: 'night', season: 'winter', viewRadius: 320 }, save: { xp: 100, tutorial: true, places: ['wrigley'] }, ...o });
    await q.p.evaluate(async () => {
      sim.input.lock = () => {}; const faces = await import('/src/landmarks/wrigley/faces.ts'), chair = await import('/src/landmarks/wrigley/zero/chair.ts'), story = await import('/src/landmarks/wrigley/zero/story.ts'); Object.assign(window, { G: sim.game, faces, story }); sim.store.data.camera.foot = 'first';
      await sim.teleport(chair.CHAIR.x + 0.9, chair.CHAIR.z + 0.6, chair.CHAIR.yaw); for (let i = 0; i < 400 && !(G.sites.live.has('wrigley:hands') && G.sites.live.has('wrigley:boards')); i++) { sim.advance(1 / 30, 1 / 30); await new Promise((r) => setTimeout(r, 2)); } sim.advance(1.5, 1 / 30);
      window.Z = sim.stage.scene.getObjectByName('ballgame').userData.zero; window.board = () => { let e; const q = (window.copy ??= Object.assign(document.createElement('canvas'), { width: 1280, height: 480 })), o = q.getContext('2d', { willReadFrequently: true }); faces.touch('board', (c) => { o.clearRect(0, 0, 1280, 480); o.drawImage(c.canvas, 0, 0); return false; }); e = o.getImageData(0, 0, 1280, 480).data.slice(); return e; };
      window.sit = async () => { tap('KeyE'); await new Promise((r) => setTimeout(r, 30)); sim.advance(0.05, 1 / 60); return Z.t !== null; };
    });
    return q;
  };
  {
    const { b, p, errs } = await begin({ w: 960, h: 540 }), run = (f, a) => p.evaluate(f, a);
    let r = await run(async () => {
      const a = board(), out = []; for (const at of [3, 45, 78, 99.4, 104, 112.9]) { await sit(); G.act.cues.skip(at); sim.advance(0.4, 1 / 60); const b = board(); let other = 0; for (let i = 0; i < b.length; i += 4) if (Math.abs(b[i] - a[i]) > 8) other++; tap('KeyE'); sim.advance(2.6, 1 / 30); const c = board(); let d = 0; for (let i = 0; i < c.length; i++) if (c[i] !== a[i]) d++; out.push([at, other, d]); }
      return out;
    });
    t.ok(r.every(([, o, d]) => o > 20000 && d === 0), `left at ${r.map((q) => q[0]).join(', ')} s, the board shows again what it showed before, pixel for pixel: ${r.map((q) => q[2])} differ`);
    // The painter by itself, every picture of the story at 30 a second, when most changes from one to the next.
    r = await run(async () => {
      const { Plates } = await import('/src/landmarks/wrigley/zero/plates.ts'), e = document.createElement('canvas'); e.width = 1280; e.height = 480; const c = e.getContext('2d'), P = new Plates(), ms = []; let small = 0;
      // What the canvas still owes is asked for after every picture, or some later one would pay for all of them.
      const q = document.createElement('canvas'), o = (q.width = q.height = 1, q.getContext('2d', { willReadFrequently: true })), done = () => { o.drawImage(e, 0, 0, 1, 1); o.getImageData(0, 0, 1, 1); };
      P.keep(e); for (const s of [3, 50, 54, 64, 66, 75, 90]) { P.paint(c, s); done(); }
      for (let n = 0; n < 2; n++) { P.keep(e); for (let k = 0; k < story.LENGTH * 30; k++) { const t0 = performance.now(); P.paint(c, k / 30); ms[k] = Math.min(ms[k] ?? 1e9, performance.now() - t0); done(); small = Math.max(small, P.small); } } // the quicker of two: another program may be busy meanwhile
      const l = [...ms].sort((a, b) => a - b), top = ms.map((v, k) => [k / 30, v]).sort((a, b) => b[1] - a[1]).slice(0, 4); return { mean: ms.reduce((a, b) => a + b) / ms.length, p99: l[Math.floor(l.length * 0.99)], worst: l.at(-1), over: ms.filter((v) => v > 3).length, n: ms.length, small, top };
    });
    t.ok(r.p99 < 3 && r.over === 0 && r.small <= 80, `a picture of the board takes ${r.mean.toFixed(2)} ms, 99 of 100 less than ${r.p99.toFixed(2)}, ${r.over} of ${r.n} more than 3 (worst ${r.worst.toFixed(1)}: ${r.top.map(([s, v]) => `${v.toFixed(1)} at ${s.toFixed(1)} s`).join(', ')}); at most ${r.small} small plates`);
    r = await run(async () => { const R = sim.stage.renderer, o = []; await sit(); for (const at of [5, 29, 76, 103]) { G.act.cues.skip(at); sim.advance(0.3, 1 / 30); sim.draw(); o.push([R.info.render.calls, R.info.render.triangles]); } const C = Z.cast; G.act.cues.skip(109); sim.advance(0.2, 1 / 30); let n = 0; C.root.traverseVisible((m) => { if (m.isMesh) n++; }); tap('KeyE'); sim.advance(2, 1 / 30); return { o, n }; });
    t.ok(r.n <= 7, `${r.n} pieces for hands and umbrella; the whole picture has ${r.o.map((q) => q[0])} draw calls`);
    all.push(...errs); await b.close();
  }
  t.end(all);
})();
