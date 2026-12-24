import * as THREE from 'three';
import { Builder } from '../../game/builder';
import { DISPLAY, M, paint, panel, solid } from '../../game/art';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import type { World } from '../../world/world';
import { HAND } from '../dryer/row';
import { SWEPT } from '../lawn/kit';
import type { Star } from './map';

/** Half the width of a star, how high its frame stands, and the level of the walkway to its middle. */
export const SIZE = 6, HIGH = 0.46, WALK = 0.5;
/** Where the switch box stands, and where one stands in front of it, from the middle of the star: east and south. */
export const BOX = [5.95, 1.3] as const, REACH = [6.75, 1.3] as const;
/** How far the red lies on the roof around a star. */
const LIGHT = 15;

/** The outline: a point due north, then clockwise, twelve corners. `r` is the reach of its points. */
export const outline = (r: number): [number, number][] => Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6, q = i % 2 ? r * 0.366 : r; return [Math.sin(a) * q, -Math.cos(a) * q]; });

/** How bright the tubes are, and how: 0 steady, 1 running along `dir`, 2 from the points to the middle. */
export interface Glow { level: { value: number }; way: { value: THREE.Vector3 }; at: { value: number } }
export const glow = (): Glow => ({ level: { value: 0 }, way: { value: new THREE.Vector3() }, at: { value: 0 } });
/** Seconds between two waves. */
export const BEAT = 1.15;

/** Light along the star at one spot, x and z from its middle. `uWay.z` is the kind. */
const WAVE = /* glsl */ `
uniform float uLevel, uAt; uniform vec3 uWay;
float wave(vec2 p) {
  if (uWay.z < 0.5) return 1.0;
  float s = uWay.z < 1.5 ? dot(p, uWay.xy) / ${SIZE.toFixed(1)} : 1.0 - 2.0 * length(p) / ${SIZE.toFixed(1)}, d = (s - (uAt * 3.4 - 1.7)) / (uWay.z < 1.5 ? 0.34 : 0.42);
  return 0.16 + 1.2 * exp(-d * d);
}`;

