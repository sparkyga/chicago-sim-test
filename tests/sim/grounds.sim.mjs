// What stands around the tennis and pickleball courts. One gets in through every gate and up both stairs to the net, with the keys, and out again; nobody is
// shut in anywhere; nothing stands on a court or beside the regulars; the ball turns round where the fence is; and nobody goes over the edge of a roof by accident.
import { boot, dice, suite } from './boot.mjs';
import { withCourts } from '../../src/landmarks/courts/data';
import { BALLPARK, CLARK, DIVERSEY, UP, WAVELAND } from '../../src/landmarks/courts/grounds/plan';
import { HOSTS } from '../../src/landmarks/courts/hosts';
import { postAt } from '../../src/landmarks/courts/look';
import { ARRIVE, placeOf } from '../../src/landmarks/courts/places';
import { Path } from '../../src/landmarks/courts/rally';

const t = suite('grounds'), s = await boot({ radius: 220, settings: { life: 0 } }), { game: g, player: P, world: W, input } = s, rnd = dice(Number(process.env.SIM_SEED ?? 11));
let G; withCourts((q) => { G = q; });
const near = (x, z) => G.reduce((a, b) => (Math.hypot(a.x - x, a.z - z) < Math.hypot(b.x - x, b.z - z) ? a : b)), list = (a) => (a.length ? `: ${a.slice(0, 10).join('; ')}${a.length > 10 ? ` and ${a.length - 10} more` : ''}` : '');
/** From the frame of a yard into the world. */
const out = (y, u, v) => { const c = Math.cos(y.a), i = Math.sin(y.a); return [y.x + u * c + v * i, y.z - u * i + v * c]; };
const stand = (x, z, high, yaw = P.yaw) => { Object.assign(P, { x, z, y: W.floor(x, z, high + 1).y, vx: 0, vy: 0, vz: 0, yaw, grounded: true }); P.eyeY = P.y + 1.66; };
/** Walk along some points with the keys. Gives the first one that was not reached, or null. */
const walk = (points, run) => {
  let bad = null;
  input.set('KeyW', true); if (run) input.set('ShiftLeft', true);
  for (const [x, z] of points) { let d = 9; s.run(20, () => { s.face(x, z); d = Math.hypot(P.x - x, P.z - z); return d < (run ? 0.6 : 0.3); }, 1 / 60); if (d > (run ? 0.6 : 0.3)) { bad = `(${x.toFixed(1)}, ${z.toFixed(1)}), stands at (${P.x.toFixed(1)}, ${P.y.toFixed(1)}, ${P.z.toFixed(1)})`; break; } }
  input.clear(); s.run(0.2);
  return bad;
};
const label = () => g.prompts.current?.label ?? '';

