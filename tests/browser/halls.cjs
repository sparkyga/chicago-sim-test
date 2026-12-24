// Elks National Memorial: walking in from the street, the guide, the star, the elk, walls, roofs, budget.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ save: { tutorial: true } });
  const t = suite('halls');
  await p.evaluate(() => {
    window.G = sim.game; window.P = sim.player;
    sim.input.lock = () => {}; // a refused pointer lock would open the menu
    /** Building's frame to the world and back. */
    const c = Math.cos(0.0288), s = Math.sin(0.0288);
    window.at = (x, z) => [834 + x * c + z * s, -1368.5 - x * s + z * c];
    window.me = () => { const X = P.x - 834, Z = P.z + 1368.5; return { x: X * c - Z * s, z: X * s + Z * c, y: P.y }; };
    /** Walk towards a point of the building's frame, as a player would steer. */
    window.walk = (x, z, near = 0.5, secs = 30, run = false) => { const [X, Z] = at(x, z); for (let i = 0; i < secs * 10; i++) { const d = Math.hypot(P.x - X, P.z - Z); if (d < near) return true; P.yaw = Math.atan2(P.x - X, P.z - Z); hold(run ? ['KeyW', 'ShiftLeft'] : ['KeyW'], 0.1); } return false; };
    window.prompt = () => G.prompts.current?.label ?? '';
    window.stand = (x, z, y, yaw = 0) => { const [X, Z] = at(x, z); P.x = X; P.z = Z; P.y = y; P.vx = P.vy = P.vz = 0; P.yaw = yaw; P.eyeY = y + 1.66; sim.advance(0.3); };
    window.xp = () => sim.store.data.xp;
  });

  let r = await p.evaluate(async () => {
    const [x, z] = at(35, 1.6);
    await sim.teleport(x, z, Math.PI / 2);
    sim.advance(0.3);
    const y0 = P.y, ok = walk(27, 0.2) && walk(17.5, 0.2), terrace = me().y, inn = walk(13, 0) && walk(1, 0), m = me();
    return { y0, ok, terrace, inn, m, prompt: prompt(), live: G.sites.live.has('elks-hall') };
  });
  t.ok(r.ok && Math.abs(r.terrace - 8.6) < 0.05, `walks up both flights of steps from the sidewalk (${r.y0.toFixed(1)} to ${r.terrace.toFixed(1)} m)`);
  t.ok(r.inn && Math.abs(r.m.y - 8.7) < 0.03 && r.live && r.prompt === 'Look up', `walks through the door to the star, which offers "${r.prompt}"`);
  r = await p.evaluate(() => { // only what can be seen of the hall is drawn: from the steps, in the doorway and inside there is always something of it, and all of it inside
    const H = G.sites.live.get('elks-hall').root, C = sim.stage.camera, see = (x, z, y, turn = 0, draw = true) => { const [X, Z] = at(x, z); C.position.set(X, y, Z); C.rotation.set(0, Math.PI / 2 + 0.0288 + turn, 0); if (draw) sim.stage.render(0, 2); else { C.updateMatrixWorld(); H.update(C); } return H.children.filter((o) => o.visible).length; }, way = [];
    const inside = see(0, 0, 10.4); // one picture first: it gives everything its place
    for (let x = 28; x > -9; x -= 0.75) way.push(see(x, 0.3, x > 19 ? 9.4 : 10.3, 0, false)); return { least: Math.min(...way), inside, high: see(0, 8, 24), away: see(22, 0, 9.8, Math.PI), roof: see(6, 0, 40), behind: see(-34, 0, 8) };
  });
  t.ok(r.least >= 5 && r.inside === 10 && r.high === 10 && r.away === 0 && r.roof === 0 && r.behind === 0, `the hall is drawn all the way in (${r.least} parts at least, ${r.inside} inside) and not with one's back to the door, from the roof or from behind (${r.away}, ${r.roof}, ${r.behind})`);
  r = await p.evaluate(async () => { // the same picture once as it is and once with every part switched on: what is left out must not be missed
    const R = sim.stage.renderer, gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, A = new Uint8Array(W * H * 4), B = new Uint8Array(W * H * 4), C = sim.stage.camera, roots = [...G.sites.live].filter(([k]) => /^elks/.test(k)).map(([, v]) => v.root), out = [];
    const shot = (a) => { sim.stage.render(0, 2); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); }, parts = roots.flatMap((q) => q.children).filter((o) => !(o.geometry?.index?.count <= 6)); // not the cloth in the door
    sim.stage.lens(); sim.game.avatar.root.visible = false;
    for (const [n, x, z, y, turn, pitch] of [['street', 45, 0, 7.6, 0, 0.2], ['steps', 22, 1, 10.3, 0, 0.1], ['passage', 13, 0.2, 10.4, 0, 0.7], ['way out', 13, 0.2, 10.4, Math.PI, 0.05]]) {
      const [X, Z] = at(x, z); C.position.set(X, y, Z); C.rotation.set(pitch, Math.PI / 2 + 0.0288 + turn, 0); G.rooms.update(C.position); shot(A);
      for (const q of roots) q.update = () => { for (const o of parts) o.visible = true; }; shot(B); for (const q of roots) delete q.update;
      let d = 0; for (let i = 0; i < A.length; i += 4) if (Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])) > 8) d++; out.push([n, (d / (W * H)) * 1000]); await new Promise((f) => setTimeout(f, 0));
    }
    sim.game.avatar.root.visible = true; sim.stage.render(0, 2); return out;
  });
  t.ok(r.every(([, d]) => d < 0.6), `nothing one could see is left out, in pixels per thousand: ${r.map(([n, d]) => `${n} ${d.toFixed(2)}`).join(', ')}`);

  r = await p.evaluate(() => {
    sim.advance(1); // standing still, the lens at rest
    const f0 = sim.stage.camera.fov, a = me(), n = sim.store.data.xp;
    tap('KeyE'); const on = !!G.act, keys = (G.act?.keys ?? []).map((k) => k.code);
    sim.advance(4.5); const up = sim.stage.camera.rotation.x, wide = sim.stage.camera.fov;
    sim.advance(8); const b1 = me();
    return { on, keys, up, wide, over: !G.act, f0, f1: sim.stage.camera.fov, moved: Math.hypot(a.x - b1.x, a.z - b1.z), pitch: sim.stage.camera.rotation.x, xp: sim.store.data.xp - n };
  });
  t.ok(r.on && r.up > 1.35 && r.keys.includes('KeyE'), `looking up tips the camera to the dome (${r.up.toFixed(2)} rad)`);
  t.ok(r.over && Math.abs(r.f0 - r.f1) < 0.01 && r.moved < 0.05 && Math.abs(r.pitch) < 0.3, `it comes back by itself: lens ${r.f0.toFixed(1)} and ${r.f1.toFixed(1)}, ${r.moved.toFixed(2)} m off, view ${r.pitch.toFixed(2)}`);
  r = await p.evaluate(async () => {
    const f0 = sim.stage.camera.fov; tap('KeyE'); sim.advance(2.5); tap('KeyE'); sim.advance(2); const byKey = !G.act;
    tap('KeyE'); sim.advance(2); hold(['KeyS'], 0.3); sim.advance(2); const byStep = !G.act; walk(0.6, 0);
    tap('KeyE'); sim.advance(2); sim.menu.open('map'); sim.advance(0.5); await new Promise((r) => setTimeout(r, 200)); sim.menu.close(); sim.advance(12); const byMenu = !G.act; walk(0.6, 0);
    tap('KeyE'); sim.advance(2); const mid = !!G.act; G.goTo(1793, 214); await sim.teleport(1793, 214, 0); sim.advance(0.5);
    return { byKey, byStep, byMenu, mid, gone: !G.act, fov: sim.stage.camera.fov - f0, pitch: sim.stage.camera.rotation.x };
  });
  t.ok(r.byKey && r.byStep && r.byMenu, 'E, a step or a menu end it too');
  t.ok(r.mid && r.gone && Math.abs(r.fov) < 0.01 && Math.abs(r.pitch) < 0.2, 'teleporting out of it leaves no trace');

  r = await p.evaluate(async () => {
    const [x, z] = at(36, 6); await sim.teleport(x, z, 1.57); stand(34.3, 8, 5.7); sim.advance(1.2);
    const o = []; for (let i = 0; i < 3; i++) { walk(33.7, 13.3, 0.5, 6); sim.advance(0.1); const pr = prompt(), a = xp(); tap('KeyE'); o.push([pr, xp() - a, said()]); }
    return o;
  });
  t.ok(r[0][0] === 'Pat the elk' && r[0][1] === 5 && r[1][1] === 0 && r[2][1] === 0, `patting the elk: +${r[0][1]} XP once, then ${r[1][1]} ("${r[0][2]}")`);

  r = await p.evaluate(() => {
    walk(34.3, 7); walk(27, 0.2); walk(17, 0); walk(12, 0); walk(8.0, 4.0, 0.4); sim.advance(1.2);
    const out = [], l = G.locals.list.find((q) => q.id === 'elks-guide');
    for (let i = 0; i < 7; i++) { const a = xp(), pr = prompt(); tap('KeyE'); out.push([pr, xp() - a, said()]); sim.advance(1); for (let n = 0; n < 40 && !/^Talk to/.test(prompt()); n++) sim.advance(0.5); /* until he has finished */ }
    return { out, y: P.y, met: G.locals.heard(l), lines: l.lines.length };
  });
  t.ok(r.out[0][0] === 'Talk to Merle, guide' && r.out[0][1] === 20 && r.out[1][1] === 5 && r.out[r.lines][1] === 0, `the guide talks: ${r.out.map((o) => o[1]).join(', ')} XP over ${r.met} visits`);

  r = await p.evaluate(() => { // run around the hall in all directions
    let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, bad = [];
    for (let i = 0; i < 34; i++) { stand((rnd() - 0.5) * 9, (rnd() - 0.5) * 9, 8.7, rnd() * 6.28); hold(['KeyW', 'ShiftLeft', ...(i % 3 ? [] : ['Space'])], 2.2); const m = me(), q = Math.hypot(m.x, m.z); /* the wall is at 11.4, a shoulder takes 0.34; a jump off a bench reaches 10.3 */ if ((q > 11.12 && !(m.x > 0 && Math.abs(m.z) < 1.3)) || (m.y < 8.55 && q < 19) || m.y > 10.4) bad.push([m.x.toFixed(1), m.z.toFixed(1), m.y.toFixed(1)]); }
    return bad;
  });
  t.ok(r.length === 0, `34 runs inside end at a wall or at the door ${JSON.stringify(r)}`);
  r = await p.evaluate(() => { // run at the outside of the base, the wings and the arcades; the open door is the only way in
    const bad = [];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 6.283 + 0.14, x = Math.cos(a) * 60, z = Math.sin(a) * 60, [X, Z] = at(x, z); P.x = X; P.z = Z; P.y = sim.world.surface(X, Z).y; P.vx = P.vy = P.vz = 0; P.grounded = true;
      const [cx, cz] = at(-3, 0); P.yaw = Math.atan2(X - cx, Z - cz);
      let door = false; for (let k = 0; k < 90; k++) { hold(['KeyW', 'ShiftLeft'], 0.1); const m = me(); if (m.x > 12 && m.x < 19 && Math.abs(m.z) < 1.8) door = true; if (Math.hypot(m.x, m.z) < 16 && !door) { bad.push([i, m.x.toFixed(1), m.z.toFixed(1), m.y.toFixed(1)]); break; } }
    }
    return bad;
  });
  t.ok(r.length === 0, `nobody gets through the outside walls ${JSON.stringify(r)}`);

  r = await p.evaluate(() => { // what carries on top of the building
    stand(0, 0, 41.5); sim.advance(1.5); const top = me().y; stand(6, 0, 39.5); sim.advance(1.2); const side = me(); stand(0, 14.4, 18.5); sim.advance(1); const ledge = me().y; stand(-19, 30, 19); sim.advance(1); return { top, side, ledge, roof: me().y };
  });
  t.ok(Math.abs(r.top - 40.1) < 0.15 && r.side.y > 36.5 && Math.abs(r.ledge - 16.9) < 0.05 && Math.abs(r.roof - 17) < 0.05, `stands on the skylight ring (${r.top.toFixed(1)}), the dome (${r.side.y.toFixed(1)}), the colonnade (${r.ledge.toFixed(1)}) and the wing (${r.roof.toFixed(1)})`);
  r = await p.evaluate(() => { // a jetpack in the round room
    const was = xp(); sim.store.data.xp = 1e6; stand(0, 0, 8.7); tap('Digit2'); sim.advance(0.2); const on = sim.garage.riding, no = said();
    hold(['Space', 'ShiftLeft'], 9); const y = me().y; hold(['KeyW', 'Space'], 4); const m = me(); hold(['KeyC'], 9); const d = me().y; tap('KeyE'); sim.advance(0.5); const off = !sim.garage.riding; sim.store.data.xp = was;
    return { on, no, y, r: Math.hypot(m.x, m.z), up: m.y, d, off };
  });
  t.ok(r.on && r.y > 20 && r.y < 38.6 && r.r < 11.4 && r.up < 38.6 && r.d < 9.5 && r.off, `the dome holds from below: up to ${r.y.toFixed(1)} m, down to ${r.d.toFixed(1)} m ${r.no}`);

  r = await p.evaluate(async () => {
    const o = {}; for (const s of G.sites.list) if (/^elks/.test(s.id) && G.sites.live.has(s.id)) o[s.id] = G.sites.live.get(s.id).root;
    const I = sim.stage.renderer.info.render, see = (v) => { for (const q of Object.values(o)) q.visible = v; sim.draw(); return [I.triangles, I.calls]; };
    let worst = [0, 0]; for (let i = 0; i < 6; i++) { stand(4, 3, 8.7, i * 1.05); sim.advance(1.2); const a = see(true), n = see(false); see(true); worst = [Math.max(worst[0], a[0] - n[0]), Math.max(worst[1], a[1] - n[1])]; }
    return { worst, ids: Object.keys(o) };
  });
  t.ok(r.worst[0] < 110000 && r.worst[1] <= 30, `inside the hall, shadows included: ${r.worst[0]} triangles, ${r.worst[1]} draw calls`);
  r = await p.evaluate(async () => { // the doorway, from where both the hall and the outside are seen
    const I = sim.stage.renderer.info.render, R = [...G.sites.live].filter(([k]) => /^elks/.test(k)).map(([, v]) => v.root), see = (v) => { for (const q of R) q.visible = v; sim.draw(); return [I.triangles, I.calls]; }; let worst = [0, 0];
    for (const [x, turn] of [[18, 0.8], [16.5, 0.8], [14, 0]]) { stand(x, 0, x > 16 ? 8.6 : 8.7, Math.PI / 2 + 0.0288 + turn); const a = see(true), n = see(false); see(true); worst = [Math.max(worst[0], a[0] - n[0]), Math.max(worst[1], a[1] - n[1])]; }
    return worst;
  });
  t.ok(r[0] < 150000 && r[1] <= 40, `in the doorway, shadows included: ${r[0]} triangles, ${r[1]} draw calls`);
  r = await p.evaluate(async () => { const t0 = performance.now(); let mx = 0; for (let i = 0; i < 60; i++) { const q = performance.now(); for (const k of ['elks', 'elks-details', 'elks-hall']) G.sites.live.get(k)?.update?.(1 / 60, 5); mx = Math.max(mx, performance.now() - q); } return (performance.now() - t0) / 60; });
  t.ok(r < 1, `updates take ${r.toFixed(3)} ms per frame`);
  t.end(errs);
  await b.close();
})();
