// What the rules make of every house, read from the files in public/data without a world. Started by tests/tools/census.mjs.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { parsePack } from '../../src/world/format';
import { cutCorners, dress, floors, lookOf, paintOf, settle } from '../../src/world/build/look';
import { eaveOf, roofParams } from '../../src/world/build/roofs';
import { PARTS } from '../../src/world/book/shelf';
import { HUNG } from '../../src/world/hung';
import { inRing, roofY } from '../../src/world/collision';
import { KIND } from '../../src/world/book';

const NAME = Object.fromEntries(Object.entries(KIND).map(([k, v]) => [v, k])), D = `${process.env.SIM_ROOT}/public/data`, pack = (f) => { const b = readFileSync(`${D}/${f}`), q = b[0] === 31 ? gunzipSync(b) : b; return parsePack(q.buffer.slice(q.byteOffset, q.byteOffset + q.byteLength)); };
/** Every building of the map: where its longest front is, which way that looks, its measures, its look and whether anybody has written or built something about it. */
export async function census() {
  const man = JSON.parse(readFileSync(`${D}/manifest.json`)), h = pack('houses.bin').a, book = (await Promise.all(Object.values(PARTS).map((p) => p.it ?? p.come()))).flat(), out = [], S = man.chunk;
  man.chunks.forEach(([i, j], n) => {
    const a = pack(`c/${i}_${j}.bin`).a, cx = man.x0 + (i + 0.5) * S, cz = man.z0 + (j + 0.5) * S; if (!a.bstyle?.length) return;
    dress(a, h, j * man.nx + i, [cx, cz], book); cutCorners(a); settle(a, S);
    const hung = HUNG.filter(([x, z]) => Math.abs(x - cx) < 200 && Math.abs(z - cz) < 200).map(([x, z]) => [(x - cx) * 100, (z - cz) * 100]);
    for (let b = 0; b < a.bstyle.length; b++) {
      const s = a.rv0[a.pr0[a.bp0[b]]], e = a.rv0[a.pr0[a.bp0[b]] + 1], ring = Float32Array.from(a.vxy.subarray(s * 2, e * 2)); let area = 0, best = null, all = 0, top = 0;
      for (let k = s; k < e; k++) {
        const m = k + 1 < e ? k + 1 : s, x = a.vxy[k * 2] / 100, z = a.vxy[k * 2 + 1] / 100, dx = a.vxy[m * 2] / 100 - x, dz = a.vxy[m * 2 + 1] / 100 - z, L = Math.hypot(dx, dz); area += (x * dz - z * dx) / 2;
        if ((a.vf[k] & 3) === 2) { all += L; if (!best || L + (a.vf[k] & 4 ? 30 : 0) > best.w) best = { w: L + (a.vf[k] & 4 ? 30 : 0), L, x: cx + x + dx / 2, z: cz + z + dz / 2, nx: -dz / L, nz: dx / L }; }
      }
      for (let q = a.bp0[b]; q < a.bp0[b + 1]; q++) top = Math.max(top, a.pz1[q] - a.bgmed[b]);
      const K = lookOf(a, b), H = top / 100, roof = roofParams(a, a.bp0[b]), eave = roof ? eaveOf(a, a.bp0[b], roof) - a.bgmed[b] / 100 : H, page = !!a.page?.[b];
      out.push({ i, j, b, kind: NAME[a.bstyle[b]], K, paint: paintOf(a, b).front, year: K.year, era: K.era, area: Math.abs(area), H, eave, blank: roof && best ? Math.min(...[-0.5, 0.5].map((t) => roofY(roof, best.x - cx + best.nz * t * (best.L - 0.6), best.z - cz - best.nx * t * (best.L - 0.6)))) - a.bgmed[b] / 100 - eave : 0, fl: a.bfl[b], front: best, all, page, made: !!(a.bflag[b] & 16) || hung.some(([x, z]) => inRing(ring, x, z)), gone: !!(a.bflag[b] & 4), shop: !!(a.bflag[b] & 1), pitched: a.proof[a.bp0[b]] >= 0, n: floors(K, K.open, a.bfl[b], H, a.proof[a.bp0[b]] < 0).n, parts: a.bp0[b + 1] - a.bp0[b], at: [cx + ring[0] / 100, cz + ring[1] / 100] });
    }
  });
  return out;
}
if (!process.env.SIM_QUIET) {
  const args = process.argv.slice(2), A = (await census()).filter((h) => h.front), T = new Map(), late = A.filter((h) => h.era > 1945 && h.kind !== 'garage');
  const dec = (y) => (y < 1965 ? '46-64' : y < 1985 ? '65-84' : y < 1998 ? '85-97' : y < 2009 ? '98-08' : y < 2016 ? '09-15' : '16-');
  if (args[0] === 'list') {
    const { play } = JSON.parse(readFileSync(`${D}/manifest.json`)), at = (x, z) => { let c = false; for (let i = 0, j = play.length - 1; i < play.length; j = i++) if (play[i][1] > z !== play[j][1] > z && x < ((play[j][0] - play[i][0]) * (z - play[i][1])) / (play[j][1] - play[i][1]) + play[i][0]) c = !c; return c; };
    let q = Number(process.env.SEED ?? 5); const r = () => (q = (q * 16807) % 2147483647) / 2147483647, plain = late.filter((h) => !h.page && !h.made && !h.gone && at(h.front.x, h.front.z)), out = [];
    for (const a of args.slice(1)) {
      const [kind, when, n = 20, from = 0, to = 1e9] = a.split(':'), L = plain.filter((h) => (kind === '-' || kind.split(',').includes(h.kind)) && (when === '-' || dec(h.era) === when) && h.front.L >= Number(from) && h.front.L < Number(to));
      out.push(...L.map((h) => [r(), h]).sort((a, b) => a[0] - b[0]).slice(0, Number(n)).map(([, h]) => h));
    }
    // Views for tour.cjs: from across the street, a little to one side.
    console.log(JSON.stringify(out.map((h) => { const f = h.front, d = Math.min(26, Math.max(11, f.L * 0.62, h.H * 0.75)), t = Math.min(4, f.L * 0.2), x = f.x + f.nx * d - f.nz * t, z = f.z + f.nz * d + f.nx * t; return [+x.toFixed(1), +z.toFixed(1), 1.7, +Math.atan2(x - f.x, z - f.z).toFixed(3), +Math.min(0.5, Math.max(0.05, Math.atan2(h.H * 0.45 - 1.7, d))).toFixed(3), `${h.kind} ${h.year || '~' + h.era} ${f.L.toFixed(0)}x${h.H.toFixed(0)}m ${h.n}fl ${f.x.toFixed(0)},${f.z.toFixed(0)}`]; })));
  } else {
    for (const h of late) { const k = `${h.kind.padEnd(14)} ${dec(h.era)}`, t = T.get(k) ?? T.set(k, { all: 0, page: 0, made: 0, rule: 0, wide: 0, shop: 0, big: 0 }).get(k), own = h.page || h.made || h.gone; t.all++; if (h.page) t.page++; else if (h.made || h.gone) t.made++; if (!own) { t.rule++; if (h.front.L > 13.5) t.wide++; if (h.front.L > 40) t.big++; if (h.shop) t.shop++; } }
    console.table(Object.fromEntries([...T].sort()));
  }
  process.exit(0);
}
