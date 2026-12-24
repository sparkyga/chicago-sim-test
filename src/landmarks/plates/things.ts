import * as THREE from 'three';
import { U } from '../../render/materials';
import { paint } from '../../game/art';

/** The glow around a lamp, `r` metres wide: hardly there by day. */
export function bowlOf(color: number, r: number) {
  const map = paint(64, 64, (c, w) => { const m = w / 2, q = c.createRadialGradient(m, m, 0, m, m, m); q.addColorStop(0, 'rgba(255,255,255,0.8)'); q.addColorStop(0.4, 'rgba(255,255,255,0.25)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); });
  const m = new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }); m.userData.own = true; const s = new THREE.Sprite(m); s.scale.setScalar(r * 1.6);
  s.onBeforeRender = () => { m.opacity = 0.12 + 0.75 * U.uNight.value; }; return s;
}
