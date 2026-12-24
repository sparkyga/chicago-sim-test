import * as THREE from 'three';
import { DISPLAY } from '../../game/art';
import { lambert } from '../../render/materials';
import { RANKS } from './orders';
import { H, W } from './plan';

type C2 = CanvasRenderingContext2D;
/** Pictures on the sheet: 52 faces, then these. */
export const BACK = 52, AGAIN = 53;
const COLS = 9, CW = 113, CH = 158, RED = '#c8202c', BLACK = '#17181c', PAPER = '#faf6ea', GOLD = '#e2a32c', BLUE = '#27508f';

/** Heart, spade, diamond or club around the origin, about `s` high. */
export function pip(c: C2, suit: number, x: number, y: number, s: number) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = suit === 1 || suit === 2 ? RED : BLACK; c.beginPath();
  const heart = () => { c.moveTo(0, 0.5); c.bezierCurveTo(-0.14, 0.26, -0.5, 0.1, -0.5, -0.18); c.bezierCurveTo(-0.5, -0.42, -0.34, -0.5, -0.24, -0.5); c.bezierCurveTo(-0.1, -0.5, -0.02, -0.4, 0, -0.28); c.bezierCurveTo(0.02, -0.4, 0.1, -0.5, 0.24, -0.5); c.bezierCurveTo(0.34, -0.5, 0.5, -0.42, 0.5, -0.18); c.bezierCurveTo(0.5, 0.1, 0.14, 0.26, 0, 0.5); };
  const foot = () => { c.moveTo(-0.06, 0.1); c.quadraticCurveTo(-0.04, 0.42, -0.22, 0.5); c.lineTo(0.22, 0.5); c.quadraticCurveTo(0.04, 0.42, 0.06, 0.1); };
  if (suit === 1) heart();
  if (suit === 0) { c.save(); c.scale(0.96, -0.84); c.translate(0, 0.1); heart(); c.restore(); foot(); }
  if (suit === 2) { c.moveTo(0, -0.54); c.quadraticCurveTo(0.14, -0.2, 0.38, 0); c.quadraticCurveTo(0.14, 0.2, 0, 0.54); c.quadraticCurveTo(-0.14, 0.2, -0.38, 0); c.quadraticCurveTo(-0.14, -0.2, 0, -0.54); }
  if (suit === 3) { for (const [u, v] of [[0, -0.25], [-0.25, 0.1], [0.25, 0.1]]) { c.moveTo(u + 0.245, v); c.arc(u, v, 0.245, 0, 7); } c.rect(-0.1, -0.12, 0.2, 0.26); foot(); }
  c.fill(); c.restore();
}

