// Checks every generated file in public/data. Run: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const D = new URL('../public/data/', import.meta.url);
const T = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array, u4: Uint32Array, i4: Int32Array, f4: Float32Array };
export function read(name) {
  const b = gunzipSync(readFileSync(new URL(name, D)));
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
  const n = JSON.parse(readFileSync(new URL('names.json', D)));
  assert.ok(n.hoods.length > 10 && n.streets.names.length > 200 && n.trains.length >= 4);
  for (const l of n.streets.lines) assert.ok(l[0] < n.streets.names.length && l.length >= 5);
  for (const t of n.trains) assert.ok(t.stops.length >= 2 && t.p.length % 3 === 0);
});
