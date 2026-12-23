// The ballpark: every gate, the seats, the decks, the field, the walls, and what it costs to draw.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ w: 480, h: 270 }), t = suite('wrigley'); // a small window, because nothing here looks at pictures
  const run = (f, a) => p.evaluate(f, a);
  await run(async () => {
    const at = '/src/landmarks/wrigley/', [plan, seats, ground, outfield, flood, reg] = await Promise.all([import(at + 'plan.ts'), import(at + 'seats.ts'), import(at + 'ground.ts'), import(at + 'outfield.ts'), import(at + 'flood.ts'), import('/src/landmarks/wrigley.ts')]);
    Object.assign(window, { plan, seats, ground, outfield, flood, reg, P: sim.player, G: sim.garage });
    window.S = (k, s, ...y) => [...plan.at(k, s), ...y]; // place in the stands: frame, metres outward
    window.sites = () => [...sim.game.sites.live].filter(([id]) => id.startsWith('wrigley'));
    /** Walk through points as a player would: look at the next one, hold W. Gives 'ok' or where it went wrong. */
    window.trip = (from, pts, fast) => {
      P.place(from[0], from[1], 0); if (from[2] !== undefined) P.y = from[2]; P.vx = P.vy = P.vz = 0; P.grounded = true;
      const done = (s) => { sim.input.set('KeyW', false); sim.input.set('ShiftLeft', false); return s; }, say = (n) => `point ${n}, at ${P.x.toFixed(1)} ${P.y.toFixed(2)} ${P.z.toFixed(1)}`;
      sim.input.set('KeyW', true);
      for (const [i, [x, z, y]] of pts.entries()) {
        for (let best = 1e9, still = 0; ;) {
          const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz);
          if (d < 0.5) break;
          if (d < best - 0.03) { best = d; still = 0; } else if ((still += 1 / 30) > 1.6) return done(`stuck before ${say(i)}`);
          P.yaw = Math.atan2(-dx, -dz); sim.input.set('ShiftLeft', !!fast && d > 6); sim.advance(1 / 30, 1 / 30);
        }
        if (y !== undefined && Math.abs(P.y - y) > 0.4) return done(`wrong height (${y} expected) at ${say(i)}`);
      }
      return done('ok');
    };
  });
  const go = async (x, z, yaw = 0) => { await run((a) => sim.teleport(...a), [x, z, yaw]); await run(() => { let i = 0; do sim.advance(1 / 30, 1 / 30); while (++i < 60 && !sim.game.sites.ready(P.x, P.z)); }); }; // at least one frame, or nothing has noticed the journey

  // Everything is there, and what it costs.
  await go(400, 600); await run(() => sim.advance(2, 1 / 30));
  const before = await run(() => sim.world.collision.count);
  const far = () => run(() => { const o = sim.world.root.children.find((c) => c.name === 'wrigley-far'); let n = 0, m = 0; o.traverse((c) => { if (c.isMesh) { m++; n += c.geometry.index.count / 3; } }); return { on: o.visible, n, m, gone: o.userData.gone }; });
  let r = await far();
  t.ok(r.on && r.n < 2500 && r.m <= 2 && r.gone > 20, `from far away a plain model stands in (${r.n} triangles in ${r.m} draw calls) for the grey box (${r.gone} triangles gone)`);
  await go(-470, -3110);
  t.ok(!(await far()).on, 'it goes when the real park is there');
  // `all` is what the parts hold, `seen` what is drawn from here: the street front, the plaza and the concourse are hidden.
  r = await run(() => {
    const n = { all: 0, seen: 0, calls: 0 }, slow = [];
    sim.advance(0.1);
    for (const [, s] of sites()) s.root?.traverse((o) => { if (!o.isMesh) return; const g = o.geometry, k = g.index ? g.index.count : g.getAttribute('position').count, on = (() => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; })(), t = (k / 3) * (o.isInstancedMesh ? o.count : 1); n.all += t; if (on) { n.seen += Math.min(t, g.drawRange.count / 3); n.calls++; } });
    for (const [k, v] of Object.entries(reg.times)) slow.push(`${k} ${v.toFixed(0)}`);
    return { n: sites().length, ...n, slow: slow.join(', '), inside: ground.inField(P.x, P.z) };
  });
  t.ok(r.n >= 14 && r.inside, `${r.n} parts of the park are built around the player`);
  t.ok(r.all < 220000 && r.seen < 170000 && r.calls <= 60, `from the field ${Math.round(r.seen)} triangles in ${r.calls} draw calls, ${Math.round(r.all)} in all (build ms: ${r.slow})`);

  // In through every gate and out again.
  const trips = await run(() => {
    const g = plan.GATES, { fromHome, wallAt, DECK_Y: D } = plan, L = (q, s, y) => [...outfield.lobbyAt(q, s), y], B = (e, q, y) => [...outfield.boardAt(e, q), y], gate = (n) => [g[n].x, g[n].z], out = {};
    const hall = [S(26.35, 31.5), S(26.35, 20), S(26.5, 5, 5.55), S(26.5, -9.6, 7.35)];
    out['main gate, hall, tunnel, seats, gap by the dugout, plate, mound, and back out'] = trip(gate('main'), [...hall, S(34.5, -9.6), S(34.5, wallAt(34.5) + 1), S(34.5, wallAt(34.5) - 1.5), fromHome(0.5, 1), fromHome(18, 0), S(16.5, wallAt(16.5) - 2), S(16.5, wallAt(16.5) + 1), S(16.5, -9.6, 7.35), S(24.5, -9.6), ...[...hall].reverse(), gate('main')], true);
    out['Gallagher Way gate, ramp, gallery, upper deck, last row, and down the stairs behind the seats'] = trip(gate('gallagher'), [[-556, -3133.8], [-550, -3133.8], S(13, 27), S(13, 12), S(11.5, 9), S(11.5, 17.5), S(11.5, 21.4), S(10.6, 21.4), S(7.5, 21.4, 8.16), S(7.5, 26.7), S(11.5, 26.7, 10.78), S(11.5, 21.4), S(7.5, 21.4, 13.39), S(7.5, 26.7), S(11.6, 26.7, 16), S(12.5, 22), S(12.5, 19.6), S(12.5, 3.3, 22.25), S(14.5, 3.3), S(14.5, 17.2, 29.56), S(14.5, 3.3), S(12.5, 3.3), S(12.5, 19.6, 16), S(14.5, 22), S(14.5, 17.4), S(14.5, 2.6, 9.85), S(16.5, 2.5), S(16.5, -9.6, 7.35)], true);
    out['left field gate, up to the bleachers, round to right field, down and out'] = trip(gate('left'), [[-533.1, -3215], [-512, -3214.8], [-509, -3215.8], [-501, -3215.75], [-494, -3218, D], [-445, -3219.5], [-405, -3221], B(-3, -2.4), B(3, -2.4), [-370.5, -3195], [-367.5, -3180], [-367.6, -3140], [-368.4, -3134], [-368.35, -3113, D], [-368.35, -3097], [-370, -3080], [-369.5, -3072], gate('right')], true);
    out['bleacher gate, up the stair and down again'] = trip(gate('bleachers'), [L(1.5, 0.3), L(3.2, 1.6), L(12, 1.6, 9.2), L(12.2, -1.6), L(3, -1.6, D), L(12.2, -1.6), L(12, 1.6, 9.2), L(3.2, 1.6), gate('bleachers')]);
    out['right field gate to the first row and the concourse to the left field gate'] = trip(gate('right'), [[-370, -3074], [-371, -3090], S(51.6, 7.6), S(50, 7), S(48.5, 4), S(48.5, -9.6), S(48.5, 4), S(46, 6), S(39, 6.5), S(30, 6.5), S(20, 6.5), S(9, 6.5), S(3, 8), S(-0.3, 8.4), S(-1, 8.4), [-528, -3212.5], [-533.1, -3215], gate('left')], true);
    out['service gate to the field'] = trip(gate('service'), [[-370, -3120], [-378, -3120], [-400, -3125]], true);
    return out;
  });
  for (const [n, s] of Object.entries(trips)) t.ok(s === 'ok', `${n}${s === 'ok' ? '' : ': ' + s}`);

  // Rows: along one in each tier, from aisle to aisle.
  r = await run(() => plan.TIERS.map((T) => { const i = Math.floor(T.rows / 2), s = seats.rowS(T, i) + T.tread / 2 - 0.1, k = 12.5; return `${T.id} ${trip(S(k, s, seats.rowY(T, i, k)), [S(k + 0.5, s), S(k + 1, s), S(k + 1.5, s), S(k + 2, s)])}`; }));
  t.ok(r.every((s) => /ok$/.test(s)), `one can walk along the rows of every tier (${r.join(', ')})`);

  // Floors carry, from above.
  r = await run(() => {
    const spots = [], low = [], { rowS, rowY } = seats, D = plan.DECK_Y;
    for (const T of plan.TIERS) for (const k of [5.2, 9, 20.7, 27.4, 35, 45.3, 50.2]) for (const i of [2, T.rows - 1]) spots.push([...S(k, rowS(T, i) + 0.3), rowY(T, i, k)]);
    for (const [x, z] of [[-480, -3218.5], [-440, -3219], [-396, -3215], [-367, -3150], [-368, -3125]]) spots.push([x, z, D]);
    for (const k of [1, 10, 21, 33, 47]) spots.push([...S(k, 23), 16], [...S(k, 5), 34.8 - 2.3 * (5 / 10.1)]);
    for (const d of plan.DUGOUTS) spots.push([(d.a[0] + d.b[0]) / 2 + d.n[0] * 1.5, (d.a[1] + d.b[1]) / 2 + d.n[1] * 1.5, d.floor]);
    for (const [x, z, y] of spots) { const f = y > 30 ? sim.world.floor(x, z, 60).y : y; P.place(x, z); P.y = f + 0.8; P.vx = P.vy = P.vz = 0; sim.advance(0.6, 1 / 30); if (Math.abs(P.y - f) > 0.6) low.push(`${x.toFixed(1)} ${z.toFixed(1)}: ${P.y.toFixed(2)} instead of ${f.toFixed(2)}`); }
    return { n: spots.length, low };
  });
  t.ok(!r.low.length, `floors carry at ${r.n} places${r.low.length ? ': ' + r.low.slice(0, 5).join('; ') : ''}`);

  // No gap between the outfield wall and the first rows, into which somebody could drop.
  r = await run(() => { const F = plan.FENCE, all = plan.lengthOf(F), gaps = []; let n = 0; for (let e = 0.5; e < all - 0.5; e += 0.7) for (const o of [0.45, 0.6, 0.7, 0.8, 0.9, 1]) { const q = plan.along(F, e), x = q.x + q.dz * o, z = q.z - q.dx * o; n++; if (sim.world.floor(x, z, 20).y < 8.4) gaps.push(`${x.toFixed(1)} ${z.toFixed(1)}`); } return { n, gaps }; });
  t.ok(!r.gaps.length, `the bleachers reach the outfield wall without a gap (${r.n} places${r.gaps.length ? ', open at ' + r.gaps.slice(0, 5).join('; ') : ''})`);

  // Walls hold, all the way round.
  r = await run(() => {
    const inn = [], c = ground.CUT, n = 46; let l = 0; const len = c.map((q, i) => { const e = c[(i + 1) % c.length]; return Math.hypot(e[0] - q[0], e[1] - q[1]); }), all = len.reduce((a, b) => a + b, 0);
    const gates = Object.values(plan.GATES);
    for (let i = 0, j = 0; j < n; j++) {
      const want = ((j + 0.5) / n) * all; while (l + len[i] < want) l += len[i++];
      const q = c[i], e = c[(i + 1) % c.length], f = (want - l) / len[i], x = q[0] + (e[0] - q[0]) * f, z = q[1] + (e[1] - q[1]) * f; let nx = (e[1] - q[1]) / len[i], nz = -(e[0] - q[0]) / len[i]; if (ground.inCut(x + nx, z + nz)) { nx = -nx; nz = -nz; }
      const X = x + nx * 2.2, Z = z + nz * 2.2; if (gates.some((g) => Math.hypot(g.x - X, g.z - Z) < 11) || [12.5, 13.5, 24.5, 25.5, 26.5, 27.5].some((k) => { const q = plan.at(k, 31); return Math.hypot(q[0] - X, q[1] - Z) < 5; }) || sim.world.collision.blocked(X, Z, sim.world.surface(X, Z).y + 0.5, sim.world.surface(X, Z).y + 1.5)) continue;
      P.place(X, Z, Math.atan2(nx, nz)); P.y = sim.world.surface(X, Z).y; hold(['KeyW', 'ShiftLeft'], 1.2); hold(['KeyW', 'KeyA', 'Space'], 0.8); if (ground.inCut(P.x, P.z)) inn.push(`${X.toFixed(1)} ${Z.toFixed(1)}`);
    }
    return inn;
  });
  t.ok(!r.length, `nobody gets through the outer wall${r.length ? ': ' + r.join('; ') : ''}`);

  // Under the seats, at the ramps and on the stairs nobody looks through a face from behind, or into nothing below the street.
  r = await run(() => {
    const E = (k, s, y) => { const [x, z] = plan.at(k, s); return [x, y, z]; }, open = [], meshes = [];
    for (const [, s] of sites()) { s.root?.updateWorldMatrix(true, true); s.root?.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.geometry.index) meshes.push(o); }); }
    const looks = { 'left ramp': [E(11.5, 17, 7.2), E(11.5, 29.4, 6.5)], 'right ramp': [E(39.5, 17, 7.2), E(39.5, 29.4, 6.2)], 'main stair': [[-504.76, 7.21, -3071.47], [-504.2, 7.35, -3072.26]], 'stair at the bleacher gate': [[-383.4, 8.5, -3213.1], [-381.57, 11.1, -3210.16]], 'below its landing': [[-386.27, 7.08, -3207.63], [-383.91, 8.59, -3209.08]], 'step into a passage': [[-433.8, 12.41, -3206.06], [-433.459, 12.926, -3210.68]], 'edge of the terrace': [[-379.47, 13.61, -3165.6], [-372.2, 16.25, -3165.6]], 'end of the walkway': [[-419.41, 13.61, -3207.34], [-418.38, 12.68, -3206.53]] };
    for (const [n, [e, to]] of Object.entries(looks)) {
      const d = to.map((v, i) => v - e[i]), far = Math.hypot(...d), u = d.map((v) => v / far); let best = 1e9;
      for (const o of meshes) {
        const q = o.geometry.getAttribute('position'), I = o.geometry.index, m = o.matrixWorld.elements, both = o.material.side === 2, v = (i) => { const x = q.getX(i), y = q.getY(i), z = q.getZ(i); return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; };
        for (let i = 0; i < I.count; i += 3) { const a = v(I.getX(i)), b = v(I.getX(i + 1)), c = v(I.getX(i + 2)), p = b.map((w, j) => w - a[j]), r = c.map((w, j) => w - a[j]), h = [u[1] * r[2] - u[2] * r[1], u[2] * r[0] - u[0] * r[2], u[0] * r[1] - u[1] * r[0]], g = p[0] * h[0] + p[1] * h[1] + p[2] * h[2]; if (g < 1e-9 && !(both && g < -1e-9)) continue; const s = e.map((w, j) => w - a[j]), f = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / g; if (f < 0 || f > 1) continue; const k = [s[1] * p[2] - s[2] * p[1], s[2] * p[0] - s[0] * p[2], s[0] * p[1] - s[1] * p[0]], w = (u[0] * k[0] + u[1] * k[1] + u[2] * k[2]) / g; if (w < 0 || f + w > 1) continue; const l = (r[0] * k[0] + r[1] * k[1] + r[2] * k[2]) / g; if (l > 0.03 && l < best) best = l; }
      }
      if (best > far + 0.1) open.push(`${n} (${best > 1e8 ? 'nothing there' : `${(best - far).toFixed(1)} m too far`})`);
    }
    const out = [11.5, 39.5].map((k) => { const [x, z] = plan.at(k, 27), [a, b] = plan.at(k, 30); P.place(x, z, Math.atan2(x - a, z - b)); P.y = 5.55; P.vx = P.vy = P.vz = 0; P.grounded = true; hold(['KeyW'], 1.5); return plan.locate(P.x, P.z).s; });
    return { n: Object.keys(looks).length, open, out };
  });
  t.ok(!r.open.length && r.out.every((s) => s > 28 && s < 29.1), `no gaps to look through at ${r.n} places${r.open.length ? ', but: ' + r.open.join(', ') : ''}, and the street wall holds at the foot of the ramps (${r.out.map((s) => s.toFixed(2)).join(', ')} of 29.3 m)`);

  // The wall on Sheffield Avenue stays plain for 3 m on both sides of the small door.
  r = await run(async () => {
    const { SPOTS } = await import('/src/landmarks/spots.ts'), d = SPOTS.goatDoor, off = [], face = [-2.8, -1, 1, 2.8].map((o) => sim.world.collision.resolve(d.x + 0.2, d.z + o, 5.9, 7.6, 0.3, 0.4).x - 0.3);
    for (const [id, s] of sites()) s.root?.traverse((o) => { if (!o.isMesh || !o.geometry.index) return; o.updateMatrixWorld(true); const q = o.geometry.getAttribute('position'), I = o.geometry.index, e = o.matrixWorld.elements, v = (i) => [q.getX(i) + e[12], q.getY(i) + e[13], q.getZ(i) + e[14]]; for (let i = 0; i < I.count; i += 3) { const T = [0, 1, 2].map((j) => v(I.getX(i + j))); if (T.some((c) => c[0] > d.x + 0.012 && c[0] < d.x + 2) && Math.min(...T.map((c) => c[2])) < d.z + 3 && Math.max(...T.map((c) => c[2])) > d.z - 3 && Math.min(...T.map((c) => c[1])) < 9 && Math.max(...T.map((c) => c[0])) < d.x + 3) off.push(id); } });
    return { face, x: d.x, off: [...new Set(off)] };
  });
  t.ok(r.face.every((x) => Math.abs(x - r.x) < 0.02) && !r.off.length, `plain wall at x ${r.face[0].toFixed(2)} around the small door${r.off.length ? ', but in front of it: ' + r.off.join(', ') : ''}`);

  // By bike onto the field, by jetpack onto the roof, into the seats and onto the field.
  await go(-364.4, -3120, Math.PI / 2);
  r = await run(() => { tap('Digit1'); const on = G.riding; hold(['KeyW'], 5); return { on, id: G.current?.def.id, x: P.x, y: P.y, field: ground.inField(P.x, P.z) }; });
  t.ok(r.on && r.id === 'bike' && r.field, `a bike rides in through the service gate onto the field (x ${r.x.toFixed(0)})`);
  r = await run(() => { tap('KeyE'); tap('Digit2'); const out = {}; for (const [n, [x, z], y] of [['roof', S(20, 5), 33.6], ['seats', S(9, -14), null], ['field', plan.fromHome(60, 0), null], ['bleachers', [-440, -3212], null], ['scoreboard', outfield.boardAt(0, -2), 31.72]]) { const v = G.current; v.place(x, 62, z, 0); P.x = x; P.y = 62; P.z = z; sim.advance(0.05); hold(['KeyC'], 7); sim.advance(0.3); const top = sim.world.floor(P.x, P.z, P.y + 0.5).y; out[n] = [P.y, Math.abs(P.y - top) < 0.3 && G.current.grounded && (y === null || Math.abs(P.y - y) < 0.5)]; } tap('KeyE'); return out; });
  t.ok(Object.values(r).every((v) => v[1]), `the jetpack lands (${Object.entries(r).map(([k, v]) => `${k} ${v[0].toFixed(1)}${v[1] ? '' : ' ?'}`).join(', ')})`);

  // From the map one arrives on the field, not inside a wall.
  r = await run(async () => { sim.game.goTo(-462, -3130, {}); for (let i = 0; i < 400 && !(sim.game.settled && Math.hypot(P.x + 462, P.z + 3130) < 70); i++) { sim.advance(1 / 30, 1 / 30); await new Promise((q) => setTimeout(q, 4)); } const s = [P.x, P.z]; hold(['KeyW'], 1); return { field: ground.inField(...s), moved: Math.hypot(P.x - s[0], P.z - s[1]) }; });
  t.ok(r.field && r.moved > 2, 'the map brings the player to the field, free to walk');

  // Floodlights by night only, the market in December only.
  r = await run(() => { const S0 = sim.settings.time, C = sim.stage.conditions.time, day = flood.FLOOD.value; sim.settings.time = 'night'; sim.game.applySettings(); sim.advance(1.5, 1 / 20); sim.draw(); sim.advance(0.5, 1 / 20); const q = { day, night: flood.FLOOD.value }; sim.settings.time = S0; sim.game.applySettings(); sim.advance(1.5, 1 / 20); sim.draw(); return q; });
  t.ok(r.day === 0 && r.night > 0.95, `floodlights: ${r.day} at noon, ${r.night.toFixed(2)} at night`);
  await go(-590, -3140);
  r = await run(() => { const has = () => !!sim.game.sites.live.get('wrigley:market')?.root, july = has(), was = Object.getOwnPropertyDescriptor(sim.stage, 'conditions'); let c = sim.stage.conditions; Object.defineProperty(sim.stage, 'conditions', { configurable: true, get: () => ({ ...c, time: new Date('2026-12-12T18:00:00Z') }), set: (v) => { c = v; } }); sim.advance(2.5, 1 / 30); const dec = has(); if (was) Object.defineProperty(sim.stage, 'conditions', { ...was, value: c }); sim.advance(2.5, 1 / 30); return { july, dec, after: has() }; });
  t.ok(!r.july && r.dec && !r.after, 'the market stands in December and goes again');

  // Leave: nothing stays behind.
  await go(400, 600); await run(() => sim.advance(2, 1 / 30));
  r = await run(() => ({ left: sites().map(([id]) => id), count: sim.world.collision.count }));
  t.ok(!r.left.length && Math.abs(r.count - before) < 1, `everything goes when the player leaves (${r.left.join(', ') || 'nothing left'}, ${r.count} of ${before} solids)`);
  t.end(errs);
  await b.close();
})();
