// Seams of the ballpark: places where two parts once did not quite meet, so that light showed through, somebody fell in or could not get out.
// What is drawn is compared with sight lines from where a player stands, and what is solid with a few walks.
import { boot, suite, THREE } from './boot.mjs';
import { BLOCKS, lobbyAt } from '../../src/landmarks/wrigley/outfield';
import { BACKSTAIRS, FIELD, GAPS, GATES, S_SHOPS, TUNNELS, at, inside, lift, wallAt } from '../../src/landmarks/wrigley/plan';
import { CUT, HALLS, inCut } from '../../src/landmarks/wrigley/ground';
import { bayWidth, kRight, wellHalf } from '../../src/landmarks/wrigley/seats';

const t = suite('seams'), s = await boot({ radius: 200, settings: { life: 0 } }), { game, player: P, world: W } = s;
await s.put(-462, -3130, 0); s.run(1);
const stand = (x, z, y, yaw = 0) => { P.x = x; P.z = z; P.y = W.floor(x, z, y + 0.3).y; P.vx = P.vy = P.vz = 0; P.yaw = yaw; P.grounded = true; P.eyeY = P.y + 1.66; };
const near = (list) => list.slice(0, 4).join('; ') + (list.length > 4 ? ` and ${list.length - 4} more` : '');

