import * as THREE from 'three';
import { M, solid } from '../../game/art';
import { ANKLE, HIP, type Pose } from '../../game/avatar';
import type { Act, Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import { ease } from '../shows/kit';
import { dry } from './glass';

const { sin, cos, min, PI } = Math, OWN = 1.045;

/** The player's flashlight, held out over the water, with a little of its beam in the damp air. Its light goes along +y. */
export class Torch {
  readonly root = new THREE.Group();
  private beam: THREE.Mesh; private glass: THREE.Mesh;
  private u = { uK: { value: 0 } };
  constructor() {
    const S = new Shape(), L = new Shape(), Y = 0xe2b52c, D = 0x26282b;
    S.tube([[0, -0.085, 0], [0, -0.080, 0], [0, 0.045, 0], [0, 0.062, 0], [0, 0.092, 0], [0, 0.098, 0]], [0.0150, 0.0168, 0.0168, 0.0262, 0.0275, 0.0262], 14, Y); for (const y of [-0.055, -0.03, -0.005, 0.02]) S.cyl(0, 0, y, y + 0.006, 0.0178, 0.0178, 14, D, 0, false); S.cyl(0, 0, 0.088, 0.0995, 0.0282, 0.0282, 14, D, 0, false); S.box(0.0175, 0.03, 0, 0.006, 0.018, 0.010, D);
    L.cyl(0, 0, 0.0985, 0.0988, 0.0250, 0.0250, 16, 0xfff3cf, M.LIT);
    this.glass = solid(L);
    const g = new THREE.CylinderGeometry(0.62, 0.024, 5.5, 20, 6, true).translate(0, 2.75 + 0.099, 0);
    this.beam = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: this.u,
      vertexShader: 'varying float d; varying float f; void main() { d = (position.y - 0.099) / 5.5; vec4 p = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); f = abs(dot(n, normalize(-p.xyz))); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform float uK; varying float d; varying float f; void main() { float a = uK * pow(1.0 - d, 2.2) * f * f * 0.30; gl_FragColor = vec4(vec3(1.0, 0.92, 0.72) * a, 1.0); }' }));
    this.beam.frustumCulled = false; this.beam.renderOrder = 9;
    this.root.add(solid(S), this.glass, this.beam); dry(this.root);
    this.set(false);
  }
  set(on: boolean) { this.u.uK.value = on ? 1 : 0; this.beam.visible = this.glass.visible = on; }
  dispose() { this.root.removeFromParent(); this.root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); (this.beam.material as THREE.Material).dispose(); }
}

/** Standing at the water with the lamp in hand; `up` 1 holds it out, 0 lets it hang. */
export const POSE = (up: number, t: number): Pose => ({
  hip: [0, HIP, 0.008 * sin(t * 0.7)], lean: 0.02, twist: 0.10 * up, look: 0,
  hands: [[0.05 + 0.46 * up, 0.86 + 0.55 * up, 0.27 - 0.09 * up], [0.05, 0.86, -0.26]], bar: [[0.35 + 0.65 * up, -0.9 + 0.93 * up, 0], null], palm: [null, null], grip: [0.92, 0.3],
  feet: [[-0.06, ANKLE, 0.12], [0.08, ANKLE, -0.12]], toe: [0, 0],
});

/** Stand still, hold the lamp out over the lake, and look. The caller says how long: `up` is asked every frame for how high the arm is, and `over` whether it is all done. Looking around is free, leaving too. */
export function stand(g: Game, o: { yaw: number; up: () => number; over: () => boolean; still: boolean; leave: () => void; cancel: () => void }): Act {
  const P = g.player, torch = new Torch(), Q = new THREE.Quaternion(), A = new THREE.Vector3(), B = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), from = P.yaw;
  let t = 0, back = 0.13, over = false, body = P.yaw;
  const neck: [number, number, number] = [0, 0, 0], end = () => { if (over) return; over = true; torch.dispose(); };
  torch.root.name = 'bottle-torch'; g.stage.scene.add(torch.root);
  const act: Act = {
    music: 'none', keys: [], easy: true, own: 'own',
    update: (dt) => {
      const I = g.input; t += dt;
      P.vx = P.vz = P.vy = 0; P.grounded = true; P.y = g.world.floor(P.x, P.z, P.y + 0.6).y; P.eyeY += (P.y + 1.66 - P.eyeY) * min(1, dt * 8);
      if (I.hit('KeyE') || I.hit('Backspace') || (!o.still && t > 0.6 && (Math.hypot(...I.move()) > 0.3 || I.hit('Space')))) { I.eat('KeyE'); end(); o.leave(); if (g.act === act) g.act = null; return; }
      // The eyes go to where she is, by themselves, for the first moments.
      if (t < 2.4) { const k = min(1, dt * 2.4); P.yaw += Math.atan2(sin(o.yaw - P.yaw), cos(o.yaw - P.yaw)) * k; P.pitch += (0.01 - P.pitch) * k; }
      if (o.over()) { end(); if (g.act === act) g.act = null; }
    },
    pose: (dt) => {
      if (over) return;
      const V = g.avatar, R = V.root, first = g.first, up = o.up();
      R.visible = true;
      body = from + Math.atan2(sin(o.yaw - from), cos(o.yaw - from)) * ease(t, 0, 0.8);
      const n = V.joint('neck', neck); back += (n[0] * OWN + 0.13 - back) * min(1, dt * 6);
      const yaw = first ? P.yaw : body, b = first ? back : 0;
      R.scale.setScalar(first ? OWN : 1); R.position.set(P.x + sin(yaw) * b, P.y, P.z + cos(yaw) * b); R.rotation.set(0, yaw + PI / 2, 0);
      V.update(dt, 'ride', 0, { pose: POSE(up, t) });
      R.updateMatrixWorld(true);
      const h = V.hand(0); h.updateWorldMatrix(true, false);
      A.set(0.004, -0.070, -0.030).applyMatrix4(h.matrixWorld);
      B.set(0.35 + 0.65 * up, -0.9 + 0.93 * up, 0).normalize().transformDirection(R.matrixWorld);
      torch.root.position.copy(A).addScaledVector(B, 0.03); torch.root.quaternion.copy(Q.setFromUnitVectors(Y, B)); torch.set(g.garage.lit);
    },
    cancel: () => { end(); o.cancel(); },
  };
  return act;
}
