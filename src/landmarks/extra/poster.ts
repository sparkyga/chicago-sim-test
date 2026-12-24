import type * as THREE from 'three';
import { type Print, titleOf } from './takes';

const SERIF = "Georgia, 'Times New Roman', serif";
/** Paint the poster of a film: rays and large letters. A still out of the film would need its stage drawn and read back once more, and after a full showing a browser that draws in software ran out of memory over that. */
export function poster(p: Print, t: THREE.CanvasTexture) {
  const e = t.image as HTMLCanvasElement, c = e.getContext('2d'), w = e.width, h = e.height, words = titleOf(p.look).split(' '), y0 = h * 0.247, y1 = h * 0.812; if (!c) return;
  c.fillStyle = '#f1dfb4'; c.fillRect(0, 0, w, h);
  c.save(); c.beginPath(); c.rect(0, y0, w, y1 - y0); c.clip(); c.fillStyle = '#e5b45a'; for (let i = 0; i < 24; i += 2) { const a = Math.PI + (i * Math.PI) / 24, b = a + Math.PI / 24; c.beginPath(); c.moveTo(w / 2, y1); c.lineTo(w / 2 + Math.cos(a) * h, y1 + Math.sin(a) * h); c.lineTo(w / 2 + Math.cos(b) * h, y1 + Math.sin(b) * h); c.fill(); }
  c.fillStyle = '#c23a26'; c.beginPath(); c.arc(w / 2, y1, w * 0.27, Math.PI, 0); c.fill(); c.restore();
  c.fillStyle = '#c23a26'; c.fillRect(0, 0, w, h * 0.235); c.fillStyle = '#1f1a17'; c.fillRect(0, h * 0.235, w, 8); c.fillRect(0, y1, w, 8);
  const line = (s: string, y: number, px: number, col: string, style = '900') => { c.font = `${style} ${px}px ${SERIF}`; const m = c.measureText(s).width; if (m > w - 40) c.font = `${style} ${(px * (w - 40)) / m}px ${SERIF}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, w / 2, y); };
  line(words[0], h * 0.05, 40, '#f6e7bf'); line(words.slice(1).join(' '), h * 0.145, 92, '#f6e7bf'); line('a comedy with nobody you know', h * 0.858, 30, '#1f1a17', 'italic 700'); line('TALLER THAN LIFE', h * 0.932, 54, '#c23a26'); c.strokeStyle = '#1f1a17'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); t.needsUpdate = true;
}
