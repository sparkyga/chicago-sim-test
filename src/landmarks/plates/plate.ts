import * as THREE from 'three';
import { DISPLAY, paint } from '../../game/art';
import type { Game } from '../../game/game';
import { decalMaterial } from '../../render/materials';
import { dice } from '../shows/kit';
import './plates.css';

/** Brass: on the bench, on the screen while one reads it, and as a pencil rubbing in the journal. */
const W = 0.42, H = 0.125, { sin, min, max, PI, hypot, round } = Math;

/** The largest size in which all lines fit. */
function fit(c: CanvasRenderingContext2D, lines: readonly string[], w: number, h: number) {
  let s = min(h / (lines.length * 1.28), h * 0.5);
  const set = () => { c.font = `600 ${s}px ${DISPLAY}`; };
  set(); const wide = max(...lines.map((l) => c.measureText(l).width + l.length * s * 0.06)); if (wide > w) { s *= w / wide; set(); }
  return s;
}
/** Lines in the middle of a field, spaced like engraving. */
function engrave(c: CanvasRenderingContext2D, lines: readonly string[], x: number, y: number, w: number, h: number, draw: (l: string, x: number, y: number) => void) {
  const s = fit(c, lines, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; try { c.letterSpacing = `${s * 0.06}px`; } catch { /* old browsers */ }
  lines.forEach((l, i) => draw(l, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * s * 1.3 + s * 0.04));
}

function brass(c: CanvasRenderingContext2D, w: number, h: number, lines: readonly string[]) {
  const q = c.createLinearGradient(0, 0, w, h); for (const [k, v] of [[0, '#8a6424'], [0.18, '#c99b45'], [0.38, '#a87a30'], [0.55, '#e0bb68'], [0.72, '#b08237'], [1, '#8d6628']] as const) q.addColorStop(k, v);
  c.fillStyle = q; c.fillRect(0, 0, w, h);
  const r = dice(7); for (let i = 0; i < h * 1.6; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,240,190,0.07)' : 'rgba(60,35,5,0.07)'; c.fillRect(0, r() * h, w, 1 + r()); }
  const e = h * 0.055; c.lineWidth = max(1, h * 0.012); c.strokeStyle = 'rgba(70,42,8,0.75)'; c.strokeRect(e, e, w - 2 * e, h - 2 * e); c.strokeStyle = 'rgba(255,238,185,0.55)'; c.strokeRect(e + c.lineWidth, e + c.lineWidth, w - 2 * e, h - 2 * e);
  const n = h * 0.055; for (const x of [h * 0.17, w - h * 0.17]) { const g = c.createRadialGradient(x - n * 0.3, h / 2 - n * 0.3, 0, x, h / 2, n); g.addColorStop(0, '#f6dd98'); g.addColorStop(1, '#6d4a16'); c.fillStyle = g; c.beginPath(); c.arc(x, h / 2, n, 0, 7); c.fill(); c.strokeStyle = 'rgba(50,30,5,0.8)'; c.beginPath(); c.moveTo(x - n * 0.6, h / 2 + n * 0.4); c.lineTo(x + n * 0.6, h / 2 - n * 0.4); c.stroke(); }
  const d = max(0.7, h * 0.009);
  engrave(c, lines, h * 0.34, h * 0.14, w - h * 0.68, h * 0.72, (l, x, y) => { c.fillStyle = 'rgba(255,240,190,0.7)'; c.fillText(l, x + d, y + d); c.fillStyle = '#3a2408'; c.fillText(l, x, y); });
}

/** On the front of the back rest, one mesh. In the frame of the bench: +x is where one looks who sits there. */
export function plate(lines: readonly string[]): THREE.Mesh {
  const m = decalMaterial(paint(512, round((512 * H) / W), (c, w, h) => brass(c, w, h, lines)), 0); m.userData.own = true;
  const q = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateY(PI / 2), m); q.position.set(-0.17 + 0.006, 0.735, 0); q.receiveShadow = true; return q;
}

/** What one reads after sitting down: the lower third of the screen, for as long as it takes. */
export class Reader {
  private box: HTMLDivElement | null = null;
  open(lines: readonly string[]) {
    this.close();
    const e = document.createElement('canvas'), k = lines.join('').length > 60 ? 0.2 : 0.25; e.width = 1200; e.height = round(1200 * k); const c = e.getContext('2d'); if (c) brass(c, e.width, e.height, lines);
    const b = (this.box = document.createElement('div')); b.className = 'brassplate'; b.setAttribute('role', 'note'); b.setAttribute('aria-label', lines.join('. ')); b.append(e); document.body.append(b);
  }
  fade() { this.box?.classList.add('gone'); }
  close() { this.box?.remove(); this.box = null; }
  get on() { return !!this.box; }
}

