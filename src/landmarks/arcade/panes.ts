import * as THREE from 'three';
import { paint } from '../../game/art';
import { TOWER, windowAt } from './wall';

const W = 324, H = 200, { sin, cos, min, max, PI } = Math;
type C = CanvasRenderingContext2D;
const blob = (c: C, x: number, y: number, rx: number, ry: number, f: string, a = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, PI * 2); c.fill(); };
const limb = (c: C, pts: [number, number][], w: number, s: string) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const glow = (c: C, x: number, y: number, r: number, a: string, b: string) => { const q = c.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; c.fillRect(0, 0, W, H); };

/** What one sees in a window through a long lens: a picture as large as its glass, drawn anew for as long as somebody is in it. */
export class Pane {
  readonly mesh: THREE.Mesh; private map: THREE.CanvasTexture; private pen: C;
  constructor(scene: THREE.Object3D, col: number, floor: number) {
    this.map = paint(W, H, () => {}) as THREE.CanvasTexture; this.pen = (this.map.image as HTMLCanvasElement).getContext('2d')!;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.7, TOWER.high - 0.95), new THREE.MeshBasicMaterial({ map: this.map, color: 0xb4b0a8, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12 }));
    this.mesh.position.set(...windowAt(col, floor, 0.62)); this.mesh.rotation.y = Math.atan2(TOWER.right[1] - TOWER.left[1], TOWER.left[0] - TOWER.right[0]) + PI; this.mesh.visible = false;
    scene.add(this.mesh);
  }
  /** Draw it, `k` how bright the lamp in there is. */
  draw(k: number, f: (c: C) => void) {
    const c = this.pen; this.mesh.visible = k > 0.01; if (!this.mesh.visible) return;
    c.save(); f(c); c.restore();
    if (k < 1) { c.fillStyle = `rgba(9,13,20,${1 - k})`; c.fillRect(0, 0, W, H); }
    c.fillStyle = '#3d3d40'; c.fillRect(W / 2 - 4, 0, 8, H); c.fillStyle = 'rgba(20,12,8,0.28)'; c.fillRect(0, 0, W, 7);
    this.map.needsUpdate = true;
  }
  hide() { this.mesh.visible = false; }
}

