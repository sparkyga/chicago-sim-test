// Which parts of the program belong to which squares of the map, for the build (vite.config.ts) and the suite `near`.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), hoods = `${root}src/landmarks/hoods/`, book = `${root}src/world/book/`, text = (f) => readFileSync(f, 'utf8').replaceAll('\r', '');
/** The file of every part in a list such as `name: part(() => import('./hoods/name'), …)`. */
const files = (list) => new Map([...text(list).matchAll(/^\s*(\w+): part\(\(\) => import\('\.\/(?:hoods\/)?([\w-]+)'\)/gm)].map((m) => [m[1], m[2]]));

/** A number for the code of every part of the neighborhoods: its file and what it takes from others in `hoods`. */
export function marks() {
  const out = {};
  for (const [n, f] of files(`${root}src/landmarks/hoods.ts`)) {
    const seen = new Set(), go = (q) => { if (seen.has(q)) return; seen.add(q); for (const m of text(`${hoods}${q}.ts`).matchAll(/from '(\.\.?)\/([\w/.-]+)'/g)) { const p = m[1] === '.' ? (q.startsWith('parts/') ? `parts/${m[2]}` : m[2]) : q.startsWith('parts/') ? m[2] : ''; if (p && !p.startsWith('..') && existsSync(`${hoods}${p}.ts`)) go(p); } };
    go(f); const h = createHash('sha1'); for (const q of [...seen].sort()) h.update(text(`${hoods}${q}.ts`));
    out[n] = h.digest('hex').slice(0, 10);
  }
  return out;
}

/** What `hoods/near.json` says, without the parts whose code has changed since it was written: those are loaded before the start. */
export function near() {
  const t = JSON.parse(text(`${hoods}near.json`)), now = marks(), parts = {}, old = [];
  for (const n of Object.keys(now)) { const p = t.parts[n]; if (p?.mark === now[n]) { const { mark: _, ...q } = p; parts[n] = q; } else if (!t.first.includes(n) || t.marks[n] !== now[n]) old.push(n); }
  return { table: { ...t.grid, parts }, old };
}

/** The squares of 256 m in which every part of the book has pages: [x, z] of their corners, one after the other. Every pair of numbers counts as a place, since some pages are made from lists. */
export function pages() {
  const all = (f, seen = new Set()) => { if (seen.has(f)) return ''; seen.add(f); const s = text(`${book}${f}.ts`); return s + [...s.matchAll(/^import \{.*from '\.\/([\w-]+)'/gm)].map((m) => all(m[1], seen)).join(''); };
  return Object.fromEntries([...files(`${book}shelf.ts`)].map(([n, f]) => [n, [...new Set([...all(f).matchAll(/\[(-?[\d.]+), ?(-?[\d.]+)[\],]/g)].map((m) => `${Math.floor(m[1] / 256) * 256} ${Math.floor(m[2] / 256) * 256}`))].flatMap((q) => q.split(' ').map(Number))]));
}
