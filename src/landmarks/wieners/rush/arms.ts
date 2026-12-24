import * as THREE from 'three';
import type { Look } from '../../../core/save';
import { dress } from '../../../anim/body';
import { Body, type V3 } from '../../../anim/rig';
import { Bend, bends, JOINTS, PARTS, SKIN } from '../../../anim/skin';
import { fingers, type Pose, type Reach, reach, trunk } from '../../../anim/solve';
import { food } from './light';

/** The player's own arms at work, in what they wear, on the same bones as the figure. Nothing else of the body is drawn: whoever looks over the counter sees two sleeves and two hands. */
export interface Hand { at: V3; palm: V3; tips: V3; grip: number; point?: number }
/** The dogs are larger than life, and so are the hands. */
const BIG = 1.12, OUT_R: V3 = [0.1, 0.35, 1], OUT_L: V3 = [0.1, 0.35, -1];
const SHOW = ['upperR', 'foreR', 'handR', 'upperL', 'foreL', 'handL'].reduce((m, p) => m & ~(1 << PARTS.indexOf(p as (typeof PARTS)[number])), (1 << PARTS.length) - 1);

export class Arms {
  readonly root = new THREE.Group();
  private mesh: THREE.Mesh; private tex = bends(1, JOINTS); private bend = new Bend(JOINTS, this.tex.image.data as Float32Array); private body = new Body();
  private trunk: Pose = { hip: [0, 0.9, 0], lean: 0, twist: 0, hands: [[0, 0, 0], [0, 0, 0]], feet: [[0, 0, 0.1], [0, 0, -0.1]] };
  private palm = new THREE.Vector3(); private turn = new THREE.Quaternion();
  look = '';
  constructor(l: Look) {
    const m = food('arms', { skip: 0b00110, bend: { name: 'arms', head: `${SKIN}\nuniform int uHide;`, call: 'skin(ivec2(0));\nif (((uHide >> int(rig.w + 0.5)) & 1) == 1) pv = vec3(0.0, -9.0, 0.0);', uniforms: { uBend: { value: this.tex }, uHide: { value: SHOW } } } });
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), m); this.mesh.frustumCulled = false; this.root.add(this.mesh); this.root.name = 'arms'; this.root.scale.setScalar(BIG);
    this.wear(l);
  }
  wear(l: Look) { const k = JSON.stringify(l); if (k === this.look) return; this.look = k; const { geometry, print } = dress(l); print?.geometry.dispose(); this.mesh.geometry.dispose(); this.mesh.geometry = geometry; }

  /** Bring both hands to places of the hut, with the shoulders at x, y and to both sides of z. They stay below the edge of the picture: there is no trunk between them. */
  pose(x: number, y: number, z: number, twist: number, right: Hand, left: Hand) {
    const { body: b, bend: B, root: R, wish: w, trunk: t } = this;
    R.position.set(x, y - 1.32 * BIG, z); t.twist = twist; trunk(b, t);
    for (const i of [0, 1] as const) {
      const h = i ? left : right, a = w.at as V3;
      a[0] = (h.at[0] - x) / BIG; a[1] = (h.at[1] - R.position.y) / BIG; a[2] = (h.at[2] - z) / BIG;
      w.bend = i ? OUT_L : OUT_R; w.palm = h.palm; w.tips = h.tips; w.grip = h.grip; reach(b, i, w); fingers(B, i, h.grip, h.point ?? 0);
    }
    B.set(b); this.tex.needsUpdate = true;
  }
  private wish: Reach = { at: [0, 0, 0] };
  /** The middle of a palm in the frame of the hut, wherever the arm really got to. */
  spot(i: 0 | 1, o: V3): V3 { this.hold(i, this.probe); o[0] = this.probe.position.x; o[1] = this.probe.position.y; o[2] = this.probe.position.z; return o; }
  private probe = new THREE.Object3D();
  /** Put something there, turned like the hand: it hangs along -y with the thumb toward +x. */
  hold(i: 0 | 1, o: THREE.Object3D, off: V3 = [0, -0.075, 0]) {
    const j = i ? 12 : 8, p = this.body.p, w = this.body.w;
    this.turn.set(w[j * 4], w[j * 4 + 1], w[j * 4 + 2], w[j * 4 + 3]);
    this.palm.set(off[0], off[1], off[2] + (i ? 0.02 : -0.02)).applyQuaternion(this.turn);
    o.position.set(p[j * 3] + this.palm.x, p[j * 3 + 1] + this.palm.y, p[j * 3 + 2] + this.palm.z).multiplyScalar(BIG).add(this.root.position); o.quaternion.copy(this.turn);
  }
  dispose() { this.root.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.tex.dispose(); }
}
