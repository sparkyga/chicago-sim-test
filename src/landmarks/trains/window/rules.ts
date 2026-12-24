import type { Store } from '../../../core/save';

/** Tic-tac-toe on a fogged window against somebody who is never there. One answer for each stop. Nothing in here knows about trains or glass: `next()` is what the other side has done
 *  since the last stop, `put()` what the player does. Nobody can lose. Whoever is about to finds a new column on the glass, and NEW RULE. */
export type Mark = 0 | 1 | 2;
export const X = 1, O = 2;
/** What is on the glass, one after the other. The first three are games, `rule` is the third one after it has got out of hand, and the last ones are no game any more. */
export type Part = 'first' | 'second' | 'third' | 'rule' | 'more' | 'draw' | 'portrait' | 'bye' | 'gone' | 'umbrella' | 'free';
const PARTS: Part[] = ['free', 'first', 'second', 'third', 'rule', 'more', 'draw', 'portrait', 'bye', 'gone', 'umbrella', 'free'];
/** The largest field: more does not fit on a pane. */
export const WIDE = 7, HIGH = 5;

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
/** Three in a row on a field of three by three, or null. */
export const three = (b: readonly Mark[], who: Mark) => LINES.find((l) => l.every((i) => b[i] === who)) ?? null;
const free = (b: readonly Mark[]) => b.flatMap((v, i) => (v ? [] : [i]));
const wins = (b: Mark[], who: Mark) => free(b).filter((i) => { b[i] = who; const w = !!three(b, who); b[i] = 0; return w; });

/** How good a field is for X when `who` is next: 1, 0 or -1, a little less the longer it takes. */
function worth(b: Mark[], who: Mark, deep = 0): number {
  if (three(b, X)) return 1 - deep * 0.01;
  if (three(b, O)) return deep * 0.01 - 1;
  const l = free(b);
  if (!l.length) return 0;
  let best = who === X ? -2 : 2;
  for (const i of l) { b[i] = who; const v = worth(b, who === X ? O : X, deep + 1); b[i] = 0; best = who === X ? Math.max(best, v) : Math.min(best, v); }
  return best;
}
/** The best square for X. Of several that are as good one is drawn. */
export function good(b: Mark[], dice: () => number) {
  let best = -2, l: number[] = [];
  for (const i of free(b)) { b[i] = X; const v = worth(b, O); b[i] = 0; if (v > best + 1e-9) { best = v; l = [i]; } else if (v > best - 1e-9) l.push(i); }
  return l[Math.floor(dice() * l.length)];
}
/** A square for somebody who has not seen what is coming: it neither wins nor stops anybody. */
export function poor(b: Mark[], dice: () => number) {
  const l = free(b), mine = wins(b, X), yours = wins(b, O), calm = l.filter((i) => !mine.includes(i) && !yours.includes(i)), rest = l.filter((i) => !mine.includes(i)), from = calm.length ? calm : rest;
  return from.length ? from[Math.floor(dice() * from.length)] : -1;
}

export class Rules {
  constructor(private store: Store, private dice: () => number = Math.random) {}
  private get n() { return this.store.data.counts; }
  private num(k: string, or = 0) { const v = this.n[`window:${k}`]; return Number.isFinite(v) ? v : or; }
  private set(k: string, v: number) { this.n[`window:${k}`] = v; this.store.touch(); }

  get part(): Part { return PARTS[Math.max(0, Math.min(PARTS.length - 1, Math.floor(this.num('part'))))]; }
  private go(p: Part) { this.set('part', p === 'free' ? PARTS.length - 1 : PARTS.indexOf(p)); this.set('done', 0); }
  /** Nothing has been on any window yet. */
  get fresh() { return !this.num('part'); }
  /** Has the player answered what is on the glass now? */
  get done() { return this.num('done') > 0; }
  /** How often somebody has written. */
  get legs() { return this.num('legs'); }

  /** Size of the field, and where the first square of the old one is in it: columns and rows that have come on at the left and at the top. */
  get w() { return Math.min(WIDE, Math.max(3, this.num('w', 3))); }
  get h() { return Math.min(HIGH, Math.max(3, this.num('h', 3))); }
  get left() { return this.num('left'); }
  get top() { return this.num('top'); }
  /** Row by row from the top left. */
  get field(): Mark[] { const l: Mark[] = [], n = this.w * this.h; let a = this.num('a'), b = this.num('b'); for (let i = 0; i < n; i++) { if (i < 20) { l.push((a % 3) as Mark); a = Math.floor(a / 3); } else { l.push((b % 3) as Mark); b = Math.floor(b / 3); } } return l; }
  private keep(l: readonly Mark[]) { let a = 0, b = 0; for (let i = l.length - 1; i >= 0; i--) if (i < 20) a = a * 3 + l[i]; else b = b * 3 + l[i]; this.set('a', a); this.set('b', b); }
  private size(w: number, h: number, left = 0, top = 0) { this.set('w', w); this.set('h', h); this.set('left', left); this.set('top', top); }
  /** The game before this one, small, for as long as the first square of the new one is open. Null if there was none. */
  get before(): Mark[] | null { const v = this.num('was', -1); if (v < 0) return null; let a = v; return Array.from({ length: 9 }, () => { const m = (a % 3) as Mark; a = Math.floor(a / 3); return m; }); }