// ------------------------------------------------------------------- ways in and out --
/** Somewhere outside, then through the gate to a net. In the frame of the yard. */
const WAYS = [
  ['Waveland, west gate', WAVELAND, [[-15.2, -43], [-14.82, -39.2], [-14.82, -36], [-14.4, -6], [-1.1, -6.2]], 'Play with Irene'],
  ['Waveland, east gate and through the middle', WAVELAND, [[-26.8, 44], [-26.79, 39.4], [-26.79, 36.6], [-20.2, 36.45], [-16.6, 36.45], [-15.5, 9.2], [-3.6, 8.9], [0.8, 6.9]], 'Play with Irene'],
  ['Waveland, second west gate', WAVELAND, [[-19.95, -40], [-19.95, -36], [-22, -20], [-36, -21.6]], ''],
  ['Waveland, south gate', WAVELAND, [[-57.5, -35.4], [-52.5, -35.4], [-37.4, -35.7]], ''],
  ['Diversey, from the path in the south', DIVERSEY[0], [[19.2, 28], [19.2, 7.3], [15, 7.3], [1, 6.9]], 'Play with Oskar'],
  ['Diversey, second gate in the south', DIVERSEY[0], [[19.2, -21.95], [15.4, -21.95], [0.9, -21.9]], ''],
  ['Diversey, from the path in the north', DIVERSEY[0], [[-19.4, 12], [-19.4, -7.2], [-15.2, -7.2], [-0.8, -7.1]], 'Play with Oskar'],
  ['Diversey, north yard from the west', DIVERSEY[1], [[-38.3, 14], [-38.31, 8.4], [-37.4, 7.6]], ''],
  ['Diversey, north yard from the south', DIVERSEY[1], [[-19.4, -6.05], [-23.4, -6.05], [-37.6, -6]], ''],
  ['Diversey, south yard', DIVERSEY[2], [[19.2, 7.02], [23.4, 7.02], [37.6, 6.9]], ''],
  ['Diversey, south yard, second gate', DIVERSEY[2], [[19.2, -22.05], [23.4, -22.05], [37.4, -22]], ''],
  ['Hamlin Park, from the sidewalk', { x: -2514.07, z: -1807.77, a: 0.0153 }, [[-20, 6.05], [-14.6, 6.05], [-13.6, 0.9]], ''],
  ['Hamlin Park, from the park', { x: -2514.07, z: -1807.77, a: 0.0153 }, [[20, 3.45], [14.8, 3.45], [13.9, 0.9]], ''],
];
/** The stairs: up from the street, over the wall, to the net. */
const at = (y, r, d, o) => { const l = Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]), du = (r.b[0] - r.a[0]) / l, dv = (r.b[1] - r.a[1]) / l; return [r.a[0] + du * d + dv * (o + 0.2), r.a[1] + dv * d - du * (o + 0.2)]; };
WAYS.push(['the roof at Clark and Germania', CLARK, [at(CLARK, UP.clark, 31, 1.1), at(CLARK, UP.clark, 27.6, 1.05), at(CLARK, UP.clark, 20.4, 1.05), at(CLARK, UP.clark, 20.4, -2.2), [-0.8, -6.9]], 'Play with Etta']);
WAYS.push(['the roof by the ballpark', BALLPARK, [at(BALLPARK, UP.ballpark, -11.4, 1.5), at(BALLPARK, UP.ballpark, -9.6, 0.94), at(BALLPARK, UP.ballpark, -4.2, 0.94), at(BALLPARK, UP.ballpark, 2.5, 0.94), at(BALLPARK, UP.ballpark, 2.5, -2), [9, 4], [0.9, 3.9]], 'Take a paddle']);
const lost = [];
let ways = 0;
for (const [name, y, points, want] of WAYS) {
  const W1 = points.map(([u, v]) => out(y, u, v)), roof = y === CLARK || y === BALLPARK;
  await s.put(...W1[0], 0); s.run(0.4);
  const y0 = P.y;
  ways++;
  let bad = walk(W1);
  if (bad) { lost.push(`${name}, in: ${bad}`); continue; }
  if (roof && P.y < y0 + 3) { lost.push(`${name}: still at ${P.y.toFixed(1)}`); continue; }
  s.run(0.3);
  if (want && !label().startsWith(want)) lost.push(`${name}: "${label()}" at the net`);
  bad = walk([...W1].reverse());
  if (bad) lost.push(`${name}, out: ${bad}`); else if (Math.abs(P.y - y0) > 0.3) lost.push(`${name}: out at ${P.y.toFixed(1)}, not ${y0.toFixed(1)}`);
}
t.ok(!lost.length, `${ways} ways lead through gates and up stairs to a net and back${list(lost)}`);
{ // The same at a run, where a foot stays in the air on a stair.
  const quick = [];
  for (const [name, y, points] of WAYS.slice(-2)) { const W1 = points.map(([u, v]) => out(y, u, v)); await s.put(...W1[0], 0); s.run(0.4); const y0 = P.y, bad = walk(W1, true) ?? walk([...W1].reverse(), true); if (bad || Math.abs(P.y - y0) > 0.3) quick.push(`${name}: ${bad ?? P.y.toFixed(1)}`); }
  t.ok(!quick.length, `both stairs can be run up and down${list(quick)}`);
}

