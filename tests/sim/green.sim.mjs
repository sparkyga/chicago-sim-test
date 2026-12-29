// Yards, gardens, small plants and trees: nothing in the way, a way out of every yard, near and far trees of one kind, nothing missing at the edge
// of the picture, and no chunk that takes too long or too much.
import { boot, dice, suite, THREE } from './boot.mjs';
import { K, PART } from '../../src/world/build/plot';
import { S } from '../../src/world/build/sprigs';
import { C } from '../../src/world/classes';
import { inRing } from '../../src/world/collision';
import { KINDS, NAMES, wears, BROAD, HERB, ROWS, T, STATE, crownOf, treeAt } from '../../src/render/species';

const t = suite('green'), s = await boot({ radius: 150, settings: { life: 0 } }), { world: W, player: P } = s, rnd = dice(5);
const HOMES = [[-1296, -2287], [-1400, -2420], [700, 100], [1180, 430], [-1970, 1526], [-2496, 2067], [1868, 1301], [348, -2434], [-2430, -1880], [500, -418]], GARDENS = [[1652, 898], [-1862, 2046], [437, -152], [640, 1765], [1362, 308]], WILD = [[1318, -585], [1240, -1875], [1800, 210], [-616, -3872]];
const list = (l, n = 5) => (l.length ? `: ${l.slice(0, n).join('; ')}${l.length > n ? ` and ${l.length - n} more` : ''}` : ''), at = (x, z) => `${x.toFixed(1)}, ${z.toFixed(1)}`;
const SOFT = new Set([C.LAWN, C.GRASS, C.MEADOW, C.FLOWERS, C.DIRT, C.WOODS]), ROAD = new Set([C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN, C.ALLEY]), OPEN = new Set([C.SIDEWALK, C.STREET, C.ALLEY, C.PLAZA, C.PATH, C.CURB, C.PARKING]);
const seen = new Set(), chunks = []; let boards = 0;
/** Every chunk around the places above, once. */
async function visit(x, z) { await s.put(x, z, 0); s.run(0.2); const fresh = []; for (const [k, c] of W.chunks) if (!seen.has(k)) { seen.add(k); fresh.push([k, c]); chunks.push(k); } return fresh; }

