// Checks every generated file in public/data. Run: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { audit, load } from './tools/streets.mjs';

const D = new URL('../public/data/', import.meta.url);
const T = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array, u4: Uint32Array, i4: Int32Array, f4: Float32Array };
export const read = (name) => parse(readFileSync(new URL(name, D)), name);
function parse(packed, name) {
  const b = gunzipSync(packed);
  const buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  assert.equal(b.subarray(0, 4).toString(), 'CHI1', name);
  const n = new DataView(buf).getUint32(4, true);
  const head = JSON.parse(b.subarray(8, 8 + n).toString());
  const a = {};
  for (const [k, [t, off, len]] of Object.entries(head.a)) a[k] = new T[t](buf, 8 + n + off, len);
  return { a, m: head.m };
}
const man = JSON.parse(readFileSync(new URL('manifest.json', D)));
const max = (a) => { let m = -Infinity; for (const v of a) if (v > m) m = v; return m; };

test('manifest lists exactly the chunk files on disk', () => {
  const files = readdirSync(new URL('c/', D)).sort();
  assert.deepEqual(files, man.chunks.map(([i, j]) => `${i}_${j}.bin`).sort());
  assert.ok(man.chunks.length > 400);
  assert.equal(man.chunks.reduce((s, c) => s + c[3], 0), man.counts.buildings);
});

test('every chunk is well formed', () => {
  for (const [i, j, , nb] of man.chunks) {
    const id = `${i}_${j}`;
    const { a } = read(`c/${id}.bin`);
    const nv = a.gk.length;
    assert.equal(a.gxy.length, nv * 2, id);
    assert.equal(a.gi.length % 3, 0, id);
    if (a.gi.length) assert.ok(max(a.gi) < nv, `${id} ground index`);
    if (a.wi.length) assert.ok(max(a.wi) < a.wk.length, `${id} water index`);
    assert.equal(a.sk.length % 6, 0, id);
    assert.ok(max(a.gk) < 48, `${id} class`);
    assert.equal(a.cls.length, 512 * 512, id);
    assert.equal(a.bstyle.length, nb, `${id} buildings`);
    assert.equal(a.bp0.length, nb + 1, id);
    assert.equal(a.bp0[nb], a.pz0.length, id);
    assert.equal(a.pr0[a.pr0.length - 1], a.rv0.length - 1, id);
    assert.equal(a.rv0[a.rv0.length - 1] * 2, a.vxy.length, id);
    assert.equal(a.hgt.length, 129 * 129, `${id} terrain`);
    if (a.di) {
      assert.ok(max(a.di) < a.dk.length, `${id} deck index`);
      assert.equal(a.dxy.length, a.dk.length * 2, id);
      assert.equal(a.dt.length, a.dk.length, id);
      assert.equal(a.dex.length, a.dek.length * 4, id);
    }
    if (a.t0) assert.equal(a.t0[a.t0.length - 1], a.tz.length, `${id} rails`);
    for (const [x, ...rest] of [['tx', 'ty', 'th', 'tr'], ['cx', 'cy', 'ca', 'cv'], ['px', 'py', 'pt', 'pa', 'pv']]) if (a[x]) for (const k of rest) assert.equal(a[k].length, a[x].length, `${id} ${k}`);
    for (let r = 0; r + 1 < a.rv0.length; r++) assert.ok(a.rv0[r + 1] - a.rv0[r] >= 3, `${id} ring ${r}`);
    for (let q = 0; q < a.pz0.length; q++) assert.ok(a.pz1[q] > a.pz0[q], `${id} part ${q} height ${a.pz0[q]} ${a.pz1[q]}`);
  }
});

test('ground triangles cover each chunk without gaps or overlaps', () => {
  // Ground and water together, against the mapped area of the class raster. Ground is left out under buildings.
  const bad = [];
  for (const [i, j] of man.chunks) {
    const { a } = read(`c/${i}_${j}.bin`);
    const area = (xy, idx) => {
      let s = 0;
      for (let t = 0; t < idx.length; t += 3) {
        const [p, q, r] = [idx[t] * 2, idx[t + 1] * 2, idx[t + 2] * 2];
        const d = (xy[q] - xy[p]) * (xy[r + 1] - xy[p + 1]) - (xy[r] - xy[p]) * (xy[q + 1] - xy[p + 1]);
        assert.ok(d <= 0, `${i}_${j} triangle ${t / 3} faces down`);
        s -= d / 2;
      }
      return s * (256 / 65535) ** 2;
    };
    const total = area(a.gxy, a.gi) + area(a.wxy, a.wi);
    let n = 0;
    for (const c of a.cls) if (c) n++;
    n /= 4;
    if (total > 256 * 256 * 1.0005 || total > 1.01 * n + 30 || total < 0.5 * n) bad.push(`${i}_${j}: ${total.toFixed(0)} of ${n.toFixed(0)} m2`);
  }
  assert.deepEqual(bad, []);
});

