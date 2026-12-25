// The zoo holds together: walls that are drawn and solid, rooms without leaves in them, signs with words on them,
// and enclosures that nobody gets into or is put into.
import { boot, pause, suite, THREE } from './boot.mjs';
import { hall, LOOP } from '../../src/landmarks/zoo/lionhouse';
import { FELLED, LET_OUT, PENS } from '../../src/landmarks/zoo/pens';
import { VARIANTS, broadleaf, raise } from '../../src/render/species';
import { inRing } from '../../src/world/collision';
import { loadPack } from '../../src/world/format';

const t = suite('zoo-walls'), s = await boot({ settings: { life: 0 }, save: { xp: 99999 } }), { game, player: P, world: W, garage: G } = s, list = (a) => (a.length ? `: ${a.slice(0, 6).join('; ')}` : '');
// What is written on the signs, as it is painted.
const words = [], make = document.createElement;
document.createElement = (tag) => { const e = make(tag); if (tag !== 'canvas') return e; const pen = e.getContext(); e.getContext = () => new Proxy(pen, { get: (o, p) => (p === 'fillText' ? (w) => { words.push(w); } : o[p]), set: (o, p, v) => { o[p] = v; return true; } }); return e; };

/** Stand somewhere with everything built. A part of the zoo that still waits for its ground has nothing to show yet. */
const visit = async (x, z, yaw = 0, y) => { await s.put(x, z, yaw, y); for (let i = 0; i < 600 && ![...game.sites.live].every(([id, b]) => !id.startsWith('zoo') || b.root || Math.hypot(...['x', 'z'].map((k, n) => game.sites.list.find((q) => q.id === id)[k] - [x, z][n])) > 90); i++) { s.frame(); await pause(); } game.arrive(x, z, yaw); if (y !== undefined) { P.y = W.floor(x, z, y).y; P.eyeY = P.y + 1.66; } P.grounded = true; s.run(0.2); };
const at = () => [P.x, P.z, P.y].map((v) => v.toFixed(1)).join(', ');

/** All drawn faces around a point, without glass: nine numbers for the corners, the normal, and whether only the front shows. */
const drawn = (cx, cz, R) => {
  const V = [], N = [], one = [], v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  game.avatar.root.visible = false; // the eyes are often inside the player's own head
  s.stage.scene.updateMatrixWorld(true);
  s.stage.scene.traverseVisible((o) => {
    const m = o.material, g = o.geometry;
    if (!o.isMesh || o.isInstancedMesh || g.isInstancedBufferGeometry || !g.attributes.position || m.transparent || m.type === 'ShaderMaterial' || /^far|tree/.test(m.name)) return;
    const p = g.attributes.position, I = g.index, end = Math.min(I ? I.count : p.count, g.drawRange.start + g.drawRange.count), X = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(X, i * 3);
    for (let i = g.drawRange.start; i < end; i += 3) {
      a.fromArray(X, (I ? I.getX(i) : i) * 3); b.fromArray(X, (I ? I.getX(i + 1) : i + 1) * 3); c.fromArray(X, (I ? I.getX(i + 2) : i + 2) * 3);
      if (Math.min(a.x, b.x, c.x) > cx + R || Math.max(a.x, b.x, c.x) < cx - R || Math.min(a.z, b.z, c.z) > cz + R || Math.max(a.z, b.z, c.z) < cz - R) continue;
      V.push(...a, ...b, ...c); n.copy(b).sub(a).cross(v.copy(c).sub(a)).normalize(); N.push(...n); one.push(m.side === THREE.FrontSide);
    }
  });
  return { V: new Float32Array(V), N, one, ray: new THREE.Ray() };
};
/** What one sees on the way from one point through another: null for the sky, `back` for a face that is not drawn from this side. */
const see = (F, from, to, far = 60) => {
  const o = new THREE.Vector3(...from), d = new THREE.Vector3(...to).sub(o).normalize(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), h = new THREE.Vector3();
  let best = far, hit = null;
  F.ray.set(o, d);
  for (let i = 0, k = 0; i < F.V.length; i += 9, k++) { a.fromArray(F.V, i); b.fromArray(F.V, i + 3); c.fromArray(F.V, i + 6); if (!F.ray.intersectTriangle(a, b, c, false, h)) continue; const l = h.distanceTo(o); if (l < best) { best = l; hit = { l, p: h.toArray(), up: F.N[k * 3 + 1], back: F.one[k] && d.x * F.N[k * 3] + d.y * F.N[k * 3 + 1] + d.z * F.N[k * 3 + 2] > 0 }; } }
  return hit;
};
/** Look from a place at some points. Gives those where one looks into a hole. */
const holes = (F, name, from, points) => points.filter((p) => { const h = see(F, from, p); return !h || h.back; }).map((p) => `${name} at ${p.map((v) => v.toFixed(1))}`);
const up = (x, z, y = W.surface(x, z).y) => [x, y + 1.66, z], H = (x, y, z) => { const p = hall(x, z); return [p[0], y, p[1]]; }, span = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));

