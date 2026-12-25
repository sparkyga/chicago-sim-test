const pause = (ms: number) => new Promise<void>((go) => { setTimeout(go, ms); });

/** A part of the program with a file of its own, which the browser fetches when somebody comes near the place it is about. */
export interface Part<T> {
  /** What is in it, once it is here. */
  it: T | null;
  /** It will never come: a newer version has taken the place of this one, and its files are gone. Whoever waits for it goes on without. */
  gone: boolean;
  /** Fetch it, once for everybody who asks. After a failure it can be asked for again. */
  come(): Promise<T>;
}

/** What keeps parts from coming that the player can do something about: `gone`, a newer version has replaced this one, or `stuck`, a file does not come although there is a connection. main.ts asks whether to load the page again. */
export const trouble: { is: 'gone' | 'stuck' | null; tell(why: 'gone' | 'stuck'): void } = { is: null, tell(why) { if (this.is !== 'gone') this.is = why; } };

const ALL: Part<unknown>[] = [];
/** Everything there is, for tests and while somebody works on the game. */
export const all = () => Promise.all(ALL.map((p) => p.come()));

/** `load` has to be an `import()` of a file and nothing else: the build makes a file of its own out of that. */
export function part<M, T>(load: () => Promise<M>, pick: (m: M) => T): Part<T> {
  let busy: Promise<T> | null = null, fails = 0, rounds = 0;
  const one = async () => {
    for (let i = 1; ; i++) try {
      // Some browsers remember for as long as the page is open that a file did not arrive. Under another address they ask again. What the build has made of `load` says where the file is, and under which name it has put what is in it.
      const at = i > 2 ? /import\(\s*[`'"]([^`'"]+)[`'"]\s*\)(?:\.then\(\(?(\w+)\)?\s*=>\s*\2\.(\w+)\))?/.exec(String(load)) : null, m = at ? await import(/* @vite-ignore */ `${new URL(at[1], import.meta.url).href}?${++fails}`) : await load(), it = pick(at?.[3] ? m[at[3]] : m);
      if (it === undefined) throw new Error('A part of the program is not what it should be');
      return it;
    } catch (e) {
      if (globalThis.navigator?.onLine === false) { i--; await Promise.race([pause(4000), new Promise((go) => { addEventListener('online', go, { once: true }); })]); continue; } // no connection at all: as in get.ts
      if (trouble.is === 'gone' || (i > 1 && (await outdated()))) { p.gone = true; trouble.tell('gone'); throw new Error('A newer version of the game has just gone online. Load the page again.'); }
      if (i >= 4) { if (++rounds > 1) trouble.tell('stuck'); throw new Error('A part of the program did not arrive', { cause: e }); }
      await pause(500 * 2 ** i);
    }
  };
  const p: Part<T> = { it: null, gone: false, come: () => (busy ??= one().then((t) => { if (trouble.is === 'stuck') trouble.is = null; return (p.it = t); }, (e) => { if (!p.gone) busy = null; throw e; })) };
  ALL.push(p); return p;
}

/** Null if all of these are here, or as much of them as will ever be. Otherwise says when. */
export const wait = (parts: Part<unknown>[]) => (parts.every((p) => p.it || p.gone) ? null : Promise.all(parts.map((p) => p.come().catch((e) => { if (!p.gone) throw e; }))));

/** Has the game been replaced by a newer version since this page was opened? Then the file that is running here is not to be had any more either. */
async function outdated() {
  if (!import.meta.env.PROD) return false;
  try { const r = await fetch(import.meta.url, { method: 'HEAD', cache: 'no-store' }); return r.status === 404 || r.status === 410 || (r.ok && !/javascript/.test(r.headers.get('content-type') ?? 'javascript')); } catch { return false; }
}
