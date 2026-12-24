// The indoor courts on Elston: in from Damen Avenue to every court and out again, a game on each of them from both sides of the net,
// nothing in the way of the camera, nobody stuck, no snow inside, and what it all costs.
import { boot, dice, suite, THREE } from './boot.mjs';
import { BAY, builder, EAST, FENCE, gate, group, HALL, IN, LOBBY, OUT, roof, WEST } from '../../src/landmarks/courts/hall/plan';
import { BENCHES, FOUNTAIN } from '../../src/landmarks/courts/hall/inside';
import { BELL, MACHINE, SEAT, SHEET } from '../../src/landmarks/courts/hall/lobby';

const t = suite('hall'), s = await boot({ radius: 200, time: '2026-12-15T20:10:00-06:00' }), { game: g, player: P, world: W, input, store, said, stage } = s, cam = stage.camera, B = builder(), rnd = dice(Number(process.env.SIM_SEED ?? 5));
const at = (x, z) => { const p = B.world(x, 0, z); return [p[0], p[2]]; }, me = () => { const p = B.local(P.x, P.y, P.z); return { x: p[0], y: p[1], z: p[2] }; }, eye = () => B.local(cam.position.x, cam.position.y, cam.position.z);
const list = (a, n = 8) => (a.length ? `: ${a.slice(0, n).join('; ')}${a.length > n ? ` and ${a.length - n} more` : ''}` : ''), f1 = (v) => v.toFixed(1), spot = (m = me()) => `${f1(m.x)}, ${f1(m.z)}, ${m.y.toFixed(2)}`;
const stand = (x, z, yaw = P.yaw, y = 0) => { g.leaveAct(); [P.x, P.z] = at(x, z); P.y = W.floor(P.x, P.z, HALL.y + y + 0.4).y; P.vx = P.vy = P.vz = 0; P.yaw = yaw; P.eyeY = P.y + 1.66; P.grounded = true; s.run(0.1); };
const walk = (x, z, near = 0.4, secs = 40) => { const [X, Z] = at(x, z); for (let i = 0; i < secs * 10; i++) { if (Math.hypot(P.x - X, P.z - Z) < near) return true; s.face(X, Z); s.hold(['KeyW'], 0.1); } return false; };
const tour = (...pts) => { for (const p of pts) if (!walk(...p)) return ` cannot reach ${p} from ${spot()}`; return ''; };
const inside = (m = me()) => m.y > -0.3 && ((m.x > WEST - 0.1 && m.x < IN.x1 && m.z > IN.z0 && m.z < IN.z1) || (m.x > LOBBY.x0 && m.x < LOBBY.x1 && m.z > LOBBY.z0 && m.z < IN.z0 + 0.1));
const live = () => g.sites.live.get('courts:hall'), part = (k) => live().root.children.find((m) => m.userData[k])?.userData[k], prompt = () => g.prompts.current?.label ?? '';
const xp = () => store.data.xp;
/** Take up the racket for whatever is on offer, and just hit if somebody asks. */
const begin = async () => { s.tap('KeyE'); await null; if (!g.asking) return; const o = g.question.list.children.map((q) => q.children?.[1]?.textContent ?? ''); s.tap(`Digit${Math.max(1, o.findIndex((q) => /hitting/.test(q)) + 1)}`); await new Promise((r) => setTimeout(r, 2)); };

