import * as THREE from 'three';
import { lambert, U } from '../../render/materials';
import type { Model } from '../zoo/rig';
import type { Lie } from './moves';
import type { Puppet } from '../../anim/puppet';
import { COATS, SHADE, SKINNED } from './shader';

/** What an animal says of itself besides its bones. The names are places in the list. */
export const NUMS = 13;
export const X = 0, Y = 1, Z = 2, /** 0 faces north, positive turns left. */ YAW = 3, /** For whoever clings to a trunk: the whole body turned. */ PITCH = 4, ROLL = 5, SIZE = 6, LOOK = 7, WHO = 8, /** Wings folded 0, spread 1, and the tail. */ OPEN = 9, FAN = 10, /** A coat on a dog: 0 none, else which one, and how high its hips are where it was drawn. */ DRESS = 11, HIPS = 12;

/** One look: the body at rest and with its wings spread, close up and from afar. All looks of a plan have the same structure. */
export interface Look { near: [Model, Model]; far: [Model, Model] }

const ROWS = 4, /** Numbers per animal on the graphics card. */ EACH = 12;
/** All looks of one body plan in a table on the graphics card. A vertex knows its number, an animal its look, so that every
 *  kind of bird can be drawn in one go. */
class Skins {
  readonly tex: THREE.DataTexture;
  readonly index: [Uint16Array, Uint16Array];
  readonly count: [number, number];

  constructor(looks: Look[]) {
    const [vn, vf] = (this.count = [looks[0].near[0].v, looks[0].far[0].v]), w = vn + vf, T = new Float32Array(w * looks.length * ROWS * 4);
    const id = (m: Model, i: number) => m.rig[i * 3] * 65536 + m.rig[i * 3 + 1] * 1024 + Math.round(m.rig[i * 3 + 2] * 1023), pack = (a: number, b: number, c: number) => a * 65536 + b * 256 + c;
    looks.forEach((l, k) => {
      for (const [set, from] of [[l.near, 0], [l.far, vn]] as const) {
        const [a, b] = set;
        const same = (m: Model) => { const I = looks[0][from ? 'far' : 'near'][0].idx; return m.idx.length === I.length && m.idx.every((v, i) => v === I[i]); };
        if (a.v !== (from ? vf : vn) || b.v !== a.v || !same(a) || !same(b)) throw new Error(`look ${k} differs in structure: ${a.v}, ${b.v}`);
        for (let i = 0; i < a.v; i++) {
          const at = (r: number) => ((k * ROWS + r) * w + from + i) * 4, m = b.mark, u = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255);
          T.set([a.pos[i * 3], a.pos[i * 3 + 1], a.pos[i * 3 + 2], id(a, i)], at(0));
          T.set([b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2], pack(a.col[i * 4], a.col[i * 4 + 1], a.col[i * 4 + 2])], at(1));
          T.set([a.nrm[i * 3], a.nrm[i * 3 + 1], a.nrm[i * 3 + 2], pack(a.col[i * 4 + 3], u(m[i * 2]), u(m[i * 2 + 1]))], at(2));
          T.set([b.nrm[i * 3], b.nrm[i * 3 + 1], b.nrm[i * 3 + 2], pack(0, u(a.mark[i * 2]), u(a.mark[i * 2 + 1]))], at(3));
        }
      }
    });
    this.tex = new THREE.DataTexture(T, w, looks.length * ROWS, THREE.RGBAFormat, THREE.FloatType);
    this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter;
    this.tex.generateMipmaps = false;
    this.tex.needsUpdate = true;
    // Where a row of rings closes in a point, every second triangle has no area in any look.
    const thin = (m: Model, i: number) => { const p = (k: number) => m.idx[i + k] * 3, [a, b, c] = [p(0), p(1), p(2)], q = m.pos, d = (e: number, f: number) => Math.abs(q[e] - q[f]) + Math.abs(q[e + 1] - q[f + 1]) + Math.abs(q[e + 2] - q[f + 2]) < 1e-7; return d(a, b) || d(b, c) || d(a, c); };
    const tris = (n: 'near' | 'far', from: number) => { const I = looks[0][n][0].idx, o: number[] = []; for (let i = 0; i < I.length; i += 3) if (!looks.every((l) => thin(l[n][0], i) && thin(l[n][1], i))) o.push(I[i] + from, I[i + 1] + from, I[i + 2] + from); return new Uint16Array(o); };
    this.index = [tris('near', 0), tris('far', vn)];
  }
}

function material(name: string, tex: THREE.DataTexture, bones: THREE.DataTexture, tail: number) {
  return lambert({
    name, uniforms: { uSkin: { value: tex }, uBones: { value: bones }, uTail: { value: tail } }, vHead: `varying vec3 vCol, vOP; varying vec2 vMk; varying float vOn; flat varying float vCoat, vWho; flat varying vec2 vDress;\n${SKINNED}`,
    vNormal: 'pose();\nvec3 objectNormal = nv;', vBegin: 'transformed = pv; vCol = cv; vOP = ov; vMk = mv; vCoat = kv; vWho = g1.z; vOn = on; vDress = g2.yz;',
    fHead: COATS, color: 'vec3 c = vCol;\ncoat(c, glow, int(vCoat + 0.5), n, V);\nif (vDress.x > 0.5) dress(c, n);\ndiffuseColor.rgb = weathered(c, n, w, 0.1);',
  });
}

/** One draw call: as many animals as wanted, at one level of detail. */
class Sheet {
  readonly mesh: THREE.Mesh;
  private data: Float32Array;
  private buf: THREE.InstancedInterleavedBuffer;
  n = 0;