// ------------------------------------------------------------------ yards --
const onRoad = [], onWalk = [], before = [], weights = [], plants = [], wrongPlace = [], underFloor = [], far = new Map();
let doors = 0, fences = 0, things = 0, sprigs = 0, trees = 0, mixed = 0, alone = 0;
for (const f of W.fars) { if (!f.trees) continue; const pos = f.trees.getAttribute('tpos').array, dat = f.trees.getAttribute('tdat').array; for (let i = 0; i * 4 < pos.length; i++) { const x = pos[i * 4] + f.x, z = pos[i * 4 + 2] + f.z, k = `${Math.floor(x / 2)},${Math.floor(z / 2)}`; if (!far.has(k)) far.set(k, []); far.get(k).push([x, z, Math.floor(dat[i * 3 + 2])]); } }
const other = [], out = [], yards = [], tight = []; let curbside = 0, young = 0, stumps = 0;
let ends = 0, jumps = 0; // the shade on the ground at the end of a block and at the beginning of the next
for (const [X, Z] of [...HOMES, ...GARDENS, ...WILD]) {
  for (const [k, c] of await visit(X, Z)) {
    const E = 256, page = W.green.cover(k); for (const [n, a, o, step] of [[W.key(c.i + 1, c.j), E - 1, 0, E], [W.key(c.i, c.j + 1), E * (E - 1), 0, 1]]) {
      const next = page && c.i + 1 < W.man.nx && W.green.cover(n); if (next) for (let q = 0; q < E; q++) { ends++; if (Math.abs(page[(a + q * step) * 4 + 3] - next[(o + q * step) * 4 + 3]) > 25) jumps++; } // a metre of the way to the wall
    }
    const lot = W.yards.lots.get(k), geo = lot?.geo, M = c.trees, trunks = []; for (let o = 0; o < M.length; o += 16) if (M[o + 5] > 0) trunks.push([c.x0 + M[o + 12], c.z0 + M[o + 14], o / 16]);
    const stoops = c.solids.prisms.filter((q, i, L) => q.style === 16 && !q.roof && q.rings[0].length === 8 && L[i + 1]?.steps).map( // a landing is followed by its steps, the floor of a porch is not
      (q) => { const R = q.rings[0], ax = (R[0] + R[2]) / 2, az = (R[1] + R[3]) / 2, bx = (R[4] + R[6]) / 2, bz = (R[5] + R[7]) / 2, l = Math.hypot(bx - ax, bz - az); return [bx, bz, (bx - ax) / l, (bz - az) / l, q.z1]; });
    if (geo) {
      const N = geo.pos.length / 3; weights.push([N, k]); for (let v = 0; v < N; v++) if (geo.col[v * 4 + 3] === K.BOARDS) boards++; things += geo.parts.length / 6;
      for (let v = 0; v < N; v++) {
        const code = geo.col[v * 4 + 3], x = geo.pos[v * 3], y = geo.pos[v * 3 + 1], z = geo.pos[v * 3 + 2]; if (code === K.SLAB || code === K.BRICK || code === K.GRAVEL) continue;
        const cls = W.classAt(x, z), high = y - W.top(x, z).y, lean = code >= K.PLANT ? 0.85 : 0.5; // branches may hang over the edge of a walk
        if (ROAD.has(cls) && high < 2.2 && ![[0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].some(([a, b]) => !ROAD.has(W.classAt(x + a, z + b)))) onRoad.push(`${at(x, z)} (${code})`);
        else if ((cls === C.SIDEWALK || cls === C.PATH) && high < 2 && !trunks.some((q) => Math.hypot(q[0] - x, q[1] - z) < 1.9) && ![[1, 0], [-1, 0], [0, 1], [0, -1], [0.8, 0.8], [-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8]].some(([a, b]) => { const q = W.classAt(x + a * lean, z + b * lean); return SOFT.has(q) || q === C.BUILDING || q === C.PLAZA; })) onWalk.push(`${at(x, z)} (${code})`);
        // In front of a door, as far as the walk and one step beyond.
        if (high > 0.3) for (const [dx, dz, nx, nz] of stoops) { const u = (x - dx) * nx + (z - dz) * nz, w = Math.abs((x - dx) * nz - (z - dz) * nx); if (u > 0.2 && u < 2.6 && w < 0.42) before.push(`${at(x, z)} (${code})`); }
      }
    }
    fences += c.solids.segs.length; doors += stoops.length;
    if (HOMES.some(([a, b]) => a === X && b === Z)) { out.push(...stoops.filter(() => rnd() < 0.05)); for (let q = 0; q < 60; q++) { const x = c.x0 + rnd() * 256, z = c.z0 + rnd() * 256; if (W.classAt(x, z) === C.LAWN && !W.collision.blocked(x, z, W.surface(x, z).y + 0.3, W.surface(x, z).y + 1.7) && !W.collision.posts.near(x, z, 0.3, []).some((q) => Math.hypot(q.x - x, q.z - z) < q.r)) yards.push([x, z]); } }
    // ---------------------------------------------------------- small plants --
    const g = W.sprigs.lots.get(k)?.g;
    if (g) {
      const n = g.dat.length / 4; sprigs += n; plants.push([n, k]);
      for (let q = 0; q < n; q += 7) { const x = g.pos[q * 3], z = g.pos[q * 3 + 2], cls = W.classAt(x, z), kind = g.dat[q * 4]; if (cls === C.STREET || cls === C.LAKE && kind !== S.REED || cls === C.BUILDING && kind !== S.POTTED && kind !== S.MOPS && kind !== S.ROSES) wrongPlace.push(`${kind} at ${at(x, z)}`); if (Math.abs(g.pos[q * 3 + 1] - W.top(x, z).y) > 3 && kind !== S.POTTED) underFloor.push(at(x, z)); }
    }
    // ------------------------------------------------------ room under the crowns --
    const lifts = W.grove.lifts(k), stand = W.grove.lots.get(k);
    trunks.forEach(([x, z, i]) => {
      const h = M[i * 16 + 5], is = stand.state?.[i] ?? 0, kind = stand.kind[i]; if (kind >= BROAD || is > STATE.YOUNG) { if (is === STATE.STUMP) stumps++; return; }
      if (is) young++; if ([[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].some(([a, b]) => !(treeAt(x + a, z + b, h, Math.hypot(M[i * 16], M[i * 16 + 2]), W.green.cls) >> 4))) return; // some have stepped aside for a stair, and count by where the map has them
      curbside++; const free = crownOf(kind, lifts[i], is)[0] * h; if (free < Math.min(0.42 * h, h > 11 ? 4 : 2.3) - 0.05) tight.push(`${NAMES[kind]} of ${h.toFixed(1)} m begins at ${free.toFixed(1)} at ${at(x, z)}`);
    });
    // ----------------------------------------------- near and far of one kind --
    const kinds = W.grove.kinds(k);
    trunks.forEach(([, , i]) => { const x = c.x0 + c.homes[i * 4], z = c.z0 + c.homes[i * 4 + 1], near = []; /* where the map has it: many have stepped aside */ for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) near.push(...(far.get(`${Math.floor(x / 2) + a},${Math.floor(z / 2) + b}`) ?? [])); near.sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z)); trees++; const f = near[0]; if (!f || Math.hypot(f[0] - x, f[1] - z) > 1.6) { alone++; return; } if (f[2] !== kinds[i]) { mixed++; other.push(`${NAMES[kinds[i]]} is a ${NAMES[f[2]]} from afar at ${at(x, z)}`); } });
  }
}
t.ok(ends > 5000 && jumps < ends * 0.01, `the shade along walls goes on from one block to the next, but for ${jumps} of ${ends} metres`);
t.ok(onRoad.length < 12, `${things} pieces of yards and gardens stay off streets and alleys, but for ${onRoad.length} corners${list([...new Set(onRoad)])}`);
t.ok(onWalk.length < 30, `and off the sidewalks, but for the fences round trees and ${onWalk.length} corners${list([...new Set(onWalk)])}`);
t.ok(before.length < 6, `nothing stands before ${doors} front doors${list([...new Set(before)])}`);
t.ok(wrongPlace.length < 4 && !underFloor.length, `${sprigs} small plants grow where plants grow${list([...wrongPlace, ...underFloor.map((q) => `far from the ground at ${q}`)])}`);
t.ok(curbside > 1000 && tight.length < curbside * 0.01, `the crowns of ${curbside} trees by streets leave room for trucks and people, but for ${tight.length}; ${young} are young, ${stumps} are stumps${list(tight, 3)}`);
t.ok(mixed / trees < 0.002 && alone / trees < 0.05, `${trees} trees are of the same kind from near and from afar, but for ${mixed}; ${alone} have no far one${list(other, 3)}`);