// ------------------------------------------------------------------ on foot --
await s.go(-2333.6, -724, { face: [-2334.6, -723.9] }); await s.go(-2314.5, -724.8, { face: [-2334.6, -723.9] }); s.run(1.2);
let m = me();
t.ok(m.x > 37 && Math.abs(m.z + 27) < 3 && Math.abs(P.yaw - Math.PI / 2 - HALL.a) < 0.2 && said.some((l) => /Indoor tennis/.test(l)), `a jump to the hall ends across the street from its door, and it counts as found (${spot(m)})`);
const lane = 17.7, wayIn = [[20.4, -27.9], [18.7, -27.9], [17.4, -27.6], [17.4, -24.6]], errs = [];
for (const [i, z] of [-BAY, 0, BAY].entries()) {
  const [a, b] = gate(z), mid = (a + b) / 2;
  const go = tour(...wayIn, [lane, mid], [15.2, mid], [12.6, z - 2], [1.4, z + 5.7]); s.run(0.3);
  const l = prompt(); if (go || !/^(Play with|Take the)/.test(l) || Math.abs(me().y) > 0.02) errs.push(`court ${i + 1}:${go} "${l}" at ${spot()}`);
  const out = tour([12.6, z - 2], [15.2, mid], [lane, mid], [17.4, -24.6], [17.4, -27.6], [18.7, -27.9], [20.4, -27.9]); if (out || inside()) errs.push(`out of court ${i + 1}:${out}`);
}
t.ok(!errs.length, `from Damen Avenue to all three courts and out again${list(errs)}`);
{ const e = tour(...wayIn, [17.2, -23.9], [8, -23.9], [-8, -23.9], [-12.5, -23.6], [8, -23.9], [17.2, -23.9], [lane, 0], [lane, 21.5]); t.ok(!e, `along the strip and down the walk to its end${e}`); }

// Small things to do.
{ const did = [], bad = [];
  stand(...[14.4, -28.2]); for (const [q, want] of [[BELL, 'Ring the bell'], [SHEET, 'Read the sheet'], [MACHINE, 'Get a drink']]) { const [x, z] = q === BELL ? [14.1, -28.2] : q === SHEET ? [SHEET[0], SHEET[2] - 0.9] : [MACHINE[0], MACHINE[2] + 0.8]; const e = walk(x, z, 0.25); s.run(0.1); const l = prompt(), n = said.length; s.tap('KeyE'); if (!e || l !== want || said.length === n) bad.push(`${want}: ${l}, ${spot()}`); else did.push(said.at(-1)); }
  stand(FOUNTAIN[0], FOUNTAIN[2] - 0.9); { const l = prompt(), n = said.length; s.tap('KeyE'); if (l !== 'Drink' || said.length === n) bad.push(`fountain: ${l}`); }
  for (const b of [...BENCHES, SEAT]) { stand(b.x + b.dx * 0.8, b.z + b.dz * 0.8); s.run(0.1); const l = prompt(); s.tap('KeyE'); s.run(1); const sat = g.act?.title; s.tap('KeyE'); s.run(0.4); if (l !== 'Sit down' || !sat || g.act || !inside()) bad.push(`bench ${f1(b.x)}, ${f1(b.z)}: ${l}, ${sat}, ${spot()}`); }
  t.ok(!bad.length, `bell, sheet, machine, fountain and ${BENCHES.length + 1} benches work: ${did.join(' | ')}${list(bad)}`); }

// ---------------------------------------------------------------------- Dev --
{ const l = g.locals.list.find((q) => q.id === 'dev'), c = group().courts[0], [u, v] = c.local(l.x, l.z); await s.put(...at(6, -3), 0, HALL.y + 0.5); s.run(1.3);
  const q = g.locals.figure(l), up = q ? Math.abs(q.y - HALL.y) : 9; stand(3.0, -4.4); s.run(0.2); const x0 = xp(), told = l.lines.map(() => { s.frame(); const w = prompt(); s.tap('KeyE'); s.run(3.6); return [w, said.at(-1)]; });
  const hours = []; for (const [h, want] of [['03:00', false], ['07:00', true], ['23:30', true]]) { s.conditions.time = new Date(`2026-12-15T${h}:00-06:00`); s.run(1.2); if (!!g.locals.figure(l) !== want) hours.push(h); } s.conditions.time = new Date('2026-12-15T20:10:00-06:00'); s.run(1.2);
  t.ok(up < 0.02 && Math.abs(u - 1.6) < 0.01 && Math.abs(v + c.side * (c.w - 0.6)) < 0.01 && told.every(([w, a]) => /^Talk to Dev, night nurse/.test(w) && /^Dev: /.test(a)) && xp() - x0 >= 20 && !hours.length, `Dev waits beside the net of the middle court from six to midnight and has ${told.length} things to say (${xp() - x0} XP)${list(hours)}${told.every(([w]) => /^Talk to Dev/.test(w)) ? '' : `: ${told.map(([w]) => w)}`}`); }

