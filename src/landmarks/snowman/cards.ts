import * as THREE from 'three';
import { DISPLAY } from '../../game/art';
import { decalMaterial } from '../../render/materials';
import { words } from '../trains/window/hand';

/** Two postcards from somebody who writes with a twig. */
export const W = 900, H = 600;
const { sin, cos, PI } = Math;
type Pen = CanvasRenderingContext2D;
const poly = (c: Pen, p: number[], f: string) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };

/** North Avenue Beach in July: blue water, a house like a ship, and room for one more. */
function july(c: Pen) {
  const g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#3f9fdc'); g.addColorStop(1, '#cfeaf5'); c.fillStyle = g; c.fillRect(0, 0, W, 330);
  c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(735, 92, 46, 0, 7); c.fill();
  c.fillStyle = '#ffffffc8'; for (const [x, y, r] of [[150, 110, 30], [188, 100, 38], [232, 114, 28], [520, 70, 20], [548, 64, 26], [580, 74, 18]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  // The city, far off.
  c.fillStyle = '#8fb4cc'; for (const [x, w, h] of [[20, 34, 74], [60, 24, 120], [92, 40, 60], [140, 22, 150], [170, 36, 84], [214, 26, 66], [248, 44, 44], [300, 22, 58]]) c.fillRect(x, 330 - h, w, h);
  c.fillRect(146, 156, 3, 26); c.fillRect(153, 156, 3, 26);
  const w = c.createLinearGradient(0, 320, 0, 470); w.addColorStop(0, '#1c7fb6'); w.addColorStop(1, '#58bfd8'); c.fillStyle = w; c.fillRect(0, 318, W, 160);
  c.strokeStyle = '#ffffffb0'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 17; i++) { const x = (i * 157) % 880, y = 338 + ((i * 53) % 92); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - 7, x + 30, y); c.stroke(); }
  poly(c, [560, 330, 620, 330, 612, 346, 570, 346], '#d2432f'); poly(c, [590, 326, 590, 252, 632, 326], '#ffffff'); poly(c, [584, 326, 584, 266, 556, 326], '#f2b91d');
  // Sand.
  c.fillStyle = '#f1dcaa'; c.beginPath(); c.moveTo(0, 452); c.quadraticCurveTo(300, 420, 560, 446); c.quadraticCurveTo(760, 466, W, 430); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  c.strokeStyle = '#ffffffd0'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 450); c.quadraticCurveTo(300, 418, 560, 444); c.quadraticCurveTo(760, 464, W, 428); c.stroke();
  // The house that looks like a ship.
  const X = 400, Y = 512; c.save(); c.translate(X, Y);
  poly(c, [0, -8, 26, -78, 430, -78, 468, -66, 452, -8], '#fbfaf4'); poly(c, [4, -20, 456, -20, 452, -4, 0, -4], '#2f74c0'); poly(c, [40, -126, 360, -126, 384, -80, 26, -80], '#fbfaf4'); poly(c, [36, -92, 380, -92, 384, -80, 26, -80], '#2f74c0');
  poly(c, [130, -160, 260, -160, 268, -126, 122, -126], '#fbfaf4'); for (const x of [150, 214]) { poly(c, [x, -196, x + 30, -196, x + 30, -160, x, -160], '#d2432f'); poly(c, [x, -186, x + 30, -186, x + 30, -178, x, -178], '#fbfaf4'); }
  c.fillStyle = '#27506e'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(66 + i * 34, -108, 7.5, 0, 7); c.fill(); } for (let i = 0; i < 10; i++) c.fillRect(44 + i * 38, -58, 22, 24);
  c.strokeStyle = '#8a8f94'; c.lineWidth = 4; c.beginPath(); c.moveTo(60, -126); c.lineTo(60, -220); c.stroke(); poly(c, [62, -220, 104, -210, 62, -198], '#d2432f'); c.restore();
  // Umbrellas, towels, and an empty one.
  const sun = (x: number, y: number, r: number, a: string, b: string) => { c.strokeStyle = '#a98a5c'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8, y - r * 1.35); c.stroke(); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? a : b; c.beginPath(); c.moveTo(x + 8, y - r * 1.75); c.arc(x + 8, y - r * 1.05, r, PI + (i / 6) * PI, PI + ((i + 1) / 6) * PI); c.closePath(); c.fill(); } };
  sun(110, 520, 46, '#d2432f', '#fbfaf4'); sun(242, 494, 32, '#f2b91d', '#fbfaf4'); sun(330, 566, 54, '#2f74c0', '#fbfaf4');
  for (const [x, y, k, a] of [[150, 536, 1, '#f2b91d'], [212, 508, 0.7, '#d2432f'], [90, 584, 1.2, '#4fa877']] as const) { poly(c, [x, y, x + 84 * k, y - 6 * k, x + 98 * k, y + 14 * k, x + 8 * k, y + 21 * k], a); c.fillStyle = '#b9774e'; c.beginPath(); c.ellipse(x + 50 * k, y + 5 * k, 33 * k, 7 * k, -0.06, 0, 7); c.fill(); c.beginPath(); c.arc(x + 90 * k, y + 2 * k, 8 * k, 0, 7); c.fill(); }
  poly(c, [560, 560, 700, 550, 726, 582, 572, 594], '#fbfaf4'); for (let i = 0; i < 4; i++) { const u = 0.10 + i * 0.24; poly(c, [560 + 140 * u, 560 - 10 * u, 560 + 140 * (u + 0.1), 560 - 10 * (u + 0.1), 572 + 154 * (u + 0.1), 594 - 12 * (u + 0.1), 572 + 154 * u, 594 - 12 * u], '#d2432f'); }
}

