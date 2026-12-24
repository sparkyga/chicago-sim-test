import * as THREE from 'three';
import { paint } from '../../game/art';
import type { Game } from '../../game/game';
import { GLINT } from './spots';

/** A flash of all colors on black vinyl, every five seconds, for whoever is near enough to wonder what that was. One for the whole city: it sits on the nearest record that is still at work. */
export class Glint {
  private spots = new Map<number, () => readonly [x: number, y: number, z: number] | null>();
  private s: THREE.Sprite; private t = 0;
  /** The record it is on now, or 0. */
  at = 0;
  constructor(private g: Game) {
    const map = paint(128, 128, (c, w) => {
      const m = w / 2; c.clearRect(0, 0, w, w);
      for (let i = 0; i < 6; i++) { c.strokeStyle = `hsla(${i * 58}, 95%, 66%, 0.42)`; c.lineWidth = 3; c.beginPath(); c.arc(m, m, 15 + i * 3.1, -2.5, -0.55); c.stroke(); c.beginPath(); c.arc(m, m, 15 + i * 3.1, 0.65, 2.6); c.stroke(); }
      const q = c.createRadialGradient(m, m, 0, m, m, 17); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.35, 'rgba(255,255,255,0.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w);
      c.fillStyle = 'rgba(255,255,255,0.95)'; for (const a of [0.4, 0.4 + Math.PI / 2]) { c.save(); c.translate(m, m); c.rotate(a); c.beginPath(); c.moveTo(-m * 0.95, 0); c.quadraticCurveTo(0, -3.2, m * 0.95, 0); c.quadraticCurveTo(0, 3.2, -m * 0.95, 0); c.fill(); c.restore(); }
    });
    map.colorSpace = THREE.SRGBColorSpace;
    this.s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending })); this.s.visible = false; this.s.renderOrder = 14; this.s.name = 'glint';
    g.stage.scene.add(this.s);
  }
  /** Where record n shows itself, or null when it has nothing to show. */
  add(n: number, at: () => readonly [number, number, number] | null) { this.spots.set(n, at); }

  update(dt: number) {
    const { g, s } = this, P = g.player; this.t += dt;
    const k = (this.t % 5) / 0.75; s.visible = false; this.at = 0;
    if (k > 1 || g.act) return;
    let best = GLINT, on: readonly [number, number, number] | null = null;
    for (const [n, f] of this.spots) { const q = f(); if (!q) continue; const d = Math.hypot(q[0] - P.x, q[2] - P.z); if (d < best) { best = d; on = q; this.at = n; } }
    if (!on) return;
    const c = g.stage.camera.position, d = Math.hypot(on[0] - c.x, on[1] - c.y, on[2] - c.z), m = s.material as THREE.SpriteMaterial;
    s.visible = true; s.position.set(...on).lerp(c, Math.min(0.5, 0.12 / Math.max(0.3, d))); s.scale.setScalar((0.10 + 0.036 * d) * Math.sin(k * Math.PI) ** 0.6 + 0.001); m.rotation = 0.5 + k * 0.7; m.opacity = 0.9 * Math.sin(k * Math.PI);
  }
}
