import * as THREE from 'three';
import { M, PROP, solid } from '../../game/art';
import { lambert, U } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { SWEPT } from '../lawn/kit';

const { sin, cos, PI, min, max, exp } = Math;
/** From the middle of the body to the bottom, the shoulder, the mouth; radius of the body and of the neck. */
export const LOW = 0.085, MOUTH = 0.148, BODY = 0.0318, NECK = 0.0128;
/** It lies on its body and its lip, so the neck points down a little. */
export const REST = 0.115;

/** For what is held in the hands: no snow settles on it, and none on a letter behind glass. */
export const dry = <T extends THREE.Object3D>(o: T) => { o.traverse((m) => { if (m instanceof THREE.Mesh && m.material === PROP) m.material = SWEPT; }); return o; };

/** Clear glass that has been under water: hardly there from the front, bright along its edges, and the sun in it. */
const GLASS = lambert({
  name: 'flask',
  color: `float f = pow(1.0 - abs(dot(n, V)), 2.0); vec3 R = reflect(-V, n);
    float s = pow(max(dot(R, uSunDir), 0.0), 70.0);
    glow = skyAt(R) * (0.10 + 0.62 * f) + uSunCol * s * 1.6;
    diffuseColor.rgb *= 0.55;
    diffuseColor.a = clamp(diffuseColor.a + 0.62 * f + s, 0.0, 0.94);`,
  glow: '',
}, { color: 0xc4d8cf, transparent: true, opacity: 0.10, depthWrite: false, side: THREE.DoubleSide });

/** Eight flat sides below, round from the shoulder up: everybody knows what was in it. */
function flask() {
  const S = new Shape(), n = 24;
  const rows: [number, number, number][] = [[0.012, -LOW, 0], [0.027, -LOW + 0.001, 0.4], [BODY, -LOW + 0.008, 1], [BODY, -0.02, 1], [BODY, 0.012, 1], [0.0298, 0.026, 0.8], [0.0245, 0.052, 0.45], [0.0190, 0.080, 0.15], [0.0150, 0.104, 0], [NECK, 0.122, 0], [NECK, 0.128, 0], [0.0158, 0.130, 0], [0.0158, 0.143, 0], [0.0134, MOUTH, 0], [0.0106, MOUTH - 0.001, 0], [0.0104, 0.12, 0]];
  const at = (i: number, e: number) => { const [r, y, flat] = rows[i], a = (e / n) * 2 * PI, k = ((a + PI / 8) % (PI / 4)) - PI / 8, q = r * (1 + flat * (cos(PI / 8) / cos(k) - 1)); return [cos(a) * q, y, sin(a) * q]; };
  for (let i = 0; i + 1 < rows.length; i++) for (let e = 0; e < n; e++) S.quad(at(i, e + 1), at(i, e), at(i + 1, e), at(i + 1, e + 1), 0xffffff);
  const g = geometry(S.done()), m = new THREE.BufferGeometry();
  // The same corners share their normals, but not across the edges of the flat sides.
  m.setAttribute('position', g.getAttribute('position')); m.setIndex(g.getIndex());
  const N = new Float32Array(g.getAttribute('position').count * 3), P = g.getAttribute('position'), F = g.getAttribute('normal'), key = (i: number) => `${Math.round(P.getX(i) * 4e3)},${Math.round(P.getY(i) * 4e3)},${Math.round(P.getZ(i) * 4e3)}`, by = new Map<string, number[]>();
  for (let i = 0; i < P.count; i++) by.set(key(i), [...(by.get(key(i)) ?? []), i]);
  for (const l of by.values()) for (const i of l) { let x = 0, y = 0, z = 0; for (const j of l) if (F.getX(i) * F.getX(j) + F.getY(i) * F.getY(j) + F.getZ(i) * F.getZ(j) > 0.8) { x += F.getX(j); y += F.getY(j); z += F.getZ(j); } const d = Math.hypot(x, y, z) || 1; N.set([x / d, y / d, z / d], i * 3); }
  m.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.dispose();
  return m;
}

