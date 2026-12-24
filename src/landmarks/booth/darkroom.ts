import type { C } from '../bottle/pencil';
import { carton, develop, H, him, W, you } from './studio';
import { faceOf, saysOf, type Strip } from './rules';

/** Work that is done a few milliseconds at a time, in the order it came in; what somebody waits for goes first. */
export class Darkroom {
  private jobs: { work: Iterator<void>; soon: boolean }[] = [];
  /** Nothing can be drawn here, as in the suites: then nothing is worked out either. */
  readonly blind = (() => { try { const e = document.createElement('canvas'); e.width = e.height = 2; return !(e.getContext('2d')?.getImageData?.(0, 0, 1, 1)?.data?.length === 4); } catch { return true; } })();
  add(work: Iterator<void>, soon = false) { if (this.blind) return; this.jobs.push({ work, soon }); }
  get busy() { return this.jobs.length > 0; }
  get urgent() { return this.jobs.some((j) => j.soon); }
  drop() { this.jobs = this.jobs.filter((j) => !j.soon); }
  /** For so many milliseconds. */
  run(ms: number) {
    const t = performance.now();
    while (this.jobs.length && performance.now() - t < ms) { const j = this.jobs.find((q) => q.soon) ?? this.jobs[0]; let done = true; try { done = !!j.work.next().done; } catch (e) { console.error('darkroom', e); } if (done) this.jobs.splice(this.jobs.indexOf(j), 1); }
  }
  /** Everything somebody waits for, now. */
  finish() { while (this.urgent) this.run(50); }
}

const EDGE = 15, GAP = 9;
/** Size of a whole strip in dots, and where picture `i` begins on it. */
export const PAPER = { w: W + 2 * EDGE, h: 4 * H + 3 * GAP + 2 * EDGE + 8 }, topOf = (i: number) => EDGE + i * (H + GAP);

/** Empty paper, not quite white. */
export function blank(): HTMLCanvasElement { const e = document.createElement('canvas'); e.width = PAPER.w; e.height = PAPER.h; const c = e.getContext('2d'); if (c) { c.fillStyle = '#e9e6de'; c.fillRect(0, 0, PAPER.w, PAPER.h); c.fillStyle = '#1b1a19'; for (let i = 0; i < 4; i++) c.fillRect(EDGE, topOf(i), W, H); } return e; }
/** Picture `i` of a strip, onto its place on the paper. */
export function* print(c: C, s: Strip, i: number, k = 2): Generator<void> {
  const seed = s.n * 7 + i * 3 + 2, e = document.createElement('canvas'); e.width = W; e.height = H;
  const plate = yield* i === 3 && s.him ? him(faceOf(s.him), saysOf(s.him), seed, k) : you(s.look, s.acts[i], i === 3 && s.card ? s.card : null, seed, k);
  yield* develop(e.getContext('2d')!, plate, seed, k, W, H, i === 3 && s.him ? { warm: 0.35, grain: 1.35 } : {});
  // The paper does not run quite straight through the machine.
  c.save(); c.translate(EDGE + W / 2, topOf(i) + H / 2); c.rotate(((seed * 37) % 11 - 5) * 0.0009); c.drawImage(e, -W / 2, -H / 2); c.restore();
}
export { carton };
