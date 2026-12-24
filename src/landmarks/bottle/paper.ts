import { type C, dice, type Hand, known, lay, pull, span, write } from './pencil';

/** A page out of a school notebook, in units of a thousandth of its width. The lines are `line` apart, and the text stands between `left` and `right`. */
export const PAGE = { w: 1000, h: 1300, left: 142, right: 962, top: 166, line: 71, size: 46 } as const;
/** Letters in a line, so that they can be read on a phone. */
export const WIDE = 34;
const GRAPHITE = '#3b3d44';
const { sin, cos, max, min, PI } = Math;

/** Break a text into lines. A line break in the text stays one. */
export function lines(s: string, wide = WIDE): string[] {
  const out: string[] = [];
  for (const part of s.split('\n')) { let l = ''; for (const w of part.split(' ')) { if (l && l.length + 1 + w.length > wide) { out.push(l); l = w; } else l = l ? `${l} ${w}` : w; } out.push(l); }
  return out;
}

export interface Sheet {
  seed: number;
  /** Where water got at it: middle and size, in page units. */
  stain?: [number, number, number][];
  /** What was in the bottle before. */
  ketchup?: [number, number, number];
  /** Without lines: the back of the page. */
  blank?: boolean;
  /** Which way it was torn out: the holes are on this side. */
  holes?: 'left' | 'right';
}

/** Nothing is drawn beside the page from here on. Undo it with `restore`. */
export function within(c: C, o: Sheet) { c.save(); outline(c, o); c.clip(); }

/** The outline: torn out of a spiral notebook on one side, cut straight on the others, a corner a little bent. */
function outline(c: C, o: Sheet) {
  const r = dice(o.seed * 3 + 1), { w, h } = PAGE, flip = o.holes === 'right', X = (x: number) => (flip ? w - x : x);
  c.beginPath(); c.moveTo(X(13), 2); c.lineTo(X(w - 9), 1); c.quadraticCurveTo(X(w - 1), 1, X(w - 1), 10); c.lineTo(X(w - 2), h - 12); c.quadraticCurveTo(X(w - 3), h - 1, X(w - 14), h - 2); c.lineTo(X(15), h - 1);
  for (let y = h - 13; y > 12; y -= 29.4) { // each ring has torn its hole open
    const e = () => 7 + r() * 9;
    c.lineTo(X(e()), y); c.lineTo(X(e() + 2), y - 5); c.lineTo(X(24 + r() * 3), y - 7); c.lineTo(X(26 + r() * 2), y - 13); c.lineTo(X(24 + r() * 2), y - 17); c.lineTo(X(e() - 2 * r()), y - 18.5); c.lineTo(X(e() * 0.7 + 2), y - 23);
  }
  c.closePath();
}

/** Where a sheet was creased. */
const FOLDS = { y: [0.335, 0.668], x: [0.5] };

/** Draw the empty page. `c` is scaled so that the page is 1000 wide. */
export function paper(c: C, o: Sheet) {
  const { w, h } = PAGE, r = dice(o.seed);
  c.save();
  outline(c, o);
  c.fillStyle = '#f8f5ea'; c.fill(); c.clip();
  // Light over panels that no longer lie flat.
  for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const y0 = j ? FOLDS.y[j - 1] * h : 0, y1 = j < 2 ? FOLDS.y[j] * h : h, x0 = i * w * 0.5, g = c.createLinearGradient(x0, y0, x0 + w * 0.5 * (i ? 1 : 0.3), y1), a = 0.05 + r() * 0.04, up = (i + j) % 2; g.addColorStop(0, `rgba(${up ? '255,255,255' : '120,104,74'},${up ? a * 3 : a})`); g.addColorStop(1, `rgba(${up ? '120,104,74' : '255,255,255'},${up ? a : a * 3})`); c.fillStyle = g; c.fillRect(x0, y0, w * 0.5 + 1, y1 - y0 + 1); }
  if (!o.blank) {
    c.lineWidth = 1.7;
    for (let i = 0, y = PAGE.top; y < h - 30; i++, y += PAGE.line) { c.strokeStyle = `rgba(108,164,205,${0.6 + 0.12 * sin(i * 1.7)})`; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 2, w * 0.7, y + (r() - 0.5) * 2, w, y); c.stroke(); }
    c.strokeStyle = 'rgba(226,120,138,0.72)'; c.lineWidth = 2; const x = o.holes === 'right' ? w - PAGE.left + 26 : PAGE.left - 26; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 1, h); c.stroke();
  }
  for (const s of o.stain ?? []) stain(c, r, ...s);
  if (o.ketchup) ketchup(c, r, ...o.ketchup);
  creases(c, r);
  // Yellowed along the edges, and the fibres.
  const g = c.createRadialGradient(w / 2, h / 2, h * 0.38, w / 2, h / 2, h * 0.86); g.addColorStop(0, 'rgba(160,128,70,0)'); g.addColorStop(1, 'rgba(160,128,70,0.17)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, a = r() * 6.28, l = 5 + r() * 12; c.strokeStyle = r() < 0.5 ? 'rgba(140,120,84,0.10)' : 'rgba(255,255,255,0.5)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a) * l * 0.5 + 2, y + sin(a) * l * 0.5, x + cos(a + 0.4) * l, y + sin(a + 0.4) * l); c.stroke(); }
  c.restore();
}