// Lettering is a piece of a painted sheet: each corner of a sign needs its place on the sheet, and nothing else may have one.
const signs = new Set(), blank = new Set(), read = () => {
  const v = new THREE.Vector3();
  for (const [id, b] of game.sites.live) if (id.startsWith('zoo')) b.root?.traverse((o) => {
    const { art: u, pcol: c, position: p } = o.geometry?.attributes ?? {};
    if (!u || !c) return;
    o.updateWorldMatrix(true, false);
    for (let i = 0; i < c.count; i++) { const sign = [90, 91].includes(Math.round(c.getW(i) * 255) % 128), has = u.getX(i) + u.getY(i) > 0; if (!sign && !has) continue; const at = v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray().map((e) => e.toFixed(0)).join(); if (sign) signs.add(at); if (sign !== has) blank.add(`${id} at ${at}`); }
  });
};

// ---------------------------------------------------------------- the Lion House --
await visit(1404, -151, -1.57, 7.2);
{
  const F = drawn(1382, -165, 60), bad = [];
  bad.push(...holes(F, 'lawn east of the pavilion', [1392.6, 8.4, -165.3], span(1393.8, 1395.8, 4).flatMap((x) => span(-163.6, -160.2, 5).map((z) => [x, 6, z]))));
  bad.push(...holes(F, 'lawn west of it', [1370.7, 8.6, -161.3], span(1368.4, 1369.3, 3).flatMap((x) => span(-163.6, -160.2, 5).map((z) => [x, 5.9, z]))));
  bad.push(...holes(F, 'south-west corner', up(1344.7, -135.7), span(-32.1, -31.3, 4).flatMap((x) => span(6.6, 11.6, 6).map((y) => H(x, y, 7.6)))));
  bad.push(...holes(F, 'south-east corner', up(1418, -134), span(32.15, 32.35, 3).flatMap((x) => span(7, 11.6, 5).map((y) => H(x, y, 7.6)))));
  bad.push(...holes(F, 'edge of the roof of the pavilion', up(1383, -197), span(-13, 11, 7).map((x) => H(x, 9.52, -37.3))));
  t.ok(!bad.length, `Lion House: no looking through its corners, its roofs or the lawn${list(bad)}`);
  const rib = see(F, H(-3.6, 8.8, 0), H(-3.6, 17, 0));
  t.ok(rib && rib.p[1] < 17.2 && !rib.back, `the ribs of its vault have an underside (${rib?.p[1].toFixed(2)})`);
}
{ // Lamps light up a box. A wall in the plane of its side flickers, and from 0.8 of the daylight on rain and snow come in as well.
  const rooms = ['zoo-hall', 'zoo-ride'].flatMap((id) => game.sites.live.get(id)?.rooms ?? []), bad = [], v = new THREE.Vector3(), root = game.sites.live.get('zoo-hall').root;
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry.attributes.pcol) return;
    const p = o.geometry.attributes.position, I = o.geometry.index;
    for (const r of rooms) {
      const c = Math.cos(r.a ?? 0), q = Math.sin(r.a ?? 0), at = (i) => { v.fromBufferAttribute(p, I.getX(i)).applyMatrix4(o.matrixWorld); const x = v.x - r.x, z = v.z - r.z; return [x * c - z * q, x * q + z * c, v.y]; };
      for (let i = 0; i < I.count; i += 3) {
        const A = [at(i), at(i + 1), at(i + 2)], m = [0, 1, 2].map((k) => (A[0][k] + A[1][k] + A[2][k]) / 3);
        if (m[2] < r.y0 || m[2] > r.y1) continue;
        for (const [k, h, e, w] of [[0, r.hx, 1, r.hz], [1, r.hz, 0, r.hx]]) if (Math.abs(m[e]) < w && A.every((g) => Math.abs(Math.abs(g[k]) - h) < 0.004)) { bad.push(`${v.x.toFixed(1)}, ${v.z.toFixed(1)}`); break; }
      }
    }
  });
  const wet = rooms.filter((r) => r.keep < 0.9 && !(Math.fround(1 - Math.fround(r.keep)) > Math.fround(0.2))).map((r) => `${r.x.toFixed(0)}, ${r.z.toFixed(0)}`), dark = [];
  for (const [x, z] of [[0, -10], [-12, -13], [10.5, -14], [0, -24], [-18, -29], [11, -29], [-13, -36], [11, -36]]) { const p = H(x, 0, z); if (!game.rooms.at(p[0], W.floor(p[0], p[2], 7.6).y + 1, p[2])) dark.push(p.map((e) => e.toFixed(0)).join()); }
  t.ok(!bad.length && !wet.length && !dark.length, `lamps reach every wall and floor of it evenly, and it stays dry inside${list([...bad.map((b) => `wall in the plane of a light box at ${b}`), ...wet.map((w) => `rain in the room at ${w}`), ...dark.map((d) => `no light at ${d}`)])}`);
}

