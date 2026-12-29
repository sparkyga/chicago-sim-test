// Surfaces that lie in one plane and fight for the same place, found by pixels. Every view is drawn four times, and nothing changes but how depth is rounded:
// the camera moves by a tenth of a millimetre, turns by a thousandth of a degree and has another near plane. No time passes, no shadow is drawn again. No outline moves by more than a
// hundredth of a pixel, so a pixel of another colour at the same depth has two surfaces in one place. (The near plane alone finds one in fifty of them: tried with two planted boards.)
//   node tests/tools/flicker.cjs spots.json outdir [--from N] [--to N] [--every 1] [--only 17,240] [--jobs 2] [--size 480x270] [--time noon] [--weather clear] [--season winter] [--near 320] [--least 12] [--reach 120] [--show 40] [--shadows 1]
// spots.json is a list of [x, z, metres up, yaw, pitch, label], as for tour.cjs. --every 4 takes each fourth view, --only these numbers, --jobs is the number of browsers (two on four cores).
// Writes outdir/flicker.txt and outdir/flicker.json, worst places first, and outdir/sheet1.jpg … with the worst --show places: left the view as it is, right the pixels that fight.
// A place is what lies within 2 m of each other, seen from however many views. --least: pixels that make a place in one view. --reach: metres from the eye; what fights further away is
// only counted, because there a few centimetres are enough. The names are those of the meshes that have a surface there; behind the @ how far from the drawn one, in millimetres.
// Shadows are left out, they take a third of the time and hide nothing; --shadows 1 draws them. --clip 0.3: the near plane, as behind somebody on foot; 0.8 as behind a plane.
// --pop 20 looks for something else with the same list: what appears, goes or changes its shape when one walks 20 metres. The camera stays, only the player goes back.
const { writeFileSync, readFileSync, mkdirSync } = require('fs');
if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require('../browser/lib.cjs');


