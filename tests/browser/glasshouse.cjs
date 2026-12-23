// Lincoln Park Conservatory: every room on foot, the five labels, the gardener, the bench, rain, seasons, walls, budget.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ save: { tutorial: true } });
  const t = suite('glasshouse');
  await p.evaluate(() => {
    window.G = sim.game; window.P = sim.player;
    sim.input.lock = () => {}; // a refused pointer lock would open the menu
    const c = Math.cos(0.07156), s = Math.sin(0.07156);
    window.at = (x, z) => [1222 + x * c + z * s, -449.5 - x * s + z * c];
    window.me = () => { const X = P.x - 1222, Z = P.z + 449.5; return { x: X * c - Z * s, z: X * s + Z * c, y: P.y }; };
    window.walk = (x, z, near = 0.45, secs = 14) => { const [X, Z] = at(x, z); for (let i = 0; i < secs * 10; i++) { if (Math.hypot(P.x - X, P.z - Z) < near) return true; P.yaw = Math.atan2(P.x - X, P.z - Z); hold(['KeyW'], 0.1); } return false; };
    /** Follow points; gives the first that cannot be reached, with where it got stuck. */
    window.tour = (pts) => { for (const q of pts) if (!walk(...q)) { const m = me(); return `${q} from ${m.x.toFixed(1)},${m.z.toFixed(1)},${m.y.toFixed(2)}`; } return ''; };
    window.prompt = () => G.prompts.current?.label ?? '';
    window.stand = (x, z, y, yaw = 0) => { const [X, Z] = at(x, z); P.x = X; P.z = Z; P.y = y; P.vx = P.vy = P.vz = 0; P.yaw = yaw; P.eyeY = y + 1.66; sim.advance(0.3); };
    window.xp = () => sim.store.data.xp;
    /** Look at a point and press E. */
    window.use = () => { sim.advance(0.05); const pr = prompt(), a = xp(); tap('KeyE'); return [pr, xp() - a, said()]; };
  });

  let r = await p.evaluate(async () => {
    const [x, z] = at(0.5, 31); await sim.teleport(x, z, 0); sim.advance(0.4);
    const y0 = P.y, stuck = tour([[0.3, 25], [0, 22], [-1.4, 15.3]]);
    return { y0, stuck, y: P.y, live: [...G.sites.live.keys()].filter((k) => /^cons/.test(k)).join() };
  });
  t.ok(!r.stuck && Math.abs(r.y - 6.86) < 0.03, `walks from the park path through the front door (${r.y0.toFixed(2)} to ${r.y.toFixed(2)} m) ${r.stuck}`);
  r = await p.evaluate(() => { const out = []; for (let i = 0; i < 6; i++) { out.push(use()); sim.advance(4); } return out; });
  t.ok(r[0][0] === 'Talk to Odalys, gardener' && r[0][1] === 20 && r[1][1] === 5, `the gardener talks: ${r.map((o) => o[1]).join(', ')} XP`);

  const read = {};
  r = await p.evaluate(() => { const a = tour([[0, 13.6]]), l = use(); const b1 = tour([[-4.6, 12.7], [-6.9, 8.5], [-8.7, 5.0], [-12.8, 5.8], [-17.6, 5.4], [-19.6, 1.5], [-18.6, -3.0], [-15, -6.3], [-8.3, -7.6]]), l2 = use(); return { a, l, b1, l2 }; });
  read.fig = r.l; read.coconut = r.l2;
  t.ok(!r.a && !r.b1, `palm house, west side of the loop ${r.a}${r.b1}`);
  r = await p.evaluate(() => { const c1 = tour([[-3, -7.8], [5.9, -7.8], [6, -12.8], [5.95, -13.7]]), l = use(), top = P.y; const d = tour([[3.6, -13.8], [2.1, -15.3], [2.3, -17.2], [4.4, -18.9], [7, -19.4]]), low = P.y, e = tour([[9.3, -18.6], [10.4, -16.8], [10.3, -15.4], [8.4, -13.9]]), up = P.y; return { c1, l, top, d, low, e, up }; });
  read.cycad = r.l;
  t.ok(!r.c1 && !r.d && r.top - r.low > 1.3, `down the ramp into the fern room: ${r.top.toFixed(2)} to ${r.low.toFixed(2)} m ${r.c1}${r.d}`);
  t.ok(!r.e && Math.abs(r.up - r.top) < 0.05, `and back up the steps ${r.e}`);
  r = await p.evaluate(() => { const a = tour([[10.3, -15.4], [9.4, -18.6], [6.8, -20.2], [4.5, -22.8], [3.5, -25], [3.8, -28.5], [5.6, -31.4], [3.2, -32.2], [2.0, -33.5], [3.4, -36.3], [5.66, -37]]), y1 = P.y, b1 = tour([[8.2, -36.5], [9.9, -33.5], [8.6, -32.2], [5.8, -31.6], [3.2, -32.2], [2.0, -33.5], [3.4, -36.3], [5.66, -37], [5.6, -40.2]]); return { a, y1, b1, y2: P.y }; });
  t.ok(!r.a && !r.b1 && Math.abs(r.y2 - 6.86) < 0.03, `through the hollow and up both stairs to the show house ${r.a}${r.b1}`);
  r = await p.evaluate(() => { const a = tour([[4.9, -43.6], [0, -43.86], [-4.2, -43.8], [-5.4, -41.8], [-7.6, -41.3], [-9.2, -42.3], [-11.2, -40.3], [-11.75, -40.2]]), l = use(), b1 = tour([[-13.6, -41.3], [-16.5, -42.6], [-17.7, -44.7], [-16.4, -46.8], [-12, -47.3], [-9.4, -46.6], [-6.5, -46.6], [-4.6, -45.6], [-4.4, -43.9], [-5.4, -41.8], [-7.6, -41.3], [-9.6, -41.3], [-11.7, -39.9]]); return { a, l, b1 }; });
  read.show = r.l;
  t.ok(!r.a && !r.b1, `both loops of the show house ${r.a}${r.b1}`);
  r = await p.evaluate(() => { const a = tour([[-11.7, -37.5], [-10.95, -33], [-10.6, -27.5], [-11.6, -23.3], [-12.45, -20.4]]), l = use(), b1 = tour([[-12.1, -18.2], [-11.2, -14.5], [-11.2, -8.2]]); return { a, l, b1 }; });
  read.vanilla = r.l;
  t.ok(!r.a && !r.b1, `the length of the orchid house ${r.a}${r.b1}`);
  const got = Object.entries(read);
  t.ok(got.every(([, l]) => l[0] === 'Read the label' && l[1] === 10), `five labels, 10 XP each: ${got.map(([k, l]) => `${k} ${l[1]}`).join(', ')}`);
  t.ok(/All five/.test(read.vanilla[2]), `the last one says so ("${read.vanilla[2]}")`);
  r = await p.evaluate(() => { const a = tour([[-8.3, -7.6]]), l = use(); return { a, l }; });
  t.ok(r.l[0] === 'Read the label' && r.l[1] === 0 && r.l[2].length > 20, 'reading a label again gives the line and no XP');

  r = await p.evaluate(async () => {
    const a = tour([[-3, -7.8], [5.9, -7.8], [11.8, -7.4], [16.2, -4.4], [17.6, -1], [16.6, 1.4], [12.4, 1.6]]), pr = use(), on = !!G.act, y1 = P.eyeY; sim.advance(1.5); const low = P.eyeY - P.y; P.yaw += 0.6; sim.advance(0.2); const sat = me();
    tap('KeyE'); sim.advance(0.3); const up1 = !G.act; sim.advance(0.3); const m1 = me();
    walk(12.4, 1.6); use(); sim.advance(1); hold(['KeyW'], 0.4); const up2 = !G.act; walk(12.4, 1.6); use(); sim.advance(1); const sit3 = !!G.act; G.goTo(1793, 214); await sim.teleport(1793, 214, 0); sim.advance(0.5);
    return { a, pr: pr[0], on, y1, low, sat, up1, m1, up2, sit3, gone: !G.act, eye: P.eyeY - P.y };
  });
  t.ok(!r.a && r.pr === 'Sit down' && r.on && Math.abs(r.low - 1.17) < 0.05, `sits on the bench, eyes ${r.low.toFixed(2)} m over the floor ${r.a}`);
  t.ok(r.up1 && r.up2 && Math.abs(r.m1.y - 6.86) < 0.05 && r.sit3 && r.gone && Math.abs(r.eye - 1.66) < 0.1, 'E or a step gets up; a teleport ends it');

  r = await p.evaluate(async () => {
    const [x, z] = at(0, 12); await sim.teleport(x, z, 0); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, bad = [], SPOTS = [[0, 20], [-8, 5], [15, -6], [6.3, -21.5], [3.6, -27], [-11.5, -25], [-11, -40.2], [2, -43.8], [5.6, -37]];
    for (let i = 0; i < 45; i++) { const [a, c] = SPOTS[i % 9]; stand(a, c, i % 9 === 3 || i % 9 === 4 ? 5.45 : 6.9, rnd() * 6.283); hold(['KeyW', 'ShiftLeft', ...(i % 4 ? [] : ['Space'])], 2.4); const m = me(), out = m.z > 25 ? false : m.z > 11.9 && Math.abs(m.x) > 10.3 || Math.abs(m.x) > 25.9 || m.z < -49.4 || (m.x > 15.7 && m.z < -11.5); if (out || m.y < 5.3 || !Number.isFinite(m.y)) bad.push([a, c, m.x.toFixed(1), m.z.toFixed(1), m.y.toFixed(2)]); }
    // From outside, against the glass.
    for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, X0 = Math.cos(a) * 45, Z0 = Math.sin(a) * 45 - 8, [X, Z] = at(X0, Z0); if (Math.abs(X0) < 6 && Z0 > 0) continue; /* the front door stands open */ if (sim.world.collision.blocked(X, Z, 5, 9)) continue; P.x = X; P.z = Z; P.y = sim.world.surface(X, Z).y; P.vx = P.vy = P.vz = 0; P.grounded = true; const [cx, cz] = at(0, -8); P.yaw = Math.atan2(X - cx, Z - cz); hold(['KeyW', 'ShiftLeft'], 6); const m = me(); if (Math.abs(m.x) < 25 && m.z > -9 && m.z < 11 && Math.abs(m.x) + Math.abs(m.z) < 28 || (m.x > -15 && m.x < 15 && m.z < -10 && m.z > -47)) bad.push(['in', i, m.x.toFixed(1), m.z.toFixed(1), m.y.toFixed(1)]); }
    return bad;
  });
  t.ok(r.length === 0, `runs inside and at the glass from outside: ${r.length} got through ${JSON.stringify(r)}`);

  r = await p.evaluate(async () => {
    const S = sim.settings, set = (o) => { Object.assign(S, o); G.applySettings(); sim.advance(1.3); };
    const drops = () => { sim.draw(); return sim.stage.air.drops.visible; };
    set({ weather: 'rain' }); stand(-8.6, 5, 6.9); sim.advance(0.5); const inn = drops(); stand(6.6, -21, 5.5); sim.advance(0.5); const fern = drops(); stand(0, 34, 6.2); sim.advance(0.5); const out = drops();
    const R = () => G.sites.live.get('conservatory-plants').root.children.filter((o) => o.isInstancedMesh).at(-1).geometry.uuid, F = () => G.sites.live.get('conservatory-garden').root.children.length;
    stand(0, 14, 6.9); const kinds = [], beds = []; for (const s of ['spring', 'summer', 'autumn', 'winter']) { set({ weather: 'clear', season: s }); kinds.push(R()); beds.push(F()); } set({ season: 'summer' });
    return { inn, fern, out, kinds: new Set(kinds).size, beds };
  });
  t.ok(!r.inn && !r.fern && r.out, 'rain falls outside, not in the palm house or the fern room');
  t.ok(r.kinds === 4 && r.beds[0] > 10 && r.beds[3] < 4, `four different shows; the garden outside is bare in January (${r.beds})`);

  r = await p.evaluate(async () => {
    const ids = ['conservatory', 'conservatory-plants', 'conservatory-garden'], o = ids.map((k) => G.sites.live.get(k)?.root).filter(Boolean), I = sim.stage.renderer.info.render, see = (v) => { for (const q of o) q.visible = v; sim.draw(); return [I.triangles, I.calls]; }, out = {};
    // Tulips are the dearest of the four shows.
    Object.assign(sim.settings, { season: 'spring' }); G.applySettings(); sim.advance(1.3);
    for (const [n, x, z, y] of [['palm', -8.6, 5, 6.86], ['palm north', -4.5, -7.8, 6.86], ['fern', 6.6, -21, 5.42], ['fern north', 5.6, -31.6, 5.72], ['staff strip', -4.2, -14, 7.25], ['orchid', -10.6, -27, 6.86], ['show', -4.5, -43.8, 6.86]]) { let w = [0, 0]; for (let i = 0; i < 4; i++) { stand(x, z, y + 0.02, i * 1.571); sim.advance(0.3); const a = see(true), c = see(false); see(true); w = [Math.max(w[0], a[0] - c[0]), Math.max(w[1], a[1] - c[1])]; } out[n] = w; }
    let ms = 0; for (let i = 0; i < 60; i++) { const q = performance.now(); for (const k of ids) G.sites.live.get(k)?.update?.(1 / 60, 5); ms += performance.now() - q; }
    return { out, ms: ms / 60 };
  });
  t.ok(Object.values(r.out).every(([a, c]) => a < 110000 && c <= 30), `triangles and draw calls inside, shadows included: ${Object.entries(r.out).map(([k, v]) => `${k} ${v.join('/')}`).join(', ')}`);
  t.ok(r.ms < 1, `updates take ${r.ms.toFixed(3)} ms per frame`);
  t.end(errs);
  await b.close();
})();
