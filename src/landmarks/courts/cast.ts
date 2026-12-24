import * as THREE from 'three';
import { geometry } from '../../render/models';
import { lambert, U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { needed, type Block } from './shade';

/** Alpha codes: a basketball, its seams are drawn per pixel, and the yellow felt of a tennis ball, which still shows in the dark. CITY is a basketball in blue and white with red stars. */
export const SEAMS = 70, FELT = 71, CITY = 72;

const TURN = /* glsl */ `
attribute float bone;
vec3 spin(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
`;

/** Things that move, drawn together in one call: each part has its own place, turn and size. */
export class Cast {
  readonly mesh: THREE.Mesh;
  /** Two per part: place and size, then the turn. */
  private at: THREE.Vector4[];
  /** Where each part ends in the list of corners, for showing only some of them. */
  readonly ends: number[] = [];
  private depth: THREE.MeshDepthMaterial;
  /** What is drawn now, from corner to corner, and the simple shapes that throw the shadows. */
  private drawn: [number, number];
  private dark: (Block & { part: number })[] = [];

  /** Each part draws itself around its own origin. `x`, `z` is a point nearby that the numbers are counted from.
   *  `shades` are simpler shapes for the shadows of some parts; the others throw none. */
  constructor(parts: ((S: Shape) => void)[], readonly x: number, readonly z: number, shades: [part: number, draw: (S: Shape) => void][] = []) {
    const S = new Shape(), bone: number[] = [], n = parts.length;
    parts.forEach((f, i) => { const a = S.v; S.at(0, 0, 0); f(S); for (let v = a; v < S.v; v++) bone.push(i); this.ends.push(S.idx.n); });
    for (const [part, f] of shades) { const a = S.v, from = S.idx.n; S.at(0, 0, 0); f(S); for (let v = a; v < S.v; v++) bone.push(part); this.dark.push({ part, from, to: S.idx.n, x: 0, y: 0, z: 0, r: 0.7, h: 3 }); }
    const g = geometry(S.done());
    g.setAttribute('bone', new THREE.Float32BufferAttribute(bone, 1));
    this.at = Array.from({ length: n * 2 }, (_, i) => new THREE.Vector4(0, 0, 0, i % 2 ? 1 : 0));
    const uniforms = { uBones: { value: this.at } }, head = `uniform vec4 uBones[${n * 2}];\n${TURN}`, move = 'int bi = int(bone + 0.5) * 2; transformed = uBones[bi].xyz + spin(uBones[bi + 1], position * uBones[bi].w);';
    const m = lambert({
      name: `courtcast${n}`,
      vHead: `attribute vec4 pcol;\nvarying vec4 vCol;\nvarying vec3 vP;\n${head}`,
      vNormal: 'vec3 objectNormal = spin(uBones[int(bone + 0.5) * 2 + 1], normal);',
      vBegin: `vCol = pcol; vP = position;\n${move}`,
      fHead: 'varying vec4 vCol;\nvarying vec3 vP;',
      color: `int k = int(vCol.a * 255.0 + 0.5);
        vec3 c = pow(vCol.rgb, vec3(2.2));
        if (k == ${SEAMS} || k == ${CITY}) {
          vec3 p = normalize(vP);
          if (k == ${CITY}) {
            c = p.x * p.y * (abs(p.z) - 0.752) > 0.0 ? vec3(0.27, 0.62, 0.85) : vec3(0.86);
            // One six-pointed star at each end.
            float r = length(p.xy), a = abs(mod(atan(p.y, p.x), 1.0472) - 0.5236); if (r < 0.34 && r * (cos(a) + 1.05 * sin(a)) < 0.19) c = vec3(0.72, 0.01, 0.03);
          }
          float e = max(length(fwidth(p)), 1e-3), d = min(min(abs(p.x), abs(p.y)), abs(acos(clamp(abs(p.z), 0.0, 1.0)) - 0.72));
          c *= 0.90 + 0.20 * h31(floor(p * 60.0)) * (1.0 - smoothstep(0.02, 0.08, e));
          c = mix(c, vec3(0.018, 0.013, 0.011), clamp((0.034 - d) / e + 0.5, 0.0, 1.0) * min(1.0, 0.09 / e));
        }
        diffuseColor.rgb = gDry > 0.5 ? c : c * (1.0 - uWet * (0.12 + 0.26 * smoothstep(0.45, 0.85, n.y)));`, // it gets wet, but no snow lies on what is moving
      glow: `totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, 0.0) * 0.9;
        if (int(vCol.a * 255.0 + 0.5) == ${FELT}) totalEmissiveRadiance += diffuseColor.rgb * 0.34 * uNight;`,
      uniforms,
    });
    m.userData.own = true;
    this.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    this.depth.customProgramCacheKey = () => `courtcast-depth${n}`;
    this.depth.onBeforeCompile = (s) => { Object.assign(s.uniforms, uniforms, { uTime: U.uTime }); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${head}`).replace('#include <begin_vertex>', `vec3 transformed;\n${move}`); };
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.customDepthMaterial = this.depth;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.position.set(x, 0, z);
    this.drawn = [0, this.ends[n - 1]];
    this.range(...this.drawn);
    this.mesh.onBeforeShadow = (_r, _o, eye, map) => { const [a, b] = needed(this.shown(), eye, map); g.setDrawRange(a, b - a); };
    this.mesh.onAfterShadow = () => { this.range(...this.drawn); };
  }
  /** Shadow shapes of the parts that are on now. */
  private *shown() {
    for (const b of this.dark) {
      const q = this.at[b.part * 2], e = this.ends[b.part];
      if (q.w <= 0 || e <= this.drawn[0] || e > this.drawn[1]) continue;
      b.x = this.x + q.x; b.y = q.y; b.z = this.z + q.z;
      yield b;
    }
  }

  /** Place a part in the world. Size 0 hides it. */
  put(i: number, x: number, y: number, z: number, q: THREE.Quaternion, size = 1) { this.at[i * 2].set(x - this.x, y, z - this.z, size); this.at[i * 2 + 1].set(q.x, q.y, q.z, q.w); }
  hide(i: number) { this.at[i * 2].w = 0; }
  height(i: number) { return this.at[i * 2].y; }
  /** Draw only the corners between two numbers from `ends`. */
  range(from: number, to: number) { this.drawn = [from, to]; this.mesh.geometry.setDrawRange(from, to - from); }
  dispose() { this.depth.dispose(); }
}

/** A basketball around the origin, rounder for the hands than for lying about. */
export const basketball = (n: number, color = 0xd0692b) => (S: Shape) => S.ball(0, 0, 0, 0.12, 0.12, 0.12, n, color, SEAMS);
/** One that counts two. */
export const cityball = (n: number) => (S: Shape) => S.ball(0, 0, 0, 0.12, 0.12, 0.12, n, 0xffffff, CITY);
