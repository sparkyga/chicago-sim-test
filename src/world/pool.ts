import type { Job } from './worker';

type Payload = Job extends infer J ? (J extends { id: number } ? Omit<J, 'id'> : never) : never;

/** Fixed set of workers; callers decide the order and how many jobs to queue. */
export class Pool {
  private workers: Worker[] = [];
  private idle: Worker[] = [];
  private waiting = new Map<number, { ok: (r: never) => void; bad: (e: Error) => void; w: Worker }>();
  private next = 1;
  readonly size: number;

  constructor(n = Math.min(4, Math.max(2, (navigator.hardwareConcurrency || 4) - 1))) {
    this.size = n;
    for (let i = 0; i < n; i++) {
      const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
      w.onmessage = (e: MessageEvent<{ id: number; res?: unknown; error?: string }>) => {
        const j = this.waiting.get(e.data.id);
        if (!j) return;
        this.waiting.delete(e.data.id);
        this.idle.push(w);
        if (e.data.error) j.bad(new Error(e.data.error));
        else j.ok(e.data.res as never);
      };
      w.onerror = (e) => {
        for (const [id, j] of this.waiting) if (j.w === w) { this.waiting.delete(id); this.idle.push(w); j.bad(new Error(e.message || 'worker failed')); }
      };
      this.workers.push(w);
      this.idle.push(w);
    }
  }

  get free() { return this.idle.length; }

  run<T>(job: Payload): Promise<T> {
    const w = this.idle.pop();
    if (!w) return Promise.reject(new Error('no idle worker'));
    const id = this.next++;
    return new Promise<T>((ok, bad) => {
      this.waiting.set(id, { ok: ok as (r: never) => void, bad, w });
      w.postMessage({ id, ...job });
    });
  }

  dispose() { for (const w of this.workers) w.terminate(); }
}
