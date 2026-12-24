import * as THREE from 'three';
import { hat, type Scalp } from '../../anim/wardrobe';
import { DISPLAY, M, paint, panel, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { spot, top } from '../exteriors/crossings';
import { ARM, FULL, gapAt, WEST } from './model';
import type { Span } from './span';

/** Feet for each medal, and for the one nobody hears about before. */
export const MEDALS: [number, number, number] = [15, 25, 35], TOP = 40, MOST = 60;
const { cos, sin, PI } = Math, FEET = 3.28084;
/** Round the dial from the lower left over the top to the lower right. */
const turnAt = (feet: number) => PI * 1.22 - (Math.min(MOST, feet) / MOST) * PI * 1.44;

/** The dial on the block in the middle of the road: feet of air, painted by hand, with a needle. Under it stands the best jump in white. */
export class Dial {
  private root = new THREE.Group(); private needle: THREE.Object3D; private tex: THREE.CanvasTexture; private c!: CanvasRenderingContext2D; private shown = 0;
  constructor(private S: Span, best: number, own: string) {
    const w = S.way, s = WEST - 8.4, [x, z] = spot(w, s, 0), y = top(w, s) + 0.9, B = new Shape(), N = new Shape(), R = 1.25, H = 3.5;
    for (const o of [-0.8, 0.8]) B.box(0, H / 2, o, 0.12, H, 0.12, 0x3a3f41, M.STEEL); B.tube([[-0.1, H + 0.35, 0], [0.02, H + 0.35, 0]], [R + 0.1, R + 0.1], 32, 0xc79a2e, M.GLOSS); B.box(-0.03, H - 1.55, 0, 0.1, 0.78, 2.3, 0x23312f);
    N.quad([0, -0.16, -0.045], [0, -0.16, 0.045], [0, 1.0, 0.012], [0, 1.0, -0.012], 0xd9341f, M.SHOW, true); N.tube([[-0.02, 0, 0], [0.02, 0, 0]], [0.1, 0.1], 14, 0xd9341f, M.GLOSS);
    const map = paint(512, 768, (c) => { this.c = c; }) as THREE.CanvasTexture; map.colorSpace = THREE.SRGBColorSpace; this.tex = map; this.draw(best, own);
    const face = panel(map, R * 2, R * 3); face.position.set(-0.11, H + 0.35 - R / 2, 0); face.rotation.y = -PI / 2;
    this.needle = solid(N); this.needle.position.set(-0.15, H + 0.35, 0); this.root.add(solid(B), face, this.needle); this.root.position.set(x, y, z); this.root.rotation.y = S.turn; this.point(0); S.g.stage.scene.add(this.root);
  }
  private draw(best: number, own: string) {
    const { c } = this, R = 256; c.clearRect(0, 0, 512, 768); c.fillStyle = '#efe6cd'; c.beginPath(); c.arc(R, R, 246, 0, 7); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const arc = (a: number, b: number, col: string) => { c.strokeStyle = col; c.lineWidth = 20; c.beginPath(); c.arc(R, R, 226, -turnAt(a), -turnAt(b)); c.stroke(); };
    arc(MEDALS[0], MEDALS[1], '#b8733f'); arc(MEDALS[1], MEDALS[2], '#9aa4aa'); arc(MEDALS[2], MOST, '#d9a127');
    for (let f = 0; f <= 50; f += 5) { const a = turnAt(f), k = f % 10 ? 196 : 184; c.strokeStyle = '#23312f'; c.lineWidth = f % 10 ? 5 : 9; c.beginPath(); c.moveTo(R + cos(a) * 214, R - sin(a) * 214); c.lineTo(R + cos(a) * k, R - sin(a) * k); c.stroke(); if (f % 10 === 0) { c.fillStyle = '#23312f'; c.font = `800 56px ${DISPLAY}`; c.fillText(`${f}`, R + cos(a) * 142, R - sin(a) * 142 + 4); } }
    c.fillStyle = '#23312f'; c.font = `700 34px ${DISPLAY}`; c.fillText('FEET OF AIR', R, 366);
    // Painted on by hand, a new line for every record.
    c.fillStyle = '#f4f1ea'; c.font = `800 ${own ? 78 : 92}px ${DISPLAY}`; c.fillText(best ? `${best} FT` : 'NOBODY YET', R, own ? 560 : 582, 440); if (own) { c.font = `600 34px ${DISPLAY}`; c.fillText(own, R, 632, 440); }
    this.tex.needsUpdate = true;
  }
  record(best: number, own: string) { this.draw(best, own); }
  private point(feet: number) { this.needle.rotation.x = -(turnAt(feet) - PI / 2); }
  update(dt: number) { const want = (gapAt(this.S.a) - gapAt(0)) * FEET; this.shown += (want - this.shown) * (1 - Math.exp(-9 * dt)); this.point(this.shown + (want > 0.5 && want < (gapAt(FULL) - gapAt(0)) * FEET - 0.1 ? 0.35 * sin(performance.now() / 70) : 0)); }
  dispose() { this.root.removeFromParent(); this.root.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); }); this.tex.dispose(); }
}
void ARM;

