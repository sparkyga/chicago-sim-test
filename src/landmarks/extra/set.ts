import * as THREE from 'three';
import { M, paint, solid } from '../../game/art';
import { decalMaterial } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { BOARDS, CROSSES, FRONTS, MIDDLE } from './plan';

type C = CanvasRenderingContext2D;
const PX = 100, PINE = 0xc49a62, OLD = 0x8a6a44;
const rnd = (n: number) => { const q = Math.sin(n * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q); };

/** Outline of somebody with their arms up, their legs apart and a flat hat on, 1 unit tall, feet at 0. Only the right half; the other one is the same. */
const HALF: [number, number][] = [[0, 0.44], [0.07, 0.3], [0.11, 0.05], [0.09, 0], [0.24, 0], [0.235, 0.05], [0.2, 0.3], [0.15, 0.5], [0.145, 0.62], [0.2, 0.7], [0.3, 0.83], [0.335, 0.95], [0.32, 1.0], [0.37, 1.0], [0.41, 0.96], [0.37, 0.82], [0.27, 0.68], [0.17, 0.79], [0.06, 0.825], [0.075, 0.87], [0.17, 0.915], [0.17, 0.935], [0.085, 0.935], [0.08, 1.0], [0, 1.0]];
/** Draws it as a path, `h` tall with its feet at x, y (down the canvas), torn a little at the edges. */
export function outline(c: C, x: number, y: number, h: number, seed = 1) {
  c.beginPath();
  const pts = [...HALF.map(([u, v]) => [u, v]), ...[...HALF].reverse().map(([u, v]) => [-u, v])];
  let first = true, k = 0;
  for (let i = 0; i < pts.length; i++) { const [a, b] = [pts[i], pts[(i + 1) % pts.length]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.035)); for (let j = 0; j < n; j++) { const f = j / n, e = j ? 0.011 : 0, u = a[0] + (b[0] - a[0]) * f + (rnd(seed + k++) - 0.5) * e, v = a[1] + (b[1] - a[1]) * f + (rnd(seed + k++) - 0.5) * e; if (first) c.moveTo(x + u * h, y - v * h); else c.lineTo(x + u * h, y - v * h); first = false; } }
  c.closePath();
}

const word = (c: C, s: string, x: number, y: number, w: number, px: number, fill: string) => { c.font = `900 ${px}px Georgia, 'Times New Roman', serif`; const m = c.measureText(s).width || 1; c.save(); c.translate(x, y); c.scale(Math.min(1, w / m), 1); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(s, 0, 0); c.restore(); };
/** A sash window, painted, with the light from the left painted on as well. */
function sash(c: C, x: number, y: number, w: number, h: number, blind = 0.4) {
  c.fillStyle = 'rgba(30,20,14,0.45)'; c.fillRect(x - 4, y + 4, w + 22, h + 14); c.fillStyle = '#efe6cf'; c.fillRect(x - 12, y - 16, w + 24, h + 28); c.fillStyle = '#3a2f28'; c.fillRect(x, y, w, h); c.fillStyle = '#857a66'; c.fillRect(x, y, w, h * blind); c.fillStyle = 'rgba(255,250,235,0.16)'; c.fillRect(x + w * 0.62, y, w * 0.2, h); c.strokeStyle = '#efe6cf'; c.lineWidth = 7; c.strokeRect(x, y, w, h); c.beginPath(); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.stroke();
  c.fillStyle = '#d8cba8'; c.fillRect(x - 18, y + h + 10, w + 36, 12); c.strokeStyle = 'rgba(40,28,20,0.7)'; c.lineWidth = 2.5; c.strokeRect(x - 12, y - 16, w + 24, h + 28);
}
const bricks = (c: C, w: number, h: number, base: string, dark: string) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let r = 0; r * 13 < h; r++) for (let k = -1; k * 34 < w; k++) { const q = rnd(r * 57 + k); c.fillStyle = q < 0.3 ? dark : 'rgba(255,240,215,0.07)'; c.globalAlpha = q < 0.3 ? 0.3 : 1; c.fillRect(k * 34 + (r % 2) * 17 + 1, r * 13 + 1, 31, 10); c.globalAlpha = 1; } };
const clap = (c: C, w: number, h: number, base: string) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 17) { c.fillStyle = 'rgba(40,30,20,0.32)'; c.fillRect(0, y, w, 3); c.fillStyle = 'rgba(255,255,240,0.25)'; c.fillRect(0, y + 3, w, 2); } };
const cornice = (c: C, w: number, y: number, h: number, col: string) => { c.fillStyle = 'rgba(30,20,14,0.5)'; c.fillRect(0, y + h, w, 12); c.fillStyle = col; c.fillRect(0, y, w, h); c.strokeStyle = 'rgba(40,28,20,0.7)'; c.lineWidth = 3; c.strokeRect(-4, y, w + 8, h); for (let x = 12; x < w; x += 34) { c.fillStyle = 'rgba(40,28,20,0.35)'; c.fillRect(x, y + h * 0.45, 14, h * 0.55); } };
function door(c: C, x: number, floor: number, w: number, h: number, col: string) { c.fillStyle = '#efe6cf'; c.fillRect(x - 12, floor - h - 14, w + 24, h + 14); c.fillStyle = col; c.fillRect(x, floor - h, w, h); c.strokeStyle = 'rgba(20,14,10,0.7)'; c.lineWidth = 3; c.strokeRect(x, floor - h, w, h); for (const [a, b, d, e] of [[0.14, 0.08, 0.72, 0.4], [0.14, 0.56, 0.32, 0.36], [0.54, 0.56, 0.32, 0.36]]) c.strokeRect(x + w * a, floor - h + h * b, w * d, h * e); c.fillStyle = '#f2e3a8'; c.beginPath(); c.arc(x + w * 0.88, floor - h * 0.47, 5, 0, 7); c.fill(); }