const PAPER = 0xf3eedd, LINE = 0x9fc0d8, RED = 0xc62f2b, DARK = 0x9e2422, WHITE = 0xf1ece0, CORK = 0xb98a5a;
/** A page rolled tight, tied with nothing. Along +y, its middle at the origin. */
export function roll(S: Shape, r = 0.0135, h = 0.128) {
  S.cyl(0, 0, -h / 2, h / 2, r, r * 0.97, 14, PAPER);
  for (let i = 0; i < 8; i++) { const y = -h / 2 + (h * (i + 0.7)) / 8.4; S.cyl(0, 0, y, y + 0.0009, r + 0.00025, r + 0.00025, 12, LINE, 0, false); }
  S.cyl(0, 0, -h / 2 + 0.005, -h / 2 + 0.0062, r + 0.0003, r + 0.0003, 12, 0xdb8f9b, 0, false);
  // The end of the page stands off, and the roll shows its turns.
  S.quad([r * 1.02, -h / 2, 0], [r * 0.98, -h / 2, 0.006], [r * 0.98, h / 2, 0.006], [r * 1.12, h / 2, 0.001], PAPER, 0, true);
  for (const q of [0.62, 0.3]) { S.cyl(0, 0, h / 2, h / 2 + 0.0006, r * q, r * q, 10, 0xcfc6ae); S.cyl(0, 0, h / 2, h / 2 + 0.0009, r * (q - 0.13), r * (q - 0.13), 10, PAPER); }
}

/** A child's mitten, with its cuff at the origin, hanging along -y. Knitted by somebody who can. */
function mitten(S: Shape) {
  S.tube([[0, 0.002, 0], [0, -0.010, 0], [0, -0.031, 0]], [[0.020, 0.012], [0.0235, 0.0135], [0.0225, 0.013]], 12, DARK, M.FABRIC);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; S.beam([cos(a) * 0.0235, -0.004, sin(a) * 0.0138], [cos(a) * 0.0232, -0.030, sin(a) * 0.0135], 0.0024, RED); }
  S.tube([[0, -0.030, 0], [0, -0.052, 0], [0, -0.078, 0], [0, -0.098, 0], [0, -0.109, 0], [0, -0.113, 0]], [[0.026, 0.014], [0.032, 0.0165], [0.0325, 0.0165], [0.027, 0.014], [0.015, 0.009], [0.003, 0.002]], 14, RED, M.FABRIC);
  S.tube([[0, -0.0405, 0], [0, -0.0455, 0]], [[0.0302, 0.0162], [0.0315, 0.0168]], 14, WHITE, M.FABRIC, false);
  S.tube([[0.018, -0.044, 0], [0.034, -0.060, 0.001], [0.043, -0.076, 0.001], [0.045, -0.084, 0.001]], [[0.012, 0.012], [0.0125, 0.0115], [0.0105, 0.0095], [0.003, 0.003]], 9, RED, M.FABRIC);
}

/** The bottle with everything that belongs to it. Its neck points along +y of `root`. */
export class Flask {
  readonly root = new THREE.Group();
  /** Turns about its own axis. */
  readonly body = new THREE.Group();
  readonly page: THREE.Mesh; readonly cork: THREE.Mesh;
  private glove = new THREE.Group();
  /** The mitten as a pendulum: where it hangs, in the world, and how fast that changes. */
  private to = new THREE.Vector3(0, -1, 0); private v = new THREE.Vector3(); private at = new THREE.Vector3(); private was = new THREE.Vector3(); private fresh = true;
  /** 1 while it hangs freely, 0 while it lies on something, and how high that is. */
  free = 0; floor = 0;

