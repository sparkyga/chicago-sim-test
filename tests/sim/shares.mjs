// Shares of ordinary houses by rule beside those on street photos. Started by tests/tools/shares.mjs, see there.
import { readFileSync, writeFileSync } from 'node:fs';
import { census } from './census.mjs';
import { inRing } from '../../src/world/collision';

const root = process.env.SIM_ROOT, F = JSON.parse(readFileSync(`${root}/tests/tools/fronts.json`, 'utf8')), COL = F.columns.split(' '), PLAY = Float32Array.from(JSON.parse(readFileSync(`${root}/public/data/manifest.json`)).play.flat()), PAGES = 20;
/** What the numbers of a look are called in the notes, in the order of WIN, HEAD, BAY, PORCH and FRAMES, and the five edges of `edgeOf` in look.ts. */
const NAME = { win: 'single pair triple single single wide wide french', head: 'lintel arch round plain hood plain wood surround', bay: 'none slant square turret', porch: 'none hood posts piers wide stack awning awning hood', frame: 'black white other other white other other black', edge: 'plain metal stone shaped mansard' };
for (const k in NAME) NAME[k] = NAME[k].split(' ');
const edge = (h) => { const t = h.K.top, m = h.K.mark & 3; return h.pitched ? 'gable' : t === 1 || m === 2 ? 'metal' : t === 6 ? 'mansard' : t === 2 || !t && m === 1 ? 'stone' : t ? 'shaped' : 'plain'; };
function hue([r, g, b]) { // the word for a colour as people said it of the walls in the game
  r /= 255; g /= 255; b /= 255; const v = Math.max(r, g, b), d = v - Math.min(r, g, b), s = v ? d / v : 0, h = d ? 60 * (v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0;
  return s < 0.13 ? (v > 0.8 ? 'white' : v > 0.42 ? 'gray' : 'darkgray') : h > 70 && h < 170 ? 'green' : h >= 170 && h < 280 ? (s > 0.18 ? 'blue' : v > 0.42 ? 'gray' : 'darkgray') : h < 20 || h > 330 ? (v < 0.5 ? 'darkred' : s > 0.32 ? 'red' : 'brown') : v < 0.52 ? 'brown' : s < 0.22 && v > 0.78 ? 'cream' : h < 30 && s > 0.4 && v > 0.62 ? 'orange' : s > 0.33 && v > 0.8 ? 'yellow' : v > 0.82 ? 'cream' : v > 0.6 ? 'tan' : 'brown';
}
const said = (h) => { const K = h.K; return { colour: hue(h.paint), storeys: String(h.n), garden: K.mark & 16 ? 'y' : 'n', bay: NAME.bay[K.bay], win: NAME.win[K.win], head: NAME.head[K.head], edge: edge(h), belt: K.mark & 4 ? 'y' : 'n', steps: K.inside ? '0-1' : steps(Math.round(K.b0 / 0.19)), porch: NAME.porch[K.porch], frames: NAME.frame[K.frame] }; };
const steps = (n) => (n < 2 ? '0-1' : n < 4 ? '2-3' : n < 6 ? '4-5' : n < 8 ? '6-7' : '8+');
const group = (h) => { const o = h.era < 1946, l = h.era >= 1980; return h.kind === 'frame' ? (o || l ? 'boards' : '') : h.kind === 'modern' ? '' : o ? (h.kind === 'greystone' ? 'stone' : 'brick') : l ? 'late' : ''; };
const OF = { 'old brick': 'brick', 'old stone': 'stone', 'old boards': 'boards', 'new boards': 'boards', 'new brick': 'late', 'new stone': 'late' };
const homes = (await census()).filter((h) => h.front && !h.page && !h.made && !h.gone && !h.shop && ['frame', 'brick', 'greystone', 'modern'].includes(h.kind) && inRing(PLAY, h.front.x, h.front.z) && h.front.L <= 22);
const notes = F.fronts.map(([x, z, w, year, s]) => ({ x, z, w, year, ...Object.fromEntries(s.split(' ').map((v, i) => [COL[i], v])) }));
const tell = (L, w = () => 1) => { const t = {}; let all = 0; for (const [k, h] of L) { t[k] = (t[k] ?? 0) + w(h); all += w(h); } for (const k in t) t[k] /= all || 1; return { t, all }; };
const off = (a, b) => { let d = 0; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) d += Math.abs((a[k] ?? 0) - (b[k] ?? 0)) / 2; return Math.round(d * 100); };

