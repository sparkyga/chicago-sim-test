import * as THREE from 'three';
import type { Look } from '../core/save';
import { bentDepth, decalMaterial, propMaterial, type Bending } from '../render/materials';
import { dress } from './body';
import { B, Body } from './rig';
import { Bend, bends, bent, J, JOINTS, PARTS, SKIN, type Part } from './skin';

/** Joints that carry something: their place and turn can be read, and things can be hung on them. V1 had a stiff part for each, hence the names. */
const SOCKETS: [string, number][] = [['torso', B.hips], ['back', B.chest], ['head', B.head], ...(['R', 'L'] as const).flatMap((s): [string, number][] => [[`thigh${s}`, B[`thigh${s}`]], [`shin${s}`, B[`shin${s}`]], [`foot${s}`, B[`foot${s}`]], [`upper${s}`, B[`upper${s}`]], [`fore${s}`, B[`fore${s}`]], [`hand${s}`, B[`hand${s}`]]])];
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
const bit = (p: Part) => 1 << PARTS.indexOf(p);

/** The player's figure: one skin over the bones of a Body, the picture on the shirt, and sockets for whatever is held or worn. */
export class Figure {
  readonly root = new THREE.Group();
  readonly bend: Bend;
  readonly sockets: Record<string, THREE.Group> = {};
  /** Parts that are not on the screen but still throw their shadow. */
  ghost = 0;
  /** Eyes closed. */
  shut = false;
  private tex = bends(1, JOINTS);
  private uHide = { value: 0 }; private uGone = { value: 0 };
  private skin: THREE.Mesh; private print: THREE.Mesh | null = null;
  private how: Bending;
  /** Everything of the figure is in here, wherever it sits in its frame: a bus driver is five metres ahead of the middle of the bus. */
  private readonly around = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.5);
  readonly depth: THREE.Material;

  constructor() {
    this.bend = new Bend(JOINTS, this.tex.image.data as Float32Array);
    const kind = (hide: { value: number }): Bending => ({ name: 'figure', head: `${SKIN}\nuniform int uHide;`, call: 'skin(ivec2(0));\nif (((uHide >> int(rig.w + 0.5)) & 1) == 1) pv = vec3(0.0);', uniforms: { uBend: { value: this.tex }, uHide: hide } });
    this.how = kind(this.uHide);
    this.depth = bentDepth(kind(this.uGone));
    this.skin = this.mesh(new THREE.BufferGeometry(), propMaterial(false, this.how));
    this.skin.castShadow = true;
    for (const [n] of SOCKETS) this.root.add((this.sockets[n] = new THREE.Group()));
  }

  private mesh(g: THREE.BufferGeometry, m: THREE.Material) {
    const o = new THREE.Mesh(g, m);
    o.receiveShadow = true; o.customDepthMaterial = this.depth;
    o.userData.bent = () => bent(o.geometry, this.bend.data, 0, this.uHide.value);
    this.root.add(o);
    return o;
  }

  /** Put on other clothes; `cold` puts a jacket over short sleeves. */
  dress(look: Look, cold = false) {
    const { geometry, print } = dress(look, cold), { around } = this;
    this.skin.geometry.dispose(); this.skin.geometry = geometry; geometry.boundingSphere = around;
    if (this.print) { this.print.removeFromParent(); this.print.geometry.dispose(); (this.print.material as THREE.Material).dispose(); this.print = null; }
    if (print) { print.geometry.boundingSphere = around; this.print = this.mesh(print.geometry, decalMaterial(print.map, 0, false, this.how)); }
  }

  /** Take over a solved body. Fingers and flaps have been set in `bend` before. */
  set(b: Body) {
    this.bend.set(b); this.around.center.fromArray(b.p, 0);
    this.tex.needsUpdate = true;
    for (const [n, i] of SOCKETS) { const s = this.sockets[n]; s.position.fromArray(b.p, i * 3); s.quaternion.fromArray(b.w, i * 4); }
    // The trunk as a whole, from the hips to the neck, for whoever draws it stiff.
    Y.fromArray(b.p, B.neck * 3).sub(X.fromArray(b.p, 0)).normalize(); Z.set(0, 0, 1).applyQuaternion(this.sockets.back.quaternion); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y);
    this.sockets.torso.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z));
    this.masks();
  }
  /** Which parts are drawn, and which of them throw a shadow. */
  masks() {
    let gone = 0;
    for (const n of PARTS) if (this.sockets[n]?.visible === false) gone |= bit(n) | (n === 'head' ? bit('eyes') | bit('lids') : 0);
    this.uGone.value = gone | bit('lids');
    this.uHide.value = gone | this.ghost | bit(this.shut ? 'eyes' : 'lids');
  }

  /** Only these parts are drawn; all of them throw shadows. */
  only(parts: readonly Part[] | null) { this.ghost = parts ? parts.reduce((m, p) => m & ~bit(p), (1 << PARTS.length) - 1) : 0; }

  dispose() { this.root.removeFromParent(); this.skin.geometry.dispose(); (this.skin.material as THREE.Material).dispose(); this.print?.geometry.dispose(); this.depth.dispose(); this.tex.dispose(); }
}
export { J };
