// What the rules make of the houses of the whole map. Started by tests/tools/oldhouses.mjs, see there.
import './env.mjs';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { aslant, clipped, cutCorners, dress, lookOf, paintOf, settle } from '../../src/world/build/look';
import { buildFacades } from '../../src/world/build/facades';
import { STYLE } from '../../src/world/palette';
import { inRing } from '../../src/world/collision';
import { gableOf } from '../../src/world/build/gables';
import { eaveOf, roofParams } from '../../src/world/build/roofs';
import { loadPack } from '../../src/world/format';
import { HUNG } from '../../src/world/hung';
import { pages } from '../../src/world/book/shelf';

const o = { from: 0, to: 1945, n: 60, seed: 1 }, A = process.argv.slice(2);
while (A.length) { const k = A.shift().slice(2); o[k] = A[0] && !A[0].startsWith('--') ? A.shift() : true; }
const man = JSON.parse(readFileSync(new URL('public/data/manifest.json', `file://${process.env.SIM_ROOT}/`), 'utf8')), S = man.chunk, PAGES = await pages(), looks = (await loadPack('data/houses.bin')).a, NAME = Object.fromEntries(Object.entries(STYLE).map(([k, v]) => [v, k.toLowerCase()])), all = [];
/** Has it a gable whose front steps back under it? */
const stepped = (a, b) => { const q = a.bp0[b], r = roofParams(a, q); if (!r) return false; const y = eaveOf(a, q, r); for (let i = a.rv0[a.pr0[q]]; i < a.rv0[a.pr0[q] + 1]; i++) if (gableOf(a, q, i, r, y)) return true; return false; };
const hung = [...HUNG, ...PAGES.filter((p) => p.made).map((p) => p.at)].filter((h) => !h[2]);
for (const [i, j] of man.chunks) {
  const p = await loadPack(`data/c/${i}_${j}.bin`), a = p.a; if (!a.bstyle) continue;
  const cx = man.x0 + (i + 0.5) * S, cz = man.z0 + (j + 0.5) * S;
  dress(a, looks, j * man.nx + i, [cx, cz], PAGES);
  for (const [x, z] of hung) if (Math.abs(x - cx) < 200 && Math.abs(z - cz) < 200) for (let b = 0; b < a.bstyle.length; b++) { const s = a.rv0[a.pr0[a.bp0[b]]], e = a.rv0[a.pr0[a.bp0[b]] + 1]; if (inRing(Float32Array.from(a.vxy.subarray(s * 2, e * 2)), (x - cx) * 100, (z - cz) * 100)) a.bflag[b] |= 16; }
  cutCorners(a); settle(a, S);
  const walls = o.faults && a.bstyle.includes(STYLE.INDUSTRIAL) ? buildFacades(p) : null, named = (b) => { let n = 0; if (walls) for (let v = walls.own[b]; v < walls.own[b + 1]; v += 4) if ((walls.inf[v * 4] & 15) === 7 && (walls.inf[v * 4 + 1] & 111) === 6 && walls.uv[v * 4 + 2] > 1300 && !(walls.lk[v * 4 + 2] & 16)) n++; return n; }; // walls that say the name of a factory
  for (let b = 0; b < a.bstyle.length; b++) {
    if (a.bflag[b] & 4) continue; // drawn by a landmark
    const st = a.bstyle[b], L = lookOf(a, b), P = paintOf(a, b, a.proof[a.bp0[b]] >= 0), s = a.rv0[a.pr0[a.bp0[b]]], e = a.rv0[a.pr0[a.bp0[b]] + 1]; let best = null, area = 0;
    for (let k = s; k < e; k++) {
      const m = k + 1 < e ? k + 1 : s, ax = a.vxy[k * 2] / 100, az = a.vxy[k * 2 + 1] / 100, bx = a.vxy[m * 2] / 100, bz = a.vxy[m * 2 + 1] / 100, l = Math.hypot(bx - ax, bz - az); area += (ax * bz - bx * az) / 2;
      if ((a.vf[k] & 7) === 6 && l > (best?.l ?? 2)) best = { l, x: cx + (ax + bx) / 2, z: cz + (az + bz) / 2, nx: -(bz - az) / l, nz: (bx - ax) / l };
    }
    let top = 0; for (let q = a.bp0[b]; q < a.bp0[b + 1]; q++) top = Math.max(top, a.pz1[q]);
    all.push({ x: best?.x ?? cx + a.vxy[s * 2] / 100, z: best?.z ?? cz + a.vxy[s * 2 + 1] / 100, best, st, area: Math.abs(area), H: (top - a.bgmed[b]) / 100, fl: a.bfl[b], pitched: a.proof[a.bp0[b]] >= 0, page: !!a.page?.[b], made: !!(a.bflag[b] & 16), row: a.brow[b], tone: a.btone[b], names: named(b), slant: aslant(a, b), clip: clipped(a, a.bp0[b]), step: stepped(a, b), L, P });
  }
}
const PLAY = Float32Array.from(man.play.flat()), rule = all.filter((h) => inRing(PLAY, h.x, h.z) && !h.page && !h.made && h.best && h.st >= STYLE.FRAME && h.st <= STYLE.STORE), old = rule.filter((h) => h.L.era >= Number(o.from) && h.L.era <= Number(o.to)), key = (h) => `${h.x.toFixed(2)},${h.z.toFixed(2)},${h.st}`;
const DECADE = (y) => (y < 1886 ? '-85' : y < 1895 ? '-94' : y < 1903 ? '-02' : y < 1912 ? '-11' : y < 1920 ? '-19' : y <= 1945 ? '-45' : y < 1980 ? '-79' : '80-');
const groups = Map.groupBy(old.filter((h) => (!o.kind || NAME[h.st] === o.kind) && (!o.floors || h.fl === Number(o.floors)) && (!o.gable || h.pitched) && (!o.plan || h.L.plan & Number(o.plan)) && (!o.tower || h.L.tower && h.best.l > 5.4) && (!o.oriel || h.L.oriel && h.best.l > 5.2)), (h) => `${NAME[h.st]}${h.pitched ? ' gable' : ''} ${DECADE(h.L.era)}`);
if (!o.spots && !o.twins && !o.check && !o.at && !o.faults && !o.long && !o.pages && !o.steps && !o.where) { console.log(`${all.length} buildings, ${all.filter((h) => h.page).length} with a page, ${rule.length} homes and stores by rule, ${old.length} of them from ${o.from} to ${o.to}; ${rule.filter((h) => h.L.tower).length} towers, ${rule.filter((h) => h.L.oriel).length} bays from the second floor on, ${rule.filter((h) => h.L.crest).length} cornices with a crest`); for (const [k, g] of [...groups].sort()) console.log(k.padEnd(26), String(g.length).padStart(5), 'shops', g.filter((h) => h.L.open).length, ' floors', [1, 2, 3, 4, 5].map((n) => g.filter((h) => h.fl === n).length).join('/'), ' width', [5.5, 7, 9, 13.5, 999].map((w, i, W) => g.filter((h) => h.best.l < w && h.best.l >= (W[i - 1] ?? 0)).length).join('/')); }
const dump = () => Object.fromEntries(all.filter((h) => h.page || h.made).map((h) => [key(h), createHash('sha1').update(JSON.stringify([h.L, h.P])).digest('hex').slice(0, 10)]));
if (o.save) writeFileSync(o.save, JSON.stringify(dump()));
if (o.check) { const was = JSON.parse(readFileSync(o.check, 'utf8')), now = dump(), bad = Object.keys(was).filter((k) => was[k] !== now[k]); console.log(`${Object.keys(was).length} buildings with a page or something made by hand, ${bad.length} look different now`, bad.slice(0, 30).join('  ')); }
/** From the opposite side, a little to one side, as far as the front is wide. */
const spot = (h, d = Math.min(17, 9 + h.best.l * 0.45 + Math.max(0, h.H - 9) * 0.5)) => { const { x, z, nx, nz } = h.best, t = 0.22, ex = x + nx * d - nz * d * t, ez = z + nz * d + nx * d * t; return [ex, ez, 2.2, Math.atan2(ex - x, ez - z), Math.atan2(Math.max(2.2, h.H * 0.5) - 2.2, d), `${NAME[h.st]} ${h.L.year || '?' + h.L.era} ${h.fl}fl ${h.best.l.toFixed(1)}m`].map((v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)); };
if (o.spots && !o.long) {
  let r = Number(o.seed) * 7919 + 13; const rnd = () => ((r = (Math.imul(r, 1103515245) + 12345) >>> 0) >>> 8) / 16777216, list = [], G = [...groups].map(([k, g]) => [rnd(), k, g]).sort((a, b) => a[0] - b[0]).map(([, k, g]) => [k, g.map((h) => [rnd(), h]).sort((a, b) => a[0] - b[0]).map((q) => q[1])]);
  while (list.length < Number(o.n) && G.some(([, g]) => g.length)) { // the more there are of a kind, the more often it comes, but each at least once
    for (const [, g] of G) { const n = Math.max(1, Math.round((Number(o.n) * g.length) / old.length)); for (let k = 0; k < n && g.length && list.length < Number(o.n); k++) list.push(g.pop()); }
  }
  writeFileSync(o.spots, JSON.stringify(list.sort((a, b) => a.st - b.st || a.L.era - b.L.era).map((h) => spot(h)))); console.log(`${list.length} views in ${o.spots}`);
}
if (o.steps) { // houses with a page whose gable stands over a front that steps back, for a look; and those made by hand
  const G = all.filter((h) => h.step && h.page && !h.made && h.best && inRing(PLAY, h.x, h.z)); writeFileSync(o.steps, JSON.stringify(Array.from({ length: Number(o.n) }, (_, k) => spot(G[Math.floor((k * G.length) / Number(o.n))])))); console.log(`${G.length} with a page`); console.log('made by hand:', all.filter((h) => h.step && h.made).map((h) => `${h.x.toFixed(0)},${h.z.toFixed(0)}`).join('  '));
}
if (o.pages) { // a sample of houses with a page, to compare them picture by picture with another version
  const G = all.filter((h) => h.page && h.best && inRing(PLAY, h.x, h.z)), n = Number(o.n); writeFileSync(o.pages, JSON.stringify(Array.from({ length: n }, (_, k) => spot(G[Math.floor(((k + 0.37 * Number(o.seed)) % n) * G.length / n)]))));
}
if (o.long) { // fronts longer than so many metres, of every kind of building without a page
  const G = all.filter((h) => h.best && !h.page && !h.made && h.best.l >= Number(o.long) && inRing(PLAY, h.x, h.z)); console.log(`${G.length} fronts of ${o.long} m and more:`, Object.entries(Object.groupBy(G, (h) => `${NAME[h.st]} ${h.L.era < 1946 ? 'old' : 'new'}`)).map(([k, g]) => `${k} ${g.length}`).join(', '));
  for (const h of G.sort((a, b) => b.best.l - a.best.l).slice(0, 25)) console.log(spot(h)[5], `${h.x.toFixed(0)},${h.z.toFixed(0)}`, h.L.open ? 'shops' : '');
  if (o.spots) writeFileSync(o.spots, JSON.stringify(G.filter((h) => h.L.era < 1946).slice(0, Number(o.n)).map((h) => { const { x, z, nx, nz, l } = h.best, d = 15, t = -l * 0.42, ex = x + nx * d - nz * t, ez = z + nz * d + nx * t, ax = x + nz * -t * 0.0, yaw = Math.atan2(ex - ax, ez - z); return [ex, ez, 2.2, yaw, 0.1, spot(h)[5]].map((v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)); })));
}
if (o.twins) {
  const near = (h) => rule.filter((q) => q !== h && Math.hypot(q.x - h.x, q.z - h.z) < 14 && q.best.nx * h.best.nx + q.best.nz * h.best.nz > 0.94), same = (a, b) => a.st === b.st && a.P.front.join() === b.P.front.join() && a.L.win === b.L.win && a.L.head === b.L.head && a.L.porch === b.L.porch;
  const cell = new Map(); for (const h of rule) { const k = `${Math.floor(h.x / 20)},${Math.floor(h.z / 20)}`; (cell.get(k) ?? cell.set(k, []).get(k)).push(h); }
  let alike = 0, brothers = 0; const at = [];
  for (const h of rule) { const L = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) L.push(...(cell.get(`${Math.floor(h.x / 20) + i},${Math.floor(h.z / 20) + j}`) ?? [])); const t = L.filter((q) => q !== h && Math.hypot(q.x - h.x, q.z - h.z) < 16 && q.best.nx * h.best.nx + q.best.nz * h.best.nz > 0.94 && same(h, q)); if (t.some((q) => q.row !== h.row)) { alike++; at.push(h); } else if (t.length) brothers++; }
  console.log(`${rule.length} by rule: ${brothers} look like a brother beside them, ${alike} like a house beside them that is none`, at.slice(0, 12).map((h) => `${h.x.toFixed(0)},${h.z.toFixed(0)}`).join('  '));
}
if (o.at) for (const at of o.at.split('/')) { const [x, z] = at.split(',').map(Number); console.log('at', at); for (const h of all.filter((h) => Math.hypot(h.x - x, h.z - z) < Number(o.r ?? 12))) console.log(`${h.x.toFixed(0)},${h.z.toFixed(0)} ${NAME[h.st]} ${h.page ? 'page' : h.made ? 'made' : 'rule'} front ${h.best?.l.toFixed(1) ?? 'no door'} area ${h.area.toFixed(0)} high ${h.H.toFixed(1)}`, JSON.stringify(h.L)); }
if (o.faults) { // what gave the rule away, counted the same way in every version
  const N = { 0: 2.45, 1: 3, 2: 3.5, 3: 2.3, 5: 3.3, 7: 2.9 }, P = (h) => h.L.plan ?? 0, homes = old.filter((h) => h.st <= STYLE.COURTYARD && !h.L.open), F = {
    'upper windows that do not go with the door': homes.filter((h) => { const l = h.best.l; if (h.fl < 2 || l < 4.6 || l > 13.5 || h.L.bay || P(h) & 3) return false; const u = Math.min(Math.max(l * h.L.door, 1.15), l - 1.15), n = Math.max(1, Math.floor((l - 0.35) / (N[h.L.win] ?? 3))); return !Array.from({ length: n }, (_, i) => Math.abs(((i + 0.5) * l) / n - u)).some((d) => d < 0.35); }),
    'wooden houses whose boards go down into the ground': homes.filter((h) => h.st === STYLE.FRAME && h.L.b0 > 0.5 && !(P(h) & 48)),
    'wooden houses with a flat roof and a bare edge': homes.filter((h) => h.st === STYLE.FRAME && !h.pitched && !h.L.top),
    'stone gables edged with black tin': homes.filter((h) => h.st === STYLE.GREYSTONE && h.pitched && !P(h)),
    'fronts of flats over 40 m, all of one piece': homes.filter((h) => h.best.l > 40 && !h.pitched && !P(h)),
    'gables that a slope at their end cuts off or breaks': rule.filter((h) => h.clip > 0.02 && h.clip < 0.75 && h.st !== STYLE.MODERN),
    'fronts that end under a falling roof': rule.filter((h) => h.slant),
    'factories with their name on them more than once': all.filter((h) => h.names > 1),
  };
  if (o.names) console.log(all.filter((h) => !h.page && !h.made && h.names > 1 && h.best).sort((a, b) => b.names - a.names).slice(0, 6).map((h) => `${h.names} ${h.x.toFixed(0)},${h.z.toFixed(0)} n ${h.best.nx.toFixed(2)},${h.best.nz.toFixed(2)} ${h.best.l.toFixed(0)} m`).join('\n'));
  console.log(`${all.filter((h) => h.page && h.clip > 0.02 && h.clip < 0.75).length} gables of pages are cut off in the same way`);
  console.log(`gables over a front that steps back: ${rule.filter((h) => h.step && h.L.era < 1946).length} by rule until 1945, ${rule.filter((h) => h.step && h.L.era > 1945).length} by rule since, ${all.filter((h) => h.step && h.page).length} with a page, ${all.filter((h) => h.step && h.made).length} made`);
  console.log(`${homes.length} homes by rule until 1945`); for (const [k, L] of Object.entries(F)) console.log(String(L.length).padStart(6), k);
}
