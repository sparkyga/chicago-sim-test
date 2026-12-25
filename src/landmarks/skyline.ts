import * as THREE from 'three';
import type { Game } from '../game/game';
import type { Solids } from '../world/collision';
import { loadPack, type Pack } from '../world/format';
import { Massing, type Ring } from './skyline/massing';
import { lampMaterial, towerMaterial } from './skyline/material';
import { cribs, pier, wheel } from './skyline/pier';
import { NORTH400, towers, type Lamp } from './skyline/towers';

/** The towers of downtown, from Oak Street to Roosevelt Road, as scenery behind the edge of the map. Nothing in it can be reached.
 *  Outlines and heights come from pipeline/build_skyline.py; the famous towers are built in skyline/. The streets, the river and
 *  everything lower between them belong to the city around the map (src/world/beyond.ts). */
export function skyline(g: Game) { build(g).catch((e) => console.error('skyline', e)); }

/** Lets the start screen draw between two steps of the work. */
const breath = () => new Promise((r) => setTimeout(r, 0));

async function build(g: Game) {
  const p = await loadPack(`${g.world.base}/skyline.bin`), m = new Massing(p.m.y), root = new THREE.Group();
  await breath();
  const lamps = outlines(m, p);
  await breath();
  lamps.push(...towers(m));
  pier(m, lamps);
  const far = new Massing(p.m.y); // by themselves, or all of downtown would count as in view whenever one looks out on the lake
  cribs(far, lamps);
  quays(g, lamps);
  await breath();
  const add = (q: THREE.BufferGeometry, mat: THREE.Material) => { const o = new THREE.Mesh(q, mat); root.add(o); return o; };
  const mat = towerMaterial();
  add(m.done(), mat);
  add(far.done(), mat);
  const w = wheel();
  root.add(w.still, w.turning, beacons(lamps));
  // Shadows do not reach this far.
  root.traverse((o) => { o.castShadow = o.receiveShadow = false; o.matrixAutoUpdate = o === w.turning; o.updateMatrix(); });
  root.name = 'skyline';
  g.stage.scene.add(root);
  g.each.push((dt) => { w.turning.rotation.x += dt * 0.035; });
}

/** Towers as stacked outlines. Gives the lamps on the tallest. */
function outlines(m: Massing, { a, m: q }: Pack): Lamp[] {
  const L: Lamp[] = [], rgb = (b: ArrayLike<number>, i: number) => (b[i * 3] << 16) | (b[i * 3 + 1] << 8) | b[i * 3 + 2], g = q.y;
  for (let i = 0, o = 0; i < a.rn.length; i++) {
    const r: Ring = [];
    for (let k = 0; k < a.rn[i]; k++, o++) r.push([a.xy[o * 2] * q.unit + q.cx, a.xy[o * 2 + 1] * q.unit + q.cz]);
    const y0 = a.y0[i] / 10, h = a.y1[i] / 10, k = a.st[i], c = rgb(a.rgb, i), s = a.sd[i], tip = a.tip[i], x = r.reduce((t, e) => t + e[0], 0) / r.length, z = r.reduce((t, e) => t + e[1], 0) / r.length, foot = y0 === 0 ? g - 6 : g + y0; if (h > 250 && Math.hypot(x - NORTH400[0], z - NORTH400[1]) < 9) continue; // drawn in skyline/towers.ts
    if (tip) m.loft(r, foot, r, g + h - tip, k, c, s, h).peak(r, g + h - tip, x, g + h, z, rgb(a.tcol, i) || 0x8d8178); else m.prism(r, foot, g + h, k, c, s);
    if (h > 150) L.push([x, g + h + 2, z, h > 215 ? s : -1, 0.9]);
  }
  return L;
}

/** The harbor walls and lights that a boat can get to: solid while somebody is near, and a place to climb out on. */
function quays({ world, sites }: Game, lamps: Lamp[]) {
  const near = (x: number, z: number) => world.within(x, z, 110);
  let n = 0;
  const put = (x: number, z: number, r: number, solids: Partial<Solids>) => sites.add({ id: `quay-${n++}`, x, z, r: 200 + r, build: () => ({ solids }) });
  const walls = () => {
    for (const r of world.beyond.walls) {
      const b = [1e9, -1e9, 1e9, -1e9];
      for (let k = 0; k < r.length; k += 2) { b[0] = Math.min(b[0], r[k]); b[1] = Math.max(b[1], r[k]); b[2] = Math.min(b[2], r[k + 1]); b[3] = Math.max(b[3], r[k + 1]); }
      // Its corners may all be out of reach, and its middle not.
      find: for (let k = 0; k < r.length; k += 2) for (let f = 0; f < 1; f += 0.1) if (near(r[k] + (r[(k + 2) % r.length] - r[k]) * f, r[k + 1] + (r[(k + 3) % r.length] - r[k + 1]) * f)) { put((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, Math.hypot(b[1] - b[0], b[3] - b[2]) / 2, { prisms: [{ minX: b[0], maxX: b[1], minZ: b[2], maxZ: b[3], z0: -3, z1: 1.9, rings: [r], style: -1 }] }); break find; }
    }
  };
  if (world.beyond.ready) walls(); else world.beyond.onReady.push(walls); // they are drawn with the city around the map
  for (const [x, y, z] of lamps) if (y < 30 && near(x, z) && world.surface(x, z).water) put(x, z, 0, { posts: [{ x, z, r: 3.1, y0: -3, y1: 3.2 }, { x, z, r: 1.7, y0: 3, y1: y }] });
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
