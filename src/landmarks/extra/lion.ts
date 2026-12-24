import * as THREE from 'three';
import type { Quad, Stance } from '../../anim/quad';
import type { Skeleton } from '../../anim/skeleton';
import { paint, solid } from '../../game/art';
import { decalMaterial } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { Body } from '../zoo/body';
import { lion } from '../zoo/furred';
import { Herd } from '../zoo/rig';
import { stance } from '../zoo/stances';

const { sin, PI, min, abs } = Math;
/** A lion on loan from the zoo. It has been in pictures before. */
export class Star {
  readonly quad: Quad; readonly herd: Herd; private k: Skeleton;
  constructor(root: THREE.Object3D) { const b = new Body('lion', lion(true)); this.k = b.bones as Skeleton; this.quad = b.move(1.02) as Quad; this.herd = new Herd([b.model], [0, 0.8, 0], 2.4); const q = this.herd.beasts[0]; q.puppet = this.quad.P; q.size = 1.02; this.herd.mesh.castShadow = true; this.herd.mesh.frustumCulled = false; root.add(this.herd.mesh); this.herd.mesh.visible = false; }
  place(x: number, z: number, a: number) { this.quad.want = stance('prowler', 'sit', this.k, 0); this.quad.place(x, 0, z, a); }
  update(dt: number, x: number, z: number, a: number, act: 'sit' | 'stand' | 'lie', t: number, more: Partial<Stance>, eye: number | null, asleep: boolean) { const q = this.quad; q.want = { ...stance('prowler', act, this.k, t), ...more }; q.eye = eye; q.eyeUp = 0; q.rests = asleep; q.rate = 5; q.update(dt, x, 0, z, a); const b = this.herd.beasts[0]; b.x = x; b.z = z; this.herd.sync(); }
  dispose() { this.herd.mesh.removeFromParent(); this.herd.dispose(); }
}

/** Africa, 5.6 by 3.3 m, on canvas, with two palms from the lobby of a hotel. */
export function africa() {
  const root = new THREE.Group(), w = 560, h = 330, S = new Shape();
  const t = paint(w * 2, h * 2, (c) => {
    c.scale(2, 2); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#a9c4d6'); g.addColorStop(1, '#f1e6c4'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fbf6e2'; c.beginPath(); c.arc(440, 66, 30, 0, 7); c.fill(); c.strokeStyle = '#fbf6e2'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; c.beginPath(); c.moveTo(440 + Math.cos(a) * 38, 66 + sin(a) * 38); c.lineTo(440 + Math.cos(a) * (i % 2 ? 48 : 56), 66 + sin(a) * (i % 2 ? 48 : 56)); c.stroke(); }
    c.fillStyle = '#7f93a0'; c.beginPath(); c.moveTo(70, 220); c.lineTo(212, 74); c.lineTo(232, 80); c.lineTo(256, 72); c.lineTo(400, 220); c.fill(); c.fillStyle = '#f4f4ee'; c.beginPath(); c.moveTo(186, 101); c.lineTo(212, 74); c.lineTo(232, 80); c.lineTo(256, 72); c.lineTo(284, 101); c.lineTo(262, 94); c.lineTo(246, 112); c.lineTo(228, 96); c.lineTo(210, 114); c.closePath(); c.fill();
    c.fillStyle = '#8d8a56'; c.beginPath(); c.moveTo(0, 214); c.bezierCurveTo(150, 190, 330, 232, w, 200); c.lineTo(w, h); c.lineTo(0, h); c.fill(); c.fillStyle = '#a89a5e'; c.beginPath(); c.moveTo(0, 262); c.bezierCurveTo(180, 240, 400, 280, w, 250); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    for (const [x, y, k] of [[70, 226, 1], [498, 216, 1.2], [330, 222, 0.6]]) { c.fillStyle = '#3f3a26'; c.fillRect(x - 3 * k, y - 44 * k, 6 * k, 46 * k); c.beginPath(); c.ellipse(x, y - 48 * k, 40 * k, 11 * k, 0, 0, 7); c.fill(); } for (let i = 0; i < 60; i++) { const x = (i * 97) % w, y = 268 + ((i * 53) % 56); c.strokeStyle = i % 2 ? '#7c7040' : '#c8b878'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y - 11); c.moveTo(x, y); c.lineTo(x - 4, y - 9); c.stroke(); }
    c.fillStyle = '#5a4a34'; c.font = "italic 700 13px Georgia, 'Times New Roman', serif"; c.textAlign = 'right'; c.fillText('this way up', w - 10, h - 8);
  });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.3), decalMaterial(t)); (cloth.material as THREE.Material).userData.own = true; cloth.rotation.y = -PI / 2; cloth.position.set(2.7, 1.68, 0.1); cloth.receiveShadow = true;
  for (const z of [-2.76, 2.96]) { S.box(2.76, 1.72, z, 0.07, 3.44, 0.08, 0xc49a62); S.beam([2.78, 2.2, z], [3.7, 0.03, z], 0.06, 0xc49a62); S.box(3.66, 0.06, z, 0.3, 0.12, 0.26, 0x6f6a62); } S.box(2.76, 3.38, 0.1, 0.07, 0.08, 5.7, 0xc49a62);
  for (const [x, z, k] of [[1.75, -1.75, 1], [1.95, 2.85, 1.15]]) { S.tube([[x, 0, z], [x, 0.4, z], [x, 0.42, z]], [0.17, 0.24, 0.21], 14, 0xe6ddc6); S.tube([[x, 0.2, z], [x, 0.26, z]], [0.21, 0.224], 14, 0x3c4a66, 0, false); S.tube([[x, 0.38, z], [x + 0.03, 1.0 * k, z + 0.02], [x, 1.55 * k, z + 0.05]], [0.05, 0.04, 0.03], 7, 0x6a5134); for (let i = 0; i < 9; i++) { const a = i * 0.698 + z, l = (0.75 + 0.12 * (i % 3)) * k, y = 1.55 * k, p = (u: number, s: number): number[] => { const r = u * l, d = Math.cos(a), e = sin(a), f = s * 0.11 * sin(PI * min(1, u * 0.9 + 0.1)); return [x + d * r - e * f, y + 0.42 * u - 0.95 * u * u - abs(s) * 0.05, z + 0.05 + e * r + d * f]; }; for (let j = 0; j < 4; j++) for (const s of [1, -1]) S.quad(p(j / 4, 0), p((j + 1) / 4, 0), p((j + 1) / 4, s), p(j / 4, s), i % 2 ? 0x4c6b36 : 0x5d7d42, 0, true); } }
  const o = solid(S); root.add(cloth, o); root.visible = false; return { root, dispose: () => { t.dispose(); (cloth.material as THREE.Material).dispose(); cloth.geometry.dispose(); o.geometry.dispose(); root.removeFromParent(); } };
}