/** Runs in the page. Leaves `flick(spot, least)` there. */
const setup = async () => {
  const T = await import('/@id/three'), { G } = await import('/src/render/leaves.ts'), st = sim.stage, r = st.renderer, C = st.camera, W = innerWidth, H = innerHeight, N = W * H, TILT = 0.013; // the head a little to one side, or a level edge right between two rows of pixels would change a whole row
  // One sample a pixel, so that no edge is mixed. Told to be a headset's picture, three.js uses the same programs as for the screen.
  const rt = new T.WebGLRenderTarget(W, H, { samples: 0, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) }); rt.isXRRenderTarget = true; rt.texture.colorSpace = T.SRGBColorSpace;
  const flat = new T.WebGLRenderTarget(W, H, { type: T.FloatType, format: T.RedFormat, depthBuffer: false });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { d: { value: rt.depthTexture } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform highp sampler2D d; varying vec2 v; void main() { gl_FragColor = vec4(texture2D(d, v).r); }', depthTest: false, depthWrite: false })), alone = new T.Scene(), eye = new T.Camera(); quad.frustumCulled = false; alone.add(quad);
  const A = new Uint8Array(N * 4), B = new Uint8Array(N * 4), D = new Float32Array(N), E = new Float32Array(N), cv = document.createElement('canvas'), g2 = cv.getContext('2d'), ray = new T.Raycaster(), V = (x, y, z) => new T.Vector3(x, y, z);
  const spot = (i) => V(((i % W) + 0.5) / W * 2 - 1, (Math.floor(i / W) + 0.5) / H * 2 - 1, D[i] * 2 - 1).unproject(C);
  const name = (o) => { const n = []; for (let q = o; q && q !== st.scene && n.length < 3; q = q.parent) if (q.name) n.push(q.name); const m = [o.material].flat()[0]; return `${n.join('<') || o.type}${m?.name ? `:${m.name}` : ''}`; };
  /** The meshes along the line from the eye that have a surface within 12 cm of the place. */
  const who = (at) => {
    const dir = at.clone().sub(C.position), far = dir.length(); ray.set(C.position, dir.normalize()); ray.near = Math.max(0, far - 0.12); ray.far = far + 0.12; ray.camera = C; const out = [];
    st.scene.traverseVisible((o) => { if (!o.isMesh || !o.geometry?.attributes.position || !o.layers.test(C.layers)) return; try { const L = []; o.raycast(ray, L); for (const h of L) out.push({ n: name(o), d: h.distance }); } catch { /* moved by its shader */ } });
    return out.filter((h) => h.d >= ray.near && h.d <= ray.far).sort((p, q) => p.d - q.d).slice(0, 4).map((h) => `${h.n}@${Math.round((h.d - far) * 1000)}`);
  };
  const crop = (cx, cy, bad) => { // 160 x 120 around the place, twice the size, and the same with the pixels that fight
    const w = 150, h = 112, x0 = Math.max(0, Math.min(W - w, cx - w / 2 | 0)), y0 = Math.max(0, Math.min(H - h, cy - h / 2 | 0)); cv.width = w * 2; cv.height = h; const im = g2.createImageData(w * 2, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y0 + h - 1 - y) * W + x0 + x, p = (y * w * 2 + x) * 4, q = p + w * 4; for (let c = 0; c < 3; c++) { im.data[p + c] = A[k * 4 + c]; im.data[q + c] = bad[k] ? [255, 0, 200][c] : A[k * 4 + c] * 0.45 + 90; } im.data[p + 3] = im.data[q + 3] = 255; }
    g2.putImageData(im, 0, 0); return cv.toDataURL('image/jpeg', 0.86);
  };
  /** The pixels put together into places, largest first. */
  const heap = (bad, least, areas) => {
    const places = [];
    const seen = new Uint8Array(N); // pixels at most three apart belong together
    for (let i = 0; i < N; i++) if (bad[i] && !seen[i]) {
      const L = [i]; seen[i] = 1;
      for (let j = 0; j < L.length; j++) { const u = L[j] % W, v = (L[j] - u) / W; for (let q = Math.max(0, v - 3); q <= Math.min(H - 1, v + 3); q++) for (let p = Math.max(0, u - 3); p <= Math.min(W - 1, u + 3); p++) { const m = q * W + p; if (bad[m] && !seen[m]) { seen[m] = 1; L.push(m); } } }
      // An edge painted on a surface trembles too, as a line one pixel wide. What fights covers an area: count only pixels with others both beside and above or below them.
      const set = (m) => m >= 0 && m < N && bad[m], full = L.filter((m) => (set(m - 1) || set(m + 1)) && (set(m - W) || set(m + W))).length; if (L.length < least || areas && full < least / 2) continue;
      let cx = 0, cy = 0; for (const m of L) { cx += m % W; cy += Math.floor(m / W); } cx /= L.length; cy /= L.length;
      const mid = L.reduce((a, m) => (Math.hypot(m % W - cx, Math.floor(m / W) - cy) < Math.hypot(a % W - cx, Math.floor(a / W) - cy) ? m : a)), P = spot(mid), far = P.distanceTo(C.position), u = mid % W, v = Math.floor(mid / W);
      if (D[mid] >= 1) continue; // sky
      const e1 = spot(v * W + Math.min(W - 1, u + 1)).sub(P), e2 = spot(Math.min(H - 1, v + 1) * W + u).sub(P), nrm = e1.cross(e2).normalize();
      places.push({ x: +P.x.toFixed(1), z: +P.z.toFixed(1), up: +(P.y - sim.world.surface(P.x, P.z).y).toFixed(1), far: Math.round(far), px: L.length, lies: Math.abs(nrm.y) > 0.85 ? 'flat' : Math.abs(nrm.y) < 0.3 ? 'wall' : 'slope', i: mid, L });
    }
    places.sort((p, q) => q.px - p.px);
    return places.map(({ i, L, ...o }, k) => (k < 8 ? { ...o, who: who(spot(i)), pic: crop(i % W, Math.floor(i / W), bad) } : o));
  };
  /** Yards come one a picture: ask as often as there are some near by, or their fences would be missing after a jump. */
  const settle = () => { for (let k = 0; k < 24; k++) for (const f of st.before) f(C, 340); };
  const differs = (k) => Math.abs(A[k] - B[k]) + Math.abs(A[k + 1] - B[k + 1]) + Math.abs(A[k + 2] - B[k + 2]) > 45;
  const read = (col, dep) => { r.readRenderTargetPixels(rt, 0, 0, W, H, col); if (!dep) return; r.setRenderTarget(flat); r.render(alone, eye); r.readRenderTargetPixels(flat, 0, 0, W, H, dep); };
  /** What changes in the picture when only the player goes `by` metres back, and with them everything that depends on how far away it is, but not the camera. */
  window.pop = async ([x, z, up, yaw, pitch], least, by) => {
    const at = sim.world.clampToPlay(x, z), t0 = performance.now(), P = sim.player, auto = r.shadowMap.autoUpdate, hide = () => { sim.game.avatar.root.visible = false; };
    await sim.teleport(at[0], at[1], yaw, pitch); hide(); sim.advance(0.2, 1 / 10); const g = sim.world.surface(x, z).y, y = Math.max(g, sim.world.floor(x, z, g + 1).y) + up, t1 = performance.now();
    const put = (d) => { C.position.set(x + Math.sin(yaw) * d, y, z + Math.cos(yaw) * d); C.rotation.set(pitch, yaw, 0); C.updateMatrixWorld(true); };
    const state = (d, col, dep) => { P.x = at[0] + Math.sin(yaw) * d; P.z = at[1] + Math.cos(yaw) * d; sim.advance(1e-6, 1e-6); hide(); put(d); st.place(0, up); put(0); G.uEye.value.copy(C.position); /* crowns change little by little with this one, which nobody notices */ r.setRenderTarget(rt); r.render(st.scene, C); read(col, dep); r.setRenderTarget(null); };
    put(0); settle(); state(0, A, D); state(by, B); r.shadowMap.autoUpdate = auto; const t2 = performance.now(), bad = new Uint8Array(N); let n = 0; for (let i = 0; i < N; i++) if (differs(i * 4)) { bad[i] = 1; n++; }
    return { n, places: heap(bad, least, false), load: Math.round(t1 - t0), draw: Math.round(t2 - t1), find: Math.round(performance.now() - t2) };
  };
  window.flick = async ([x, z, up, yaw, pitch], least, clip = 0.12) => {
    const at = sim.world.clampToPlay(x, z), t0 = performance.now(), shadow = r.shadowMap, near = clip;
    await sim.teleport(at[0], at[1], yaw, pitch); sim.game.avatar.root.visible = false; sim.advance(0.2, 1 / 10); sim.game.avatar.root.visible = false;
    const t1 = performance.now(), g = sim.world.surface(x, z).y; C.position.set(x, Math.max(g, sim.world.floor(x, z, g + 1).y) + up, z); C.rotation.set(pitch, yaw, TILT); C.near = near; C.updateProjectionMatrix();
    settle(); r.setRenderTarget(rt); st.render(0, up); read(A, D);
    const auto = shadow.autoUpdate, bad = new Uint8Array(N), F = C.far, off = (v, q) => (q * F) / (F - v * (F - q)); let n = 0; shadow.autoUpdate = false;
    for (const [m, t, q] of [[1e-4, 1e-5, 0.131], [-1e-4, -1e-5, 0.12], [1.7e-4, -1.3e-5, 0.125]]) {
      C.position.x += m; C.position.y += m * 0.7; C.position.z -= m * 0.8; C.rotation.set(pitch + t, yaw - t * 0.8, TILT); C.near = near * q / 0.12; C.updateProjectionMatrix(); r.setRenderTarget(rt); r.render(st.scene, C); read(B, E);
      for (let i = 0; i < N; i++) { const k = i * 4; if (bad[i] || !differs(k)) continue; /* less is an edge in a pattern, softened */ const d = off(D[i], near); if (Math.abs(d - off(E[i], C.near)) < 0.02 + d * d * 2e-6) { bad[i] = 1; n++; } } // another depth: an edge
      C.position.x -= m; C.position.y -= m * 0.7; C.position.z += m * 0.8;
    }
    C.rotation.set(pitch, yaw, TILT); C.near = near; C.updateProjectionMatrix(); C.updateMatrixWorld(true); shadow.autoUpdate = auto; r.setRenderTarget(null); const t2 = performance.now();
    return { n, places: heap(bad, least, true), load: Math.round(t1 - t0), draw: Math.round(t2 - t1), find: Math.round(performance.now() - t2) };
  };
};