// ------------------------------------------------------------------------- trees --
{
  /** Corners of a tree as it is drawn close by, for a crown radius and a height of 1: 16 numbers for each, the place first. */
  const shapes = new Map(), shape = (kind, tone) => { const v = Math.floor(tone * 977) % VARIANTS, k = kind * VARIANTS + v; if (!shapes.has(k)) shapes.set(k, broadleaf(kind, v, 0).v); return shapes.get(k); };
  const bad = [], box = (cx, cz, a, x0, z0, x1, z1) => new Float32Array([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].flatMap(([x, z]) => [cx + x * Math.cos(a) + z * Math.sin(a), cz - x * Math.sin(a) + z * Math.cos(a)]));
  const rooms = [['the hall', new Float32Array([[-32.2, -7.3], [32.4, -7.3], [32.4, 7.1], [-32.2, 7.1]].flatMap(([x, z]) => hall(x, z))), 7.1, 16.5], ['the pavilion', new Float32Array(LOOP.flatMap(([x, z]) => hall(x, z))), 5.2, 10.7], ['the dairy barn', box(1358, 254.4, 0.02, -15.8, -12.2, 14.1, 7.7), 5.8, 9.1], ['the main barn', box(1354.2, 335, 0.022, -13.4, -13.1, 14.6, 12.9), 6.38, 8.8]];
  let n = 0;
  for (const [x, z] of [[1382, -165], [1360, 312]]) {
    await visit(x, z);
    for (const [key, c] of W.chunks) for (let o = 0; o < c.trees.length; o += 16) {
      const m = c.trees, X = c.x0 + m[o + 12], Z = c.z0 + m[o + 14];
      if (Math.hypot(X - x, Z - z) > 70 || !m[o + 5]) continue;
      n++;
      const tree = shape(W.grove.kinds(key)[o / 16], W.grove.tones(key)[o / 16]), lift = W.grove.lifts(key)[o / 16];
      for (const [name, ring, y0, y1] of rooms) for (let i = 0; i < tree.length; i += 16) { const y = m[o + 13] + m[o + 5] * raise(tree[i + 1], lift); if (y > y0 && y < y1 && inRing(ring, X + m[o] * tree[i] + m[o + 8] * tree[i + 2], Z + m[o + 2] * tree[i] + m[o + 10] * tree[i + 2])) { bad.push(`${name} has the tree at ${X.toFixed(1)}, ${Z.toFixed(1)}`); break; } }
    }
  }
  t.ok(n > 40 && !bad.length, `no leaves in a room, of ${n} trees around them${list(bad)}`);
  // The map moves trunks out of walls and paths when it is built, and then the list of felled ones may name places without a tree.
  const { x0, z0, chunk: S } = W.man, trees = [], near = new Set(FELLED.flatMap(([x, z]) => [-1, 1].flatMap((a) => [-1, 1].map((b) => `${Math.floor((x + a - x0) / S)}_${Math.floor((z + b - z0) / S)}`))));
  for (const k of near) { const { a } = await loadPack(`data/c/${k}.bin`), [i, j] = k.split('_').map(Number); for (let q = 0; q < (a.tx?.length ?? 0); q++) trees.push([x0 + i * S + (a.tx[q] * S) / 65535, z0 + j * S + (a.ty[q] * S) / 65535]); }
  const gone = FELLED.filter(([x, z]) => !trees.some(([u, v]) => Math.abs(u - x) < 0.4 && Math.abs(v - z) < 0.4)).map((p) => { const [d, q] = trees.map((e) => [Math.hypot(e[0] - p[0], e[1] - p[1]), e]).sort((a, b) => a[0] - b[0])[0]; return `${p} (the nearest is at ${q.map((v) => v.toFixed(1))}, ${d.toFixed(1)} m off)`; });
  t.ok(!gone.length, `every tree on the list of felled ones is one of the map${list(gone)}`);
}

