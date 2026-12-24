// Courts: paving over the drawn ground, posts and nets that hold, and shooting baskets from start to end.
const { readFileSync } = require('fs');
const { join } = require('path');
const { open, suite } = require('./lib.cjs');

(async () => {
  const t = suite('courts'), D = JSON.parse(readFileSync(join(__dirname, '../../public/data/courts.json'), 'utf8')), kinds = [0, 1, 2, 3].map((k) => D.courts.filter((c) => c.k === k).length);
  t.ok(kinds[0] + kinds[1] >= 26 && kinds[2] >= 45 && kinds[3] > 30 && D.courts.every((c) => c.h.length === (c.n[0] + 1) * (c.n[1] + 1) && Math.max(...c.h) - Math.min(...c.h) < 140), `data: ${kinds[0]} full and ${kinds[1]} half basketball courts, ${kinds[2]} tennis, ${kinds[3]} pickleball in ${D.groups.length} groups`);

  const { b, p, errs } = await open();
  const run = (f, a) => p.evaluate(f, a);
  await run(() => {
    window.site = (id) => sim.game.sites.live.get(`courts:${id}`);
    window.part = (id, k) => site(id).root.children.find((m) => m.userData[k])?.userData[k];
    window.P = sim.player;
    /** Stand somewhere at once: the ground there is loaded already. */
    window.stand = (x, z, yaw = 0) => { P.x = x; P.z = z; P.y = sim.world.floor(x, z, P.y + 2).y; P.vx = P.vy = P.vz = 0; P.yaw = yaw; };
    window.cost = (id) => { const r = sim.stage.renderer, one = () => { sim.draw(); return [r.info.render.triangles, r.info.render.calls]; }, all = one(), o = site(id).root; o.visible = false; const none = one(); o.visible = true; return [all[0] - none[0], all[1] - none[1]]; };
  });

  // Simulated players, without the picture.
  const sims = await run(async () => {
    const { Ball, shoot, release, helped, LINE, RIM } = await import('/src/landmarks/courts/ball.ts');
    let seed = 4711; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(1 - rnd() * 0.999999)) * Math.cos(6.283185 * rnd());
    const hoop = { x: 0, y: RIM, z: 0, dx: 1, dz: 0, back: 1.9 }, ball = new Ball([hoop], { y: () => 0, bounce: () => 1 });
    const rate = (d, bias, sd, aim, n = 500) => {
      let made = 0;
      for (let i = 0; i < n; i++) {
        const a = (rnd() - 0.5) * 2.2, x = Math.cos(a) * d, z = Math.sin(a) * d, [bx, bz] = release(hoop, x, z);
        ball.place(bx, 2.15, bz); shoot(ball, hoop, { late: bias + sd * gauss(), aside: helped(aim * gauss()), feet: 0 }, rnd);
        for (let s = 0; s < 240 && !ball.made; s++) { ball.step(1 / 60); if (ball.touches.some((q) => q.what === 'floor')) break; ball.touches.length = 0; }
        ball.touches.length = 0;
        if (ball.made) made++;
      }
      return made / n;
    };
    return { line: rate(LINE, 0.03, 0.12, 0.05), good: rate(LINE, 0, 0.033, 0.018), three: rate(6.9, 0, 0.033, 0.018), half: rate(12.4, 0, 0.033, 0.018), close: rate(1.2, 0.03, 0.12, 0.05), held: rate(LINE, 0.16, 0.02, 0.018) };
  });
  const pc = (v) => `${Math.round(v * 100)}%`;
  t.ok(sims.line > 0.3 && sims.line < 0.55, `a newcomer makes ${pc(sims.line)} from the free throw line`);
  t.ok(sims.good > 0.78 && sims.three < sims.good && sims.half > 0.03 && sims.half < 0.4 && sims.close > 0.75, `with the timing ${pc(sims.good)} from the line, ${pc(sims.three)} of the long ones, ${pc(sims.half)} from half court; a newcomer close in ${pc(sims.close)}`);

  t.ok(sims.held < 0.35, `a ball held much too long goes in off the glass only now and then (${pc(sims.held)})`);

  // Paving: over the ground everywhere, and walked on.
  let bad = [], seen = 0;
  for (const i of [35, 21, 25]) {
    const g = D.groups[i];
    await run((g) => sim.teleport(g.x, g.z, 0), g);
    const r = await run((i) => {
      sim.advance(0.3);
      const Y = part(i, 'yard').courts, out = { low: 9, feet: 0, n: 0 };
      // Drawn ground under a point, from the triangles themselves.
      const under = (x, z) => { const c = sim.world.chunkAt(x, z), m = c.group.children.find((q) => q.geometry?.getAttribute('cls') && q.geometry.getAttribute('normal')), A = m.geometry.getAttribute('position').array, I = m.geometry.getIndex().array, lx = x - c.x0, lz = z - c.z0; let y = -1e9; for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, d = I[k + 2] * 3; if (Math.min(A[a], A[b], A[d]) > lx || Math.max(A[a], A[b], A[d]) < lx || Math.min(A[a + 2], A[b + 2], A[d + 2]) > lz || Math.max(A[a + 2], A[b + 2], A[d + 2]) < lz) continue; const e = (A[b + 2] - A[d + 2]) * (A[a] - A[d]) + (A[d] - A[b]) * (A[a + 2] - A[d + 2]), u = ((A[b + 2] - A[d + 2]) * (lx - A[d]) + (A[d] - A[b]) * (lz - A[d + 2])) / e, v = ((A[d + 2] - A[a + 2]) * (lx - A[d]) + (A[a] - A[d]) * (lz - A[d + 2])) / e; if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue; y = Math.max(y, u * A[a + 1] + v * A[b + 1] + (1 - u - v) * A[d + 1]); } return y; };
      for (const c of Y) for (let k = 0; k < 40; k++) { const [a, b, d, e] = c.ends, u = a + (b - a) * ((k * 0.618) % 1), v = d + (e - d) * ((k * 0.381 + 0.13) % 1), [x, z] = c.world(u, v), y = c.y(u, v); out.low = Math.min(out.low, y - under(x, z)); out.feet = Math.max(out.feet, Math.abs(sim.world.floor(x, z, y + 0.4).y - y)); out.n++; }
      return out;
    }, i);
    seen += r.n;
    if (r.low < 0.005 || r.feet > 0.01) bad.push([i, r]);
  }
  t.ok(!bad.length, `paving lies above the drawn ground at ${seen} points and carries the feet ${bad.length ? JSON.stringify(bad) : ''}`);

  // The court south of the zoo: posts, prompt, ball.
  const C = D.groups[35];
  await run((g) => sim.teleport(g.x + 26, g.z + 4, 1.4), C);
  const past = await run(() => { sim.advance(0.5); return cost(35); });
  t.ok(past[0] < 6000, `walking past costs ${past[0]} triangles in ${past[1]} draw calls`);
  const post = await run(() => { const h = part(35, 'yard').courts[0].hoops[0], x = h.x - h.dx * h.back, z = h.z - h.dz * h.back; stand(x + h.dx * 2.2, z + h.dz * 2.2, Math.atan2(h.dx, h.dz)); let near = 9; sim.input.set('KeyW', true); for (let i = 0; i < 60; i++) { sim.advance(1 / 30); near = Math.min(near, Math.hypot(P.x - x, P.z - z)); } sim.input.set('KeyW', false); return near; });
  t.ok(post > 0.38, `the post stops a walker ${post.toFixed(2)} m from its middle`);

  let r = await run(() => {
    window.H = part(35, 'hoops'); window.Y = part(35, 'yard'); window.B = Y.balls[0];
    stand(B.x - 1.1, B.z + 0.3, 0); sim.advance(0.2);
    const label = sim.game.prompts.current?.label; said();
    tap('KeyE'); sim.advance(1.2);
    const a = sim.game.act, x0 = P.x, z0 = P.z;
    // Whoever stands still in first person holds the ball where it shows. It is dribbled on the way.
    let low = 9, high = 0, rest = 0; for (let i = 0; i < 30; i++) { const y = B.y; sim.advance(1 / 60); rest = Math.max(rest, Math.abs(B.y - y)); }
    sim.input.set('KeyW', true); for (let i = 0; i < 90; i++) { sim.advance(1 / 60); const h = B.y - P.y; if (i > 20) { low = Math.min(low, h); high = Math.max(high, h); } } sim.input.set('KeyW', false);
    return { rest, label, title: a?.title, keys: a?.keys.map((k) => k.name + k.label).join(), low, high, far: Math.hypot(P.x - x0, P.z - z0), ball: Math.hypot(B.x - P.x, B.z - P.z), jump: P.y };
  });
  t.ok(r.label === 'Pick up the ball' && r.title === 'Shooting hoops' && /Shoot/.test(r.keys) && /Put down/.test(r.keys), `E picks up the ball (${r.keys})`);
  t.ok(r.low < 0.2 && r.high > 0.7 && r.far > 3.5 && r.ball < 1 && r.rest < 0.01, `in first person it is held while one stands, dribbled between ${r.low.toFixed(2)} and ${r.high.toFixed(2)} m on the way, and comes along for ${r.far.toFixed(1)} m`);

  // In first person the ball shows at every bounce and does not cover the ring at the top of a shot.
  r = await run(() => {
    window.inPicture = () => { const C = sim.stage.camera; C.updateMatrixWorld(); const h = Y.courts[0].hoops[1], q = (x, y, z) => { const v = C.position.clone().set(x, y, z).project(C); return [v.x * C.aspect, v.y]; }, b = q(B.x, B.y, B.z), r = q(h.x, h.y, h.z), d = Math.hypot(B.x - C.position.x, B.y - C.position.y, B.z - C.position.z), size = 0.12 / d / Math.tan((C.fov * Math.PI) / 360); return { ball: b, on: Math.abs(b[0]) < C.aspect - size * 0.5 && Math.abs(b[1]) < 1 - size * 0.3, clear: Math.hypot(b[0] - r[0], b[1] - r[1]) - size }; };
    const h = Y.courts[0].hoops[1], out = [];
    for (const [d, pitch] of [[4.2, 0], [4.2, 0.3], [7, 0.15], [2.4, 0.5]]) {
      stand(h.x + h.dx * d, h.z + h.dz * d, Math.atan2(h.dx, h.dz)); P.pitch = pitch; sim.advance(0.3);
      let seen = 0; for (let i = 0; i < 240; i++) { sim.advance(1 / 60); if (inPicture().on) seen++; } // seven bounces
      sim.input.set('Space', true); sim.advance(0.68); const top = inPicture(); sim.advance(0.8); sim.input.set('Space', false); sim.advance(0.2); // held too long, it comes down again
      out.push([d, +(seen / 240).toFixed(2), top.on, +top.clear.toFixed(2)]);
    }
    P.pitch = 0; return out;
  });
  t.ok(r.every((q) => q[1] >= 0.3 && q[2] && q[3] > 0.05), `first person: the ball is in the picture for a third of every bounce, and the ring is clear of it at the top of a shot ${JSON.stringify(r)}`);

  // Shoot by the clock from the line at the north basket.
  r = await run(() => {
    const h = Y.courts[0].hoops[1], out = { made: 0, tries: 0, notes: [], back: [], up: 0 };
    window.shootFrom = (d, side, holdFor) => {
      const x = h.x + h.dx * d - h.dz * side, z = h.z + h.dz * d + h.dx * side;
      stand(x, z, Math.atan2(x - h.x, z - h.z)); sim.advance(0.25);
      sim.input.set('Space', true); sim.advance(holdFor); out.up = Math.max(out.up, B.y - P.y); sim.input.set('Space', false);
      const run0 = H.run, notes = []; let s = 0; do { sim.advance(1 / 30); s += 1 / 30; const n = sim.game.act?.note; if (n && notes[notes.length - 1] !== n) notes.push(n); } while (H.state !== 'hands' && s < 9);
      if (H.state !== 'hands') { stand(B.x, B.z + 0.3); sim.advance(0.8); }
      // The verdict on the throw; when the ball lies somewhere for a while the panel says how to get it back.
      const last = sim.game.act?.note; return [H.run > run0, +s.toFixed(1), /^Walk to the ball/.test(last ?? '') ? notes.filter((n) => !/^Walk to the ball/.test(n)).pop() ?? last : last];
    };
    said();
    for (let i = 0; i < 6; i++) { const q = shootFrom(4.19, 0, 0.70); out.tries++; if (q[0]) { out.made++; out.back.push(q[1]); } out.notes.push(q[2]); }
    out.run = H.run;
    return out;
  });
  t.ok(r.made >= 5, `${r.made} of ${r.tries} well timed free throws go in: ${r.notes.join(' / ')}`);
  t.ok(r.up > 1.9 && r.back.length && Math.max(...r.back) < 5, `the ball goes up over the head (${r.up.toFixed(2)} m) and is back in the hands after ${r.back.join(', ')} s`);
  r = await run(() => { const n = H.run, P_ = sim.game.progress, gain = P_.gain, paid = []; P_.gain = function (...a) { paid.push(a); return gain.apply(this, a); }; const q = shootFrom(4.19, 0, 0.42); delete P_.gain; if (P_.gain !== gain) P_.gain = gain; return { n, q, paid, best: sim.store.data.best.hoops, xp: paid.filter(([, why]) => /shooting hoops/i.test(why ?? '')).reduce((s, [xp]) => s + xp, 0), rounds: sim.store.data.counts['rounds:hoops'], run: H.run }; });
  t.ok(!r.q[0] && /early/i.test(r.q[2]) && r.best === r.n && r.rounds === 1 && r.xp === 20 + (r.n >= 4 ? 30 : 0) && r.run === 0, `a hurried one misses ("${r.q[2]}"), the run of ${r.best} is the best so far and pays ${r.xp} XP once, bronze included${r.paid.length > 2 ? ` (and beside it ${JSON.stringify(r.paid)})` : ''}`);
  // Only from the free throw line out does a basket add to the run. Closer ones keep it alive, and a miss from right in front of the ring does not end it. Nobody shoots from under it: they step back.
  r = await run(() => {
    let went = 0; const hears = (q) => { if (q.made) went++; }; H.onShot.push(hears);
    H.run = 3; const near = [[2.2, 0], [2, 1], [3, -0.8]].map(([d, s]) => shootFrom(d, s, 0.7)[2]), after = H.run, early = shootFrom(1.5, 0, 0.3), kept = H.run, h = Y.courts[0].hoops[1];
    stand(h.x + h.dx * 0.3, h.z + h.dz * 0.3, Math.atan2(h.dx, h.dz)); sim.advance(0.2); sim.input.set('Space', true); sim.advance(0.68); const out = Math.hypot(P.x - h.x, P.z - h.z); sim.input.set('Space', false); sim.advance(1.5); for (let i = 0; i < 90 && H.state !== 'hands'; i++) { if (i > 60) stand(B.x, B.z + 0.3); sim.advance(1 / 30); }
    const close = went; H.run = 0; const half = []; for (let i = 0; i < 3; i++) half.push(shootFrom(11.4, 0, 0.7)[2]); H.onShot.splice(H.onShot.indexOf(hears), 1); return { near, after, early: early[2], kept, out, close, half };
  });
  t.ok(r.after === 3 && r.kept === 3 && r.close >= 3 && r.near.every((q) => /Still 3|counts from/.test(q)) && r.out > 0.95, `close baskets keep a run alive and add nothing ("${r.near[0]}"), nor does a miss from there end it ("${r.early}"); whoever stands under the ring steps back to ${r.out.toFixed(2)} m; from half court: ${r.half.join(' / ')}`);
  // The jump is not cut off by letting go, a rebound can be jumped for, and a menu takes the ball back down.
  r = await run(() => { if (H.state !== 'hands') { stand(B.x, B.z + 0.3); sim.advance(0.8); } const h = Y.courts[0].hoops[1]; stand(h.x + h.dx * 5, h.z + h.dz * 5, Math.atan2(h.dx, h.dz)); sim.advance(0.4); const y0 = P.eyeY; sim.input.set('Space', true); sim.advance(0.68); const top = P.eyeY - y0; sim.input.set('Space', false); const down = []; for (let i = 0; i < 5; i++) { sim.advance(0.08); down.push(+(P.eyeY - y0).toFixed(2)); } sim.input.set('Space', true); sim.advance(0.25); sim.input.set('Space', false); const jump = P.y - sim.world.floor(P.x, P.z, P.y + 0.1).y; let s = 0; do { sim.advance(1 / 30); s += 1 / 30; } while (H.state !== 'hands' && s < 5); if (H.state !== 'hands') { stand(B.x, B.z + 0.3); sim.advance(0.8); } return { top, down, jump }; });
  t.ok(r.top > 0.15 && r.down[0] > r.top * 0.5 && Math.abs(r.down[4]) < 0.07 && r.jump > 0.5, `the shooter comes down gently after letting go (${r.top.toFixed(2)}, ${r.down.join(', ')} m), and Space jumps ${r.jump.toFixed(2)} m for a rebound`);

  // Another basket of the court, a ball thrown out, and the ways to stop.
  r = await run(() => { const h = Y.courts[0].hoops[2], d = 4.3; stand(h.x + h.dx * d, h.z + h.dz * d, Math.atan2(h.dx, h.dz)); sim.advance(0.3); const n = H.run; sim.input.set('Space', true); sim.advance(0.7); sim.input.set('Space', false); sim.advance(2.2); return H.run > n; });
  t.ok(r, 'the side baskets count too');
  r = await run(() => { if (H.state !== 'hands') { stand(B.x, B.z + 0.3); sim.advance(0.8); } const c = Y.courts[0], u = c.l * 0.45, [x, z] = c.world(u, c.w - 1), [tx, tz] = c.world(u, c.w + 9); stand(x, z, Math.atan2(x - tx, z - tz)); // clear of the side baskets
     P.pitch = 0.2; sim.advance(0.2); H.aim = null; const look = H.look; H.look = () => { H.aim = null; }; sim.input.set('Space', true); sim.advance(0.6); sim.input.set('Space', false); let out = 0, s = 0; do { sim.advance(1 / 30); s += 1 / 30; out = Math.max(out, H.off(Y, B.x, B.z)); } while (H.state !== 'hands' && s < 8); H.look = look; return { out, s, state: H.state }; });
  t.ok(r.out > 0.5 && r.state === 'hands' && r.s < 6, `a ball that leaves the court (${r.out.toFixed(1)} m) is thrown back after ${r.s.toFixed(1)} s`);
  const play = await run(() => { sim.advance(0.3); return cost(35); });
  t.ok(play[0] < 25000 && play[1] <= 8, `playing costs ${play[0]} triangles in ${play[1]} draw calls`);
  const gone = () => run(() => ({ act: !!sim.game.act, still: (sim.advance(12, 1 / 30), B.still), lift: +(B.y - sim.world.floor(B.x, B.z, B.y + 0.1).y).toFixed(2), cue: Y.cues.mesh.visible, arms: sim.game.avatar.hidden, off: H.off(Y, B.x, B.z) }));
  await run(() => { sim.input.set('Space', true); sim.advance(0.4); sim.input.set('Space', false); sim.input.clear(); if (H.state === 'loose') { stand(B.x, B.z); sim.advance(1); } sim.advance(0.5); tap('KeyE'); });
  r = await gone();
  t.ok(!r.act && r.still && r.lift === 0.12 && !r.cue, `E puts it down: it comes to rest on the ground ${JSON.stringify(r)}`);
  const grab = () => run(() => { stand(B.x - 0.6, B.z + 0.2); sim.advance(0.3); tap('KeyE'); sim.advance(0.4); return !!sim.game.act; });
  let ok = await grab();
  await run(() => { sim.input.set('Space', true); sim.advance(0.5); tap('Digit1'); sim.input.set('Space', false); sim.advance(0.3); });
  r = { ...(await gone()), ride: await run(() => { const q = sim.garage.def?.id; sim.garage.forget(); return q; }) };
  t.ok(ok && !r.act && r.ride === 'bike' && r.still && r.lift === 0.12 && !r.cue, `calling the bike in the middle of a shot drops the ball ${JSON.stringify(r)}`);
  ok = await grab();
  await run(() => { const c = Y.courts[0], [x, z] = c.world(4, -c.w - c.m[3] - 6); P.yaw = Math.atan2(P.x - x, P.z - z); said(); hold(['KeyW', 'ShiftLeft'], 5); return [P.x - x, P.z - z, c.off(P.x, P.z), P.y].map((v) => +v.toFixed(1)); }).then((v) => { r = { at: v }; });
  r = { ...r, said: await run(() => said()), ...(await gone()) };
  t.ok(ok && !r.act && /stays/.test(r.said) && r.still, `walking off leaves it behind ("${r.said}", ${r.at?.[2]} m off the court)`);
  ok = await grab();
  await run(() => { sim.input.set('Space', true); sim.advance(0.72); sim.input.set('Space', false); sim.advance(0.5); sim.game.goTo(P.x + 110, P.z - 60); }); // near enough for the ball to go on falling
  r = await gone();
  t.ok(ok && !r.act && r.still && !r.cue && r.off < 8, `teleporting away with the ball in the air ends it cleanly ${JSON.stringify(r)}`);
  await run(async (g) => { await sim.teleport(g.x, g.z, 0); }, C);
  ok = await grab();
  await run(() => { sim.menu.open('map'); sim.advance(0.5); });
  await p.waitForTimeout(150); // the mouse is let go a moment later
  r = await run(() => { sim.menu.close(); sim.advance(0.5); return { after: sim.game.act?.title, state: H.state }; }); await p.waitForFunction(() => sim.input.active, null, { timeout: 20000 });
  t.ok(ok && r.after === 'Shooting hoops' && r.state === 'hands', 'a look at the map does not lose the ball');
  await run(() => { sim.input.set('Space', true); sim.advance(0.5); sim.menu.open('journal'); sim.advance(0.3); });
  await p.waitForTimeout(150);
  r = await run(() => { sim.menu.close(); sim.advance(0.3); return { state: H.state, arms: H.arms.mesh.visible, ghost: sim.game.avatar.hidden }; });
  t.ok(r.state === 'hands' && r.arms && r.ghost === 'legs', `a menu in the middle of a shot takes the ball back down ${JSON.stringify(r)}`);
  await p.waitForFunction(() => sim.input.active, null, { timeout: 20000 }); // the game has the mouse again a moment after the menu; a key before that is lost, and everything below would be the wrong way round
  r = await run(() => { sim.store.data.camera.foot = 'third'; sim.advance(0.3); const q = [H.arms.mesh.visible, sim.game.avatar.hidden]; sim.store.data.camera.foot = 'first'; const was = [sim.game.act?.title, H.state, sim.input.active]; tap('KeyE'); sim.advance(0.2); return { third: q, after: !!H.arms.mesh.parent, was, is: [sim.game.act?.title, H.state, sim.game.prompts.current?.label] }; });
  t.ok(!r.third[0] && r.third[1] === 'none' && !r.after, `the arms are drawn only in first person and only with the ball ${JSON.stringify(r)}`);

  // Ten in a row unlock the headband. It is told when the ball is put down, not in the middle of the game.
  ok = await grab();
  r = await run(() => { said(); for (let i = 0; i < 4 && H.run !== 10; i++) { H.run = 9; shootFrom(4.19, 0, 0.7); } const during = said(), run = H.run; if (H.state !== 'hands') { stand(B.x, B.z + 0.3); sim.advance(0.8); } tap('KeyE'); sim.advance(0.5); return { during, m: said(), run, best: sim.store.data.best.hoops, open: sim.store.data.known.includes('hat:sweatband') }; });
  t.ok(ok && r.open && !/Headband/.test(r.during) && /Headband/.test(r.m) && r.run === 10 && r.best === 10, `ten in a row, and then: "${r.m}"`);
  ok = await grab();
  r = await run(() => { H.run = 12; dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem('chicago-sim.save')).best.hoops; });
  t.ok(r === 12, 'a run that is still going when the page is closed is kept');
  r = await run(() => { const at = () => sim.store.data.best.hoops, hide = (v) => { Object.defineProperty(document, 'hidden', { configurable: true, value: v }); document.dispatchEvent(new Event('visibilitychange')); }; hide(false); const a = at(); hide(true); const b = at(); hide(false); const c = at(); delete document.hidden; const G = sim.game.games, f = G.result; let record; G.result = (...q) => (record = f.apply(G, q)); H.finish(); G.result = f; return { a, b, c, d: at(), record }; });
  t.ok(r.a === 10 && r.b === 12 && r.c === 10 && r.d === 12 && r.record, `coming back to the page in the middle of a run changes nothing, and it is a new best at its end ${JSON.stringify(r)}`);
  t.end(errs);
  await b.close();
})();