// ------------------------------------------------------------------- nobody shut in --
/** Every free spot in a box, D metres apart, that cannot be reached on foot from `from`. */
const pockets = (box, from, y0, inside, D = 0.5) => {
  const n = Math.ceil((box[1] - box[0]) / D), m = Math.ceil((box[3] - box[2]) / D), seen = new Set(), at_ = new Uint8Array(n * m), spot = (i, j) => [box[0] + i * D, box[2] + j * D], level = (q, h) => q * 64 + Math.round((h - y0 + 20) / 1.2);
  const high = (x, z, y) => { const f = W.floor(x, z, y + 0.55).y, r = W.collision.resolve(x, z, f, f + 1.8, 0.34, 0.5); return r.hx || r.hz || W.slab(x, z, f + 0.55, f + 1.7) ? NaN : f; };
  const start = [Math.round((from[0] - box[0]) / D), Math.round((from[1] - box[2]) / D)], h0 = high(...spot(...start), y0), todo = [[...start, h0]];
  seen.add(level(start[0] * m + start[1], h0));
  while (todo.length) { const [i, j, y] = todo.pop(); at_[i * m + j] = 1; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= n || v >= m) continue; const h = high(...spot(u, v), y), k = level(u * m + v, h); if (Number.isNaN(h) || Math.abs(h - y) > 0.6 || seen.has(k)) continue; seen.add(k); todo.push([u, v, h]); } }
  const lone = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const [x, z] = spot(i, j), y = inside(x, z); if (y === null || at_[i * m + j]) continue; if (!Number.isNaN(high(x, z, y))) lone.push(`(${x.toFixed(1)}, ${z.toFixed(1)})`); }
  return { lone, seen: seen.size };
};
const shut = [];
let cells = 0;
for (const [name, y, x, z, r, from] of [['Waveland', WAVELAND, 600, -3362, 62, [-14.82, -40]], ['Diversey', DIVERSEY[0], 1410, -1570, 74, [19.2, 30]]]) {
  await s.put(x, z, 0); s.run(0.4);
  const q = near(x, z), start = out(y, ...from), R = pockets([x - r, x + r, z - r, z + r], start, W.surface(...start).y, (X, Z) => { const c = q.courts.find((k) => !k.off(X, Z)); return c ? c.at(X, Z) : null; });
  cells += R.seen; shut.push(...R.lone.map((p) => `${name} ${p}`));
}
/** Inside a railing, at least d metres from it. */
const within = (y, x, z, d) => { const R = y.runs.map((r) => out(y, ...r.a)); let c = false, m = Infinity; R.forEach((p, i) => { const q = R[(i + 1) % R.length], ex = q[0] - p[0], ez = q[1] - p[1], k = Math.max(0, Math.min(1, ((x - p[0]) * ex + (z - p[1]) * ez) / (ex * ex + ez * ez))); m = Math.min(m, Math.hypot(p[0] + ex * k - x, p[1] + ez * k - z)); if (p[1] > z !== q[1] > z && x < (ex * (z - p[1])) / ez + p[0]) c = !c; }); return c && m > d; };
for (const [name, y, side, d] of [['Clark', CLARK, UP.clark, 31], ['ballpark', BALLPARK, UP.ballpark, -11.4]]) {
  await s.put(y.x, y.z, 0, 30); s.run(0.4);
  const top = near(y.x, y.z).courts.find((k) => Math.hypot(k.x - y.x, k.z - y.z) < 3).y(0, 0), R = y.roof.map(([u, v]) => out(y, u, v)), X = R.map((p) => p[0]), Z = R.map((p) => p[1]), start = out(y, ...at(y, side, d, 1.4)), q = pockets([Math.min(...X) - 3, Math.max(...X) + 3, Math.min(...Z) - 3, Math.max(...Z) + 4], start, W.surface(...start).y, (x, z) => (within(y, x, z, 0.4) ? top : null), 0.25);
  cells += q.seen; shut.push(...q.lone.map((p) => `${name} ${p}`));
}
t.ok(!shut.length && cells > 40000, `nobody can be shut in: ${cells} spots hang together with the street${list(shut)}`);

