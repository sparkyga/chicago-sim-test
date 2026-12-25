const pause = (ms: number) => new Promise<void>((go) => { setTimeout(go, ms); });

/** A part of the program with a file of its own, which the browser fetches when somebody comes near the place it is about. */
export interface Part<T> { /** What is in it, once it is here. */ it: T | null; /** Fetch it, once for everybody who asks. After a failure it can be asked for again. */ come(): Promise<T> }

const ALL: Part<unknown>[] = [];
/** Everything there is, for tests and while somebody works on the game. */
export const all = () => Promise.all(ALL.map((p) => p.come()));

/** `load` has to be an `import()` of a file and nothing else: the build makes a file of its own out of that. */
export function part<M, T>(load: () => Promise<M>, pick: (m: M) => T): Part<T> {
  let busy: Promise<T> | null = null, fails = 0;
  const one = async () => {
    for (let i = 1; ; i++) try {
      // Some browsers remember for as long as the page is open that a file did not arrive. Under another address they ask again.
      const at = fails ? /import\(\s*[`'"]([^`'"]+)/.exec(String(load))?.[1] : null, it = pick(at ? await import(/* @vite-ignore */ `${new URL(at, import.meta.url).href}?${fails}`) : await load());
      if (it === undefined) throw new Error('A part of the program is not what it should be');
      return it;
    } catch (e) {
      fails++; if (i >= 3) throw new Error('A part of the program did not arrive', { cause: e });
      await pause(500 * 2 ** i);
    }
  };
  const p: Part<T> = { it: null, come: () => (busy ??= one().then((t) => (p.it = t), (e) => { busy = null; throw e; })) };
  ALL.push(p); return p;
}

/** Has the game been replaced by a newer version since this page was opened? Then the files that this one still wants are gone, and only loading the page again helps. */
export async function outdated() {
  if (!import.meta.env.PROD || navigator.onLine === false) return false;
  try { const r = await fetch(import.meta.url, { method: 'HEAD', cache: 'no-store' }); return r.status === 404 || (r.ok && !/javascript/.test(r.headers.get('content-type') ?? 'javascript')); } catch { return false; }
}