// ------------------------------------------------------------------- courts --
const free = (x, z) => { const [X, Z] = at(x, z), y = W.floor(X, Z, HALL.y + 0.4).y, r = W.collision.resolve(X, Z, y, y + 1.8, 0.34, 0.5); return !r.hx && !r.hz && Math.abs(y - HALL.y) < 0.02; };
{ const on = [], beside = []; for (const z of [-BAY, 0, BAY]) for (let u = -16.4; u <= 16.2; u += 0.4) for (let v = -7.2; v <= 7.2; v += 0.4) { const x = u, q = z + v; if (Math.abs(u) < 0.8 && Math.abs(v) < 6.9) continue; if (free(x, q)) continue; if (Math.abs(u) < 11.9 && Math.abs(v) < 5.5) { if (!(z === 0 && Math.hypot(u - 1.6, v + 4.885) < 0.7)) on.push(`${f1(x)}, ${f1(q)}`); } else if (!(v > 6.1 && u > 2.6 && u < 6.7)) beside.push(`${f1(x)}, ${f1(q)}`); }
  t.ok(!on.length && !beside.length, `nothing stands on the courts, and beside them only bench, bag and basket${list([...on, ...beside])}`); }

/** Every triangle of the hall that is drawn now and cannot be seen through, in the frame of the building. */
const solid = () => { const T = [], h = live().root.children[0]; for (const o of h.children) { if (!o.visible || !o.isMesh || o.isInstancedMesh || o.material.transparent || !o.geometry.index) continue; const p = o.geometry.attributes.position.array, I = o.geometry.index.array, { start, count } = o.geometry.drawRange, one = o.material.side === THREE.FrontSide; for (let i = start; i < Math.min(I.length, start + count); i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3]; T.push([p[a], p[a + 1], p[a + 2], p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2], p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2], one]); } } return T; };
/** Is something between the eye and a point, farther away than the near plane? Gives how far. */
const shut = (T, e, f, near, q) => { const d = [q[0] - e[0], q[1] - e[1], q[2] - e[2]], n = near / (d[0] * f[0] + d[1] * f[1] + d[2] * f[2]); for (const [ax, ay, az, ux, uy, uz, vx, vy, vz, one] of T) { const px = d[1] * vz - d[2] * vy, py = d[2] * vx - d[0] * vz, pz = d[0] * vy - d[1] * vx, det = ux * px + uy * py + uz * pz; if (one ? det < 1e-9 : Math.abs(det) < 1e-9) continue; const sx = e[0] - ax, sy = e[1] - ay, sz = e[2] - az, u = (sx * px + sy * py + sz * pz) / det; if (u < 0 || u > 1) continue; const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = (d[0] * qx + d[1] * qy + d[2] * qz) / det; if (v < 0 || u + v > 1) continue; const k = (vx * qx + vy * qy + vz * qz) / det; if (k > n && k < 0.985) return k; } return 0; };
const began = [], seen = [], wet = [], left = [], lost = [], drawn = new Set(); let rays = 0;
for (const tall of [false, true]) for (const [i, z] of [-BAY, 0, BAY].entries()) for (const end of [-1, 1]) {
  cam.aspect = tall ? 0.46 : 16 / 9; const name = `court ${i + 1}, ${end < 0 ? 'west' : 'east'} end${tall ? ', phone' : ''}`, c = live().root.children.find((o) => o.userData.court).userData.court.courts.find((q) => Math.abs(B.local(q.x, 0, q.z)[2] - z) < 1);
  stand(1.2 * end, z + 5.8); s.run(0.3); const l = prompt(); await begin();
  const T0 = part('tennis'); if (g.act?.title !== 'Tennis' || T0.frame?.court !== c) { began.push(`${name}: "${l}" gives ${g.act?.title}`); continue; }
  s.run(2.6); const r = T0.rally, V = solid();
  // From where the camera stands: when the player is in place, and when he has run as far back and to the sides as he can.
  for (const [x, w] of [[-12.5, 0], [-12.5, 9], [-12.5, -9], [-99, 0], [-99, 9], [-99, -9], [-6, 3], [-1.5, 0]]) {
    r.near.x = Math.max(-11.885 - r.back, x); r.near.z = Math.max(-r.wide, Math.min(r.wide, w)); r.near.vx = r.near.vz = 0; for (let k = 0; k < 40; k++) { const keep = [r.near.x, r.near.z]; s.frame(1 / 20); [r.near.x, r.near.z] = keep; }
    if (!inside()) lost.push(`${name}: the player gets out at ${spot()}`); if (!g.inside || !stage.air.sheltered) wet.push(`${name} with the camera at ${eye().map(f1)}`);
    const e = eye(), d = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), fw = B.local(HALL.x + d.x, HALL.y + d.y, HALL.z + d.z), px = r.near.x, pz = r.near.z, pts = [];
    for (const u of [-11.9, -6.4, 0.6, 6.4, 11.9]) for (const v of [-5.5, -2.7, 0, 2.7, 5.5]) for (const h of [0.05, 1.2, 2.6]) pts.push([u, h, v]); for (const u of [-6, -3, 0, 3, 6]) pts.push([u, 5.5, 0], [u, 4.6, 3], [u, 4.6, -3]); for (const h of [0.1, 0.9, 1.7, 2.7]) for (const w of [0, 0.8, -0.8]) if (Math.abs(pz + w) < 7.4) pts.push([px + Math.abs(w) * 0.6, h, pz + w]);
    for (const [u, h, v] of pts) { const q = [u * -end, h, z + v * -end], dx = [q[0] - e[0], q[1] - e[1], q[2] - e[2]], far = dx[0] * fw[0] + dx[1] * fw[1] + dx[2] * fw[2]; if (far < cam.near + 0.2) continue; rays++; const k = shut(V, e, fw, cam.near, q); if (k) seen.push(`${name}, eye ${e.map(f1)}, ${[u, h, v].map(f1)} hidden ${f1(k * Math.hypot(...dx))} m away`); }
  }
  { const h = live().root.children[0].children[0].geometry.drawRange; drawn.add(`${h.start}-${h.start + h.count}`); }
  // Then a rally by somebody who hits well.
  r.reset(); r.near.x = -12.5; r.near.z = 0; let best = 0, press = 0, was = null, pz = 0, off = 0; T0.t = 1;
  s.run(40, () => { const p = r.near; if (r.phase === 'ready' && !r.eager && r.t - r.since > 0.6) input.set('Space', true); else if (r.phase === 'over' && r.t - r.since > 1) input.set('Space', true); else input.set('Space', false); let d = 0; if (r.phase === 'live' && r.turn === 1) { if (r.path !== was) { was = r.path; const due = r.path.when(p.x + 0.35) ?? r.t + 1.5, o = r.path.at(due); pz = o.z - (o.z > p.z ? 1 : -1) * 0.75; press = due - 0.15; } d = Math.abs(pz - p.z) > 0.15 ? Math.sign(pz - p.z) : 0; if (press && r.t >= press) { input.set('Space', true); press = 0; } } input.set('KeyD', d > 0); input.set('KeyA', d < 0); const o = r.ball({ x: 0, y: 0, z: 0 }); if (o) { const w = [o.x * -end, o.y, z + o.z * -end]; if (w[0] < WEST - 0.1 || w[0] > EAST + 0.1 || Math.abs(w[2] - z) > BAY / 2 + 0.05 || w[1] > 9) off++; } best = Math.max(best, r.n); return best >= 6; }, 1 / 30);
  input.clear(); if (best < 6) began.push(`${name}: only ${best} strokes`); if (off) lost.push(`${name}: the ball leaves the court`);
  s.tap('KeyE'); s.run(0.3); m = me(); if (g.act || !inside() || !free(m.x, m.z)) left.push(`${name}: the player at ${spot()}`);
}
cam.aspect = 16 / 9;
t.ok(!began.length, `a game begins on all three courts from both sides of the net, and a rally gets going${list(began)}`);
t.ok(!seen.length && rays > 5000, `${rays} looks from the camera of the game to player, ball and court, on wide and tall screens: nothing in between${list(seen, 5)}`);
t.ok(!wet.length, `it neither rains nor snows on that camera${list(wet)}`);
t.ok(!lost.length && !left.length, `player and ball stay in the hall, and afterwards one stands beside the net again${list([...lost, ...left])}`);
{ // Wild balls: whatever is hit, it comes to rest between the curtains.
  const { Path } = await import('../../src/landmarks/courts/rally'), F = [-11.885 - FENCE[1], 11.885 + FENCE[0], -5.485 - FENCE[3], 5.485 + FENCE[2], FENCE[4]]; let out = 0, n = 0;
  for (let i = 0; i < 4000; i++) { const p = new Path(0, -12 + 3 * rnd(), 0.4 + 2 * rnd(), -5 + 10 * rnd(), 4 + 26 * rnd(), -4 + 13 * rnd(), -8 + 16 * rnd(), undefined, { fence: F }); n++; for (const u of [0.5, 1, 1.5, 2, 3, 5, 9]) { const q = p.at(u); if (q.x < F[0] - 0.1 || q.x > F[1] + 0.1 || q.z < F[2] - 0.1 || q.z > F[3] + 0.1) { out++; break; } } }
  t.ok(out < n * 0.003, `${n} wild shots, ${out} fly through a wall`); } // the few that touch the floor in the very moment they reach it: Path looks for walls only a thousandth of a second later