/** Both sides. `n` 1 is the one it holds out, 2 the one that lies on the towel in spring. */
export function draw(c: Pen, n: 1 | 2, back: boolean) {
  c.save(); c.fillStyle = '#f7f1e0'; c.fillRect(0, 0, W, H); c.lineJoin = 'round';
  if (!back) {
    c.save(); c.beginPath(); c.rect(26, 26, W - 52, H - 52); c.clip(); c.translate(26, 26); c.scale((W - 52) / W, (H - 52) / H); if (n === 1) july(c); else shore(c); c.restore();
    if (n === 1) { c.textAlign = 'center'; c.font = `850 74px ${DISPLAY}`; c.lineWidth = 12; c.strokeStyle = '#17405f'; c.fillStyle = '#fff6dc'; c.strokeText('North Avenue Beach', W / 2, 122); c.fillText('North Avenue Beach', W / 2, 122); }
  } else {
    c.strokeStyle = '#b9ad92'; c.lineWidth = 3; c.beginPath(); c.moveTo(590, 60); c.lineTo(590, 540); c.stroke();
    for (const y of [330, 392, 454]) { c.beginPath(); c.moveTo(630, y); c.lineTo(860, y); c.stroke(); }
    // The stamp, and a postmark that has run in the wet.
    c.save(); c.translate(790, 126); c.rotate(0.03); c.fillStyle = '#fbfaf4'; c.fillRect(-52, -62, 104, 124); c.fillStyle = '#9fd0e6'; c.fillRect(-44, -54, 88, 108); c.fillStyle = '#ffffff'; for (const [y, r] of [[26, 24], [-6, 17], [-30, 12]]) { c.beginPath(); c.arc(0, y, r, 0, 7); c.fill(); } c.fillStyle = '#33373d'; c.fillRect(-17, -44, 34, 4); c.fillRect(-10, -56, 20, 13); c.restore();
    c.strokeStyle = '#5a6a7a70'; c.lineWidth = 4; for (const r of [44, 34]) { c.beginPath(); c.arc(704, 146, r, 0, 7); c.stroke(); } for (let i = 0; i < 4; i++) { c.beginPath(); for (let x = 0; x <= 60; x += 6) c.lineTo(744 + x, 118 + i * 16 + sin(x * 0.2) * 4); c.stroke(); }
    const l: [string, number, number, number][] = n === 1 ? [['WISH I', 300, 330, 88], ['WAS HERE.', 306, 196, 88]] : [['HAD A', 290, 380, 74], ['WONDERFUL', 306, 270, 74], ['TIME.', 270, 160, 74]];
    c.strokeStyle = '#4a3627'; c.lineCap = 'round';
    for (const [i, [t, x, y, s]] of l.entries()) for (const q of words(t, x, y, s, 21 + i + n * 5)) { c.lineWidth = s * 0.075; c.beginPath(); for (let k = 0; k < q.p.length; k += 2) c.lineTo(q.p[k], H - q.p[k + 1]); c.stroke(); c.lineWidth = s * 0.03; c.globalAlpha = 0.4; c.beginPath(); for (let k = 0; k < q.p.length; k += 2) c.lineTo(q.p[k] + s * 0.045, H - q.p[k + 1] + s * 0.03); c.stroke(); c.globalAlpha = 1; }
    if (n === 1) { c.fillStyle = '#a9c6d630'; c.beginPath(); c.arc(470, 470, 60, 0, 7); c.fill(); c.strokeStyle = '#a9c6d6a0'; c.lineWidth = 3; c.beginPath(); c.arc(470, 470, 60, 0, 7); c.stroke(); } // a drop
  }
  c.restore();
}
/** The second one is a picture it has made itself: the lake, the way one sees it lying down. */
function shore(c: Pen) {
  const g = c.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, '#9fb9cb'); g.addColorStop(1, '#e9eef0'); c.fillStyle = g; c.fillRect(0, 0, W, 360); c.fillStyle = '#5f93ad'; c.fillRect(0, 330, W, 130); c.fillStyle = '#eff3f6'; c.beginPath(); c.moveTo(0, 440); c.quadraticCurveTo(420, 408, W, 446); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  c.strokeStyle = '#f7fafb'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const x = (i * 211) % 860, y = 352 + ((i * 37) % 66); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 16, y - 7, x + 36, y); c.stroke(); }
  // Its own three balls from above, and two shoes that somebody has left in the picture.
  c.fillStyle = '#ffffff'; c.strokeStyle = '#c7d3dc'; c.lineWidth = 4; for (const [x, y, r] of [[452, 640, 190], [448, 470, 96]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); } c.fillStyle = '#23262a'; for (const y of [440, 478]) { c.beginPath(); c.arc(450, y, 10, 0, 7); c.fill(); }
  c.strokeStyle = '#5b4433'; c.lineWidth = 9; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(450 + k * 100, 500); c.lineTo(450 + k * 210, 420); c.lineTo(450 + k * 250, 372); c.moveTo(450 + k * 210, 420); c.lineTo(450 + k * 262, 412); c.stroke(); }
  c.fillStyle = '#4b5058'; for (const [x, y] of [[190, 150], [240, 128], [660, 176]]) { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-13, -16, 0, 0); c.quadraticCurveTo(13, -16, 26, 0); c.quadraticCurveTo(12, -7, 0, 6); c.quadraticCurveTo(-12, -7, -26, 0); c.fill(); c.restore(); }
  void cos;
}
export const paintCard = (n: 1 | 2, back: boolean, k = 1) => { const e = document.createElement('canvas'); e.width = Math.round(W * k); e.height = Math.round(H * k); const c = e.getContext('2d'); if (c) { c.scale(k, k); draw(c, n, back); } return e; };

/** The card as a thing, 15 by 10 cm drawn a little larger, its picture toward +x. */
export function card(n: 1 | 2) {
  const g = new THREE.Group(), w = 0.20, h = (w * H) / W;
  for (const back of [false, true]) { const t = new THREE.CanvasTexture(paintCard(n, back, 0.45)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = decalMaterial(t, 0.05); m.userData.own = true; const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.rotation.y = back ? -PI / 2 : PI / 2; q.position.x = back ? -0.001 : 0.001; q.castShadow = !back; g.add(q); }
  g.name = 'snowman-card'; return g;
}
