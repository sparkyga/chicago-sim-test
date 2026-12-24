// Progress in storage: from version 1, damaged, with no room left, forbidden, from another tab and from another device.
import './env.mjs';
import { suite } from './boot.mjs';
import { FRESH, Store, packSave, unpackSave } from '../../src/core/save';
import { DEFAULTS, loadSettings } from '../../src/core/settings';

const t = suite('saves'), KEY = 'chicago-sim.save', real = globalThis.localStorage, put = (v) => real.setItem(KEY, typeof v === 'string' ? v : JSON.stringify(v));
const swap = (v) => Object.defineProperty(globalThis, 'localStorage', { configurable: true, ...v });

// A save as version 1 wrote it.
const old = { v: 1, xp: 2345, hoods: ['Lake View'], places: ['wrigley'], quests: { lride: 1766000000000 }, best: { hoops: 7 }, look: { skin: 'deep', hair: 'bun', hairColor: 'red', top: '606', bottom: 'shorts', hat: 'cap', glasses: 'round' }, known: ['cab'], keys: ['beach'], door: false, tutorial: true, at: { x: -459, z: -3018, yaw: 0.3 }, pin: null, ride: 'bike', camera: { foot: 'third', ride: 'third' }, far: { foot: 1200.5 }, counts: { animals: 3 }, fish: { ...FRESH.fish, landed: 2, kinds: { perch: { n: 2, len: 9, lb: 0.4, at: 1 } } } };
put(old);
{ const d = new Store().data; const lost = []; (function same(a, b, at) { for (const k of Object.keys(a)) if (a[k] && typeof a[k] === 'object' && b?.[k]) { if (Array.isArray(a[k]) && a[k].length !== b[k].length) lost.push(at + k); same(a[k], b[k], `${at}${k}.`); } else if (a[k] !== b?.[k]) lost.push(at + k); })(old, d, ''); t.ok(!lost.length, `a save of version 1 comes back whole${lost.length ? `, but not ${lost}` : `, with what is new beside it (walk: ${d.look.walk})`}`); }

// Damage of every kind.
const bad = { ...old, xp: 'many', hoods: ['Lake View', 4, null, 'Lake View'], places: {}, quests: { lride: 'yes', talk: 5 }, best: { hoops: 'seven', tennis: 9, golf: null }, look: { skin: 7, hair: 'bun' }, at: { x: 1, z: null, yaw: 0 }, pin: { x: 3 }, camera: 'third', far: { foot: null, wheels: 'x' }, counts: { a: {}, b: 2 }, fish: { casts: 'x', kinds: null, junk: [], got: 4 } };
put(bad);
{ const d = new Store().data, all = [...Object.values(d.best), ...Object.values(d.counts), ...Object.values(d.far), ...Object.values(d.quests)]; t.ok(d.xp === 0 && d.hoods.join() === 'Lake View' && d.places.length === 0 && d.at === null && d.pin === null && d.camera.foot === 'first' && all.every(Number.isFinite) && d.best.tennis === 9 && d.counts.b === 2 && JSON.stringify([d.fish.kinds, d.fish.junk, d.fish.got, d.fish.casts]) === '[{},{},{},0]', `what is broken falls back, the rest stays (${JSON.stringify([d.best, d.counts, d.far, d.quests])})`); }
{ const odd = ['', 'null', '[]', '{', '7', '"x"', '{"v":2}', JSON.stringify(old).slice(0, 200)], r = odd.map((q) => { put(q); try { return new Store().data.xp; } catch (e) { return String(e); } }); t.ok(r.every((q) => q === 0), `half a save starts afresh (${r})`); }