/** The line the cab stands behind: white, and older than the law allows. In the frame of the bridge, a little over the road. */
export function line(S: Span, at: number, lane: number) {
  const D = new Shape(), [x, z] = spot(S.way, at, lane), y = S.g.world.floor(x, z, 9).y, [x1, z1] = spot(S.way, at + 6, lane), rise = S.g.world.floor(x1, z1, 9).y - y;
  const q = (s0: number, s1: number, o0: number, o1: number, c: number) => D.quad([s0, 0.03 + (rise * s0) / 6, o1], [s1, 0.03 + (rise * s1) / 6, o1], [s1, 0.03 + (rise * s1) / 6, o0], [s0, 0.03 + (rise * s0) / 6, o0], c);
  for (let i = 0; i < 12; i++) q(i % 2 ? 0.02 : 0, i % 2 ? 0.36 : 0.38, -3 + i * 0.5, -2.52 + i * 0.5, i % 2 ? 0x2a2c2e : 0xf4f1ea);
  const m = solid(D); m.position.set(x, y, z); m.rotation.y = S.turn; m.receiveShadow = true; return m;
}

/** A cab driver's cap: a soft top with eight sides, a band, and a short shiny bill. */
function cap(S: Shape, on: Scalp) {
  const n = 16, at = 0.4, w = Math.sqrt(1 - at * at), y0 = on.y + on.up * at, L = on.ahead * w * 1.06, W = on.side * w * 1.06, C = 0xe8b21e, D = 0x1c1f22, P = (i: number, k: number, y: number, x = 0): number[] => { const a = (i / n) * 2 * PI; return [on.x + x + cos(a) * L * k, y0 + y, -sin(a) * W * k]; };
  for (let i = 0; i < n; i++) {
    S.quad(P(i, 1, 0), P(i + 1, 1, 0), P(i + 1, 1.01, 0.034), P(i, 1.01, 0.034), D, 0, true); for (const [k, y, x] of [[1.012, 0.010, 0]]) S.quad(P(i, k, y, x), P(i + 1, k, y, x), P(i + 1, k, y + 0.012, x), P(i, k, y + 0.012, x), i % 2 ? 0xf4f1ea : D, 0, true);
    S.quad(P(i, 1.01, 0.034), P(i + 1, 1.01, 0.034), P(i + 1, 1.2, 0.068, 0.006), P(i, 1.2, 0.068, 0.006), C, 0, true); S.quad(P(i, 1.2, 0.068, 0.006), P(i + 1, 1.2, 0.068, 0.006), P(i + 1, 0.8, 0.098), P(i, 0.8, 0.098), C, 0, true); S.quad(P(i, 0.8, 0.098), P(i + 1, 0.8, 0.098), P(i + 1, 0, 0.103), P(i, 0, 0.103), C, 0, true);
  }
  // The bill, over the forehead.
  const b = 8; for (let i = 0; i < b; i++) { const a = -0.95 + (1.9 * i) / b, c = -0.95 + (1.9 * (i + 1)) / b, r = (q: number): number[] => [on.x + cos(q) * L, y0 + 0.006, -sin(q) * W], o = (q: number): number[] => [on.x + cos(q) * L + 0.062 * cos(q * 1.35), y0 - 0.022, -sin(q) * W * 1.03]; S.quad(r(a), o(a), o(c), r(c), D, M.GLOSS, true); }
}
export const cabbie = () => hat({ id: 'cabbie', name: 'Cab driver’s cap', color: 0xe8b21e, need: { best: 'gap', at: 30, text: 'Jump 30 feet at Cortland Street' } }, cap, { hair: 'under' });