// ------------------------------------------------------------- courts, regulars, balls --
const things = [], tight = [], off = [], boxes = [], silent = [];
let courts = 0, rays = 0;
const free = (x, z, y, r) => { const q = W.collision.resolve(x, z, y, y + 1.8, r, 0.25); return !q.hx && !q.hz; };
for (const [x, z] of [[600.3, -3361.8], [1410.7, -1563.1], [-2514.1, -1807.8], [1558.2, 1092.5], [-694.8, -3136.7], [-824.9, 1252.1], [-941, 759]]) {
  const q = near(x, z), place = placeOf(q), main = q.courts.find((c) => HOSTS.some((h) => Math.hypot(c.x - h.x, c.z - h.z) < 12)) ?? q.courts[0], host = HOSTS.find((h) => Math.hypot(main.x - h.x, main.z - h.z) < 12);
  if (host) for (const l of g.locals.list) if (l.id === host.id) l.hours = undefined;
  await s.put(main.x, main.z, 0, main.y(0, 0) + 1); s.run(1.4);
  for (const c of q.courts) {
    courts++;
    const e = postAt(c);
    for (let u = 0.6 - c.l; u < c.l; u += 1.2) for (let v = 0.5 - c.w; v < c.w; v += 1.1) { const [X, Z] = c.world(u, v), own = Math.abs(u) < 0.9 || (c === main && Math.hypot(u - 1.6, v + c.side * (c.w - 0.6)) < 0.9); if (!own && !free(X, Z, c.at(X, Z), 0.34)) things.push(`${q.id} at (${X.toFixed(1)}, ${Z.toFixed(1)})`); }
    // The boxes of the map builder must not come back.
    for (const k of W.chunks.values()) if (k.props && c.x > k.x0 - 40 && c.x < k.x0 + 296 && c.z > k.z0 - 40 && c.z < k.z0 + 296 && c.y(0, 0) > 9) { const p = k.props.geometry.attributes.position, I = k.props.geometry.index; for (let i = 0; i < I.count; i++) { const n = I.getX(i); if (p.getY(n) > c.y(0, 0) + 0.3 && !c.off(p.getX(n) + k.x0, p.getZ(n) + k.z0)) { boxes.push(`court ${c.id}`); break; } } }
    // The numbers for the ball against what stops a walker, along nine lines to every side.
    const at_ = c === main ? place : place.at?.(c), F = at_?.fence;
    if (!F) { if (place.fence) off.push(`court ${c.id} has no fence`); continue; }
    const segs = W.collision.segs.near(c.x, c.z, 75, []).filter((k) => k.y1 - k.y0 > 2.55 && k.y1 > c.y(0, 0) + 1.5); // not the nets, and not the wings of open gates
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b], i) => { for (let w = -4; w <= 4; w++) {
      const o = (w / 4) * (a ? c.w : c.l) * 0.9, [X, Z] = c.world(a ? 0 : o, a ? o : 0), [dx, dz] = c.dir(a, b); let d = Infinity;
      for (const k of segs) { const ex = k.bx - k.ax, ez = k.bz - k.az, m = dx * ez - dz * ex; if (Math.abs(m) < 0.3 * Math.hypot(ex, ez)) continue; const h = ((k.ax - X) * ez - (k.az - Z) * ex) / m, l = ((k.ax - X) * dz - (k.az - Z) * dx) / m; if (h > 0 && h < d && l >= 0 && l <= 1) d = h; }
      const is = d - (a ? c.l : c.w); rays++;
      if (Math.abs(is - F[i]) > 0.1 && !(is > F[i])) off.push(`court ${c.id}, side ${i}: drawn at ${is.toFixed(2)}, number ${F[i].toFixed(2)}`); else if (is > F[i] + 0.1 && !gated(q, c, X + dx * (F[i] + (a ? c.l : c.w)), Z + dz * (F[i] + (a ? c.l : c.w)))) off.push(`court ${c.id}, side ${i}: drawn at ${is.toFixed(2)}, number ${F[i].toFixed(2)}`);
    } });
    if (at_.edge && at_.edge.some((v, i) => v < F[i])) off.push(`court ${c.id}: edge ${at_.edge.map((v) => v.toFixed(2))} beside fence ${F.map((v) => v.toFixed(2))}`);
  }
  // Room around the regular, the net post beside them and the racket on the other one.
  const e = postAt(main), v0 = -main.side * (main.w - 0.6), spots = [[1.6, v0, 'the regular'], [0, -main.side * e, 'the net post'], [0, main.side * e, 'the racket']];
  if (q.id !== 5 && (host || main.kind === 3 && q.courts.length === 1)) for (const [u, v, what] of spots) for (const r of [0.6, 1, 1.4]) // the basket at Hamlin Park belongs to the treasure hunt
    for (let k = 0; k < 16; k++) { const a = u + r * Math.cos(k * 0.3927), b = v + r * Math.sin(k * 0.3927), [X, Z] = main.world(a, b); if (Math.abs(a) < 0.2 && Math.abs(b) < e + 0.2) continue; if (Math.hypot(a - 1.6, b - v0) < 0.5) continue; if (!free(X, Z, main.at(X, Z), 0.1)) tight.push(`${q.id}: something ${r} m from ${what}`); }
  for (const side of [1, -1]) { stand(...main.world(1.1 * side, main.side * (e + 0.3)), main.y(0, 0)); s.run(0.4); const l = label(); if (!(host ? l === `Play with ${host.name}` : /Take/.test(l))) silent.push(`${q.id}: "${l}"`); }
}
/** Does an opening lie at this spot, or is it the way up to a roof? */
function gated(q, c, x, z) { return [WAVELAND, ...DIVERSEY, CLARK, BALLPARK].some((y) => y.runs.some((r) => (r.gates ?? []).some(([f, e]) => { const l = Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]), p = (d) => out(y, r.a[0] + ((r.b[0] - r.a[0]) * d) / l, r.a[1] + ((r.b[1] - r.a[1]) * d) / l), [a, b] = [p(f - 0.1), p(e + 0.1)]; return Math.hypot(a[0] - x, a[1] - z) + Math.hypot(b[0] - x, b[1] - z) < Math.hypot(a[0] - b[0], a[1] - b[1]) + 0.1; }))) || (q.id === 5 && [[-1, 5.2, 6.9], [1, 2.6, 4.3]].some(([k, f, e]) => { const [u, v] = [(x + 2514.07) * Math.cos(0.0153) - (z + 1807.77) * Math.sin(0.0153), (x + 2514.07) * Math.sin(0.0153) + (z + 1807.77) * Math.cos(0.0153)]; return Math.abs(u - k * 17.15) < 0.3 && v > f - 0.2 && v < e + 0.2; })); }
t.ok(!things.length, `nothing stands on ${courts} courts${list(things)}`);
t.ok(!boxes.length, `no boxes on the two roofs where people play${list(boxes)}`);
t.ok(!tight.length, `a metre and a half around regulars, net posts and rackets is free${list(tight)}`);
t.ok(!silent.length, `at the net one is asked to play, from both sides${list(silent)}`);
t.ok(!off.length && rays >= 900, `what stops a ball stands where it stops a walker, within 10 cm along ${rays} lines${list(off)}`);
{
  const p = placeOf(near(1558.2, 1092.5)), A = { fence: [-11.88 - p.fence[1], 11.88 + p.fence[0], -5.49 - p.fence[3], 5.49 + p.fence[2], p.fence[4]], edge: [-11.88 - p.edge[1], 11.88 + p.edge[0], -5.49 - p.edge[3], 5.49 + p.edge[2]] };
  const low = new Path(0, 0, 1.2, 0, 26, 0.5, 0, undefined, A), high = new Path(0, 0, 1.2, 0, 22, 9, 0, undefined, A);
  t.ok(!low.gone && low.legs.some((l) => l.why === 'fence') && high.gone, 'on the roof a low ball stays, a high one goes over the edge');
}

