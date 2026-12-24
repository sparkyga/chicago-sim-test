import * as THREE from 'three';
import { cos, floor, INK, max, MID, min, Pen, PI, sin } from './cloth';
import { mittens, passing, swallowed } from './deep';
import { cards, match, SITTINGS, trap } from './fire';
import { below, gone, pair, title } from './line';
import { manners, rain, umbrellas, waves } from './sea';
import { apart, finish, together } from './snow';
import { tumble } from './tumble';

/** THE OTHER SOCK: an animated film of 17 turns of the drum. Every turn is 8 beats of a sneaker, 90 to the minute, and ends when the fin of the drum sweeps past.
 *  Its time is the angle of the drum, in turns. */
export const TITLE = 'THE OTHER SOCK', TURNS = 17, BEATS = 8, BPM = 90, TURN = (BEATS * 60) / BPM, FPS = 12, PER = TURN * FPS;
/** Pictures before and after the beat in which the fin is in view. */
const FIN = 3.4;
type Scene = (p: Pen, b: number) => void;
const SCENES: Scene[] = [title, pair, gone, below, waves, manners, umbrellas, rain, mittens, passing, swallowed, match, cards, trap, apart, together, finish];

/** What `warm` does, a little at a time: the portraits, then every scene at four of its places. */
const JOBS: ((p: Pen) => void)[] = [...SITTINGS, ...SCENES.flatMap((s) => [0.6, 3.3, 5.4, 7.4].map((b) => (p: Pen) => s(p, b)))];

/** The fin: a steel blade that turns with the drum, far below the picture. `a` is its angle, 0 upright. */
const HUB = 700;
function blade(p: Pen, a: number) {
  const { c } = p;
  p.at(MID, HUB, a, 1, 1, () => {
    const w = (y: number) => 34 + (y + HUB) * 0.030, y0 = -HUB - 60, y1 = -120;
    c.fillStyle = 'rgba(14,10,40,0.26)'; c.beginPath(); c.moveTo(-w(y0) - 34, y0); c.lineTo(w(y0) + 34, y0); c.lineTo(w(y1) + 24, y1); c.lineTo(-w(y1) - 24, y1); c.fill();
    const o = new Path2D(); o.moveTo(-w(y0), y0); o.lineTo(w(y0), y0); o.lineTo(w(y1), y1); o.lineTo(-w(y1), y1); o.closePath();
    const g = c.createLinearGradient(-52, 0, 52, 0); for (const [k, h] of [[0, '#6f7a96'], [0.22, '#c9d2e4'], [0.4, '#f7f9fd'], [0.55, '#b3bdd3'], [0.8, '#7f8aa8'], [1, '#4f5876']] as const) g.addColorStop(k, h);
    c.fillStyle = g; c.fill(o); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(o);
    for (let y = -HUB + 10; y < -170; y += 62) { p.oval(0, y, 11.5, 11.5); c.fillStyle = '#2b2743'; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, y, 12, 0.3, 2.4); c.stroke(); }
    // Lint that has settled there.
    for (const [x, y, r] of [[-40, -520, 9], [38, -372, 11], [-36, -262, 8]]) { c.fillStyle = '#eef1fb'; for (let i = 0; i < 4; i++) { p.oval(x + cos(i * 1.6) * r * 0.6, y + sin(i * 1.6) * r * 0.5, r * 0.7, r * 0.6); c.fill(); } }
  });
}

