import type * as THREE from 'three';
import { type Print, titleOf } from './takes';

const SERIF = "Georgia, 'Times New Roman', serif", RED = '#c23a26', INK = '#1f1a17', PALE = '#f1dfb4', CREAM = '#f6e7bf';

/** Somebody with a boater, seen from the side, feet at (x, y) and `s` high, leaning by `a`. */
function man(c: CanvasRenderingContext2D, x: number, y: number, s: number, a: number, arm: [number, number]) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = c.strokeStyle = INK; c.lineCap = c.lineJoin = 'round';
  c.lineWidth = 0.09; c.beginPath(); c.moveTo(-0.17, -0.02); c.lineTo(-0.1, -0.25); c.lineTo(0, -0.47); c.lineTo(0.13, -0.27); c.lineTo(0.2, -0.05); c.stroke();
  c.lineWidth = 0.06; c.beginPath(); c.moveTo(-0.17, -0.02); c.lineTo(-0.08, -0.02); c.moveTo(0.2, -0.04); c.lineTo(0.28, -0.06); c.stroke();
  c.lineWidth = 0.19; c.beginPath(); c.moveTo(0, -0.5); c.lineTo(0.02, -0.68); c.stroke();
  c.lineWidth = 0.065; c.beginPath(); c.moveTo(0.02, -0.72); c.lineTo(arm[0] * 0.55 + 0.05, arm[1] * 0.45 - 0.42); c.lineTo(arm[0], arm[1]); c.stroke();
  c.beginPath(); c.arc(0.04, -0.87, 0.085, 0, 7); c.fill(); c.fillStyle = CREAM; c.fillRect(-0.05, -1.0, 0.18, 0.07); c.fillRect(-0.11, -0.94, 0.3, 0.03); c.fillStyle = RED; c.fillRect(-0.05, -0.965, 0.18, 0.025);
  c.restore();
}
/** Rays behind the picture, `n` of them, from a point at the bottom. */
function rays(c: CanvasRenderingContext2D, x: number, y: number, n: number) { c.fillStyle = '#e39a5a'; for (let i = 0; i < n; i++) { const a = Math.PI + (i * Math.PI) / n, b = a + Math.PI / n / 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 900, y + Math.sin(a) * 900); c.lineTo(x + Math.cos(b) * 900, y + Math.sin(b) * 900); c.fill(); } }
/** A plank on a shoulder, and somebody behind it who has not looked. */
function plank(c: CanvasRenderingContext2D, w: number, h: number) {
  rays(c, w / 2, h, 13); c.fillStyle = INK; c.fillRect(0, h - 22, w, 22); man(c, w * 0.33, h - 20, h * 0.72, 0, [0.12, -0.8]);
  c.save(); c.translate(w * 0.36, h * 0.36); c.rotate(-0.04); c.fillStyle = PALE; c.strokeStyle = INK; c.lineWidth = 6; c.fillRect(-w * 0.32, -11, w * 0.78, 22); c.strokeRect(-w * 0.32, -11, w * 0.78, 22); c.restore();
  man(c, w * 0.72, h - 24, h * 0.66, 0.42, [-0.3, -1.0]); c.strokeStyle = RED; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = -2.7 + i * 0.5, x = w * 0.83, y = h * 0.33; c.beginPath(); c.moveTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); c.lineTo(x + Math.cos(a) * 50, y + Math.sin(a) * 50); c.stroke(); }
}
/** The front of a house on its way down, with one window in it, and somebody who stands where the window will be. */
function house(c: CanvasRenderingContext2D, w: number, h: number) {
  rays(c, w * 0.4, h, 13); man(c, w * 0.33, h - 20, h * 0.44, 0, [0.16, -0.42]);
  c.save(); c.translate(w * 0.93, h - 20); c.rotate(-0.62); c.fillStyle = PALE; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(-54, 0); c.lineTo(-54, -h * 0.98); c.lineTo(0, -h * 1.16); c.lineTo(0, 0); c.closePath(); c.fill(); c.stroke();
  c.lineWidth = 3; for (let y = 24; y < h * 0.98; y += 24) { c.beginPath(); c.moveTo(-54, -y); c.lineTo(0, -y); c.stroke(); } c.fillStyle = INK; c.fillRect(-44, -h * 0.8, 34, 62); c.restore(); c.fillStyle = INK; c.fillRect(0, h - 22, w, 22);
}
/** Paint the poster of a film: a drawing of what happens in it, and large letters. Drawn and not taken from the film: to bring its stage up once more only for a picture would cost more memory than a phone may have. */
export function poster(p: Print, t: THREE.CanvasTexture) {
  const e = t.image as HTMLCanvasElement, c = e.getContext('2d')!, w = e.width, h = e.height, words = titleOf(p.look).split(' '), top = Math.round(h * 0.247), high = Math.round(h * 0.565);
  c.fillStyle = PALE; c.fillRect(0, 0, w, h); c.save(); c.beginPath(); c.rect(0, top, w, high); c.clip(); c.fillStyle = '#eab36c'; c.fillRect(0, top, w, high); c.translate(0, top); (p.takes.some((q) => q.id === 'plank') ? plank : house)(c, w, high); c.restore();
  c.fillStyle = RED; c.fillRect(0, 0, w, h * 0.235); c.fillStyle = INK; c.fillRect(0, h * 0.235, w, 8); c.fillRect(0, h * 0.812, w, 8);
  const line = (s: string, y: number, px: number, col: string, style = '900') => { c.font = `${style} ${px}px ${SERIF}`; const m = c.measureText(s).width; if (m > w - 40) c.font = `${style} ${(px * (w - 40)) / m}px ${SERIF}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, w / 2, y); };
  line(words[0], h * 0.05, 40, CREAM); line(words.slice(1).join(' '), h * 0.145, 92, CREAM); line('a comedy with nobody you know', h * 0.858, 30, INK, 'italic 700'); line('TALLER THAN LIFE', h * 0.932, 54, RED); c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); t.needsUpdate = true;
}
