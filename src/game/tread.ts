import * as THREE from 'three';
import { audio } from '../core/audio';
import type { Fx } from '../render/fx';
import { snowAt, wetAt } from '../render/materials';
import { C, PALETTE } from '../world/classes';
import type { Floor, World } from '../world/world';

/** What a step sounds like and leaves behind, by the ground: dust, spray, snow, prints of shoes. It comes with the feet of the figure, not by the clock. */

const LAWN = new Set<number>([C.LAWN, C.GRASS, C.MEADOW, C.WOODS, C.FLOWERS, C.PITCH]), LOOSE = new Set<number>([C.DIRT, C.INFIELD, C.TRAIL, C.BALLAST, C.PLAYGROUND]), WOOD = new Set<number>([C.BOARDWALK]);
const MANY = 72, LAST = 26, { sin, cos, min, max, random } = Math;

/** Shoe prints: one flat shape many times, which darkens whatever it lies on. */
class Prints {
  readonly mesh: THREE.InstancedMesh;
  private left = new Float32Array(MANY); private deep = new Float32Array(MANY); private next = 0;
  constructor() {
    // Sole and heel from above: ahead, half as wide.
    const P: number[] = [], strip = (rows: number[][]) => { for (let i = 1; i < rows.length; i++) { const [x, w] = rows[i - 1], [u, v] = rows[i]; P.push(x, 0, w, u, 0, v, u, 0, -v, x, 0, w, u, 0, -v, x, 0, -w); } };
    strip([[-0.145, 0.012], [-0.13, 0.031], [-0.095, 0.037], [-0.065, 0.034]]); strip([[-0.05, 0.03], [0, 0.036], [0.05, 0.049], [0.095, 0.05], [0.128, 0.036], [0.146, 0.012]]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    const m = new THREE.MeshBasicMaterial({ blending: THREE.MultiplyBlending, premultipliedAlpha: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    // The ground is drawn a few centimetres above or below where it is worked out: closer to the eye, but in the same place on the screen.
    m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n mvPosition.xyz *= 1.0 - 0.09 / max(0.4, length(mvPosition.xyz)); gl_Position = projectionMatrix * mvPosition;'); };
    this.mesh = new THREE.InstancedMesh(g, m, MANY);
    this.mesh.setColorAt(0, new THREE.Color(1, 1, 1));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 2; this.mesh.count = MANY;
    M.makeScale(0, 0, 0); for (let i = 0; i < MANY; i++) this.mesh.setMatrixAt(i, M);
  }
  /** It shows when the next foot comes down, so that none lies over the shoe that makes it. */
  private due: Parameters<Prints['lay']> | null = null;
  add(...a: Parameters<Prints['lay']>) { this.flush(); this.due = a; }
  flush() { if (this.due) { this.lay(...this.due); this.due = null; } }
  /** `deep` from 0 to 1 is how much darker it is, `slope` how much the ground rises ahead. */
  private lay(x: number, y: number, z: number, yaw: number, slope: number, side: number, deep: number) {
    const i = this.next; this.next = (i + 1) % MANY;
    E.set(0, yaw + Math.PI / 2, Math.atan(slope)); M.compose(V.set(x, y + 0.008, z), Q.setFromEuler(E), S.set(1, 1, side));
    this.mesh.setMatrixAt(i, M); this.mesh.instanceMatrix.needsUpdate = true;
    this.left[i] = LAST; this.deep[i] = deep; this.mesh.visible = true;
  }
  private slow = 0;
  update(dt: number) {
    if (!this.mesh.visible || (this.slow += dt) < 0.1) return;
    let any = false;
    for (let i = 0; i < MANY; i++) { if (this.left[i] <= 0) continue; this.left[i] -= this.slow; const k = 1 - this.deep[i] * min(1, max(0, this.left[i]) / 9); this.mesh.setColorAt(i, T.setRGB(k, k, k)); any = true; }
    this.mesh.instanceColor!.needsUpdate = true; this.mesh.visible = any; this.slow = 0;
  }
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), V = new THREE.Vector3(), S = new THREE.Vector3(), T = new THREE.Color();

export class Tread {
  /** Somebody asks for steps in this frame: the player is on foot and nothing else makes sounds for them. */
  on = false;
  private prints = new Prints();
  /** Steps with wet shoes that are left. */
  private wet = 0;
  constructor(private world: World, private fx: Fx, private scene: THREE.Object3D, private indoors: () => boolean) { scene.add(this.prints.mesh); }

  /** What a step sounds like on a floor. */
  private sound(f: Floor, snow: boolean) {
    const c = f.cls;
    return f.kind === 'water' ? 'step-water' : c === C.ICE ? 'step-ice' : snow ? 'step-snow' : c === C.SAND && f.kind === 'ground' ? 'step-sand' : LOOSE.has(c) ? (c === C.BALLAST ? 'step-gravel' : 'step-soft') : LAWN.has(c) && f.kind === 'ground' ? 'step-soft'
      : WOOD.has(c) ? 'step-wood' : (f.kind === 'deck' && c !== C.PAVED) || c === C.PLATFORM ? 'step-metal' : c === C.PATH ? 'step-gravel' : 'step';
  }
  private white(f: Floor, x: number, z: number) { return !this.indoors() && snowAt(x, z) > 0.3 && f.kind !== 'roof' && f.cls !== C.PLATFORM && f.cls !== C.ICE; }
  /** Somebody else's step close by. */
  hear(x: number, z: number, most: number, level: number) { const f = this.world.floor(x, z, most); audio.play(this.sound(f, this.white(f, x, z)), level); }

  /** A foot comes down at x, z, on ground not higher than `most`. 0 is the right one; the force is 0.4 for a stroll, 1 for a sprint, more after a jump. */
  step(foot: 0 | 1, force: number, x: number, z: number, most: number, yaw: number) {
    if (!this.on) return;
    this.prints.flush();
    const W = this.world, f = W.floor(x, z, most), s = W.surface(x, z), c = f.cls, y = W.footing(x, z, most), out = !this.indoors(), F = this.fx, L = 0.4 + 0.6 * min(1.5, force), ax = -sin(yaw), az = -cos(yaw), X = x + ax * 0.054, Z = z + az * 0.054, side = foot ? -1 : 1;
    const snow = this.white(f, X, Z), soaked = out && wetAt(X, Z) > 0.45, slope = (W.footing(X + ax * 0.1, Z + az * 0.1, most) - W.footing(X - ax * 0.1, Z - az * 0.1, most)) / 0.2, sound = this.sound(f, snow), print = (deep: number) => { if (Math.abs(slope) < 0.5) this.prints.add(X, y, Z, yaw - side * 0.1, slope, side, deep); };
    if (f.kind === 'water') {
      audio.play(sound, L * min(1, 0.6 + s.y - f.y));
      F.burst(x, s.y + 0.02, z, 5 + Math.round(5 * force), 0.7 + 1.1 * force, { life: 0.5, size: 0.055, color: 0xe6f4f8, alpha: 0.65, fall: 9, up: 1.2 + 1.2 * force });
      F.foam.add(x, s.y + 0.02, z, 0.12 + 0.1 * force, 0.7, 0.4, 0.5);
      this.wet = 16; return;
    }
    audio.play(sound, L);
    if (snow) {
      if (force > 0.5) F.burst(X, y + 0.03, Z, 3 + Math.round(3 * force), 0.5 + 0.6 * force, { life: 0.55, size: 0.07, color: 0xf6fafc, alpha: 0.6, fall: 4, up: 0.8 * force });
      print(0.3);
    } else if (sound === 'step-sand') {
      if (!soaked && force > 0.45) this.dust(X, y, Z, ax, az, force, 0xe9d9ae);
      print(0.24);
    } else if (LOOSE.has(c)) {
      if (!soaked && force > 0.6) this.dust(X, y, Z, ax, az, force, PALETTE[c]);
      if (c === C.INFIELD) print(0.12);
    } else if (sound === 'step' || sound === 'step-gravel' || sound === 'step-wood') {
      if (soaked) { audio.play('step-water', 0.25 * L); if (force > 0.55) F.burst(x, y + 0.01, z, 3 + Math.round(3 * force), 0.6 + 0.8 * force, { life: 0.35, size: 0.035, color: 0xd9e6ec, alpha: 0.5, fall: 9, up: 0.9 * force }); } else if (this.wet > 0) print(0.3 * min(1, this.wet / 10));
    }
    if (this.wet > 0) this.wet--;
  }
  /** Only what a step leaves behind in snow, for somebody who walks without a sound. */
  mark(foot: 0 | 1, x: number, z: number, most: number, yaw: number) {
    const W = this.world, X = x - sin(yaw) * 0.054, Z = z - cos(yaw) * 0.054, side = foot ? -1 : 1; if (!this.white(W.floor(x, z, most), x, z)) return;
    this.others.flush(); this.others.add(X, W.footing(x, z, most), Z, yaw - side * 0.1, 0, side, 0.3);
  }
  private get others() { if (!this.second) { this.second = new Prints(); this.scene.add(this.second.mesh); } return this.second; }
  private second: Prints | null = null;
  /** Kicked up behind the heel. */
  private dust(x: number, y: number, z: number, ax: number, az: number, force: number, color: number) { for (let i = 0; i < 2 + Math.round(2 * force); i++) this.fx.add(x + (random() - 0.5) * 0.12, y + 0.03, z + (random() - 0.5) * 0.12, -ax * 0.5 * force + (random() - 0.5) * 0.5, 0.25 + 0.35 * random() * force, -az * 0.5 * force + (random() - 0.5) * 0.5, 0.5 + 0.3 * random(), 0.09, color, 0.26, 0.42, 0.5); }

  update(dt: number) { this.on = false; this.prints.update(dt); this.second?.update(dt); }
}
