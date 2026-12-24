import * as THREE from 'three';
import { chicagoHour, present, worldTime } from '../../core/clock';
import { PROP } from '../../game/art';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { glow, SERIF, write, type Draw, type Kit } from './kit';

/** Clock faces that show the time. `at` lists the middle of each face and the way it looks, in the group's frame. */
export function clocks(k: Kit, at: { x: number; y: number; z: number; a: number; r: number }[], ink = 0x1f2224, /** Minutes it is slow. */ slow = () => 0) {
  const hand = (l: number, w: number) => { const S = new Shape(); S.quad([0, -l * 0.18, w], [0, -l * 0.18, -w], [0, l, -w * 0.4], [0, l, w * 0.4], ink, 0, true); return geometry(S.done()); }, H = new THREE.InstancedMesh(hand(0.55, 0.06), PROP, at.length), N = new THREE.InstancedMesh(hand(0.84, 0.04), PROP, at.length), m = new THREE.Matrix4(), t = new THREE.Matrix4(), v = new THREE.Vector3();
  let shown = -1;
  const set = () => {
    const h = (chicagoHour(worldTime(present(), k.g.settings)) - slow() / 60 + 24) % 24, min = Math.floor(h * 60);
    if (min === shown) return;
    shown = min;
    for (const [mesh, turn, out] of [[H, (h / 12) * Math.PI * 2, 0.05], [N, h * Math.PI * 2, 0.08]] as [THREE.InstancedMesh, number, number][]) {
      at.forEach((c, i) => { m.makeRotationY(c.a).setPosition(c.x + Math.cos(c.a) * out - k.x, c.y - k.y, c.z - Math.sin(c.a) * out - k.z); t.makeRotationX(-turn); m.multiply(t).scale(v.set(1, c.r, c.r)); mesh.setMatrixAt(i, m); });
      mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere();
    }
  };
  set(); let s = 0;
  k.each.push((dt) => { if ((s += dt) > 1) { s = 0; set(); } });
  k.extra.push(H, N);
}
/** Face of a clock without its hands. Lit from behind at night. */
export const dial = (roman = true, paper = '#f3ecd8', ink = '#26241f'): Draw => (c, W, H) => {
  c.clearRect(0, 0, W, H); c.translate(W / 2, H / 2); const r = W / 2;
  c.fillStyle = ink; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, r * 0.92, 0, 7); c.clip(); glow(c, -r, -r, W, H, paper); c.restore();
  c.fillStyle = ink;
  for (let i = 0; i < 60; i++) { c.save(); c.rotate((i / 60) * Math.PI * 2); if (i % 5) c.fillRect(-r * 0.008, -r * 0.88, r * 0.016, r * 0.05); else if (!roman) c.fillRect(-r * 0.035, -r * 0.88, r * 0.07, r * 0.22); else write(c, ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5], 0, -r * 0.71, r * 0.34, r * 0.24, ink, { font: SERIF, weight: 700 }); c.restore(); }
};