// ------------------------------------------------------- ways in and out --
{
  // Out of the door, down the steps and straight on: as far as the sidewalk.
  const stuck = []; let n = 0;
  for (const [x, z, nx, nz, y] of out) {
    if (n >= 45) break;
    let far = 0; for (let d = 0.5; d < 11 && !far; d += 0.25) { const c = W.classAt(x + nx * d, z + nz * d); if (OPEN.has(c)) far = d; else if (!SOFT.has(c)) break; }
    if (!far) continue; n++;
    await s.put(x - nx * 0.5, z - nz * 0.5, Math.atan2(-nx, -nz), y + 0.2);
    let at_ = false; s.hold('KeyW', 6, () => (at_ = (P.x - x) * nx + (P.z - z) * nz > far - 0.3)); if (!at_) stuck.push(at(x, z));
  }
  t.ok(stuck.length < 2, `${n} people come out of their front doors and walk straight to the sidewalk${list(stuck)}`);
}
{
  // Out of any yard, over fences one can jump, around the rest. Yards that houses close on all sides do not count.
  const shutIn = [], CELL = 0.4; let n = 0;
  const cross = (g, ax, az, bx, bz) => { const d = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return d(ax, az, bx, bz, g.ax, g.az) * d(ax, az, bx, bz, g.bx, g.bz) < 0 && d(g.ax, g.az, g.bx, g.bz, ax, az) * d(g.ax, g.az, g.bx, g.bz, bx, bz) < 0; };
  const leave = (x, z, fenced) => { const been = new Set(['0,0']), todo = [[0, 0]]; for (let k = 0; k < todo.length && k < 30000; k++) { const [i, j] = todo[k], X = x + i * CELL, Z = z + j * CELL; if (OPEN.has(W.classAt(X, Z))) return true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const key = `${i + a},${j + b}`; if (been.has(key)) continue; const U = X + a * CELL, V = Z + b * CELL, y = W.surface(U, V).y; if (!W.isReady(U, V, 1) || W.collision.blocked(U, V, y + 0.5, y + 1.6)) continue; if (fenced && W.collision.segs.near((X + U) / 2, (Z + V) / 2, 0.5, []).some((g) => g.y1 - y > 1.28 && g.y0 < y + 1.5 && cross(g, X, Z, U, V))) continue; been.add(key); todo.push([i + a, j + b]); } } return false; };
  for (const [x, z] of yards) { await s.put(x, z, 0); n++; if (!leave(x, z, true) && leave(x, z, false)) shutIn.push(at(x, z)); }
  t.ok(!shutIn.length, `${n} spots on lawns, each with a way out to a street or an alley, between ${boards} corners of board fences${list(shutIn)}`);
}