  /** Is this a game in which the player is to put an O? */
  get plays() { const p = this.part; return p === 'first' || p === 'second' || p === 'third' || p === 'rule' || p === 'more'; }
  /** May the field be made larger? */
  get grows() { const p = this.part; return p === 'rule' || p === 'more'; }
  /** Lines through squares: three in a row, or, once there is a new rule, all of somebody's, however they lie. */
  get lines(): number[][] {
    const b = this.field, p = this.part, all = (w: Mark) => b.flatMap((v, i) => (v === w ? [i] : []));
    if (p === 'first' || p === 'second' || p === 'third') { const at = three(b, O); return at ? [at] : []; }
    return this.grows ? (this.done ? [all(X), all(O)] : [all(X)]) : [];
  }

  /** Put an O. `c` and `r` may be one beyond the edge once that is allowed. Says whether it counts. */
  put(c: number, r: number): boolean {
    if (!this.plays || this.done) return false;
    let { w, h } = this, b = this.field;
    if (c < 0 || r < 0 || c >= w || r >= h) {
      if (!this.grows || c < -1 || r < -1 || c > w || r > h || (c < 0 || c >= w ? w >= WIDE : false) || (r < 0 || r >= h ? h >= HIGH : false)) return false;
      b = this.grow(b, c < 0 ? 1 : 0, c >= w ? 1 : 0, r < 0 ? 1 : 0, r >= h ? 1 : 0); w = this.w; h = this.h; c = Math.max(0, c); r = Math.max(0, r);
    }
    const i = r * w + c;
    if (b[i]) return false;
    b[i] = O; this.keep(b); this.set('done', 1);
    return true;
  }
  /** Columns and rows more at the left, right, top and bottom. */
  private grow(b: Mark[], l: number, r: number, t: number, d: number): Mark[] {
    const { w, h } = this, W = w + l + r, H = h + t + d, o: Mark[] = Array.from({ length: W * H }, () => 0 as Mark);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[(y + t) * W + x + l] = b[y * w + x];
    this.size(W, H, this.left + l, this.top + t); this.keep(o);
    return o;
  }

  /** A stop has gone by. What is on the glass now? Nothing new as long as the player owes an answer. */
  next() {
    const p = this.part, b = this.field, d = this.dice;
    const write = () => { this.set('legs', this.legs + 1); this.set('done', this.plays && !this.field.includes(0) ? 1 : 0); }; // a full field asks for nothing
    if (this.fresh) { this.go('first'); this.size(3, 3); this.keep([0, 0, 0, 0, X, 0, 0, 0, 0]); write(); return; }
    if (p === 'free' || p === 'gone') return;
    if (p === 'umbrella') return;
    if (p === 'draw') { this.go('portrait'); write(); return; }
    if (p === 'portrait') { this.go('bye'); write(); return; }
    if (p === 'bye') return;
    if (!this.done) return;
    const over = () => { this.set('was', b.reduce<number>((n, _, i) => n * 3 + b[8 - i], 0)); };
    const rule = () => {
      // They could win, or have to give up, and do neither.
      this.set('was', -1); const o = this.grow(b, 0, 1, 0, 0); this.go('rule');
      const row = [0, 1, 2].map((r) => o.slice(r * 4, r * 4 + 3).filter((v) => v === X).length), r = row.indexOf(Math.min(...row)); o[r * 4 + 3] = X; this.keep(o); write();
    };
    if (p === 'first') {
      if (three(b, O) || !free(b).length) { over(); this.go('second'); this.keep([0, 0, 0, 0, 0, 0, 0, 0, 0]); write(); return; } // AGAIN? and the player begins
      const i = poor(b, d); if (i < 0) { rule(); return; }
      b[i] = X; this.keep(b); this.set('was', -1); write(); return;
    }
    if (p === 'second') {
      if (three(b, O) || !free(b).length) { over(); this.go('third'); this.keep([X, 0, 0, 0, 0, 0, 0, 0, 0]); write(); return; }
      if (wins(b, X).length) { rule(); return; }
      b[good(b, d)] = X; this.keep(b); this.set('was', -1); write(); return;
    }
    if (p === 'third') {
      const mine = b.filter((v) => v === X).length;
      if (three(b, O) || mine >= 3 || wins(b, X).length || wins(b, O).length > 1 || free(b).length < 2) { rule(); return; }
      b[good(b, d)] = X; this.keep(b); this.set('was', -1); write(); return;
    }
    if (p === 'rule') {
      // As much as fits, on all sides at once.
      const { w, h } = this, W = Math.min(WIDE, w + 2), H = Math.min(HIGH, h + 2), l = Math.floor((W - w) / 2), t = Math.floor((H - h) / 2), o = this.grow(b, l, W - w - l, t, H - h - t);
      this.go('more');
      let n = 0; for (let k = 0; k < 60 && n < 3; k++) { const i = Math.floor(d() * o.length), x = i % W, y = Math.floor(i / W); if (o[i] || (x > 0 && x < W - 1 && y > 0 && y < H - 1)) continue; o[i] = X; n++; }
      this.keep(o); write(); return;
    }
    this.go('draw'); write();
  }

  /** The figure on the platform has been seen. */
  waved() { if (this.part === 'bye') { this.go('gone'); this.set('at', Date.now()); } }
  /** The next time in a window seat: something leans in the corner. */
  find() { if (this.part === 'gone') { this.go('umbrella'); this.set('legs', this.legs + 1); } }
  take() { if (this.part === 'umbrella') { this.go('free'); this.set('umbrella', 1); } }
  get has() { return this.num('umbrella') > 0; }
}