/** Head and shoulders of a jack, a queen or a king, in a box of 1 by 1.2 with its foot at the origin. */
function person(c: C2, rank: number, suit: number, x: number, y: number, s: number) {
  const red = suit === 1 || suit === 2, a = red ? RED : BLUE, b = red ? BLUE : RED, skin = '#f2cfa8', hair = rank === 12 ? '#8a6a4a' : rank === 11 ? (red ? '#c8752a' : '#3b2a22') : '#d9a541';
  const path = (f: string, p: () => void) => { c.fillStyle = f; c.beginPath(); p(); c.fill(); };
  c.save(); c.translate(x, y); c.scale(s, s);
  path(a, () => { c.moveTo(-0.5, 0); c.quadraticCurveTo(-0.5, -0.36, -0.16, -0.4); c.lineTo(0.16, -0.4); c.quadraticCurveTo(0.5, -0.36, 0.5, 0); });
  path(GOLD, () => { c.moveTo(-0.2, -0.41); c.lineTo(0, -0.02); c.lineTo(0.2, -0.41); }); path(b, () => { c.moveTo(-0.12, -0.41); c.lineTo(0, -0.17); c.lineTo(0.12, -0.41); });
  if (rank === 11) path(hair, () => { c.ellipse(0, -0.6, 0.27, 0.31, 0, 0, 7); }); if (rank === 10) path(hair, () => { c.ellipse(0, -0.58, 0.25, 0.22, 0, 0, 7); });
  path(skin, () => { c.ellipse(0, -0.62, 0.185, 0.225, 0, 0, 7); });
  if (rank === 12) { path(hair, () => { c.moveTo(-0.19, -0.6); c.quadraticCurveTo(-0.2, -0.3, 0, -0.24); c.quadraticCurveTo(0.2, -0.3, 0.19, -0.6); c.quadraticCurveTo(0.1, -0.52, 0, -0.54); c.quadraticCurveTo(-0.1, -0.52, -0.19, -0.6); }); path(GOLD, () => { c.moveTo(-0.21, -0.76); c.lineTo(-0.27, -1.08); c.lineTo(-0.12, -0.93); c.lineTo(0, -1.14); c.lineTo(0.12, -0.93); c.lineTo(0.27, -1.08); c.lineTo(0.21, -0.76); }); }
  if (rank === 11) { path(hair, () => { c.ellipse(0, -0.79, 0.19, 0.09, 0, 0, 7); }); path(GOLD, () => { c.moveTo(-0.17, -0.82); c.lineTo(-0.2, -0.98); c.lineTo(-0.08, -0.9); c.lineTo(0, -1.02); c.lineTo(0.08, -0.9); c.lineTo(0.2, -0.98); c.lineTo(0.17, -0.82); }); path(RED, () => { c.arc(0, -0.49, 0.035, 0, 7); }); }
  if (rank === 10) { path(b, () => { c.moveTo(-0.27, -0.74); c.quadraticCurveTo(-0.24, -1.0, 0.04, -0.98); c.quadraticCurveTo(0.3, -0.98, 0.25, -0.74); }); c.strokeStyle = GOLD; c.lineWidth = 0.06; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.12, -0.82); c.quadraticCurveTo(0.3, -1.0, 0.42, -1.12); c.stroke(); }
  c.fillStyle = '#2a2220'; for (const e of [-0.07, 0.07]) { c.beginPath(); c.arc(e, -0.64, 0.025, 0, 7); c.fill(); }
  c.restore();
}

