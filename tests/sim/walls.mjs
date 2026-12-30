// Long walls on a street without a door, and fronts with one hole a floor. Started by tests/tools/walls.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { parsePack } from '../../src/world/format';
import { cutCorners, dress, flankOf, floors, frontOf, lookOf, pageOf, settle } from '../../src/world/build/look';
import { PARTS } from '../../src/world/book/shelf';
import { KIND } from '../../src/world/book';
import { HUNG } from '../../src/world/hung';
import { inRing } from '../../src/world/collision';

const o = {}, A = process.argv.slice(2); while (A.length) { const k = A.shift().slice(2); o[k] = A[0] && !A[0].startsWith('--') ? A.shift() : true; }
const NAME = Object.fromEntries(Object.entries(KIND).map(([k, v]) => [v, k])), D = `${process.env.SIM_ROOT}/public/data`, pack = (f) => { const b = readFileSync(`${D}/${f}`), q = b[0] === 31 ? gunzipSync(b) : b; return parsePack(q.buffer.slice(q.byteOffset, q.byteOffset + q.byteLength)); };
const man = JSON.parse(readFileSync(`${D}/manifest.json`)), h = pack('houses.bin').a, book = (await Promise.all(Object.values(PARTS).map((p) => p.it ?? p.come()))).flat(), S = man.chunk, PLAY = Float32Array.from(man.play.flat()), W = [];
man.chunks.forEach(([i, j]) => {
  const a = pack(`c/${i}_${j}.bin`).a, cx = man.x0 + (i + 0.5) * S, cz = man.z0 + (j + 0.5) * S; if (!a.bstyle?.length) return;
  dress(a, h, j * man.nx + i, [cx, cz], book);
  for (const [x, z, whole] of HUNG) if (!whole && Math.abs(x - cx) < 200 && Math.abs(z - cz) < 200) for (let b = 0; b < a.bstyle.length; b++) { const s = a.rv0[a.pr0[a.bp0[b]]], e = a.rv0[a.pr0[a.bp0[b]] + 1]; if (inRing(Float32Array.from(a.vxy.subarray(s * 2, e * 2)), (x - cx) * 100, (z - cz) * 100)) a.bflag[b] |= 16; }
  cutCorners(a); settle(a, S);
  for (let b = 0; b < a.bstyle.length; b++) {
    const st = a.bstyle[b]; if (a.bflag[b] & 4 || st < 1 || st > 13) continue; const K = lookOf(a, b), q = a.bp0[b], s = a.rv0[a.pr0[q]], e = a.rv0[a.pr0[q] + 1], H = (a.pz1[q] - a.bgmed[b]) / 100, lv = floors(K, K.open, a.bfl[b], H, a.proof[q] < 0).n;
    for (let k = s; k < e; k++) {
      const m = k + 1 < e ? k + 1 : s, x = a.vxy[k * 2] / 100, z = a.vxy[k * 2 + 1] / 100, dx = a.vxy[m * 2] / 100 - x, dz = a.vxy[m * 2 + 1] / 100 - z, L = Math.hypot(dx, dz), f = a.vf[k]; if (L < 3 || (f & 3) !== 2) continue;
      const X = cx + x + dx / 2, Z = cz + z + dz / 2; if (!inRing(PLAY, X, Z)) continue;
      W.push({ x: X, z: Z, nx: -dz / L, nz: dx / L, L, H, lv, kind: NAME[st], era: K.era, page: !!pageOf(a, b), made: !!(a.bflag[b] & 16) || !!(f & 8), shop: K.open, door: !!(f & 4), K, F: frontOf(K, L, lv, K.open, !!(f & 4)), side: !(f & 4) && !!flankOf(a, b, k, K, L, frontOf(K, L, lv, K.open, false).bays)?.door });
    }
  }
});
const own = W.filter((w) => !w.page && !w.made), home = (w) => ['frame', 'brick', 'greystone', 'courtyard', 'modern'].includes(w.kind) && !w.shop;
const side = own.filter((w) => !w.door && w.L > 9), holes = own.filter((w) => home(w) && w.door && w.lv > 1 && w.L > 4.6 && w.L < 8 && !w.F.bays.length && !(w.K.plan & 3) && Math.floor((w.L - 0.35) / ({ 1: 3, 2: 3.5, 5: 3.3, 6: 3.2, 7: 2.9 }[w.K.win] ?? 2.45)) < 2);
const by = (L) => Object.entries(Object.groupBy(L, (w) => `${w.kind}${w.shop ? ' with shops' : ''} ${w.era < 1946 ? 'old' : 'new'}`)).map(([k, v]) => `${k} ${v.length}`).join(', ');
console.log(`walls on a street over 9 m without a door, by rule: ${side.length}, ${side.filter((w) => !w.side).length} of them without one at the side, either (${by(side.filter((w) => !w.side))})`); console.log(`fronts of homes by rule with one hole on every floor: ${holes.length} (${by(holes)})`);
if (o.spots) { let r = Number(o.seed ?? 1) * 7919 + 13; const rnd = () => ((r = (Math.imul(r, 1103515245) + 12345) >>> 0) >>> 8) / 16777216, L = (o.holes ? holes : side.filter((w) => (!o.bare || !w.side) && (!o.kind || w.kind === o.kind))).map((w) => [rnd(), w]).sort((a, b) => a[0] - b[0]).slice(0, Number(o.n ?? 20)).map((q) => q[1]);
  writeFileSync(o.spots, JSON.stringify(L.map((w) => { const d = Math.min(22, 8 + w.L * 0.45), t = 0.3, ex = w.x + w.nx * d - w.nz * d * t, ez = w.z + w.nz * d + w.nx * d * t; return [ex, ez, 2.2, Math.atan2(ex - w.x, ez - w.z), Math.atan2(Math.max(2.2, w.H * 0.45) - 2.2, d), `${w.kind}${w.shop ? ' shop' : ''} ${w.era} ${w.L.toFixed(0)}m`].map((v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)); }))); }
process.exit(0);