  /** `other` is the second one: the same pair of mittens, the other hand. */
  constructor(other = false) {
    const g = new THREE.Mesh(flask(), GLASS), S = new Shape(), P = new Shape(), K = new Shape(), Y = new Shape(), G = new Shape();
    g.renderOrder = 4;
    // What is left of the ketchup, and of the label.
    S.cyl(0, 0, -LOW + 0.003, -LOW + 0.0085, 0.0255, 0.0272, 16, 0x8f2414, M.GLOSS); S.quad([0.0287, -LOW + 0.008, -0.006], [0.0287, -LOW + 0.008, 0.004], [0.0289, -LOW + 0.036, 0.001], [0.0289, -LOW + 0.030, -0.003], 0x9a2a16, M.GLOSS, true);
    const scrap = (a: number, o: [number, number][]) => { const c = cos(a), s = sin(a), d = BODY * cos(PI / 8) + 0.0006, p = o.map(([u, v]) => [d * c - u * s, v, d * s + u * c]); for (let i = 1; i + 1 < p.length; i++) S.quad(p[0], p[i], p[i + 1], p[i + 1], 0xe9e2cc, 0, true); };
    scrap(PI / 8, [[-0.009, -0.055], [0.010, -0.052], [0.0095, -0.030], [0.004, -0.024], [-0.004, -0.031], [-0.0095, -0.038]]); scrap(PI * 0.875, [[-0.010, -0.012], [-0.002, -0.017], [0.0098, -0.008], [0.006, 0.003], [-0.007, 0.001]]);
    roll(P); P.at(0, 0, 0);
    K.tube([[0, 0.128, 0], [0, 0.130, 0], [0, 0.161, 0], [0, 0.163, 0]], [0.0088, 0.0100, 0.0125, 0.0116], 14, CORK); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 0.136 + ((i * 7) % 9) * 0.0027, q = 0.0100 + ((y - 0.13) / 0.031) * 0.0025; K.box(cos(a) * q, y, sin(a) * q, 0.0012, 0.0024, 0.0012, 0x7d5836); }
    this.page = solid(P); this.page.position.set(0.004, -0.012, 0.003); this.page.rotation.z = -0.055;
    this.cork = solid(K);
    // Yarn: twice around the neck, a knot, and a piece to the mitten.
    const ring = (y: number, r: number) => Y.tube(Array.from({ length: 13 }, (_, i) => [cos((i / 12) * 2 * PI) * r, y + sin((i / 12) * 4 * PI) * 0.0006, sin((i / 12) * 2 * PI) * r]), Array(13).fill(0.0019), 5, RED, 0, false);
    ring(0.110, 0.0156); ring(0.1138, 0.0152); Y.ball(0.0165, 0.112, 0, 0.0042, 0.0042, 0.0042, 7, RED); Y.tube([[0.017, 0.112, 0], [0.022, 0.121, 0.006], [0.021, 0.128, 0.010]], [0.0016, 0.0016, 0.0014], 5, RED);
    G.tube([[0, 0.030, 0], [0.002, 0.016, 0], [0.004, 0.001, 0]], [0.0016, 0.0016, 0.0016], 5, RED); mitten(G);
    const wool = solid(G); if (other) { wool.rotation.y = PI; } this.glove.add(wool);
    this.body.add(solid(S), this.page, this.cork, g, solid(Y));
    this.root.add(this.body, this.glove);
    dry(this.root);
    this.glove.traverse((o) => { o.frustumCulled = false; });
  }

  /** The mitten: hangs from the neck and swings, or lies beside it on the ground. Call it once the bottle is in its place. */
  update(dt: number) {
    const { root: R, glove: G, to, v, at, was } = this, q = QA, inv = QB;
    R.updateMatrixWorld();
    q.setFromRotationMatrix(R.matrixWorld); inv.copy(q).invert();
    at.set(0.0165, 0.112, 0).applyQuaternion(this.body.quaternion);
    G.position.copy(at); // where the knot is now, in the frame of the bottle
    at.applyMatrix4(R.matrixWorld);
    if (this.fresh || at.distanceToSquared(was) > 1) { was.copy(at); this.fresh = false; }
    if (dt > 0) {
      // Down, against the way the neck moves; and what it does by itself.
      A.subVectors(was, at).multiplyScalar(min(1.6, 0.16 / dt)); A.y -= 1; A.normalize();
      const h = min(dt, 0.05); v.addScaledVector(B.subVectors(A, to), 95 * h).multiplyScalar(exp(-3.4 * h)); to.addScaledVector(v, h).normalize();
      was.copy(at);
    }
    // Along -y in its own frame; lying down it points away from the bottle and is flat.
    A.copy(to).multiplyScalar(this.free);
    B.set(1, 0, 0).applyQuaternion(q); B.y = 0; B.normalize(); C.set(0, 1, 0).applyQuaternion(q); C.y = 0; C.normalize();
    A.addScaledVector(B.multiplyScalar(0.86).addScaledVector(C, 0.5).setY(-max(-0.1, min(0.9, (at.y - this.floor - 0.013) / 0.1))), 1 - this.free).normalize();
    // Its flat side lies on the ground, or faces wherever the yarn has turned it.
    Z.copy(A).negate();
    if (this.free < 0.5) { X.set(0, 1, 0).addScaledVector(Z, -Z.y).normalize(); G.quaternion.setFromRotationMatrix(MAT.makeBasis(Y.crossVectors(Z, X), Z, X)); } else { X.set(1, 0, 0.3).applyQuaternion(q); X.addScaledVector(Z, -X.dot(Z)).normalize(); G.quaternion.setFromRotationMatrix(MAT.makeBasis(X, Z, Y.crossVectors(X, Z))); }
    G.quaternion.premultiply(inv);
  }

  /** How far the cork is out: 0 in, 1 gone. */
  uncork(k: number) { this.cork.position.y = 0.055 * k * k; this.cork.rotation.set(0.5 * k * k, 0, 0.7 * k * k); this.cork.visible = k < 0.98; }
  dispose() { this.root.removeFromParent(); this.root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); }
}
const QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), MAT = new THREE.Matrix4();