// ------------------------------------------------------------------ what is drawn
/** Every triangle shown from where the player stands, in a grid of 1.5 m. Parts come and go with the place, as in the game. */
const views = new Map(), CELL = 1.5, m4 = new THREE.Matrix4(), v3 = new THREE.Vector3();
function drawn() {
  const meshes = [], add = (o, M) => { const mat = [o.material].flat()[0]; if (o.geometry.attributes.position && !o.geometry.isInstancedBufferGeometry && mat.type !== 'ShaderMaterial' && !(mat.opacity < 0.5) && !/tree|farground/.test(mat.name)) meshes.push([o, M, mat]); };
  game.stage.scene.updateMatrixWorld(true); game.avatar.root.visible = false;
  game.stage.scene.traverseVisible((o) => { if (o.isMesh && !o.isInstancedMesh) add(o, o.matrixWorld); });
  const key = meshes.map(([o]) => o.id).join(), old = views.get(key);
  if (old) return old;
  const V = [], one = [], part = [], cells = new Map(), names = new Map([...game.sites.live].filter(([, b]) => b.root).map(([id, b]) => [b.root, id]));
  for (const [o, M, mat] of meshes) {
    let id = 'city'; for (let q = o; q; q = q.parent) if (names.has(q)) id = names.get(q);
    const { position: p, ch } = o.geometry.attributes, I = o.geometry.index, n = Math.min(I ? I.count : p.count, o.geometry.drawRange.count), X = new Float32Array(p.count * 3), front = mat.side === THREE.FrontSide ? 1 : 0;
    m4.copy(M); for (let i = 0; i < p.count; i++) { v3.fromBufferAttribute(p, i).applyMatrix4(m4); X[i * 3] = v3.x; X[i * 3 + 1] = v3.y; X[i * 3 + 2] = v3.z; }
    for (let e = 0; e < n; e += 3) {
      const c = [0, 1, 2].map((k) => (I ? I.getX(e + k) : e + k) * 3); if (ch && W.chunks.has(ch.getX(c[0] / 3))) continue; // the distant layer makes room for the detailed map
      const xs = c.map((k) => X[k]), zs = c.map((k) => X[k + 2]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      if (x0 > -340 || x1 < -585 || z0 > -3015 || z1 < -3250 || (x0 === x1 && z0 === z1)) continue;
      const k = one.length; for (const q of c) V.push(X[q], X[q + 1], X[q + 2]); one.push(front); part.push(id);
      for (let i = Math.floor(Math.max(x0, -585) / CELL); i <= Math.floor(Math.min(x1, -340) / CELL); i++) for (let j = Math.floor(Math.max(z0, -3250) / CELL); j <= Math.floor(Math.min(z1, -3015) / CELL); j++) { const h = i * 10000 + j, l = cells.get(h); if (l) l.push(k); else cells.set(h, [k]); }
    }
  }
  const T = { V, one, part, cells, seen: new Int32Array(one.length), n: 0 };
  views.set(key, T);
  return T;
}
/** First face on a line: how far (1 is `d`), whether one sees its front, and what it belongs to. */
function ray(T, [ox, oy, oz], [dx, dy, dz], far = 1) {
  const { V, one, cells, seen } = T, now = ++T.n, len = Math.hypot(dx, dy, dz), tie = 1e-3 / len, si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1, wi = Math.abs(CELL / dx), wj = Math.abs(CELL / dz);
  let best = far, hit = -1, front = true, i = Math.floor(ox / CELL), j = Math.floor(oz / CELL), ti = dx ? ((i + (dx > 0 ? 1 : 0)) * CELL - ox) / dx : Infinity, tj = dz ? ((j + (dz > 0 ? 1 : 0)) * CELL - oz) / dz : Infinity;
  for (;;) {
    for (const k of cells.get(i * 10000 + j) ?? []) {
      if (seen[k] === now) continue; seen[k] = now;
      const o = k * 9, ax = V[o + 3] - V[o], ay = V[o + 4] - V[o + 1], az = V[o + 5] - V[o + 2], bx = V[o + 6] - V[o], by = V[o + 7] - V[o + 1], bz = V[o + 8] - V[o + 2], hx = dy * bz - dz * by, hy = dz * bx - dx * bz, hz = dx * by - dy * bx, det = ax * hx + ay * hy + az * hz;
      if (Math.abs(det) < 1e-10) continue;
      const sx = ox - V[o], sy = oy - V[o + 1], sz = oz - V[o + 2], u = (sx * hx + sy * hy + sz * hz) / det; if (u < -1e-6 || u > 1 + 1e-6) continue;
      const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, w = (dx * qx + dy * qy + dz * qz) / det; if (w < -1e-6 || u + w > 1 + 1e-6) continue;
      const e = (bx * qx + by * qy + bz * qz) / det; if (e * len < 3e-4) continue;
      const side = !one[k] || det > 0; if (e > best + tie || (e > best - tie && hit >= 0 && (front || !side))) continue; // of two faces back to back one sees the front
      best = e; hit = k; front = side;
    }
    if (!(Math.min(ti, tj) <= best + tie)) break; // on to the next cell
    if (ti < tj) { i += si; ti += wi; } else { j += sj; tj += wj; }
  }
  return hit < 0 ? null : { f: best, front, part: T.part[hit] };
}
/** Look from an eye toward a point, 50 by 40 degrees. Every sight line below the horizon has to end on the front of something. */
function look(eye, to, wide = 0.45, high = 0.35) {
  stand(eye[0], eye[2], eye[1] - 1.66); for (let i = 0; i < 2; i++) { s.frame(1e-4); [P.x, P.y, P.z] = [eye[0], eye[1] - 1.66, eye[2]]; }
  const T = drawn(), yaw = Math.atan2(eye[0] - to[0], eye[2] - to[2]), pitch = Math.atan2(to[1] - eye[1], Math.hypot(to[0] - eye[0], to[2] - eye[2]));
  let bad = 0, n = 0;
  for (let a = -wide; a <= wide; a += 0.011) for (let b = -high; b <= high; b += 0.011) { const p = pitch + b, y = yaw + a; if (p > -0.015) continue; n++; const h = ray(T, eye, [-Math.sin(y) * Math.cos(p) * 90, Math.sin(p) * 90, -Math.cos(y) * Math.cos(p) * 90]); if (!h ? eye[1] / -Math.sin(p) < 60 : !h.front) bad++; }
  return n ? bad / n : 1;
}
const ks = (k, q, y) => { const [x, z] = at(k, q); return [x, y, z]; };
const EYES = [
  // the four of the play test
  ['the right field gate', [-375.1, 7.76, -3073.6], [-371, 6.2, -3071.5]], ['the right field gate from the yard', [-369.6, 7.72, -3078], [-370.4, 6.2, -3071.6]],
  ['the stair at section 26', [-396.26, 7.2, -3090.4], [-402.7, 5.8, -3090.5]], ['the bleachers beside the batter\'s eye', [-420.6, 14, -3208.6], [-418.4, 12.7, -3206.6]], ['the other side of the batter\'s eye', [-392, 14.2, -3195.9], [-394.4, 12.6, -3195.8]],
  // the same kind, found afterwards
  ['the left field gate', [-533.2, 9.4, -3213], [-533.2, 7.8, -3217.4]], ['the doorway to the right field yard', [-376, 7.7, -3088.6], [-373.2, 6, -3088.2]], ['that doorway from outside', [-370.4, 7.7, -3087.6], [-373.3, 6, -3088]], ['the foot of the wall in the left field yard', [-534.4, 9.38, -3209.4], [-533.4, 7.4, -3207.8]],
  ...GAPS.map((k) => [`the step to the field at frame ${k}`, ks(k, wallAt(k) + 2.2, 7.32), ks(k, wallAt(k), 5.8)]),
  ...TUNNELS.map((k) => [`the stairwell at frame ${k}`, ks(k + 0.05, -8.4, 7.1 + lift(k) + 1.66), ks(k + 0.32, -5.3, 7.2 + lift(k))]), ['the arch on Gallagher Way', [-556.4, 9.87, -3131.5], [-556.9, 9.2, -3129.2]], ['the head of the stair at section 26', ks(48.75, -9.9, 9.74), ks(48.62, -8.9, 8.1)],
];
{ const open = []; for (const [name, eye, to] of EYES) { const q = look(eye, to); if (process.env.SEE) console.log(name, (q * 100).toFixed(3)); if (q > 0.0002) open.push(`${name} (${(q * 100).toFixed(2)} %)`); } t.ok(!open.length, `nothing shines through where parts meet, from ${EYES.length} places${open.length ? `; but at ${near(open)}` : ''}`); }

/** Lines from a point to everything between two others have to end before they get there. */
const shut = (T, from, a, b, over = 1.1, n = 240) => { let gone = 0; for (let i = 0; i <= n; i++) { const p = a.map((v, e) => v + ((b[e] - v) * i) / n); if (!ray(T, from, p.map((v, e) => (v - from[e]) * over))) gone++; } return gone; };
{
  const slits = [], T = drawn();
  for (const k of BACKSTAIRS) for (const o of [-1, 1]) { const g = shut(T, ks(k, 16.4, 15.4), ks(k + (o * 0.82) / bayWidth(k, 19), 19, 15.3), ks(k + (o * 1.3) / bayWidth(k, 19), 19, 15.3), 1); if (g) slits.push(`stair to the gallery at ${k} (${g})`); }
  for (const [name, from, a, b] of [['visitors\' dugout', [-461.9, 6.6, -3090.4], [-463.7, 6.35, -3088.2], [-462.6, 6.35, -3087.9]], ['end of the stands in right field', [-371.4, 9, -3069.5], [-373.6, 10.5, -3077.6], [-372.95, 10.5, -3077.9]]]) { const g = shut(T, from, a, b); if (g) slits.push(`${name} (${g})`); }
  t.ok(!slits.length, `no slits between walls${slits.length ? `: ${slits.join('; ')}` : ''}`);
}
{
  // Floors that are cut in different places have to overlap, or a dotted line of light runs along the joint.
  const T = drawn(), thin = [];
  for (const [a, b] of HALLS) for (let k = a + 0.13; k < b; k += 0.17) { const [x, , z] = ks(k, S_SHOPS + 0.385, 0); let n = 0, y = 8; for (let i = 0; i < 4; i++) { const h = ray(T, [x, y, z], [0.0001, 5 - y, 0.0001]); if (!h) break; y += (5 - y) * h.f - 0.0005; if (y < 5.5) break; n++; } if (n < 2) thin.push(k.toFixed(2)); }
  t.ok(!thin.length, `the floors of the halls overlap that of the concourse${thin.length ? `, but not at frames ${near(thin)}` : ''}`);
}
{
  // In the seats the concourse is not drawn. Its stairs and dark panels stand in for it, or one looks through the stairwells and the doorway of a yard into the sky below.
  const open = new Set(), w = (k, q) => wellHalf(k) / bayWidth(k, q);
  for (const [a, b, y] of [[6, 1.5, 23], [16, 7, 26.5], [22, 1.5, 23], [27, 14, 30], [31, 7, 26.5], [40, 1.5, 23], [47, 7, 26.5]]) {
    const eye = ks(a, b, y); stand(eye[0], eye[2], y - 1.66); s.run(0.1); const T = drawn();
    for (const k of TUNNELS) for (const u of [-0.95, -0.5, 0, 0.5, 0.95]) for (const q of [-8.6, -7.8, -7, -6.2, -5.6]) { const p = ks(k + u * w(k, q), q, 7.1 + lift(k)); if (!ray(T, eye, p.map((v, e) => (v - eye[e]) * 1.5))) open.add(`stairwell at ${k}`); }
  }
  stand(-368.35, -3108, 10.5); s.run(0.1); const T = drawn(); for (const q of [5.2, 7.6, 10]) { const [, z] = at(kRight(q), q), h = ray(T, [-371, 7.6, z], [-2.8, 0, 0.0001]); if (!h || Math.abs(2.8 * h.f - 2.43) > 0.1) open.add('doorway to the right field yard'); }
  t.ok(!open.size, `stairwells and doorways are closed when seen from the seats${open.size ? `, but not the ${near([...open])}` : ''}`);
}
{ const out = []; for (const b of BLOCKS) for (const [x, z] of b.inner) if (inside(FIELD, x, z)) out.push(`(${x}, ${z})`); t.ok(!out.length, `the bleachers stay behind the outfield wall${out.length ? `, but not at ${near(out)}` : ''}`); }
{
  // The walkway ends inside the wall behind the batter's eye. Where the wall bent and it did not, its slab stuck out of the front.
  const B = [[-418.5, -3206.2], [-414.5, -3205.5], [-409.5, -3203.9], [-404.3, -3201.6], [-398.4, -3197.8], [-394.97, -3194.97]], out = [];
  for (let i = 0; i + 1 < B.length; i++) for (let f = 0.1; f < 1; f += 0.2) { const [a, b] = [B[i], B[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = a[0] + (b[0] - a[0]) * f - ((b[1] - a[1]) / l) * 0.02, z = a[1] + (b[1] - a[1]) * f + ((b[0] - a[0]) / l) * 0.02; if (W.floor(x, z, 13.4).y > 12) out.push(`(${x.toFixed(1)}, ${z.toFixed(1)})`); }
  t.ok(!out.length, `the walkway does not stick out of the batter's eye${out.length ? `, but at ${near(out)}` : ''}`);
}

// ------------------------------------------------------------------ what is solid
// Gaps in the floors, wide enough for the middle of a player, that lead down into the hollow below. Every edge of every floor is followed.
{
  const holes = new Map(), T = drawn(), free = (x, z, y) => { const p = W.collision.resolve(x, z, y, y + 1.8, 0.34, 0.55); return !p.hx && !p.hz; };
  let n = 0;
  for (const [id, b] of game.sites.live) if (/^wrigley/.test(id) && b.floors) for (let o = 0, F = b.floors.tri; o < F.length; o += 11) for (let i = 0; i < 3; i++) {
    const [p, q, r] = [0, 1, 2].map((e) => { const c = o + ((i + e) % 3) * 3; return [F[c], F[c + 1], F[c + 2]]; }), l = Math.hypot(q[0] - p[0], q[2] - p[2]);
    if (l < 0.05) continue;
    let nx = (q[2] - p[2]) / l, nz = -(q[0] - p[0]) / l; if ((r[0] - p[0]) * nx + (r[2] - p[2]) * nz > 0) { nx = -nx; nz = -nz; }
    for (let d = 0.1; d < l; d += 0.35) {
      const x = p[0] + ((q[0] - p[0]) * d) / l, z = p[2] + ((q[2] - p[2]) * d) / l, y = p[1] + ((q[1] - p[1]) * d) / l, under = (e) => W.floor(x + nx * e, z + nz * e, y + 0.57).y;
      n++; if (under(0.012) > y - 1.5 && under(0.05) > y - 1.5 && under(0.15) > y - 1.5) continue;
      for (const e of [0.004, 0.012, 0.03, 0.05, 0.1, 0.15]) { const X = x + nx * e, Z = z + nz * e, f = under(e); if (f > y - 1.5 || !inCut(X, Z) || ![0.02, 0.08, 0.16, 0.24, 0.3].some((g) => under(e + g) > y - 0.65) || !free(X, Z, y)) continue; if (!ray(T, [X, f + 0.6, Z], [0.001, -0.9, 0.001])) holes.set(`(${X.toFixed(1)}, ${Z.toFixed(1)}) from ${y.toFixed(1)} to ${f.toFixed(1)}`, 1); break; }
    }
  }
  t.ok(n > 1e5 && !holes.size, `no gap in the floors leads into the hollow under the stands (${n} places along their edges)${holes.size ? `, but ${near([...holes.keys()])}` : ''}`);
}
{
  // And the other way round: wherever one can stand something is drawn, so that nobody walks on air.
  stand(-575, -3135, 8.4); s.run(0.3); const T = drawn(), air = new Map(); let n = 0;
  for (const [id, b] of game.sites.live) if (/^wrigley/.test(id) && b.floors) for (let o = 0, F = b.floors.tri; o < F.length; o += 11) {
    const area = Math.abs((F[o + 3] - F[o]) * (F[o + 8] - F[o + 2]) - (F[o + 5] - F[o + 2]) * (F[o + 6] - F[o])) / 2, m = Math.min(10, Math.ceil(Math.sqrt(area) / 0.7)); if (area < 0.02) continue;
    for (let i = 0; i < m; i++) for (let j = 0; j < m - i; j++) {
      const u = (i + 1 / 3) / m, v = (j + 1 / 3) / m, [x, y, z] = [0, 1, 2].map((e) => F[o + e] * (1 - u - v) + F[o + 3 + e] * u + F[o + 6 + e] * v); if (x > -341 || z < -3249 || Math.abs(W.floor(x, z, y + 0.55).y - y) > 0.03) continue; // the rest lies outside the grid
      n++; if (!ray(T, [x, y + 0.3, z], [0.0001, -0.8, 0.0001])) air.set(`${id.slice(8)} at (${x.toFixed(0)}, ${z.toFixed(0)}, ${y.toFixed(1)})`, 1);
    }
  }
  t.ok(n > 4e4 && !air.size, `something is drawn under every place to stand on (${n})${air.size ? `, but not ${near([...air.keys()])}` : ''}`);
}
{
  stand(-418.6, -3206.8, 12.63, 5.11); let low = 99; s.hold('KeyW', 1.2, () => { low = Math.min(low, P.y); });
  t.ok(low > 12, `from the end wall of the bleachers one steps onto the walkway (lowest ${low.toFixed(1)})`);
  // Off the side of the stair to the terrace there is a rail now. Without it one slipped behind the windscreen and could not move any more.
  const off = []; for (const keys of [['KeyW'], ['KeyW', 'ShiftLeft'], ['KeyW', 'ShiftLeft', 'Space']]) for (const z of [-3138.2, -3139.4, -3141]) { stand(-365.5, z, 14.6, -Math.PI / 2); const y = P.y; s.hold(keys, 0.8); s.run(0.6); if (P.y < y - 0.7 || P.x > -364.3) off.push(`(${P.x.toFixed(1)}, ${P.z.toFixed(1)}, ${P.y.toFixed(1)})`); }
  t.ok(!off.length, `the rail of the terrace stair holds${off.length ? `, but one ends at ${near(off)}` : ''}`);
  // The corner behind the stair in the left field yard is narrower than a person.
  P.x = -501.5; P.z = -3217.6; P.y = 12.7; P.vx = P.vy = P.vz = 0; P.grounded = false; s.run(1); P.yaw = Math.PI / 2; s.hold('KeyW', 5);
  t.ok(P.x < -508, `whoever drops in behind the left field stair walks out again (to x ${P.x.toFixed(1)})`);
}
{
  // Under low ceilings a jump must not lift the eyes through what is drawn there.
  const high = [], T = drawn();
  for (const [name, [x, y, z]] of [['west gate', ks(13.4, 28.4, 8.6)], ['on a turnstile', ks(13 + 1.1 / bayWidth(13, 27.1), 27.1, 9.6)], ['passage to Gallagher Way', [-552, 8.6, -3134]], ['main gate', ks(26.4, 28.4, 8.2)], ['under the bleachers', [-456, 12.95, -3216.9]], ['under the video board', [-438.7, 15.55, -3215.8]], ['concourse', ks(21.6, -4.6, 5.6)], ['bleacher gate', [lobbyAt(2, 0)[0], 5.5, lobbyAt(2, 0)[1]]]]) {
    stand(x, z, y); s.input.set('Space', true); s.frame(); s.input.set('Space', false); let top = P.y; s.run(1.2, () => { top = Math.max(top, P.y); });
    const up = ray(T, [x, y + 1.2, z], [0.001, 8, 0.001]), gap = up ? y + 1.2 + 8 * up.f - top - 1.66 : 9; if (gap < 0.1) high.push(`${name} (${(gap * 100).toFixed(0)} cm)`);
  }
  t.ok(!high.length, `ceilings hold when one jumps${high.length ? `, but not at ${high.join('; ')}` : ''}`);
}
{
  const air = []; for (const p of game.sites.live.get('wrigley:boards').solids.posts) { const f = W.floor(p.x, p.z, p.y0 + 0.8).y; if (p.y0 > f + 0.05) air.push(`(${p.x.toFixed(1)}, ${p.z.toFixed(1)}) ${(p.y0 - f).toFixed(1)} m up`); }
  t.ok(!air.length, `the boards stand on their legs${air.length ? `, but not at ${near(air)}` : ''}`);
}
{
  // The gates: sidewalk and floor are one surface, also for a bicycle.
  const steps = [];
  for (const [name, a, b] of [['left field', CUT[1], CUT[2]], ['right field', CUT[10], CUT[11]]]) { const mid = GATES[name === 'left field' ? 'left' : 'right'], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, u0 = (mid.x - a[0]) * ux + (mid.z - a[1]) * uz; for (let e = -2; e <= 2; e += 0.5) { const x = a[0] + ux * (u0 + e), z = a[1] + uz * (u0 + e), h = [-0.06, 0.06].map((o) => W.surface(x - uz * o, z + ux * o).y); if (Math.abs(h[0] - h[1]) > 0.035) steps.push(`${name} ${(Math.abs(h[0] - h[1]) * 100).toFixed(0)} cm`); } }
  t.ok(!steps.length, `floors meet the sidewalk at the corner gates${steps.length ? `: ${near(steps)}` : ''}`);
}
t.done();