test('there is ground wherever no building stands', () => {
  // Every 2 m: a mapped spot needs ground, water or a building. Buildings may reach over from the next chunk.
  const N = 128, C = man.chunk, nx = man.nx * N, seen = new Uint8Array(nx * man.nz * N), want = new Uint8Array(seen.length);
  const paint = (x0, x1, z0, z1, inside) => { for (let r = Math.max(0, Math.ceil(z0 / 2 - 0.5)); r <= Math.min(man.nz * N - 1, z1 / 2 - 0.5); r++) for (let c = Math.max(0, Math.ceil(x0 / 2 - 0.5)); c <= Math.min(nx - 1, x1 / 2 - 0.5); c++) if (!seen[r * nx + c] && inside(c * 2 + 1, r * 2 + 1)) seen[r * nx + c] = 1; };
  for (const [i, j] of man.chunks) {
    const { a } = read(`c/${i}_${j}.bin`), X = i * C, Z = j * C, q = C / 65535;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) want[(j * N + r) * nx + i * N + c] = a.cls[(r * 4 + 2) * 512 + c * 4 + 2];
    for (const [xy, idx] of [[a.gxy, a.gi], [a.wxy, a.wi]]) for (let t = 0; t < idx.length; t += 3) {
      const [ax, az, bx, bz, cx, cz] = [idx[t], idx[t + 1], idx[t + 2]].flatMap((v) => [X + xy[v * 2] * q, Z + xy[v * 2 + 1] * q]);
      paint(Math.min(ax, bx, cx), Math.max(ax, bx, cx), Math.min(az, bz, cz), Math.max(az, bz, cz), (x, z) => (bx - ax) * (z - az) - (bz - az) * (x - ax) <= 0.02 && (cx - bx) * (z - bz) - (cz - bz) * (x - bx) <= 0.02 && (ax - cx) * (z - cz) - (az - cz) * (x - cx) <= 0.02);
    }
    for (let b = 0; b < a.bstyle.length; b++) for (let p = a.bp0[b]; p < a.bp0[b + 1]; p++) {
      const s = a.rv0[a.pr0[p]], n = a.rv0[a.pr0[p] + 1] - s, xs = [], zs = [];
      for (let k = 0; k < n; k++) { xs.push(X + C / 2 + a.vxy[(s + k) * 2] / 100); zs.push(Z + C / 2 + a.vxy[(s + k) * 2 + 1] / 100); }
      paint(Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), (x, z) => { let on = false; for (let k = 0, l = n - 1; k < n; l = k++) if (zs[k] > z !== zs[l] > z && x < ((xs[l] - xs[k]) * (z - zs[k])) / (zs[l] - zs[k]) + xs[k]) on = !on; return on; });
    }
  }
  const holes = {};
  const inner = (k) => { // where people can go: inside the border
    const x = man.x0 + (k % nx) * 2 + 1, z = man.z0 + Math.floor(k / nx) * 2 + 1, R = man.play;
    let on = false;
    for (let a = 0, b = R.length - 1; a < R.length; b = a++) if (R[a][1] > z !== R[b][1] > z && x < ((R[b][0] - R[a][0]) * (z - R[a][1])) / (R[b][1] - R[a][1]) + R[a][0]) on = !on;
    return on;
  };
  for (let k = 0; k < seen.length; k++) if (want[k] && !seen[k] && inner(k)) { const id = `${Math.floor((k % nx) / N)}_${Math.floor(k / nx / N)}`; holes[id] = (holes[id] ?? 0) + 4; }
  assert.deepEqual(Object.entries(holes).filter(([, m2]) => m2 > 60).map(([id, m2]) => `${id}: ${m2} m2`), []);
});

