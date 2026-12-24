import * as THREE from 'three';
import { DISPLAY } from '../../game/art';
import { lambert } from '../../render/materials';
import { OX, OZ } from './plan';

/** A flag on a pole: the corner at the top of the pole in world metres, length along the wind, height, and its picture. */
export interface Flag { x: number; y: number; z: number; w: number; h: number; art: string; /** Hung from the side of a line rather than free: 0 free, 1 hangs straight down, below 0 so light that it opens early. */ hang?: number }
type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

const COLS = 10, ROWS = 3;
/** Flags in one draw call. They stream with the real wind and sag when there is none. `arts` draws each picture on its cell of a
 *  4 by 4 sheet, 256 by 160 pixels; everything outside the picture must stay clear. `lamp`: how much light falls on them by night. */
export function flagMesh(flags: Flag[], arts: Record<string, Draw>, lamp = 0.1): THREE.Mesh {
  const names = Object.keys(arts), cv = document.createElement('canvas'), CW = 256, CH = 160;
  cv.width = 1024; cv.height = 640;
  const c = cv.getContext('2d')!;
  names.forEach((n, i) => { c.save(); c.translate((i % 4) * CW, Math.floor(i / 4) * CH); c.beginPath(); c.rect(0, 0, CW, CH); c.clip(); arts[n](c, CW, CH); c.restore(); });
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const pos: number[] = [], uv: number[] = [], base: number[] = [], size: number[] = [], idx: number[] = [], nrm: number[] = [];
  flags.forEach((f, q) => {
    const n = Math.max(0, names.indexOf(f.art)), o = pos.length / 3;
    for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) {
      pos.push(i / COLS, -j / ROWS, 0); nrm.push(0, 1, 0); base.push(f.x - OX, f.y, f.z - OZ, q * 1.7); size.push(f.w, f.h, f.hang ?? 0);
      uv.push(((n % 4) + 0.01 + (0.98 * i) / COLS) / 4, 1 - (Math.floor(n / 4) + 0.01 + (0.98 * j) / ROWS) / 4);
      if (i && j) { const e = o + j * (COLS + 1) + i; idx.push(e - COLS - 2, e - 1, e, e - COLS - 2, e, e - COLS - 1); }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('base', new THREE.Float32BufferAttribute(base, 4)); g.setAttribute('dim', new THREE.Float32BufferAttribute(size, 3)); g.setIndex(idx);
  const m = lambert({
    name: `wrigley-flags${lamp === 0.1 ? '' : lamp}`,
    vHead: 'attribute vec4 base;\nattribute vec3 dim;',
    vNormal: `float fl = length(uWind), pull = min(1.0, (1.0 - dim.z) * smoothstep(0.3, 6.5, fl)), u = position.x, ph = uTime * (3.0 + fl * 0.9) + base.w * 4.0;
      vec2 wd = fl > 0.05 ? uWind / fl : vec2(1.0, 0.0), sd = vec2(-wd.y, wd.x);
      float wave = u * (0.05 + 0.10 * pull) * dim.x, slope = cos(u * 7.0 - ph) * (0.05 + 0.10 * pull) * 7.0 * 0.55;
      vec3 objectNormal = normalize(vec3(sd.x - wd.x * slope, 0.35, sd.y - wd.y * slope));`,
    vBegin: `{ float out_ = u * dim.x * mix(0.16, 0.97, pull), fall = u * dim.x * (1.0 - pull) * 0.95;
      vec2 h = wd * out_ + sd * sin(u * 7.0 - ph) * wave;
      transformed = base.xyz + vec3(h.x, position.y * dim.y - fall + sin(u * 5.0 - ph * 0.7) * 0.03 * dim.x * u, h.y); }`,
    color: 'if (diffuseColor.a < 0.5) discard;\nglow = diffuseColor.rgb * '.concat(lamp.toFixed(2), ' * uNight;'),
  }, { map, side: THREE.DoubleSide });
  m.userData.own = true;
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  return mesh;
}

/** Pictures for flags. */
export const plain = (color: string, edge = ''): Draw => (c, w, h) => { c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h / 2); c.lineTo(0, h); c.fill(); if (edge) { c.fillStyle = edge; c.beginPath(); c.moveTo(0, h * 0.3); c.lineTo(w * 0.62, h / 2); c.lineTo(0, h * 0.7); c.fill(); } };
export const stripes: Draw = (c, w, h) => {
  for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4f1ea' : '#b3282d'; c.fillRect(0, (h * i) / 13, w, h / 13 + 1); }
  c.fillStyle = '#25406f'; c.fillRect(0, 0, w * 0.42, (h * 7) / 13);
  c.fillStyle = '#f4f1ea'; for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(w * (0.04 + 0.068 * i), h * (0.06 + 0.107 * r), 3.2, 0, 7); c.fill(); }
};
/** White flag with pinstripes and a number, upright on the cell so that it reads when it hangs from a line. */
export const number = (n: string): Draw => (c, w, h) => {
  c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2d4f8f'; c.lineWidth = 2;
  for (let x = 12; x < w; x += 20) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  c.fillStyle = '#f4f2ea'; c.fillRect(w * 0.26, h * 0.1, w * 0.48, h * 0.8);
  c.fillStyle = '#24478f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${h * 0.82}px ${DISPLAY}`; c.fillText(n, w / 2, h * 0.54);
};
/** Blue flag with a year on it. */
export const year = (n: string): Draw => (c, w, h) => { c.fillStyle = '#2a55b5'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f4f2ea'; c.lineWidth = 5; c.strokeRect(9, 9, w - 18, h - 18); c.fillStyle = '#f4f2ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${h * 0.6}px ${DISPLAY}`; c.fillText(n, w / 2, h * 0.54); };
/** Flag with a word on it. */
export const word = (t: string, ground: string, ink: string): Draw => (c, w, h) => { c.fillStyle = ground; c.fillRect(0, 0, w, h); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${h * 0.56}px ${DISPLAY}`; c.fillText(t, w / 2, h * 0.54, w * 0.86); };
/** The flag of the city: two blue bands and four red stars with six points. */
export const city: Draw = (c, w, h) => {
  c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#8fc3e0'; for (const y of [1 / 6, 4 / 6]) c.fillRect(0, h * y, w, h / 6);
  c.fillStyle = '#c8303a'; for (let i = 0; i < 4; i++) { const x = w * (0.17 + i * 0.22); c.beginPath(); for (let j = 0; j < 12; j++) { const a = (j * Math.PI) / 6, r = h * (j % 2 ? 0.055 : 0.15); c.lineTo(x + Math.sin(a) * r, h / 2 - Math.cos(a) * r); } c.fill(); }
};