/** Dark sand under something that lies there, one metre across: scale it. The shadows of the game begin a foot above the ground, and without this it would hover. */
export function shade(k = 1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { uNight: U.uNight, uK: { value: k } },
    vertexShader: 'varying vec2 q; void main() { q = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uNight, uK; varying vec2 q; void main() { float r = 1.0 - dot(q, q); if (r <= 0.0) discard; gl_FragColor = vec4(0.10, 0.07, 0.03, uK * min(0.62, r * r * 1.05) * (1.0 - 0.45 * uNight)); }' }));
  m.name = 'shade'; (m.material as THREE.Material).userData.own = true;
  return m;
}

/** Light that flashes up in the glass: a small star with four rays, never less than a few pixels wide, or nobody would see it from the path. */
export class Glint {
  readonly mesh: THREE.Mesh;
  private u = { uK: { value: 0 }, uH: { value: 800 }, uTurn: { value: 0 }, uNight: U.uNight, uSunCol: U.uSunCol, uFog: U.uFog };
  constructor() {
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u,
      vertexShader: `uniform float uK, uH, uTurn; uniform vec2 uFog; varying vec2 q; varying float a;
        void main() { vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); float d = max(0.2, -p.z), px = projectionMatrix[1][1] * uH * 0.5 / d, s = clamp(0.16 * px, 16.0, 46.0) / px;
          float c = cos(uTurn), e = sin(uTurn); q = position.xy; p.xy += mat2(c, e, -e, c) * position.xy * s * (0.4 + 0.6 * uK);
          a = exp(-max(0.0, d - uFog.x) * uFog.y * 1.2) * uK;
          p.xyz *= clamp(1.0 - d / 120.0, 0.3, 0.92); // as large and at the same spot of the picture, only nearer: the sand would cut off its lower half, but a tree or somebody close by hides it
          gl_Position = projectionMatrix * p; }`,
      fragmentShader: `uniform float uNight; uniform vec3 uSunCol; varying vec2 q; varying float a;
        void main() { vec2 p = abs(q); float r = length(q), ray = max(0.0, 1.0 - p.x) * smoothstep(0.075, 0.0, p.y * (1.0 + 5.0 * p.x)) + max(0.0, 1.0 - p.y) * smoothstep(0.075, 0.0, p.x * (1.0 + 5.0 * p.y));
          float l = ray * ray * 1.5 + 1.6 * smoothstep(0.15, 0.0, r) + 0.12 * smoothstep(0.7, 0.0, r);
          vec3 c = mix(vec3(1.0, 0.97, 0.88), vec3(0.62, 0.72, 0.95), uNight) * mix(1.5, 0.55, uNight);
          gl_FragColor = vec4(c * l * a, 1.0); }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; this.mesh.visible = false;
  }
  /** `k` 0 to 1 is how bright, `h` the height of the picture in pixels. */
  show(x: number, y: number, z: number, k: number, h: number) { const m = this.mesh; m.visible = k > 0.004; if (!m.visible) return; m.position.set(x, y, z); this.u.uK.value = k; this.u.uH.value = h; this.u.uTurn.value = 0.12 + k * 0.35; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
/** How bright the glint is at a second of its round of four. */
export const spark = (t: number) => { const s = t % 4; return s < 0.12 ? s / 0.12 : max(0, 1 - (s - 0.12) / 0.5) ** 1.6; };
