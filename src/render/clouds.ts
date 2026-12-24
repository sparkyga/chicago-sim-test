import * as THREE from 'three';
import { LIB } from './glsl';
import { U } from './materials';

/** Kilometres of sky that repeat around the eye, how many clouds are in them, and how high they float. */
const SPAN = 26000, MANY = 60, BASE = 1650;

/** One heap of cloud, about a unit wide: a row of big lumps on a flat floor, smaller ones on top. x, y, z, radius. */
function heap(rnd: () => number): number[][] {
  const out: number[][] = [], n = 4 + Math.floor(rnd() * 3), long = 0.42 + 0.20 * rnd(), top = rnd() * 0.7 - 0.35;
  for (let i = 0; i < n; i++) {
    const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, r = (0.24 - 0.11 * Math.abs(u - top) ** 1.4) * (0.85 + 0.3 * rnd());
    out.push([u * long, r * 0.30, (rnd() - 0.5) * 0.18, r]);
    if (Math.abs(u) < 0.75) out.push([u * long * 0.8 + (rnd() - 0.5) * 0.08, r * (0.9 + 0.35 * rnd()), (rnd() - 0.5) * 0.16, r * (0.62 + 0.2 * rnd())]);
  }
  out.push([top * long + 0.02, 0.36 + 0.08 * rnd(), 0, 0.12 + 0.05 * rnd()], [-long * 1.18, 0.02, 0.03, 0.07 + 0.04 * rnd()], [long * 1.2, 0.02, -0.04, 0.06 + 0.05 * rnd()]);
  return out;
}

/** Clouds with a body, cut like the trees: lumps of flat faces, a floor that is level, all in one draw call. They stand in the world, so one passes under them.
 *  The lid of a grey day and the high streaks are painted on the sky itself, see atmosphere.ts. */
export class Clouds {
  readonly mesh: THREE.Mesh;
  /** `uAmt` share of them that is there, `uTall` how far they tower, `uSize` how wide they are; `uFrom` the sun even when it is below the horizon. */
  readonly u = {
    uAmt: { value: 0.2 }, uTall: { value: 1 }, uSize: { value: 1 }, uAt: { value: new THREE.Vector2() }, uFrom: { value: new THREE.Vector3(0, 1, 0) },
    uLitC: { value: new THREE.Color() }, uShadeC: { value: new THREE.Color() }, uTownC: { value: new THREE.Color() }, uVeil: { value: 0 },
  };
  private ranks: number[] = [];
  private g = new THREE.InstancedBufferGeometry();

  constructor() {
    let s = 5167; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, ball = new THREE.IcosahedronGeometry(1, 1), P = ball.getAttribute('position') as THREE.BufferAttribute, face = new Float32Array(P.count * 3);
    const lump = (v: number) => 1 + 0.13 * (((Math.sin(v * 91.7) * 43758.5453) % 1 + 1) % 1 - 0.5), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) { a.fromBufferAttribute(P, i); a.multiplyScalar(lump(Math.round(a.x * 50) + Math.round(a.y * 50) * 1.7 + Math.round(a.z * 50) * 3.1)); P.setXYZ(i, a.x, a.y, a.z); }
    for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); c.fromBufferAttribute(P, i + 2).sub(a); b.cross(c).normalize(); for (let k = 0; k < 3; k++) face.set([b.x, b.y, b.z], (i + k) * 3); }
    const at: number[] = [], lie: number[] = [];
    for (let k = 0; k < MANY; k++) { // sorted by rank, so that a clear sky draws only the first of them
      const x = rnd(), z = rnd(), big = rnd(), rank = (k + 0.5) / MANY;
      for (const [px, py, pz, r] of heap(rnd)) { at.push(x, z, rank, big); lie.push(px, py, pz, r); this.ranks.push(rank); }
    }
    const { g } = this;
    g.setAttribute('position', P); g.setAttribute('face', new THREE.BufferAttribute(face, 3));
    g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(at), 4)); g.setAttribute('lie', new THREE.InstancedBufferAttribute(new Float32Array(lie), 4));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      name: 'clouds', uniforms: { ...U, ...this.u } as never,
      vertexShader: `attribute vec3 face; attribute vec4 at, lie; uniform float uAmt, uTall, uSize, uAged; uniform vec2 uAt; uniform vec3 uFrom;
        varying vec3 vP; flat varying vec3 vK;
        void main() {
          vec2 q = mod(at.xy * ${SPAN.toFixed(1)} + uAt - cameraPosition.xz, ${SPAN.toFixed(1)}) - ${(SPAN / 2).toFixed(1)};
          float far = length(q), S = mix(1400.0, 3300.0, at.w * at.w) * uSize * smoothstep(at.z - 0.05, at.z + 0.05, uAmt) * smoothstep(${(SPAN / 2).toFixed(1)}, ${(SPAN * 0.42).toFixed(1)}, far);
          float turn = at.w * 41.0, c = cos(turn), s = sin(turn), tall = uTall * (0.75 + 0.5 * fract(at.w * 7.3));
          vec3 p = position * lie.w + lie.xyz, f = normalize(face / vec3(1.0, tall, 1.0));
          p.y = max(p.y, 0.0) * tall;
          p.xz = mat2(c, s, -s, c) * p.xz; f.xz = mat2(c, s, -s, c) * f.xz;
          vP = vec3(cameraPosition.x + q.x, ${BASE.toFixed(1)} + 350.0 * fract(at.w * 3.7), cameraPosition.z + q.y) + p * S;
          // Lit from the side of the sun, darker toward the floor; the floor itself gets only what the ground throws back.
          float d = dot(f, uFrom), up = clamp(p.y / (0.42 * tall), 0.0, 1.0);
          vK = vec3(clamp(smoothstep(-0.35, 0.75, d) * (0.45 + 0.55 * up) + 0.30 * up * max(f.y, 0.0), 0.0, 1.0), up, 1.0 - abs(d));
          if (S < 1.0 || uAged > 0.5) { // on the plates of 1909 the sky stayed empty
            gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
          gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
        }`,
      fragmentShader: `varying vec3 vP; flat varying vec3 vK; uniform vec3 uFrom, uLitC, uShadeC, uTownC; uniform float uVeil;
        ${LIB}
        void main() {
          vec3 v = vP - cameraPosition; float r = length(v); v /= r;
          float s = max(dot(v, uFrom), 0.0);
          vec3 c = mix(uShadeC, uLitC, vK.x);
          c += uSunCol * pow(s, 10.0) * 0.16 * (0.4 + 0.6 * vK.y); // light comes through toward the sun
          c += uTownC * (1.0 - vK.y); // the city from below
          float f = max(uVeil, 0.05 + 0.95 * smoothstep(4000.0, 13000.0, r));
          gl_FragColor = vec4(mix(c, skyAt(vec3(v.x, max(v.y, 0.0), v.z)), f), 1.0);
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.name = 'clouds'; this.mesh.renderOrder = 899; // before the sky, behind the city
    ball.dispose();
  }

  /** Draw no more than what is in the sky. Phones get less than half as many, each a little larger. */
  show(amount: number, size: number, lite: boolean) {
    const k = lite ? 0.45 : 1; this.u.uAmt.value = amount * k; this.u.uSize.value = size * (lite ? 1.2 : 1);
    let n = 0; while (n < this.ranks.length && this.ranks[n] - 0.05 < this.u.uAmt.value) n++;
    this.g.instanceCount = n; this.mesh.visible = n > 0 && amount > 0.005 && this.u.uVeil.value < 0.98;
  }
}
