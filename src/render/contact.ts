import * as THREE from 'three';
import { U } from './materials';

/** The soft darkness under something that stands on the ground, a car above all: one flat quad for each, drawn over the ground. Without it cars hover on a grey day.
 *  `place` is shader code that turns `q`, a corner from -1 to 1, into the place `p` in the world. */
export function contactMaterial(name: string, place: string, head = '') {
  return new THREE.ShaderMaterial({
    name: `contact-${name}`, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { uFog: U.uFog },
    vertexShader: `${head}\nvarying vec2 vQ; varying float vD; void main() { vec2 q = position.xz; vec3 p; float dark = 1.0;\n${place}\nvQ = q; vec4 e = viewMatrix * vec4(p, 1.0); vD = dark * (1.0 - smoothstep(60.0, 130.0, -e.z)); gl_Position = projectionMatrix * e; }`,
    fragmentShader: `varying vec2 vQ; varying float vD; void main() { vec2 a = abs(vQ); float d = (1.0 - smoothstep(0.62, 1.0, a.x)) * (1.0 - smoothstep(0.42, 1.0, a.y)); gl_FragColor = vec4(0.012, 0.014, 0.022, 0.62 * d * vD); }`,
  });
}
export const quad = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
/** Under parked cars, as an instance of `Spread`: x runs along the car. */
export const parkedShade = () => contactMaterial('parked', 'p = (modelMatrix * instanceMatrix * vec4(q.x * 2.62, 0.05, q.y * 1.28, 1.0)).xyz;');
