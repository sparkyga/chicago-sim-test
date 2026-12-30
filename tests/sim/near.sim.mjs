// The parts of the program that come when somebody is near (src/landmarks/near.ts): every block hears the same from them as if all had been there from the start, whatever order they come in.
//   NEAR=1 node tests/sim/run.mjs near     writes src/landmarks/near.json: the blocks each part touches, and what it changes in the distance. Run it when a neighborhood has changed. Until then the build loads that part before the start.
import { boot, dice, suite } from './boot.mjs';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { now } from '../../src/landmarks/near';
import { OUTSIDE } from '../../src/landmarks/exteriors';
import { HOODS } from '../../src/landmarks/hoods';
import { PARTS as SHELF } from '../../src/world/book/shelf';
import { World } from '../../src/world/world';
import { C } from '../../src/world/classes';

const { marks, pages } = await import(`file://${process.env.SIM_ROOT}/tools/near.mjs`), file = `${process.env.SIM_ROOT}/src/landmarks/near.json`, PARTS = { ...HOODS, ...OUTSIDE };
/** What the game says about lamps, whose glow lies on the ground of the whole map. */
let glow = []; for (const n of ['lamps', 'lamp']) { const f = World.prototype[n]; World.prototype[n] = function (...q) { if (!this.late) glow.push(JSON.stringify(q)); return f.apply(this, q); }; }
now.near = null; // the first game has everything from the start, also with SIM_LATE
const t = suite('near'), a = await boot({ settings: { life: 0 } }), glowed = glow.join('|'), { man } = a.world, blocks = man.chunks.map(([i, j]) => a.world.key(i, j)), at = (k) => [k % man.nx, Math.floor(k / man.nx)], L = (l) => (l.length ? `: ${l.slice(0, 12).join('; ')}${l.length > 12 ? ` and ${l.length - 12} more` : ''}` : '');
/** Where the map of the distance shows artificial turf. */
const turf = (W) => { W.update(0, 0); const l = []; W.overview.forEach((c, i) => { if (c === C.TURF) l.push(i); }); return l.join(); };
/** One number for all that a worker hears about a block. */
const sum = (o, h = createHash('sha1')) => { if (ArrayBuffer.isView(o)) h.update(new Uint8Array(o.buffer, o.byteOffset, o.byteLength)); else if (o && typeof o === 'object') for (const k of Object.keys(o)) { h.update(k); sum(o[k], h); } else h.update(String(o)); return h; };
/** How many modules want to hear of a block: they look where it is, and then at what is in it. */
const heard = (W, k) => { const [i, j] = at(k); let n = 0; for (const f of W.onChunk) { let hit = false; const c = { i, j, x0: man.x0 + i * man.chunk, z0: man.z0 + j * man.chunk, get group() { hit = true; return { children: [] }; }, get cls() { hit = true; return null; } }; try { f(c, true); } catch { hit = true; } if (hit) n++; } return n; };
const round = (W, k, sites) => { const [i, j] = at(k), x = man.x0 + (i + 0.5) * man.chunk, z = man.z0 + (j + 0.5) * man.chunk, r = man.chunk / 2 + 30; return sites.filter((s) => Math.abs(s.x - x) <= r && Math.abs(s.z - z) <= r).map((s) => s.id).join('|'); };
const say = (s, k) => `${sum(s.world.job(...at(k), 3)).digest('hex')} ${heard(s.world, k)} ${round(s.world, k, s.game.sites.list)}`;

