// Openings side by side on the second floor of homes with a page, beside the number that the photo has. Started by tests/tools/rows.mjs, see there.
import './boot.mjs';
import { readFileSync } from 'node:fs';
import { PAGES, abreast, bare, homes, windows } from './openings.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; }, LIST = Number(arg('--list', 0)), every = Number(arg('--every', 1)), COUNTS = arg('--counts') ? JSON.parse(readFileSync(arg('--counts'), 'utf8')) : null; // for a version whose pages have no `row` yet
if (process.argv.includes('--bare')) { const { all, out, doors, low } = await bare(every); console.log(`${out.length} of ${all} walls of 4 m and more toward a street have no opening over the ground floor`); for (const o of out.slice(0, LIST || 12)) console.log('   ', o); console.log(`${low.length} of ${doors} fronts of 5 to 13 m have no window beside their door`); for (const o of low.slice(0, LIST || 12)) console.log('   ', o); process.exit(0); }
const rowOf = (p) => (COUNTS ? COUNTS[p.at.join()] : p.row), T = {}, bad = [], edge = [], show = process.env.SHOW?.split(' '); let all = 0, same = 0, near = 0;
await homes((a, b, K, Q, D) => {
  const p = a.page[b]; if (!D || D.L > 26 || D.lv < 2) return; // of one floor the photo's number is that of the gable
  if (show) { if (show.includes(`${p.at}`)) console.log(`${p.at}`, 'bay', K.bay, 'count', K.count, Q.map((q) => `L ${q.L.toFixed(2)} u ${q.u0.toFixed(1)}-${q.u1.toFixed(1)} y ${q.y0.toFixed(1)}-${q.y1.toFixed(1)} f ${q.f} plan ${q.plan} n ${(q.nx * D.nx + q.nz * D.nz).toFixed(2)}: ${windows(q, 1).map((w) => w.map((v) => v.toFixed(1)).join('/')).join(' ')}`).join('\n    ')); return; }
  const w = abreast(K, Q, D), n = w.n, r = rowOf(p), k = `${['tall', 'pair', 'triple', 'small', 'steel', 'wide', 'slider', 'french'][K.win]}${K.bay ? ' + bay' : ''}`; edge.push(...w.edge.map((e) => `${p.at} ${e}`)); all++; if (n === r) same++; if (Math.abs(n - r) < 2) near++; (T[k] ??= [0, 0, 0])[n === r ? 0 : n < r ? 1 : 2]++; if (n !== r) bad.push(`${p.at}  ${k}, photo ${r}, game ${n}, front ${D.L.toFixed(1)} m`);
}, { every, wants: PAGES.filter(rowOf) });
if (show) process.exit(0);
console.log(`${all} homes whose photo was counted: ${same} (${Math.round(same / all * 100)} %) have as many openings side by side on the second floor, ${Math.round(near / all * 100)} % within one; ${edge.length} windows nearer than 12 cm to the end of a wall`); if (LIST) for (let i = 0; i < edge.length; i += Math.ceil(edge.length / 8)) console.log('    ', edge[i]);
for (const [k, [s, l, m]] of Object.entries(T).sort((p, q) => q[1][0] + q[1][1] + q[1][2] - p[1][0] - p[1][1] - p[1][2])) console.log(`  ${k.padEnd(14)} ${String(s + l + m).padStart(5)}  same ${Math.round(s / (s + l + m) * 100)} %   too few ${l}   too many ${m}`);
if (LIST) { const s = Math.max(1, Math.floor(bad.length / LIST)); for (let i = 0; i < bad.length; i += s) console.log('   ', bad[i]); }
process.exit(0);
