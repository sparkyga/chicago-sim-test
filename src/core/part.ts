import { get } from './get';

const pause = (ms: number) => new Promise<void>((go) => { setTimeout(go, ms); });

/** A part of the program with a file of its own, which the browser fetches when somebody comes near the place it is about. */
export interface Part<T> {
  /** What is in it, once it is here. */
  it: T | null;
  /** It will never come. Whoever waits for it goes on without. */
  gone: boolean;
  /** Fetch it, once for everybody who asks. After a failure it can be asked for again, unless it is `gone`. */
  come(): Promise<T>;
}

/** What keeps parts from coming that the player can do something about: `gone`, a newer version has replaced this one, or `stuck`, a file does not come although there is a connection. main.ts asks whether to load the page again. */
export const trouble: { is: 'gone' | 'stuck' | null; tell(why: 'gone' | 'stuck'): void } = { is: null, tell(why) { if (this.is !== 'gone') this.is = why; } };

const ALL: Part<unknown>[] = [];
/** Everything there is, for tests and while somebody works on the game. */
export const all = () => Promise.all(ALL.map((p) => p.come()));

/** Files that have arrived once, and which others each of them needs. */
const here = new Map<string, Promise<string[]>>();
const file = (url: string) => {
  let p = here.get(url); if (p) return p;
  here.set(url, (p = get(url, 1).then(async (r) => {
    if (!r.ok || !/javascript/.test(r.headers.get('content-type') ?? 'javascript')) throw new Error(`${url}: ${r.ok ? 'not a program' : `HTTP ${r.status}`}`);
    return [...(await r.text()).matchAll(/(?:from|import)\s*["'`]\.\/([\w.-]+\.js)["'`]/g)].map((m) => new URL(m[1], url).href);
  })));
  p.catch(() => here.delete(url)); return p;
};
/** Get a file of the program and all it needs, without running it. Some browsers remember for as long as the page is open that an `import()` has failed, also for the files behind it, and many parts share those: one that is lost once would take
 *  all of them along. So a file is only imported once it is known to come. The browser keeps it, and does not load it twice. */
async function fetched(url: string, seen = new Set([import.meta.url])) { if (seen.has(url)) return; seen.add(url); await Promise.all((await file(url)).map((q) => fetched(q, seen))); }

/** Is the program that runs here still to be had? `gone` means that a newer version has taken its place, `silent` that nobody answers. */
async function home(): Promise<'there' | 'gone' | 'silent'> {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 6000);
  try { const r = await fetch(import.meta.url, { method: 'HEAD', cache: 'no-store', signal: stop.signal }); return r.status === 404 || r.status === 410 || (r.ok && !/javascript/.test(r.headers.get('content-type') ?? 'javascript')) ? 'gone' : r.ok ? 'there' : 'silent'; } catch { return 'silent'; } finally { clearTimeout(t); }
}

/** Failures while the server answers, after which a part is given up. One that took long to fail counts for three. */
const ENOUGH = 6;
/** `load` has to be an `import()` of a file and nothing else: the build makes a file of its own out of that. */
export function part<M, T>(load: () => Promise<M>, pick: (m: M) => T): Part<T> {
  let busy: Promise<T> | null = null, strikes = 0, others = 0;
  const one = async () => {
    // What the build has made of `load` says where the file is, and under which name it has put what is in it. The headless suites have no server, their files are simply there.
    const at = import.meta.env.PROD && /^https?:/.test(import.meta.url) ? /import\(\s*[`'"](\.\/[^`'"]+\.js)[`'"]\s*\)(?:\.then\(\(?(\w+)\)?\s*=>\s*\2\.(\w+)\))?/.exec(String(load)) : null, url = at && new URL(at[1], import.meta.url).href;
    for (let i = 1; ; i++) {
      const t0 = performance.now(); let why: unknown;
      try {
        if (url) await fetched(url);
        // It is there. If it cannot be imported all the same, the browser may ask again under another address.
        const m = await Promise.race([others ? import(/* @vite-ignore */ `${url}?${others}`).then((q) => (at![3] ? q[at![3]] : q)) : load(), pause(30000).then(() => { throw new Error(`${url} arrives, but nothing comes of it`); })]), it = pick(m as M);
        if (it === undefined) throw new Error('A part of the program is not what it should be');
        return it;
      } catch (e) { why = e; if (url && here.has(url)) others++; }
      if (globalThis.navigator?.onLine === false) { i--; await Promise.race([pause(4000), new Promise((go) => { addEventListener('online', go, { once: true }); })]); continue; } // no connection at all: as in get.ts
      const was = trouble.is === 'gone' ? 'gone' : url ? await home() : 'there';
      if (was === 'there') strikes += performance.now() - t0 > 15000 ? 3 : 1;
      if (was === 'gone' || strikes >= ENOUGH) { p.gone = true; trouble.tell(was === 'gone' ? 'gone' : 'stuck'); throw new Error(was === 'gone' ? 'A newer version of the game has just gone online. Load the page again.' : `A part of the program does not arrive: ${why}`); }
      if (i >= 4) throw new Error('A part of the program did not arrive', { cause: why });
      await pause(500 * 2 ** i);
    }
  };
  const p: Part<T> = { it: null, gone: false, come: () => (busy ??= one().then((t) => (p.it = t), (e) => { if (!p.gone) busy = null; throw e; })) };
  ALL.push(p); return p;
}

/** Null if all of these are here, or as much of them as will ever be. Otherwise says when. */
export const wait = (parts: Part<unknown>[]) => (parts.every((p) => p.it || p.gone) ? null : Promise.all(parts.map((p) => p.come().catch((e) => { if (!p.gone) throw e; }))));
