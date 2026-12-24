import * as THREE from 'three';
import { cosy } from './light';
import { HIGH, R } from './plan';

/** Somebody holds a finger over the tiny lantern on the table. This is what it looks like from inside the real one: skin in every pane, with ridges as wide as a hand. */
export function fingertip(skin: number) {
  const g = new THREE.CylinderGeometry(R + 0.5, R + 0.5, HIGH + 3, 48, 1, true).translate(0, HIGH / 2, 0), m = cosy('fingertip', { both: true, uniforms: { uClose: { value: 0 }, uSkin: { value: new THREE.Color().setHex(skin, THREE.SRGBColorSpace) } }, vHead: 'uniform float uClose;', vertex: 'P.xz *= 1.0 + 1.6 * (1.0 - uClose); P.y += 11.0 * (1.0 - uClose); N = -normalize(vec3(P.x, 0.0, P.z));', fHead: 'uniform vec3 uSkin;',
    color: 'float a = atan(p.z, p.x); vec2 q = vec2(a * 3.4, (p.y - 3.4) * 0.92); q.x += 0.5 * vnoise(q * 0.5); float r = length(vec2(q.x * 0.55, q.y + 0.18 * q.x * q.x)) * 6.5 + 1.1 * vnoise(q * 0.8), w = fwidth(r), v = mix(0.5 + 0.5 * sin(r * 6.2832), 0.5, smoothstep(0.3, 0.9, w)); c = uSkin * mix(vec3(0.62, 0.46, 0.40), vec3(1.06, 0.94, 0.90), v) * (0.9 + 0.2 * vnoise(q * 3.0)); glow = uSkin * vec3(1.0, 0.34, 0.22) * 0.13 * (0.6 + 0.4 * v);' });
  const o = new THREE.Mesh(g, m); o.visible = false; o.frustumCulled = false; return o;
}
