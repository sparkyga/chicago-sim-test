import * as THREE from 'three';
import { STOOP } from './collision';
import { Grove } from '../render/grove';
import { U, driftMaterial } from '../render/materials';
import { LIMBED, T, kept, own, speciesAt, treeAt, trimmed, variantOf } from '../render/species';
import { shopping } from './shopping';
import { Sprigs } from '../render/sprigs';
import { PATCH, within } from '../render/patch';
import { Covers } from '../render/turf';
import { Yards } from '../render/yard';
import type { Grown } from './build/grow';
import { lifts } from './build/drift';
import type { Instances } from './build/plants';
import { C } from './classes';
import type { Manifest } from './manifest';
import type { Walks } from './walk';

/** Everything that grows, near the player and far away, what stands in yards, and the snow on it. The world hands over its chunks and asks for a picture. */
export class Green {
  readonly root = new THREE.Group();
  /** Trees of the detailed chunks, by species. */
  readonly grove = new Grove();
  /** Fences, hedges, gardens and what people keep in them. */
  readonly yards: Yards;
  /** Tufts, weeds, prairie, reeds and other small plants close by. */
  readonly sprigs: Sprigs;
  private covers: Covers;
  private snow = driftMaterial(); private drifts = new Map<number, { mesh: THREE.Mesh; x: number; z: number }>();
  private floors = 0;

  /** `cls`: what the map has at a point of the world, houses included. */
  constructor(private man: Manifest, private walks: Walks, private cls: (x: number, z: number) => number) {
    this.covers = new Covers(man.nx, man.nz);
    this.yards = new Yards(man.chunk);
    this.sprigs = new Sprigs(man.chunk, (x, y, z) => { let on = false; walks.each(x, z, (h) => { if (h > y - 0.04 && h < y + 1.5) on = true; }); return on; });
    this.root.add(this.grove.root, this.yards.mesh, this.sprigs.mesh);
  }

