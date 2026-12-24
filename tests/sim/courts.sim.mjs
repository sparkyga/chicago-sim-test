// Every basketball and tennis court in the city: nothing stands on them, a well-timed shot goes in at every basket and the ball
// comes back, and a rally gets going from both ends of every net. Then somebody who presses everything.
import { boot, dice, suite } from './boot.mjs';

const t = suite('courts'), s = await boot({ radius: 220 }), { game: g, player: P, world: W, input, store } = s, rnd = dice(Number(process.env.SIM_SEED ?? 7));
const groups = g.sites.list.filter((q) => q.id.startsWith('courts:')), part = (id, k) => { for (const m of g.sites.live.get(id)?.root.children ?? []) if (m.userData[k]) return m.userData[k]; return null; };
/** Some courts are on roofs, so everything happens at the height of the paving. */
let high = 0;
const stand = (x, z, yaw = P.yaw) => { P.x = x; P.z = z; P.y = W.floor(x, z, high + 1).y; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; P.yaw = yaw; };
const free = (x, z) => { const y = W.floor(x, z, high + 1).y, r = W.collision.resolve(x, z, y, y + 1.8, 0.34, 0.5); return !r.hx && !r.hz; };
const things = [], missed = [], away = [], lost = [], slow = [], left = [], gauss = () => Math.sqrt(-2 * Math.log(1 - rnd() * 0.999999)) * Math.cos(6.2832 * rnd());
let hoops = 0, made = 0, tries = 0, ends = 0, back = 0;

groups.sort((a, b) => Math.floor(a.x / 700) - Math.floor(b.x / 700) || a.z - b.z);
for (const q of groups) {
  if (!W.inPlay(q.x, q.z)) continue; // seen from inside the map, but out of reach
  await s.put(q.x, q.z, 0);
  const yard = part(q.id, 'yard'), H = part(q.id, 'hoops'), tennis = part(q.id, 'court'), T = part(q.id, 'tennis');
  high = (yard ?? tennis)?.courts[0].y(0, 0) ?? 0;
  // Trees, lamps and cars that the map has in the wrong place.
  for (const c of [...(yard?.courts ?? []), ...(tennis?.courts ?? [])]) for (let u = 1 - c.l; u < c.l; u += 1.5) for (let v = 1 - c.w; v < c.w; v += 1.5) {
    const [x, z] = c.world(u, v), own = c.hoops.some((h) => Math.hypot(h.x - h.dx * h.back - x, h.z - h.dz * h.back - z) < 0.6) || (tennis && Math.abs(u) < 0.9);
    if (!own && !free(x, z)) things.push(`${q.id} at (${x.toFixed(1)}, ${z.toFixed(1)})`);
  }
  if (yard) for (const [i, c] of yard.courts.entries()) {
    const B = yard.balls[i];
    stand(B.x - 0.6, B.z + 0.2); s.run(0.2); s.tap('KeyE'); s.run(0.3);
    if (g.act?.title !== 'Shooting hoops') { missed.push(`${q.id}: the ball of court ${i} cannot be picked up`); continue; }
    let went = 0; const hears = (q) => { if (q.made) went++; }; H.onShot.push(hears); // a basket from close in does not add to a run
    for (const [k, h] of c.hoops.entries()) {
      hoops++;
      let n = 0;
      for (let j = 0; j < 2 || (n < 2 && j < 4); j++) {
        if (H.state !== 'hands') { stand(B.x, B.z); s.run(1.2); }
        stand(h.x + h.dx * 3.2, h.z + h.dz * 3.2, Math.atan2(h.dx, h.dz)); P.pitch = 0.3; s.run(0.3);
        const had = went; let w = 0;
        s.hold('Space', 0.7); s.run(8, () => { w += 1 / 60; return H.state === 'hands'; });
        tries++; if (went > had) { n++; made++; back = Math.max(back, w); }
      }
      if (n < 2) missed.push(`${q.id}, court ${i}, basket ${k}: ${n} of 4`);
    }
    H.onShot.splice(H.onShot.indexOf(hears), 1);
    s.tap('KeyE');
    if (g.act || !s.run(15, () => B.still)) left.push(`${q.id}: ball of court ${i}`);
  }
  if (tennis) for (const c of tennis.courts) for (const side of [1, -1]) {
    if (tennis.pair?.on && tennis.pair.court === c) continue; // taken
    ends++;
    const name = `${q.id}, court ${c.id}, ${side > 0 ? 'one' : 'the other'} side`;
    stand(...c.world(1.2 * side, c.side * (c.w + 0.3))); s.run(0.3); s.tap('KeyE');
    if (T.frame?.court !== c) { away.push(name); continue; }
    s.tap('Space');
    let press = 0, seen = null, pz = 0, best = 0, first = 0;
    s.run(45, (time) => {
      const r = T.rally, m = r.near;
      if (!first && r.phase !== 'ready') first = time;
      if ((r.phase === 'ready' && time > 0.6 && !r.eager) || (r.phase === 'over' && r.t - r.since > 1)) input.set('Space', true); else input.set('Space', false);
      let d = 0;
      if (r.phase === 'live' && r.turn === 1) {
        if (r.path !== seen) { seen = r.path; const due = r.path.when(m.x + 0.35) ?? r.t + 1.5, o = r.path.at(due); pz = o.z - (o.z > m.z ? 1 : -1) * 0.75; press = due - 0.15 + 0.04 * gauss(); }
        d = Math.abs(pz - m.z) > 0.15 ? Math.sign(pz - m.z) : 0;
        if (press && r.t >= press) { input.set('Space', true); press = 0; }
      }
      input.set('KeyD', d > 0); input.set('KeyA', d < 0);
      best = Math.max(best, r.n);
      return best >= 5;
    }, 1 / 30);
    input.clear();
    if (first > 5) slow.push(`${name}: ${first.toFixed(1)} s`);
    if (best < 5) lost.push(`${name}: ${best}`);
    s.tap('KeyE'); s.run(0.2);
    if (g.act || !free(P.x, P.z)) left.push(`${name}: the player at (${P.x.toFixed(1)}, ${P.z.toFixed(1)})`);
  }
}
const list = (a) => (a.length ? `: ${a.slice(0, 12).join('; ')}${a.length > 12 ? ` and ${a.length - 12} more` : ''}` : '');
t.ok(!things.length, `nothing stands on the courts${list(things)}`);
t.ok(!missed.length && made > tries * 0.9, `${made} of ${tries} well-timed shots at ${hoops} baskets go in, and the ball is back within ${back.toFixed(1)} s${list(missed)}`);
t.ok(!away.length && !slow.length && !lost.length, `a rally gets going from ${ends} ends of tennis courts${list([...away, ...slow, ...lost])}`);
t.ok(!left.length, `everything is put down and put back${list(left)}`);

