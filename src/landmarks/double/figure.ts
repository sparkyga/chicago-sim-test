import * as THREE from 'three';
import type { Look } from '../../core/save';
import { Avatar } from '../../game/avatar';

/** The player's figure a second time. Whatever hangs on the first one hangs on this one, and it can come and go. */
export class Second extends Avatar {
  private worn = ''; private copies: { from: THREE.Object3D; to: THREE.Object3D }[] = []; private sign = '';
  constructor(look: Look) { super(look, 11); this.worn = Second.key(look); this.root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) m.transparent = true; }); }
  private static key(l: Look) { return `${l.skin},${l.hair},${l.hairColor},${l.top},${l.bottom},${l.hat},${l.glasses}`; }
  /** Clothes change on both in the same picture. */
  same(look: Look, coat = false) { if (coat !== this.coat) { this.wrap(coat); this.alpha = -1; } const k = Second.key(look); if (k !== this.worn) { this.worn = k; this.dress(look); this.alpha = -1; } }
  /** Things in the hands and on the back. They share shapes and materials with the real ones, which may change them while this goes on. */
  carry(o: Avatar | null) {
    let sign = ''; if (o) for (const n in o.figure.sockets) for (const c of o.figure.sockets[n].children) sign += `${n}${c.id},`;
    if (sign !== this.sign) { this.sign = sign; for (const c of this.copies) c.to.removeFromParent(); this.copies = []; if (o) for (const n in o.figure.sockets) for (const from of o.figure.sockets[n].children) { const to = from.clone(); to.traverse((q) => { q.userData = { twin: true }; }); this.figure.sockets[n].add(to); this.copies.push({ from, to }); } }
    for (const { from, to } of this.copies) pair(from, to, this.alpha > 0.5);
  }
  private alpha = -1;
  /** 0 is not there. */
  appear(k: number) {
    if (k === this.alpha) return; this.alpha = k; this.root.visible = k > 0.01;
    this.root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || o.userData.twin) return; const q = m.material as THREE.Material; q.transparent = true; q.opacity = k; m.castShadow = k > 0.5; });
  }
}
function pair(a: THREE.Object3D, b: THREE.Object3D, on: boolean) {
  b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); b.visible = a.visible && on;
  const m = a as THREE.Mesh, n = b as THREE.Mesh; if (m.isMesh) { n.geometry = m.geometry; n.material = m.userData.mat ?? m.material; }
  for (let i = 0; i < a.children.length && i < b.children.length; i++) pair(a.children[i], b.children[i], on);
}