/** Folded twice one way and once the other, and carried a long way like that. */
function creases(c: C, r: () => number) {
  const { w, h } = PAGE;
  const one = (x0: number, y0: number, x1: number, y1: number) => {
    const across = y0 === y1, n = 40, q = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x0 + (x1 - x0) * t + (across ? 0 : (r() - 0.5) * 2.2), y0 + (y1 - y0) * t + (across ? (r() - 0.5) * 2.2 : 0)]; }), run = (d: number, color: string, lw: number) => { c.strokeStyle = color; c.lineWidth = lw; c.beginPath(); q.forEach(([x, y], i) => (i ? c.lineTo(x + (across ? 0 : d), y + (across ? d : 0)) : c.moveTo(x + (across ? 0 : d), y + (across ? d : 0)))); c.stroke(); };
    for (const [d, a] of [[16, 0.05], [9, 0.05], [4, 0.06]]) { const g = across ? c.createLinearGradient(0, y0 - d, 0, y0 + d) : c.createLinearGradient(x0 - d, 0, x0 + d, 0); g.addColorStop(0, 'rgba(110,92,58,0)'); g.addColorStop(0.55, `rgba(110,92,58,${a * 2})`); g.addColorStop(1, 'rgba(110,92,58,0)'); c.fillStyle = g; if (across) c.fillRect(0, y0 - d, w, d * 2); else c.fillRect(x0 - d, 0, d * 2, h); }
    run(1.6, 'rgba(120,100,64,0.34)', 1.5); run(-0.6, 'rgba(255,255,255,0.85)', 2.2);
  };
  for (const f of FOLDS.y) one(0, f * h, w, f * h);
  for (const f of FOLDS.x) one(f * w, 0, f * w, h);
  for (const y of FOLDS.y) { c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI, d = i % 2 ? 2.4 : 6 + r() * 5; c.lineTo(w / 2 + cos(a) * d, y * h + sin(a) * d); } c.closePath(); c.fill(); }
}

/** A tide mark: water came, stood for a while and left its edge behind. */
function stain(c: C, r: () => number, x: number, y: number, s: number) {
  const n = 46, a = r() * 6.28, b = r() * 6.28, d = r() * 6.28, at = (k: number, f: number) => { const t = (k / n) * 2 * PI, q = s * f * (1 + 0.13 * sin(t * 2 + a) + 0.07 * sin(t * 5 + b) + 0.035 * sin(t * 9 + d)); return [x + cos(t) * q * 1.12, y + sin(t) * q * 0.92]; };
  const loop = (f: number) => { c.beginPath(); for (let k = 0; k <= n; k++) { const [u, v] = at(k, f); if (k) c.lineTo(u, v); else c.moveTo(u, v); } c.closePath(); };
  loop(1); c.fillStyle = 'rgba(248,245,234,0.42)'; c.fill(); c.fillStyle = 'rgba(196,164,104,0.11)'; c.fill(); // the blue lines ran a little
  loop(0.72); c.fillStyle = 'rgba(255,253,244,0.22)'; c.fill();
  for (let k = 0; k < n; k++) { const [u0, v0] = at(k, 1), [u1, v1] = at(k + 1, 1), m = 0.5 + 0.5 * sin(k * 0.6 + b), i = 0.5 + 0.5 * sin(k * 0.23 + d); for (const [lw, al] of [[9, 0.06], [4.4, 0.12], [1.7, 0.30]]) { c.strokeStyle = `rgba(146,110,56,${al * (0.35 + 0.65 * m) * (0.5 + 0.5 * i)})`; c.lineWidth = lw * (0.6 + 0.7 * m); c.lineCap = 'round'; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); } }
}
/** It was ketchup. */
function ketchup(c: C, r: () => number, x: number, y: number, s: number) {
  const drop = (x: number, y: number, s: number) => { const a = r() * 6.28; c.beginPath(); for (let k = 0; k < 18; k++) { const t = (k / 18) * 2 * PI, q = s * (1 + 0.2 * sin(t * 2 + a) + 0.12 * sin(t * 3 + a * 2)); c.lineTo(x + cos(t) * q, y + sin(t) * q * 0.8); } c.closePath(); c.fill(); };
  c.fillStyle = 'rgba(178,44,24,0.30)'; drop(x, y, s); c.fillStyle = 'rgba(178,44,24,0.25)'; drop(x + s * 0.1, y - s * 0.05, s * 0.72);
  for (let i = 0; i < 4; i++) { const a = -0.5 + r() * 1.4, d = s * (1.5 + r() * 2.2); c.fillStyle = `rgba(178,44,24,${0.2 + r() * 0.16})`; drop(x + cos(a) * d, y + sin(a) * d * 0.7, s * (0.10 + r() * 0.16)); }
}