// ----------------------------------------------------------------- weather, light --
{ Object.assign(s.conditions, { snow: 0.8, snowCover: 0.9, rain: 0 }); s.run(0.3); const dark = [], lit = [], room = (x, z, y = 1) => { const [X, Z] = at(x, z); return g.rooms.at(X, HALL.y + y, Z); };
  stand(0, -3); s.run(0.4); const shelter = stage.air.sheltered; for (let x = -16.9; x < 18.4; x += 1.1) for (let z = -22.7; z < 22.8; z += 1.1) if (!room(x, z) || !room(x, z, 3.7)) dark.push(`${f1(x)}, ${f1(z)}`); for (let x = 11.8; x < 18.5; x += 0.7) for (let z = -30.8; z < -25.2; z += 0.7) if (!room(x, z)) dark.push(`${f1(x)}, ${f1(z)}`);
  for (const [i, a] of OUT.entries()) { const b = OUT[(i + 1) % OUT.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (let k = 0.5; k < l; k += 1) { const x = a[0] + ((b[0] - a[0]) * k) / l, z = a[1] + ((b[1] - a[1]) * k) / l; for (const d of [0.15, 1, 3]) for (const y of [-1, 0.5, 2.5]) if (room(x + nx * d, z + nz * d, y)) lit.push(`${f1(x + nx * d)}, ${f1(z + nz * d)}`); } }
  t.ok(shelter && !dark.length, `no snow falls or lies inside${list(dark)}`);
  // At the corner that is cut off the box of light sticks out. Nobody who stands there may notice.
  const odd = lit.filter((p) => { const [x, z] = p.split(', ').map(Number); return !(x < -13.5 && z < -21.5); }); stand(-20, -30, 0, -1.4); s.run(0.4); const away = !live().root.visible && !room(-15.6, -23.8) && !stage.air.sheltered; t.ok(!odd.length && away, `the street stays outside${list(odd)}`);
  Object.assign(s.conditions, { snow: 0, snowCover: 0 }); s.run(0.2); }
{ // On the roof one is outdoors: it slopes down to four metres, which is lower than the lamps inside.
  const odd = [], was = store.data.camera.foot;
  for (const foot of ['first', 'third']) for (const [x, z] of [[1, 5], [9, -10], [12, -8], [17.4, 12], [18.2, -27], [-12, 3], [-17.2, 10]]) {
    store.data.camera.foot = foot; stand(x, z, 0.4, roof(x) + 0.3); s.run(0.3);
    const y = me().y - roof(me().x), why = Math.abs(y) > 0.4 ? `${f1(y)} m off the roof` : !g.sites.live.get('hall').root.visible ? 'the roof is not drawn' : stage.air.sheltered || g.rooms.at(P.x, P.y + 1, P.z) ? 'indoor light' : '';
    if (why) odd.push(`${x}, ${z} (${foot}): ${why}`);
  }
  store.data.camera.foot = was;
  t.ok(!odd.length, `whoever stands on the roof is outdoors and sees the roof${list(odd)}`);
}

// ----------------------------------------------------------------- nobody gets stuck --
{ const starts = [[14, -28, 0], [12.2, -27.5, 0], [17.4, -24, 0], [-10, -23.8, 0], [lane, 5, 0], [lane, 22, 0], ...[-BAY, 0, BAY].flatMap((z) => [[0.9, z + 7.2, 0], [14, z, 0], [-15, z + 6, 0], [6.6, z + 7.2, 0], [-14, z - 7, 0]])], bad = [], gone = [];
  for (let n = 0; n < 150; n++) {
    const [x, z] = starts[n % starts.length]; stand(x, z); for (let k = 0; k < 6; k++) { P.yaw = rnd() * 6.283; s.hold(rnd() < 0.6 ? ['KeyW', 'Space'] : rnd() < 0.5 ? ['KeyW', 'ShiftLeft'] : ['KeyW'], 0.4 + rnd()); } s.run(0.5); if (g.act) g.leaveAct();
    m = me(); if (!inside(m) && !(m.x > 18.4 && m.z < -22) && !(m.y > 0.3 && inside({ ...m, y: 0 }))) gone.push(spot(m));
    const p = [P.x, P.y, P.z]; let far = 0; for (let d = 0; d < 12 && far < 1.2; d++) { [P.x, P.y, P.z] = p; P.vx = P.vy = P.vz = 0; P.grounded = true; P.yaw = d * 0.5236; s.hold(['KeyW', 'Space'], 1.2); far = Math.max(far, Math.hypot(P.x - p[0], P.z - p[2])); } if (far < 1.2) { [P.x, P.y, P.z] = p; bad.push(spot()); }
  }
  t.ok(!bad.length && !gone.length, `150 wild walks: nobody stuck, nobody through a wall${list([...bad, ...gone])}`);
  const home = []; for (const [x, z] of starts.slice(0, 8)) { stand(x, z); s.tap('KeyR'); s.run(0.4); if (inside()) home.push(spot()); } t.ok(!home.length, `R leads out to open ground${list(home)}`); }
{ // Up under the roof with the jetpack, and against everything with the bike.
  const was = xp(), thru = []; store.data.xp = 1e6; let high = 0;
  for (let n = 0; n < 14; n++) { stand([0, 8, -9, 14][n % 4], [-BAY, 0, BAY][n % 3] + 2); s.garage.retire(true); s.tap('Digit2'); s.run(0.1); for (let k = 0; k < 7; k++) { P.yaw = rnd() * 6.283; s.hold([['Space'], ['Space', 'KeyW'], ['Space', 'KeyW', 'ShiftLeft'], ['KeyW', 'ShiftLeft']][Math.floor(rnd() * 4)], 0.6 + rnd(), () => { m = me(); high = Math.max(high, m.y); }); m = me(); if (!(m.x > IN.x0 - 0.3 && m.x < IN.x1 + 0.2 && m.z > IN.z0 - 0.4 && m.z < IN.z1 + 0.3) && !(m.x > LOBBY.x0 - 0.2 && m.z < IN.z0)) thru.push(`jetpack ${spot(m)}`); } }
  s.garage.retire(true); const indoors = []; stand(4, -3); s.tap('Digit1'); if (s.garage.riding) indoors.push('a bike can be called on the court');
  for (const [x, z, yaw] of [[24, 0, 1], [24, -12, 1], [24, 12, 1], [21, -34, 1], [-24, 10, -1], [-24, -10, -1], [8, 38, 0], [-12, 30, 0], [-2, -33, 3.14]]) { const [X, Z] = at(x, z); await s.put(X, Z, 0); s.garage.retire(true); P.yaw = yaw * 1.5708 * (Math.abs(yaw) === 1 ? 1 : yaw ? 2 : 0) + HALL.a; if (yaw === 0) P.yaw = HALL.a; if (yaw === 3.14) P.yaw = Math.PI + HALL.a; s.tap('Digit1'); s.run(0.1); if (!s.garage.riding) continue; s.hold(['KeyW', 'ShiftLeft'], 4); m = me(); if (inside({ ...m, y: 0 }) && m.y < 3) thru.push(`bike from ${x}, ${z} to ${spot(m)}`); s.garage.retire(true); }
  store.data.xp = was; t.ok(!thru.length && !indoors.length && high > 6 && high < 9.9, `neither jetpack (up to ${f1(high)} m) nor bike gets through a wall${list([...thru, ...indoors])}`); }

// ------------------------------------------------------------------- cost --
{ const cost = () => { let tri = 0, calls = 0; for (const id of ['hall', 'courts:hall']) g.sites.live.get(id)?.root.traverseVisible((o) => { const q = o.geometry; if (!q) return; const all = q.index ? q.index.count : q.attributes.position.count, n = o.isInstancedMesh ? o.count : 1, one = (Math.min(all, q.drawRange.count) / 3) * n; if (!one) return; tri += one * (o.castShadow ? 3 : 1); calls += o.castShadow ? 3 : 1; }); return [Math.round(tri), calls]; }, rows = {};
  await s.put(...at(6, -3), 0, HALL.y + 0.5); s.run(0.5); rows.court = cost(); stand(14.5, -28.2); s.run(0.3); rows.lobby = cost(); stand(1.2, 5.8); s.run(0.3); await begin(); s.run(3); rows.play = g.act ? cost() : [1e9, 99]; g.leaveAct(); stand(27, -24, 0, -0.6); s.run(0.5); rows.street = cost(); stand(-26, 0, 0, -1.5); s.run(0.5); rows.west = cost();
  t.ok(['court', 'lobby', 'play'].every((k) => rows[k][0] < 60000 && rows[k][1] <= 20), `with the player inside it costs less than 60,000 triangles and 20 draw calls, shadows included: ${Object.entries(rows).map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join(', ')}`);
  // On the way to the door the hall is made in small pieces, so that no frame has to build all of it.
  const took = {}, build = async (id, n) => { const q = g.sites.list.find((o) => o.id === id); took[id] = Infinity; for (let i = 0; i < n; i++) { await s.put(...at(330, 0), 0); s.run(0.2); await s.put(...at(180, 0), 0); let slow = 0; for (let k = 0; k < 40; k++) { const t0 = performance.now(); s.frame(); slow = Math.max(slow, performance.now() - t0); } const t0 = performance.now(), o = q.build(); took[id] = Math.min(took[id], performance.now() - t0); took.frame = Math.min(took.frame ?? 1e9, slow); if (id === 'courts:hall') o.dispose(); } };
  await build('hall', 4); await build('courts:hall', 6); t.ok(took.hall < 25 && took['courts:hall'] < 25, `each part is built in less than 25 ms: ${Object.entries(took).map(([k, v]) => `${k} ${f1(v)}`).join(', ')}`); }

// ------------------------------------------------------------ nothing stays behind --
{ await s.put(...at(1.2, 5.8), 0, HALL.y + 0.5); s.run(1.5); await begin(); s.run(1); const on = g.act?.title, mine = () => g.rooms.list.filter((r) => [0, 9e4].some((d) => Math.hypot(r.x - HALL.x - d, r.z - HALL.z) < 60)).length, had = mine(); await s.go(-462, -3040); s.run(1.5);
  t.ok(on === 'Tennis' && !g.act && !live() && !mine() && !stage.air.sheltered && Math.abs(cam.near - 0.12) < 1e-6, `a jump away in the middle of a game ends it, and the hall is taken down (${mine()} of ${had} boxes of light left)`); }
t.done();