test('far tiles cover the same buildings', () => {
  let n = 0;
  for (const [I, J] of man.fars) {
    const { a } = read(`far/${I}_${J}.bin`);
    n += a.bstyle.length;
    assert.equal(a.bch.length, a.bstyle.length);
    assert.ok(max(a.bch) < man.nx * man.nz);
  }
  assert.ok(n > man.counts.buildings * 0.6);
});

test('neighbouring chunks agree on terrain along their shared edge', () => {
  const H = new Map(man.chunks.map(([i, j]) => [`${i}_${j}`, read(`c/${i}_${j}.bin`).a.hgt]));
  let worst = 0;
  for (const [i, j] of man.chunks) {
    const a = H.get(`${i}_${j}`), r = H.get(`${i + 1}_${j}`), d = H.get(`${i}_${j + 1}`);
    for (let k = 0; k < 129; k++) {
      if (r) worst = Math.max(worst, Math.abs(a[k * 129 + 128] - r[k * 129]));
      if (d) worst = Math.max(worst, Math.abs(a[128 * 129 + k] - d[k]));
    }
  }
  assert.ok(worst <= 1, `${worst} cm`);
});

test('the files that belong to the whole map are there and make sense', () => {
  const ov = read('overview.bin'), { w, h } = man.overview;
  assert.equal(ov.a.cls?.length ?? Object.values(ov.a).find((v) => v.length === w * h)?.length, w * h, 'overview raster');
  assert.ok(Object.keys(read('far/decks.bin').a).length > 2, 'far decks');
  for (const f of ['skyline.bin', 'streets.bin']) assert.ok(Object.values(read(f).a).some((v) => v.length > 100), f);
  const { courts, groups } = JSON.parse(readFileSync(new URL('courts.json', D)));
  assert.ok(courts.length > 100 && groups.length > 30, `${courts.length} courts`);
  for (const c of courts) assert.ok(c.g < groups.length && c.h.length === (c.n[0] + 1) * (c.n[1] + 1) && c.l > 2 && c.w > 2, `court at ${c.x}, ${c.z}`);
  const n = JSON.parse(readFileSync(new URL('names.json', D)));
  assert.ok(n.hoods.length > 10 && n.streets.names.length > 200 && n.trains.length >= 4);
  for (const l of n.streets.lines) assert.ok(l[0] < n.streets.names.length && l.length >= 5);
  for (const t of n.trains) assert.ok(t.stops.length >= 2 && t.p.length % 3 === 0);
});

test('the survey of the ground for routes fits the map', () => {
  const { a: { ways }, m } = read('ways.bin'), { overview: o, x0, z0 } = man, at = (x, z) => ways[Math.floor((z - z0) / m.res) * m.w + Math.floor((x - x0) / m.res)];
  assert.equal(ways.length, m.w * m.h);
  assert.ok(Math.abs(m.w * m.res - o.w * o.res) <= m.res && Math.abs(m.h * m.res - o.h * o.res) <= m.res, `${m.w} by ${m.h} squares of ${m.res} m`);
  let stand = 0, shut = 0;
  for (const v of ways) if (v & 1) { stand++; if (v & 0xf0) shut++; }
  assert.ok(stand > ways.length * 0.3 && stand < ways.length * 0.8, `${stand} squares to stand on`);
  assert.ok(shut > 5000 && shut < stand * 0.15 /* 9.7 % before the 188 km of fences and walls came in, 14.0 % with them */, `${shut} squares beside a fence or a wall`);
  assert.ok(!(at(2600, -500) & 1) && at(2067, 655) & 1 && at(-459, -3018) & 1, 'the lake, the path at the beach, a corner by the ballpark');
});

