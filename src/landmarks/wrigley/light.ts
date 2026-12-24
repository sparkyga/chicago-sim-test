import * as THREE from 'three';
import { PROP, PROP2 } from '../../game/art';
import { propMaterial, U } from '../../render/materials';
import type { Room, Rooms } from '../../render/rooms';
import { FLOOD, FLOOD_GLSL } from './flood';
import { HALLS } from './ground';
import { FRAMES, RAMPS, S_INNER, S_SHOPS, TUNNELS, WALKS, at, lift, locate, type P2 } from './plan';
import { K_LEFT, X_RIGHT } from './seats';

/** Light of the ballpark. Two things do not fit the boxes of light in rooms.ts: the concourse, which is long and bent, and the
 *  floodlights, which fill the bowl but not the streets around it. The park's own surfaces work both out for themselves;
 *  the boxes still light the people and vehicles in them. */

type Mode = 'flood' | 'gallery' | 'indoor';
const LAMP = '0.52, 0.455, 0.36';
/** The two closed blocks with the ramps: middle, direction along the stands, half length. They reach from 18.5 to 31 m behind the edge of the roof. */
const HOUSES = RAMPS.map((r) => { const p = at(Math.min(r.a, r.b), 24.75), q = at(Math.max(r.a, r.b), 24.75), l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { x: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, ex: (q[0] - p[0]) / l, ez: (q[1] - p[1]) / l, h: l / 2 + 0.1 }; });
const f = (v: number) => v.toFixed(3);
const HOUSE_GLSL = HOUSES.map((h) => `{ vec2 d = vWP.xz - vec2(${f(h.x)}, ${f(h.z)}), e = vec2(${f(h.ex)}, ${f(h.ez)}); if (abs(dot(d, e)) < ${f(h.h)} && abs(d.x * e.y - d.y * e.x) < 6.35) rm = mix(vec4(${LAMP}, 0.14), rm, smoothstep(13.4, 15.9, vWP.y)); }`).join('\n');
/** Replace a line of the shared shader, and say so if it is no longer there. */
const swap = (code: string, was: string, now: string) => { if (!code.includes(was)) console.error(`Wrigley Field: the shared shader has no "${was}" any more, so its light is wrong`); return code.replace(was, now); };
/** The shared material with one of the two lights built in. `indoor` takes a share of daylight per vertex, the attribute `sky`. */
function variant(double: boolean, mode: Mode) {
  const m = propMaterial(double), was = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    was.call(m, s, r);
    if (mode !== 'indoor') {
      s.uniforms.uFlood = FLOOD;
      s.fragmentShader = swap(swap(swap(s.fragmentShader, 'varying vec4 vCol;', `varying vec4 vCol;\n${FLOOD_GLSL}`), 'vec4 rm = roomAt(vWP);', `vec4 rm = vec4(flood(vWP, n), 1.0);\n${mode === 'gallery' ? HOUSE_GLSL : ''}`), 'gDry = 1.0 - rm.a;', 'gDry = roofed(vWP, n);');
      return;
    }
    s.vertexShader = swap(swap(s.vertexShader, 'attribute vec4 pcol;', 'attribute vec4 pcol;\nattribute float sky;\nvarying float vSky;'), 'vCol = pcol;', 'vCol = pcol;\nvSky = sky;');
    s.fragmentShader = swap(swap(swap(s.fragmentShader, 'varying vec4 vCol;', 'varying vec4 vCol;\nvarying float vSky;'), 'vec4 rm = roomAt(vWP);', `vec4 rm = vec4(vec3(${LAMP}) * (1.0 - 0.35 * vSky), vSky);`), 'gDry = 1.0 - rm.a;', 'gDry = 1.0;'); // no snow and no puddles in there
  };
  m.customProgramCacheKey = () => `wrigley-${mode}${double ? 2 : ''}`;
  return m;
}
const pair = (m: Mode) => [variant(false, m), variant(true, m)], SET = { flood: pair('flood'), gallery: pair('gallery'), indoor: pair('indoor') };

/** Light everything solid in a group by the towers. `gallery` is for the ramps too, which are closed in and always lit by lamps. */
export function lightByTowers<T extends { root?: THREE.Object3D }>(b: T, mode: 'flood' | 'gallery' = 'flood'): T {
  b.root!.traverse((o) => { if (o instanceof THREE.Mesh && (o.material === PROP || o.material === PROP2)) o.material = SET[mode][o.material === PROP ? 0 : 1]; });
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
/** Somebody has turned the floodlights down: 0 as ever, 1 out. Whoever sets it sets it back. */
export const DOWN = { value: 0 };
/** Bring the floodlights in line with the time of day. Call every frame. */
export function floodlights() { const n = Math.min(1, Math.max(0, (U.uNight.value - 0.12) / 0.4)) * (1 - DOWN.value); FLOOD.value = n; for (const r of FLOOD_ROOMS) r.level = 0.86 * n; }

/** Behind the stands, in the gallery and on its ramps, a box of lamp light goes along with the player. It is one box that moves,
 *  so that the floodlights keep their places in the shader. */
const BEHIND: Room = { x: 0, z: 0, a: 0, hx: 14, hz: 6.4, y0: 0, y1: 0, color: 0xffdfae, level: 0, keep: 1 };
let behind = false;
export function lampsBehind(rooms: Rooms, on: boolean, x: number, y: number, z: number) {
  const h = on && y < 15.6 ? HOUSES.find((q) => { const dx = x - q.x, dz = z - q.z; return Math.abs(dx * q.ex + dz * q.ez) < q.h && Math.abs(dx * q.ez - dz * q.ex) < 6.35; }) : undefined;
  if (h) Object.assign(BEHIND, { x: h.x, z: h.z, a: Math.atan2(-h.ez, h.ex), hx: h.h, y0: 4.6, y1: 15.7, level: 0.5, keep: 0.14 });
  else if (on && y > 14) { const { k } = locate(x, z), p = at(k, 24.4), a = at(k - 0.2, 24.4), b = at(k + 0.2, 24.4); Object.assign(BEHIND, { x: p[0], z: p[1], a: Math.atan2(-(b[1] - a[1]), b[0] - a[0]), hx: 14, y0: 14, y1: 24, level: 0.4 * FLOOD.value, keep: 1 }); }
  else on = false;
  if (on !== behind) { behind = on; if (on) rooms.add(BEHIND); else rooms.remove(BEHIND); }
}
