import type { Game } from '../../game/game';
import { key } from '../../core/input';
import { audio } from '../../core/audio';
import { el, press } from '../../ui/dom';
import './card.css';

const FRONT: [string, number, number][] = [['YOU ARE INVITED', 0.235, 0.118], ['TONIGHT', 0.40, 0.066], ['AS SOON AS YOU SIT DOWN', 0.485, 0.066], ['BLACK TIE', 0.655, 0.084], ['NO CATS', 0.785, 0.084]], BACK: [string, number, number][] = [['PLEASE', 0.33, 0.085], ['DO NOT STEP', 0.46, 0.115], ['ON THE GUESTS', 0.60, 0.115]];
const dice = (n: number) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };

/** Cut out by teeth, printed letter by letter with something that is not a printing press. */
function side(lines: [string, number, number][], back: boolean, W: number, H: number) {
  const e = document.createElement('canvas'); e.width = W; e.height = H; const c = e.getContext('2d')!, r = dice(back ? 77 : 31), m = W * 0.012;
  c.beginPath(); const n = 34, k = Math.round((n * H) / W), edge = (x0: number, y0: number, x1: number, y1: number, q: number) => { for (let i = 0; i < q; i++) { const a = (i + 0.5) / q, b = (i + 1) / q, d = m * (0.5 + r()), nx = (y1 - y0) / Math.hypot(x1 - x0, y1 - y0), ny = -(x1 - x0) / Math.hypot(x1 - x0, y1 - y0); c.quadraticCurveTo(x0 + (x1 - x0) * a - nx * d, y0 + (y1 - y0) * a - ny * d, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b); } };
  c.moveTo(m * 2, m * 2); edge(m * 2, m * 2, W - m * 2, m * 2, n); edge(W - m * 2, m * 2, W - m * 2, H - m * 2, k); edge(W - m * 2, H - m * 2, m * 2, H - m * 2, n); edge(m * 2, H - m * 2, m * 2, m * 2, k); c.closePath(); c.save(); c.clip();
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#fbf3df'); g.addColorStop(1, '#efe2c4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { c.fillStyle = r() < 0.5 ? 'rgba(120,90,50,0.10)' : 'rgba(255,255,255,0.35)'; c.save(); c.translate(r() * W, r() * H); c.rotate(r() * 6); c.fillRect(0, 0, W * 0.012 * r(), 1 + r() * 1.5); c.restore(); }
  if (!back) { c.strokeStyle = '#8c6a2c'; c.lineWidth = W * 0.004; c.strokeRect(W * 0.055, W * 0.055, W * 0.89, H - W * 0.11); c.lineWidth = W * 0.0018; c.strokeRect(W * 0.068, W * 0.068, W * 0.864, H - W * 0.136); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [t, y, h] of lines) {
    let size = H * h; c.font = `600 ${size}px Georgia, 'Times New Roman', serif`; const gap = size * 0.10, wide = (s: string) => [...s].reduce((a, q) => a + c.measureText(q).width + gap, -gap); const w = wide(t), most = W * 0.80; if (w > most) { size *= most / w; c.font = `600 ${size}px Georgia, 'Times New Roman', serif`; }
    let x = W / 2 - (Math.min(w, most)) / 2; for (const q of t) { const a = c.measureText(q).width; c.save(); c.translate(x + a / 2, H * y + (r() - 0.5) * size * 0.07); c.rotate((r() - 0.5) * 0.07); c.fillStyle = `rgba(38,26,20,${0.80 + 0.2 * r()})`; c.fillText(q, 0, 0); c.restore(); x += a + size * 0.10; }
  }
  // Signed: a paw in ink, and on the back one that did not wait until it was dry.
  const paw = (x: number, y: number, s: number, a: number, k0: number) => { c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = k0; c.fillStyle = '#3a2620'; c.beginPath(); c.ellipse(0, s * 0.30, s * 0.34, s * 0.26, 0, 0, 7); c.fill(); for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 0.36; c.beginPath(); c.ellipse(Math.sin(u) * s * 0.86, s * 0.24 - Math.cos(u) * s * 0.78, s * 0.10, s * 0.25, u, 0, 7); c.fill(); } c.restore(); };
  if (back) for (let i = 0; i < 5; i++) paw(W * (0.30 + i * 0.12), H * (0.86 - i * 0.012 + (i % 2) * 0.05), H * 0.036, 1.45, 0.75 - i * 0.14); else { paw(W * 0.47, H * 0.905, H * 0.032, -0.2, 0.85); paw(W * 0.535, H * 0.902, H * 0.028, 0.25, 0.8); }
  c.restore(); return e;
}

/** Hold the card before one's eyes. `read` runs once it has been turned over or put away. */
export function invitation(g: Game, read: () => void) {
  const up = innerHeight > innerWidth, w = Math.round(Math.min(innerWidth * (up ? 0.92 : 0.6), innerHeight * (up ? 0.6 : 0.74) * 1.42, 760)), h = Math.round(w / 1.42), d = Math.min(2.5, globalThis.devicePixelRatio || 1), box = el('div', 'tinycard'), both = el('div', 'both'); let over = false, said = false;
  both.style.width = `${w}px`; both.style.height = `${h}px`; both.append(side(FRONT, false, Math.round(w * d), Math.round(h * d)), side(BACK, true, Math.round(w * d), Math.round(h * d))); box.append(both); box.setAttribute('role', 'document'); box.setAttribute('aria-label', [...FRONT, ...BACK].map((l) => l[0]).join('. '));
  const rustle = () => { audio.hiss(3600, 0.9, 0.05, 0.12, 0, 0.02); audio.hiss(2200, 0.8, 0.03, 0.10, 0.09, 0.02); }, done = () => { box.remove(); if (!said) { said = true; read(); } }, turn = () => { over = !over; both.classList.toggle('over', over); rustle(); };
  press(both, turn); g.hud.root.prepend(box); rustle();
  const P = g.player, [x, y, z] = [P.x, P.y, P.z];
  g.act = { title: 'Mail', game: 'wedding', music: 'walk', keys: [key('Space', 'Space', 'Turn it over'), key('KeyE', 'E', 'Put it away')], update: () => { P.x = x; P.y = y; P.z = z; P.vx = P.vz = 0; if (g.input.hit('Space')) turn(); if (g.input.hit('KeyE')) { g.input.eat('KeyE'); g.act = null; done(); } }, cancel: done };
}
