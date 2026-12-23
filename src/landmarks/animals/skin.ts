import * as THREE from 'three';
import { lambert, U } from '../../render/materials';
import type { Model } from '../zoo/rig';
import type { Lie } from './moves';
import { BEAST, COATS, FOWL, SHADE } from './shader';

/** What one animal sends to the graphics card: place, posture, every joint. The names are places in the list. */
export const NUMS = 28;
/** Shared by both body plans. */
export const X = 0, Y = 1, Z = 2, /** 0 faces north, positive turns left. */ YAW = 3, PITCH = 4, ROLL = 5, SIZE = 6, LOOK = 7, WHO = 27;
/** Birds. N1, N2: bend of the neck at its foot and halfway; OPEN: wings folded 0, spread 1; FLAP, TIP: inner and outer wing up;
 *  SWEEP: outer wing back; H, K: hips and knees; LEAN: body forward and back over the legs; BOB: head forward in metres; SIT: legs folded. */
export const B = { N1: 8, N2: 9, HEAD: 10, TURN: 11, OPEN: 12, FLAP: 13, TIP: 14, SWEEP: 15, HR: 16, KR: 17, HL: 18, KL: 19, LEAN: 20, BOB: 21, JAW: 22, FAN: 23, TAIL: 24, SIT: 25, TILT: 26 } as const;
/** Four-legged ones. FR, FL, HR, HL: upper legs, and the lower ones with a K; REAR: body up over the hind legs; SPINE: chest against
 *  hips; T1, T2: tail up at its root and halfway; WAG: tail sideways. */
export const Q = { NECK: 8, HEAD: 9, TURN: 10, EARS: 11, FR: 12, FRK: 13, FL: 14, FLK: 15, HR: 16, HRK: 17, HL: 18, HLK: 19, REAR: 20, SPINE: 21, T1: 22, T2: 23, WAG: 24, TILT: 26 } as const;

/** One look: the body at rest and with its wings spread, close up and from afar. All looks of a plan have the same structure. */
export interface Look { near: [Model, Model]; far: [Model, Model] }

const ROWS = 5;
/** All looks of one body plan in a table on the graphics card. A vertex knows its number, an animal its look, so that every
 *  kind of bird can be drawn in one go. */
class Skins {
  readonly tex: THREE.DataTexture;
  readonly index: [Uint16Array, Uint16Array];
  readonly count: [number, number];

  constructor(looks: Look[]) {
    const [vn, vf] = (this.count = [looks[0].near[0].v, looks[0].far[0].v]), w = vn + vf, T = new Float32Array(w * looks.length * ROWS * 4);
    const id = (m: Model, i: number) => { const a = m.rig[i * 3], b = m.rig[i * 3 + 1]; return a + (b - a) * m.rig[i * 3 + 2]; }, pack = (a: number, b: number, c: number) => a * 65536 + b * 256 + c;
    looks.forEach((l, k) => {
      for (const [set, from] of [[l.near, 0], [l.far, vn]] as const) {
        const [a, b] = set;
        if (a.v !== (from ? vf : vn) || b.v !== a.v) throw new Error(`look ${k} differs in structure: ${a.v}, ${b.v}`);
        for (let i = 0; i < a.v; i++) {
          const at = (r: number) => ((k * ROWS + r) * w + from + i) * 4, m = b.mark, u = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255);
          T.set([a.pos[i * 3], a.pos[i * 3 + 1], a.pos[i * 3 + 2], id(a, i)], at(0));
          T.set([b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2], pack(a.col[i * 4], a.col[i * 4 + 1], a.col[i * 4 + 2])], at(1));
          T.set([a.nrm[i * 3], a.nrm[i * 3 + 1], a.nrm[i * 3 + 2], pack(a.col[i * 4 + 3], u(m[i * 2]), u(m[i * 2 + 1]))], at(2));
          T.set([b.nrm[i * 3], b.nrm[i * 3 + 1], b.nrm[i * 3 + 2], pack(0, u(a.mark[i * 2]), u(a.mark[i * 2 + 1]))], at(3));
        }
      }
      l.near[0].joints.forEach((j, i) => T.set([j.x, j.y, j.z, 0], ((k * ROWS + 4) * w + i) * 4));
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

function material(name: string, body: string, tex: THREE.DataTexture) {
  return lambert({
    name, uniforms: { uSkin: { value: tex } }, vHead: `varying vec3 vCol, vOP; varying vec2 vMk; flat varying float vCoat, vWho;\n${body}`,
    vNormal: 'pose();\nvec3 objectNormal = nv;', vBegin: 'transformed = pv; vCol = cv; vOP = ov; vMk = mv; vCoat = kv; vWho = g6.w;',
    fHead: COATS, color: 'vec3 c = vCol;\ncoat(c, glow, int(vCoat + 0.5), n, V);\ndiffuseColor.rgb = weathered(c, n, w, 0.1);',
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
    this.data = new Float32Array(max * NUMS);
    this.buf = new THREE.InstancedInterleavedBuffer(this.data, NUMS);
    this.buf.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i * 4 < NUMS; i++) g.setAttribute(`g${i}`, new THREE.InterleavedBufferAttribute(this.buf, 4, i * 4));
    g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
  }

  put(p: Float32Array) { if (this.n < this.max) this.data.set(p, this.n++ * NUMS); }

  end() {
    (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    if (this.n) { this.buf.clearUpdateRanges(); this.buf.addUpdateRange(0, this.n * NUMS); this.buf.needsUpdate = true; }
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

  constructor(name: 'fowl' | 'beast', looks: Look[], near: number, max: number) {
    const s = new Skins(looks), mat = material(name, name === 'fowl' ? FOWL : BEAST, s.tex);
    this.table = s.tex;
    this.near = new Sheet(near, s, 0, mat);
    this.far = new Sheet(max, s, 1, mat);
    this.triangles = [s.index[0].length / 3, s.index[1].length / 3];
    this.root.add(this.near.mesh, this.far.mesh);
  }

  begin() { this.near.n = this.far.n = 0; }
  put(p: Float32Array, fine: boolean) { (fine && this.near.n < this.near.max ? this.near : this.far).put(p); }
  end() { this.near.end(); this.far.end(); }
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