// Every part on its own, on a map nobody has asked anything of.
const W = a.world, lists = [...W.asked, a.game.sites.list], MINE = ['clearing', 'cut', 'hang', 'noPorch', 'face', 'regrade', 'lower', 'raise', 'level', 'plant', 'float', 'abut', 'onChunk', 'lowerFar', 'greenFar', 'lamps', 'lamp', 'surface', 'classAt', 'roughHeight', 'laid', 'enclose'];
/** What some may do besides: `each` for frames in which somebody is right there, and what these look at. */
const ALSO = { oakStreet: ['each', 'player'] };
const alone = {}, first = [], why = [];
{
  const kept = lists.map((l) => l.splice(0)), none = blocks.map((k) => ['clear', 'cut', 'grade', 'level', 'float', 'face', 'plant'].some((q) => W.job(...at(k), 3)[q].length)); if (none.some(Boolean)) throw new Error('something is asked for that is in no list');
  for (const [n, p] of Object.entries(PARTS)) {
    const far = [], odd = new Set(), see = (o, ok, own = {}) => new Proxy(o, { get: (q, k) => { if (k in own) return own[k]; if (!ok.includes(k)) odd.add(String(k)); const v = q[k]; return typeof v === 'function' ? v.bind(q) : v; } });
    p.it(see(a.game, ['world', 'sites', ...(ALSO[n] ?? [])], { world: see(W, MINE, Object.fromEntries(['lowerFar', 'greenFar', 'lamps', 'lamp'].map((k) => [k, (...q) => { far.push([k, ...q]); }]))) }));
    const of = blocks.filter((k) => { const j = W.job(...at(k), 3); return ['clear', 'cut', 'grade', 'level', 'float', 'face', 'plant'].some((q) => j[q].length) || j.cap || j.lift || j.laid?.length || heard(W, k) || round(W, k, a.game.sites.list); });
    const off = a.game.sites.list.filter((s) => !blocks.some((k) => { const [i, j] = at(k); return s.x >= man.x0 + i * man.chunk && s.x < man.x0 + (i + 1) * man.chunk && s.z >= man.z0 + j * man.chunk && s.z < man.z0 + (j + 1) * man.chunk; }));
    if (off.length) odd.add(`${off[0].id} stands on no block`);
    for (const l of lists) l.length = 0;
    if (odd.size) { first.push(n); why.push(`${n} (${[...odd].join(', ')})`); } else alone[n] = { at: of, far };
  }
  lists.forEach((l, q) => l.push(...kept[q]));
}
console.log(`     there from the start: ${why.join('; ')}`);
const M = marks(), text = `{\n"grid": ${JSON.stringify({ x0: man.x0, z0: man.z0, size: man.chunk, nx: man.nx })},\n"first": ${JSON.stringify(first)},\n"marks": ${JSON.stringify(Object.fromEntries(first.map((n) => [n, M[n]])))},\n"parts": {\n${Object.entries(alone).map(([n, p]) => `"${n}": ${JSON.stringify({ mark: M[n], ...p })}`).join(',\n')}\n}\n}\n`;
if (process.env.NEAR) writeFileSync(file, text);
let old = {}; try { old = JSON.parse(readFileSync(file, 'utf8')); } catch { /* not there yet */ }
const stale = Object.keys(PARTS).filter((n) => JSON.stringify(alone[n] ?? null) !== JSON.stringify(old.parts?.[n] ? (({ mark, ...q }) => q)(old.parts[n]) : null) || (old.parts?.[n]?.mark ?? old.marks?.[n]) !== M[n]);
t.ok(!stale.length, `near.json knows what each of ${Object.keys(PARTS).length} parts touches${stale.length ? `${L(stale)}. Run it with NEAR=1` : ''}`);
t.ok(Object.keys(PARTS).every((n) => M[n]), 'the build finds the file of every part');

// The same city with the parts coming one by one: the blocks are asked for in any order.
const was = new Map(blocks.map((k) => [k, say(a, k)])), lows = JSON.stringify(W.lows), seen = turf(W), names = a.game.sites.list.map((s) => s.id).join('|');
now.near = { x0: man.x0, z0: man.z0, size: man.chunk, nx: man.nx, parts: alone };
glow = [];
const b = await boot({ settings: { life: 0 } }), V = b.world, d = dice(Number(process.env.SIM_SEED ?? 1)), some = [...blocks], wrong = [], here = b.game.sites.list.length;
// What the guards of the border light is known only from the second game on, so there may be more lamps, but none less.
const dark = glowed.split('|').filter((q) => !glow.includes(q));
const green = turf(V), fields = new Set(green.split(',')).size;
t.ok(!dark.length && JSON.stringify(V.lows) === lows && green === seen && fields > 100, `the distance looks the same before any of them has come, with ${fields} cells of artificial turf${green === seen ? '' : ` instead of ${seen.split(',').length}`}${L(dark)}`);
for (let i = some.length - 1; i > 0; i--) { const j = Math.floor(d() * (i + 1)); [some[i], some[j]] = [some[j], some[i]]; }
let waited = 0;
for (const k of some) { const w = V.before(k); if (w) { waited++; await w; } if (V.before(k)) wrong.push(`${at(k)} still waits`); else if (say(b, k) !== was.get(k)) wrong.push(`${at(k)}`); }
t.ok(!wrong.length, `each of ${blocks.length} blocks hears what it would have heard (${waited} had to wait)${L(wrong)}`);
t.ok(here < b.game.sites.list.length && b.game.sites.list.map((s) => s.id).join('|') === names && JSON.stringify(V.lows) === lows && turf(V) === seen, `all ${b.game.sites.list.length} places are there in the end, in the same order, ${here} of them from the start`);

// A place whose drawings are in files of their own is only built when the ground under it is there, and that waits for them.
const own = b.game.sites.list.filter((s) => s.files?.length), off = own.filter((s) => !blocks.includes(V.key(Math.floor((s.x - man.x0) / man.chunk), Math.floor((s.z - man.z0) / man.chunk))));
t.ok(own.length > 20 && !off.length, `${own.length} places wait for files of their own, each on a block of the map${L(off.map((s) => s.id))}`);

// The book: the build reads where its pages are out of the text.
const P = pages(), miss = []; let n = 0;
for (const [name, p] of Object.entries(SHELF)) { const q = await p.come(), s = new Set(); for (let i = 0; i < (P[name]?.length ?? 0); i += 2) s.add(`${P[name][i]} ${P[name][i + 1]}`); n += q.length; for (const g of q) if (!s.has(`${Math.floor(g.at[0] / 256) * 256} ${Math.floor(g.at[1] / 256) * 256}`)) miss.push(`${name} ${g.at}`); }
t.ok(!miss.length, `the squares of all ${n} pages are known${L(miss)}`);
t.done();
