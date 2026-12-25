#!/usr/bin/env node
// look out.jpg "name:x,z,h>tx,tz,th[@fov]" …   Pictures from any standpoint on one sheet. h and th are metres above the ground there. SEASON, TIME, WEATHER, SIZE=640x400, COLS=3, WAIT (more steps before each picture).
//   "name:x,z^60"   from above at 60 m, north up, a little tilted.      "name:x,z^^60" straight down
//   ID=1 lists the hand-built sites that are live at each place.   TRI=1 says what is drawn.
const { open } = require(`${process.env.V2}/../tests/browser/lib.cjs`), fs = require('fs');
(async () => {
  const [out, ...A] = process.argv.slice(2), [W, H] = (process.env.SIZE || '640x400').split('x').map(Number), cols = Number(process.env.COLS || Math.min(3, A.length));
  const V = A.map((a) => { const [, n, r] = a.match(/^([^:]*):(.*)$/); let m = r.match(/^([-\d.]+),([-\d.]+)(\^\^?)([\d.]+)$/); if (m) { const [x, z, h] = [+m[1], +m[2], +m[4]]; return { n, x, z: z + (m[3] === '^' ? h * 0.35 : 0.01), h, tx: x, tz: z, th: 0, f: 60, px: x, pz: z }; }
    const [p, t] = r.split('>'), [x, z, h] = p.split(',').map(Number), [q, f] = t.split('@'), [tx, tz, th = 1.2] = q.split(',').map(Number); return { n, x, z, h: h ?? 1.7, tx, tz, th, f: +(f || 60), px: x, pz: z }; });
  const { b, p, errs } = await open({ w: W, h: H, settings: { viewRadius: 420, shadows: true, season: process.env.SEASON || 'summer', time: process.env.TIME || 'noon', weather: process.env.WEATHER || 'clear' } });
  const res = await p.evaluate(async ([V, W, H, cols, more, id, tri]) => {
    const S = document.createElement('canvas'), n = V.length; S.width = W * cols; S.height = Math.ceil(n / cols) * H; const c = S.getContext('2d'), say = [], wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const hide = document.createElement('style'); hide.textContent = '.hud{display:none!important}'; document.head.append(hide);
    for (let i = 0; i < n; i++) {
      const v = V[i]; await sim.teleport(v.px, v.pz, Math.atan2(v.px - v.tx, v.pz - v.tz)); const t0 = performance.now(); while ((sim.world.pending || !sim.game.settled) && performance.now() - t0 < 25000) { sim.advance(1 / 60); await wait(10); }
      for (let k = 0; k < 20 + more; k++) { sim.advance(1 / 30); if (k % 5 === 0) await wait(10); }
      const cam = sim.stage.camera, g0 = sim.world.surface(v.x, v.z).y, g1 = sim.world.surface(v.tx, v.tz).y; cam.position.set(v.x, g0 + v.h, v.z); cam.fov = v.f; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.lookAt(v.tx, g1 + v.th, v.tz); cam.updateMatrixWorld(true);
      if (sim.game.avatar) sim.game.avatar.root.visible = false; const put = () => { cam.position.set(v.x, g0 + v.h, v.z); cam.fov = v.f; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.lookAt(v.tx, g1 + v.th, v.tz); cam.updateMatrixWorld(true); }; put(); sim.stage.ask(v.h); await wait(150); put(); sim.stage.render(0, v.h);
      const x = (i % cols) * W, y = Math.floor(i / cols) * H; c.drawImage(sim.stage.renderer.domElement, x, y, W, H); c.fillStyle = '#000a'; c.fillRect(x, y, 8 + v.n.length * 8, 18); c.fillStyle = '#fff'; c.font = '13px monospace'; c.fillText(v.n, x + 4, y + 13);
      if (id) say.push(`${v.n}: ${[...sim.game.sites.live.keys()].filter((k) => { const s = sim.game.sites.list.find((q) => q.id === k); return s && Math.hypot(s.x - v.tx, s.z - v.tz) < 90; }).join(' ')}`); if (tri) say.push(`${v.n}: ${sim.stage.renderer.info.render.triangles} triangles, ${sim.stage.renderer.info.render.calls} calls`);
    }
    return { url: S.toDataURL('image/jpeg', 0.82), say };
  }, [V, W, H, cols, Number(process.env.WAIT || 0), !!process.env.ID, !!process.env.TRI]);
  fs.writeFileSync(out, Buffer.from(res.url.split(',')[1], 'base64')); res.say.forEach((s) => console.log(s)); if (errs.length) console.log(errs.slice(0, 5).join('\n')); await b.close();
})();
