import * as THREE from 'three';
import type { Game } from '../../game/game';
import { Cinema } from './cinema';
import { HIGH, WIDE } from './studio';
import { type Print, review, titleOf } from './takes';

const SERIF = "Georgia, 'Times New Roman', serif";
/** The moment of the film that sells it: feet in the air, or a house on its way down. */
function moment(p: Print): [number, number] {
  for (const [i, t] of p.takes.entries()) if (t.id === 'plank') { const l = review(t).log, at = (n: number) => l.find((e) => e[1] === 'hit' && e[2] === n)?.[0]; const a = at(2), b = at(1); if (a) return [i, a + 0.26]; if (b) return [i, b + 0.3]; }
  for (const [i, t] of p.takes.entries()) if (t.id === 'house') { const d = review(t).log.find((e) => e[1] === 'down'); if (d) return [i, d[0] - 0.22]; }
  return [0, 5];
}
/** Paint the poster of a film: a still in three colours and large letters. Before the still is there, and where nothing can be drawn, it is letters only. */
export async function poster(g: Game, p: Print, t: THREE.CanvasTexture, shown?: Cinema) {
  const e = t.image as HTMLCanvasElement, c = e.getContext('2d')!, w = e.width, h = e.height, title = titleOf(p.look), words = title.split(' '), draw = (still: HTMLCanvasElement | null) => {
    c.fillStyle = '#f1dfb4'; c.fillRect(0, 0, w, h); c.fillStyle = '#c23a26'; c.fillRect(0, 0, w, h * 0.235); c.fillStyle = '#1f1a17'; c.fillRect(0, h * 0.235, w, 8); if (still) c.drawImage(still, WIDE * 0.14, 0, WIDE * 0.72, HIGH, 0, h * 0.247, w, h * 0.565); c.fillStyle = '#1f1a17'; c.fillRect(0, h * 0.812, w, 8);
    const line = (s: string, y: number, px: number, col: string, style = '900') => { c.font = `${style} ${px}px ${SERIF}`; const m = c.measureText(s).width; if (m > w - 40) c.font = `${style} ${(px * (w - 40)) / m}px ${SERIF}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, w / 2, y); };
    line(words[0], h * 0.05, 40, '#f6e7bf'); line(words.slice(1).join(' '), h * 0.145, 92, '#f6e7bf'); line('a comedy with nobody you know', h * 0.858, 30, '#1f1a17', 'italic 700'); line('TALLER THAN LIFE', h * 0.932, 54, '#c23a26'); c.strokeStyle = '#1f1a17'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); t.needsUpdate = true;
  };
  draw(null); const r = g.stage.renderer; if (typeof r.compileAsync !== 'function') return;
  // Somebody is walking about meanwhile: a few pictures of the city between one piece of work and the next.
  const rest = () => new Promise((ok) => setTimeout(ok, 40)); let k = shown ?? null; // the stage of the film that has just been shown, if there is one: a second one beside it takes more memory than a tab may have
  try {
    await rest(); const [i, s] = moment(p); await rest(); k ??= new Cinema(p, () => r); await k.studio.ready(r); const R = k.seek(i, s), S = k.studio; await rest(); S.aim(R.lens(), R); S.settle(R); Object.assign(S.print, { frame: 3, iris: 3, card: 0, flash: 0, snow: p.snow }); S.take(r);
    const e2 = document.createElement('canvas'); e2.width = WIDE; e2.height = HIGH; const q = e2.getContext('2d')!, img = q.createImageData(WIDE, HIGH), px = S.read(r);
    for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) { const v = px[((HIGH - 1 - y) * WIDE + x) * 4], u = Math.min(1, Math.max(0, v)) ** 0.4545, o = (y * WIDE + x) * 4, a = Math.min(1, u * 1.9), b = Math.max(0, u * 1.9 - 0.9); img.data[o] = 31 + (224 - 31) * a + 18 * b; img.data[o + 1] = 26 + (150 - 26) * a + 82 * b; img.data[o + 2] = 23 + (74 - 23) * a + 112 * b; img.data[o + 3] = 255; }
    q.putImageData(img, 0, 0); draw(e2);
  } catch (err) { console.warn('no still for the poster', err); } finally { if (!shown) k?.dispose(); }
}