let src = readFileSync(`${root}/src/world/build/look.ts`, 'utf8'); const fit = process.argv.includes('--fit');
const old = homes.filter((h) => h.era < 1946), late = homes.filter((h) => h.era >= 1980), of = (h) => (h.kind === 'frame' ? 'boards' : h.kind === 'greystone' ? 'stone' : h.kind === 'modern' && h.K.head === 5 ? 'panels' : 'brick');
console.log('Of a hundred: photos / rules now. off: how many would have to change.');
for (const [name, H, age] of [['until 1945', old, 'old'], ['since 1980', late, 'new']]) { const a = tell(notes.filter((n) => n.age === age && n.wall !== '?').map((n) => [n.wall, n]), (n) => n.w).t, b = tell(H.map((h) => [of(h), h])).t; console.log(`\n${name}, ${H.length} by rule\n  wall     off ${off(a, b)}  `, line(a, b)); }
function line(a, b) { return [...new Set([...Object.keys(a), ...Object.keys(b)])].sort((p, q) => (a[q] ?? 0) - (a[p] ?? 0)).map((k) => `${k} ${Math.round((a[k] ?? 0) * 100)}/${Math.round((b[k] ?? 0) * 100)}`).join('  '); }
for (const g of ['brick', 'stone', 'boards', 'late']) {
  const N = notes.filter((n) => OF[`${n.age} ${n.wall}`] === g), H = homes.filter((h) => group(h) === g).map((h) => ({ h, s: said(h) })); console.log(`\n${{ brick: 'brick until 1945', stone: 'stone until 1945', boards: 'boards', late: 'brick and stone since 1980' }[g]}: ${N.length} photos, ${H.length} by rule`);
  const F1 = fit ? Object.fromEntries([...src.match(new RegExp(`\\n  ${g}: \\{ (win: .*?) \\},\\n`))[1].matchAll(/(\w+): \[([^\]]*)\]/g)].map((m) => [m[1], m[2].split(',').map(Number)])) : null;
  for (const c of ['win', 'head', 'edge', 'bay', 'porch', 'frames', 'belt', 'garden', 'steps', 'colour']) {
    const flat = c === 'edge', a = tell(N.filter((n) => n[c] !== '?' && !(flat && n.edge === 'gable')).map((n) => [c === 'steps' ? steps(Number(n[c])) : n[c], n]), (n) => n.w), b = tell(H.filter(({ h }) => !(flat && h.pitched)).map(({ h, s }) => [s[c], h])).t; if (g === 'boards' && c === 'head') continue; // the notes call their casing wood, the rules none
    console.log(`  ${c.padEnd(8)} off ${String(off(a.t, b)).padStart(2)}  `, line(a.t, b));
    const was = F.was[g][c]; if (!F1 || !was) continue;
    const to = (k) => (a.all * (a.t[k] ?? 0) + PAGES * (was[k] ?? 0)) / (a.all + PAGES), push = (f, k, most) => { const now = b[k] ?? 0; return now > 0.002 ? Math.round(Math.min(most, Math.max(0.05, f * (to(k) / now) ** 0.9)) * 100) / 100 : f; };
    if (c === 'belt' || c === 'garden') { const i = c === 'belt' ? 0 : 1; F1.marks[i] = push(F1.marks[i], 'y', 3); } else { const f = c === 'frames' ? 'frame' : c; F1[f] = F1[f].map((v, i) => push(v, NAME[f][i], 9)); }
  }
  if (F1) src = src.replace(new RegExp(`\\n  ${g}: \\{ win: .*?\\},\\n`), `\n  ${g}: { ${Object.entries(F1).map(([k, v]) => `${k}: [${v.join(', ')}]`).join(', ')} },\n`);
}
if (fit) { writeFileSync(`${root}/src/world/build/look.ts`, src); console.log('\nSTREET in look.ts has new factors. Run it again until nothing moves, three or four times.'); }
process.exit(0);
