import * as THREE from 'three';
import type { Game } from '../../game/game';
import type { P3 } from '../shows/kit';
import { FACE } from './face';

/** Side of the picture in dots. */
const N = 384;
/** A layer of the scene that nobody else uses. */
const LAYER = 23;

/** What the dark glass shows of whoever looks into it: their own outline, hair, hat and all, as a faint picture for the film. It is taken once, with the figure as it sits there.
 *  The shaders for it are made ready first, so that the game does not stand still. Null where there is nothing to draw with. */
export async function mirror(g: Game, from: P3): Promise<HTMLCanvasElement | null> {
  const r = g.stage.renderer as THREE.WebGLRenderer, { scene } = g.stage, A = g.avatar, R = A.root;
  if (typeof r.compileAsync !== 'function' || !scene) return null;
  const rt = new THREE.WebGLRenderTarget(N, N), cam = new THREE.PerspectiveCamera(33, 1, 0.1, 12), head = new THREE.Vector3(), lamps: THREE.Object3D[] = [];
  const aim = () => { A.part('head').getWorldPosition(head); cam.position.set(from[0], from[1], from[2]); const d = cam.position.distanceTo(head), low = (((FACE.y - 256) / 512) * 2 * d * Math.tan((cam.fov * Math.PI) / 360)); cam.lookAt(head.x, head.y + 0.09 + low, head.z); cam.updateMatrixWorld(); };
  cam.layers.set(LAYER);
  /** Everything as it has to be for one picture of the figure alone, and back again. */
  const alone = <T>(f: () => T): T => {
    const seen = R.visible, back = scene.background, auto = r.shadowMap.autoUpdate, was = r.getRenderTarget(), clear = new THREE.Color(), alpha = r.getClearAlpha(); r.getClearColor(clear);
    R.visible = true; R.updateMatrixWorld(true); R.traverse((o) => o.layers.enable(LAYER)); scene.children.forEach((o) => { if ((o as THREE.Light).isLight) { o.layers.enable(LAYER); lamps.push(o); } });
    scene.background = null; r.shadowMap.autoUpdate = false; r.setRenderTarget(rt); r.setClearColor(0, 0);
    try { return f(); } finally { r.setRenderTarget(was); r.setClearColor(clear, alpha); r.shadowMap.autoUpdate = auto; scene.background = back; R.visible = seen; R.traverse((o) => o.layers.disable(LAYER)); for (const o of lamps.splice(0)) o.layers.disable(LAYER); }
  };
  try {
    aim();
    await alone(() => r.compileAsync(R, cam, scene));
    if (!R.parent) return null;
    aim();
    const px = new Uint8Array(N * N * 4);
    alone(() => { r.clear(); r.render(scene, cam); r.readRenderTargetPixels(rt, 0, 0, N, N, px); });
    return etch(px);
  } catch (e) { console.warn('no reflection', e); return null; } finally { rt.dispose(); }
}

/** From the dots of the figure: a breath of light, and a line around it. Seen in a mirror, so left is left. */
function etch(px: Uint8Array): HTMLCanvasElement | null {
  // How much of the figure is close to each dot: 1 inside, 0 outside, a half on the edge, which is where the line goes.
  let a = new Float32Array(N * N), b = new Float32Array(N * N), n = 0; const R = 3, W = 2 * R + 1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = px[((N - 1 - y) * N + (N - 1 - x)) * 4 + 3] > 127 ? 1 : 0; a[y * N + x] = v; n += v; }
  if (n < 900) return null; // nobody there
  for (const [step, line] of [[1, N], [N, 1], [1, N], [N, 1]]) { for (let l = 0; l < N; l++) { let s = 0; const at = (i: number) => a[l * line + Math.max(0, Math.min(N - 1, i)) * step]; for (let i = -R; i <= R; i++) s += at(i); for (let i = 0; i < N; i++) { b[l * line + i * step] = s / W; s += at(i + R + 1) - at(i - R); } } [a, b] = [b, a]; }
  const e = document.createElement('canvas'); e.width = e.height = N; const c = e.getContext('2d')!, img = c.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = a[y * N + x]; if (v < 0.02) continue; const o = (y * N + x) * 4, low = 1 - Math.max(0, (y - N * 0.62) / (N * 0.38)); img.data[o] = 200; img.data[o + 1] = 216; img.data[o + 2] = 255; img.data[o + 3] = 255 * low * (0.5 * (4 * v * (1 - v)) ** 1.5 + 0.13 * v); }
  c.putImageData(img, 0, 0); return e;
}
