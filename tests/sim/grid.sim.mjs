// The address grid: against real addresses, there and back, and what the search makes of addresses, grid pairs and corners.
import { readFileSync } from 'node:fs';
import { suite } from './boot.mjs';
import { Atlas } from '../../src/game/atlas';
import { code, fromGrid, gridAt, numbers, pair, point } from '../../src/game/grid';
import { PLACES } from '../../src/game/places';

const t = suite('grid'), A = new Atlas(JSON.parse(readFileSync('public/data/names.json', 'utf8'))), at = (id) => PLACES.find((p) => p.id === id);
// Number, side and street of forty places, written down from memory. 34 of them are also tagged so in OpenStreetMap, the others lie between tagged neighbors or are
// historic. The game's own positions were made without them. Only the number along the street counts, the other one is the street's.
const REAL = { wrigley: '1060 W Addison', musicbox: '3733 N Southport', mercury: '3745 N Southport', metro: '3730 N Clark', murphys: '3649 N Sheffield', sluggers: '3540 N Clark', vic: '3145 N Sheffield', schubas: '3159 N Southport', briar: '3133 N Halsted', center: '3656 N Halsted', townhall: '3600 N Halsted', nettelhorst: '3252 N Broadway', alphonsus: '1429 W Wellington', athenaeum: '2936 N Southport', biograph: '2433 N Lincoln', lincolnhall: '2424 N Lincoln', kingston: '2548 N Halsted', wieners: '2622 N Clark', elks: '2750 N Lakeview', secondcity: '1616 N Wells', zanies: '1548 N Wells', moody: '1630 N Clark', steppenwolf: '1650 N Halsted', oldtownschool: '909 W Armitage', pequods: '2207 N Clybourn', stmichael: '1633 N Cleveland', massacre: '2122 N Clark', robey: '2018 W North', flatiron: '1579 N Milwaukee', myopic: '1564 N Milwaukee', rainbo: '1150 N Damen', angels: '1850 N Hermitage', hideout: '1354 W Wabansia', saltshed: '1357 N Elston', chopin: '1543 W Division', orthodox: '1121 N Leavitt', charnley: '1365 N Astor', ambassador: '1301 N State', playboy: '1340 N State', esquire: '58 E Oak' };
const inPlay = () => true, off = [];
for (const [id, text] of Object.entries(REAL)) {
  const p = at(id), [, n, side] = /^(\d+) (\w)/.exec(text), g = numbers(p.x, p.z), have = side === 'N' ? g.n : side === 'E' ? -g.w : g.w, hit = A.search(text, PLACES, inPlay)[0];
  off.push({ id, text, e: Math.abs(have - n), d: hit ? Math.hypot(hit.x - p.x, hit.z - p.z) : 1e9, hit });
}
const by = [...off].sort((a, b) => b.e - a.e), half = by.filter((o) => o.e > 50);
t.ok(off.length >= 20 && !half.length, `${off.length} real addresses within half a block; the middle one is ${by[by.length >> 1].e.toFixed(0)} off, the worst ${by.slice(0, 3).map((o) => `${o.id} ${o.e.toFixed(0)}`).join(', ')}`);
const far = off.map((o) => o.d).sort((a, b) => a - b), lost = off.filter((o) => o.d > (o.id === 'wrigley' ? 130 : 115)); // a marker stands in the middle of a building, a door at its edge
t.ok(!lost.length && far[20] < 45, `the search finds each of them within half a block (${lost.map((o) => `${o.text}: ${o.hit?.label ?? 'nothing'}, ${Math.round(o.d)} m`).join('; ') || `half within ${Math.round(far[20])} m, nine in ten within ${Math.round(far[36])} m`})`);

// There and back, everywhere, on the lake too, and always rising to the north and west.
let worst = 0, flat = 0, jump = 0;
for (let x = -3600; x < 4200; x += 97) for (let z = -4300; z < 2600; z += 83) {
  const { w, n } = numbers(x, z), [a, b] = point(w, n); worst = Math.max(worst, Math.hypot(a - x, b - z));
  const q = numbers(x - 1, z), r = numbers(x, z - 1); if (q.w <= w || r.n <= n) flat++; jump = Math.max(jump, q.w - w, r.n - n);
}
t.ok(worst < 1 && !flat, `there and back within a metre (${worst.toFixed(3)} m), and numbers rise with every step (at most ${jump.toFixed(1)} a metre)`);

// On the big streets.
const street = (n) => { const i = A.names.indexOf(n); return A.lines.filter((l) => l[0] === i); }, bad = [];
for (const [n, v, k] of [['Western Ave', 2400, 'w'], ['Damen Ave', 2000, 'w'], ['Ashland Ave', 1600, 'w'], ['Racine Ave', 1200, 'w'], ['Halsted St', 800, 'w'], ['Division St', 1200, 'n'], ['North Ave', 1600, 'n'], ['Armitage Ave', 2000, 'n'], ['Diversey Pkwy', 2800, 'n'], ['Belmont Ave', 3200, 'n'], ['Addison St', 3600, 'n'], ['Irving Park Rd', 4000, 'n']]) {
  let sum = 0, m = 0; for (const l of street(n)) for (let i = 1; i + 1 < l.length; i += 2) { const g = gridAt(l[i], l[i + 1]); sum += Math.abs((k === 'w' ? g.ew : g.ns) - v); m++; }
  if (!m || sum / m > 25) bad.push(`${n} ${(sum / m).toFixed(0)}`);
}
t.ok(!bad.length, `twelve big streets carry their number${bad.length ? `: ${bad.join(', ')}` : ''}`);
const lake = gridAt(2600, 0), wrig = gridAt(...fromGrid(3600, 'N', 1060, 'W'));
t.ok(lake.dir === 'E' && /^\d+ N, \d+ E$/.test(lake.text) && wrig.text === '3600 N, 1060 W', `east of State it is E (${lake.text}), and ${wrig.text} is itself`);
const c = [-462, -3128], again = pair(`#${code(...c)}`);
t.ok(again && Math.hypot(again[0] - c[0], again[1] - c[1]) < 8 && pair('2400 N 800 W') && pair('800 west and 2400 north') && !pair('2400 N 800 N') && !pair('1060 W Addison'), `a code such as #${code(...c)} leads back to its spot`);

// Doors: even on the north and west sides.
const S = A.names.indexOf('Southport Ave'), H = A.names.indexOf('Addison St'), [sx, sz] = fromGrid(3733, 'N', 1400, 'W'), [ax, az] = fromGrid(3600, 'N', 1530, 'W');
t.ok(A.label(S, sx + 12, sz).number % 2 === 1 && A.label(S, sx - 12, sz).number % 2 === 0 && A.label(H, ax, az - 14).number % 2 === 0 && A.label(H, ax, az + 14).number % 2 === 1, `odd numbers east and south, even ones west and north (${A.describe(sx + 12, sz)})`);
t.done();