// -------------------------------------------------------------------------- farm --
await visit(1341, 362);
{
  const F = drawn(1355, 335, 45), bad = [...holes(F, 'west wall', [1345.5, 12.5, 352], span(341.6, 344.6, 5).flatMap((z) => [11.2, 11.4].map((y) => [1349.1, y, z]))), ...holes(F, 'west wall from the street', up(1341, 362), span(342, 345, 4).map((z) => [1349.1, 11.35, z]))];
  t.ok(!bad.length, `main barn: closed siding over the low roofs${list(bad)}`);
  const shut = [[1360.8, 344], [1345, 332], [1351, 352], [1364.4, 255.1], [1350, 257], [1370, 258], [1388, 336], [1378, 302], [1368, 375]].filter(([x, z]) => !W.collision.blocked(x, z, 6.6, 7.4)).map((p) => p.join());
  t.ok(!shut.length, `the parts of the barns behind the walls are solid${list(shut)}`);
  read();
}
{ // On the bales at the trough, then against the wall behind it.
  const out = [];
  for (const [x, z, y, yaw] of [[1360.1, 257, 6.6, 5.24], [1360.1, 257, 6.6, 4.6], [1361, 256.6, 6.6, 5.6], [1355.2, 256.8, 6.6, 1.5]]) { await visit(x, z, yaw, y); for (let i = 0; i < 3; i++) { s.hold(i ? ['KeyW', 'Space'] : 'KeyW', 1.2); const u = P.x - 1358 - (P.z - 254.4) * 0.02; if (Math.abs(u) > 3.6 && P.z > 251.2) out.push(`${x}, ${z} ends at ${at()}`); } }
  t.ok(!out.length, `dairy barn: its walls hold for those who climb on the hay${list(out)}`);
}