// Somebody who presses everything at a park with both games.
const KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'Space', 'ArrowLeft', 'KeyC'], odd = new Set(), count = { hoops: 0, tennis: 0 };
for (const id of ['courts:21', 'courts:27']) {
  const q = groups.find((o) => o.id === id);
  await s.put(q.x, q.z, 0);
  const yard = part(id, 'yard'), tennis = part(id, 'court'), H = part('courts:21', 'hoops') ?? part(id, 'hoops');
  let foot = store.data.camera.foot;
  for (let k = 0; k < 260; k++) {
    const r = rnd();
    if (!g.act && r < 0.35) { if (yard) { const B = yard.balls[Math.floor(rnd() * yard.courts.length)]; stand(B.x + 0.5, B.z + 0.3); } else { const c = tennis.courts[Math.floor(rnd() * tennis.courts.length)]; stand(...c.world(rnd() < 0.5 ? 1.2 : -1.2, c.side * (c.w + 0.3))); } s.run(0.1); s.tap('KeyE'); if (g.act) count[g.act.title === 'Tennis' ? 'tennis' : 'hoops']++; } else if (r < 0.42) s.tap('KeyE'); else if (r < 0.48) { s.tap('KeyV'); if (g.act?.title !== 'Tennis') foot = store.data.camera.foot; } else if (r < 0.52) s.tap('Digit1'); else if (r < 0.56) { input.active = false; s.run(0.3); input.clear(); input.active = true; } else if (r < 0.59) { g.leaveAct(); stand(q.x, q.z); } else if (r < 0.63) { P.pitch = rnd() * 2.6 - 1.3; P.yaw = rnd() * 6.3; } else s.hold(KEYS[Math.floor(rnd() * KEYS.length)], rnd() * 1.4);
    s.run(rnd() * 0.5, null, rnd() < 0.1 ? 0.1 : 1 / 60);
    if (s.garage.riding || s.garage.current) { s.garage.forget(); stand(q.x, q.z); }
    if (![P.x, P.y, P.z, P.yaw, P.eyeY, g.stage.camera.position.x, g.stage.camera.position.y].every(Number.isFinite)) odd.add('a position is not a number');
    if (g.act) continue;
    if (H?.arms?.mesh.parent) odd.add('arms without a ball');
    if (yard?.cues.mesh.visible || tennis?.cues.mesh.visible) odd.add('signs without a game');
    if (Math.abs(g.stage.camera.near - 0.12) > 1e-6) odd.add('the picture keeps the lens of the tennis court');
    if (store.data.camera.foot !== foot) { odd.add('tennis changes the view for walking'); foot = store.data.camera.foot; }
    if (H?.run) odd.add('a run goes on without the ball');
  }
  g.leaveAct(); input.clear(); s.run(14);
  for (const [i, B] of (yard?.balls.slice(0, yard.courts.length) ?? []).entries()) if (!B.still || Math.abs(B.y - B.ground.y(B.x, B.z) - 0.12) > 0.02) odd.add(`ball ${i} of ${id} does not come to rest`);
}
t.ok(!odd.size && count.hoops > 10 && count.tennis > 10, `pressing everything breaks nothing, ${count.hoops} times at the hoops and ${count.tennis} at tennis${list([...odd])}`);
t.done();