// ------------------------------------------------------------ the picture --
{
  // Trees and small plants lie in rings sorted by direction, and only an arc of each is drawn. Nothing in sight may fall out of it.
  const cam = new THREE.PerspectiveCamera(72, 16 / 9, 0.12, 20000), v = new THREE.Vector3(), lost = [], few = []; cam.rotation.order = 'YXZ'; let looks = 0, inSight = 0, green = 0;
  const sees = (x, y, z) => { v.set(x, y, z).project(cam); return Math.abs(v.x) < 0.99 && Math.abs(v.y) < 0.99 && v.z < 1 && v.z > -1; };
  for (const [X, Z] of [HOMES[0], HOMES[5], GARDENS[4], WILD[1]]) {
    await s.put(X, Z, 0);
    for (let q = 0; q < 14; q++) {
      const hx = X + (rnd() - 0.5) * 60, hz = Z + (rnd() - 0.5) * 60; cam.position.set(hx, W.surface(hx, hz).y + (q % 5 ? 1.7 : 25), hz); cam.rotation.set((rnd() - 0.6) * (q % 5 ? 0.9 : 2.2), rnd() * 6.283, 0); cam.fov = [72, 40, 95][q % 3]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      W.view(cam, 182, 340, 720); looks++;
      const G = W.grove.stand, D = G.data;
      G.seen.forEach((B, b) => { const R = B.ring, n = B.mesh.geometry.instanceCount, on = new Set(Array.from({ length: Math.min(n, B.n) }, (_, i) => R.x + ((R.z + i) % R.y))); for (let i = R.x; i < R.x + B.n; i++) { const o = i * 8, x = D[o], y = D[o + 1], z = D[o + 2], r = D[o + 4], h = D[o + 5]; if (![[0, 0.1], [0, 1], [r, 0.6], [-r, 0.6]].some(([a, f]) => sees(x + a, y + h * f, z) || sees(x, y + h * f, z + a))) continue; inSight++; if (!on.has(i)) lost.push(`tree in band ${b} at ${at(x, z)}`); } });
      const Q = W.sprigs, S_ = Q.data, n = Q.drawn, on = new Set(Array.from({ length: n }, (_, i) => (Q.ring.z + i) % Q.ring.y));
      for (let i = 0; i < Q.ring.y; i++) { const o = i * 8, d = Math.hypot(S_[o] - cam.position.x, S_[o + 1] - cam.position.y, S_[o + 2] - cam.position.z); if (d > S_[o + 7] * 0.98 || !sees(S_[o], S_[o + 1] + S_[o + 5] * 0.5, S_[o + 2])) continue; green++; if (!on.has(i)) few.push(`plant ${S_[o + 4]} at ${at(S_[o], S_[o + 2])}`); }
    }
  }
  t.ok(!lost.length && !few.length && inSight > 2000 && green > 1000, `in ${looks} looks around, all ${inSight} trees and ${green} small plants in sight are drawn${list([...lost, ...few])}`);
}

// --------------------------------------------------------------- the year --
{
  const bad = [], full = (k, d) => wears(k, d)[3] / 255;
  for (let k = 0; k < KINDS; k++) { const fir = k >= BROAD; if (full(k, 190) < 0.97 || (fir ? full(k, 20) < 0.97 : full(k, 20) > 0.02)) bad.push(`${NAMES[k]}: ${full(k, 20).toFixed(2)} in January, ${full(k, 190).toFixed(2)} in July`); for (let d = 1; d < 366; d++) if (wears(k, d).some((q) => !(q >= 0 && q <= 255))) { bad.push(`${NAMES[k]} on day ${d}`); break; } }
  for (const h of ['HOSTA', 'CROP', 'BED', 'PAD', 'DAISY']) if (full(KINDS + HERB[h], 20) > 0.03 || full(KINDS + HERB[h], 200) < 0.8) bad.push(h.toLowerCase());
  for (const h of ['BOX', 'IVY', 'PLUME', 'MARRAM', 'REED']) if (full(KINDS + HERB[h], 20) < 0.5) bad.push(h.toLowerCase());
  const order = [T.WILLOW, T.MAPLE, T.GINKGO].map((k) => { let d = 60; while (full(k, d) < 0.5) d++; return d; }), fall = [T.LOCUST, T.MAPLE, T.PEAR].map((k) => { let d = 240; while (full(k, d) > 0.5) d++; return d; });
  t.ok(!bad.length && order[0] < order[1] && order[1] <= order[2] && fall[0] < fall[1] && fall[1] < fall[2] && ROWS === KINDS + Object.keys(HERB).length, `broad crowns are bare in January and full in July, willows green first (day ${order.join(', ')}), pears bare last (day ${fall.join(', ')})${list(bad)}`);
}

// ------------------------------------------------------------- the weight --
{
  const top = (l) => l.sort((a, b) => b[0] - a[0])[0], sum = (l) => l.reduce((q, [n]) => q + n, 0), [w, wk] = top(weights), [p, pk] = top(plants), ms = W.stats.buildMs / W.stats.built;
  t.ok(w < 130000 && sum(weights) / weights.length < 45000 && p < 95000, `a block has ${Math.round(sum(weights) / weights.length)} corners of yards (${w} at most, in ${wk}) and ${Math.round(sum(plants) / plants.length)} small plants (${p} in ${pk})`);
  t.ok(ms < 700, `and is built in ${ms.toFixed(0)} ms, mean of ${W.stats.built}`);
}
t.done();
