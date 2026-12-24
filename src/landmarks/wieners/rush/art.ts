import * as THREE from 'three';
import { DISPLAY } from '../../../game/art';
import { TUBS } from './orders';

/** Pictures on the cards behind the tubs. Every one is a shape of its own: a phone is small, and not everybody tells red from green. */
type C = CanvasRenderingContext2D;
const W = 256, H = 168;
const line = (c: C, w: number, k = '#241812') => { c.lineWidth = w; c.strokeStyle = k; c.stroke(); };
const PIC: Record<(typeof TUBS)[number], (c: C) => void> = {
  mustard(c) { c.lineCap = c.lineJoin = 'round'; for (const [w, k] of [[40, '#241812'], [25, '#ffc90f']] as const) { c.beginPath(); c.moveTo(-92, 14); for (let i = 0; i < 6; i++) { const x = -92 + i * 32, s = i % 2 ? 1 : -1; c.quadraticCurveTo(x + 4, 14 + s * 46, x + 16, 14 + s * 30); c.quadraticCurveTo(x + 28, 14 + s * 14, x + 32, 14); } line(c, w, k); } },
  relish(c) { for (const pass of [0, 1]) for (const [x, y, r] of [[-62, 14, 27], [-28, -16, 25], [-22, 28, 24], [10, 6, 28], [44, -14, 24], [46, 28, 25], [76, 8, 19]]) { c.beginPath(); c.arc(x, y, r + (pass ? 0 : 8), 0, 7); c.fillStyle = pass ? '#1fc94f' : '#241812'; c.fill(); if (pass) { c.beginPath(); c.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, 7); c.fillStyle = '#a6f5b8'; c.fill(); } } },
  onion(c) { for (const [x, y, a, s] of [[-66, 18, 0.2, 40], [-26, -20, -0.35, 38], [-12, 34, 0.5, 36], [28, 2, 0.1, 42], [66, 30, -0.3, 34], [68, -26, 0.45, 32]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, 5); c.fillStyle = '#ffffff'; c.fill(); line(c, 7); c.restore(); } },
  tomato(c) { c.beginPath(); c.arc(0, 50, 88, Math.PI, 0); c.closePath(); c.fillStyle = '#d5301f'; c.fill(); line(c, 9); for (const a of [-2.62, -1.57, -0.52]) { c.beginPath(); c.ellipse(Math.cos(a) * 48, 48 + Math.sin(a) * 48, 23, 15, a, 0, 7); c.fillStyle = '#ff9168'; c.fill(); } },
  pickle(c) { c.save(); c.rotate(-0.12); c.beginPath(); c.roundRect(-100, -27, 200, 54, 27); c.fillStyle = '#6f9430'; c.fill(); line(c, 9); c.beginPath(); c.roundRect(-82, -8, 164, 22, 11); c.fillStyle = '#d4e28c'; c.fill(); c.fillStyle = '#5b7a24'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(-66 + i * 22, 3, 5.5, 3, 0, 0, 7); c.fill(); } c.restore(); },
  peppers(c) { for (const [x, a] of [[-34, -0.5], [38, 0.42]] as const) { c.save(); c.translate(x, 6); c.rotate(a); c.beginPath(); c.moveTo(0, -48); c.bezierCurveTo(40, -46, 30, 18, 4, 62); c.bezierCurveTo(-8, 50, -40, 10, -26, -34); c.quadraticCurveTo(-18, -50, 0, -48); c.fillStyle = '#b6cc35'; c.fill(); line(c, 8); c.beginPath(); c.moveTo(-2, -48); c.quadraticCurveTo(-2, -66, 14, -72); line(c, 11); c.restore(); } },
  salt(c) { c.save(); c.translate(-22, -8); c.rotate(0.62); c.beginPath(); c.moveTo(-24, -50); c.lineTo(24, -50); c.lineTo(31, 26); c.lineTo(-31, 26); c.closePath(); c.fillStyle = '#e8edf0'; c.fill(); line(c, 8); c.beginPath(); c.roundRect(-33, 22, 66, 22, 8); c.fillStyle = '#8b979d'; c.fill(); line(c, 8); c.restore(); c.fillStyle = '#241812'; for (const [x, y] of [[-52, 52], [-28, 62], [-74, 66], [-86, 44], [-8, 74], [-54, 78]]) { c.beginPath(); c.arc(x, y - 6, 6.5, 0, 7); c.fill(); } },
};
/** One sheet: seven pictures, "not that one", and the back. */
export function cards() {
  const e = document.createElement('canvas'); e.width = W * 3; e.height = H * 3;
  const c = e.getContext('2d')!, cell = (i: number, f: () => void) => { c.save(); c.beginPath(); c.rect((i % 3) * W, Math.floor(i / 3) * H, W, H); c.clip(); c.translate((i % 3) * W + W / 2, Math.floor(i / 3) * H + H / 2); f(); c.restore(); };
  TUBS.forEach((t, i) => cell(i, () => { c.fillStyle = '#fff3cf'; c.fillRect(-W / 2, -H / 2, W, H); c.strokeStyle = '#c4261a'; c.lineWidth = 12; c.strokeRect(-W / 2 + 6, -H / 2 + 6, W - 12, H - 12); PIC[t](c); }));
  cell(7, () => { c.fillStyle = '#2a2523'; c.fillRect(-W / 2, -H / 2, W, H); c.strokeStyle = '#4c433e'; c.lineWidth = 8; c.strokeRect(-W / 2 + 4, -H / 2 + 4, W - 8, H - 8); c.lineCap = 'round'; c.lineWidth = 15; c.strokeStyle = '#6d5f57'; c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.stroke(); });
  cell(8, () => { c.fillStyle = '#a51f16'; c.fillRect(-W / 2, -H / 2, W, H); c.fillStyle = '#c4362a'; for (let i = -8; i < 9; i++) for (let j = -5; j < 6; j++) if ((i + j) & 1) c.fillRect(i * 16, j * 16, 16, 16); c.fillStyle = '#f7c81e'; c.font = `900 104px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 6); });
  const t = new THREE.CanvasTexture(e); t.anisotropy = 8;
  return t;
}
/** Where a picture lies on the sheet: left, right, bottom, top. */
export const cardAt = (i: number): [number, number, number, number] => { const x = i % 3, y = Math.floor(i / 3), e = 0.5 / 256; return [x / 3 + e, (x + 1) / 3 - e, 1 - (y + 1) / 3 + e, 1 - y / 3 - e]; };