/** One stretch of handwriting on the lines, from line `from` down. Longer lines are squeezed in, as one does when the margin comes. Gives the line after the last.
 *  In the text, `{old|new}` is a word that was rubbed out and written over, and `_word_` is underlined. */
export function script(c: C, text: string, from: number, seed: number, o: { size?: number; left?: number; right?: number; wide?: number; color?: string; /** No lines to write on: so many units up or down, and from line to line. */ bare?: number; step?: number } = {}) {
  const r = dice(seed * 31 + 7), size = o.size ?? PAGE.size, left = o.left ?? PAGE.left, right = o.right ?? PAGE.right, L = lines(text, o.wide), y = (i: number) => PAGE.top + from * PAGE.line + i * (o.step ?? PAGE.line) - 5 + (o.bare ? o.bare * sin(i * 2.1) : 0);
  const plain = (s: string) => s.replace(/\{[^|]*\|([^}]*)\}/g, '$1').replace(/_/g, '');
  for (const l of L) if (!known(plain(l))) console.error('bottle: no pencil letter for', l);
  // The hand that writes lies on what it has written.
  c.save(); c.globalCompositeOperation = 'multiply';
  L.forEach((l, i) => { const w = (span(plain(l)) * size) / 100; for (let k = 0; k < 3; k++) { const x = left + r() * w * 0.8, d = 60 + r() * 120, g = c.createRadialGradient(0, 0, 0, 0, 0, d); g.addColorStop(0, 'rgba(70,72,82,0.05)'); g.addColorStop(1, 'rgba(70,72,82,0)'); c.save(); c.translate(x, y(i) - size * 0.3); c.scale(1, 0.26); c.fillStyle = g; c.fillRect(-d, -d, 2 * d, 2 * d); c.restore(); } });
  c.restore();
  const old: [string, number, number][] = [], under: [number, number, number][] = [];
  lay(c, 'pencil', (q) => {
    q.fillStyle = o.color ?? GRAPHITE;
    L.forEach((l, i) => {
      const w = (span(plain(l)) * size) / 100, room = right - left, squeeze = min(1, max(0.86, room / w)), hand: Hand = { size, width: size * 0.083, r, slant: 0.02 };
      let x = left + r() * 6, from = -1;
      for (const part of l.split(/(\{[^}]*\}|_)/)) {
        if (part === '_') { if (from < 0) from = x; else { under.push([from, x - size * 0.2, y(i)]); from = -1; } continue; }
        const m = /^\{([^|]*)\|([^}]*)\}$/.exec(part), s = m ? m[2] : part;
        if (!s) continue;
        const x0 = x;
        // A space at the end of a part is not written by `write` alone: it is, as a step.
        x = write(q, s, x, y(i), hand, squeeze);
        if (m) old.push([m[1], x0, y(i)]);
      }
    });
    for (const [a, b, v] of under) { q.beginPath(); const n = 9; pull(q, Array.from({ length: n }, (_, i): [number, number] => [a + ((b - a) * i) / (n - 1), v + size * 0.2 + sin(i * 1.3) * 1.6]), size * 0.09, r); }
  });
  // What was there before: rubbed out, not quite gone.
  if (old.length) lay(c, 'pencil', (q) => { q.fillStyle = GRAPHITE; for (const [s, x, v] of old) write(q, s, x - 4, v + 2, { size, width: size * 0.075, r }); }, { alpha: 0.13 });
  return from + L.length;
}
/** For whoever cannot see the page. */
export const spoken = (s: string) => s.replace(/\{[^|]*\|([^}]*)\}/g, '$1').replace(/_/g, '').replace(/\s+/g, ' ').trim();
