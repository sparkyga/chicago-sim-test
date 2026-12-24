import * as THREE from 'three';
import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import type { Kit, Place } from '../exteriors/kit';

const { sin, cos } = Math;
/** Half as wide as both leaves, as high as the square part, and how far the leaf stands out from the wall behind it. */
const R = 0.98, H = 1.75, OUT = 0.42;
/** The northern leaf, for whoever opens it. */
export const leaf = { mesh: null as THREE.Mesh | null, turn: 0, open: 0, /** Height of the threshold. */ y: 0, set(k: number) { this.open = k; if (this.mesh) this.mesh.rotation.y = this.turn - 1.85 * k; } };

/** What one sees through it: the foot of a winding stair, two weights on their ropes, a shelf and a lamp. */
function inside(c: CanvasRenderingContext2D, W: number, H1: number) {
  const g = c.createRadialGradient(W * 0.34, H1 * 0.27, 0, W * 0.34, H1 * 0.27, H1 * 0.9); g.addColorStop(0, '#ffe2a4'); g.addColorStop(0.22, '#e8b466'); g.addColorStop(0.65, '#96602f'); g.addColorStop(1, '#4a2c18');
  c.fillStyle = g; c.fillRect(0, 0, W, H1);
  c.strokeStyle = 'rgba(70,38,18,0.42)'; c.lineWidth = W * 0.008; for (let j = 0; j < 22; j++) { const y = (j / 22) * H1; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let i = 0; i < 5; i++) { const x = ((i + (j % 2) * 0.5) / 4.5) * W; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + H1 / 22); c.stroke(); } }
  c.fillStyle = '#6b4a2e'; c.fillRect(0, H1 * 0.93, W, H1 * 0.07);
  // The stair winds up out of the picture round its iron post.
  c.fillStyle = '#1d1712'; c.fillRect(W * 0.70, 0, W * 0.035, H1 * 0.94);
  for (let i = 0; i < 9; i++) { const y = H1 * (0.90 - i * 0.105), a = i * 0.72 - 0.5, l = cos(a) * W * 0.30, d = sin(a) * H1 * 0.022; c.fillStyle = i % 2 ? '#2a211a' : '#362b21'; c.beginPath(); c.moveTo(W * 0.717, y); c.lineTo(W * 0.717 + l, y + d); c.lineTo(W * 0.717 + l, y + d + H1 * 0.02); c.lineTo(W * 0.717, y + H1 * 0.016); c.fill(); c.fillRect(W * 0.717 + l - W * 0.006, y + d - H1 * 0.1, W * 0.012, H1 * 0.1); }
  // Two weights, one of them nearly down.
  for (const [x, y] of [[0.12, 0.62], [0.24, 0.40]]) { c.strokeStyle = '#2b1d12'; c.lineWidth = W * 0.012; c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * x, H1 * y); c.stroke(); c.fillStyle = '#3a322c'; c.fillRect(W * (x - 0.045), H1 * y, W * 0.09, H1 * 0.17); c.fillStyle = 'rgba(255,220,150,0.35)'; c.fillRect(W * (x + 0.015), H1 * y, W * 0.02, H1 * 0.17); }
  c.fillStyle = '#4a2f1a'; c.fillRect(W * 0.34, H1 * 0.60, W * 0.28, H1 * 0.016); for (const [x, w, h] of [[0.36, 0.05, 0.05], [0.44, 0.07, 0.035], [0.54, 0.045, 0.06]]) { c.fillStyle = '#7d5b22'; c.fillRect(W * x, H1 * (0.60 - h), W * w, H1 * h); }
  c.fillStyle = '#2b1d12'; c.fillRect(W * 0.336, 0, W * 0.008, H1 * 0.22); c.fillStyle = '#fff3cf'; c.beginPath(); c.ellipse(W * 0.34, H1 * 0.255, W * 0.05, H1 * 0.034, 0, 0, 7); c.fill();
  // Boards glow at night where their picture is thinner.
  c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.38; c.fillRect(0, 0, W, H1); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
}

/** The doorway at the foot of the tower, in the frame of its wall: x out of it, z to the north. Its northern half opens. `x`, `z` and `a` are the frame's own place in `p`. */
export function doorway(k: Kit, p: Place, x: number, z: number, a: number, wood: number, stone: number, code: number) {
  const D = p.draw;
  // A round of stone 40 cm thick, with a hole in it.
  for (const s of [1, -1]) D.box(0.2, 1.6, s * (R + 1.65) / 2, 0.4, 4, 1.65 - R, stone, code, 'b'); D.box(0.2, (H + 3.6) / 2, 0, 0.4, 3.6 - H, R * 2, stone, code, 'k'); D.box(0.2, -0.18, 0, 0.4, 0.42, R * 2, stone, code, 'kb');
  D.box(0.2, H / 2 + 0.015, -R / 2, 0.38, H - 0.03, R, 0x4a3220, 0, 'kb');
  const half = (S: Shape, z0: number, z1: number, x0: number) => {
    S.quad([x0, 0.03, z1], [x0, 0.03, z0], [x0, H, z0], [x0, H, z1], wood, M.BOARDS); for (const y of [0.5, 1.3]) S.box(x0 + 0.03, y, (z0 + z1) / 2, 0.04, 0.08, (z1 - z0) * 0.9, 0x24282a, 0, 'k');
  };
  half(D, -R, 0, OUT); D.box(0.45, H / 2, -0.015, 0.05, H, 0.03, 0x5a3420, 0, 'k');
  p.board(R, H - 0.03, inside, 0.325, // the wall of the house is right behind it: all the depth is painted
    (H + 0.03) / 2, R / 2, { key: 'winder', px: 230, on: true });
  // The square of the winding shaft, on a plate in the stone south of the door.
  D.box(0.41, 1.12, -1.33, 0.02, 0.26, 0.2, 0xb58a3a, M.METAL, 'k'); D.box(0.445, 1.12, -1.33, 0.06, 0.022, 0.022, 0x5b5a58, M.METAL, 'k');
  const S = new Shape(); half(S, -R, 0, 0); S.quad([-0.05, 0.03, -R], [-0.05, 0.03, 0], [-0.05, H, 0], [-0.05, H, -R], 0x7a5a3c, M.BOARDS); S.box(-0.025, H / 2 + 0.015, -R + 0.002, 0.05, H - 0.03, 0.004, 0x5a3420); S.box(-0.025, H - 0.004, -R / 2, 0.05, 0.008, R, 0x5a3420); S.ball(0.045, 0.92, -R + 0.1, 0.028, 0.028, 0.028, 8, 0xb58a3a, M.METAL);
  const m = solid(S), c = cos(a), s = sin(a), [wx, wy, wz] = p.world(x + c * OUT + s * R, 0, z - s * OUT + c * R);
  m.position.set(wx - k.x, wy - k.y, wz - k.z); m.name = 'tower door'; leaf.y = wy; m.castShadow = false; leaf.mesh = m; leaf.turn = p.a + a; leaf.set(leaf.open); k.extra.push(m);
}
