import * as THREE from 'three';
import { U } from './materials';

/** The turning beam on the old soap company tower by the Drake, lit for airmen in 1930 and seen far over the lake: two sheets of light that face the eye, one draw call, nothing to update. */
export function searchlight(x: number, y: number, z: number): THREE.Mesh {
  const g = new THREE.BufferGeometry(), p: number[] = [], idx: number[] = [], N = 6;
  for (const s of [1, -1]) { const o = p.length / 3; for (let i = 0; i <= N; i++) for (const w of [-1, 1]) p.push((i / N) ** 1.6, w, s); for (let i = 0; i < N; i++) { const a = o + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    name: 'searchlight', transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTime: U.uTime, uNight: U.uNight, uFog: U.uFog, uAt: { value: new THREE.Vector3(x, y, z) } },
    // Position: how far out, which side of the middle, and whether it is the long beam or the short one behind it.
    vertexShader: `uniform float uTime, uNight; uniform vec2 uFog; uniform vec3 uAt; varying vec3 vB;
      void main() {
        float a = uTime * 0.16, far = position.z > 0.0 ? 1900.0 : 420.0, t = position.x;
        vec3 d = vec3(cos(a), 0.045, sin(a)) * position.z; d.y = 0.045; vec3 c = uAt + d * (t * far), v = normalize(cameraPosition - c), s = normalize(cross(d, v) + 1e-4);
        vec3 w = c + s * position.y * (1.6 + t * far * 0.036);
        float off = max(distance(w, cameraPosition) - uFog.x, 0.0) * uFog.y;
        vB = vec3(position.y, t, smoothstep(0.55, 1.0, uNight) * exp(-pow(off, 1.2)) * (position.z > 0.0 ? 0.24 : 0.10) * smoothstep(0.0, 0.12, length(cross(normalize(d), v))) * (1.0 - smoothstep(900.0, 2400.0, cameraPosition.y))); // not across the flag, see landmarks/flag
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: `varying vec3 vB; void main() { float e = 1.0 - abs(vB.x); gl_FragColor = vec4(vec3(0.92, 0.95, 1.0) * (vB.z * e * e * pow(1.0 - vB.y, 1.5)), 1.0);
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false; m.renderOrder = 7; m.name = 'searchlight'; m.matrixAutoUpdate = false;
  return m;
}
