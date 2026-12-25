// Files over a bad line: requests that fail, break off, hang or crawl, a server that is busy, a block that is not there, no connection at all.
import './env.mjs';
import { boot, suite, pause } from './boot.mjs';
import { get } from '../../src/core/get';
import { ready } from '../../src/anim/clips';

const t = suite('net'), real = globalThis.fetch, clock = globalThis.setTimeout, log = [];
/** Seconds pass like milliseconds here. */
const fast = (on) => { globalThis.setTimeout = on ? (f, ms, ...a) => { log.push(ms); return clock(f, ms / 1000, ...a); } : clock; };
const body = (parts, o = {}) => new Response(new ReadableStream({ async start(c) { for (const [ms, q] of parts) { await new Promise((r) => clock(r, ms)); if (q === 'break') { c.error(new TypeError('network')); return; } c.enqueue(new Uint8Array(q)); } c.close(); } }), { headers: { 'content-length': '6' }, ...o });
/** Answers in turn; the last one stays. */
const line = (...a) => { let n = 0; const f = (url, o) => { f.n = ++n; const q = a[Math.min(n, a.length) - 1]; return q === 'fail' ? Promise.reject(new TypeError('network')) : q === 'hang' ? new Promise((_, bad) => { o.signal.addEventListener('abort', () => bad(o.signal.reason)); }) : Promise.resolve(q()); }; globalThis.fetch = f; return f; };
const all = async (tries) => { try { const r = await get('x', tries); return r.ok ? [...new Uint8Array(await r.arrayBuffer())].join('') : r.status; } catch (e) { return e.message; } };
const good = () => body([[0, [1, 2, 3]], [1, [4, 5, 6]]]);

await ready; // the movement library fetches its file by itself, and would take one of the answers made up here
fast(true);
{
  const r = {}; let f = line('fail', 'fail', good); r.flaky = `${await all()} after ${f.n}`;
  f = line(() => new Response('', { status: 503 }), good); r.busy = `${await all()} after ${f.n}`;
  f = line(() => new Response('', { status: 404 }), good); r.missing = `${await all()} after ${f.n}`;
  f = line(() => body([[0, [1, 2]], [1, 'break']]), good); r.middle = `${await all()} after ${f.n}`;
  f = line('fail'); r.dead = `${await all()} after ${f.n}`;
  f = line('fail'); r.once = `${await all(1)} after ${f.n}`;
  t.ok(r.flaky === '123456 after 3' && r.busy === '123456 after 2' && r.missing === '404 after 1' && r.middle === '123456 after 2' && /did not arrive after 4/.test(r.dead) && /after 1/.test(r.once), `a line that breaks: ${Object.entries(r).map(([k, v]) => `${k} ${v}`).join(', ')}`);
}
{
  log.length = 0; const f = line('hang', 'hang', 'hang', 'hang', 'hang', good), q = await all(), wait = log.filter((ms) => ms >= 20000);
  t.ok(q === '123456' && f.n === 6 && wait[1] >= wait[0] * 2, `silence is given up and asked again, with more patience each time (${wait.slice(0, 5).map((ms) => ms / 1000).join(', ')} s)`);
  // Twelve seconds between two pieces, a minute in all: slow, but alive.
  const s = line(() => body([1, 2, 3, 4, 5, 6].map((v) => [12, [v]]))), heard = [], r = await get('x', 4, (k) => heard.push(+k.toFixed(2)));
  t.ok(s.n === 1 && (await r.arrayBuffer()).byteLength === 6 && heard[0] < 0.2 && heard.at(-1) === 1 && heard.every((v, i) => !i || v >= heard[i - 1]), `a file that crawls is not dropped, and tells how far it is (${heard.join(' ')})`);
}
{
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
  const f = line('fail'), p = all(); await new Promise((r) => clock(r, 60)); const n = f.n; Object.defineProperty(navigator, 'onLine', { configurable: true, value: true }); globalThis.fetch = line(good);
  t.ok((await p) === '123456' && n > 4, `without a connection it waits for one instead of giving up (asked ${n} times)`);
}
fast(false); globalThis.fetch = real;

// In the world: a block that does not come is asked for again, and the game knows which one it is.
{
  const s = await boot({ settings: { life: 0 } }), { world: W, game } = s, bad = console.error; let block = true, n = 0; console.error = () => {};
  globalThis.fetch = (url, o) => (block && /\/c\//.test(String(url)) ? (n++, Promise.reject(new TypeError('network'))) : real(url, o));
  globalThis.setTimeout = (f, ms, ...a) => clock(f, ms / 100, ...a);
  game.goTo(-1200, -1500); for (let i = 0; i < 200; i++) { s.frame(); await pause(1); }
  const during = { missing: W.missing(-1200, -1500), settled: game.settled, n }; block = false;
  for (let i = 0; i < 4000 && !game.settled; i++) { s.frame(); await pause(); }
  const after = W.missing(-1200, -1500);
  globalThis.fetch = real; globalThis.setTimeout = clock; console.error = bad;
  t.ok(during.missing && !during.settled && during.n > 8 && game.settled && !after, `a block that does not come is asked for again until it does (${during.n} requests)`);
}
t.done();
