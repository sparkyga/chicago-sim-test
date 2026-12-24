import * as THREE from 'three';
import { DISPLAY } from '../../game/art';
import { LAMP_LINES, SURFACE } from './shader';
import { lambert } from '../../render/materials';
import type { Shape } from '../../world/build/shape';
import { KIND_IDS, kindOf, type KindId } from './kinds';

/** Alpha code for quads that show a piece of the shared artwork. */
export const ART = 90;
/** Same, but it glows at night. */
export const ART_LIT = 91;

/** Add this to a code for the outside of a building: the lamps inside do not reach it, even though their box does. */
export const OPEN = 128;

const W = 2048, H = 1300, TEXT = "'Overpass', 'Helvetica Neue', Arial, sans-serif";
/** Pieces of the sheet by name: x, y, width, height in pixels. */
const SLOTS: Record<string, [number, number, number, number]> = {};
KIND_IDS.forEach((id, i) => { SLOTS[id] = [(i % 6) * 341 + 2, Math.floor(i / 6) * 170 + 2, 337, 166]; });
const LONG: [string, string, string, string][] = [['zoo', 'LINCOLN PARK ZOO', '#f5efe0', '#1f3d33'], ['farm', 'FARM-IN-THE-ZOO', '#f7f1e2', '#8e2f26'], ['lionhouse', 'KOVLER LION HOUSE', '#453f36', '#b9b3a4'], ['carousel', 'ENDANGERED SPECIES CAROUSEL', '#f8ecc8', '#7c2a33'], ['seapool', 'KOVLER SEAL POOL', '#f1f4ef', '#24506a'], ['window', 'UNDERWATER WINDOW', '#f1f4ef', '#24506a'], ['dairy', 'DAIRY BARN', '#f7f1e2', '#8e2f26'], ['mainbarn', 'MAIN BARN', '#f7f1e2', '#8e2f26']];
LONG.forEach(([n], i) => { SLOTS[n] = [(i % 2) * 1024 + 4, 856 + Math.floor(i / 2) * 60, 1016, 54]; });
/** Arms of the finger posts, in two corners the rest leaves free. */
const WAYS = { lions: 'LIONS', seals: 'SEALS', giraffes: 'GIRAFFES', polar: 'POLAR BEAR', penguins: 'PENGUINS', macaques: 'MACAQUES', wolves: 'WOLVES & BEARS', apes: 'APES', flamingos: 'FLAMINGOS', camels: 'CAMELS & KANGAROOS', carousel: 'CAROUSEL', farm: 'FARM' };
export type Way = keyof typeof WAYS;
Object.keys(WAYS).forEach((n, i) => { SLOTS[`to-${n}`] = i < 9 ? [1025 + (i % 3) * 341, 684 + Math.floor(i / 3) * 56, 337, 52] : [1428, 1104 + (i - 9) * 60, 337, 52]; });
SLOTS.mosaic = [4, 1100, 384, 192];
SLOTS.frieze = [396, 1100, 1024, 96];
SLOTS.free = [396, 1204, 512, 88];

let sheet: THREE.CanvasTexture | null = null;

/** All lettering and pictures of the zoo on one sheet, so signs cost no extra draw calls. */
export function artwork(small = false) {
  if (sheet) return sheet;
  const k = small ? 0.5 : 1, e = document.createElement('canvas');
  e.width = W * k; e.height = H * k;
  const c = e.getContext('2d')!;
  const all = () => { c.setTransform(k, 0, 0, k, 0, 0); paintAll(c); };
  all();
  const t = (sheet = new THREE.CanvasTexture(e));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.flipY = false;
  t.userData.shared = true;
  // The fonts may still be on their way the first time.
  void Promise.all([`700 40px ${DISPLAY}`, `400 20px ${TEXT}`].map((f) => document.fonts.load(f))).then(() => { all(); t.needsUpdate = true; });
  return t;
}

function paintAll(c: CanvasRenderingContext2D) {
  c.fillStyle = '#1f3d33'; c.fillRect(0, 0, W, H);
  c.textBaseline = 'middle';
  for (const id of KIND_IDS) board(c, id);
  for (const [n, text, fg, bg] of LONG) {
    const [x, y, w, h] = SLOTS[n];
    c.fillStyle = bg; c.fillRect(x - 2, y - 2, w + 4, h + 4);
    c.fillStyle = fg; c.textAlign = 'center';
    let s = h * 0.9;
    c.font = `700 ${s}px ${DISPLAY}`;
    const gap = text.length > 20 ? 2 : 6;
    c.letterSpacing = `${gap}px`;
    s *= Math.min(1, (w * 0.95) / c.measureText(text).width);
    c.font = `700 ${s}px ${DISPLAY}`;
    c.fillText(text, x + w / 2 + gap / 2, y + h * 0.54);
    c.letterSpacing = '0px';
  }
  for (const [n, text] of Object.entries(WAYS)) {
    const [x, y, w, h] = SLOTS[`to-${n}`];
    c.fillStyle = '#1f3d33'; c.fillRect(x - 2, y - 2, w + 4, h + 4);
    c.fillStyle = '#f5efe0'; c.textAlign = 'center'; c.font = `700 40px ${DISPLAY}`; c.letterSpacing = '2px';
    c.font = `700 ${40 * Math.min(1, (w - 16) / c.measureText(text).width)}px ${DISPLAY}`; c.fillText(text, x + w / 2 + 1, y + h * 0.54); c.letterSpacing = '0px';
  }
  mosaic(c); frieze(c);
  const [x, y, w, h] = SLOTS.free;
  c.fillStyle = '#efe6cf'; c.fillRect(x - 2, y - 2, w + 4, h + 4);
  c.fillStyle = '#1f3d33'; c.textAlign = 'center'; c.font = `700 ${h * 0.6}px ${DISPLAY}`; c.fillText('FREE EVERY DAY', x + w / 2, y + h * 0.54);
}