// ------------------------------------------------------------------- the edge of a roof --
const fell = [], held = [];
for (const [name, y, side] of [['Clark', CLARK, UP.clark], ['ballpark', BALLPARK, UP.ballpark]]) {
  const c = near(y.x, y.z).courts.find((k) => Math.hypot(k.x - y.x, k.z - y.z) < 3), top = c.y(0, 0) - 0.04, [f, e] = side.gates[0], home = () => { const [x, z] = out(y, 0.8, 2); stand(x, z, top); };
  await s.put(y.x, y.z, 0, top + 1); s.run(0.3);
  /** In the opening of the railing, on the way down. */
  const leaving = () => { const [a, b] = at(y, side, f, 0), [p, q] = at(y, side, e, 0), dx = P.x - y.x, dz = P.z - y.z, u = dx * Math.cos(y.a) - dz * Math.sin(y.a), v = dx * Math.sin(y.a) + dz * Math.cos(y.a), l = Math.hypot(p - a, q - b), o = ((u - a) * (q - b) - (v - b) * (p - a)) / l; return o > -0.9 && ((u - a) * (p - a) + (v - b) * (q - b)) / l > -0.6 && ((u - a) * (p - a) + (v - b) * (q - b)) / l < l + 0.6; };
  // Along every side, pressing against it: walking, running, jumping, and into the corners.
  let far = 0, sides = 0;
  y.runs.forEach((r, i) => {
    const l = Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]), n = [(r.b[1] - r.a[1]) / l, -(r.b[0] - r.a[0]) / l];
    for (const way of [0.35, -0.35, 1.1, -1.1]) for (const how of [['KeyW'], ['KeyW', 'ShiftLeft'], ['KeyW', 'ShiftLeft', 'Space']]) {
      const k = 0.1 + 0.8 * rnd(), [x, z] = out(y, r.a[0] + (r.b[0] - r.a[0]) * k - n[0] * 1.2, r.a[1] + (r.b[1] - r.a[1]) * k - n[1] * 1.2);
      if (W.floor(x, z, top + 1).y < top - 0.3) continue;
      stand(x, z, top); const [dx, dz] = [n[0] * Math.cos(y.a) + n[1] * Math.sin(y.a), -n[0] * Math.sin(y.a) + n[1] * Math.cos(y.a)]; P.yaw = Math.atan2(-dx, -dz) + way; sides++;
      s.hold(how, 3, () => { if (leaving()) return true; far = Math.min(far, P.y - top); if (P.y < top - 0.4) { fell.push(`${name}, side ${i}, ${how.join('+')} at (${P.x.toFixed(1)}, ${P.z.toFixed(1)})`); return true; } });
    }
  });
  // Anywhere, anyhow, for ten minutes.
  home();
  for (let k = 0; k < 400; k++) {
    P.yaw = rnd() * 6.2832; const how = ['KeyW', ...(rnd() < 0.5 ? ['ShiftLeft'] : []), ...(rnd() < 0.3 ? ['Space'] : []), ...(rnd() < 0.3 ? ['KeyD'] : [])];
    s.hold(how, 0.6 + rnd() * 1.8, () => { if (leaving()) { home(); return true; } if (P.y < top - 0.4) { fell.push(`${name}, anywhere, ${how.join('+')} at (${P.x.toFixed(1)}, ${P.z.toFixed(1)})`); home(); return true; } }, 1 / 30);
  }
  held.push(`${name} ${sides} times`);
  // On the stair, pressing to both sides on the way up and down: always on a step, never beside it.
  const line = WAYS.find((w) => w[1] === y)[2].map(([u, v]) => out(y, u, v)), foot = line[1], head = line[line.length - 3];
  for (const key of ['KeyA', 'KeyD']) for (const down of [false, true]) {
    const [a, b] = down ? [head, foot] : [foot, head]; stand(...a, down ? top + 0.7 : W.surface(...a).y); let odd = '';
    input.set('KeyW', true); input.set(key, true);
    s.run(14, () => { s.face(...b); const [u, v] = [P.x - y.x, P.z - y.z], V = u * Math.sin(y.a) + v * Math.cos(y.a), U = u * Math.cos(y.a) - v * Math.sin(y.a), r = side, l = Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]), o = ((U - r.a[0]) * (r.b[1] - r.a[1]) - (V - r.a[1]) * (r.b[0] - r.a[0])) / l - 0.2; if (o > (y === CLARK ? 2.05 : 1.7)) odd = `beside it at (${P.x.toFixed(1)}, ${P.y.toFixed(1)}, ${P.z.toFixed(1)})`; return odd || Math.hypot(P.x - b[0], P.z - b[1]) < 0.8; });
    input.clear();
    if (odd && P.y > W.surface(P.x, P.z).y + 0.8) fell.push(`stair ${name}, ${down ? 'down' : 'up'} with ${key}: ${odd}`);
  }
}
t.ok(!fell.length, `pressing, running and jumping against the railings never leads over the edge (${held.join(', ')}, then ten minutes anywhere)${list(fell)}`);

