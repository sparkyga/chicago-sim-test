import * as THREE from 'three';
import { lambert, U } from '../../render/materials';

/** Thousands of birds in one call: four triangles each, and where every one of them is follows from how far the first has flown. They come over the lake
 *  from the east, a river of them with thin and thick places, that rises and falls on the way. */
export const LONG = 1250, EAST = 820, WEST = 760, SPEED = 34;

export class Flock {
  readonly mesh: THREE.Mesh;
  private flown = { value: 0 }; private at: { value: THREE.Vector3 };
  constructor(x: number, y: number, z: number, few: boolean) {
    const n = few ? 6000 : 22000, G = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4);
    // Nose, tail and two sides of the body; then root and tip of each wing. The third number of a wing is how far out it is.
    const P = [0.21, 0, 0, -0.02, 0, 0.05, -0.27, 0, 0, -0.02, 0, -0.05, /* right */ 0.09, 0, 0.03, -0.07, 0, 0.03, -0.09, 0, 0.36, /* left */ 0.09, 0, -0.03, -0.09, 0, -0.36, -0.07, 0, -0.03];
    G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); G.setIndex([0, 2, 1, 0, 3, 2, 4, 5, 6, 7, 8, 9]);
    let s = 9176; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, bell = () => (r() + r() + r() + r() - 2) / 2;
    for (let i = 0; i < n; i++) {
      // Fewer at the head and the tail, in a dozen strands that wander.
      let u = r(); if (r() < 0.6 && (u < 0.10 || u > 0.93)) u = 0.10 + 0.83 * r();
      const strand = Math.floor(r() * 11), v = (strand - 5) * 15 + bell() * 34; a.set([u, v, bell(), r()], i * 4);
    }
    G.setAttribute('bird', new THREE.InstancedBufferAttribute(a, 4)); G.instanceCount = n;
    this.at = { value: new THREE.Vector3(x, y, z) };
    const m = lambert({
      name: 'flock', uniforms: { uFlown: this.flown, uOrigin: this.at, uWide: { value: few ? 2.5 : 1.75 } },
      vHead: 'attribute vec4 bird; uniform float uFlown, uWide; uniform vec3 uOrigin; varying float vPale;',
      vNormal: 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);',
      vBegin: `{
        float d = uFlown - bird.x * ${LONG.toFixed(1)}, x = ${EAST.toFixed(1)} - d, on = step(0.0, d) * step(-${WEST.toFixed(1)}, x);
        float w = bird.y + 30.0 * sin(x * 0.0042 + bird.x * 5.0) + 13.0 * sin(x * 0.013 + bird.y * 0.08) + 2.2 * sin(uTime * 0.9 + bird.w * 40.0);
        float up = 34.0 + 17.0 * bird.z + 9.0 * sin(x * 0.016 + uFlown * 0.012 + bird.y * 0.015) + 1.2 * sin(uTime * 1.3 + bird.w * 60.0) + 34.0 * smoothstep(120.0, 700.0, abs(x));
        vec3 c = uOrigin + vec3(x, up, w);
        float far = distance(c, cameraPosition), s = max(uWide, far * 0.0046) * on * smoothstep(0.0, 160.0, d) * smoothstep(-${WEST.toFixed(1)}, -${(WEST - 160).toFixed(1)}, x);
        float beat = uTime * (38.0 + 9.0 * bird.w) + bird.w * 250.0, sails = smoothstep(0.55, 0.8, sin(uTime * 0.7 + bird.w * 90.0)), a = mix(sin(beat) * 0.95 + 0.1, 0.18, sails), out_ = abs(position.z) > 0.2 ? 1.0 : 0.0;
        vec3 p = position; p.y += out_ * sin(a) * 0.30; p.z *= mix(1.0, cos(a) * 0.9 + 0.1, out_);
        p.y += 0.05 * p.x * sin(x * 0.016);
        transformed = c + vec3(-p.x, p.y, -p.z) * s; vPale = out_;
      }`,
      fHead: 'varying float vPale;', color: 'diffuseColor.rgb = mix(vec3(0.075, 0.085, 0.115), vec3(0.17, 0.15, 0.15), vPale);',
    }, { side: THREE.DoubleSide });
    m.userData.own = true;
    this.mesh = new THREE.Mesh(G, m); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = false; this.mesh.name = 'flock'; this.mesh.visible = false;
  }
  /** `flown` metres since the first one came in sight. Gives how thick they are over the bench, 0 to 1. */
  update(flown: number) {
    this.flown.value = Math.max(0, flown); this.mesh.visible = flown > 0 && flown < LONG + EAST + WEST;
    const over = flown - EAST, soft = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, k = soft(-70, 150, over) * (1 - soft(LONG - 130, LONG + 60, over));
    U.uFlock.value.set(0.7 * k, flown % 100000); return k;
  }
  dispose() { U.uFlock.value.set(0, 0); }
}