/** One information board: a name and a fact. */
function board(c: CanvasRenderingContext2D, id: KindId) {
  const [x, y, w, h] = SLOTS[id], k = kindOf(id);
  c.fillStyle = '#efe8d6'; c.fillRect(x - 2, y - 2, w + 4, h + 4);
  c.fillStyle = '#1f3d33'; c.fillRect(x - 2, y - 2, w + 4, 62);
  c.fillStyle = '#c98a2e'; c.fillRect(x - 2, y + 60, w + 4, 5);
  c.textAlign = 'left'; c.fillStyle = '#f6f0df';
  let s = 42;
  c.font = `700 ${s}px ${DISPLAY}`;
  s *= Math.min(1, (w - 32) / c.measureText(k.sign).width);
  c.font = `700 ${s}px ${DISPLAY}`;
  c.fillText(k.sign, x + 16, y + 32);
  c.fillStyle = '#26332e'; c.font = `400 25px ${TEXT}`;
  let line = '', n = 0;
  for (const word of k.fact.split(' ')) {
    if (line && c.measureText(`${line} ${word}`).width > w - 32) { c.fillText(line, x + 16, y + 92 + n * 30); line = word; n++; } else line = line ? `${line} ${word}` : word;
  }
  c.fillText(line, x + 16, y + 92 + n * 30);
}