function front(c: C2, n: number) {
  const suit = Math.floor(n / 13), rank = n % 13, red = suit === 1 || suit === 2, r = RANKS[rank];
  c.fillStyle = PAPER; c.fillRect(-2, -2, CW + 4, CH + 4);
  // The value stands in the corner, as high as it gets, and one figure fills the rest.
  c.fillStyle = red ? RED : BLACK; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `800 82px ${DISPLAY}`;
  const w = c.measureText(r).width, k = Math.min(1.16, 62 / w); c.save(); c.translate(8, 68); c.scale(k, 1); c.fillText(r, 0, 0); c.restore();
  if (rank === 0) pip(c, suit, 66, 108, 78); else if (rank < 10) pip(c, suit, 72, 111, 64); else { person(c, rank, suit, 71, CH - 8, 70); pip(c, suit, 23, 92, 27); }
}
function back(c: C2) {
  c.fillStyle = PAPER; c.fillRect(-2, -2, CW + 4, CH + 4); c.fillStyle = '#9b2a2c'; c.fillRect(8, 8, CW - 16, CH - 16);
  c.save(); c.beginPath(); c.rect(12, 12, CW - 24, CH - 24); c.clip(); c.strokeStyle = 'rgba(250,240,222,0.62)'; c.lineWidth = 1.5;
  for (let i = -CH; i < CW + CH; i += 9) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + CH, CH); c.moveTo(i + CH, 0); c.lineTo(i, CH); c.stroke(); } c.restore();
  c.fillStyle = PAPER; c.beginPath(); c.arc(CW / 2, CH / 2, 22, 0, 7); c.fill(); c.fillStyle = '#9b2a2c'; c.beginPath(); c.arc(CW / 2, CH / 2, 18.5, 0, 7); c.fill();
  c.fillStyle = PAPER; c.font = `700 25px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', CW / 2, CH / 2 + 1);
}
/** Somebody wrote this on the back, a long time ago. */
function again(c: C2) {
  back(c); c.fillStyle = '#f0e6cc'; c.fillRect(14, 45, CW - 28, 68); c.fillStyle = 'rgba(140,96,40,0.18)'; c.beginPath(); c.ellipse(72, 92, 30, 20, 0.4, 0, 7); c.fill();
  c.save(); c.translate(CW / 2, CH / 2); c.rotate(-0.045); c.fillStyle = '#35324a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `italic 700 23px Georgia, serif`; c.fillText('COUNT', -1, -13); c.fillText('AGAIN', 2, 13); c.restore();
}
/** One picture of the sheet, for whoever wants a card somewhere else, 113 by 158. */
export function face(c: C2, n: number) { if (n < 52) front(c, n); else if (n === BACK) back(c); else again(c); }

let sheet: THREE.CanvasTexture | null = null;
/** All faces on one sheet: 1024 on a phone, 2048 elsewhere. Kept once it is drawn. */
export function faces(fine: boolean) {
  if (sheet) return sheet;
  const k = fine ? 2 : 1, e = document.createElement('canvas'); e.width = e.height = 1024 * k; const c = e.getContext('2d')!;
  c.scale(k, k); c.fillStyle = PAPER; c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 54; i++) { c.save(); c.translate(3 + (i % COLS) * CW, 3 + Math.floor(i / COLS) * CH); c.beginPath(); c.rect(0, 0, CW, CH); c.clip(); face(c, i); c.restore(); }
  sheet = new THREE.CanvasTexture(e); sheet.colorSpace = THREE.SRGBColorSpace; sheet.anisotropy = 8; return sheet;
}
const cell = (n: number): [number, number] => [(3 + (n % COLS) * CW) / 1024, 1 - (3 + (Math.floor(n / COLS) + 1) * CH) / 1024];

/** The outline has round corners, and rows close enough to bend. */
function leaf() {
  const r = 0.0042, ys = [0, 0.29 * r, r, H * 0.22, H * 0.4, H * 0.6, H * 0.78, H - r, H - 0.29 * r, H], half = [W / 2 - r, W / 2 - r * 0.29, ...Array(6).fill(W / 2), W / 2 - r * 0.29, W / 2 - r], xs = [-1, -0.34, 0.34, 1], pos: number[] = [], uv: number[] = [], idx: number[] = [];
  ys.forEach((y, j) => { for (const s of xs) { const x = half[j] * s; pos.push(x, y - H / 2, 0); uv.push(x / W + 0.5, y / H); } if (j) for (let i = 1; i < 4; i++) { const o = j * 4 + i, u = o - 4; idx.push(u - 1, u, o, u - 1, o, o - 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}

/** What is known about one card: place, turn, how it bends, and what lies under it. Local axes: x to the right of the face, y up the face, z out of it. */
export interface Leaf { p: THREE.Vector3; q: THREE.Quaternion; /** Which face, and which back. */ face: number; back: number; /** Curl along its length and across, in 1/m: positive bends the ends toward the face. */ curl: number; roll: number; /** Height of what is under it, for its shadow. */ under: number; on: boolean; /** Bigger than it is. */ size: number }
export const blank = (face = 0): Leaf => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), face, back: BACK, curl: 0, roll: 0, under: 0, on: false, size: 1 });

const BEND = `vec3 bow(vec3 p) { p.z += 0.5 * (curl.x * p.y * p.y + curl.y * p.x * p.x); return p; }`;
/** Many cards in one draw call, and their shadows in another. */
export class Cards {
  readonly mesh: THREE.InstancedMesh; readonly shade: THREE.InstancedMesh;
  readonly all: Leaf[];
  private cells: THREE.InstancedBufferAttribute; private bends: THREE.InstancedBufferAttribute; private lies: THREE.InstancedBufferAttribute;
  private m = new THREE.Matrix4(); private s = new THREE.Vector3();

  constructor(readonly max: number, map: THREE.Texture) {
    this.all = Array.from({ length: max }, () => blank());
    const g = leaf(), G = new THREE.PlaneGeometry(1, 1), inst = (n: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); a.setUsage(THREE.DynamicDrawUsage); return a; };
    this.cells = inst(4); this.bends = inst(2); this.lies = inst(2); g.setAttribute('cell', this.cells); g.setAttribute('curl', this.bends); G.setAttribute('lies', this.lies);
    // Matt on both sides. Faces keep a little light of their own, so that they can be read in every room.
    const mat = lambert({ name: 'playing-card', uniforms: { uFaces: { value: map } },
      vHead: `attribute vec4 cell;\nattribute vec2 curl;\nvarying vec2 vA;\nvarying vec2 vB;\n${BEND}`,
      vNormal: 'vec3 objectNormal = normalize(vec3(-curl.y * position.x, -curl.x * position.y, 1.0));',
      vBegin: `transformed = bow(position); vec2 size = vec2(${CW / 1024}, ${CH / 1024}); vA = cell.xy + uv * size; vB = cell.zw + vec2(1.0 - uv.x, uv.y) * size;`,
      fHead: 'uniform sampler2D uFaces;\nvarying vec2 vA;\nvarying vec2 vB;',
      color: 'vec3 c = texture2D(uFaces, gl_FrontFacing ? vA : vB).rgb; diffuseColor.rgb = c; glow = c * 0.05;',
    }, { side: THREE.DoubleSide });
    mat.userData.own = true;
    // A soft dark patch straight below, wider and paler the higher the card.
    const dark = lambert({ name: 'card-shade', vHead: 'attribute vec2 lies;\nvarying vec3 vQ;',
      vBegin: `vec4 q0 = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float up = max(0.0, q0.y - lies.x), soft = 1.12 + up * 5.0; vQ = vec3(position.xy * 2.0, lies.y * exp(-up * 9.0) / (0.5 + 0.5 * soft));
        q0 = instanceMatrix * vec4(position.xy * vec2(${W}, ${H}) * soft, 0.0, 1.0);`,
      fHead: 'varying vec3 vQ;', color: 'vec2 e = smoothstep(vec2(1.0), vec2(0.62), abs(vQ.xy)); diffuseColor = vec4(0.0, 0.0, 0.0, 0.5 * vQ.z * e.x * e.y);', glow: 'totalEmissiveRadiance = vec3(0.0);',
    }, { transparent: true, depthWrite: false });
    const was = dark.onBeforeCompile; dark.onBeforeCompile = (s, r) => { was.call(dark, s, r); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix * vec4(q0.x, lies.x + 0.0005, q0.z, 1.0); gl_Position = projectionMatrix * mvPosition;'); };
    dark.userData.own = true;
    this.mesh = new THREE.InstancedMesh(g, mat, max); this.shade = new THREE.InstancedMesh(G, dark, max); this.shade.instanceMatrix = this.mesh.instanceMatrix;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.mesh.frustumCulled = this.shade.frustumCulled = false; this.shade.renderOrder = 1; this.mesh.name = 'cards'; this.shade.name = 'cards-shade';
  }

  /** Once a frame, after the cards have been moved. */
  send() {
    const { m, s } = this; let n = 0;
    for (const l of this.all) {
      if (!l.on) continue;
      m.compose(l.p, l.q, s.setScalar(l.size)); this.mesh.setMatrixAt(n, m);
      const a = cell(l.face), b = cell(l.back); this.cells.setXYZW(n, a[0], a[1], b[0], b[1]); this.bends.setXY(n, l.curl, l.roll); this.lies.setXY(n, l.under, l.under > -90 ? 1 : 0); n++;
    }
    this.mesh.count = this.shade.count = n; this.mesh.visible = this.shade.visible = n > 0;
    if (n) for (const a of [this.mesh.instanceMatrix, this.cells, this.bends, this.lies]) a.needsUpdate = true;
  }
}
