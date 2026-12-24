/** Fetch a file of the game. A connection that breaks, or a server that is busy, gets three more tries; a file that is not there does not. */
export async function get(url: string, tries = 4): Promise<Response> {
  for (let i = 1; ; i++) {
    let r: Response | null = null, why: unknown = null;
    try { r = await fetch(url); if (r.ok || (r.status < 500 && r.status !== 429 && r.status !== 408)) return r; } catch (e) { why = e; }
    if (i >= tries) { if (r) return r; throw why instanceof TypeError ? new Error(`${url} did not arrive`, { cause: why }) : why; }
    await new Promise((go) => setTimeout(go, 500 * 2 ** i));
  }
}
