import * as THREE from 'three';
import { PROP, PROP2 } from '../../game/art';
import { propMaterial, U } from '../../render/materials';
import type { Room } from '../../render/rooms';
import { FLOOD, FLOOD_GLSL } from './flood';
import { HALLS } from './ground';
import { FRAMES, S_INNER, S_SHOPS, TUNNELS, WALKS, at, lift, type P2 } from './plan';
import { K_LEFT, X_RIGHT } from './seats';

/** Light of the ballpark. Two things do not fit the boxes of light in rooms.ts: the concourse, which is long and bent, and the
 *  floodlights, which fill the bowl but not the streets around it. The park's own surfaces work both out for themselves;
 *  the boxes still light the people and vehicles in them. */

type Mode = 'flood' | 'indoor';
const LAMP = '0.52, 0.455, 0.36';
/** The shared material with one of the two lights built in. `indoor` takes a share of daylight per vertex, the attribute `sky`. */
function variant(double: boolean, mode: Mode) {
  const m = propMaterial(double), was = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    was.call(m, s, r);
    if (mode === 'flood') { s.uniforms.uFlood = FLOOD; s.fragmentShader = s.fragmentShader.replace('varying vec4 vCol;', `varying vec4 vCol;\n${FLOOD_GLSL}`).replace('vec4 rm = roomAt(vWP);', 'vec4 rm = vec4(flood(vWP, n), 1.0);'); return; }
    s.vertexShader = s.vertexShader.replace('attribute vec4 pcol;', 'attribute vec4 pcol;\nattribute float sky;\nvarying float vSky;').replace('vCol = pcol;', 'vCol = pcol;\nvSky = sky;');
    s.fragmentShader = s.fragmentShader.replace('varying vec4 vCol;', 'varying vec4 vCol;\nvarying float vSky;').replace('vec4 rm = roomAt(vWP);', `vec4 rm = vec4(vec3(${LAMP}) * (1.0 - 0.35 * vSky), vSky);`).replace('gDry = 1.0 - rm.a;', 'gDry = 1.0;'); // no snow and no puddles in there
  };
  m.customProgramCacheKey = () => `wrigley-${mode}${double ? 2 : ''}`;
  return m;
}
const SET = { flood: [variant(false, 'flood'), variant(true, 'flood')], indoor: [variant(false, 'indoor'), variant(true, 'indoor')] };

/** Light everything solid in a group by the towers. */
export function lightByTowers<T extends { root?: THREE.Object3D }>(b: T): T {
  b.root!.traverse((o) => { if (o instanceof THREE.Mesh && (o.material === PROP || o.material === PROP2)) o.material = SET.flood[o.material === PROP ? 0 : 1]; });
  return b;
}
/** Light the solid parts of a group from inside. `sky` gives the share of daylight at a world position. */
export function lightInside<T extends { root?: THREE.Object3D }>(b: T, sky: (x: number, y: number, z: number) => number): T {
  const root = b.root!;
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || (o.material !== PROP && o.material !== PROP2)) return;
    const p = o.geometry.getAttribute('position'), a = new Float32Array(p.count);
    for (let i = 0; i < a.length; i++) a[i] = sky(p.getX(i) + root.position.x, p.getY(i) + root.position.y, p.getZ(i) + root.position.z);
    o.geometry.setAttribute('sky', new THREE.BufferAttribute(a, 1));
    o.material = SET.indoor[o.material === PROP ? 0 : 1];
  });
  return b;
}

/** Where daylight comes into the concourse: x, y, z, strength, reach. */
const HOLES: [number, number, number, number, number][] = [
  ...TUNNELS.map((k): [number, number, number, number, number] => { const [x, z] = at(k, k === 26.5 ? -6.8 : -7.2); return [x, WALKS.lower.y + 0.6 + lift(k), z, k === 26.5 ? 1.15 : 0.95, k === 26.5 ? 4.4 : 3.2]; }),
  ...HALLS.flatMap(([a, b]) => Array.from({ length: b - a }, (_, i): [number, number, number, number, number] => { const [x, z] = at(a + i + 0.5, 30.5); return [x, 9.6, z, 0.75, 7]; })),
  (() => { const [x, z] = at(K_LEFT, 8.4); return [x, 9.4, z, 1, 6]; })(), [X_RIGHT, 7.6, at(FRAMES, 7.6)[1] - 2.6, 1, 6],
];
export function daylight(x: number, y: number, z: number) {
  let n = 0.05;
  for (const h of HOLES) { const dx = x - h[0], dz = z - h[2], far = h[4] * 5.4; if (dx > far || dx < -far || dz > far || dz < -far) continue; const dy = y - h[1], q = 1 + (dx * dx + dy * dy + dz * dz) / (h[4] * h[4]); n += h[3] / (q * Math.sqrt(q)); }
  return Math.min(1, n);
}

/** Boxes of lamp light for people and vehicles in the concourse, and shelter from the rain. They end below the seats. */
export function concourseRooms(): Room[] {
  const part = (k0: number, k1: number, s0: number, s1: number, y1: number): Room => {
    const c = [at(k0, s0), at(k0, s1), at(k1, s1), at(k1, s0)], ux = (c[3][0] + c[2][0] - c[0][0] - c[1][0]) / 2, uz = (c[3][1] + c[2][1] - c[0][1] - c[1][1]) / 2, l = Math.hypot(ux, uz), x = c.reduce((n, p) => n + p[0], 0) / 4, z = c.reduce((n, p) => n + p[1], 0) / 4, e: P2 = [ux / l, uz / l];
    return { x, z, a: Math.atan2(-e[1], e[0]), hx: Math.max(...c.map((p) => Math.abs((p[0] - x) * e[0] + (p[1] - z) * e[1]))), hz: Math.min(...c.map((p) => Math.abs((p[0] - x) * -e[1] + (p[1] - z) * e[0]))), y0: 4.6, y1, color: 0xffe0b8, level: 0.52, keep: 0.14 };
  };
  const list = [[0, 6.5], [6.5, 13], [13, 20.5], [20.5, 24.1], [24.1, 27.8], [27.8, 31.4], [31.4, 37], [37, 44.5], [44.5, FRAMES]].map(([a, b]) => part(a, b, S_INNER, S_SHOPS, 7.95));
  return [...list, ...HALLS.map(([a, b]) => ({ ...part(a, b, S_SHOPS, 25, 11), keep: 0.3 }))];
}

/** Floodlight for people, vehicles and signs: the field with the stands on both sides, the stands behind the plate, and the
 *  walkways of the bleachers. The shader takes three boxes at a time, and these three stay within the walls. */
const box = (x0: number, x1: number, z0: number, z1: number, y0: number): Room => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, y0, y1: 46, color: 0xfffbee, level: 0, keep: 1 });
export const FLOOD_ROOMS: Room[] = [box(-537, -376.5, -3209, -3072, 3.5), box(-516, -424, -3072, -3046, 3.5), box(-500, -364.5, -3222.5, -3113.5, 12.6)];
/** Bring the floodlights in line with the time of day. Call every frame. `share` is what reaches the player's surroundings, less in the gallery. */
export function floodlights(share = 1) { const n = Math.min(1, Math.max(0, (U.uNight.value - 0.12) / 0.4)); FLOOD.value = n; for (const r of FLOOD_ROOMS) r.level = 0.86 * n * share; }
