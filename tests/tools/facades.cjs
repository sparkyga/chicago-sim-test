// How much of the houses one sees past the trees, from the opposite sidewalk: on ten streets, five of them with shops, four standpoints each.
//   URL=... node tests/tools/facades.cjs [out.jpg]   SEASON=summer|winter  STREETS=Wells,Pierce  PHONE=1 (detail of a phone)
// Prints, street by street, the share of the ground floor (0.3 to 4 m above the walk) and of the floor above it (4 to 7.5 m) that no leaf, limb or trunk covers.
const { open } = require('../browser/lib.cjs'), fs = require('fs');
// name, a point in the middle of the street, the way it runs (yaw), shops
const STREETS = [['Southport', -1156, -2727, 0.02, 1], ['Wells', 1269, 947, 0.03, 1], ['Clark', 386, -1486, 0.54, 1], ['Armitage', -345, 212, 1.58, 1], ['Milwaukee', -2100, 1221.6, -2.278, 1],
  ['Fremont', -94, -389, 0, 0], ['Pierce', -2400, 1181, 1.57, 0], ['Roscoe', 248, -2629, 1.59, 0], ['Wolcott', -2093, 112, 0, 0], ['Wellington', -1400, -1784, 1.57, 0]];
(async () => {
  const want = process.env.STREETS?.split(','), list = STREETS.filter((s) => !want || want.includes(s[0])), W = 640, H = 360, out = process.argv[2];
  const { b, p, errs } = await open({ w: W, h: H, settings: { season: process.env.SEASON || 'summer', time: 'noon', weather: 'clear', life: 0, ...(process.env.PHONE ? { viewRadius: 320 } : {}) } });
  const res = await p.evaluate(async ([list, W, H, pics]) => {
    const url = performance.getEntriesByType('resource').map((e) => e.name).find((u) => /deps\/three\.js/.test(u)), T = await import(url), { stage, world, game } = sim, cam = stage.camera, R = stage.renderer, wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const spot = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uO: { value: new T.Vector3() }, uA: { value: new T.Vector2() } }, vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform vec3 uO; uniform vec2 uA; varying vec3 vW; void main() { gl_FragColor = vec4(vW.y - uO.y, dot(vW.xz - uO.xz, uA), abs(normalize(cross(dFdx(vW), dFdy(vW))).y), 1.0); }' }), flat = new T.MeshBasicMaterial({ color: 0xff00ff, side: T.DoubleSide, fog: false });
    const A = new T.WebGLRenderTarget(W, H, { type: T.FloatType }), B = new T.WebGLRenderTarget(W, H), S = document.createElement('canvas'); S.width = W * 4; S.height = H * list.length; const c = S.getContext('2d'), rows = [];
    const hide = document.createElement('style'); hide.textContent = '.hud{display:none!important}'; document.head.append(hide);
    for (let q = 0; q < list.length; q++) {
      const [name, x0, z0, yaw, shop] = list[q], ux = -Math.sin(yaw), uz = -Math.cos(yaw), sum = [0, 0, 0, 0];
      await sim.teleport(x0, z0, yaw); const t0 = performance.now(); while ((world.pending || !game.settled) && performance.now() - t0 < 25000) { sim.advance(1 / 60); await wait(10); }
      if (game.avatar) game.avatar.root.visible = false;
      for (let i = 0; i < 4; i++) {
        const s = i % 2 ? 1 : -1, ax = -uz * s, az = ux * s; // looking along (ax, az), standing on the other side
        const near = (x, z) => [...world.chunks.values()].some((k) => { const M = k.trees; for (let o = 0; o < M.length; o += 16) if (M[o + 5] > 0 && Math.hypot(M[o + 12] + k.x0 - x, M[o + 14] + k.z0 - z) < 3) return true; return false; });
        let d, x, z, mx, mz; for (let go = 0; go < 24; go++) { // step along until nothing stands right before one's nose
          mx = x0 + ux * (i * 30 - 45 + go); mz = z0 + uz * (i * 30 - 45 + go); d = 3; while (d < 20 && world.classAt(mx - ax * d, mz - az * d) !== 6) d += 0.25; if (d >= 20) continue;
          d += 1.2; x = mx - ax * d; z = mz - az * d; const g = world.surface(x, z).y; if (!near(x, z) && !world.collision.blocked(x, z, g + 0.3, g + 6)) break; }
        if (x === undefined) continue; // nowhere to stand
        const y = world.surface(x, z).y, put = () => { cam.position.set(x, y + 1.7, z); cam.rotation.set(0.10, Math.atan2(-ax, -az), 0); cam.fov = 60; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); };
        put(); sim.advance(0.2, 1 / 10); put(); game.avatar && (game.avatar.root.visible = false); stage.render(0, 1.7); c.drawImage(R.domElement, i * W, q * H, W, H);
        const was = [], see = new Map(); stage.scene.traverse((o) => { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return; was.push([o, o.visible, o.material]); see.set(o, /^grove/.test(o.name) ? 2 : o.isMesh && !o.isInstancedMesh && !o.geometry.isInstancedBufferGeometry && !o.isSkinnedMesh && !o.material.isShaderMaterial ? 1 : 0); });
        const sh = R.shadowMap.enabled, bg = stage.scene.background; R.shadowMap.autoUpdate = false; stage.scene.background = null; spot.uniforms.uO.value.set(mx, world.surface(mx + ax * d, mz + az * d).y, mz); spot.uniforms.uA.value.set(ax, az);
        const pass = (to, m, trees) => { for (const [o, v] of was) { const k = see.get(o); o.visible = v && (k === 1 || k === 2 && trees && o.name === 'grove'); if (k === 1) o.material = m; } R.setRenderTarget(to); R.setClearColor(0xff00ff, 1); R.clear(); R.render(stage.scene, cam); };
        pass(A, spot, false); const P = new Float32Array(W * H * 4); R.readRenderTargetPixels(A, 0, 0, W, H, P); pass(B, flat, true); const Q = new Uint8Array(W * H * 4); R.readRenderTargetPixels(B, 0, 0, W, H, Q);
        for (const [o, v, m] of was) { o.visible = v; o.material = m; } R.setRenderTarget(null); stage.scene.background = bg; R.shadowMap.autoUpdate = true;
        const D = pics && c.getImageData(i * W, q * H, W, H);
        for (let k = 0; k < W * H; k++) { const h = P[k * 4], far = P[k * 4 + 1]; if (h < 0.3 || h > 7.5 || far < 5 || far > d + 9 || P[k * 4 + 2] > 0.5) continue; const o = h < 4 ? 0 : 2, open = Q[k * 4] > 170 && Q[k * 4 + 1] < 60 && Q[k * 4 + 2] > 170; sum[o]++; if (open) sum[o + 1]++; if (pics === 2 && !open) { const e = ((H - 1 - Math.floor(k / W)) * W + k % W) * 4; D.data[e] = 255; } }
        if (pics === 2) c.putImageData(D, i * W, q * H);
        c.fillStyle = '#000a'; c.fillRect(i * W, q * H, 110, 18); c.fillStyle = '#fff'; c.font = '13px monospace'; c.fillText(name, i * W + 4, q * H + 13);
      }
      rows.push([name, shop, sum[1] / sum[0], sum[3] / sum[2]]);
    }
    return { rows, url: pics ? S.toDataURL('image/jpeg', 0.8) : '' };
  }, [list, W, H, out ? (process.env.MARK ? 2 : 1) : 0]);
  const pc = (v) => `${(v * 100).toFixed(0).padStart(3)} %`, mean = (k, f) => { const r = res.rows.filter(f); return r.length ? r.reduce((s, q) => s + q[k], 0) / r.length : NaN; };
  console.log('street        ground  above'); for (const r of res.rows) console.log(`${r[0].padEnd(12)} ${pc(r[2])}  ${pc(r[3])}${r[1] ? '  shops' : ''}`);
  console.log(`with shops   ${pc(mean(2, (r) => r[1]))}  ${pc(mean(3, (r) => r[1]))}\nother        ${pc(mean(2, (r) => !r[1]))}  ${pc(mean(3, (r) => !r[1]))}\nall ten      ${pc(mean(2, () => 1))}  ${pc(mean(3, () => 1))}`);
  if (out) fs.writeFileSync(out, Buffer.from(res.url.split(',')[1], 'base64')); if (errs.length) console.log(errs.slice(0, 5).join('\n')); await b.close();
})();