// What nobody should ever see in the streets, for every parked car, sign, lamp and tree of the map. `node tests/tools/streets.mjs --max 20`
// lists the places. Where a number is not 0, the reason stands next to it.
const MAY = {
  'car on an expressway or ramp': 0, 'car on or under a bridge': 0, 'car in a junction': 0, 'car at a hydrant': 0, 'cars in each other': 0, 'car in something': 0,
  'car not on pavement': 8, // a corner of the car on the curb, or at the edge of the map
  'car on a crosswalk': 25, // within 25 cm of the line people walk along, not on the paint
  'car within 9 m of a stop line or crosswalk': 260, // of 47,000. Where the law has 20 feet the rule has 4.5 to 5.5 m, which is what one sees
  'car at a bus stop': 3, 'car across an alley or driveway': 14, // the lane runs along behind the sidewalk
  'car against a tree': 8, 'car in a wall': 18, // in tight lots, closer than 15 cm
  'car on tracks': 8, // below the L, on spurs that are paved over
  'car at an angle to the street': 40, // parked nose to the curb, as the map says there, or in the bend of a street
  'car facing the traffic': 6, 'car far from the curb': 6,
  'in the roadway': 6, // bus stops on islands
  'in water': 0, 'in a wall': 0, 'tree at a pole': 0, 'on or below a bridge': 0,
  'two things in one place': 4, 'sunk or floating': 10, // long docks and benches on a slope, by half a step
  'stop without a sign': 6, 'light without a mast': 5, // the street bends right at the line
  'two streets have green together': 2, 'street without lamps': 2, 'wall across a lane': 1,
};
test('cars, signs and lamps stand where they belong', () => {
  const M = load(fileURLToPath(D)), out = audit(M);
  assert.ok(M.cars.length > 40000 && M.props.length > 15000 && M.links.length > 2000);
  for (const [k, l] of Object.entries(out)) assert.ok(l.length <= (MAY[k] ?? 0), `${k}: ${l.length}, e.g. ${l.slice(0, 8).map((q) => `${q[0].toFixed(0)},${q[1].toFixed(0)} ${q[2]}`).join('  ')}`);
});

test('no file has the marks of an unfinished merge', () => {
  const R = new URL('../', import.meta.url), bad = [], text = /\.(ts|[mc]?js|css|html|json|md|py|sh)$/;
  const look = (d) => { for (const e of readdirSync(new URL(d, R), { withFileTypes: true })) { const f = d + e.name; if (e.isDirectory()) { if (d && e.name !== 'out') look(`${f}/`); } else if (text.test(f) && /^(<{7} |>{7} )/m.test(readFileSync(new URL(f, R), 'utf8'))) bad.push(f); } };
  for (const d of ['', 'src/', 'tests/', 'docs/', 'pipeline/', 'tools/', 'trailer/']) look(d);
  assert.deepEqual(bad, []);
});

test('gardens lie on the map, each with an outline', () => {
  const { a, m } = read('green.bin'), n = a.gk.length, x1 = man.x0 + man.nx * man.chunk, z1 = man.z0 + man.nz * man.chunk;
  assert.equal(m.x0, man.x0); assert.equal(m.z0, man.z0);
  assert.ok(n > 300 && a.ga.length === n && a.go.length === n + 1 && a.go[n] * 2 === a.gxy.length, `${n} gardens`);
  for (let i = 0; i < n; i++) {
    assert.ok(a.gk[i] >= 1 && a.gk[i] <= 4 && a.go[i + 1] - a.go[i] >= 3, `garden ${i}`);
    for (let c = a.go[i]; c < a.go[i + 1]; c++) { const x = a.gxy[c * 2] / 8, z = a.gxy[c * 2 + 1] / 8; assert.ok(x > man.x0 - 60 && x < x1 + 60 && z > man.z0 - 60 && z < z1 + 60, `garden ${i} at ${x}, ${z}`); }
    // Corners are kept in 16 bits. One that did not fit would lie on the other side of the city, and the garden would cover half of it.
    let area = 0; for (let c = a.go[i], q = a.go[i + 1] - 1; c < a.go[i + 1]; q = c++) area += (a.gxy[q * 2] * a.gxy[c * 2 + 1] - a.gxy[c * 2] * a.gxy[q * 2 + 1]) / 128; assert.ok(Math.abs(area) < 40000, `garden ${i} has ${Math.abs(area).toFixed(0)} square metres`);
  }
  assert.equal(a.ho[a.ho.length - 1] * 2, a.hxy.length); assert.equal(a.sk.length * 2, a.sxy.length);
});