  constructor(readonly max: number, skins: Skins, far: 0 | 1, mat: THREE.Material) {
    const g = new THREE.InstancedBufferGeometry(), v = skins.count[0] + skins.count[1], p = new Float32Array(v * 3);
    for (let i = 0; i < v; i++) p[i * 3] = i; // the number of the vertex is all it brings along
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('normal', g.getAttribute('position')); // never read, but without one everything is drawn with flat faces
    g.setIndex(new THREE.BufferAttribute(skins.index[far], 1));
    this.data = new Float32Array(max * EACH);
    this.buf = new THREE.InstancedInterleavedBuffer(this.data, EACH);
    this.buf.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i * 4 < EACH; i++) g.setAttribute(`g${i}`, new THREE.InterleavedBufferAttribute(this.buf, 4, i * 4));
    g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
  }

  put(p: Float32Array, row: number, size: number) { if (this.n >= this.max) return; const o = this.n++ * EACH, D = this.data; D[o] = p[X]; D[o + 1] = p[Y]; D[o + 2] = p[Z]; D[o + 3] = size; D[o + 4] = p[LOOK]; D[o + 5] = row; D[o + 6] = p[WHO]; D[o + 7] = p[OPEN]; D[o + 8] = p[FAN]; D[o + 9] = p[DRESS]; D[o + 10] = p[HIPS]; }

  end() {
    (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    if (this.n) { this.buf.clearUpdateRanges(); this.buf.addUpdateRange(0, this.n * EACH); this.buf.needsUpdate = true; }
  }
}

/** All animals of one body plan: fine ones close by, plain ones farther off. */
export class Troupe {
  readonly root = new THREE.Group();
  readonly near: Sheet; readonly far: Sheet;
  /** Triangles of one animal, close and far. */
  readonly triangles: [number, number];
  /** Shapes, colours and joints of every look. */
  readonly table: THREE.DataTexture;

  /** Bones of everyone in sight, a row each, as long as the one with the most joints needs it. */
  private readonly per: number; private bones: THREE.DataTexture; private data: Float32Array; private n = 0;

  constructor(name: 'fowl' | 'beast', looks: Look[], near: number, max: number) {
    const s = new Skins(looks), J = (this.per = Math.max(...looks.map((l) => l.near[0].joints.length))), tail = name === 'fowl' ? looks[0].near[0].id.tail : -1;
    this.data = new Float32Array(J * 12 * (near + max));
    this.bones = new THREE.DataTexture(this.data, J * 3, near + max, THREE.RGBAFormat, THREE.FloatType);
    this.bones.minFilter = this.bones.magFilter = THREE.NearestFilter; this.bones.generateMipmaps = false; this.bones.needsUpdate = true;
    const mat = material(name, s.tex, this.bones, tail);
    this.table = s.tex;
    this.near = new Sheet(near, s, 0, mat);
    this.far = new Sheet(max, s, 1, mat);
    this.triangles = [s.index[0].length / 3, s.index[1].length / 3];
    this.root.add(this.near.mesh, this.far.mesh);
  }

  begin() { this.near.n = this.far.n = this.n = 0; }
  put(p: Float32Array, P: Puppet, fine: boolean, size: number) {
    const s = fine && this.near.n < this.near.max ? this.near : this.far; if (s.n >= s.max) return;
    P.write(this.data, this.n * this.per, 0, 0, 0); s.put(p, this.n++, size);
  }
  end() { this.near.end(); this.far.end(); if (this.n) this.bones.needsUpdate = true; }
}

/** Soft shadows on the ground. The shadow map is far too coarse for something the size of a pigeon, and leaves out the last
 *  twelve centimetres above the ground. */
export class Shades {
  readonly mesh: THREE.Mesh;
  private at: Float32Array; private size: Float32Array; private lie: Float32Array;
  private a: THREE.InstancedBufferAttribute; private b: THREE.InstancedBufferAttribute; private c: THREE.InstancedBufferAttribute;
  n = 0;

  constructor(readonly max: number) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = new THREE.InstancedBufferAttribute((this.at = new Float32Array(max * 4)), 4); this.b = new THREE.InstancedBufferAttribute((this.size = new Float32Array(max * 4)), 4); this.c = new THREE.InstancedBufferAttribute((this.lie = new Float32Array(max * 2)), 2);
    for (const q of [this.a, this.b, this.c]) q.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('at', this.a); g.setAttribute('size', this.b); g.setAttribute('lie', this.c);
    g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6,
      uniforms: { uSunDir: U.uSunDir, uSunCol: U.uSunCol, uFog: U.uFog }, vertexShader: SHADE[0], fragmentShader: SHADE[1],
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.mesh.visible = false;
  }

  begin() { this.n = 0; }
  /** A body `long` and `wide` from its middle, `tall` above the ground at x, y, z, which slopes like `lie`. `sun` is the share of sunlight there, `k` how dark it is in all. */
  put(x: number, y: number, z: number, yaw: number, lie: Lie, long: number, wide: number, tall: number, sun: number, k: number) {
    if (this.n >= this.max || k < 0.02) return;
    this.lie[this.n * 2] = lie.e; this.lie[this.n * 2 + 1] = lie.s;
    const o = this.n++ * 4, A = this.at, S = this.size;
    A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = yaw;
    S[o] = long; S[o + 1] = wide; S[o + 2] = sun > 0.5 ? tall : -tall; S[o + 3] = k;
  }
  end() {
    (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    if (this.n) for (const q of [this.a, this.b, this.c]) { q.clearUpdateRanges(); q.addUpdateRange(0, this.n * q.itemSize); q.needsUpdate = true; }
  }
}
