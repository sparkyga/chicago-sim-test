import { DISPLAY } from '../../game/art';
import type { Page } from './edition';
import { print } from './prints';

/** The front page on a canvas: as a sheet for wide screens, as one column to scroll on small ones, and as what shows in the window of a box. */
export type Form = 'sheet' | 'column' | 'window';

export const PAPER = '#ece4d0', INK = '#1d1a17';
const SERIF = "Georgia, 'Times New Roman', 'Noto Serif', 'DejaVu Serif', serif", SOFT = '#4a443b';
const { max, min, round, ceil } = Math;

export class Pen {
  /** With `dry` nothing is drawn, only measured. */
  constructor(readonly c: CanvasRenderingContext2D, readonly dry: boolean) {}
  font(size: number, face = SERIF, weight: number | string = 400) { this.c.font = `${weight} ${size}px ${face}`; }
  wide(t: string) { return this.c.measureText(t).width; }
  rows(t: string, w: number): string[] {
    const out: string[] = []; let line = '';
    for (const word of t.split(' ')) { const n = line ? `${line} ${word}` : word; if (line && this.wide(n) > w) { out.push(line); line = word; } else line = n; }
    if (line) out.push(line);
    return out;
  }
  /** One row or two, as even as they get. */
  even(t: string, w: number): string[] {
    if (this.wide(t) <= w) return [t];
    const a = t.split(' '); let best = [t], score = Infinity;
    // At the end of a sentence if both rows have room, otherwise in the middle.
    for (let i = 1; i < a.length; i++) { const p = a.slice(0, i).join(' '), q = a.slice(i).join(' '), s = max(this.wide(p), this.wide(q)), k = s > w ? s + w * 9 : /[.?]$/.test(p) ? s - w * 2 : /[,:]$/.test(p) ? s - w * 0.1 : s; if (k < score) { score = k; best = [p, q]; } }
    return best;
  }
  put(t: string, x: number, y: number, align: CanvasTextAlign = 'left', color = INK) { if (this.dry) return; const { c } = this; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(t, x, y); }
  rule(x: number, y: number, w: number, h = 1) { if (this.dry) return; this.c.fillStyle = INK; this.c.fillRect(x, y, w, h); }
  /** How large a headline gets, and its rows: as large as `size`, but never three rows. */
  size(t: string, w: number, size: number, one = false): { s: number; l: string[] } {
    for (let s = size; ; s *= 0.95) { this.font(s, DISPLAY, 850); const l = one ? [t] : this.even(t, w); if (s < 8 || l.every((r) => this.wide(r) <= w)) return { s, l }; }
  }
  /** A headline. Gives the height it takes. */
  head(t: string, x: number, y: number, w: number, size: number, center = false, one = false): number {
    const { s, l } = this.size(t, w, size, one);
    l.forEach((r, i) => this.put(r, center ? x + w / 2 : x, y + s * 0.84 + i * s * 0.94, center ? 'center' : 'left'));
    return s * 0.94 * l.length;
  }
  text(t: string, x: number, y: number, w: number, size: number, o: { gap?: number; face?: string; weight?: number | string; color?: string; center?: boolean } = {}): number {
    const g = size * (o.gap ?? 1.34); this.font(size, o.face, o.weight);
    const l = this.rows(t, w); l.forEach((r, i) => this.put(r, o.center ? x + w / 2 : x, y + size * 0.95 + i * g, o.center ? 'center' : 'left', o.color));
    return l.length * g;
  }
  print(p: Page['main']['print'], x: number, y: number, w: number, h: number) { if (!this.dry) print(this.c, p, x, y, w, h); }
}