if (require.main === module) (async () => {
  const a = process.argv.slice(2), [list, out] = a, o = { from: 0, to: 1e9, every: 1, only: '', jobs: 2, size: '480x270', near: 320, time: 'noon', weather: 'clear', season: 'winter', least: 12, reach: 120, show: 40, shadows: '0', clip: 0.12, pop: 0 };
  for (let i = 2; i < a.length; i += 2) o[a[i].slice(2)] = a[i + 1];
  if (!out) { console.log('usage: node tests/tools/flicker.cjs spots.json outdir  (see the top of the file)'); process.exit(1); }
  mkdirSync(out, { recursive: true });
  const [w, h] = o.size.split('x').map(Number), only = o.only ? new Set(o.only.split(',').map(Number)) : null, t0 = Date.now(), found = [], times = [];
  const all = JSON.parse(readFileSync(list, 'utf8')).map((s, i) => [i, s]).slice(Number(o.from), Number(o.to)).filter(([i]) => (only ? only.has(i) : i % Number(o.every) === 0));
  let far = 0, px = 0, done = 0; const errs = [];
  // Every browser takes one stretch of the list: neighbors share their blocks.
  const jobs = Math.min(Number(o.jobs), all.length), part = Math.ceil(all.length / jobs);
  await Promise.all(Array.from({ length: jobs }, async (_, j) => {
    const { b, p, errs: E } = await open({ w, h, settings: { time: o.time, weather: o.weather, season: o.season, life: 0, shadows: o.shadows === '1', viewRadius: Number(o.near) }, save: { tutorial: true } });
    await p.evaluate(() => { for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; });
    await p.evaluate(setup);
    for (const [i, s] of all.slice(j * part, (j + 1) * part)) {
      const R = await p.evaluate(([v, l, c, d]) => (d ? pop(v, l, d) : flick(v, l, c)), [s, Number(o.least), Number(o.clip), Number(o.pop)]); px += R.n; times.push([R.load, R.draw, R.find]);
      for (const q of R.places) if (q.far > Number(o.reach)) far++; else found.push({ ...q, from: i, label: s[5] ?? '' });
      if (++done % 50 === 0) console.log(`${done} of ${all.length} views, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    errs.push(...E); await b.close();
  }));
  // The same place seen from several views is one place.
  found.sort((p, q) => q.px - p.px); const places = [], cell = new Map(), key = (x, z) => `${Math.floor(x / 2)},${Math.floor(z / 2)}`;
  for (const f of found) {
    let m = null; for (let u = -1; u <= 1 && !m; u++) for (let v = -1; v <= 1 && !m; v++) m = (cell.get(key(f.x + u * 2, f.z + v * 2)) ?? []).find((q) => Math.hypot(q.x - f.x, q.z - f.z, q.up - f.up) < 2) ?? null;
    if (m) { m.sum += f.px; if (!m.views.includes(f.from)) m.views.push(f.from); if (!m.who?.length && f.who) m.who = f.who; continue; }
    const q = { ...f, sum: f.px, views: [f.from] }; places.push(q); const k = key(f.x, f.z); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(q);
  }
  places.sort((p, q) => q.sum - p.sum);
  const line = (q) => `${q.x},${q.z} | ${q.up} m up | ${q.lies} | ${q.sum} px, ${q.far} m off | views ${q.views.slice(0, 6).join(' ')} ${q.label} | ${(q.who ?? []).join(' ')}`;
  writeFileSync(`${out}/flicker.txt`, places.map(line).join('\n') + '\n'); writeFileSync(`${out}/flicker.json`, JSON.stringify(places.map(({ pic, from, ...q }) => q)));
  const b = await require('playwright').chromium.launch(), q = await b.newPage({ viewport: { width: 1212, height: 5 * 140 } }), worst = places.filter((f) => f.pic).slice(0, Number(o.show));
  for (let n = 0; n * 20 < worst.length; n++) {
    await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(4,303px);align-content:start;font:11px sans-serif;background:#222;color:#fff}div{height:140px;overflow:hidden}img{display:block}</style>${worst.slice(n * 20, n * 20 + 20).map((f, i) => `<div><img src="${f.pic}">${n * 20 + i + 1}: ${f.x},${f.z} ${f.up} m up, ${f.far} m off, ${f.sum} px</div>`).join('')}`);
    writeFileSync(`${out}/sheet${n + 1}.jpg`, await q.screenshot({ type: 'jpeg', quality: 86 }));
  }
  await b.close(); const mean = (k) => Math.round(times.reduce((s, t) => s + t[k], 0) / times.length);
  console.log(`${all.length} views, ${px} pixels that ${Number(o.pop) ? 'change' : 'fight'}, ${places.length} places within ${o.reach} m, ${far} further away. ${((Date.now() - t0) / 1000).toFixed(0)} s, a view ${mean(0)} ms to load, ${mean(1)} to draw, ${mean(2)} to search. ${out}/flicker.txt`);
  if (errs.length) console.log(errs.join('\n').slice(0, 2000));
})();
exports.setup = setup;