test('fences lie on the map, not too long, and leave streets and paths free', () => {
  const { a, m } = read('fences.bin'), n = a.fk.length, { a: o } = read('overview.bin'), { w, res } = man.overview, x1 = man.x0 + man.nx * man.chunk, z1 = man.z0 + man.nz * man.chunk; let on = 0, all = 0;
  assert.equal(m.x0, man.x0); assert.equal(m.z0, man.z0);
  assert.ok(n > 2500 && a.fh.length === n && a.ft.length === n && a.fo.length === n + 1 && a.fo[n] * 2 === a.fxy.length, `${n} fences`);
  for (let i = 0; i < n; i++) {
    assert.ok(a.fk[i] <= 12 && a.fh[i] >= 3 && a.fh[i] <= 36 && a.fo[i + 1] - a.fo[i] >= 2, `fence ${i}`); let long = 0;
    for (let c = a.fo[i]; c < a.fo[i + 1]; c++) {
      const x = a.fxy[c * 2] / 8, z = a.fxy[c * 2 + 1] / 8; assert.ok(x > man.x0 && x < x1 && z > man.z0 && z < z1, `fence ${i} at ${x}, ${z}`); if (c + 1 === a.fo[i + 1]) break;
      const X = a.fxy[c * 2 + 2] / 8, Z = a.fxy[c * 2 + 3] / 8, l = Math.hypot(X - x, Z - z); long += l;
      for (let t = 0.5; t < l; t++) { all++; const k = o.cls[Math.floor((z + ((Z - z) * t) / l - man.z0) / res) * w + Math.floor((x + ((X - x) * t) / l - man.x0) / res)]; if (k === 1 || k === 2) on++; } // two metres to a square: a fence at the curb is in the street now and then
    }
    assert.ok(long < 2500, `fence ${i} is ${long.toFixed(0)} m long`);
  }
  assert.ok(on / all < 0.02, `${on} of ${all} metres stand in a street`);
});

// ------------------------------------------------------------- the city around the map
const around = JSON.parse(readFileSync(new URL('beyond/index.json', D))), farBin = readFileSync(new URL('beyond/far.bin', D));
const tileOf = ([, , at, size], i) => parse(farBin.subarray(at, at + size), `beyond tile ${i}`);
/** Middles of the outlines in a pack of buildings, in world metres. */
const middles = ({ a, m }) => Array.from(a.bstyle ?? [], (_, b) => { const s = a.rv0[a.pr0[a.bp0[b]]], n = a.rv0[a.pr0[a.bp0[b]] + 1] - s; let x = 0, z = 0; for (let k = s; k < s + n; k++) { x += a.vxy[k * 2]; z += a.vxy[k * 2 + 1]; } return [m.cx + (x / n) * 0.02, m.cz + (z / n) * 0.02]; });
const onMap = (() => { const { a } = read('overview.bin'), { w, h, res } = man.overview; return (x, z) => { const u = Math.floor((x - man.x0) / res), v = Math.floor((z - man.z0) / res); return u >= 0 && v >= 0 && u < w && v < h ? a.cls[v * w + u] : 0; }; })();

test('around the map: the index lists what is there, and every tile is well formed', () => {
  assert.deepEqual(readdirSync(new URL('beyond/', D)).filter((f) => /_/.test(f)).sort(), [...around.near.map(([i, j]) => `${i}_${j}.bin`), ...around.rows.filter((r) => r[3]).map(([i, j]) => `r${i}_${j}.bin`)].sort());
  assert.equal(around.far.at(-1)[2] + around.far.at(-1)[3], farBin.length);
  assert.equal(around.x0 + around.around * around.tile, man.x0, 'its tiles carry on the far tiles of the map');
  assert.equal(around.z0 + around.around * around.tile, man.z0);
  assert.equal(around.tile, man.far * man.chunk);
  // Every tile lies in one square of rows at most, and in the files each tile has as many of everything as the counts say.
  const own = new Set(); let rows = 0, lamps = 0;
  for (const [i, j, n] of around.rows) for (let q = 0; q < n * n; q++) { const k = `${i + (q % n)} ${j + Math.floor(q / n)}`; assert.ok(!own.has(k), k); own.add(k); }
  const whole = (a, f, groups) => { for (const [c, ...names] of groups) { const n = a[c].reduce((s, v) => s + v, 0); assert.equal(a[c].length, a.ti.length); for (const k of names) assert.equal(a[k]?.length ?? 0, n, `${f} ${k}`); } };
  for (const [i, j, n, has] of around.rows) if (has) {
    const { a } = read(`beyond/r${i}_${j}.bin`); whole(a, `r${i}_${j}`, [['rn', 'rx', 'rz', 'rl', 'rw', 'ra', 'ry', 'rh', 'rs', 'rd', 'rp'], ['kn', 'kx', 'ky', 'kg', 'kh', 'kr']]);
    assert.ok(a.ti.every((v) => v >= i && v < i + n) && a.tj.every((v) => v >= j && v < j + n), `r${i}_${j}`); rows += a.rx?.length ?? 0;
  }
  { const { a } = read('beyond/lights.bin'); whole(a, 'lights', [['mn', 'mx', 'mz', 'my', 'mk'], ['vn', 'vx', 'vz', 'vu', 'vw', 'vy', 'vs']]); lamps = a.mx.length; }
  assert.ok(rows > 50000 && lamps > 50000, `${rows} rows, ${lamps} lamps`);
  const { a, m } = read('beyond/plan.bin');
  assert.equal(a.a.length, m.aw * m.ah); assert.equal(a.b.length, m.bw * m.bh);
  assert.equal(a.lx.length, a.ln.reduce((s, n) => s + n, 0) * 2); assert.equal(a.ly.length * 2, a.lx.length);
  assert.ok(max(a.a) < 48 && max(a.di) < a.dk.length);
});

