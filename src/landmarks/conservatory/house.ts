import * as THREE from 'three';
import { DISPLAY, paint, panel, PROP } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import type { Room } from '../../render/rooms';
import { U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { Ahead, kept, put } from '../halls/ahead';
import { GLASS, GROTTO, HOUSE, lightGlass } from './glass';
import { LEAF, LEAF_SHADE } from './leaf';
import { F, SITE, X, Z0 } from './plan';
import { labels } from './labels';
import { display, greenery, KINDS, plant, TREES, UNDERGROWTH } from './planting';
import type { Season } from './season';
import { furnish, grotto, solids } from './rooms';
import { backHouses, masonry, nursery, palmHouse } from './shell';
import { Skin } from './skin';

const framed = (o: THREE.Group) => { o.position.set(SITE.x, 0, SITE.z); o.rotation.y = SITE.a; return o; };
const SHADOW = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });

/** Steel, glass, floors, beds and everything solid. */
export const SHELL = new Ahead(function* () {
  const S = new Skin([0, 9, Z0]), N = new Skin([0, 9, 0]), D = new Shape(), I = new Shape(), W = new Shape(), B = new Builder(SITE.x, 0, SITE.z, SITE.a);
  palmHouse(S); yield;
  backHouses(S); yield;
  nursery(N, D); yield;
  masonry(D, S.steel); yield;
  yield* furnish(I);
  yield* grotto(W);
  solids(B); yield;
  const steel = kept(S.steel), cast = kept(S.cast); yield;
  const farSteel = kept(N.steel), stone = kept(D); yield;
  const inside = kept(I), fern = kept(W); yield;
  return { steel, cast, farSteel, stone, inside, fern, panes: S.panes(), milky: N.panes(), solids: B.solids, floors: B.floors };
});

/** All of it as seen from the park, with the big trees. */
export function house(): Built {
  const K = SHELL.get(), T = TREES.get(), root = framed(new THREE.Group()), panes = put(K.panes, GLASS), milky = put(K.milky, GLASS);
  panes.renderOrder = 8; milky.renderOrder = 7;
  // Ribs lie in the shadow of the blades that stand for them in the shadow map.
  const steel = put(K.steel, HOUSE), farSteel = put(K.farSteel, HOUSE);
  steel.receiveShadow = farSteel.receiveShadow = panes.receiveShadow = milky.receiveShadow = false;
  // The name on the canopy over the door.
  const name = panel(paint(2048, 118, (c, w, h) => { c.fillStyle = '#eceee8'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f4038'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 92px ${DISPLAY}`; c.letterSpacing = '26px'; c.fillText('LINCOLN PARK CONSERVATORY', w / 2 + 13, h * 0.54, w * 0.94); }), 6.6, 0.38, 0.12);
  name.material.userData.own = true;
  name.rotation.y = -Math.PI / 2; name.position.set(0, 9.6, 26.37);
  root.add(name, steel, farSteel, put(K.stone, PROP, true), put(K.inside, HOUSE), put(K.fern, GROTTO), put(K.cast, SHADOW, true), put(T.palms, LEAF), put(T.ferns, LEAF_SHADE), put(T.shade, SHADOW, true), panes, milky);
  return { root, solids: K.solids, floors: K.floors, update: lightGlass };
}

/** Boxes for the light on people and to keep the rain out. Everything of the house itself has the light of glass.ts. */
export const ROOMS = ((): (Room & { id: string })[] => {
  const c = Math.cos(SITE.a), s = Math.sin(SITE.a), box = (id: string, x0: number, x1: number, z0: number, z1: number, y1: number, y0 = F - 0.6): Room & { id: string } => { const x = (x0 + x1) / 2, z = (z0 + z1) / 2; return { id, x: SITE.x + x * c + z * s, z: SITE.z - x * s + z * c, a: SITE.a, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, y0, y1, color: 0xffdcb0, level: 0.2, keep: 0.48, dry: true }; };
  return [box('palm', -21.4, 21.4, -9.9, 8.6, 21), box('lobby', -3.9, 3.9, 8.6, 24.5, 13), box('fern', -2, X.fernE, X.north, X.back, 11, 4.8), box('orchid', X.orchidW, -5.4, X.north, X.back, 11.5), box('show', -21.5, 15.6, X.showN, X.north, 11.6)];
})();
/** The room a point of the house's frame is in, or null. */
export function roomAt(x: number, z: number): string | null {
  if (z > 8.6 && z < 24.6 && Math.abs(x) < (z > 17.4 ? 3.9 : 10.3)) return 'lobby';
  if (z >= X.back) return z < Z0 + 11.6 && Math.abs(x) < 25.9 && Math.abs(x) + Math.abs(z - Z0) < 31 ? 'palm' : null;
  if (z >= X.north) return x > X.orchidW && x < -5.4 ? 'orchid' : x > -2 && x < X.fernE ? 'fern' : null;
  return z > -49.4 && x > -23.1 && x < 15.6 ? 'show' : null;
}

/** Small plants, set out only while someone is near, and drawn room by room. */
export function planting(g: Game, now: () => Season): Built {
  const root = framed(new THREE.Group()), G = greenery(), R: Record<string, THREE.Object3D[]> = { ...G, show: [] }, C = Math.cos(SITE.a), S = Math.sin(SITE.a), cam = g.stage.camera.position;
  for (const l of Object.values(G)) root.add(...l);
  root.add(labels(['fig', 'coconut', 'cycad', 'vanilla'], 'winter'));
  const BOX: [string, number, number, number, number][] = [['palm', -25, 25, -10, 24], ['fern', -2, 15.4, -38.4, -10], ['orchid', -15.9, -5.4, -38.4, -10], ['show', -23, 15.6, -49, -38.4]];
  /** Whose small plants an eye in a room can see: its own, and those of the house it can look into from there. */
  const seen = (at: string, x: number, z: number, k: string) => k === at || (at === 'lobby' ? k === 'palm' : at === 'palm' ? z < 1 && k === (x > -5 ? 'fern' : 'orchid') : at === 'show' ? k === (x > -2 ? 'fern' : 'orchid') : k === (z > -17 ? 'palm' : z < -30 ? 'show' : ''));
  let shown: Season | null = null;
  const flowers = () => { const s = now(); if (s === shown) return; shown = s; for (const o of R.show) { root.remove(o); if (o instanceof THREE.InstancedMesh) o.dispose(); else (o as THREE.Mesh).geometry.dispose(); } const d = display(s); R.show = [plant(d.kind, d.spots, LEAF), labels(['show'], s)]; root.add(...R.show); };
  flowers();
  return {
    root, rooms: ROOMS,
    update: () => {
      flowers();
      const dx = cam.x - SITE.x, dz = cam.z - SITE.z, x = dx * C - dz * S, z = dx * S + dz * C, high = Math.max(0, cam.y - 22), at = high ? null : roomAt(x, z);
      for (const [k, x0, x1, z0, z1] of BOX) { const on = at ? seen(at, x, z, k) : Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1), high) < (k === 'palm' ? 60 : 16); for (const o of R[k]) o.visible = on; }
      const n = U.uNight.value;
      for (const r of ROOMS) { r.level = r.id === 'fern' ? 0.10 + 0.34 * n : 0.18 + 0.50 * n; r.color = r.id === 'fern' ? 0xcfe6b8 : 0xffdcb0; }
    },
  };
}
/** Everything that can be made ready on the way. */
export const AHEAD = [SHELL, TREES, UNDERGROWTH, ...Object.values(KINDS)];
