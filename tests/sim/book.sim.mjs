// The book of single buildings (src/world/book): every page has to find its house, one page for a house, and what it says has to be possible.
import { suite } from './boot.mjs';
import { readFileSync } from 'node:fs';
import { buildFacades } from '../../src/world/build/facades';
import { cutCorners, dress, lookOf, settle } from '../../src/world/build/look';
import { TRADES } from '../../src/world/book';
import { pages } from '../../src/world/book/shelf';
import { NAMES } from '../../src/render/signs';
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
t.ok(!odd.length, `what they say is possible${odd.slice(0, 8).map((o) => `; ${o}`).join('')}`);
t.ok(PAGES.every((p) => p.what.length > 8 && [p.wall, p.side, p.roof].every((c) => c === undefined || c >= 0 && c <= 0xffffff)), 'every page says what the building is, and its colours are colours');
t.done();