/** Rim of the drum behind the glass: steel with holes. It turns all the time. */
function rim(p: Pen, turns: number) {
  const { c } = p, a = turns * PI * 2;
  p.put(p.kept('rim', ({ c }) => {
    c.translate(MID, MID); const d = c.createRadialGradient(0, 0, 196, 0, 0, 240); d.addColorStop(0, 'rgba(12,8,36,0)'); d.addColorStop(1, 'rgba(12,8,36,0.42)'); c.fillStyle = d; c.beginPath(); c.arc(0, 0, 240, 0, 7); c.fill();
    const g = c.createLinearGradient(-180, -180, 180, 180); g.addColorStop(0, '#e8edf7'); g.addColorStop(0.45, '#9aa5bf'); g.addColorStop(1, '#5b6480');
    c.strokeStyle = INK; c.lineWidth = 34; c.beginPath(); c.arc(0, 0, 251, 0, 7); c.stroke(); c.strokeStyle = g; c.lineWidth = 27; c.beginPath(); c.arc(0, 0, 252, 0, 7); c.stroke();
  }));
  c.fillStyle = '#2b2743'; c.beginPath(); for (let i = 0; i < 30; i++) { const q = a + (i / 30) * PI * 2, r = i % 10 ? 5.2 : 7.4, x = MID + cos(q) * 249, y = MID + sin(q) * 249; c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill();
}

/** How well one sees oneself in the glass: the darker the picture, the better. */
function shade(turns: number) { const n = floor(turns), b = (turns - n) * BEATS; return [0.3, 0, 0, 0, 0, 0, 0.42, 0.36, 0.1, 0.06, 0, b < 0.35 ? 1.5 * b : b < 1.5 ? 1 : b < 3 ? 1 - 0.5 * min(1, (b - 1.5) * 2) : b < 4.7 ? 0.4 : 0.2, 0.16, b < 4 ? 0.14 : 0, 0, 0, 0.3][n] ?? 0; }

/** Draws the film at any place of it. */
export class Film {
  readonly pen: Pen;
  readonly canvas: HTMLCanvasElement;
  readonly map: THREE.CanvasTexture;
  /** The outline of whoever looks in, for the dark glass. See mirror.ts. */
  outline: HTMLCanvasElement | null = null;
  private last = -1;

  constructor(px = 512) { this.pen = new Pen(px); this.canvas = this.pen.canvas; this.map = new THREE.CanvasTexture(this.canvas); this.map.colorSpace = THREE.SRGBColorSpace; this.near(false); }

  /** Is it as large on the screen as on the canvas? Then it stays sharp. From across the room it needs smaller copies of itself, or it would glitter. Holds from the next picture on. */
  near(on: boolean) { this.map.generateMipmaps = !on; this.map.minFilter = on ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; }

  /** Show the film at so many turns of the drum. Does nothing until the next picture is due. */
  show(turns: number) { const f = min(TURNS * PER - 1, floor(turns * PER + 1e-6)); if (f !== this.last) this.picture(f); }

  /** Before and after the film: what tumbles, with the drum at an angle, 12 pictures a second. See tumble.ts. */
  idle(turns: number, calm: number, pair: boolean) { const f = -1 - floor(turns * 1.3334 * FPS); if (f === this.last && !calm) return; this.last = f; const { pen: p } = this; p.begin(floor(turns * 1.3334 * FPS)); p.c.save(); tumble(p, turns, calm, pair); p.c.restore(); this.glass(0.4 * calm); rim(p, turns); this.map.needsUpdate = true; }
  /** Nothing: dark glass with a window in it. */
  off() { const { pen: p } = this, { c } = p; this.last = -1e9; p.begin(0); const g = c.createRadialGradient(MID, MID + 60, 20, MID, MID, 262); g.addColorStop(0, '#39434c'); g.addColorStop(1, '#12171c'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.strokeStyle = 'rgba(230,242,250,0.42)'; c.lineWidth = 16; c.beginPath(); c.arc(MID, MID, 200, 3.5, 4.3); c.stroke(); c.lineWidth = 10; c.beginPath(); c.arc(MID, MID, 200, 4.45, 4.6); c.stroke(); this.map.needsUpdate = true; }
  private ghost: Pen | null = null; private warmed = 0;
  /** Cut and sew what later pictures need, a little per call, so that none of them has to wait for it. True when all is ready. */
  warm(): boolean { const i = this.warmed; if (i >= JOBS.length) return true; this.warmed++; const p = (this.ghost ??= this.pen.shadow()); p.begin(0); JOBS[i](p); return false; }

  /** Picture number f. */
  picture(f: number) {
    const { pen: p } = this, { c } = p, turns = f / PER, n = min(TURNS - 1, max(0, floor(turns))), b = (turns - n) * BEATS;
    this.last = f;
    p.begin(f);
    const near = floor(turns + 0.5), off = (turns - near) * PER, wipe = near > 0 && near < TURNS && Math.abs(off) <= FIN;
    if (!wipe) this.scene(n, b);
    else {
      // Ahead of the fin is what was, behind it what comes. In the picture on the beat it stands upright.
      const a = (off / FIN) * 0.66, k = Math.tan(a), x = (y: number) => MID + k * (HUB - y), side = (s: number) => { c.save(); c.beginPath(); c.moveTo(x(-40), -40); c.lineTo(x(560), 560); c.lineTo(MID + s * 900, 560); c.lineTo(MID + s * 900, -40); c.closePath(); c.clip(); };
      side(1); this.scene(near - 1, BEATS + (off / PER) * BEATS); c.restore();
      side(-1); this.scene(near, (off / PER) * BEATS); c.restore();
      blade(p, a);
    }
    this.glass(this.outline ? shade(turns) : 0);
    rim(p, turns);
    this.map.needsUpdate = true;
  }
  private glass(k: number) { const { c } = this.pen; if (k <= 0.01 || !this.outline) return; c.globalAlpha = k; c.drawImage(this.outline, 0, 0, 512, 512); c.globalAlpha = 1; }
  private scene(n: number, b: number) { const { c } = this.pen; c.save(); SCENES[n](this.pen, b); c.restore(); }
}
