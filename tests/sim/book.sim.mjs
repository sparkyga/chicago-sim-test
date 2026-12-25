// The book of single buildings (src/world/book): every page has to find its house, one page for a house, and what it says has to be possible.
import { suite } from './boot.mjs';
import { readFileSync } from 'node:fs';
import { buildFacades } from '../../src/world/build/facades';
import { cutCorners, dress, lookOf, settle } from '../../src/world/build/look';
import { TRADES } from '../../src/world/book';
import { pages } from '../../src/world/book/shelf';
import { NAMES, THIRD } from '../../src/render/signs';
import { BOARDS } from '../../src/world/build/boards';
import { LEASE, OVER, shops } from '../../src/world/build/shops';
import { loadPack } from '../../src/world/format';

const PAGES = await pages(), t = suite('book'), man = JSON.parse(readFileSync(`${process.env.SIM_ROOT ?? '.'}/public/data/manifest.json`, 'utf8')), S = man.chunk, url = (f) => new URL(`data/${f}`, location.href).href;
const looks = (await loadPack(url('houses.bin'))).a, left = new Set(PAGES), odd = [], times = [], chunks = new Map();
for (const p of PAGES) { const i = Math.floor((p.at[0] - man.x0) / S), j = Math.floor((p.at[1] - man.z0) / S); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) (chunks.get(`${i + a} ${j + c}`) ?? chunks.set(`${i + a} ${j + c}`, []).get(`${i + a} ${j + c}`)).push(p); }
const have = new Set(man.chunks.map(([i, j]) => `${i} ${j}`));
for (const key of [...chunks.keys()].filter((k) => have.has(k))) {
  if (!chunks.get(key).some((p) => left.has(p))) continue;
  const [i, j] = key.split(' ').map(Number), pack = await loadPack(url(`c/${i}_${j}.bin`)), a = pack.a; dress(a, looks, j * man.nx + i, [man.x0 + (i + 0.5) * S, man.z0 + (j + 0.5) * S], PAGES);
  if (!a.page?.some(Boolean)) continue;
  cutCorners(a); settle(a, S);
  a.page.forEach((p, b) => {
    if (!p) return; left.delete(p);
    const L = lookOf(a, b);
    if (p.floors && (L.unit < 2.6 || L.unit > 8)) odd.push(`${p.what} (${p.at}): ${p.floors} floors of ${L.unit.toFixed(1)} m each`);
    if (L.b0 < 0 || L.b0 > 2.25) odd.push(`${p.what}: ground floor ${L.b0} m up`);
  });
  const t0 = performance.now(), f = buildFacades(pack); times.push(performance.now() - t0); if (f.pos.some((v) => !Number.isFinite(v))) odd.push(`walls of ${key} are not numbers`);
}
t.ok(!left.size, `${PAGES.length} pages, each finds a house of its own${[...left].slice(0, 8).map((p) => `; not ${p.what} (${p.at})`).join('')}`);
{ const none = TRADES.slice(1).filter((_, i) => !NAMES[i * 2] || !NAMES[i * 2 + 1] || i * 2 + 1 >= 60); t.ok(!none.length, `every trade has two names over its shops${none.length ? `, but not ${none.join(', ')}` : ''}`); } // from 60 on they are advertisements
t.ok(THIRD.length === TRADES.length - 2 && THIRD.every(Boolean) && NAMES[LEASE] === 'FOR LEASE', 'and all but the last a third one, and an empty shop has its sheet');
{ // The list of the names of today that the walls go by, against the names themselves.
  const s = readFileSync(`${process.env.SIM_ROOT ?? '.'}/src/landmarks/hoods/today.ts`, 'utf8'), have = new Set(BOARDS.split(' ').map((q) => q.split(',').slice(0, 2).join())), gone = [];
  const rows = [...s.matchAll(/^  \[(-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), -?[\d.]+, ('(?:[^'\\]|\\.)*'|\d+)/gm)], near = (x, z) => [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => have.has(`${Math.round(x) + i},${Math.round(z) + j}`)));
  for (const [, a, b, c, d, name] of rows) if (!near((+a + +c) * 5, (+b + +d) * 5)) gone.push(name);
  t.ok(rows.length > 900 && !gone.length && have.size <= rows.length, `the walls know all ${rows.length} names of today (pipeline/boards.py)${gone.slice(0, 6).map((n) => `; not ${n}`).join('')}`);
  // And what they make of it: under a name nobody has an awning over the sign, and no shop is empty.
  const bad = [], lay = rows.slice(0, 400); for (const [, a, b, c, d, name] of lay) { const x = (+a + +c) / 2, z = (+b + +d) / 2, L = Math.hypot(c - a, d - b); if (L >= 13) continue; const S = shops([x, z])({ style: 5, era: 1905, trade: 0 }, (x * 7) & 0xffff, 9, false, [{ i: 0, x: 0, z: 0, ux: (c - a) / L, uz: (d - b) / L, L, main: true }], false).get(0)[0]; if (!S.board || S.over === OVER.NAMED || S.name === LEASE) bad.push(name); }
  t.ok(!bad.length, `no awning hides one of them and none hangs over an empty shop${bad.slice(0, 6).map((n) => `; but ${n}`).join('')}`);
}
t.ok(!odd.length, `what they say is possible${odd.slice(0, 8).map((o) => `; ${o}`).join('')}`);
t.ok(PAGES.every((p) => p.what.length > 8 && [p.wall, p.side, p.roof].every((c) => c === undefined || c >= 0 && c <= 0xffffff)), 'every page says what the building is, and its colours are colours');
t.done();