// ----------------------------------------------------------------- sitting down --
const hard = [];
let seats = 0;
for (const id of ['waveland', 'diversey', 'clark', 'ballpark', 'throop', 'throop-south']) {
  const q = g.sites.list.find((k) => k.id === `grounds:${id}`); await s.put(q.x, q.z, 0); s.run(1.2);
  for (const k of g.sites.live.get(q.id)?.seats ?? []) {
    seats++;
    let ok = '';
    for (let i = 0; i < 12 && ok !== 'yes'; i++) {
      const x = k.x + 0.85 * Math.cos(i * 0.5236), z = k.z + 0.85 * Math.sin(i * 0.5236); stand(x, z, k.y - 0.4);
      if (Math.abs(P.y - k.y) > 1.3 || !free(P.x, P.z, P.y, 0.34)) continue;
      s.run(0.1); if (label() !== (k.label ?? 'Sit down')) { ok ||= `"${label()}"`; continue; }
      const [a, b] = [P.x, P.z]; s.tap('KeyE'); s.run(0.4); const up = P.eyeY - P.y, on = g.act?.title === k.title && Math.hypot(P.x - k.x, P.z - k.z) < 0.01; s.tap('KeyE'); s.run(0.2);
      ok = on && up > 0.9 && !g.act && Math.hypot(P.x - a, P.z - b) < 0.3 ? 'yes' : `${on} ${up.toFixed(2)} ${g.act?.title}`;
    }
    if (ok !== 'yes') hard.push(`${id} at (${k.x.toFixed(1)}, ${k.z.toFixed(1)}): ${ok || 'cannot be reached'}`);
  }
}
t.ok(!hard.length && seats > 30, `one can sit down in ${seats} places and get up again${list(hard)}`);

