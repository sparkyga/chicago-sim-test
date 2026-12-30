// Which names the rules paint over the shops, and how near each other the same one hangs. Started by tests/tools/names.mjs.
// WRITE=1 makes src/world/build/spread.ts anew, after a change of the names or of many shops: from which name on the shops of a block of the map take theirs, so that blocks within 600 m never have the same.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { parsePack } from '../../src/world/format';
import { MARK, WORKS, cutCorners, dress, nameId, placeOf, settle, tradeOf } from '../../src/world/build/look';
import { buildFacades } from '../../src/world/build/facades';
import { BOARDS } from '../../src/world/build/boards';
import { LEASE } from '../../src/world/build/shops';
import { COUNTS, FROM } from '../../src/world/build/spread';
import { SHOPS } from '../../src/render/shopnames';
import { TRADES as SOLD } from '../../src/world/book';
import { PARTS } from '../../src/world/book/shelf';

const TRADES = [...SOLD, 'factory'], D = `${process.env.SIM_ROOT}/public/data`, pack = (f) => { const b = readFileSync(`${D}/${f}`), q = b[0] === 31 ? gunzipSync(b) : b; return parsePack(q.buffer.slice(q.byteOffset, q.byteOffset + q.byteLength)); };
const man = JSON.parse(readFileSync(`${D}/manifest.json`)), S = man.chunk, real = new Map(), cell = (x, z) => `${Math.floor(x / 4)},${Math.floor(z / 4)}`;
for (const t of BOARDS.split(' ')) { const [x, z] = t.split(',').map((v) => +v / 10), k = cell(x, z); (real.get(k) ?? real.set(k, []).get(k)).push([x, z]); }
const inside = (x, z) => { const P = man.play; let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < ((P[j][0] - P[i][0]) * (z - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const known = (x, z) => [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => real.get(cell(x + i * 4, z + j * 4))?.some((q) => Math.hypot(q[0] - x, q[1] - z) < 1.6)));
/** Every shop front that the rules draw: where its middle is, its name (LEASE: it stands empty), what it sells, whether a name of today hangs there. */
export async function fronts() {
  const h = pack('houses.bin').a, book = (await Promise.all(Object.values(PARTS).map((p) => p.it ?? p.come()))).flat(), out = [];
  man.chunks.forEach(([i, j]) => {
    const p = pack(`c/${i}_${j}.bin`), a = p.a, cx = man.x0 + (i + 0.5) * S, cz = man.z0 + (j + 0.5) * S; if (!a.bstyle?.length) return;
    dress(a, h, j * man.nx + i, [cx, cz], book); a.at = [cx, cz]; cutCorners(a); settle(a, S);
    const f = buildFacades(p), seen = new Set(), n = f.lk.length / 4, had = f.own; let b = 0;
    for (let v = 0; v + 3 < n; v++) {
      while (had[b + 1] <= v) b++;
      const works = 255 - f.col[v * 4 + 3], plant = (f.inf[v * 4] & 15) === 7 && (f.inf[v * 4 + 1] & 0x7f) === 22 && works && f.uv[v * 4 + 2] > 1300 && !(f.lk[v * 4 + 2] & MARK.GARDEN); // the front of a factory with its name
      if (!plant && (f.inf[v * 4 + 1] & 0x7b) !== 26 || (f.inf[v * 4 + 1] & 128) || f.nrm[v * 4 + 1] > 60) continue; // a front with shops on the ground, no bay, no trim
      if (!plant && f.uv[v * 4 + 1] > 390) continue; // the floors over the shops
      const w = [0, 1, 2, 3].map((k) => v + k); if (w.some((k) => f.inf[k * 4 + 1] !== f.inf[v * 4 + 1])) continue;
      const x = w.reduce((s, k) => s + f.pos[k * 3], 0) / 4, z = w.reduce((s, k) => s + f.pos[k * 3 + 2], 0) / 4, k = `${x.toFixed(1)},${z.toFixed(1)}`; v += 3; if (seen.has(k)) continue; seen.add(k);
      const name = plant ? nameId(WORKS, works - 1) : f.lk[(v - 3) * 4 + 3] + 256 * (255 - f.col[(v - 3) * 4 + 3]);
      out.push({ x: cx + x, z: cz + z, nx: f.nrm[(v - 3) * 4] / 127, nz: f.nrm[(v - 3) * 4 + 2] / 127, name, ends: [0, 1].flatMap((k) => [cx + f.pos[(v - 3 + k) * 3], cz + f.pos[(v - 3 + k) * 3 + 2]]), foot: f.pos[(v - 3) * 3 + 1] - f.uv[(v - 3) * 4 + 1] / 100, trade: name === LEASE ? 0 : tradeOf(name), board: known(cx + x, cz + z), made: !!(a.bflag[b] & 16), house: `${i},${j},${b}`, page: a.page?.[b]?.what });
    }
  });
  return out.filter((s) => inside(s.x, s.z));
}
const FAR = Number(process.env.FAR ?? 600), all = await fronts(), free = all.filter((s) => !s.board), open = free.filter((s) => s.trade && placeOf(s.name) >= 0); let same = 0, close = 0; const twice = new Set(), pairs = [], need = {};
for (let i = 0; i < open.length; i++) { let near = 0; for (let j = 0; j < open.length; j++) { const p = open[i], q = open[j]; if (i === j || p.trade !== q.trade || p.house === q.house) continue; const d = Math.hypot(p.x - q.x, p.z - q.z); if (d >= FAR) continue; near++; if (p.name !== q.name) continue; twice.add(i); if (i < j) { same++; if (d < 150) close++; pairs.push([p, q, d]); } } const T = (need[TRADES[open[i].trade]] ??= { shops: 0, most: 0, names: new Set() }); T.shops++; T.names.add(open[i].name); T.most = Math.max(T.most, near + 1); }
console.log(`${all.length} shop fronts by rule, ${all.filter((s) => s.board).length} under a name of today, ${free.filter((s) => s.made).length} of the others on houses with something made by hand, ${free.filter((s) => s.name === LEASE).length} empty, ${open.length} with an invented name`);
console.log(`the same name on two houses within ${FAR} m: ${same} pairs, ${close} of them within 150 m; ${twice.size} shops have a double`);
if (process.env.WRITE) {
  const at = new Map(FROM.split('!').map((l) => l.split('"'))), key = (s) => { const [i, j] = s.house.split(','); return `${i - 14},${j - 17}`; }, rows = new Map(), want = [0];
  for (let t = 1; t < COUNTS.length; t++) {
    const n = SHOPS[t].length, was = COUNTS[t], by = new Map(); for (const s of open) if (s.trade === t) (by.get(key(s)) ?? by.set(key(s), []).get(key(s))).push(s);
    const L = [...by].map(([k, l]) => { const c = ((at.get(k) ?? '').charCodeAt(t - 1) || 32) - 35, o = Math.max(0, c) * Math.ceil(was / 90); return { k, l, many: Math.max(0, ...l.map((s) => (placeOf(s.name) - o + 2 * was) % was).filter((v) => v < 60)) + 2 }; }).sort((a, b) => b.many - a.many); // one to spare
    const near = L.map((a, i) => L.slice(0, i).map((b) => a.l.some((p) => b.l.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 640)))), spread = (n) => { const step = Math.ceil(n / 90), got = []; for (const [i, a] of L.entries()) { let o = 0; for (; o < n; o += step) if (a.many <= n && !got.some((g, j) => near[i][j] && ((g - o + n) % n < a.many || (o - g + n) % n < L[j].many))) break; if (o >= n) return null; got.push(o); } return got; };
    let least = 8; while (!spread(least)) least++; want.push(least); const got = spread(n); if (!got) { console.log(`${TRADES[t]}: ${n} names do not do, it takes ${least}`); continue; }
    L.forEach((a, i) => { const r = rows.get(a.k) ?? rows.set(a.k, Array(30).fill(' ')).get(a.k); r[t - 1] = String.fromCharCode(35 + got[i] / Math.ceil(n / 90)); });
  }
  console.log(`names needed: ${want.slice(1).map((w, i) => `${TRADES[i + 1]} ${w}`).join(', ')}; ${want.reduce((m, n) => m + n, 0)} in all`);
  writeFileSync(`${process.env.SIM_ROOT}/src/world/build/spread.ts`, `// Made by WRITE=1 node tests/tools/names.mjs from the shops of the map and the names in render/shopnames.ts. Run it again when names come or go, or when many shops do.
/** How many names each trade has, in the order of TRADES. */
export const COUNTS = [${SHOPS.map((l) => l.length).join(', ')}];
/** Where in the list of a trade the shops of a block of the map begin to take their names: the block, then a letter for each trade, # for 0. */
export const FROM = '${[...rows].sort().map(([k, r]) => `${k}"${r.join('').trimEnd()}`).join('!').replace(/[\\']/g, (c) => '\\' + c)}';
`);
}
console.table(Object.fromEntries(Object.entries(need).sort((a, b) => b[1].most - a[1].most).map(([k, v]) => [k, { ...v, names: v.names.size }])));
if (process.env.LIST) for (const [p, q, d] of pairs) console.log(`${p.x.toFixed(1)},${p.z.toFixed(1)} | ${q.x.toFixed(1)},${q.z.toFixed(1)} | ${TRADES[p.trade]} ${p.name}, ${d.toFixed(0)} m`);
if (process.env.DUMP) writeFileSync(process.env.DUMP, JSON.stringify(all));
process.exit(0);
