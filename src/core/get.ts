const pause = (ms: number) => new Promise<void>((go) => { setTimeout(go, ms); });

/** Fetch a file of the game, all of it. A connection that breaks, also in the middle of a file, or a server that is busy, gets three
 *  more tries; a file that is not there does not. One that has gone silent, as in a tunnel, is dropped and asked for again, each time
 *  with more patience, since on a slow line a file may only be waiting for its turn. `got` hears how much has arrived, 0 to 1. */
export async function get(url: string, tries = 4, got: (share: number) => void = () => {}): Promise<Response> {
  for (let i = 1, quiet = 20000; ; i++) {
    const stop = new AbortController();
    let r: Response | null = null, why: unknown = null, silent = false, timer: ReturnType<typeof setTimeout> | undefined;
    // A page that was asleep itself, as a tab in the background is, hears its clock first and what has arrived meanwhile a moment later.
    const wake = () => { clearTimeout(timer); timer = setTimeout(() => { timer = setTimeout(() => { silent = true; stop.abort(); }, 1500); }, quiet); };
    try {
      wake();
      r = await fetch(url, { signal: stop.signal });
      if (!r.ok && r.status < 500 && r.status !== 429 && r.status !== 408) return r;
      if (r.ok) {
        const parts: Uint8Array<ArrayBuffer>[] = [], all = Number(r.headers.get('content-length')) || 0, b = r.body!.getReader();
        for (let n = 0; ;) { const { done, value } = await b.read(); wake(); if (done) break; parts.push(value); n += value.length; if (all) got(Math.min(1, n / all)); }
        got(1);
        const whole = new Uint8Array(parts.reduce((s, q) => s + q.length, 0));
        for (let i = 0, o = 0; i < parts.length; o += parts[i++].length) whole.set(parts[i], o);
        return new Response(whole, { headers: r.headers });
      }
    } catch (e) { why = e; } finally { clearTimeout(timer); }
    // Whoever asks once asks again on their own. The others are not given up while it is silent or there is no connection at all.
    if (tries > 1 && silent) { quiet *= 2; i--; continue; }
    if (tries > 1 && why && globalThis.navigator?.onLine === false) { i--; await Promise.race([pause(4000), new Promise((go) => { addEventListener('online', go, { once: true }); })]); continue; }
    if (i >= tries) { if (r && !why) return r; throw why instanceof TypeError || silent ? new Error(`${url} did not arrive`, { cause: why }) : why; }
    await pause(500 * 2 ** i);
  }
}