test('no building stands both on the map and around it, or in the skyline as well', () => {
  const all = [...around.far.map((f, i) => tileOf(f, i)), ...around.near.map(([i, j]) => read(`beyond/${i}_${j}.bin`))].flatMap(middles);
  const twice = all.filter(([x, z]) => [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]].every(([u, v]) => onMap(x + u, z + v)));
  assert.ok(all.length > 30000 && all.every(([x, z]) => Number.isFinite(x + z)), `${all.length} buildings`);
  assert.deepEqual(twice, []);
  // Towers: outlines that begin at the ground, against the middles of the others.
  const { a, m } = read('skyline.bin'), T = [];
  for (let i = 0, o = 0; i < a.rn.length; o += a.rn[i++]) if (!a.y0[i]) T.push(Array.from({ length: a.rn[i] }, (_, k) => [a.xy[(o + k) * 2] * m.unit + m.cx, a.xy[(o + k) * 2 + 1] * m.unit + m.cz]));
  const within = (r, x, z) => { let on = false; for (let k = 0, l = r.length - 1; k < r.length; l = k++) if (r[k][1] > z !== r[l][1] > z && x < ((r[l][0] - r[k][0]) * (z - r[k][1])) / (r[l][1] - r[k][1]) + r[k][0]) on = !on; return on; };
  const near = all.filter(([x, z]) => x > -1600 && x < 4700 && z > 2000 && z < 6800), hit = near.filter(([x, z]) => T.some((r) => Math.abs(r[0][0] - x) < 200 && Math.abs(r[0][1] - z) < 200 && within(r, x, z)));
  assert.ok(T.length > 400 && hit.length < 6, `${hit.length} of ${near.length} stand in one of ${T.length} towers: ${JSON.stringify(hit.slice(0, 5))}`);
});

test('the download stays small', () => {
  const size = (p) => readFileSync(new URL(p, D)).length, MB = 1e6;
  assert.ok(size('overview.bin') < 3.2 * MB && size('skyline.bin') < 0.4 * MB, 'what the first picture needs');
  assert.ok(size('beyond/plan.bin') + size('beyond/far.bin') < 2.6 * MB, 'what is loaded after it');
  assert.ok(size('beyond/lights.bin') < 0.8 * MB, 'and when it gets dark');
  assert.ok(size('beyond/wide.bin') < 0.7 * MB, 'and in the air');
  for (const [i, j, , has] of around.rows) if (has) assert.ok(size(`beyond/r${i}_${j}.bin`) < 0.16 * MB, `r${i}_${j}`);
  for (const [i, j] of around.near) assert.ok(size(`beyond/${i}_${j}.bin`) < 0.15 * MB, `${i}_${j}`);
});

