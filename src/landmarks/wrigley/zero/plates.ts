import { DISPLAY } from '../../../game/art';
import { type Actor, BASE, cast, FIELD, FIRST, flying, GOAT, H, LAMP, LAMPS, lit, drops, order, PIC, PLACES, plate, rain, SLOT, slotX, TURN, W, wave, WAVES } from './story';

/** The painter of the scoreboard while it tells its story. It knows what hangs there already and paints only what has changed: the row of big plates when
 *  somebody in it moves, and of the small ones at most sixty in a picture. The rest have their turn in the next. */
type Pen = CanvasRenderingContext2D;
const INK = '#f2f2e2', GOLD = '#ffd23a', GREEN = '#1f4d38', DARK = '#0a1a13', STEEL = '#1f5a40', EDGE = 'rgba(214,226,210,0.30)', BACK = '#0d2219', LAMP_ON = ['#8fe36a', '#ffcf3e', '#ff5a3c'];
const { min, max, cos, sin, PI, floor, abs, round } = Math;
/** At most this many small plates in one picture. */
export const MOST = 60;
const canvas = (w: number, h: number) => { const e = document.createElement('canvas'); e.width = w; e.height = h; return e; };
const write = (c: Pen, s: string, x: number, y: number, px: number, color: string, most = 1e4, weight = 800) => { c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${weight} ${px}px ${DISPLAY}`; const l = c.measureText(s).width; if (l > most) { c.save(); c.translate(x, y); c.scale(most / l, 1); c.fillText(s, 0, px * 0.04); c.restore(); } else c.fillText(s, x, y + px * 0.04); };

/** The strip of the big slots, from the innings above it down to the lamps. */
const ROW_H = FIELD.y;
const CH = H / 8;

/** A zero that can be laced in: `k` 1 is an eight. */
function lace(c: Pen, k: number, color: string) {
  const a = 27, b = 53, n = 44; c.beginPath();
  for (let i = 0; i <= n; i++) { const w = (i / n) * PI * 2, u = cos(w), v = sin(w), e = (q: number) => Math.sign(q) * abs(q) ** 0.62, y = e(v) * b, x = e(u) * a * (1 - 0.86 * k * Math.exp(-((y / 15) ** 2))) * (1 + 0.10 * max(0, k) * Math.exp(-(((abs(y) - 30) / 16) ** 2))); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.closePath(); c.strokeStyle = color; c.lineWidth = 23; c.lineJoin = 'round'; c.stroke();
}
/** Two halves of a belt, or all of it around the waist. */
function buckle(c: Pen, half: number) {
  c.fillStyle = '#6b3a1c'; c.fillRect(-half, -9, half * 2, 18); c.fillStyle = 'rgba(255,220,170,0.35)'; c.fillRect(-half, -7, half * 2, 2); c.fillRect(-half, 5, half * 2, 2);
  c.strokeStyle = '#f4f4ee'; c.lineWidth = 4; c.strokeRect(-11, -11, 22, 22); c.beginPath(); c.moveTo(-10, 0); c.lineTo(4, 0); c.stroke();
}

export class Plates {
  /** What hangs in every small slot now, as `plate` packs it, or -1 if that is not known. */
  private last = new Int16Array(240).fill(-1);
  private sig = ''; private mode = '';
  private wet = new Uint8Array(240);
  private pics: (HTMLCanvasElement | undefined)[] = []; private art = new Map<string, HTMLCanvasElement>();
  private strip: HTMLCanvasElement | null = null;
  /** Boards as they are before and after a wave. */
  private from: HTMLCanvasElement | null = null; private to: HTMLCanvasElement | null = null; private seen = new Int8Array(240);
  /** Of the last picture: how many small plates, and whether the row. For the suites. */
  small = 0; row = false; private turn = 0;

  /** Keep the board as it is now: the story begins by turning it over. */
  keep(e: CanvasImageSource) { this.from = canvas(W, H); this.from.getContext('2d')!.drawImage(e, 0, 0); this.mode = ''; this.forget(); }
  private forget() { this.last.fill(-1); this.sig = ''; }
  /** Fonts have arrived, or somebody else has painted here. */
  again() { this.mode = ''; this.forget(); this.pics.length = 0; this.art.clear(); this.stills.clear(); this.strip = null; }

  // -------------------------------------------------------------- pictures that are made once
  /** One big plate on two hooks, without its shadow. */
  private big(s: string, gold: boolean, bare = false) {
    const k = `${s}${gold}${bare}`, was = this.art.get(k); if (was) return was;
    const e = canvas(SLOT.pw + 8, SLOT.ph + 8), c = e.getContext('2d')!, w = SLOT.pw, h = SLOT.ph; c.translate(4, 4);
    c.fillStyle = STEEL; c.beginPath(); c.roundRect(0, 0, w, h, 5); c.fill();
    const q = c.createLinearGradient(0, 0, w * 0.4, h); q.addColorStop(0, 'rgba(255,255,255,0.10)'); q.addColorStop(0.5, 'rgba(255,255,255,0.02)'); q.addColorStop(1, 'rgba(0,0,0,0.14)'); c.fillStyle = q; c.fill();
    c.strokeStyle = EDGE; c.lineWidth = 2.5; c.beginPath(); c.roundRect(1.2, 1.2, w - 2.4, h - 2.4, 5); c.stroke();
    c.fillStyle = DARK; for (const x of [18, w - 18]) { c.beginPath(); c.arc(x, 9, 3.6, 0, 7); c.fill(); }
    if (!bare && s.trim()) write(c, s, w / 2, h / 2 + 5, s === '1' ? 170 : 172, gold ? GOLD : INK, w * 0.84, 850);
    this.art.set(k, e); return e;
  }
  /** The field as it looks with one of its pictures on it. */
  private pic(n: number): HTMLCanvasElement {
    const was = this.pics[n]; if (was) return was;
    const e = canvas(W, FIELD.rows * FIELD.h), c = e.getContext('2d')!, w = FIELD.w, h = FIELD.h; c.fillStyle = DARK; c.fillRect(0, 0, e.width, e.height);
    const cells = (f?: (x: number, y: number, i: number) => void) => { for (let i = 0; i < 240; i++) { const x = (i % 30) * w, y = floor(i / 30) * h; c.fillStyle = '#19402e'; c.fillRect(x + 1.2, y + 1.2, w - 2.4, h - 2.4); c.fillStyle = 'rgba(255,255,255,0.055)'; c.fillRect(x + 1.2, y + 1.2, w - 2.4, 1.6); f?.(x + w / 2, y + h / 2, i); } };
    /** Letters as tall as some plates, cut by the gaps between them. */
    const tall = (s: string, y: number, rows: number, color: string, most: number) => write(c, s, W / 2, y + (rows * h) / 2, rows * h * 1.16, color, most, 800);
    const seams = () => { c.fillStyle = 'rgba(8,22,16,0.9)'; for (let x = 1; x < 30; x++) c.fillRect(x * w - 1.1, 0, 2.2, e.height); for (let y = 1; y < 8; y++) c.fillRect(0, y * h - 1.1, W, 2.2); };
    if (n === PIC.zeros || n === PIC.left || n === PIC.right) cells((x, y) => { c.save(); c.translate(x, y + 9); if (n === PIC.left) c.transform(1, 0, 0.42, 1, -3, 0); else if (n === PIC.right) c.transform(1, 0, -0.42, 1, 3, 0); write(c, '0', 0, -9, 28, INK, 30, 750); c.restore(); });
    else if (n === PIC.goat) {
      // The plate of 1945 says G, and below it the one who was not let in: horns, ears, a long face and a beard.
      cells((x, y, i) => { if (i === PLACES[GOAT - FIRST - 1]) write(c, 'G', x, y, 29, GOLD, 30, 900); });
      c.save(); c.translate(15 * w, 4 * h); c.fillStyle = GOLD; c.strokeStyle = GOLD; c.lineCap = 'round'; c.lineWidth = 11;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 13, 26); c.quadraticCurveTo(s * 22, 2, s * 58, 9); c.stroke(); c.beginPath(); c.moveTo(s * 24, 32); c.quadraticCurveTo(s * 62, 28, s * 84, 48); c.quadraticCurveTo(s * 52, 58, s * 24, 46); c.fill(); }
      c.beginPath(); c.moveTo(-29, 26); c.quadraticCurveTo(0, 14, 29, 26); c.quadraticCurveTo(30, 58, 18, 82); c.lineTo(9, 90); c.lineTo(0, 107); c.lineTo(-9, 90); c.lineTo(-18, 82); c.quadraticCurveTo(-30, 58, -29, 26); c.fill();
      c.fillStyle = '#19402e'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 15, 44, 6, 4.5, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(s * 6, 74, 2.6, 3.6, 0, 0, 7); c.fill(); } c.restore(); seams();
    }
    else if (n === PIC.title) { cells(); tall('NOTHING TO NOTHING', 0, 4, INK, W * 0.88); tall('A LOVE STORY', h * 4, 4, GOLD, W * 0.66); seams(); }
    else if (n === PIC.rain) { cells(); tall('RAIN DELAY', 0, 5, INK, W * 0.62); tall('17 MINUTES', h * 5, 3, '#a9c4b4', W * 0.4); seams(); }
    else if (n === PIC.now) { cells(); tall('2016', h * 0.5, 7, INK, W * 0.5); seams(); }
    else cells();
    return (this.pics[n] = e);
  }
  /** Everything about the big slots that never moves. */
  private slots(): HTMLCanvasElement {
    if (this.strip) return this.strip;
    const e = canvas(W, ROW_H), c = e.getContext('2d')!; c.fillStyle = GREEN; c.fillRect(0, 0, W, ROW_H); c.fillStyle = 'rgba(0,0,0,0.10)'; for (let y = 0; y < ROW_H; y += 16) c.fillRect(0, y, W, 1.5);
    for (let i = 1; i <= SLOT.n; i++) {
      const x = slotX(i) - SLOT.w / 2 + 5, w = SLOT.w - 10; write(c, String(i), slotX(i), 18, 27, 'rgba(238,238,221,0.86)', 60, 700);
      const q = c.createLinearGradient(0, SLOT.y, 0, SLOT.y + SLOT.h); q.addColorStop(0, '#07130e'); q.addColorStop(0.75, DARK); q.addColorStop(1, '#030806'); c.fillStyle = q; c.fillRect(x, SLOT.y, w, SLOT.h); c.strokeStyle = 'rgba(214,226,210,0.22)'; c.lineWidth = 2; c.strokeRect(x, SLOT.y, w, SLOT.h);
      c.drawImage(this.big('', false, true), slotX(i) - SLOT.pw / 2 - 4, SLOT.y + SLOT.top - 4); c.fillStyle = 'rgba(4,14,10,0.62)'; c.fillRect(slotX(i) - SLOT.pw / 2 - 4, SLOT.y + SLOT.top - 4, SLOT.pw + 8, SLOT.ph + 8); // a blank one, far back in the dark
    }
    write(c, 'BALL', 296, LAMPS.y, 19, INK, 100, 700); write(c, 'STRIKE', 612, LAMPS.y, 19, INK, 100, 700); write(c, 'OUT', 898, LAMPS.y, 19, INK, 100, 700);
    return (this.strip = e);
  }

  // -------------------------------------------------------------- the big plates
  private act(c: Pen, a: Actor) {
    const { pw: w, ph: h } = SLOT;
    c.save();
    if (a.down > 0) { c.beginPath(); c.rect(a.x - SLOT.w / 2 + 6, 0, SLOT.w - 12, SLOT.y + SLOT.h - 1); c.clip(); }
    c.translate(a.x, a.y + a.down * (SLOT.h - 4)); if (a.rot) c.rotate(a.rot);
    c.scale(a.sx * (1 - 0.085 * abs(a.face)) * abs(cos((1 - a.flip) * PI * 0.5)) || 0.02, a.sy);
    if (a.face) c.transform(1, 0.075 * a.face, 0, 1, a.face * 3, 0);
    if (a.swing) { c.translate(-w / 2 + 16, -h + 9); c.rotate(a.swing); c.translate(w / 2 - 16, h - 9); }
    c.translate(0, -h / 2); if (a.spin) c.rotate(a.spin);
    c.globalAlpha = 0.42; c.fillStyle = '#000'; c.beginPath(); c.roundRect(-w / 2 + 5, -h / 2 + 8, w, h, 6); c.fill(); c.globalAlpha = 1;
    const laced = a.s === '0' && a.gold;
    c.drawImage(this.big(laced ? '' : a.s, a.gold, laced), -w / 2 - 4, -h / 2 - 4);
    if (laced) { c.save(); c.translate(0, 3); lace(c, a.belt, GOLD); if (a.buckle) buckle(c, 40 - 21 * min(1, max(0, a.belt))); c.restore(); }
    // One side catches the light and the other does not: that is how one sees which way it looks.
    if (a.face) { const q = c.createLinearGradient(-w / 2, 0, w / 2, 0), k = 0.22 * abs(a.face), s = a.face > 0; q.addColorStop(s ? 0 : 1, `rgba(0,0,0,${k})`); q.addColorStop(0.7 * (s ? 1 : 0) + 0.15, 'rgba(0,0,0,0)'); q.addColorStop(s ? 1 : 0, `rgba(255,255,255,${k * 0.32})`); c.fillStyle = q; c.fillRect(-w / 2, -h / 2, w, h); }
    if (a.flip < 1) { c.fillStyle = `rgba(0,0,0,${0.7 * (1 - a.flip)})`; c.fillRect(-w / 2, -h / 2, w, h); }
    if (a.dim) { c.fillStyle = `rgba(16,42,30,${a.dim})`; c.fillRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6); }
    c.restore();
  }
  private paintRow(c: Pen, t: number, l: Actor[], wet: number) {
    c.save(); c.beginPath(); c.rect(0, 0, W, ROW_H); c.clip();
    c.drawImage(this.slots(), 0, 0);
    for (const a of l) this.act(c, a);
    LAMP.forEach(([x, k], i) => this.lamp(c, x, LAMPS.y, LAMPS.r, lit(t, i) || (wet > 0 && this.loose(t, i)) ? k : -1));
    const f = flying(t);
    if (f >= 0) for (const s of [-1, 1]) { c.save(); c.translate(slotX(10) + s * (20 + 330 * f) * (s > 0 ? 0.3 : 1), BASE - SLOT.ph / 2 - 60 * f + 330 * f * f); c.rotate(s * f * 13); c.fillStyle = '#6b3a1c'; c.fillRect(-16, -8, 32, 16); if (s < 0) { c.strokeStyle = '#f4f4ee'; c.lineWidth = 4; c.strokeRect(-10, -11, 20, 22); } c.restore(); }
    if (wet > 0) { // threads of rain, and what hangs from the edge of every slot
      c.strokeStyle = `rgba(190,215,235,${0.42 * wet})`; c.lineWidth = 2; c.beginPath();
      for (let i = 0; i < 170; i++) { const v = 0.75 + ((i * 37) % 50) / 100, x = ((i * 211.7) % (W + 40)) - 10, y = ((t * 420 * v + i * 97.3) % (ROW_H + 60)) - 40; if (x > slotX(10) - 66 && y > 52) continue; c.moveTo(x, y); c.lineTo(x - 7, y + 32); } c.stroke();
    }
    c.restore();
  }
  /** Rain has not taken this one yet: before it falls they all come on. */
  private loose(t: number, i: number) { return t > 71.4 + i * 0.07 && lit(t, i); }
  private lamp(c: Pen, x: number, y: number, r: number, on: number) {
    c.fillStyle = on < 0 ? '#0d2219' : LAMP_ON[on]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    if (on < 0) { c.strokeStyle = 'rgba(214,226,210,0.3)'; c.lineWidth = 1.5; c.stroke(); } else { c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, 7); c.fill(); }
  }

  // -------------------------------------------------------------- the small ones
  /** Piece of a picture, `k` 0 to 1 on its way round: it gets narrow, shows its dark edge, and is another. */
  private bit(c: Pen, a: CanvasImageSource, b: CanvasImageSource, x: number, y: number, w: number, h: number, sy: number, k: number) {
    const q = k >= 1 ? 1 : abs(cos(k * PI)), e = k < 0.5 ? a : b;
    if (q < 1) { c.fillStyle = BACK; c.fillRect(x, y, w, h); }
    const l = max(1.5, w * q), X = x + (w - l) / 2;
    c.drawImage(e, x, sy, w, h, X, y, l, h);
    if (q < 1) { c.fillStyle = `rgba(0,0,0,${0.55 * (1 - q)})`; c.fillRect(X, y, l, h); c.fillStyle = 'rgba(225,238,225,0.35)'; c.fillRect(k < 0.5 ? X : X + l - 1.5, y, 1.5, h); }
  }
  private cell(c: Pen, i: number, v: number) { const x = (i % 30) * FIELD.w, r = floor(i / 30) * FIELD.h, s = v & 15; this.bit(c, this.pic(v >> 8), this.pic((v >> 4) & 15), x, FIELD.y + r, FIELD.w, FIELD.h, r, s ? (s - 0.5) / 5 : 1); }

  /** All of the board at one second, without a wave. */
  whole(c: Pen, t: number) {
    c.fillStyle = GREEN; c.fillRect(0, 0, W, H); this.paintRow(c, t, cast(t), rain(t));
    for (let i = 0; i < 240; i++) this.cell(c, i, plate(i, t)); c.fillStyle = GREEN; c.fillRect(0, FIELD.y + 8 * FIELD.h - 0.5, W, H);
  }
  /** One ten, as large as the board. */
  private great(c: Pen) {
    c.fillStyle = '#174231'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.scale(1.5, 1); c.fillStyle = GOLD; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${H * 1.12}px ${DISPLAY}`; c.fillText('10', 0, H * 0.045); c.restore();
    for (let i = 0; i < 240; i++) { const x = (i % 30) * FIELD.w, y = floor(i / 30) * CH; c.fillStyle = 'rgba(8,22,16,0.85)'; c.fillRect(x - 1.1, y, 2.2, CH); c.fillRect(x, y - 1.1, FIELD.w, 2.2); c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(x + 1.2, y + 1.2, FIELD.w - 2.4, 2); }
  }
  private still(f: (c: Pen) => void) { const e = canvas(W, H); f(e.getContext('2d')!); return e; }

  /** A wave over the whole board: `s` seconds since it began. Paints only what turns. */
  private sweep(c: Pen, k: Parameters<typeof order>[0], long: number, s: number) {
    let n = 0;
    for (let i = 0; i < 240; i++) {
      const r = floor(i / 30), q = i % 30, u = (s - order(k, r, q) * long) / TURN, step = u <= 0 ? 0 : u >= 1 ? 6 : 1 + floor(u * 5);
      if (step === this.seen[i]) continue; if (n >= MOST && step < 6) continue; if (n >= MOST + 20) break;
      this.seen[i] = step; n++; const x = q * FIELD.w, y = r * CH; if (step < 6 || k !== 'close') { c.clearRect(x, y, FIELD.w, CH); } else c.clearRect(x, y, FIELD.w, CH);
      this.bit(c, this.from!, this.to!, x, y, FIELD.w, CH, y, step === 6 ? 1 : (step - 0.5) / 5);
    }
    this.small = n; return n > 0;
  }

  private stills = new Map<string, HTMLCanvasElement>();
  /** The board before a wave (0) and after it (1). */
  private ahead(k: keyof typeof WAVES, side: 0 | 1): HTMLCanvasElement {
    const id = k === 'ten' && side || k === 'end' && !side ? 'great' : `${k}${side}`, was = this.stills.get(id); if (was) return was;
    const [a, d] = WAVES[k], e = this.still((q) => (id === 'great' ? this.great(q) : this.whole(q, side ? a + d + TURN : a - 0.01))); this.stills.set(id, e); return e;
  }
  /** Both are painted in the second before, one in a picture, so that no picture has to wait for two. */
  private prepare(t: number) { for (const k of ['open', 'ten', 'end'] as const) { const s = WAVES[k][0] - t; if (s > 0 && s < 0.4) this.ahead(k, 1); else if (s > 0 && s < 0.8 && k !== 'open') this.ahead(k, 0); } }

  /** Bring the board to second `t`. True if anything was painted. `full` paints all of it, for a canvas nobody has painted on. */
  paint(c: Pen, t: number, full = false): boolean {
    const k = wave(t), after = t >= WAVES.ten[0] + WAVES.ten[1] && t < WAVES.end[0], before = t < WAVES.open[0], mode = k ?? (after ? 'great' : before ? 'before' : t < WAVES.ten[0] ? 'play' : 'last');
    this.small = 0; this.row = false;
    if (mode !== this.mode || full) {
      const was = this.mode; this.mode = mode; this.forget(); this.seen.fill(0);
      if (k) {
        if (k !== 'open') this.from = this.ahead(k, 0); else this.from ??= this.still((q) => this.whole(q, 2));
        this.to = this.ahead(k, 1);
        if (full || !was) { c.clearRect(0, 0, W, H); c.drawImage(this.from, 0, 0); }
      } else if (mode === 'great') { this.great(c); return true; } else if (mode === 'before') { if (this.from) { c.clearRect(0, 0, W, H); c.drawImage(this.from, 0, 0); } return true; } else { this.whole(c, t); for (let i = 0; i < 240; i++) this.last[i] = plate(i, t); return true; }
    }
    if (k) return this.sweep(c, k, WAVES[k][1], t - WAVES[k][0]) || full;
    if (mode !== 'last') this.prepare(t);
    if (mode === 'great' || mode === 'before') return false;
    // The row, if anybody in it has moved by as much as one can see.
    const l = cast(t), wet = rain(t); let sig = '';
    for (const a of l) sig += `${a.s}${round(a.x * 2)},${round(a.y * 2)},${round(a.rot * 400)},${round(a.swing * 400)},${round(a.sx * 200)},${round(a.sy * 200)},${round(a.face * 24)},${round(a.down * 200)},${round(a.belt * 60)},${round(a.spin * 200)},${round(a.flip * 8)},${round(a.dim * 30)},${a.gold}${a.buckle};`;
    LAMP.forEach((_, i) => { sig += lit(t, i) || this.loose(t, i) ? 1 : 0; }); if (wet > 0) sig += round(t * 30); const f = flying(t); if (f >= 0) sig += round(f * 60);
    if (sig !== this.sig) { this.sig = sig; this.paintRow(c, t, l, wet); this.row = true; }
    // Small plates that turn, and those a falling lamp passes.
    const D = drops(t); let n = 0;
    for (let i = 0; i < 240; i++) if (this.wet[i]) { this.last[i] = -1; this.wet[i] = 0; }
    for (const d of D) { const x0 = max(0, floor((d.x - 30) / FIELD.w)), x1 = min(29, floor((d.x + 30) / FIELD.w)), y0 = max(0, floor((d.y - 46 - FIELD.y) / FIELD.h)), y1 = min(7, floor((d.y + 12 - FIELD.y) / FIELD.h)); for (let r = y0; r <= y1; r++) for (let q = x0; q <= x1; q++) { this.wet[r * 30 + q] = 1; this.last[r * 30 + q] = -1; } }
    for (let j = 0; j < 240 && n < MOST; j++) { const i = this.wet[j] ? j : -1; if (i >= 0) { const v = plate(i, t); this.last[i] = v; this.cell(c, i, v); n++; } }
    let next = this.turn; for (let j = 0; j < 240 && n < MOST; j++) { const i = (this.turn + j) % 240, v = plate(i, t); if (this.last[i] === v) continue; this.last[i] = v; this.cell(c, i, v); n++; next = i + 1; } this.turn = n >= MOST ? next % 240 : 0;
    if (D.length) { c.save(); c.beginPath(); c.rect(0, FIELD.y, W, 8 * FIELD.h); c.clip(); for (const d of D) this.fall(c, d); c.restore(); }
    this.small = n; return n > 0 || this.row;
  }
  private fall(c: Pen, d: { x: number; y: number; color: number; r: number; wet: number }) {
    if (d.wet >= 0) { const k = d.wet / 0.45; c.strokeStyle = LAMP_ON[d.color]; c.globalAlpha = 1 - k; c.lineWidth = 3; c.beginPath(); c.ellipse(d.x, d.y + 6, 6 + 20 * k, 2 + 5 * k, 0, 0, 7); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = LAMP_ON[d.color]; c.beginPath(); c.arc(d.x + s * 18 * k, d.y - 26 * k * (1 - k) * 2, 2.5, 0, 7); c.fill(); } c.globalAlpha = 1; return; }
    const q = c.createLinearGradient(0, d.y - 42, 0, d.y); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, LAMP_ON[d.color]); c.globalAlpha = 0.5; c.fillStyle = q; c.beginPath(); c.moveTo(d.x, d.y - 42); c.lineTo(d.x + d.r * 1.2, d.y); c.lineTo(d.x - d.r * 1.2, d.y); c.fill(); c.globalAlpha = 1; this.lamp(c, d.x, d.y, d.r + 3, d.color);
  }

  // -------------------------------------------------------------- back to what it showed before
  /** From here to `to`, painted by whoever painted it before. */
  close(now: CanvasImageSource, plain: (c: Pen) => void) { this.from = canvas(W, H); this.from.getContext('2d')!.drawImage(now, 0, 0); this.to = this.still(plain); this.seen.fill(0); this.mode = 'close'; }
  closing(c: Pen, s: number, long: number): boolean { return this.sweep(c, 'close', long, s); }
  /** Give the memory back. */
  rest() { this.stills.clear(); this.from = this.to = null; this.pics.length = 0; this.art.clear(); this.strip = null; this.forget(); this.mode = ''; }
}
