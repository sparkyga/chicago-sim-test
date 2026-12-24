import * as THREE from 'three';
import { DISPLAY } from '../../../game/art';
import type { Game } from '../../../game/game';
import { NEWS, PAINT_FACE, SCOREBOARD, repaint } from '../faces';
import { flagMesh } from '../flags';
import { MAST, OX, OZ } from '../plan';
import type { Boards, Mark, Score } from './batting';
import { cutWindows } from './openings';

/** Everything in the park that tells how it stands: the hand-turned scoreboard, the video boards, and the flag over it all. */
type Pen = CanvasRenderingContext2D;
const INK = '#e9eadb', YELLOW = '#f7cb2d', STEEL = '#143526', GREEN = '#1f4d38';
const write = (c: Pen, s: string, x: number, y: number, px: number, color = INK, most = 1e4, weight = 700, align: CanvasTextAlign = 'center') => { c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.font = `${weight} ${px}px ${DISPLAY}`; const l = c.measureText(s).width; if (l > most) c.font = `${weight} ${(px * most) / l}px ${DISPLAY}`; c.fillText(s, x, y + px * 0.04); };
/** A steel plate in its slot, a little out of line as if somebody had hung it by hand. */
const plate = (c: Pen, x: number, y: number, w: number, h: number, s = '', px = h * 0.86, color = INK) => {
  c.fillStyle = STEEL; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(214,226,210,0.2)'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, w - 2, h - 2);
  if (!s) return;
  const k = Math.sin(x * 12.9 + y * 7.7 + s.length * 3.1);
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(k * 0.012);
  c.fillStyle = '#19422f'; c.fillRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
  write(c, s, 0, 0, px, color, w * 0.86, 800); c.restore();
};
/** What hangs in the slot of a pitch: scorekeepers have written K for a strikeout since the 1860s. */
const SIGN: Record<Mark, [string, string]> = { homer: ['HR', YELLOW], hit: ['H', INK], out: ['0', INK], foul: ['F', '#a9b8a6'], miss: ['K', '#a9b8a6'], take: ['–', '#a9b8a6'] };

/** Break a line into at most `n` rows of about the same length. */
export function rows(s: string, n: number): string[] {
  const w = s.split(' '), out: string[] = [], per = s.length / Math.min(n, Math.ceil(s.length / 14) || 1);
  for (const q of w) if (out.length && (out[out.length - 1].length + q.length + 1 <= per + 3 || out.length === n)) out[out.length - 1] += ` ${q}`; else out.push(q);
  return out;
}
/** Runs of both teams in a line such as "Cubs beat Cardinals 5–3, Sep 27" or "Cubs 3, Cardinals 2, live". */
export function runs(line: string): { cubs: number; them: number; name: string } | null {
  const a = /^Cubs (beat|lost to) (.+) (\d+)[–-](\d+),/.exec(line), b = /^Cubs (\d+), (.+) (\d+), live/.exec(line);
  if (b) return { cubs: Number(b[1]), them: Number(b[3]), name: b[2] };
  if (!a) return null;
  const hi = Math.max(Number(a[3]), Number(a[4])), lo = Math.min(Number(a[3]), Number(a[4]));
  return a[1] === 'beat' ? { cubs: hi, them: lo, name: a[2] } : { cubs: lo, them: hi, name: a[2] };
}

export class Scores implements Boards {
  private score: Score | null = null;
  private last = '';
  private news = '';
  /** Seconds that the big screen still celebrates, and what. */
  private glory = 0; private big = ''; private small = '';
  private flag: 'W' | 'L' | null = null;
  private look = 0;
  /** Lettering that changed and is painted when there is time for it, one face per frame. */
  private todo = new Set<'board' | 'left' | 'right'>();

  constructor(private g: Game) {
    const plain = PAINT_FACE.board, left = PAINT_FACE.left;
    PAINT_FACE.board = (c, w, h) => { if (this.score) this.practice(c, w, h, this.score); else { plain(c, w, h); this.standing(c); } cutWindows(c); };
    PAINT_FACE.left = (c, w, h) => { if (this.glory > 0) this.cheer(c, w, h); else if (this.score) this.screen(c, w, h, this.score); else left(c, w, h); };
    g.sites.add({ id: 'wrigley:flag', x: OX, z: OZ, r: 'chunk', build: () => (this.flag ? { root: banner(this.flag) } : {}) });
  }

  round(s: Score, last: string) { this.score = s; this.last = last; this.todo.add('board').add('left'); }
  homer(feet: number, where: string) { this.glory = 5.5; this.big = `${feet} FT`; this.small = where.toUpperCase(); this.todo.add('left'); }
  idle() { this.score = null; this.glory = 0; this.todo.add('board').add('left'); }

  update(dt: number) {
    if (this.glory > 0 && (this.glory -= dt) <= 0) this.todo.add('left');
    for (const n of this.todo) { this.todo.delete(n); repaint(n); break; }
    if ((this.look -= dt) > 0) return;
    this.look = 1;
    const c = this.g.live.data.cubs, line = c?.text ?? '';
    if (line !== this.news) { this.news = line; NEWS.line = line.toUpperCase(); this.todo.add('board').add('left').add('right'); }
    if ((c?.flag ?? null) !== this.flag) { this.flag = c?.flag ?? null; this.g.sites.drop('wrigley:flag'); }
  }