test('ladders and doors of closed courts are on the map and of a size one can climb', () => {
  const { a } = read('ladders.bin'), n = a.yaw.length, x1 = man.x0 + man.nx * man.chunk, z1 = man.z0 + man.nz * man.chunk, inside = (x, z) => x > man.x0 && x < x1 && z > man.z0 && z < z1;
  assert.ok(n > 1000 && a.xz.length === n * 2 && a.y.length === n * 2, `${n} ladders`);
  for (let i = 0; i < n; i++) { const h = (a.y[i * 2 + 1] - a.y[i * 2]) / 100; assert.ok(inside(a.xz[i * 2] / 100, a.xz[i * 2 + 1] / 100) && h > 1.6 && h < 16.5 && Math.abs(a.yaw[i]) < 31417, `ladder ${i} is ${h} m long`); }
  assert.ok(a.stair.length > 20 && a.door.length === a.stair.length * 2);
  // A door leads to the street close by, not across the city.
  for (let i = 0; i < a.door.length; i += 4) { const [x, z, u, v] = [0, 1, 2, 3].map((k) => a.door[i + k] / 100); assert.ok(inside(x, z) && inside(u, v) && Math.hypot(u - x, v - z) < 160, `door at ${x}, ${z} leads ${Math.hypot(u - x, v - z).toFixed(0)} m away`); }
});

test('the word lists of the book keep their order, and new words stand at the end', () => {
  // Thousands of fronts in src/world/book/*-photos.ts are rows of letters, and every letter is a place in one of these lists. A word in the middle would change them all without an error.
  const s = readFileSync(new URL('../src/world/book/index.ts', import.meta.url), 'utf8'), src = readFileSync(new URL('../src/world/book/photo.ts', import.meta.url), 'utf8');
  const words = (n) => { const t = s.match(new RegExp(`export const ${n} = ([\\[{][\\s\\S]*?[\\]}]) as const`))[1]; return t[0] === '[' ? [...t.matchAll(/'(\w+)'/g)].map((m) => m[1]) : [...t.matchAll(/(\w+):/g)].map((m) => m[1]); };
  const was = { KIND: 'garage frame brick greystone courtyard store modern industrial bigbox civic towerOld towerConcrete towerGlass church deck canopy', TRIM: 'limestone grey cream brown white dark green red', FRAME: 'black white green brown cream grey oxblood bronze', METAL: 'black green brown cream', WINDOW: 'tall pair triple small steel wide class slider french',
    OVER: 'stone arch round brick hood none wood full fifties', CREST: 'coping metal stone step curve gable mansard piers', ENTRY: 'none hood posts piers wide stack awning canopy slab', EDGE: 'none band frieze corbel', BAY: 'none slant square turret',
    TRADES: 'none tavern restaurant taqueria pizza cafe cleaner hair clothes grocer bakery bank dentist books hardware florist liquor nails optician phone furniture realty tailor pet bike laundry gym noodles jeweler gallery' };
  for (const [n, w] of Object.entries(was)) assert.deepEqual(words(n).slice(0, w.split(' ').length), w.split(' '), `${n} in src/world/book/index.ts: new words go to the end`);
  assert.ok(src.match(/const ORDER = '([^']*)'/)[1].startsWith('kind wall wall2 floors base trim frame win head top edge metal bay door porch marks set more sells month month2 more2 attic leaf more3 dormer paint cloth row'), 'new letters go to the end');
  assert.ok(src.match(/WALL = \[([\s\S]*?)\];/)[1].match(/0x[0-9a-f]{6}/g).length >= 39, 'no colour of the palette may go');
});
test('houses.bin knows every house of the chunks, and its colours are the ones of the palette', () => {
  const h = read('houses.bin').a, man = JSON.parse(readFileSync(new URL('manifest.json', D), 'utf8')), n = h.seed.length;
  assert.equal(h.at.length, man.nx * man.nz + 1);
  for (const k of ['style', 'tone', 'row', 'trade', 'num', 'year', 'home']) assert.equal(h[k].length, n, k);
  const seen = JSON.parse(readFileSync(new URL('../pipeline/colors.json', import.meta.url), 'utf8')).colors, src = readFileSync(new URL('../src/world/palette.ts', import.meta.url), 'utf8').split('const SEEN = [')[1].split('].map(hex)')[0];
  assert.deepEqual([...src.matchAll(/0x([0-9a-f]{6})/g)].map((m) => m[1]), seen, 'colors.json and palette.ts list the same colours');
  const flats = h.home.filter((v, i) => (h.style[i] & 15) > 0 && (v & 15) > 0).length; assert.ok(flats > 25000, `flats of ${flats} homes`);
});
