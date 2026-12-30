// What becomes of the porches that the pages ask for. Started by tests/tools/porches.mjs.
import './env.mjs';
import { readFileSync } from 'node:fs';
import { PORCH, cutCorners, dress, settle } from '../../src/world/build/look';
import { buildProps } from '../../src/world/build/props';
import { tally } from '../../src/world/build/backs';
import { HeightGrid } from '../../src/world/build/ground';
import { loadPack } from '../../src/world/format';
import { pages } from '../../src/world/book/shelf';

const rule = process.argv.includes('--rule'), list = process.argv[2] === '--list' ? process.argv[3] : '', man = JSON.parse(readFileSync(new URL('public/data/manifest.json', `file://${process.env.SIM_ROOT}/`), 'utf8')), S = man.chunk, BOOK = await pages(), looks = (await loadPack('data/houses.bin')).a, R = [], T = {}, NAME = Object.fromEntries(Object.entries(PORCH).map(([k, v]) => [v, k.toLowerCase()]));
for (const [i, j] of man.chunks) {
  const p = await loadPack(`data/c/${i}_${j}.bin`), a = p.a; if (!a.bstyle) continue; const x0 = man.x0 + i * S, z0 = man.z0 + j * S; dress(a, looks, j * man.nx + i, [x0 + S / 2, z0 + S / 2], BOOK); cutCorners(a); settle(a, S);
  tally.to = []; buildProps(p, S, new HeightGrid(a.hgt), [], [], [], []); for (const t of tally.to) if (t.what === 'porch' && t.page !== rule && t.want > 1 && t.want !== PORCH.AWNING && t.want !== PORCH.SLAB) R.push({ ...t, x: x0 + t.x, z: z0 + t.z });
}
for (const r of R) (T[`${NAME[r.want].padEnd(7)} -> ${NAME[r.got]}`] ??= []).push(r);
console.log(`${R.length} doors of houses ${rule ? 'by rule' : 'with a page'} with a porch`);
for (const [k, l] of Object.entries(T).sort()) { const at = (v, q) => v.sort((m, n) => m - n)[Math.floor(v.length * q)], w = l.map((r) => r.broad), why = Object.entries(Object.groupBy(l, (r) => r.why)).sort((m, n) => n[1].length - m[1].length).map(([q, v]) => `${q} ${v.length}`).join(', '); console.log(`${k.padEnd(18)} ${String(l.length).padStart(5)}  ${at(w, 0.1).toFixed(1)} / ${at(w, 0.5).toFixed(1)} / ${at(w, 0.9).toFixed(1)} m wide, ${Math.round(at(l.map((r) => r.broad / r.L), 0.5) * 100)} % of the wall;  ${why}`); if (list && k.replace(/\s+/g, '') === list) console.log(l.slice(0, 40).map((r) => `${r.x.toFixed(0)},${r.z.toFixed(0)}`).join(' ')); }
process.exit(0);
