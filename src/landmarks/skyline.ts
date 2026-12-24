import earcut from 'earcut';
import * as THREE from 'three';
import type { Game } from '../game/game';
import { capIndices } from '../world/build/buildings';
import { C } from '../world/classes';
import { loadPack, type Pack } from '../world/format';
import type { Solids } from '../world/collision';
import type { World } from '../world/world';
import { Massing, rect, type Ring } from './skyline/massing';
import { groundMaterial, lampMaterial, towerMaterial, W } from './skyline/material';
import { pier, wheel } from './skyline/pier';
import { towers, type Lamp } from './skyline/towers';

/** Downtown, from Oak Street to Roosevelt Road, as scenery behind the edge of the map. Nothing in it can be reached.
 *  Outlines, heights and the ground map come from pipeline/build_skyline.py; the famous towers are built in skyline/. */
export function skyline(g: Game) { build(g).catch((e) => console.error('skyline', e)); }

/** Lets the start screen draw between two steps of the work. */
const breath = () => new Promise((r) => setTimeout(r, 0));

async function build(g: Game) {
  const p = await loadPack(`${g.world.base}/skyline.bin`), m = new Massing(p.m.y), root = new THREE.Group();
  await breath();
  const lamps = outlines(m, p);
  await breath();
  boxes(m, p);
  await breath();
  lamps.push(...towers(m));
  pier(m, lamps);
  quays(g, p, lamps);
  await breath();
  const add = (q: THREE.BufferGeometry, mat: THREE.Material) => { const o = new THREE.Mesh(q, mat); root.add(o); return o; };
  add(m.done(), towerMaterial());
  await breath();
  const plan = groundMaterial(p.a.ground as Uint8Array, p.m);
  await breath();
  add(land(g.world, p), plan);
  settle(g.world, p.m);
  const w = wheel();
  root.add(w.still, w.turning, beacons(lamps));
  // Shadows do not reach this far.
  root.traverse((o) => { o.castShadow = o.receiveShadow = false; o.matrixAutoUpdate = o === w.turning; o.updateMatrix(); });
  root.name = 'skyline';
  g.stage.scene.add(root);
  g.each.push((dt) => { w.turning.rotation.x += dt * 0.035; });
}

/** Towers and larger houses, as stacked outlines. Gives the lamps on the tallest. */
function outlines(m: Massing, { a, m: q }: Pack): Lamp[] {
  const L: Lamp[] = [], rgb = (b: ArrayLike<number>, i: number) => (b[i * 3] << 16) | (b[i * 3 + 1] << 8) | b[i * 3 + 2], g = q.y;
  for (let i = 0, o = 0; i < a.rn.length; i++) {
    const r: Ring = [];
    for (let k = 0; k < a.rn[i]; k++, o++) r.push([a.xy[o * 2] * q.unit + q.cx, a.xy[o * 2 + 1] * q.unit + q.cz]);
    const y0 = a.y0[i] / 10, h = a.y1[i] / 10, k = a.st[i], c = rgb(a.rgb, i), s = a.sd[i], tip = a.tip[i], x = r.reduce((t, e) => t + e[0], 0) / r.length, z = r.reduce((t, e) => t + e[1], 0) / r.length, foot = y0 === 0 ? g - 6 : g + y0;
    if (tip) m.loft(r, foot, r, g + h - tip, k, c, s, h).peak(r, g + h - tip, x, g + h, z, rgb(a.tcol, i) || 0x8d8178); else m.prism(r, foot, g + h, k, c, s);
    if (h > 150) L.push([x, g + h + 2, z, h > 215 ? s : -1, 0.9]);
  }
  return L;
}

/** The carpet of plain blocks between them. */
function boxes(m: Massing, { a, m: q }: Pack) {
  for (let i = 0; i < a.bh.length; i++) {
    const g = q.y, h = a.bh[i] / 4, s = a.bs[i], [x, z, u, v] = [0, 1, 2, 3].map((k) => a.bx[i * 4 + k]), r = rect(x * q.unit + q.cx, z * q.unit + q.cz, u * 0.1, v * 0.1, (a.ba[i] / 256) * Math.PI);
    m.prism(r, g - 6, g + h, h > 6 ? W.PUNCHED : W.PLAIN, a.low[a.bc[i]], s);
  }
}