/** The room on 14: a bunk bed, a picture of a train, and somebody in pyjamas with a flashlight. `up` 0 to 1 how high they are in the air, `wave` how far the free arm is up, `lamp` 1 while the flashlight is on. */
export function kid(c: C, t: number, up: number, wave: number, lamp: number) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f7bf74'); g.addColorStop(1, '#d9853f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // Stars on the wallpaper, the picture, the bed.
  c.fillStyle = 'rgba(255,236,190,0.55)'; for (let i = 0; i < 16; i++) { const x = (i * 71) % W, y = 14 + ((i * 47) % 130); c.fillRect(x - 1.5, y - 5, 3, 10); c.fillRect(x - 5, y - 1.5, 10, 3); }
  c.fillStyle = '#7d4a26'; c.fillRect(20, 30, 86, 58); c.fillStyle = '#bfe0ea'; c.fillRect(25, 35, 76, 48); c.fillStyle = '#5b6b72'; c.fillRect(25, 70, 76, 4); c.fillStyle = '#e9e6dc'; c.fillRect(32, 50, 30, 18); c.fillRect(65, 50, 30, 18); c.fillStyle = '#33505e'; for (const x of [35, 45, 68, 78]) c.fillRect(x, 53, 7, 7);
  c.fillStyle = '#8a5227'; c.fillRect(252, 0, 9, H); c.fillRect(312, 0, 9, H); for (const y of [36, 82, 128, 174]) c.fillRect(252, y, 70, 8);
  const x = 208 + 3 * sin(t * 1.7), y = 128 - 34 * up + 1.6 * sin(t * 2.3), skin = '#9a5f3c', hair = '#2b1a14', cloth = '#2f62a8', tilt = 0.06 * sin(t * 1.3);
  // Pyjamas with stars on them.
  c.fillStyle = cloth; c.beginPath(); c.moveTo(x - 34, H + 60); c.quadraticCurveTo(x - 40, y + 40, x - 24, y + 33); c.lineTo(x + 24, y + 33); c.quadraticCurveTo(x + 40, y + 40, x + 34, H + 60); c.fill();
  c.fillStyle = '#ffe08a'; for (const [a, b] of [[-18, 52], [10, 60], [-4, 78], [18, 86], [-22, 88]]) { c.fillRect(x + a - 1.5, y + b - 4, 3, 8); c.fillRect(x + a - 4, y + b - 1.5, 8, 3); }
  // The arm that waves, and the one with the flashlight.
  const w = wave * (0.25 * sin(t * 13)), a = [x - 30, y + 44] as [number, number], h: [number, number] = [x - 46 - 18 * wave * cos(w) - 8 * w, y + 78 - 92 * wave];
  limb(c, [a, [x - 50, y + 62 - 34 * wave], h], 15, cloth); blob(c, h[0], h[1] - 4 * wave, 9, 10, skin);
  const l: [number, number] = [x + 50, y + 58]; limb(c, [[x + 30, y + 44], [x + 47, y + 74], l], 15, cloth); c.fillStyle = '#d6372c'; c.fillRect(l[0] - 7, l[1] - 26, 14, 26); c.fillStyle = '#e8e4da'; c.fillRect(l[0] - 10, l[1] - 34, 20, 9); blob(c, l[0], l[1] - 6, 9, 9, skin);
  // The head, with hair that has been in bed for three hours.
  c.save(); c.translate(x, y); c.rotate(tilt);
  c.fillStyle = skin; c.fillRect(-8, 22, 16, 16); blob(c, -29, 4, 6, 8, skin); blob(c, 29, 4, 6, 8, skin); blob(c, 0, 0, 29, 31, skin);
  c.fillStyle = hair; c.beginPath(); c.moveTo(-31, 2); for (let i = 0; i <= 10; i++) { const q = PI + (i / 10) * PI, r = i % 2 ? 45 + 5 * sin(i * 3.1) : 34; c.lineTo(cos(q) * r * 0.95, sin(q) * r); } c.lineTo(31, 2); c.quadraticCurveTo(20, -16, 4, -13); c.quadraticCurveTo(-18, -18, -31, 2); c.fill();
  const shut = t % 3.1 < 0.12; for (const s of [-1, 1]) { if (shut) { c.fillStyle = hair; c.fillRect(s * 11 - 5, 3, 10, 2.5); } else { blob(c, s * 11, 3, 5.4, 6.4, '#fffaf0'); blob(c, s * 11, 4, 3, 3.8, '#20130e'); } }
  c.fillStyle = '#5a1f18'; c.beginPath(); c.arc(0, 13, 9 + 2 * up, 0.1, PI - 0.1); c.fill(); c.fillStyle = '#fff4e4'; c.fillRect(-5, 13.5, 4.4, 3.4); // one tooth is missing
  c.restore();
  if (lamp > 0) { glow(c, l[0], l[1] - 34, 210, `rgba(255,252,232,${lamp})`, 'rgba(255,244,200,0)'); blob(c, l[0], l[1] - 34, 15, 11, '#ffffff'); }
}