/** A striding lion in glazed brick, for the walls beside the doors. */
function mosaic(c: CanvasRenderingContext2D) {
  const [x, y, w, h] = SLOTS.mosaic;
  c.save();
  c.beginPath(); c.rect(x - 2, y - 2, w + 4, h + 4); c.clip();
  c.fillStyle = '#2c5a72'; c.fillRect(x - 2, y - 2, w + 4, h + 4);
  c.translate(x, y); c.scale(w / 384, h / 192);
  c.fillStyle = '#c9973f';
  c.beginPath(); // body from the tail to the chest
  c.moveTo(66, 74); c.bezierCurveTo(110, 58, 190, 66, 246, 62); c.lineTo(262, 124); c.bezierCurveTo(200, 134, 140, 122, 104, 126); c.bezierCurveTo(74, 122, 58, 100, 66, 74); c.fill();
  for (const [a, b, d, e] of [[70, 100, 50, 168], [96, 108, 118, 168], [224, 108, 196, 168], [246, 104, 280, 168]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(a + 34, b); c.lineTo(e === 168 ? d + 18 : d, e); c.lineTo(d - 8, e); c.fill(); c.fillRect(d - 8, e - 8, 36, 10); }
  c.lineWidth = 8; c.strokeStyle = '#c9973f'; c.beginPath(); c.moveTo(70, 82); c.bezierCurveTo(30, 90, 22, 50, 44, 30); c.stroke();
  c.fillStyle = '#7d3f22'; c.beginPath(); c.arc(44, 26, 10, 0, 7); c.fill();
  c.beginPath(); for (let i = 0; i <= 26; i++) { const a = (i / 26) * Math.PI * 2, r = i % 2 ? 52 : 43; c.lineTo(276 + Math.cos(a) * r, 66 + Math.sin(a) * r * 1.08); } c.fill();
  c.fillStyle = '#d9ab58'; c.beginPath(); c.ellipse(296, 62, 27, 23, 0.1, 0, 7); c.fill(); c.fillRect(306, 58, 32, 24);
  c.beginPath(); c.arc(280, 36, 9, 0, 7); c.fill();
  c.fillStyle = '#2a1a10'; c.beginPath(); c.arc(304, 55, 4, 0, 7); c.fill(); c.fillRect(330, 58, 9, 9); c.fillRect(312, 76, 26, 3);
  // Joints between the glazed bricks.
  c.strokeStyle = 'rgba(20,24,28,0.42)'; c.lineWidth = 1.2;
  for (let r = 0; r <= 24; r++) { c.beginPath(); c.moveTo(0, r * 8); c.lineTo(384, r * 8); c.stroke(); for (let q = 0; q < 17; q++) { const X = q * 24 + (r % 2) * 12; c.beginPath(); c.moveTo(X, r * 8); c.lineTo(X, r * 8 + 8); c.stroke(); } }
  c.strokeStyle = '#d8c394'; c.lineWidth = 9; c.strokeRect(3, 3, 378, 186);
  c.restore();
}

/** Painted board that runs around the carousel. Repeats after its width. */
function frieze(c: CanvasRenderingContext2D) {
  const [x, y, w, h] = SLOTS.frieze, n = 4;
  c.save(); c.beginPath(); c.rect(x - 2, y - 2, w + 4, h + 4); c.clip();
  c.fillStyle = '#7c2a33'; c.fillRect(x - 2, y - 2, w + 4, h + 4);
  for (let i = 0; i < n; i++) {
    const X = x + (i * w) / n, q = w / n;
    c.fillStyle = ['#2f6f73', '#3f6b3c', '#2d4f7c', '#8a5a26'][i]; c.beginPath(); c.ellipse(X + q / 2, y + h / 2, q * 0.36, h * 0.36, 0, 0, 7); c.fill();
    c.strokeStyle = '#e9c46a'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#e9c46a'; for (const d of [0.06, 0.94]) { c.beginPath(); c.arc(X + q * d, y + h / 2, 7, 0, 7); c.fill(); }
    c.fillStyle = '#f3e6c4'; // hills and a sun
    c.beginPath(); c.arc(X + q * 0.6, y + h * 0.4, h * 0.11, 0, 7); c.fill();
    c.beginPath(); c.moveTo(X + q * 0.22, y + h * 0.66); c.quadraticCurveTo(X + q * 0.36, y + h * 0.34, X + q * 0.5, y + h * 0.66); c.quadraticCurveTo(X + q * 0.62, y + h * 0.44, X + q * 0.78, y + h * 0.66); c.fill();
  }
  c.fillStyle = '#e9c46a'; c.fillRect(x - 2, y - 2, w + 4, 8); c.fillRect(x - 2, y + h - 6, w + 4, 8);
  c.restore();
}

/** Corners of a piece in texture coordinates: left, top, right, bottom. */
export function piece(name: string): [number, number, number, number] { const [x, y, w, h] = SLOTS[name]; return [x / W, y / H, (x + w) / W, (y + h) / H]; }

/** Width over height of a piece. */
export const shapeOf = (name: string) => SLOTS[name][2] / SLOTS[name][3];

/** Texture coordinates for the few quads that need them. */
export class Prints {
  private at: [number, number[]][] = [];
  /** Remember four corners, starting at the bottom left as the reader sees it, counter-clockwise. */
  add(v: number, name: string, from = 0, to = 1) { const [a, b, c, d] = piece(name), p = a + (c - a) * from, q = a + (c - a) * to; this.at.push([v, [p, d, q, d, q, b, p, b]]); }
  done(v: number) { const u = new Float32Array(v * 2); for (const [k, q] of this.at) u.set(q, k * 2); return u; }
}

let mat: THREE.Material | null = null;
/** The city's prop material, plus artwork from the sheet. */
export function zooMaterial(small = false) {
  return (mat ??= lambert({
    name: 'zoo-prop', uniforms: { uArt: { value: artwork(small) } },
    vHead: 'attribute vec4 pcol; attribute vec2 art;\nvarying vec4 vCol; varying vec3 vOP; varying vec3 vON; varying vec2 vArt;',
    vBegin: 'vCol = pcol; vOP = position; vON = normal; vArt = art;',
    fHead: `varying vec4 vCol; varying vec3 vOP; varying vec3 vON; varying vec2 vArt;\nuniform sampler2D uArt; uniform float uLeaf; uniform vec3 uLeafTint;\n${SURFACE}`,
    color: `int k = int(vCol.a * 255.0 + 0.5);
      if (k >= ${OPEN}) { k -= ${OPEN}; rm = vec4(0.0, 0.0, 0.0, 1.0); gDry = 0.0; }
      float hold = 0.9;
      vec3 c = pow(vCol.rgb, vec3(2.2));
      ${LAMP_LINES}
      else if (k == ${ART} || k == ${ART_LIT}) { c = texture(uArt, vArt).rgb; hold = 0.15; if (k == ${ART_LIT}) glow = c * (0.10 + 0.95 * uNight); }
      else if (k >= 20) surface(c, glow, k, vOP, normalize(vON), n, V, max(length(fwidth(vOP)) * 0.6, 1e-4), hold);
      diffuseColor.rgb = weathered(c, n, w, k == 9 ? 0.3 : hold);`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, 0.0) * 0.8;',
  }));
}

/** Mesh of a finished shape with the zoo's material. */
export function zooMesh(S: Shape, prints: Prints, small = false) {
  const n = S.v, s = S.done(), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(s.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(s.nrm, 4, true));
  g.setAttribute('pcol', new THREE.BufferAttribute(s.col, 4, true));
  g.setAttribute('art', new THREE.BufferAttribute(prints.done(n), 2));
  g.setIndex(new THREE.BufferAttribute(s.idx, 1));
  const m = new THREE.Mesh(g, zooMaterial(small));
  m.castShadow = m.receiveShadow = true;
  return m;
}
