import * as THREE from 'three';
import { PROP, PROP2 } from '../../game/art';
import { propMaterial } from '../../render/materials';
import type { Room } from '../../render/rooms';
import { HALLS } from './ground';
import { FRAMES, S_INNER, S_SHOPS, TUNNELS, WALKS, at, lift, type P2 } from './plan';
import { K_LEFT, X_RIGHT } from './seats';

/** The shared material with lamp light of its own and a share of daylight per vertex. The concourse is far too long and bent for the
 *  boxes of light in rooms.ts, which still cover whoever walks through it. */
const LAMP = '0.52, 0.455, 0.36';
function indoor(double: boolean) {
  const m = propMaterial(double), was = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    was.call(m, s, r);
    s.vertexShader = s.vertexShader.replace('attribute vec4 pcol;', 'attribute vec4 pcol;\nattribute float sky;\nvarying float vSky;').replace('vCol = pcol;', 'vCol = pcol;\nvSky = sky;');
    s.fragmentShader = s.fragmentShader.replace('varying vec4 vCol;', 'varying vec4 vCol;\nvarying float vSky;').replace('vec4 rm = roomAt(vWP);', `vec4 rm = vec4(vec3(${LAMP}) * (1.0 - 0.35 * vSky), vSky);`);
  };
  m.customProgramCacheKey = () => (double ? 'wrigley-indoor2' : 'wrigley-indoor');
  return m;
}
const IN = indoor(false), IN2 = indoor(true);

/** Light the solid parts of a group from inside. `sky` gives the share of daylight at a world position. */
export function lightInside(root: THREE.Object3D, sky: (x: number, y: number, z: number) => number) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || (o.material !== PROP && o.material !== PROP2)) return;
    const p = o.geometry.getAttribute('position'), a = new Float32Array(p.count);
    for (let i = 0; i < a.length; i++) a[i] = sky(p.getX(i) + root.position.x, p.getY(i) + root.position.y, p.getZ(i) + root.position.z);
    o.geometry.setAttribute('sky', new THREE.BufferAttribute(a, 1));
    o.material = o.material === PROP ? IN : IN2;
  });
  return root;
}

/** Where daylight comes into the concourse: x, y, z, strength, reach. */
const HOLES: [number, number, number, number, number][] = [
  ...TUNNELS.map((k): [number, number, number, number, number] => { const [x, z] = at(k, k === 26.5 ? -6.8 : -7.2); return [x, WALKS.lower.y + 0.6 + lift(k), z, k === 26.5 ? 1.15 : 0.95, k === 26.5 ? 4.4 : 3.2]; }),
  ...HALLS.flatMap(([a, b]) => Array.from({ length: b - a }, (_, i): [number, number, number, number, number] => { const [x, z] = at(a + i + 0.5, 30.5); return [x, 9.6, z, 0.75, 7]; })),
  (() => { const [x, z] = at(K_LEFT, 8.4); return [x, 9.4, z, 1, 6]; })(), [X_RIGHT, 7.6, at(FRAMES, 7.6)[1] - 2.6, 1, 6],
];
export function daylight(x: number, y: number, z: number) {
  let n = 0.05;
  for (const [a, b, c, k, r] of HOLES) { const d = ((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2) / (r * r); if (d < 30) n += k / (1 + d) ** 1.6; }
  return Math.min(1, n);
}

/** Boxes of lamp light for people and vehicles in the concourse, and shelter from the rain. They end below the seats. */
export function rooms(): Room[] {
  const box = (k0: number, k1: number, s0: number, s1: number, y1: number): Room => {
    const c = [at(k0, s0), at(k0, s1), at(k1, s1), at(k1, s0)], ux = (c[3][0] + c[2][0] - c[0][0] - c[1][0]) / 2, uz = (c[3][1] + c[2][1] - c[0][1] - c[1][1]) / 2, l = Math.hypot(ux, uz), x = c.reduce((n, p) => n + p[0], 0) / 4, z = c.reduce((n, p) => n + p[1], 0) / 4, e: P2 = [ux / l, uz / l];
    return { x, z, a: Math.atan2(-e[1], e[0]), hx: Math.max(...c.map((p) => Math.abs((p[0] - x) * e[0] + (p[1] - z) * e[1]))), hz: Math.min(...c.map((p) => Math.abs((p[0] - x) * -e[1] + (p[1] - z) * e[0]))), y0: 4.6, y1, color: 0xffe0b8, level: 0.52, keep: 0.14 };
  };
  const list = [[0, 6.5], [6.5, 13], [13, 20.5], [20.5, 24.1], [24.1, 27.8], [27.8, 31.4], [31.4, 37], [37, 44.5], [44.5, FRAMES]].map(([a, b]) => box(a, b, S_INNER, S_SHOPS, 7.95));
  return [...list, ...HALLS.map(([a, b]) => ({ ...box(a, b, S_SHOPS, 25, 11), keep: 0.3 }))];
}
