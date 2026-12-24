import * as THREE from 'three';
import { DISPLAY, M, solid } from '../../game/art';
import { decalMaterial } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import type { Place } from './edition';

/** Sixteen coin boxes on sidewalks. `a` is the way the window looks: 0 east, a quarter turn north. Their backs are to the street. */
export interface Box extends Place { a: number }
const N = Math.PI / 2, S = -N, W = Math.PI, E = 0;
export const BOXES: readonly Box[] = [
  { name: 'Wells and North', x: 1348.7, z: 994.2, a: S }, { name: 'Clark and Division', x: 1567.4, z: 1796.1, a: S }, { name: 'Halsted and North', x: 132.2, z: 1000, a: N }, { name: 'Polish Triangle', x: -1465.9, z: 1837.7, a: N },
  { name: 'Damen and North', x: -2287.9, z: 1048.1, a: N }, { name: 'Armitage and Damen', x: -2300.3, z: 241, a: N }, { name: 'Division and Western', x: -3059.7, z: 1875.3, a: N }, { name: 'Fullerton and Halsted', x: 111.3, z: -615.7, a: E },
  { name: 'Armitage and Halsted', x: 113.6, z: 194.9, a: N }, { name: 'Diversey and Broadway', x: 484.5, z: -1416.1, a: S }, { name: 'Belmont and Halsted', x: 74.6, z: -2227.5, a: N }, { name: 'Addison and Sheffield', x: -347.4, z: -3017.3, a: S },
  { name: 'Southport and Roscoe', x: -1144.8, z: -2608.7, a: N }, { name: 'Roscoe and Leavitt', x: -2769.6, z: -2563.1, a: S }, { name: 'Belmont and Western', x: -3169.5, z: -2151.3, a: W }, { name: 'Belmont and Ashland', x: -1536.2, z: -2196.9, a: E },
];

/** The canvas of the window: the page above, the name for the tin below. */
export const ART = { w: 512, h: 512, page: 352 };
const TIN = 0xd99a1e, DARK = 0x9a6a10, IRON = 0x3a3d40, CHROME = 0xb9bec2;

/** A box that stands on `y`. */
export const crate = (S: Shape, x: number, y: number, z: number, sx: number, sy: number, sz: number, h: number, m = 0) => S.box(x, y + sy / 2, z, sx, sy, sz, h, m);

/** The tin, window toward +x, feet at y = 0. */
export function tin(): Shape {
  const s = new Shape(), w = 0.31, d = 0.2, y0 = 0.4, y1 = 1.12;
  // Foot, post, a stone chained to it by nobody knows whom.
  crate(s, 0, 0, 0, 0.4, 0.035, 0.46, IRON); s.cyl(0, 0, 0.035, y0, 0.05, 0.05, 10, IRON);
  for (const [x, z] of [[0.16, 0.19], [0.16, -0.19], [-0.16, 0.19], [-0.16, -0.19]]) s.cyl(x, z, 0.035, 0.055, 0.016, 0.016, 6, CHROME, M.GLOSS);
  crate(s, 0, y0 - 0.02, 0, d * 1.5, 0.02, w * 1.5, DARK);
  crate(s, -0.012, y0, 0, d * 2 - 0.024, y1 - y0, w * 2, TIN, M.GLOSS);
  // Roof with a lip, sloping to the front so that rain runs off.
  s.quad([d + 0.03, y1, w + 0.015], [d + 0.03, y1, -w - 0.015], [-d - 0.01, y1 + 0.06, -w - 0.015], [-d - 0.01, y1 + 0.06, w + 0.015], TIN, M.GLOSS);
  s.quad([d + 0.03, y1 - 0.022, -w - 0.015], [d + 0.03, y1, -w - 0.015], [d + 0.03, y1, w + 0.015], [d + 0.03, y1 - 0.022, w + 0.015], DARK, 0, true);
  for (const k of [1, -1]) s.quad([d + 0.03, y1 - 0.022, k * (w + 0.015)], [d + 0.03, y1, k * (w + 0.015)], [-d - 0.01, y1 + 0.06, k * (w + 0.015)], [-d - 0.01, y1 - 0.022, k * (w + 0.015)], TIN, 0, true);
  s.quad([-d - 0.01, y1 - 0.02, w + 0.015], [-d - 0.01, y1 + 0.06, w + 0.015], [-d - 0.01, y1 + 0.06, -w - 0.015], [-d - 0.01, y1 - 0.02, -w - 0.015], TIN, 0, true);
  // The coin works on top.
  crate(s, -0.03, y1 + 0.02, 0.17, 0.16, 0.15, 0.19, DARK, M.GLOSS); crate(s, -0.03, y1 + 0.17, 0.17, 0.18, 0.014, 0.21, TIN, M.GLOSS);
  crate(s, 0.054, y1 + 0.09, 0.17, 0.008, 0.045, 0.05, CHROME, M.GLOSS); crate(s, 0.06, y1 + 0.098, 0.17, 0.006, 0.028, 0.006, 0x101214); s.wheel(0.062, y1 + 0.06, 0.12, 0.013, 0.02, 10, CHROME, IRON);
  // The door: a frame round the window, the handle, hinges below.
  const f = d + 0.004, u = 0.275, v0 = 0.672, v1 = 1.055, t = 0.024, bar = (y: number, z: number, h: number, l: number) => crate(s, f, y, z, 0.03, h, l, DARK, M.GLOSS);
  bar(v0 - t, 0, t, 2 * (u + t)); bar(v1, 0, t, 2 * (u + t)); bar(v0, u + t / 2, v1 - v0, t); bar(v0, -u - t / 2, v1 - v0, t);
  s.tube([[f + 0.01, v1 + 0.008, 0.12], [f + 0.052, v1 + 0.014, 0.1], [f + 0.052, v1 + 0.014, -0.1], [f + 0.01, v1 + 0.008, -0.12]], [0.009, 0.009, 0.009, 0.009], 7, CHROME, M.GLOSS);
  for (const z of [0.2, -0.2]) { crate(s, f, y0 + 0.012, z, 0.022, 0.03, 0.07, IRON); }
  return s;
}