  /** The 4 m cells know how far it is to the shore of the lake. This adds the way to the bank for ponds, in the same byte. `map`: classes of the whole map. */
  banks(map: Uint8Array, cells: Uint8Array) {
    const { w, h } = this.man.overview, n = this.man.nx * 64, m = w / n, far = 60 * 4, D = new Uint8Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) D[j * n + i] = map[Math.min(h - 1, Math.floor((j + 0.5) * m)) * w + Math.floor((i + 0.5) * m)] === C.POND ? far : 0;
    const near = (o: number, q: number, d: number) => { if (D[q] + d < D[o]) D[o] = D[q] + d; };
    for (let j = 1; j < n - 1; j++) for (let i = 1, o = j * n + 1; i < n - 1; i++, o++) if (D[o]) { near(o, o - 1, 16); near(o, o - n, 16); near(o, o - n - 1, 22); near(o, o - n + 1, 22); }
    for (let j = n - 2; j > 0; j--) for (let i = n - 2, o = j * n + n - 2; i > 0; i--, o--) if (D[o]) { near(o, o + 1, 16); near(o, o + n, 16); near(o, o + n + 1, 22); near(o, o + n - 1, 22); }
    for (let o = 0; o < D.length; o++) if (D[o]) cells[o * 4 + 1] = Math.max(0, D[o] - 8);
  }

  /** Says of distant trees what they are: the species goes into the third number of each, and behind the point its own shade. */
  name(pos: Float32Array, dat: Float32Array, cx: number, cz: number) {
    for (let i = 0; i * 4 < pos.length; i++) { const x = pos[i * 4] + cx, z = pos[i * 4 + 2] + cz, h = dat[i * 3], r = dat[i * 3 + 1]; dat[i * 3 + 2] = speciesAt(x, z, h, r, this.cls) + 0.9 * own(x, z, h, r)[2]; if (shopping(x, z)) dat.set(kept(h, r), i * 3); }
  }

  /** What of a chunk is only seen from close by: yards and small plants with the soil of their beds, or the blanket of snow. It may come with the chunk or later. */
  near(k: number, r: Grown, x0: number, z0: number, group: THREE.Group) {
    if (r.drift && !this.drifts.has(k)) {
      const g = new THREE.BufferGeometry(), D = r.drift, s = this.man.chunk;
      g.setAttribute('position', new THREE.BufferAttribute(D.pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(D.nrm, 4, true));
      g.setAttribute('sn', new THREE.BufferAttribute(D.sn, 4, true));
      g.setIndex(new THREE.BufferAttribute(D.idx, 1));
      const b = r.balls?.[4]; if (b) g.boundingSphere = new THREE.Sphere(new THREE.Vector3(b[0], b[1], b[2]), b[3]); else g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, this.snow); mesh.receiveShadow = true; mesh.visible = false;
      mesh.scale.x = mesh.scale.z = 1 + 0.04 / s; mesh.position.x = mesh.position.z = -0.02; // two centimetres over the next chunk, like the ground
      group.add(mesh); this.drifts.set(k, { mesh, x: x0 + s / 2, z: z0 + s / 2 });
    }
    if (r.yards.geo) this.yards.add(k, r.yards.geo, x0, z0);
    if (r.sprigs) this.sprigs.add(k, r.sprigs, x0, z0);
    if (r.cover) this.covers.add(k, r.cover);
  }
  /** What lies on the ground of a chunk, for a worker that goes on with it. */
  cover(k: number) { return this.covers.page(k); }

  /** A chunk has come: `group` holds what is drawn of it and goes with it. */
  add(k: number, r: Grown & { trees: Instances; steps: Float32Array }, x0: number, z0: number, group: THREE.Group) {
    this.near(k, r, x0, z0, group);
    const { m: M, n, home } = r.trees, kinds = new Uint8Array(n), tones = new Float32Array(n), lifts = new Float32Array(n), state = r.trees.state ?? null;
    for (let q = 0; q < n; q++) { const x = x0 + home![q * 4], z = z0 + home![q * 4 + 1], h = home![q * 4 + 2], R = home![q * 4 + 3], t = treeAt(x, z, h, R, this.cls); kinds[q] = t & 15; tones[q] = own(x, z, h, R)[2]; lifts[q] = trimmed(t & 15, M[q * 16 + 5], t >> 4, state?.[q]);
      // Beside a door a spruce has no boughs near the ground. A thousandth more or less picks the other shape and shows nowhere else.
      if (kinds[q] === T.SPRUCE && variantOf(tones[q]) !== LIMBED) for (let e = 0; e < r.steps.length; e += STOOP.n) if (Math.abs(r.steps[e] - M[q * 16 + 12]) + Math.abs(r.steps[e + 1] - M[q * 16 + 14]) < R + 6) { tones[q] = (Math.floor(tones[q] * 977) + (tones[q] < 0.9 ? 1 : -1) + 0.5) / 977; break; }
    }
    this.grove.add(k, M, kinds, tones, x0, z0, lifts, state);
  }
  remove(k: number) { this.grove.remove(k); this.covers.remove(k); this.yards.remove(k); this.sprigs.remove(k); this.drifts.delete(k); }

  /** What depends on the camera. Once before every picture. */
  view(cam: THREE.PerspectiveCamera, day: number, lite: boolean, reach: number, height: number) {
    const { x, z } = cam.position, half = this.man.chunk / 2, near = lite ? 40 : 95;
    this.grove.update(cam, day, lite, reach, height);
    this.yards.update(x, z, lite, day);
    if (this.walks.version !== this.floors) { this.floors = this.walks.version; this.sprigs.recheck(); }
    this.sprigs.update(cam.position, this.grove.az, this.grove.half, lite);
    const P = PATCH.uPatch.value;
    for (const d of this.drifts.values()) d.mesh.visible = (U.uDeep.value > 0.012 || P.z > 0 && P.w === 2 && Math.hypot(Math.max(0, Math.abs(d.x - P.x) - half), Math.max(0, Math.abs(d.z - P.y) - half)) < P.z + 1) && Math.hypot(Math.max(0, Math.abs(d.x - x) - half), Math.max(0, Math.abs(d.z - z) - half)) < near;
  }

  /** How high the snow lies on ground of class `cls`, as it is drawn close by. */
  depth(x: number, z: number, cls: number) {
    const k = within(x, z), d = k ? U.uDeep.value * (1 - k) + PATCH.uIn.value[2].x * k : U.uDeep.value;
    return d > 0.012 && lifts(cls) ? d * (0.8 + 0.2 * Math.sin(x * 0.61 + Math.sin(z * 0.37) * 1.7) * Math.sin(z * 0.53 + Math.sin(x * 0.29) * 1.3)) : 0;
  }
}
