import * as THREE from 'three';
import type { Builder } from '../../game/builder';
import { DISPLAY, M, paint, panel, solid } from '../../game/art';
import { decalMaterial } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { BOX, FRAME, SLOT, STOOL } from './plan';

const CREAM = 0xeae0c6, WOOD = 0x6e4427, DARK = 0x2a211d, CHROME = 0xc9cdd0, RED = 0xa3282a, CLOTH = 0x4d2430, { sin, PI } = Math;

/** Cloth on a rail, in folds. It is drawn from z = 0 to 1 and stretched, so that pulling it aside makes the folds deeper by itself. */
function drape(h: number, folds: number, color: number) {
  const S = new Shape(), n = folds * 8, x = (i: number) => 0.022 * sin((i / 8) * 2 * PI) + 0.006 * sin(i * 0.9), nrm = (i: number) => { const d = (x(i + 0.5) - x(i - 0.5)) * n, l = Math.hypot(1, d); return [1 / l, 0, -d / l]; };
  S.patch(Array.from({ length: n + 1 }, (_, i) => [[x(i), 0, i / n], [x(i) * 0.8, h * 0.5, i / n], [x(i) * 0.55, h, i / n]]), Array.from({ length: n + 1 }, (_, i) => [nrm(i), nrm(i), nrm(i)]), color, M.FABRIC);
  const m = solid(S, true); m.castShadow = true; return m;
}

export interface Parts { curtain: THREE.Object3D; /** Draw it: 0 shut, 1 open. */ pull: (k: number) => void; signs: THREE.Object3D[]; strip: THREE.Mesh; inside: THREE.Object3D }
const LONG = BOX.half - 0.05 - (BOX.wall + 0.03);