// A page that slept, in the back/forward cache or as a frozen tab, heard nothing of the tab that played on. It must not write its old state over it.
{
  const ears = {}, w = globalThis.addEventListener, d = document.addEventListener, hear = (n, f) => { (ears[n] ??= []).push(f); }, tell = (n, e = {}) => { for (const f of ears[n] ?? []) f(e); };
  put({ ...old, xp: 100 }); globalThis.addEventListener = document.addEventListener = hear; const s = new Store(); globalThis.addEventListener = w; document.addEventListener = d;
  const on = (hidden) => Object.defineProperty(document, 'hidden', { configurable: true, value: hidden }), out = [], left = () => JSON.parse(real.getItem(KEY)).xp;
  for (const wake of [() => { on(false); tell('visibilitychange'); }, () => { on(false); tell('pageshow', { persisted: true }); }]) { on(true); tell('visibilitychange'); put({ ...old, xp: s.data.xp + 900 }); wake(); s.data.xp += 5; s.touch(); s.tick(1.1); out.push(left()); }
  // Nothing there any more, or something of its own that is not written yet: what is in memory stays.
  on(true); tell('visibilitychange'); real.removeItem(KEY); on(false); tell('visibilitychange'); out.push(s.data.xp); s.data.xp += 5; s.touch(); put({ ...old, xp: 1 }); tell('visibilitychange'); out.push(s.data.xp); on(false);
  t.ok(out.join() === '1005,1910,1910,1915', `a page that slept goes on from where the other tab stopped (${out.join(', ')} XP)`);
}
// No room: it says so once, goes on, and writes as soon as there is room.
put(old);
{
  let full = true, said = 0;
  swap({ value: { getItem: (k) => real.getItem(k), removeItem: (k) => real.removeItem(k), setItem(k, v) { if (full) throw new DOMException('full', 'QuotaExceededError'); real.setItem(k, v); } } });
  const s = new Store(); s.onLost = () => { said++; };
  for (let i = 0; i < 5; i++) { s.data.xp += 10; s.touch(); s.tick(1.1); }
  const during = JSON.parse(real.getItem(KEY)).xp, moved = s.replace({ ...structuredClone(FRESH), xp: 9 }), kept = s.data.xp;
  full = false; s.tick(1.1);
  t.ok(said === 1 && during === 2345 && !moved && kept === 2395 && JSON.parse(real.getItem(KEY)).xp === 2395, `full storage: said ${said} time, a code is not taken over half, and it is written once there is room (${JSON.parse(real.getItem(KEY)).xp} XP)`);
  full = true; s.reset(); t.ok(real.getItem(KEY) === null, 'erasing works with full storage too');
}
// Forbidden: every touch of it throws.
swap({ get() { throw new DOMException('no', 'SecurityError'); } });
{ let said = 0; const s = new Store(); s.onLost = () => { said++; }; s.data.xp = 5; s.touch(); s.tick(2); s.tick(2); s.reset(); t.ok(said === 1 && loadSettings().fov === DEFAULTS.fov, 'forbidden storage: one word about it, no errors'); }
swap({ value: real });

// After a code was taken over nothing of the old game may be written on the way out.
{ put(old); const s = new Store(), code = await packSave({ ...structuredClone(FRESH), xp: 777 }), q = await unpackSave(`  ${code.slice(0, 30)}\n${code.slice(30)}`), ok = s.replace(q); s.data.xp = 1; s.touch(); s.flush(); t.ok(ok && JSON.parse(real.getItem(KEY)).xp === 777, 'a code replaces the save, and the old game keeps its hands off'); }
// A tab with version 1 is still open somewhere and writes the save without everything it does not know.
{
  real.removeItem(KEY); real.removeItem('chicago-sim.more');
  const s = new Store(), d = s.data; Object.assign(d, { xp: 900, film: 'plank:WWD', strips: ['a'] }); d.pins.p1 = { x: 1, z: 2, label: 'Mine', color: '#ff0000' }; d.look.walk = 'jaunty'; d.fish.struck = ['boot']; d.fish.holes = [[1, 2, 0.5]]; d.fish.tackle = 'lure'; d.fish.casts = 3; s.touch(); s.flush();
  const old1 = (xp, casts) => { const q = JSON.parse(real.getItem(KEY)); for (const k of ['pins', 'last', 'strips', 'film']) delete q[k]; delete q.look.walk; for (const k of ['tackle', 'holes', 'dares', 'struck', 'smelt']) delete q.fish[k]; q.xp = xp; q.fish.casts = casts; put(q); return new Store().data; };
  const a = old1(950, 7), kept = a.xp === 950 && a.fish.casts === 7 && a.film === 'plank:WWD' && a.pins.p1?.label === 'Mine' && a.look.walk === 'jaunty' && a.fish.struck.join() === 'boot' && a.fish.holes[0]?.join() === '1,2,0.5' && a.fish.tackle === 'lure' && !a.counts['new:v2'];
  const b = old1(10, 0), anew = b.film === '' && !b.pins.p1 && b.look.walk === 'plain' && b.counts['new:v2'] === 1; real.setItem('chicago-sim.more', '{"xp":'); const c = old1(950, 1);
  t.ok(kept && anew && c.xp === 950, `a tab with version 1 takes nothing away from version 2 (${kept}, ${anew})`);
  const n = new Store(); n.reset(); t.ok(JSON.parse(real.getItem('chicago-sim.more')).xp === 0, 'erasing erases the second copy too'); real.removeItem('chicago-sim.more');
}
// Settings.
{ const r = [['null', DEFAULTS.fov], ['{"fov":"wide"}', DEFAULTS.fov], ['{"fov":1e9}', 100], ['{"fov":-3,"time":"teatime","viewRadius":1e6,"sensitivity":0,"life":9,"sway":"wild"}', 55]].map(([q, f]) => { real.setItem('chicago-sim.settings', q); const s = loadSettings(); return s.fov === f && s.time === 'live' && s.viewRadius <= 760 && s.sensitivity >= 0.2 && s.life <= 2 && s.sway === DEFAULTS.sway; }); t.ok(r.every(Boolean), `settings that make no sense do no harm (${r})`); }
t.done();