// ------------------------------------------------------------------------- jumps --
const lands = [];
for (const [id, [x, z, look]] of Object.entries(ARRIVE)) {
  const roof = id === 'etta' || id === 'ballpark';
  if (!(await s.go(x, z, { face: look }))) { lands.push(`${id}: no landing`); continue; }
  s.run(1.2);
  const d = Math.hypot(P.x - x, P.z - z), y = P.y, l = label();
  if (d > 0.6) lands.push(`${id}: ${d.toFixed(1)} m off`);
  // The hall has its pin at the door: straight ahead goes in.
  if (id === 'dev') { s.hold('KeyW', 2.4); if (P.x > x - 2.2) lands.push(`dev: straight ahead leads to (${P.x.toFixed(1)}, ${P.z.toFixed(1)}), not through the door`); continue; }
  if (!roof && !/^(Play with|Look through)/.test(l)) lands.push(`${id}: "${l}" on arrival`);
  if (!roof) continue;
  // Straight ahead goes up.
  s.hold('KeyW', 3.2); if (P.y < y + 1) lands.push(`${id}: straight ahead leads to (${P.x.toFixed(1)}, ${P.y.toFixed(1)}, ${P.z.toFixed(1)})`);
}
t.ok(!lands.length, `a jump ends face to face with a regular, or where straight ahead leads through the door or up the stair${list(lands)}`);
t.done();