// ------------------------------------------------------------- carousel and signs --
{
  const out = [];
  for (const [x, z] of [[1458, -139], [1461, -140], [1455.6, -140.2]]) { await visit(x, z, 0); s.hold('KeyW', 2.6); if (P.z < -145.2 && P.y < 6) out.push(`${x}, ${z} ends at ${at()}`); }
  t.ok(!out.length, `the wall below the ramp of the carousel stops people${list(out)}`);
}
await visit(1294, -190);
{
  read();
  const lost = ['KOVLER SEAL POOL', 'DAIRY BARN', 'MAIN BARN', 'FARM-IN-THE-ZOO', 'KOVLER LION HOUSE'].filter((w) => !words.includes(w));
  t.ok(signs.size > 60 && !blank.size && !lost.length, `all ${signs.size} signs show their words${list([...[...blank].map((b) => `a blank one: ${b}`), ...lost.map((w) => `nothing says ${w}`)])}`);
}

// ------------------------------------------------------------- seals and chimpanzees --
{
  const F = drawn(1294, -160, 30), bad = [], c = [1294.5, -166.6];
  for (const r of [15.5, 17.1, 18.7]) for (const a of [47, 53, 70, 82, 94, 106, 113, 128, 135]) { const q = (a * Math.PI) / 180, x = c[0] + Math.cos(q) * (r + 0.23), z = c[1] + Math.sin(q) * (r + 0.23), h = see(F, [x, 11, z], [x, 0, z]), y = W.floor(x, z, 10).y; if (!h || h.back || Math.abs(h.p[1] - y) > 0.06) bad.push(`${x.toFixed(1)}, ${z.toFixed(1)} ${h ? `drawn at ${h.p[1].toFixed(2)}, sat on at ${y.toFixed(2)}` : 'nothing'}`); }
  t.ok(!bad.length, `the benches at the seal pool have a seat${list(bad)}`);
  await visit(1477, 19.5);
  const A = drawn(1479, 9, 12), loose = [];
  for (const [x, z, r] of [[1478.4, 7.2, 1.5], [1480.4, 9.6, 1.1]]) {
    const top = see(A, [x, 14, z], [x, 0, z]), posts = [];
    for (let v = -r * 0.85; v <= r * 0.85; v += 0.05) for (const k of [-1, 1]) { const from = [x + k * (r + 0.1), top.p[1] - 0.6, z + v], h = see(A, from, [x, from[1], z + v], 2 * r); if (h && !posts.some((p) => Math.hypot(p[0] - h.p[0], p[2] - h.p[2]) < 0.4)) posts.push(h.p); }
    if (posts.length < 2) loose.push(`the one at ${x}, ${z} on ${posts.length}`);
  }
  t.ok(!loose.length, `the decks of the climbing frame rest on posts${list(loose)}`);
}
await visit(1364, -57.5);
{
  const sunk = [[1361.95, -59.55], [1361.95, -59.75], [1361.95, -59.95], [1362.05, -59.75]].filter(([x, z]) => W.floor(x, z, 6.4).y < 5.5).map((p) => p.join());
  t.ok(!sunk.length, `nobody sinks through the lawn at the flamingos' fence${list(sunk)}`);
}