/** The painted side of the middle house, w by h points. */
function rooming(c: C, w: number, h: number) {
  clap(c, w, h, '#b9a98c'); cornice(c, w, 0, 62, '#efe6cf'); word(c, 'ROOMS', w * 0.27, 122, 190, 58, '#2a211b'); c.fillStyle = '#d8cba8'; c.fillRect(0, h * 0.545, w, 16); c.fillStyle = 'rgba(40,28,20,0.4)'; c.fillRect(0, h * 0.545 + 16, w, 5);
  sash(c, 34, h * 0.28, 86, 128, 0.7); sash(c, 162, h * 0.28, 86, 128, 0.25);
  door(c, 76, h, 100, 214, '#5a3b2c'); sash(c, 250, h - 212, 92, 122, 0.5); sash(c, 396, h - 212, 92, 122, 0.85); c.fillStyle = '#6a5a48'; c.fillRect(0, h - 10, w, 10);
  // Where the frame of the open window goes, and a box with a flower pot below it.
  const a = MIDDLE.attic, x0 = (a.z - a.half + MIDDLE.w / 2) * PX, y0 = h - a.hi * PX; c.fillStyle = '#efe6cf'; c.fillRect(x0 - 16, y0 - 22, a.half * 2 * PX + 32, (a.hi - a.lo) * PX + 38); c.strokeStyle = 'rgba(40,28,20,0.8)'; c.lineWidth = 3; c.strokeRect(x0 - 16, y0 - 22, a.half * 2 * PX + 32, (a.hi - a.lo) * PX + 38);
}
/** And its back: canvas over a frame, and what somebody wrote on it. */
function rear(c: C, w: number, h: number) { c.fillStyle = '#cdbb94'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${rnd(i) < 0.5 ? '90,70,44' : '240,228,196'},0.12)`; c.fillRect(rnd(i + 3) * w, rnd(i + 5) * h, 3 + rnd(i) * 60, 2); } c.save(); c.translate(w * 0.42, h * 0.8); c.rotate(-0.06); word(c, 'THIS SIDE', 0, -26, 200, 44, '#54402a'); word(c, 'NOT IN PICTURE', 0, 20, 260, 34, '#54402a'); c.restore(); }
function hats(c: C, w: number, h: number) { bricks(c, w, h, '#9a5f49', '#5f3527'); cornice(c, w, 0, 54, '#d9c7a0'); for (const x of [0.1, 0.42, 0.74]) sash(c, w * x, h * 0.2, 88, 132, 0.45); c.fillStyle = '#2d3b34'; c.fillRect(0, h * 0.5, w, 58); word(c, 'HATS', w / 2, h * 0.5 + 31, w * 0.7, 54, '#f2e3b4'); c.fillStyle = '#3a2f28'; c.fillRect(26, h - 230, w - 190, 176); c.strokeStyle = '#efe6cf'; c.lineWidth = 9; c.strokeRect(26, h - 230, w - 190, 176); for (let i = 0; i < 4; i++) { const x = 72 + i * 72, y = h - 96; c.fillStyle = ['#efe0b0', '#1b1714', '#c9b27a', '#1b1714'][i]; c.fillRect(x - 28, y, 56, 6); c.fillRect(x - 17, y - (i % 2 ? 30 : 18), 34, i % 2 ? 30 : 18); c.fillStyle = '#7a6a55'; c.fillRect(x - 3, y + 6, 6, 36); } door(c, w - 132, h, 104, 214, '#2d3b34'); }
function tools(c: C, w: number, h: number) { bricks(c, w, h, '#8a7c6c', '#51463b'); cornice(c, w, 0, 54, '#d9c7a0'); for (const x of [0.08, 0.4, 0.72]) sash(c, w * x, h * 0.2, 88, 132, 0.3); c.fillStyle = '#efe6cf'; c.fillRect(0, h * 0.5, w, 58); word(c, 'PLANKS & PIANOS', w / 2, h * 0.5 + 31, w * 0.88, 46, '#2a211b'); door(c, 40, h, 104, 214, '#6a4a2c'); c.fillStyle = '#3a2f28'; c.fillRect(176, h - 230, w - 204, 176); c.strokeStyle = '#efe6cf'; c.lineWidth = 9; c.strokeRect(176, h - 230, w - 204, 176); for (let i = 0; i < 5; i++) { c.fillStyle = '#c9a56a'; c.save(); c.translate(210 + i * 50, h - 58); c.rotate(0.12); c.fillRect(0, -150, 14, 150); c.restore(); } }

/** One painted sheet, both sides, hinged at the boards. `at` is its middle across the picture. */
function sheet(at: number, w: number, h: number, front: (c: C, w: number, h: number) => void) {
  const W = Math.round(w * PX), H = Math.round(h * PX), hinge = new THREE.Group(), face = paint(W, H, front), back = paint(W, H, rear), S = new Shape(); hinge.position.set(FRONTS, 0, at);
  const mat = (t: THREE.Texture) => { const m = decalMaterial(t); m.alphaTest = 0.5; m.userData.own = true; return m; }, plane = (t: THREE.Texture, turn: number, x: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(t)); m.rotation.y = turn; m.position.set(x, h / 2, 0); m.castShadow = m.receiveShadow = true; hinge.add(m); return m; };
  plane(face, -Math.PI / 2, -0.02); plane(back, Math.PI / 2, 0.02);
  // Timber behind it: a frame, and rails where nobody will come through.
  for (const z of [-w / 2 + 0.05, w / 2 - 0.05]) S.box(0.06, h / 2, z, 0.07, h, 0.09, PINE); for (const y of [0.05, 1.25, 2.55, h - 0.05]) S.box(0.06, y, 0, 0.07, 0.09, w - 0.1, PINE);
  const frame = solid(S); hinge.add(frame);
  return { hinge, face, back, W, H, front };
}

export interface Set3 {
  root: THREE.Group;
  /** The middle front, which turns about its foot: `rotation.z` from 0, standing, to a quarter turn, lying on the boards toward the camera. */
  hinge: THREE.Group;
  /** Props of the middle front that hold it up, gone once it falls. */
  props: THREE.Object3D;
  /** Paint the middle front new, with the outline of somebody who stood at z, or whole. */
  hole: (z: number | null) => void;
  dispose: () => void;
}
/** Everything that stands on the boards at Byron and Western. */
export function buildSet(): Set3 {
  const root = new THREE.Group(), S = new Shape(), { x0, x1, z0, z1 } = BOARDS;
  // Boards, a few centimetres above the lot, on joists.
  S.box((x0 + x1) / 2, -0.06, (z0 + z1) / 2, x1 - x0, 0.12, z1 - z0, 0xb89a6c, M.PLANKS); for (const x of [x0 + 0.1, x1 - 0.1]) S.box(x, -0.22, (z0 + z1) / 2, 0.12, 0.3, z1 - z0, OLD);
  const left = sheet(-MIDDLE.w / 2 - 2.3, 4.5, 6.1, hats), mid = sheet(0, MIDDLE.w, MIDDLE.h, rooming), right = sheet(MIDDLE.w / 2 + 2.3, 4.5, 6.4, tools);
  root.add(left.hinge, mid.hinge, right.hinge);
  const brace = (T: Shape, z: number, h: number) => { T.beam([FRONTS + 0.1, h, z], [FRONTS + 1.7, 0.04, z], 0.08, PINE); T.beam([FRONTS + 0.1, h * 0.45, z], [FRONTS + 1.1, 0.7, z], 0.06, PINE); T.box(FRONTS + 1.66, 0.06, z, 0.4, 0.12, 0.3, 0x6f6a62, M.CONCRETE); };
  for (const z of [-6.6, -4.4, -3.0, 3.0, 4.4, 6.6]) brace(S, z, 4.4);
  const P = new Shape(); for (const z of [-1.9, 1.9]) brace(P, z, 3.4); const props = solid(P);
  const cross = (z: number, k: number) => { for (const s of [1, -1]) { const a = (Math.PI / 4) * s, c = Math.cos(a), t = Math.sin(a), l = 0.2 * k, w = 0.035; S.quad([-c * l + t * w, 0.006, z - t * l - c * w], [-c * l - t * w, 0.006, z - t * l + c * w], [c * l - t * w, 0.006, z + t * l + c * w], [c * l + t * w, 0.006, z + t * l - c * w], 0xf7f4ea, 0, true); } };
  for (const z of CROSSES) cross(z, 1);
  root.add(solid(S), props);
  const punch = (s: typeof mid, z: number | null, flip: boolean) => {
    const c = (s.face.image as HTMLCanvasElement).getContext('2d')!, b = (s.back.image as HTMLCanvasElement).getContext('2d')!, a = MIDDLE.attic;
    for (const [q, turned] of [[c, false], [b, true]] as const) {
      q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, s.W, s.H); (turned ? rear : s.front)(q, s.W, s.H);
      const X = (u: number) => (turned ? s.W / 2 - u * PX : s.W / 2 + u * PX); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.fillRect(Math.min(X(a.z - a.half), X(a.z + a.half)), s.H - a.hi * PX, a.half * 2 * PX, (a.hi - a.lo) * PX);
      if (z !== null) { outline(q, X(z), s.H - (FRONTS - 0.05) * PX, 1.92 * PX, 3); q.fill(); }
      q.globalCompositeOperation = 'source-over';
    }
    s.face.needsUpdate = s.back.needsUpdate = true; void flip;
  };
  punch(mid, null, false);
  return { root, hinge: mid.hinge, props, hole: (z) => punch(mid, z, false), dispose: () => { for (const s of [left, mid, right]) { s.face.dispose(); s.back.dispose(); } root.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); const m = o.material as THREE.Material; if (m.userData.own) m.dispose(); } }); root.removeFromParent(); } };
}

/** Five metres of pine. */
export const PLANK = 4.6;
export function plank() { const S = new Shape(); S.box(0, 0, 0, PLANK, 0.2, 0.05, 0xfbeccb); for (const y of [0.102, -0.102]) S.box(0, y, 0, PLANK, 0.008, 0.054, 0x6a5232); for (const [x, y] of [[-1.7, 0.03], [-0.6, -0.04], [0.9, 0.045], [1.8, -0.03]]) S.box(x, y, 0, 0.09, 0.03, 0.054, 0xb08a58); const o = solid(S); return o; }
export function crate() { const S = new Shape(); S.box(0, 0.22, 0, 0.5, 0.44, 0.6, 0xb58c56, M.BOARDS); for (const y of [0.06, 0.38]) S.box(-0.255, y, 0, 0.02, 0.07, 0.62, 0x8f6a3c); return solid(S); }
/** A geranium. It has waited for this all day. */
export function pot() { const S = new Shape(); S.tube([[0, 0, 0], [0, 0.16, 0]], [0.075, 0.11], 12, 0xb4603c); S.tube([[0, 0.14, 0], [0, 0.185, 0]], [0.122, 0.122], 12, 0xc06c46); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.07 + 0.05 * rnd(i); S.tube([[0, 0.17, 0], [Math.cos(a) * r * 0.5, 0.27, Math.sin(a) * r * 0.5], [Math.cos(a) * r, 0.33 + 0.08 * rnd(i + 4), Math.sin(a) * r]], [0.007, 0.006, 0.004], 4, 0x4a6a36); S.ball(Math.cos(a) * r, 0.36 + 0.08 * rnd(i + 4), Math.sin(a) * r, 0.045, 0.036, 0.045, 7, i % 2 ? 0xf2efe6 : 0xe8d8d0); S.ball(Math.cos(a + 1) * r * 1.2, 0.23, Math.sin(a + 1) * r * 1.2, 0.045, 0.012, 0.04, 6, 0x5a7a40); } return solid(S); }
export function sandwich() { const S = new Shape(); S.box(0, -0.09, 0, 0.12, 0.02, 0.1, 0xe8cf9c); S.box(0, -0.075, 0, 0.13, 0.012, 0.11, 0x6a8a48); S.box(0, -0.058, 0, 0.12, 0.022, 0.1, 0xe8cf9c); return solid(S); }