/** Paper laid over it and a soft pencil: dark where the letters stand out, strokes that follow one arm. */
export function rubbing(lines: readonly string[], seed: number, w = 640, h = 200): HTMLCanvasElement {
  const e = document.createElement('canvas'); e.width = w; e.height = h; const c = e.getContext('2d'); if (!c) return e;
  const r = dice(seed * 77 + 5), layer = (dark: boolean) => {
    const q = document.createElement('canvas'); q.width = w; q.height = h; const k = q.getContext('2d')!;
    k.lineCap = 'round';
    const n = dark ? 520 : 300; for (let i = 0; i < n; i++) { const x = (i / n) * (w + h) - h * 0.35 + (r() - 0.5) * 9, l = h * (0.72 + r() * 0.42), y = h * (0.5 + (r() - 0.5) * 0.12), a = 0.5 + (r() - 0.5) * 0.12; k.strokeStyle = `rgba(52,54,62,${dark ? 0.35 + r() * 0.4 : 0.05 + r() * 0.13})`; k.lineWidth = 1.6 + r() * 2.6; k.beginPath(); k.moveTo(x - sin(a) * l * 0.5, y + l * 0.5); k.quadraticCurveTo(x + (r() - 0.5) * 4, y, x + sin(a) * l * 0.5, y - l * 0.5); k.stroke(); }
    return [q, k] as const;
  };
  c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.drawImage(layer(false)[0], 0, 0);
  const [q, k] = layer(true); k.globalCompositeOperation = 'destination-in';
  const mask = document.createElement('canvas'); mask.width = w; mask.height = h; const m = mask.getContext('2d')!; m.fillStyle = m.strokeStyle = '#000'; m.lineWidth = 4; m.strokeRect(12, 12, w - 24, h - 24); m.beginPath(); m.arc(32, h / 2, 9, 0, 7); m.arc(w - 32, h / 2, 9, 0, 7); m.fill();
  engrave(m, lines, 52, 24, w - 104, h - 48, (l, x, y) => m.fillText(l, x, y)); k.drawImage(mask, 0, 0); c.globalAlpha = 0.28; c.drawImage(mask, 0, 0); c.globalAlpha = 1; c.drawImage(q, 0, 0);
  return e;
}

/** A flash of light on brass, every five seconds, on the nearest plate that somebody could read. One for the whole city. */
export class Shine {
  private s: THREE.Sprite; private t = 0;
  constructor(private g: Game) {
    const map = paint(96, 96, (c, w) => { const m = w / 2; c.clearRect(0, 0, w, w); const q = c.createRadialGradient(m, m, 0, m, m, m * 0.42); q.addColorStop(0, 'rgba(255,252,238,1)'); q.addColorStop(0.3, 'rgba(255,226,150,0.55)'); q.addColorStop(1, 'rgba(255,205,110,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); c.fillStyle = 'rgba(255,248,225,0.95)'; for (const [a, l] of [[0, 0.96], [PI / 2, 0.7]]) { c.save(); c.translate(m, m); c.rotate(a); c.beginPath(); c.moveTo(-m * l, 0); c.quadraticCurveTo(0, -4, m * l, 0); c.quadraticCurveTo(0, 4, -m * l, 0); c.fill(); c.restore(); } });
    map.colorSpace = THREE.SRGBColorSpace;
    this.s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false })); this.s.visible = false; this.s.renderOrder = 14; this.s.name = 'brass'; g.stage.scene.add(this.s);
  }
  update(dt: number, all: Iterable<{ x: number; y: number; z: number; far: number }>) {
    const { g, s } = this, P = g.player, k = ((this.t += dt) % 5) / 0.8; s.visible = false;
    if (k > 1 || g.act) return;
    let on: { x: number; y: number; z: number } | null = null, best = 1e9;
    for (const q of all) { const d = hypot(q.x - P.x, q.z - P.z); if (d < q.far && d < best && d > 1.6) { best = d; on = q; } }
    if (!on) return;
    const c = g.stage.camera.position, d = hypot(on.x - c.x, on.y - c.y, on.z - c.z), m = s.material as THREE.SpriteMaterial;
    // A little toward the eye, so that the back rest does not cut it in half.
    s.visible = true; s.position.set(on.x, on.y, on.z).lerp(c, min(0.5, 0.22 / max(0.3, d))); s.scale.setScalar((0.10 + 0.045 * d) * sin(k * PI) ** 0.6 + 0.001); m.rotation = 0.25 + k * 0.5; m.opacity = 0.95 * sin(k * PI);
  }
}
