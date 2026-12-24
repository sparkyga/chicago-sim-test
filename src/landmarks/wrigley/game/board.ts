import * as THREE from 'three';
import { DISPLAY } from '../../../game/art';
import type { Game } from '../../../game/game';
import { NEWS, PAINT_FACE, SCOREBOARD, repaint } from '../faces';
import { flagMesh } from '../flags';
import { MAST, OX, OZ } from '../plan';
import { cutWindows } from './openings';

/** What a pitch has come to. */
export type Mark = 'homer' | 'hit' | 'out' | 'foul' | 'miss' | 'take';
/** What the boards show of a round. `last` is one word about the last pitch. */
export type View =
  | { mode: 'practice'; marks: Mark[]; hits: number; homers: number; longest: number; last: string }
  | { mode: 'derby'; homers: number; outs: number; longest: number; best: number; last: string }
  | { mode: 'nine'; /** Bases by inning, for those that are over. */ innings: number[]; inning: number; balls: number; strikes: number; bases: number; pitcher: string; last: string };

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

export class Scores {
  private view: View | null = null;
  private news = '';
  /** Seconds that the big screen still celebrates, and what. */
  private glory = 0; private big = ''; private small = ''; private how = '';
  /** Feet from the plate of the ball in the air, and seconds until the number is painted again. */
  private feet: number | null = null; private rest = 0;
  private flag: 'W' | 'L' | null = null;
  private look = 0;
  /** Lettering that changed and is painted when there is time for it, one face per frame. */
  private todo = new Set<'board' | 'left' | 'right'>();

  constructor(private g: Game) {
    const plain = PAINT_FACE.board, left = PAINT_FACE.left;
    PAINT_FACE.board = (c, w, h) => { const v = this.view; if (v) this[v.mode](c, w, h, v as never); else { plain(c, w, h); this.standing(c); } cutWindows(c); };
    PAINT_FACE.left = (c, w, h) => { if (this.glory > 0) this.cheer(c, w, h); else if (this.feet !== null) this.counting(c, w, h); else if (this.view) this.screen(c, w, h, this.view); else left(c, w, h); };
    g.sites.add({ id: 'wrigley:flag', x: OX, z: OZ, r: 'chunk', build: () => (this.flag ? { root: banner(this.flag) } : {}) });
  }

  /** Is there a round on the boards? */
  get score() { return this.view; }
  show(v: View) { this.view = v; this.todo.add('board'); if (this.feet === null) this.todo.add('left'); }
  /** The ball flies: its distance from the plate, or null when it is down. */
  count(feet: number | null) { if (feet === null && this.feet === null) return; const end = feet === null; this.feet = feet; if (end || this.rest <= 0) { this.rest = 0.1; this.todo.add('left'); } }
  homer(feet: number, where: string, mph: number, up: number) { this.glory = 5.5; this.feet = null; this.big = `${feet} FT`; this.small = where.toUpperCase(); this.how = `${Math.round(mph)} MPH, ${Math.round(up)}° UP`; this.todo.add('left'); }
  idle() { this.view = null; this.glory = 0; this.feet = null; this.todo.add('board').add('left'); }