/** The hall next to it: somebody in a robe with a mug. `x` 0 left to 1 right, `near` how close they come to the glass to look, `sip` the mug at the mouth, `wave` a hand. */
export function mother(c: C, t: number, x: number, near: number, sip: number, wave: number) {
  const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#b98a54'); g.addColorStop(0.6, '#f0c98a'); g.addColorStop(1, '#ffdfa6'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(120,70,30,0.35)'; c.fillRect(236, 26, 62, H); c.fillStyle = 'rgba(255,240,205,0.6)'; c.fillRect(242, 32, 50, H); blob(c, 284, 118, 3.5, 3.5, '#8a5a2a'); // the door
  const X = -60 + x * (W + 120), s = 1.12 + 0.34 * near, step = sin(x * 30) * 2.4, skin = '#8f5636', robe = '#8c3b52', hair = '#231512';
  c.translate(X, H + 6 + step); c.scale(s, s);
  c.fillStyle = robe; c.beginPath(); c.moveTo(-46, 20); c.quadraticCurveTo(-48, -76, -26, -86); c.lineTo(26, -86); c.quadraticCurveTo(48, -76, 46, 20); c.fill();
  c.fillStyle = '#f3e2cf'; c.beginPath(); c.moveTo(-13, -88); c.lineTo(0, -52); c.lineTo(13, -88); c.fill(); limb(c, [[-15, -88], [2, -46]], 7, '#6f2c40'); limb(c, [[15, -88], [2, -46]], 7, '#6f2c40');
  // The mug, with steam; it goes up to the mouth.
  const m: [number, number] = [-17 + 8 * sip, -44 - 48 * sip];
  limb(c, [[-37, -70], [-40, -36 - 8 * sip], [m[0] - 5, m[1] + 4]], 17, robe);
  const a: [number, number] = wave > 0 ? [52 + 7 * sin(t * 11) * wave, -58 - 62 * wave] : [30, -26]; limb(c, [[37, -70], [47, -40 - 16 * wave], a], 17, robe); blob(c, a[0], a[1], 8.5, 10, skin);
  c.save(); c.translate(0, -112 + 1.2 * sin(t * 1.9)); c.rotate(-0.04 * sip + 0.05 * sin(t * 0.8) * (1 - near));
  c.fillStyle = skin; c.fillRect(-8, 14, 16, 18); blob(c, 4, -39, 15, 13, hair); blob(c, 0, -7, 27, 28, hair); blob(c, 0, 0, 23, 26, skin);
  c.fillStyle = hair; c.beginPath(); c.moveTo(-26, 2); c.quadraticCurveTo(-26, -31, 0, -31); c.quadraticCurveTo(26, -31, 26, 2); c.quadraticCurveTo(18, -17, -3, -17); c.quadraticCurveTo(-20, -14, -26, 2); c.fill();
  // Half asleep, unless there is something to see out there.
  const open = max(0.28, near), shut = t % 3.7 < 0.14 ? 0.1 : 1; for (const e of [-1, 1]) { blob(c, e * 9, 0, 4.4, 5 * open * shut, '#fff8ee'); blob(c, e * 9, 0.6, 2.5, min(3, 5 * open) * shut, '#1c110d'); c.fillStyle = hair; c.fillRect(e * 9 - 5.5, -9 - 3 * near, 11, 2.2); }
  if (wave > 0.3) { c.fillStyle = '#5a1f18'; c.beginPath(); c.arc(0, 11, 6, 0.15, PI - 0.15); c.fill(); } else { c.fillStyle = '#5a2a20'; c.fillRect(-4, 13, 8, 2.2); }
  c.restore();
  c.fillStyle = '#e8ecef'; c.fillRect(m[0] - 9, m[1] - 10, 20, 20); c.strokeStyle = '#e8ecef'; c.lineWidth = 4; c.beginPath(); c.arc(m[0] + 13, m[1], 6, -1.4, 1.4); c.stroke(); c.fillStyle = '#c9283a'; c.fillRect(m[0] - 9, m[1] - 3, 20, 4); blob(c, m[0] - 8, m[1] + 4, 8, 8.5, skin);
  c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2.4; for (const q of [-3, 5]) { c.beginPath(); for (let i = 0; i <= 8; i++) { const yy = m[1] - 13 - i * 2.6, xx = m[0] + q + 2.4 * sin(i * 0.9 - t * 4 + q); if (i) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.stroke(); }
}