  /** No game: the last result or the next one, where the umpires' numbers would hang. */
  private standing(c: Pen) {
    const [a, b] = SCOREBOARD.middle, m = (a + b) / 2, r = runs(this.news);
    c.fillStyle = GREEN; c.fillRect(a + 6, 318, b - a - 12, 144);
    if (!this.news) { write(c, 'NO GAME TODAY', m, 372, 40, INK, 300, 700); write(c, 'EST 1937', m, 430, 20, 'rgba(233,234,219,0.7)'); return; }
    if (r) { const x = a + 154; plate(c, x, 222, 48, 38, String(r.them), 34); plate(c, x, 268, 48, 38, String(r.cubs), 34); c.fillStyle = GREEN; c.fillRect(a + 6, 222, 140, 38); write(c, r.name.toUpperCase(), a + 76, 240, 24, INK, 132); }
    const L = rows(this.news.toUpperCase(), 3), px = L.length > 2 ? 38 : 46;
    L.forEach((t, i) => write(c, t, m, 390 + (i - (L.length - 1) / 2) * (px + 5), px, INK, 306, 700));
  }

  /** Ten pitches as ten innings, in plates one can read from the plate. */
  private practice(c: Pen, w: number, h: number, s: Score) {
    c.fillStyle = GREEN; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,0.10)'; for (let y = 0; y < h; y += 16) c.fillRect(0, y, w, 1.5);
    write(c, 'BATTING PRACTICE', w / 2, 42, 62, INK, w * 0.7, 800);
    const pw = 114, gap = 10, x0 = (w - 10 * pw - 9 * gap) / 2;
    for (let i = 0; i < 10; i++) {
      const x = x0 + i * (pw + gap), m = s.marks[i];
      write(c, String(i + 1), x + pw / 2, 100, 34, i === s.marks.length ? YELLOW : INK);
      plate(c, x, 122, pw, 118, m ? SIGN[m][0] : '', 100, m ? SIGN[m][1] : INK);
    }
    for (const [x, l, title, v, col] of [[x0, 270, 'HITS', String(s.hits), INK], [x0 + 300, 270, 'HOME RUNS', String(s.homers), YELLOW], [x0 + 600, 385, 'LONGEST', s.longest ? `${s.longest} FT` : '', INK]] as const) { write(c, title, x + l / 2, 278, 40, INK, l); plate(c, x, 304, l, 150, v, 138, col); }
  }

  private back(c: Pen, w: number, h: number, a: string, b: string) { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; c.fillRect(0, 0, w, h); }
  private screen(c: Pen, w: number, h: number, s: Score) {
    this.back(c, w, h, '#17324f', '#2b6b52');
    const n = s.marks.length, word: Record<string, string> = { homer: 'HOME RUN', hit: 'BASE HIT', out: 'OUT', foul: 'FOUL BALL', miss: 'SWUNG THROUGH IT', take: 'LET IT GO' };
    write(c, 'BATTING PRACTICE', w / 2, h * 0.16, 62, '#cfe6da', w * 0.9, 600);
    write(c, n >= 10 ? 'THAT IS TEN' : n ? word[this.last] ?? '' : 'PLAY BALL', w / 2, h * 0.46, 150, '#ffffff', w * 0.9, 800);
    write(c, n >= 10 ? `${s.hits} ${s.hits === 1 ? 'HIT' : 'HITS'}, ${s.homers} OUT OF THE PARK` : `PITCH ${n + 1} OF 10`, w / 2, h * 0.76, 64, '#ffe08a', w * 0.9, 700);
  }
  private cheer(c: Pen, w: number, h: number) {
    this.back(c, w, h, '#7d1f24', '#c2272d');
    c.fillStyle = 'rgba(255,255,255,0.07)'; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; c.beginPath(); c.moveTo(w / 2, h * 0.5); c.lineTo(w / 2 + Math.cos(a) * w, h * 0.5 + Math.sin(a) * w); c.lineTo(w / 2 + Math.cos(a + 0.13) * w, h * 0.5 + Math.sin(a + 0.13) * w); c.fill(); }
    write(c, 'HOME RUN', w / 2, h * 0.2, 104, '#ffffff', w * 0.9, 800); write(c, this.big, w / 2, h * 0.55, 210, '#ffe08a', w * 0.92, 850); write(c, this.small, w / 2, h * 0.87, 54, '#ffffff', w * 0.92, 600);
  }
}

/** White with a blue W after a win at home, blue with a white L after a loss. Sewn so that both sides read the right way. */
function banner(k: 'W' | 'L'): THREE.Group {
  const art = (mirror: boolean) => (c: Pen, w: number, h: number) => {
    c.fillStyle = k === 'W' ? '#f7f5ee' : '#1f4590'; c.fillRect(0, 0, w, h);
    if (mirror) { c.translate(w, 0); c.scale(-1, 1); }
    write(c, k, w / 2, h * 0.53, h * 1.02, k === 'W' ? '#1f4590' : '#f7f5ee', w, 850);
  }, g = new THREE.Group(), at = [{ x: MAST.x, y: MAST.y1 - 2.1, z: MAST.z, w: 3.7, h: 2.3, art: 'f', hang: -1.3 }]; // under the flag of the country
  for (const [side, m] of k === 'W' ? [[THREE.DoubleSide, false]] as const : [[THREE.FrontSide, false], [THREE.BackSide, true]] as const) { const f = flagMesh(at, { f: art(m) }); (f.material as THREE.Material).side = side; g.add(f); }
  g.position.set(OX, 0, OZ);
  return g;
}
