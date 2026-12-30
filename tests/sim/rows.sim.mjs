// The openings of house fronts: as many side by side as the photo of a page has, none cut by a corner, and no wall toward a street left bare.
import { suite } from './boot.mjs';
import { corners } from './corners.mjs';
import { PAGES, abreast, bare, homes } from './openings.mjs';

const t = suite('rows'), { all, out, doors, low } = await bare(); let seen = 0, same = 0; const edge = [];
t.ok(all > 5000 && !out.length, `${all} walls of 4 m and more toward a street, all with an opening over the ground floor${out.slice(0, 8).map((o) => `; not ${o}`).join('')}`);
t.ok(doors > 10000 && low.length < doors * 0.002 /* 22 of 18,000 before the rows, all by the older rule; 167 when they were wrong */, `${doors} fronts of 5 to 13 m, all but ${low.length} with a window beside their door${low.length >= doors * 0.002 ? low.slice(0, 8).map((o) => `; not ${o}`).join('') : ''}`);
await homes((a, b, K, Q, D) => { if (!D || D.L > 26 || D.lv < 2) return; const w = abreast(K, Q, D); seen++; if (w.n === a.page[b].row) same++; edge.push(...w.edge.map((e) => `${a.page[b].at} ${e}`)); }, { wants: PAGES.filter((p) => p.row), every: 2 });
t.ok(seen > 1000 && same > seen * 0.7, `${same} of ${seen} homes have as many openings side by side as their photo`);
t.ok(!edge.length, `no window nearer than 12 cm to the end of its wall${edge.slice(0, 6).map((e) => `; but ${e}`).join('')}`);
{ const c = await corners(); t.ok(c.blocks > 300 && !c.out.length, `${c.blocks} blocks drawn whole show a front to every street, ${c.long} of their walls along a second one${c.out.map((o) => `; but not ${o}`).join('')}`); } // letter r in Block.e
t.done();