/** The harbor walls and lights that a boat can get to: solid while somebody is near, and a place to climb out on. Narrow walls are among the
 *  outlines, broad ones among the pieces of land. */
function quays({ world, sites }: Game, { a, m: q }: Pack, lamps: Lamp[]) {
  const near = (x: number, z: number) => world.within(x, z, 110);
  let n = 0;
  const put = (x: number, z: number, r: number, solids: Partial<Solids>) => sites.add({ id: `quay-${n++}`, x, z, r: 200 + r, build: () => ({ solids }) });
  const wall = (list: ArrayLike<number>, o: number, n: number, z0: number, z1: number) => {
    const r = new Float32Array(n * 2), b = [1e9, -1e9, 1e9, -1e9];
    for (let k = 0; k < n; k++) { const x = (r[k * 2] = list[(o + k) * 2] * q.unit + q.cx), z = (r[k * 2 + 1] = list[(o + k) * 2 + 1] * q.unit + q.cz); b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], z); }
    // Its corners may all be out of reach, and its middle not.
    for (let k = 0; k < r.length; k += 2) for (let f = 0; f < 1; f += 0.1) if (near(r[k] + (r[(k + 2) % r.length] - r[k]) * f, r[k + 1] + (r[(k + 3) % r.length] - r[k + 1]) * f)) { put((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, Math.hypot(b[1] - b[0], b[3] - b[2]) / 2, { prisms: [{ minX: b[0], maxX: b[1], minZ: b[2], maxZ: b[3], z0, z1, rings: [r], style: -1 }] }); return; }
  };
  for (let i = 0, o = 0; i < a.rn.length; o += a.rn[i], i++) if (a.y1[i] < 0) wall(a.xy, o, a.rn[i], q.y + a.y0[i] / 10, q.y + a.y1[i] / 10);
  for (let i = 0, o = 0; i < a.ln.length; o += a.ln[i], i++) if (!a.lk[i]) wall(a.lx, o, a.ln[i], -2, 2.95);
  for (const [x, y, z] of lamps) if (y < 30 && near(x, z) && world.surface(x, z).water) put(x, z, 0, { posts: [{ x, z, r: 3.1, y0: -3, y1: 3.2 }, { x, z, r: 1.7, y0: 3, y1: y }] });
}