/** Tubes that burn: white at heart, red at the rim. By day paler. */
function tubes(g: Glow) {
  return new THREE.ShaderMaterial({
    name: 'flag-tubes', uniforms: { uNight: U.uNight, uLevel: g.level, uAt: g.at, uWay: g.way } as never,
    vertexShader: 'varying vec3 vN, vV; varying vec2 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; vP = position.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uNight; varying vec3 vN, vV; varying vec2 vP; ${WAVE}
      void main() { float f = abs(dot(normalize(vN), normalize(vV))), b = uLevel * wave(vP);
        vec3 c = mix(vec3(0.95, 0.02, 0.015), vec3(1.0, 0.50, 0.38), pow(f, 3.0) * min(1.0, b)) * (0.10 + b * mix(0.85, 1.2, uNight));
        gl_FragColor = vec4(c + vec3(0.40, 0.030, 0.030) * (1.0 - uNight) * (1.0 - 0.6 * min(1.0, uLevel)), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** Red light on the roof, strongest under the tubes. It ends where the roof ends, and snow shows more of it than tar. */
function shine(g: Glow) {
  return new THREE.ShaderMaterial({
    name: 'flag-shine', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uNight: U.uNight, uSnow: U.uSnow, uLevel: g.level, uAt: g.at, uWay: g.way } as never,
    vertexShader: 'attribute float rim; varying float vRim; varying vec2 vP; void main() { vRim = rim; vP = position.xz; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uNight, uSnow; varying float vRim; varying vec2 vP; ${WAVE}
      void main() { float r = length(vP), k = 1.0 - smoothstep(0.0, 1.0, r / ${LIGHT.toFixed(1)}); k = k * k * 0.9 + 0.35 * exp(-pow((r - 3.6) / 2.4, 2.0));
        gl_FragColor = vec4(vec3(1.0, 0.045, 0.03) * k * uLevel * (0.4 + 0.6 * wave(vP)) * mix(0.03, 1.0, uNight) * mix(0.16, 0.62, uSnow) * vRim, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** The glow of the lit stars in the air, one soft point each, for the street below, the L and whoever flies. One draw call, never far enough away to be left out. */
export class Halos {
  readonly points: THREE.Points;
  private level: THREE.BufferAttribute;
  private u = { uScale: { value: 400 }, uNight: U.uNight, uFog: U.uFog };
  constructor(at: readonly (readonly [number, number, number])[]) {
    const g = new THREE.BufferGeometry(); this.level = new THREE.BufferAttribute(new Float32Array(at.length), 1); this.level.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(at.flat()), 3)); g.setAttribute('level', this.level);
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      name: 'flag-halos', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u as never,
      vertexShader: `attribute float level; uniform float uScale, uNight; uniform vec2 uFog; varying float a, vLow;
        void main() { vec4 p = viewMatrix * vec4(position, 1.0); float d = length(p.xyz);
          a = level * uNight * mix(1.0, exp(-pow(max(d - uFog.x, 0.0) * uFog.y, 1.2)), 0.7) * smoothstep(6.0, 40.0, d) * mix(0.36, 0.8, smoothstep(200.0, 1500.0, d)) * mix(1.0, 0.35, smoothstep(0.75, 0.97, (cameraPosition.y - position.y) / d) * smoothstep(1500.0, 300.0, d)); // from above one sees the star itself
          vLow = smoothstep(0.0, 6.0, position.y - cameraPosition.y) * (1.0 - smoothstep(200.0, 500.0, d)); a *= 1.0 - 0.35 * vLow;
          a *= 1.0 - smoothstep(-3.0, 3.0, cameraPosition.y - position.y) * (1.0 - smoothstep(90.0, 260.0, d)); // close by and from above the roof would cut it off in a line
          p.xyz *= 1.0 - min(10.0, 0.4 * d) / max(d, 1.0) * (1.0 - smoothstep(300.0, 900.0, d)); // it stands in the crowns beside the roof too
          gl_Position = projectionMatrix * p; gl_PointSize = level < 0.01 ? 0.0 : clamp(uScale * projectionMatrix[1][1] * 34.0 / max(d, 1.0), 5.0, 511.0); }`,
      fragmentShader: `varying float a, vLow; void main() { float g = 1.0 - length(gl_PointCoord - 0.5) * 2.0; if (g <= 0.0) discard;
        float up = 1.0 - vLow * smoothstep(0.36, 0.54, gl_PointCoord.y); // from the street it stands over the edge of the roof and not on the walls
        gl_FragColor = vec4(vec3(1.0, 0.05, 0.03) * a * up * mix(g * g * 0.8 + pow(g, 6.0), g * g * g * 1.1, vLow), 1.0);
        #include <colorspace_fragment>
      }`,
    }));
    this.points.frustumCulled = false; this.points.renderOrder = 6; this.points.name = 'flag-halos'; this.points.visible = false;
    this.points.onBeforeRender = (r) => { this.u.uScale.value = r.getDrawingBufferSize(BUFFER).y * 0.5; };
  }
  set(i: number, v: number) { if (Math.abs(this.level.getX(i) - v) > 0.004) { this.level.setX(i, v); this.level.needsUpdate = true; } }
}
const BUFFER = new THREE.Vector2();

const STEEL = 0x4b4f52, RED = 0xcf1f2b, FACE = 0xc01b27, GRAY = 0x8d9294;
/** What the applicants for the fifth star were. */
const ASKED = ['The atom.', 'The 2016 Olympics.', 'The 2016 Olympics.', 'Deep dish.', 'My brother-in-law.'];

function plate(l: readonly string[]) {
  return paint(384, 256, (c, w, h) => {
    c.fillStyle = '#d9d8d0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2b2d2f'; c.lineWidth = 6; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#23262a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [x, y] of [[24, 24], [w - 24, 24], [24, h - 24], [w - 24, h - 24]]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
    l.forEach((s, i) => { let q = i ? 56 : 74; c.font = `800 ${q}px ${DISPLAY}`; q *= Math.min(1, (w * 0.82) / (c.measureText(s).width || 1)); c.font = `800 ${q}px ${DISPLAY}`; c.fillText(s, w / 2, h * [0.27, 0.54, 0.78][i]); });
  });
}
const sheet = () => paint(360, 512, (c, w, h) => {
  c.fillStyle = '#f2efe3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a9c0d6'; c.lineWidth = 2; for (let y = 150; y < h - 20; y += 62) { c.beginPath(); c.moveTo(18, y); c.lineTo(w - 18, y); c.stroke(); }
  c.fillStyle = '#23262a'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `800 58px ${DISPLAY}`; c.fillText('Applications.', 26, 88);
  const how: [string, string, number][] = [['#24407c', `italic 400 44px ${HAND}`, -0.03], ['#8a2a22', `700 38px ${HAND}`, 0.02], ['#24407c', `400 38px Georgia, serif`, -0.015], ['#2e5a34', `400 48px ${HAND}`, 0.03], ['#333', `italic 400 42px Georgia, serif`, -0.02]];
  ASKED.forEach((s, i) => {
    const [ink, font, tilt] = how[i], y = 200 + i * 62; c.save(); c.translate(30, y); c.rotate(tilt); c.fillStyle = c.strokeStyle = ink; c.font = font; c.fillText(s, 0, -6, w - 60);
    const l = Math.min(w - 60, c.measureText(s).width); c.strokeStyle = '#b3202a'; c.globalAlpha = 0.75; c.lineWidth = 3; c.beginPath(); c.moveTo(-6, -14 + (i % 2) * 5); c.quadraticCurveTo(l / 2, -24 + i * 3, l + 8, -15); c.stroke(); if (i === 2) { c.beginPath(); c.moveTo(-4, -8); c.lineTo(l + 4, -22); c.stroke(); } c.restore();
  });
});

/** The painted sheet, in twelve pieces from the middle: that is what one sees by day, from far off. */
export function face(S: Shape, h: number, x = 0, z = 0) { const p = outline(SIZE); p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % 12]; S.quad([x + a, h, z + b], [x, h, z], [x + c, h, z + d], [x + c, h, z + d], FACE); }); }

/** What one star is made of, for whoever moves it. */
export interface Roof extends Built { lever: THREE.Object3D }

/** Steel frame, red trays and tubes, a walkway to the middle, and a gray box with a lever. `bare`: only the frame, and a clipboard. */
export function roof(w: World, s: Star, y: number, light: Glow, o: { bare: boolean; plate: readonly string[]; on: () => number }): Roof {
  const B = new Builder(s.x, y, s.z, 0), D = B.draw, out = outline(SIZE), mid = outline(SIZE - 0.62), T = new Shape(), extra: THREE.Object3D[] = [];
  // Legs and beams.
  out.forEach(([x, z], i) => {
    const [u, v] = out[(i + 1) % 12], [a, b] = mid[i], q = i % 2 ? 1 : 0.97;
    D.box(x * q, 0.02, z * q, 0.3, 0.04, 0.3, 0x3b3d3f); D.beam([x * q, 0, z * q], [x * q, HIGH - 0.1, z * q], 0.07, STEEL); D.beam([x * 0.985, HIGH - 0.12, z * 0.985], [u * 0.985, HIGH - 0.12, v * 0.985], 0.07, STEEL); D.beam([x, HIGH - 0.12, z], [a, HIGH - 0.12, b], 0.05, STEEL);
    if (i % 2) D.beam([x, HIGH - 0.13, z], [0, HIGH - 0.13, 0], 0.06, STEEL);
  });
  if (!o.bare) { const R = new Shape(); face(R, HIGH - 0.09); out.forEach(([x, z], i) => {
    const j = (i + 1) % 12, [u, v] = out[j], [a, b] = mid[i], [c, d] = mid[j], h = HIGH - 0.07, lip = HIGH - 0.01;
    R.quad([x, h, z], [a, h, b], [c, h, d], [u, h, v], RED, M.SHOW); D.quad([x, h - 0.03, z], [u, h - 0.03, v], [c, h - 0.03, d], [a, h - 0.03, b], STEEL); // a tray, open at the top
    R.quad([x, h - 0.03, z], [x, lip, z], [u, lip, v], [u, h - 0.03, v], RED, M.SHOW, true); R.quad([a, h - 0.03, b], [c, h - 0.03, d], [c, lip, d], [a, lip, b], RED, M.SHOW, true);
    D.quad([a, h - 0.05, b], [c, h - 0.05, d], [0, h - 0.05, 0], [0, h - 0.05, 0], STEEL);
  }); const m = solid(R); m.material = SWEPT; extra.push(m); } // snow does not stay on it
  if (!o.bare) for (const k of [0.17, 0.45]) { // two tubes side by side, bent at every corner
    const p = outline(SIZE - k), l = p.map(([x, z]) => [x, HIGH - 0.015, z]), n: number[][] = [];
    l.forEach((q, i) => { const a = l[(i + 11) % 12], b = l[(i + 1) % 12], e = (r: number[]) => { const g = Math.hypot(r[0] - q[0], r[2] - q[2]), m = 0.09 / g; return [q[0] + (r[0] - q[0]) * m, q[1], q[2] + (r[2] - q[2]) * m]; }; n.push(e(a), e(b)); });
    n.push(n[0]); T.tube(n, n.map(() => 0.042), 7, 0xffffff);
  }
  // The walkway, from the east through the notch between two points, and a round place in the middle.
  const G = 0x9a9d9c; B.floor(1.0, -0.45, 6.2, 0.45, WALK, G, M.PUNCHED, 0.045); D.box(6.42, 0.22, 0, 0.42, 0.05, 0.9, G, M.PUNCHED); B.floors.quad(B.world(6.2, 0.25, -0.45), B.world(6.65, 0.25, -0.45), B.world(6.65, 0.25, 0.45), B.world(6.2, 0.25, 0.45), 0.05);
  for (const z of [-0.45, 0.45]) { D.beam([1.0, WALK - 0.03, z], [6.2, WALK - 0.03, z], 0.05, STEEL); for (const x of [2.7, 4.3, 6.1]) D.beam([x, 0, z], [x, WALK - 0.04, z], 0.05, STEEL); D.beam([6.62, 0, z], [6.62, 0.2, z], 0.04, STEEL); }
  const ring = Array.from({ length: 12 }, (_, i): [number, number] => [Math.cos((i * Math.PI) / 6 + 0.26) * 1.25, Math.sin((i * Math.PI) / 6 + 0.26) * 1.25]);
  ring.forEach(([x, z], i) => { const [u, v] = ring[(i + 1) % 12]; D.quad([0, WALK, 0], [u, WALK, v], [x, WALK, z], [x, WALK, z], G, M.PUNCHED); D.quad([x, WALK - 0.06, z], [x, WALK, z], [u, WALK, v], [u, WALK - 0.06, v], STEEL, 0, true); if (i % 3 === 0) D.beam([x * 0.95, 0, z * 0.95], [x * 0.95, WALK - 0.05, z * 0.95], 0.06, STEEL); });
  for (const [a, b, c, d] of [[-1.2, -0.62, 1.05, 0.62], [-0.62, -1.2, 0.62, 1.2]]) B.floors.quad(B.world(a, WALK, b), B.world(c, WALK, b), B.world(c, WALK, d), B.world(a, WALK, d), 0.05);
  // The box.
  const [bx, bz] = BOX, lever = new THREE.Group(), L = new Shape();
  D.box(bx, 0.02, bz, 0.34, 0.04, 0.34, 0x3b3d3f); D.beam([bx, 0, bz], [bx, 0.8, bz], 0.09, STEEL); D.box(bx, 1.12, bz, 0.24, 0.66, 0.46, GRAY, M.GLOSS); D.box(bx, 1.47, bz, 0.3, 0.04, 0.52, 0x7b8082); D.beam([bx - 0.02, 0.1, bz], [bx - 0.75, 0.1, bz], 0.04, STEEL); B.post(bx, bz, 0.22, 0, 1.5);
  if (!o.bare) {
    D.box(bx, 1.17, bz + 0.25, 0.12, 0.2, 0.05, STEEL); L.box(0, 0, 0.0, 0.07, 0.07, 0.07, STEEL); L.beam([0, 0, 0.03], [0, 0.27, 0.05], 0.03, STEEL); L.ball(0, 0.3, 0.05, 0.042, 0.055, 0.042, 8, RED, M.GLOSS); lever.add(solid(L)); lever.position.set(bx, 1.17, bz + 0.3); extra.push(lever);
    const p = panel(plate(o.plate), 0.42, 0.28); p.position.set(bx + 0.127, 1.24, bz); extra.push(p);
  } else {
    const p = panel(plate(o.plate), 0.36, 0.24); p.position.set(bx + 0.127, 1.28, bz); extra.push(p);
    const c = new THREE.Group(), C = new Shape(); C.box(0, 0, 0, 0.012, 0.52, 0.37, 0x7a5636); C.box(0.012, 0.25, 0, 0.02, 0.04, 0.14, 0xb7babb, M.METAL); C.beam([0, 0.26, 0], [-0.03, 0.42, 0.05], 0.006, 0xe2dcc8); const l = panel(sheet(), 0.335, 0.476); l.position.set(0.0095, -0.012, 0); c.add(solid(C), l);
    c.position.set(bx + 0.145, 0.9, bz); c.rotation.set(0.05, 0, 0); extra.push(c);
  }
  const own = (m: THREE.ShaderMaterial) => { m.userData.own = true; return m; };
  let lit: THREE.Mesh | null = null;
  if (!o.bare) {
    lit = new THREE.Mesh(solid(T).geometry, own(tubes(light))); lit.name = 'flag-tubes'; extra.push(lit);
    const prism = w.floor(s.x, s.z, y + 0.3).prism, f = prism?.rings[0];
    if (f) { // red on the roof: a fan that fades just before the parapet, or it would pass for something on the walls (`tests/sim/houses.sim.mjs`)
      const wall = (x: number, z: number) => { let m = 1e9; for (let e = f.length - 2, h = 0; h < f.length; e = h, h += 2) { const ax = f[e] - s.x, az = f[e + 1] - s.z, ux = f[h] - f[e], uz = f[h + 1] - f[e + 1], t = Math.min(1, Math.max(0, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); m = Math.min(m, Math.hypot(x - ax - ux * t, z - az - uz * t)); } return m; };
      const N = 72, p: number[] = [0, 0, 0], k: number[] = [1], idx: number[] = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); let d = LIGHT + 0.7;
        for (let e = f.length - 2, h = 0; h < f.length; e = h, h += 2) { const ax = f[e] - s.x, az = f[e + 1] - s.z, ux = f[h] - f[e], uz = f[h + 1] - f[e + 1], w = c * uz - q * ux; if (Math.abs(w) < 1e-9) continue; const t = (ax * uz - az * ux) / w, v = (ax * q - az * c) / w; if (t > 0 && t < d && v >= 0 && v <= 1) d = t; }
        for (d -= 0.7; d > 1.5 && wall(c * d, q * d) < 0.8;) d -= 0.1; // so far from every wall, not only along the ray
        p.push(c * (d - 1), 0, q * (d - 1), c * d, 0, q * d); k.push(1, 0); const A = 1 + i * 2, Z = 1 + ((i + 1) % N) * 2; idx.push(0, Z, A, A, Z, A + 1, Z, Z + 1, A + 1);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('rim', new THREE.Float32BufferAttribute(k, 1)); g.setIndex(idx); const m = new THREE.Mesh(g, own(shine(light)));
      m.position.y = 0.035; m.renderOrder = 3; m.name = 'flag-shine'; extra.push(m);
    }
  }
  const b = B.built({ extra, update: () => { const k = o.on(); lever.rotation.x = 0.7 - 1.4 * k; } });
  return Object.assign(b, { lever });
}