// ------------------------------------------------- nobody gets into an enclosure --
const SEALS = [[1282.8, -171.6], [1286, -170.2], [1283.7, -160.7], [1289.4, -155.6], [1296.8, -154.5], [1303.5, -158], [1304.6, -161.5], [1304.4, -166], [1304.4, -172], [1303.5, -176.5], [1300.7, -178.5], [1295.5, -180.1], [1288.6, -178.6], [1284.8, -175.2]];
const rings = [...Object.keys(LET_OUT), 'swan', 'flamingo'].map((id) => [id, new Float32Array(PENS[id].ring.flat())]).concat([['seals', new Float32Array(SEALS.flat())]]), where = () => rings.find(([, r]) => inRing(r, P.x, P.z))?.[0];
{ // Leaps at full speed from roofs and banks, and a low roof that pushed people out through the wall: where one starts, and where to.
  const got = [], tries = [['seals', 1306.9, -163, 9.6, 1300, -163.4], ['seals', 1309.1, -172, 10, 1300, -178], ['polar', 1340, -440.6, 5.4, 1339, -446], ['polar', 1344.2, -441, 5.4, 1345.6, -444], ['gorilla', 1447.4, -5.9, 6.9, 1453.3, -11.7], ['gorilla', 1444.9, -8.9, 6.4, 1450.2, -14.2], ['macaque', 1296, -226.2, 7.4, 1294.5, -224.6], ['macaque', 1283.5, -243, 9, 1290.5, -243], ['wolf', 1212, -119, 8, 1212, -126], ['bear', 1212, -98, 8, 1212, -91]];
  for (const [id, x, z, y, tx, tz] of tries) for (const speed of [9, 5]) {
    await visit(x, z, 0, y);
    const low = W.floor(P.x, P.z, P.y + 0.1).kind !== 'roof';
    s.face(tx, tz);
    P.vx = -Math.sin(P.yaw) * speed; P.vz = -Math.cos(P.yaw) * speed;
    s.hold(speed > 5 ? ['KeyW', 'ShiftLeft', 'Space'] : ['KeyW', 'Space'], 1.1);
    // From the eaves beside the macaques one could walk over all the roofs around them.
    const out = where() ? `in with the ${where()}` : id === 'macaque' && low && W.floor(P.x, P.z, P.y + 0.1).kind === 'roof' ? 'onto the roofs around them' : id === 'polar' && P.z < -443.1 ? 'through the wall of the shelter' : null;
    if (out) { got.push(`${id} from ${x}, ${z} ${out} at ${at()}`); break; }
  }
  t.ok(!got.length, `none of ${tries.length} leaps from banks and roofs ends in an enclosure${list(got)}`);
}
{ // R, a jump on the map, a bike or a boat that is called, and getting off: none of them ends inside.
  const got = [];
  for (const [x, z] of [[1404, -151], [1359.4, -153.6], [1383.4, -175], [1348.2, -178.9], [1375, -152]]) { await visit(x, z, 0, 7.2); game.unstick(); s.frame(); if (where()) got.push(`R at ${x}, ${z} leads to the ${where()}`); }
  for (const [id, [x, z, yaw]] of Object.entries({ ...LET_OUT, swan: [1364.8, -86.4, 1.57], flamingo: [1379, -47.4, 1.57], seals: [1294.5, -184.5, Math.PI] })) {
    await visit(x, z, yaw);
    for (const turn of [0, -0.6]) {
      const stand = () => { game.arrive(x, z, yaw + turn); s.hold('KeyW', 1.4); P.vx = P.vz = 0; s.frame(); return !where(); };
      if (stand()) { game.unstick(); s.frame(); if (where()) got.push(`R at the ${id} leads to the ${where()}`); }
      for (const v of ['bike', 'boat']) { if (stand() && G.summon(v)) { s.frame(); if (where()) got.push(`a ${v} called at the ${id} comes with the ${where()}`); else if (v === 'bike') { s.hold('KeyW', 0.4); if (!where()) G.leave(); s.frame(); if (where()) got.push(`getting off at the ${id} ends with the ${where()}`); } } G.forget(); }
    }
  }
  for (const [id, r] of rings) { let x = 0, z = 0; for (let i = 0; i < r.length; i += 2) { x += (2 * r[i]) / r.length; z += (2 * r[i + 1]) / r.length; } await s.go(x, z); s.run(0.2); if (where() || G.riding) got.push(`a jump on the map to the ${id} ends ${where() ? 'inside' : `on a ${G.def.id}`}`); }
  t.ok(!got.length, `nothing puts anyone in with the animals${list([...new Set(got)])}`);
  await visit(1476, 265); // the lagoon beside the farm is for everybody
  t.ok(G.summon('boat') && Math.hypot(P.x - 1476, P.z - 265) < 60, `a boat still comes to the lagoon next door (${at()})`);
}
t.done();