  update(dt: number) {
    if (this.glory > 0 && (this.glory -= dt) <= 0) this.todo.add('left');
    this.rest -= dt;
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

  private field(c: Pen, w: number, h: number, title: string) { c.fillStyle = GREEN; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.10)'; for (let y = 0; y < h; y += 16) c.fillRect(0, y, w, 1.5); write(c, title, w / 2, 42, 62, INK, w * 0.7, 800); }
  /** Boxes with a heading in the lower half. */
  private boxes(c: Pen, x0: number, L: readonly (readonly [dx: number, l: number, title: string, v: string, color: string])[]) { for (const [dx, l, title, v, col] of L) { write(c, title, x0 + dx + l / 2, 278, 40, INK, l); plate(c, x0 + dx, 304, l, 150, v, 138, col); } }
  /** Ten pitches as ten innings, in plates one can read from the plate. */
  private practice(c: Pen, w: number, h: number, s: Extract<View, { mode: 'practice' }>) {
    this.field(c, w, h, 'BATTING PRACTICE');
    const pw = 114, gap = 10, x0 = (w - 10 * pw - 9 * gap) / 2;
    for (let i = 0; i < 10; i++) { const x = x0 + i * (pw + gap), m = s.marks[i]; write(c, String(i + 1), x + pw / 2, 100, 34, i === s.marks.length ? YELLOW : INK); plate(c, x, 122, pw, 118, m ? SIGN[m][0] : '', 100, m ? SIGN[m][1] : INK); }
    this.boxes(c, x0, [[0, 270, 'HITS', String(s.hits), INK], [300, 270, 'HOME RUNS', String(s.homers), YELLOW], [600, 385, 'LONGEST', s.longest ? `${s.longest} FT` : '', INK]]);
  }
  /** One number that counts, and ten lamps that go out. */
  private derby(c: Pen, w: number, h: number, s: Extract<View, { mode: 'derby' }>) {
    this.field(c, w, h, 'HOME RUN DERBY');
    write(c, 'HOME RUNS', 210, 108, 44, INK, 330); plate(c, 40, 136, 340, 318, String(s.homers), 300, YELLOW);
    write(c, s.outs >= 9 ? 'LAST OUT: GOLD COUNTS DOUBLE' : 'OUTS', 720, 108, 44, s.outs >= 9 ? YELLOW : INK, 520);
    for (let i = 0; i < 10; i++) { c.beginPath(); c.arc(452 + i * 60, 178, 24, 0, 7); c.fillStyle = i < s.outs ? '#d8452e' : STEEL; c.fill(); c.strokeStyle = 'rgba(214,226,210,0.35)'; c.lineWidth = 3; c.stroke(); }
    this.boxes(c, 428, [[0, 380, 'LONGEST', s.longest ? `${s.longest} FT` : '', INK], [410, 190, 'BEST', s.best ? String(s.best) : '', INK]]);
  }
  /** Nine plates, one an inning, as it has always been done. */
  private nine(c: Pen, w: number, h: number, s: Extract<View, { mode: 'nine' }>) {
    this.field(c, w, h, 'NINE AT-BATS');
    const pw = 114, gap = 10, x0 = (w - 10 * pw - 9 * gap) / 2;
    for (let i = 0; i < 9; i++) { const x = x0 + i * (pw + gap), v = s.innings[i]; write(c, String(i + 1), x + pw / 2, 100, 34, i === s.inning ? YELLOW : INK); plate(c, x, 122, pw, 118, v === undefined ? '' : v === 4 ? 'HR' : String(v), 100, v === 4 ? YELLOW : INK); }
    { const x = x0 + 9 * (pw + gap); write(c, 'B', x + pw / 2, 100, 34, INK); plate(c, x, 122, pw, 118, String(s.bases), 100, YELLOW); }
    const lamps = (x: number, title: string, n: number, on: number, color: string) => { write(c, title, x, 278, 40, INK, 260); for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x + (i - (n - 1) / 2) * 74, 372, 28, 0, 7); c.fillStyle = i < on ? color : STEEL; c.fill(); c.strokeStyle = 'rgba(214,226,210,0.35)'; c.lineWidth = 3; c.stroke(); } };
    lamps(x0 + 150, 'BALL', 3, s.balls, '#8fd36a'); lamps(x0 + 420, 'STRIKE', 2, s.strikes, '#f0c23b');
    // Left of the two openings.
    const at = x0 + 787; write(c, 'PITCHING', at, 278, 40, INK, 380); plate(c, x0 + 590, 304, 395, 150); rows(s.pitcher.toUpperCase(), 2).forEach((q, i, a) => write(c, q, at, 381 + (i - (a.length - 1) / 2) * 66, a.length > 1 ? 70 : 88, INK, 366, 800));
  }

  private back(c: Pen, w: number, h: number, a: string, b: string) { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; c.fillRect(0, 0, w, h); }
  private screen(c: Pen, w: number, h: number, s: View) {
    this.back(c, w, h, '#17324f', '#2b6b52');
    const three = (a: string, b: string, d: string) => { write(c, a, w / 2, h * 0.16, 62, '#cfe6da', w * 0.9, 600); write(c, b, w / 2, h * 0.46, 150, '#ffffff', w * 0.9, 800); write(c, d, w / 2, h * 0.76, 64, '#ffe08a', w * 0.9, 700); };
    if (s.mode === 'practice') { const n = s.marks.length; three('BATTING PRACTICE', n >= 10 ? 'THAT IS TEN' : s.last || 'PLAY BALL', n >= 10 ? `${s.hits} ${s.hits === 1 ? 'HIT' : 'HITS'}, ${s.homers} OUT OF THE PARK` : `PITCH ${n + 1} OF 10`); }
    else if (s.mode === 'derby') three('HOME RUN DERBY', s.outs >= 10 ? `${s.homers} HOME ${s.homers === 1 ? 'RUN' : 'RUNS'}` : s.last || 'TEN OUTS', s.outs >= 10 ? 'THAT IS TEN OUTS' : s.outs === 9 ? 'GOLD COUNTS DOUBLE' : `${10 - s.outs} OUTS LEFT`);
    else three(s.inning > 8 ? 'NINE AT-BATS' : `INNING ${s.inning + 1}, ${s.balls} AND ${s.strikes}`, s.inning > 8 ? `${s.bases} ${s.bases === 1 ? 'BASE' : 'BASES'}` : s.last || 'PLAY BALL', s.inning > 8 ? 'THAT IS THE BALL GAME' : s.pitcher.toUpperCase());
  }
  /** Feet from the plate, while it flies. */
  private counting(c: Pen, w: number, h: number) { this.back(c, w, h, '#101f33', '#1d4f7a'); write(c, `${Math.round(this.feet ?? 0)}`, w / 2, h * 0.47, 330, '#ffffff', w * 0.92, 850); write(c, 'FEET', w / 2, h * 0.86, 70, '#ffe08a', w * 0.9, 700); }
  private cheer(c: Pen, w: number, h: number) {
    this.back(c, w, h, '#7d1f24', '#c2272d');
    c.fillStyle = 'rgba(255,255,255,0.07)'; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; c.beginPath(); c.moveTo(w / 2, h * 0.5); c.lineTo(w / 2 + Math.cos(a) * w, h * 0.5 + Math.sin(a) * w); c.lineTo(w / 2 + Math.cos(a + 0.13) * w, h * 0.5 + Math.sin(a + 0.13) * w); c.fill(); }
    write(c, 'HOME RUN', w / 2, h * 0.15, 88, '#ffffff', w * 0.9, 800); write(c, this.big, w / 2, h * 0.46, 200, '#ffe08a', w * 0.92, 850); write(c, this.small, w / 2, h * 0.76, 50, '#ffffff', w * 0.92, 600); write(c, this.how, w / 2, h * 0.90, 46, '#ffe08a', w * 0.92, 600);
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