/** Quads of the picture on it: the page in the window, the name below it and on both sides. */
function faces(): THREE.BufferGeometry {
  const p: number[] = [], n: number[] = [], uv: number[] = [], idx: number[] = [], cut = 1 - ART.page / ART.h;
  const quad = (c: number[][], m: number[], v0: number, v1: number) => { const k = p.length / 3; c.forEach((q) => p.push(...q)); for (let i = 0; i < 4; i++) n.push(...m); uv.push(0, v0, 1, v0, 1, v1, 0, v1); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  // From the front, looking at -x, the right hand is at -z.
  const x = 0.2 + 0.006, plate = (y: number, w: number) => (w * (1 - ART.page / ART.h) * ART.h) / ART.w / 2 + y;
  quad([[x, 0.672, 0.275], [x, 0.672, -0.275], [x, 1.055, -0.275], [x, 1.055, 0.275]], [1, 0, 0], cut, 1);
  quad([[x - 0.004, 0.45, 0.28], [x - 0.004, 0.45, -0.28], [x - 0.004, 0.625, -0.28], [x - 0.004, 0.625, 0.28]], [1, 0, 0], 0, cut);
  for (const k of [1, -1]) quad([[-0.17 * k, plate(0.78, -0.34), 0.313 * k], [0.17 * k, plate(0.78, -0.34), 0.313 * k], [0.17 * k, plate(0.78, 0.34), 0.313 * k], [-0.17 * k, plate(0.78, 0.34), 0.313 * k]], [0, 0, k], 0, cut);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

/** What all boxes show: one picture, because there is only one paper. */
export class Window {
  private e = document.createElement('canvas');
  readonly map: THREE.CanvasTexture;
  readonly material: THREE.Material;
  readonly faces = faces();
  constructor() {
    this.e.width = ART.w; this.e.height = ART.h; this.map = new THREE.CanvasTexture(this.e); this.map.anisotropy = 8;
    this.material = decalMaterial(this.map, 0.5);
    const c = this.e.getContext('2d')!, h = ART.h - ART.page;
    c.fillStyle = '#ece4d0'; c.fillRect(0, 0, ART.w, ART.page);
    c.fillStyle = '#1d1a17'; c.fillRect(0, ART.page, ART.w, h); c.fillStyle = '#f2b53a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * 0.98}px ${DISPLAY}`; c.fillText('ECHO', ART.w / 2, ART.page + h * 0.55, ART.w * 0.94);
  }
  paint(page: HTMLCanvasElement) { const c = this.e.getContext('2d')!; c.drawImage(page, 0, 0, ART.w, ART.page); this.map.needsUpdate = true; }
}

/** The paper in two hands: an open sheet with a fold in the middle, the page on the side that others see. In the frame of the figure, middle at the origin, reader at -x. */
export function spread(w: Window): THREE.Group {
  const g = new THREE.Group(), L = 0.36, H = 0.5, p: number[] = [], uv: number[] = [], idx: number[] = [], back = new Shape(), v0 = 1 - ART.page / ART.h, X = (u: number) => -0.085 * Math.abs(u) - 0.02 * u * u;
  const K = 8; for (let i = 0; i <= K; i++) { const u = 1 - (2 * i) / K; for (const v of [0, 1]) { p.push(X(u), (v - 0.5) * H, u * L); uv.push(i / K, v0 + (1 - v0) * v); } if (i < K) idx.push(i * 2, i * 2 + 2, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 1); }
  for (let i = 0; i < K; i++) { const a = 1 - (2 * i) / K, b = 1 - (2 * (i + 1)) / K; back.quad([X(b) - 0.004, -H / 2, b * L], [X(a) - 0.004, -H / 2, a * L], [X(a) - 0.004, H / 2, a * L], [X(b) - 0.004, H / 2, b * L], 0xd8d0bc); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals();
  const front = new THREE.Mesh(q, w.material); front.castShadow = true; g.add(front, solid(back)); return g;
}
