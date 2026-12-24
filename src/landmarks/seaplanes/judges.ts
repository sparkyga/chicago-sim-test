import * as THREE from 'three';
import { audio } from '../../core/audio';
import { DISPLAY, M, paint, panel, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';

/** A ring-billed gull that stands, a size larger than life. +x is where it looks. */
function gull(S: Shape, x: number, y: number, z: number) {
  const W = 0xf6f5f0, G = 0xa9b2b8, K = 0x1d2124, Y = 0xf0c02c, at = (a: number, b: number, c: number) => [x + a, y + b, z + c];
  for (const k of [1, -1]) { S.tube([at(0.02, 0, k * 0.06), at(0, 0.2, k * 0.06)], [0.011, 0.013], 6, Y); S.box(x + 0.05, y + 0.008, z + k * 0.06, 0.12, 0.016, 0.07, Y); }
  S.tube([at(-0.34, 0.27, 0), at(-0.24, 0.29, 0), at(-0.06, 0.32, 0), at(0.1, 0.37, 0), at(0.17, 0.47, 0), at(0.19, 0.56, 0)], [[0.03, 0.02], [0.1, 0.08], [0.15, 0.14], [0.13, 0.13], [0.085, 0.09], [0.07, 0.07]], 14, W);
  S.ball(x + 0.21, y + 0.62, z, 0.095, 0.085, 0.08, 12, W);
  for (const k of [1, -1]) { S.tube([at(0.08, 0.38, k * 0.125), at(-0.12, 0.35, k * 0.15), at(-0.3, 0.3, k * 0.09), at(-0.44, 0.28, k * 0.03)], [[0.02, 0.05], [0.035, 0.1], [0.03, 0.055], [0.008, 0.012]], 10, G); S.tube([at(-0.33, 0.296, k * 0.075), at(-0.5, 0.28, k * 0.015)], [[0.03, 0.03], [0.006, 0.008]], 8, K); S.ball(x + 0.265, y + 0.645, z + k * 0.058, 0.014, 0.014, 0.01, 7, K); }
  S.tube([at(0.28, 0.61, 0), at(0.35, 0.605, 0)], [[0.028, 0.03], [0.022, 0.024]], 8, Y); S.tube([at(0.35, 0.605, 0), at(0.375, 0.602, 0)], [[0.0225, 0.025], [0.021, 0.022]], 8, K, 0, false); S.tube([at(0.375, 0.602, 0), at(0.43, 0.585, 0)], [[0.02, 0.022], [0.005, 0.005]], 8, Y);
}

/** Three gulls on a raft beside the star, who hold up cards. They know nothing about flying, but they have seen a great many landings. +x is where they look. */
export class Judges {
  readonly root = new THREE.Group();
  private cards: { arm: THREE.Group; art: THREE.CanvasTexture; up: number; at: number }[] = [];
  private t = -1; private bob = 0;
  constructor() {
    const S = new Shape();
    for (const x of [-0.75, 0.75]) S.tube([[x, -0.05, -2], [x, -0.05, 2]], [0.26, 0.26], 12, 0x2f6f9c, M.GLOSS);
    for (let i = 0; i < 7; i++) S.box(-0.9 + i * 0.3, 0.27, 0, 0.27, 0.07, 4.1, i % 2 ? 0xb08a5f : 0xa67f55, M.BOARDS);
    S.box(1.06, 0.27, 0, 0.05, 0.26, 4.1, 0xf6f3ea);
    for (let i = 0; i < 3; i++) gull(S, 0.1, 0.305, (i - 1) * 1.15);
    this.root.add(solid(S));
    const name = panel(paint(512, 60, (c, w, h) => { c.fillStyle = '#c4202c'; c.fillRect(0, 0, w, h); c.fillStyle = '#f7f5ee'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 46px ${DISPLAY}`; c.fillText('JUDGES. PLEASE DO NOT FEED.', w / 2, h / 2 + 3); }), 2.1, 0.246, 0.3); name.position.set(1.095, 0.27, 0); this.root.add(name);
    for (let i = 0; i < 3; i++) {
      const art = paint(200, 240, () => {}), arm = new THREE.Group(), p = panel(art, 0.5, 0.6, 0.25), T = new Shape();
      T.tube([[0, 0, 0], [0, 0.42, 0]], [0.016, 0.016], 6, 0x7a5a3c); T.box(-0.012, 0.7, 0, 0.016, 0.62, 0.52, 0xf6f3ea);
      p.position.set(0.006, 0.7, 0); arm.add(solid(T), p); arm.position.set(0.16, 0.33, (i - 1) * 1.15 + 0.36); arm.rotation.z = -1.52; this.root.add(arm); // lying in front of the gull
      this.cards.push({ arm, art, up: 0, at: 0.5 + i * 0.42 });
    }
  }
  /** Hold up what a landing of 0 to 100 is worth. */
  show(points: number) {
    this.t = 0;
    this.cards.forEach((c, i) => {
      const n = Math.max(0, Math.min(10, Math.round((points / 10 + [0.2, 0.45, -0.6][i]) * 2) / 2)), e = c.art.image as HTMLCanvasElement, x = e.getContext('2d')!;
      x.fillStyle = '#f7f5ee'; x.fillRect(0, 0, 200, 240); x.fillStyle = '#17252f'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `850 ${n % 1 ? 122 : 176}px ${DISPLAY}`; x.fillText(n % 1 ? n.toFixed(1) : String(n), 100, 130); c.art.needsUpdate = true; c.up = 0;
    });
  }
  hide() { this.t = -1; for (const c of this.cards) { c.up = 0; c.arm.rotation.z = -1.52; } }
  /** Seconds since they were asked, or less than 0. */
  get since() { return this.t; }
  update(dt: number, y: number) {
    this.bob += dt;
    this.root.position.y = y + 0.03 + Math.sin(this.bob * 1.5) * 0.03; this.root.rotation.x = Math.sin(this.bob * 1.1) * 0.012;
    if (this.t < 0) return;
    const was = this.t; this.t += dt;
    for (const c of this.cards) {
      if (was < c.at && this.t >= c.at) { audio.play('pop', 0.7); }
      const k = Math.max(0, Math.min(1, (this.t - c.at) / 0.34)), e = 1 + 2.6 * (k - 1) ** 3 + 1.6 * (k - 1) ** 2; // a little too far, and back
      c.arm.rotation.z = -1.52 * (1 - e);
    }
  }
  dispose() { this.root.removeFromParent(); this.root.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); const m = o.material as THREE.MeshLambertMaterial; if (m.userData.own) { m.map?.dispose(); m.dispose(); } } }); }
}