/** Wood, enamel, a curtain and a lit sign: about 3,000 triangles. */
export function box(B: Builder): Parts {
  const D = B.draw, { deep: X, half: Z, high: H, foot: F, wall: W } = BOX;
  // It stands on a plinth. The machine is behind the left half of the sign seen from the wall, the right half from the street.
  D.box(X / 2, F / 2, 0, X - 0.08, F, 2 * Z - 0.08, DARK);
  D.box(X / 2, (F + H) / 2, (W - Z) / 2, X, H - F, W + Z, WOOD, M.BOARDS, 'b'); // the machine
  D.box(X + 0.006, 0.5, (W - Z) / 2, 0.02, 0.62, W + Z - 0.08, CREAM, M.GLOSS); D.box(X / 2, 0.5, -Z - 0.006, X - 0.08, 0.62, 0.02, CREAM, M.GLOSS); D.box(X / 2, 1.42, -Z - 0.006, X - 0.08, 0.92, 0.02, CREAM, M.GLOSS);
  for (const y of [0.19, 0.81, 1.9]) { D.box(X + 0.014, y, (W - Z) / 2, 0.02, 0.022, W + Z, CHROME, M.GLOSS); D.box(X / 2, y, -Z - 0.014, X, 0.022, 0.02, CHROME, M.GLOSS); }
  // Around the stool: back, end, roof, and a low sill to step over with one's eyes on the sign.
  D.box(0.025, (F + H) / 2, (W + Z) / 2, 0.05, H - F, Z - W, 0x5d5852, 0, 'kb'); D.box(X / 2, (F + H) / 2, Z - 0.02, X, H - F, 0.04, WOOD, M.BOARDS, 'b'); D.box(X / 2, H - 0.02, (W + Z) / 2, X, 0.04, Z - W, 0xb8b3a6, 0, '');
  D.box(X / 2, 0.5, Z + 0.006, X - 0.08, 0.62, 0.02, CREAM, M.GLOSS); D.box(X / 2, 1.42, Z + 0.006, X - 0.08, 0.92, 0.02, CREAM, M.GLOSS); for (const y of [0.19, 0.81, 1.9]) D.box(X / 2, y, Z + 0.014, X, 0.022, 0.02, CHROME, M.GLOSS);
  D.box(X / 2, F + 0.005, (W + Z) / 2, X - 0.02, 0.01, Z - W, 0x3b3733, M.CHECKER); D.box(X - 0.02, 1.95, (W + Z) / 2, 0.05, 0.14, Z - W, WOOD, M.BOARDS); D.box(X - 0.025, (F + H) / 2, Z - 0.05, 0.05, H - F, 0.06, WOOD, M.BOARDS); D.beam([X - 0.03, 1.86, W], [X - 0.03, 1.86, Z - 0.03], 0.022, CHROME, M.GLOSS);
  // The stool, on a screw.
  D.cyl(STOOL.x, STOOL.z, F, F + 0.03, 0.15, 0.13, 18, 0x34302d, M.GLOSS); D.cyl(STOOL.x, STOOL.z, F + 0.03, 0.44, 0.022, 0.022, 8, CHROME, M.GLOSS); D.cyl(STOOL.x, STOOL.z, 0.43, 0.475, 0.155, 0.165, 20, 0x5a2f22, M.GLOSS); D.cyl(STOOL.x, STOOL.z, 0.475, 0.485, 0.165, 0.14, 20, 0x5a2f22, M.GLOSS);
  // Inside, what one looks at: dark glass between two rows of lamps, a ledge, a slot for a coin that has not been a quarter for a while.
  const G = new Shape(), w = W + 0.004; G.quad([0.6, 1.0, w], [0.24, 1.0, w], [0.24, 1.42, w], [0.6, 1.42, w].map((v) => v), 0x0c0d10, M.GLASS); for (const x of [0.17, 0.67]) for (let i = 0; i < 5; i++) G.ball(x, 1.0 + i * 0.105, w + 0.005, 0.024, 0.024, 0.02, 8, 0xfff1cf, M.LIT); D.box(0.42, 0.93, W + 0.05, 0.62, 0.03, 0.1, WOOD, M.BOARDS);
  const inside = solid(G); inside.castShadow = false;
  // The slot: a mouth of chrome with a felt tongue.
  D.box(X + 0.03, SLOT.y - 0.13, SLOT.z, 0.05, 0.02, 0.1, CHROME, M.GLOSS); for (const s of [1, -1]) D.box(X + 0.03, SLOT.y, SLOT.z + s * 0.045, 0.05, 0.28, 0.012, CHROME, M.GLOSS); D.box(X + 0.022, SLOT.y, SLOT.z, 0.012, 0.26, 0.082, 0x151314); D.box(X + 0.035, SLOT.y + 0.145, SLOT.z, 0.07, 0.03, 0.104, CHROME, M.GLOSS);
  // Rim of the frame.
  for (const s of [1, -1]) { D.box(X + 0.03, FRAME.y, FRAME.z + s * (FRAME.w / 2 + 0.012), 0.045, FRAME.h + 0.05, 0.026, CHROME, M.GLOSS); D.box(X + 0.03, FRAME.y + s * (FRAME.h / 2 + 0.012), FRAME.z, 0.045, 0.026, FRAME.w + 0.05, CHROME, M.GLOSS); }
  // On the roof, all around, for as long as there is a street to read it.
  D.box(X / 2 + 0.02, H + 0.14, 0, X * 0.62, 0.28, 2 * Z - 0.1, RED, M.GLOSS, 'b'); for (const y of [H + 0.005, H + 0.285]) D.box(X / 2 + 0.02, y, 0, X * 0.62 + 0.04, 0.02, 2 * Z - 0.06, CHROME, M.GLOSS);
  const front = paint(1024, 160, (c, a, b) => { lamp(c, a, b); lettered(c, 'PHOTOS', a * 0.245, b * 0.54, a * 0.42, b * 0.84, '#fff6dc'); lettered(c, 'FOUR FOR A QUARTER', a * 0.73, b * 0.53, a * 0.46, b * 0.46, '#ffe08a'); }), end = paint(300, 160, (c, a, b) => { lamp(c, a, b); lettered(c, 'PHOTOS', a / 2, b * 0.54, a * 0.84, b * 0.6, '#fff6dc'); });
  const xs = X / 2 + 0.02 + X * 0.31 + 0.004, sign = panel(front, 2 * Z - 0.14, 0.25, 1); sign.position.set(xs, H + 0.145, 0);
  const signs: THREE.Object3D[] = [sign]; for (const s of [1, -1]) { const e = panel(end, X * 0.58, 0.25, 1); e.position.set(X / 2 + 0.02, H + 0.145, s * (Z - 0.046)); e.rotation.y = -s * PI / 2; signs.push(e); }
  // Enamel plates: what it does, and how.
  const plate = panel(paint(512, 400, (c, a, b) => { c.fillStyle = '#efe6cd'; c.fillRect(0, 0, a, b); c.strokeStyle = '#a3282a'; c.lineWidth = 9; c.strokeRect(12, 12, a - 24, b - 24); lettered(c, '4 POSES', a / 2, b * 0.24, a * 0.76, b * 0.28, '#a3282a'); lettered(c, 'SIT. LOOK AT THE GLASS.', a / 2, b * 0.5, a * 0.8, b * 0.13, '#26313a'); lettered(c, 'DO NOT MOVE TOO WELL.', a / 2, b * 0.66, a * 0.8, b * 0.13, '#26313a'); lettered(c, 'STRIP DROPS OUTSIDE', a / 2, b * 0.84, a * 0.7, b * 0.1, '#a3282a'); }), 0.44, 0.34); plate.position.set(X + 0.019, 0.5, -0.5); signs.push(plate);
  // Cloth.
  const curtain = drape(1.18, 11, CLOTH), back = drape(1.8, 9, 0x4a4448); curtain.position.set(X - 0.03, 0.68, 0); back.rotation.y = PI / 2; back.position.set(0.055, F + 0.02, Z - 0.075); back.scale.z = X - 0.1; back.castShadow = false;
  const pull = (k: number) => { curtain.scale.z = -LONG * (1 - 0.74 * k); curtain.position.z = Z - 0.06; }; pull(0.5);
  // A strip on its way out.
  const sm = decalMaterial(new THREE.Texture(), 0); sm.userData.own = true; const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.052, 0.163), sm); strip.rotation.y = PI / 2; strip.position.set(X + 0.045, SLOT.y, SLOT.z); strip.visible = false;
  B.block([[0, -Z], [X, -Z], [X, Z], [0, Z]], 0, H + 0.28);
  return { curtain, pull, signs: [...signs, back], strip, inside };
}
const lamp = (c: CanvasRenderingContext2D, w: number, h: number) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c23a30'); g.addColorStop(0.5, '#d4493a'); g.addColorStop(1, '#a82a26'); c.fillStyle = g; c.fillRect(0, 0, w, h); };
export function lettered(c: CanvasRenderingContext2D, s: string, x: number, y: number, w: number, h: number, color: string) {
  c.font = `800 100px ${DISPLAY}`; const k = Math.min(w / (c.measureText(s).width || 1), h / 76); c.save(); c.translate(x, y); c.scale(k, k); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = color; c.fillText(s, 0, 36); c.restore();
}