/** Land and water of the ground map. The land follows the terrain where the real map ends, and is level farther south. */
function land(world: World, { a, m }: Pack) {
  const pos: number[] = [], nrm: number[] = [], cls: number[] = [], idx: number[] = [], z0 = m.gz - (m.gz % m.cell), on = (v: number, o: number) => Math.abs((v - o) / m.cell - Math.round((v - o) / m.cell)) < 0.003;
  const put = (x: number, y: number, z: number, nx: number, ny: number, nz: number, k: number) => { pos.push(x, y, z); nrm.push(nx, ny, nz); cls.push(k); return pos.length / 3 - 1; };
  const height = (x: number, z: number) => { const t = Math.min(1, Math.max(0, (z - 2560) / 384)); return (Math.max(2.6, world.roughHeight(x, Math.min(z, 2558))) + 0.35) * (1 - t) + m.y * t; };
  for (let i = 0, o = 0; i < a.ln.length;) {
    const flat: number[] = [], holes: number[] = [];
    do {
      if (a.lk[i]) holes.push(flat.length / 2);
      const n = a.ln[i], at = (k: number): [number, number] => [a.lx[(o + (k % n)) * 2] * m.unit + m.cx, a.lx[(o + (k % n)) * 2 + 1] * m.unit + m.cz];
      for (let k = 0; k < n; k++) {
        const [x, z] = at(k), [u, w] = at(k + 1), l = Math.hypot(u - x, w - z) || 1;
        flat.push(x, z);
        if (Math.abs(x - u) < 0.3 && on(x, m.gx) || Math.abs(z - w) < 0.3 && on(z, z0)) continue; // border of a cell
        const nx = -(w - z) / l, nz = (u - x) / l, q = put(x, -2, z, nx, 0, nz, C.WALL);
        put(u, -2, w, nx, 0, nz, C.WALL); put(u, height(u, w), w, nx, 0, nz, C.WALL); put(x, height(x, z), z, nx, 0, nz, C.WALL);
        idx.push(q, q + 1, q + 2, q, q + 2, q + 3);
      }
      o += n; i++;
    } while (i < a.ln.length && a.lk[i]);
    const k = pos.length / 3;
    for (let e = 0; e < flat.length; e += 2) put(flat[e], height(flat[e], flat[e + 1]), flat[e + 1], 0, 1, 0, 0);
    capIndices(flat, earcut(flat, holes), k, idx);
  }
  // One sheet of water below it all, with its rim bent down under the real map. It lies 30 cm above the lake, or the two would flicker, so off
  // the shore it begins 130 m past the line around the map: nobody floats there any more.
  const E = [...a.edge.slice(0, -6), 3478, 2271, 3672, 1906, 3808, m.gz], x1 = m.gx + m.gw * m.gres, z1 = m.gz + m.gh * m.gres, sea = [m.gx, E[1], ...E, x1, m.gz, x1, z1, m.gx, z1], k = pos.length / 3;
  for (let e = 0; e < sea.length; e += 2) put(sea[e], 0.3, sea[e + 1], 0, 1, 0, C.LAKE);
  capIndices(sea, earcut(sea), k, idx);
  for (let e = 0; e <= E.length; e += 2) {
    const [x, z, u, w] = [sea[e], sea[e + 1], sea[e + 2], sea[e + 3]], q = put(x, -1, z, 0, 1, 0, C.LAKE);
    put(u, -1, w, 0, 1, 0, C.LAKE); put(u, 0.3, w, 0, 1, 0, C.LAKE); put(x, 0.3, z, 0, 1, 0, C.LAKE);
    idx.push(q, q + 1, q + 2, q, q + 2, q + 3, q, q + 2, q + 1, q, q + 3, q + 2);
  }
  const q = new THREE.BufferGeometry();
  q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); q.setAttribute('cls', new THREE.Float32BufferAttribute(cls, 1));
  q.setIndex(idx);
  return q;
}

/** The sheet of far ground is coarse out here, a point every 1,200 m. Lower it where downtown has its own ground. */
function settle(world: World, m: Record<string, number>) {
  for (const o of world.root.children) {
    if (!(o instanceof THREE.Mesh) || o.material.customProgramCacheKey?.() !== 'farground') continue;
    const P = o.geometry.getAttribute('position') as THREE.BufferAttribute, x1 = m.gx + m.gw * m.gres, z1 = m.gz + m.gh * m.gres;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); if (x > m.gx + 140 && x < x1 && z < z1 && P.getY(i) > 0.01 && (z > 2600 || x > 3400 && z > m.gz + 40)) P.setY(i, -5); } // the lake itself stays, one can float on it
    P.needsUpdate = true;
  }
}

/** All aircraft lamps in one set of points. */
function beacons(L: Lamp[]) {
  const q = new THREE.BufferGeometry(), mat = lampMaterial(), size = new THREE.Vector2();
  q.setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap((l) => [l[0], l[1], l[2]]), 3));
  q.setAttribute('lamp', new THREE.Float32BufferAttribute(L.flatMap((l) => [l[3], l[4]]), 2));
  const o = new THREE.Points(q, mat);
  o.frustumCulled = false; o.renderOrder = 5;
  o.onBeforeRender = (r) => { mat.uniforms.uScale.value = r.getDrawingBufferSize(size).y; };
  return o;
}