const NAME = 'THE NORTH SIDE ECHO';
/** The name of the paper across `w`, spaced out to fill it. */
function name(p: Pen, x: number, y: number, w: number): number {
  p.font(100, SERIF, 700); const s = (100 * w) / p.wide(NAME); p.font(s, SERIF, 700); p.put(NAME, x + w / 2, y + s * 0.8, 'center'); return s * 0.92;
}
/** An ad begins in capitals, as they do. Those words are set bold. */
function advert(p: Pen, t: string, x: number, y: number, w: number, size: number): number {
  const m = /^((?:[A-Z0-9][A-Z0-9.’'-]*,? ?)+)(?=[ ,.:]|$)/.exec(t), lead = m && m[1].replace(/[^A-Z]/g, '').length > 2 ? m[1].trimEnd().replace(/,$/, '') : '', g = size * 1.3;
  p.font(size); const rows = p.rows(t, w * 0.97);
  let left = lead.length, at = y + size * 0.95;
  for (const r of rows) { const k = min(left, r.length), a = r.slice(0, k), b = r.slice(k); p.font(size, SERIF, 700); p.put(a, x, at); const u = a ? p.wide(a) : 0; p.font(size); p.put(b, x + u, at); left -= min(left, r.length + 1); at += g; }
  return rows.length * g;
}

/** Draws the page `w` wide, or only finds out how high it gets. All measures in points of the page. */
export function lay(c: CanvasRenderingContext2D, page: Page, w: number, form: Form, dry = false, h = 0): number {
  const p = new Pen(c, dry), empty = page.main.id === 'nothing';
  if (!dry) { c.fillStyle = PAPER; c.fillRect(0, 0, w, h); }
  if (form === 'window') { // the upper half, folded
    const m = w * 0.035, W = w - 2 * m; let y = h * 0.045;
    y += name(p, m, y, W) + h * 0.012; p.rule(m, y, W, max(2, h * 0.008)); y += h * 0.03;
    y += p.head(page.main.head, m, y, W, h * 0.36) + h * 0.03;
    if (h - y > h * 0.1) p.print(page.main.print, m, y, W, h - y);
    return h;
  }
  const inch = `No. ${page.no.toLocaleString('en-US')}`, ear = page.late ? 'LATE EDITION' : 'ONE QUARTER';
  if (form === 'sheet') {
    const m = 40, W = w - 2 * m; let y = 30;
    // Ears left and right of the name: the weather and the price.
    const side = 172, mid = W - 2 * side - 36;
    for (const [x, a, b] of [[m, 'THE WEATHER', page.weather], [w - m - side, ear, page.late ? 'Something has happened since this morning.' : 'Page 2 is free.']] as const) { if (!dry) { c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(x, y, side, 84); } p.font(15, SERIF, 700); p.put(a, x + side / 2, y + 21, 'center'); p.text(b, x + 8, y + 29, side - 16, 15.5, { center: true, gap: 1.2 }); }
    name(p, m + side + 18, y + 14, mid); y += 97;
    p.rule(m, y, W, 3); p.rule(m, y + 5, W); p.font(16.5, SERIF); p.put(inch, m, y + 24); p.put(page.date, w / 2, y + 24, 'center'); p.put(page.box, w - m, y + 24, 'right'); p.rule(m, y + 32, W); y += 44;
    y += p.head(page.main.head, m, y, W, empty ? 130 : 104, true) + 12;
    // Three columns: the picture and its story, two shorter ones, the small ads.
    const gap = 28, A = 440, C = 286, B = W - A - C - 2 * gap, xb = m + A + gap, xc = xb + B + gap; let a = y, b = y, d = y;
    const foot = 62, room = h ? h - y - foot : 420, tall = min(300, max(190, room - 100));
    if (empty) { p.rule(m, a, A); a += 12; a += p.text(page.main.story, m, a, A, 27); } else { p.print(page.main.print, m, a, A, tall); a += tall + 9; a += p.text(page.main.story, m, a, A, 20.5); }
    page.more.forEach((f, i) => { if (i) { b += 10; p.rule(xb, b, B); b += 12; } b += p.head(f.head, xb, b, B, 39) + 7; b += p.text(f.story, xb, b, B, 18.5); });
    p.font(20, DISPLAY, 800); p.rule(xc, d, C, 3); p.put('SMALL ADS', xc + C / 2, d + 24, 'center'); d += 33; p.rule(xc, d, C); d += 8;
    for (const t of page.ads) { d += advert(p, t, xc, d, C, 17.5) + 7; p.rule(xc + C * 0.36, d, C * 0.28); d += 9; }
    d += 1; d += p.head('CORRECTION', xc, d, C, 20) + 4; d += p.text(page.correction, xc, d, C, 16.5, { gap: 1.25 });
    if (!dry) { c.fillStyle = '#1d1a1766'; c.fillRect(xb - gap / 2, y, 1, max(a, b, d) - y); c.fillRect(xc - gap / 2, y, 1, max(a, b, d) - y); }
    y = max(a, b, d) + 12;
    if (h) y = max(y, h - foot + 8);
    p.rule(m, y, W, 2); y += 8;
    if (page.past) { p.font(21, DISPLAY, 800); p.put(`ON THIS DAY, ${page.past[0]}:  ${page.past[1]}`, w / 2, y + 22, 'center'); } else { p.font(15.5, `${SERIF}`, 'italic'); p.put(empty ? 'Continued on page 2. Page 2 is empty.' : 'If you have seen something, so have we.', w / 2, y + 19, 'center', SOFT); }
    return y + 40;
  }
  const m = round(w * 0.045), W = w - 2 * m; let y = m;
  y += name(p, m, y, W) + 5; p.rule(m, y, W, 2.5); y += 7;
  p.font(12.5, SERIF); p.put(page.date, m, y + 12); p.put(page.late ? 'Late edition' : inch, w - m, y + 12, 'right'); y += 18; p.rule(m, y, W); y += 9;
  y += p.head(page.main.head, m, y, W, empty ? 60 : 58) + 9;
  if (!empty) { const t = round(W * 0.58); p.print(page.main.print, m, y, W, t); y += t + 7; }
  y += p.text(page.main.story, m, y, W, 16.5) + 8;
  p.rule(m, y, W); y += 6; p.font(14.5, SERIF, 700); const u = p.wide('Weather: '); p.put('Weather: ', m, y + 14.5); p.font(14.5); if (u + p.wide(page.weather) < W) { p.put(page.weather.replace(/^Weather: l/, 'L'), m + u, y + 14.5); y += 23; } else y += 20 + p.text(page.weather, m, y + 20, W, 14.5);
  for (const f of page.more) { p.rule(m, y, W); y += 9; y += p.head(f.head, m, y, W, 30) + 5; y += p.text(f.story, m, y, W, 15.5) + 9; }
  p.rule(m, y, W, 2.5); p.font(17, DISPLAY, 800); p.put('SMALL ADS', w / 2, y + 21, 'center'); y += 29; p.rule(m, y, W); y += 7;
  for (const t of page.ads) { y += advert(p, t, m, y, W, 15.5) + 6; p.rule(m + W * 0.38, y, W * 0.24); y += 8; }
  y += p.head('CORRECTION', m, y, W, 17) + 3; y += p.text(page.correction, m, y, W, 15) + 9;
  if (page.past) { p.rule(m, y, W, 2); y += 8; p.font(13, SERIF, 'italic'); p.put(`On this day, ${page.past[0]}`, m, y + 12); y += 18; y += p.head(page.past[1], m, y, W, 24) + 6; }
  else if (empty) { p.rule(m, y, W); y += 6; y += p.text('Continued on page 2. Page 2 is empty.', m, y, W, 13, { color: SOFT }); }
  return ceil(y + m);
}

/** A canvas with the page on it, sharp on this screen. `w` is its width in points of the page, `k` how many dots make one. */
export function draw(page: Page, form: Form, w: number, k: number, h = 0): HTMLCanvasElement {
  const e = document.createElement('canvas'), c = e.getContext('2d')!, tall = form === 'window' ? h : max(h, lay(c, page, w, form, true, h));
  e.width = round(w * k); e.height = round(tall * k);
  c.setTransform(k, 0, 0, k, 0, 0); lay(c, page, w, form, false, tall);
  return e;
}
