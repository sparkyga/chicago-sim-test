import { trouble } from '../core/part';
import type { Job } from './worker';

type Payload = Job extends infer J ? (J extends { id: number } ? Omit<J, 'id'> : never) : never;
interface Wait { ok: (r: never) => void; bad: (e: Error) => void; w: Worker; job: Payload }

/** Fixed set of workers; callers decide the order and how many jobs to queue. */
export class Pool {
  private all = new Set<Worker>();
  private idle: Worker[] = [];
  private waiting = new Map<number, Wait>();
  private next = 1;
  /** Workers lost in a row. A script that cannot load at all must end in an error, not in endless tries. */
  private lost = 0;
  readonly size: number;

  constructor(n = Math.min(4, Math.max(2, (navigator.hardwareConcurrency || 4) - 1))) {
    this.size = n;
    for (let i = 0; i < n; i++) this.idle.push(this.hire());
  }

  private hire() {
    const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    w.onmessage = (e: MessageEvent<{ id: number; res?: unknown; error?: string; gone?: boolean }>) => {
      if (e.data.gone) trouble.tell('gone');
      const j = this.waiting.get(e.data.id);
      this.lost = 0;
      if (!j) return;
      this.waiting.delete(e.data.id);
      this.idle.push(w);
      if (e.data.error) j.bad(new Error(e.data.error));
      else j.ok(e.data.res as never);
    };
    // Its script did not arrive, or it crashed. Put another one in its place and give it the same job.
    w.onerror = (e) => {
      const mine = [...this.waiting].find(([, j]) => j.w === w), text = e.message || 'A part of the program did not load';
      w.terminate();
      this.all.delete(w);
      this.idle = this.idle.filter((q) => q !== w);
      if (++this.lost > 8) { if (mine) { this.waiting.delete(mine[0]); mine[1].bad(new Error(text)); } if (!this.all.size) for (const [id, j] of this.waiting) { this.waiting.delete(id); j.bad(new Error(text)); } return; }
      const fresh = this.hire();
      if (mine) { mine[1].w = fresh; fresh.postMessage({ id: mine[0], ...mine[1].job }); } else this.idle.push(fresh);
    };
    this.all.add(w);
    return w;
  }

  get free() { return this.idle.length; }

  run<T>(job: Payload): Promise<T> {
    const w = this.idle.pop();
    if (!w) return Promise.reject(new Error('no idle worker'));
    const id = this.next++;
    return new Promise<T>((ok, bad) => {
      this.waiting.set(id, { ok: ok as (r: never) => void, bad, w, job });
      w.postMessage({ id, ...job });
    });
  }

  dispose() { for (const w of this.all) w.terminate(); }
}
