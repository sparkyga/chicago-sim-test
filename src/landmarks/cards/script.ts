/** Something that goes on over many pictures: it gets the seconds since the last one from every `yield`. */
export type Task<T = void> = Generator<void, T, number>;

/** Several of them at once, in the order in which they began. */
export class Script {
  private tasks: Task<unknown>[] = [];
  /** Begin something beside whatever else is going on. */
  run(t: Task<unknown>) { if (!t.next(0).done) this.tasks.push(t); return t; }
  update(dt: number) { for (const t of [...this.tasks]) { if (!this.tasks.includes(t)) continue; if (t.next(dt).done) this.tasks = this.tasks.filter((q) => q !== t); } }
  clear() { const l = this.tasks; this.tasks = []; for (const t of l) t.return(undefined); }
  get busy() { return this.tasks.length > 0; }
}
export function* wait(s: number): Task { for (let t = 0; t < s;) t += yield; }
export function* until(f: () => boolean): Task { while (!f()) yield; }
/** Together, until the last one is done. */
export function* all(...l: Task<unknown>[]): Task { let open = l.filter((t) => !t.next(0).done); while (open.length) { const dt = yield; open = open.filter((t) => !t.next(dt).done); } }
/** An answer that comes from somewhere else. */
export function* answer<T>(p: Promise<T>): Task<T> { let v: T, there = false; void p.then((a) => { v = a; there = true; }); while (!there) yield; return v!; }
