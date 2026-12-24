import * as THREE from 'three';
import { M, solid } from '../../game/art';
import type { Game } from '../../game/game';
import type { Prism, Solids } from '../../world/collision';
import { C, CURB_H } from '../../world/classes';
import { Shape } from '../../world/build/shape';
import type { Floors } from '../../world/walk';
import { barRail, edges, fascia, gate, joists, long, nameplate, paving, portal, rackLeaf, spot, sweep, top, trace, turn, type Leaf, type Way } from '../exteriors/crossings';
import { box, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { ARM, EAST, MID, SLIT, WEST } from './model';

/** The two leaves of the bridge at Cortland Street and everything on them, hinged over the piers. The deck of the map is taken out between the banks: here lie the street and the walks, as floors
 *  that are there while the bridge is shut. Closed it looks and carries as it always did. */
const G = M.STEEL, { cos, sin, abs, min, max, PI } = Math;
const BROWN = 0x7a4a43, LIGHT = 0x9b6c62, DARK = 0x3d2927, GRATE = 0x64666b, TAIL = 6.6, HIGH = 6.9;
/** Lines of the three trusses across the bridge, and the panes of the roadway between them. */
export const TRUSS = [-10.95, 0, 10.85];
/** How far along the bridge the street of the map is gone. */
const FROM = 7, TO = 45.6;

/** What moves, in the world. Made with the bridge, gone with it. */
export interface Works {
  leaves: [THREE.Group, THREE.Group]; arms: [THREE.Group, THREE.Group]; alarm: THREE.Object3D;
  /** Walls and floors of the closed bridge, and the fences before the edge of an open one. */
  shut: { solids: Solids; floors: Floors }; open: { solids: Solids };
  /** The leaves for whoever flies into them. */
  hulls: Prism[];
}

export const leafOf = (w: Way, h: 1 | -1): Leaf => ({ tip: MID + h * SLIT, crest: h > 0 ? EAST : WEST, tail: (h > 0 ? EAST : WEST) + h * TAIL, n: 5, high: HIGH, low: 1.35, y: (s) => top(w, s), paint: BROWN, light: LIGHT, dark: DARK });

/** Leave out the map's deck over the river. Call it when the module registers. */
export function hollow(g: Game, w: Way) { g.world.clearing([spot(w, FROM, w.edge[0] - 1.5), spot(w, TO, w.edge[0] - 1.5), spot(w, TO, w.edge[1] + 1.5), spot(w, FROM, w.edge[1] + 1.5)], { trees: false, furniture: false, cars: false, decks: true });
  g.world.clearing([spot(w, -47, 9), spot(w, -12, 9.5), spot(w, -12, 19), spot(w, -47, 19)], { cars: true, furniture: false }); g.world.clearing([spot(w, -52, 1), spot(w, -20, 1), spot(w, -20, 9.6), spot(w, -52, 9.6)], { trees: false, furniture: false }); } // the cab stands there, and one wants to see the bridge from it

const plaque = (q: CanvasRenderingContext2D, W: number, H: number) => { box(q, 0, 0, W, H, '#e9dfc4'); q.strokeStyle = '#9a7a3c'; q.lineWidth = W * 0.06; q.strokeRect(W * 0.05, H * 0.04, W * 0.9, H * 0.92); for (let j = 0; j < 6; j++) box(q, W * 0.18, H * (0.14 + j * 0.13), W * (j % 2 ? 0.5 : 0.64), H * 0.05, '#6a4a28'); };

/** Everything between the banks. `p` is the bridge: x along it, z to the right, y the height above the lake. */
export function leaves(k: Kit, p: Place, w: Way): Works {
  const y = (s: number) => top(w, s), [L0, L1] = w.edge, [R0, R1] = w.road, still = p.draw;
  const shut = k.part(p), open = k.part(p), both = ([-1, 1] as const).map((h) => {
    const f = leafOf(w, h), { tip, crest } = f, part = k.part(p), q = part.q, D = q.draw, g = gate(f), a = min(tip, crest), b = max(tip, crest);
    for (const z of TRUSS) {
      rackLeaf(D, f, z, !!z, still);
      // On the shut bridge the trusses are solid from end to end. What stands behind the hinge stays so.
      const S = shut.q, lo = min(g, crest), hi = max(g, crest), u = min(crest, f.tail), v = max(crest, f.tail), t = y(crest);
      S.block([[lo, z - 0.42], [hi, z - 0.42], [hi, z + 0.42], [lo, z + 0.42]], t - 0.6, t + 0.87); p.block([[u, z - 0.42], [v, z - 0.42], [v, z + 0.42], [u, z + 0.42]], t - 0.6, t + 0.87);
      S.fence(tip, z, g, z, t - 2, t + 1.5); for (const s of [crest, g]) S.post(s, z, 0.4, t, t + 6);
    }
    for (let i = 0; i < 2; i++) {
      const z0 = TRUSS[i] + 0.28, z1 = TRUSS[i + 1] - 0.28; portal(q, g, z0, z1, y(g) + 4.15, y(g) + 5.7, BROWN, LIGHT, DARK, i === (h > 0 ? 1 : 0) ? ['1902', 'CORTLAND STREET', 'DRAWBRIDGE'] : ['1997', 'RESTORED', 'STILL HERE']);
      sweep(D, crest - h * 0.75, z0 + 0.02, z1 - 0.02, y(crest) + HIGH - 0.1, BROWN, LIGHT); for (const e of [0.34, -0.34]) q.board(0.42, 0.62, plaque, g + e * 1.3, y(g) + 3.7, TRUSS[i] + 0.02, { a: e > 0 ? 0 : PI, px: 60, key: 'maker' });
    }
    // The street: open steel grating between the trusses, boards on the walks, all of it dark from below.
    const n = 6; for (let i = 0; i < n; i++) {
      const s0 = a + ((b - a) * i) / n, s1 = a + ((b - a) * (i + 1)) / n, flat = (z0: number, z1: number, up: number, c: number, code: number) => D.quad([s0, y(s0) + up, z1], [s1, y(s1) + up, z1], [s1, y(s1) + up, z0], [s0, y(s0) + up, z0], c, code);
      for (let j = 0; j < 2; j++) flat(j ? 0 : R0, j ? R1 : 0, 0.01, GRATE, M.CORRUGATED); flat(L0, R0, CURB_H, 0xa08a6c, M.PLANKS); flat(R1, L1, CURB_H, 0xa08a6c, M.PLANKS); for (const z of [-5.7, 6.1]) flat(z - 0.06, z + 0.06, 0.03, 0xf4f1ea, 0);
      D.quad([s0, y(s0) + 0.01, R1], [s1, y(s1) + 0.01, R1], [s1, y(s1) + CURB_H, R1], [s0, y(s0) + CURB_H, R1], BROWN, G, true); D.quad([s0, y(s0) + 0.01, R0], [s1, y(s1) + 0.01, R0], [s1, y(s1) + CURB_H, R0], [s0, y(s0) + CURB_H, R0], BROWN, G, true);
      D.quad([s0, y(s0) - 0.3, L0], [s1, y(s1) - 0.3, L0], [s1, y(s1) - 0.3, L1], [s0, y(s0) - 0.3, L1], 0x3b2c2a, G);
      const P = (s: number, z: number, up: number) => p.world(s, y(s) + up, z), e0 = h > 0 && !i ? MID : s0, e1 = h < 0 && i === n - 1 ? MID : s1, lay = (z0: number, z1: number, up: number, cls: number) => shut.floors.quad(P(e0, z0, up), P(e1, z0, up), P(e1, z1, up), P(e0, z1, up), 1, cls); // across the slit between the tips
      lay(R0, R1, 0, C.STREET); lay(L0, R0, CURB_H, C.SIDEWALK); lay(R1, L1, CURB_H, C.SIDEWALK);
    }
    // Beams under it, and the broad one at the tip that takes the knocks.
    joists(D, w, a + 0.9, b - 0.4, 2.7, 0x4c3431, 0.8); D.box(tip + h * 0.1, y(tip) - 0.28, (L0 + L1) / 2, 0.2, 0.56, L1 - L0, 0xb98a35, G); D.box(crest - h * 0.12, y(crest) + 0.012, (R0 + R1) / 2, 0.24, 0.02, R1 - R0, 0x8d8f92, G, 'b');
    const bars = barRail(BROWN, 1.1, 0.21), line = (o: number): XZ[] => Array.from({ length: Math.floor((b - a) * 2) + 1 }, (_, i) => [a + i / 2, o]);
    for (const [o, t] of [[L0, -1], [L1, 1]] as const) { trace(D, w, line(o), t, 2.3, bars); fascia(D, w, a, b, t < 0 ? 0 : 1, 0.08, -0.7, BROWN, { ribs: 3.2, lip: LIGHT }); shut.q.fence(a, o, b, o, y(a) - 0.6, y(crest) + 1.17); }
    if (h < 0) for (const s of [0, 1] as const) nameplate(q, MID - 1.5, y(MID) + 0.72, w.edge[s] + (s ? 0.14 : -0.14), s ? 1 : -1, 'CORTLAND ST.');
    open.q.fence(crest + h * 0.35, L0, crest + h * 0.35, L1, y(crest) - 1, y(crest) + 1.4);
    // It turns about a line across the bridge.
    const o = part.mesh(), pin = new THREE.Group(), [X, Y, Z] = p.world(crest, y(crest), 0); pin.position.set(X - k.x, Y - k.y, Z - k.z); o.position.set(p.x - X, p.y - Y, p.z - Z); pin.add(o); k.extra.push(pin);
    return pin;
  }) as [THREE.Group, THREE.Group];

  // Over the piers the street lies still, on the same stuff as the approaches.
  const A = paving(k); for (const [s0, s1] of [[FROM + 0.4, WEST], [EAST, TO + 1]]) {
    const P = (s: number, z: number, up: number) => p.world(s, y(s) + up, z), lay = (z0: number, z1: number, up: number, cls: number) => { const m = 3; for (let i = 0; i < m; i++) { const u = s0 + ((s1 - s0) * i) / m, v = s0 + ((s1 - s0) * (i + 1)) / m, c = [P(u, z0, up), P(u, z1, up), P(v, z1, up), P(v, z0, up)] as const; A.quad(c[0], c[1], c[2], c[3], cls); p.floors.quad(c[0], c[1], c[2], c[3], 1, cls); } };
    lay(R0, R1, 0.018, C.STREET); lay(L0, R0, CURB_H + 0.018, C.SIDEWALK); lay(R1, L1, CURB_H + 0.018, C.SIDEWALK);
    for (const z of [R0, R1]) A.quad(P(s0, z, 0.018), P(s1, z, 0.018), P(s1, z, CURB_H + 0.018), P(s0, z, CURB_H + 0.018), C.CURB, true);
    const e = s0 < MID ? s1 : s0, dn = (z: number, up: number) => P(e, z, up); A.quad(dn(L0, -1.6), dn(L1, -1.6), dn(L1, 0.018), dn(L0, 0.018), C.WALL, true); // what one sees when the leaf is up
  }
  A.done();
  const [E0, E1] = edges(k, p, w), bars = barRail(BROWN, 1.1, 0.21), l = long(w);
  for (const [E, o, t] of [[E0, L0, -1], [E1, L1, 1]] as const) for (const [s0, s1] of [[0, WEST], [EAST, l]]) {
    // Where the map still has a railing, along it; the rest straight on.
    const far = E.filter(([s]) => (s0 < MID ? s < FROM - 1.5 : s > TO + 1.5)), mine: XZ[] = []; for (let s = s0 < MID ? FROM - 1.5 : EAST; s <= (s0 < MID ? WEST : TO + 1.5) + 0.01; s += 0.5) mine.push([s, o]);
    trace(still, w, s0 < MID ? [...far, ...mine] : [...mine, ...far], t, 2.3, bars); fascia(still, w, s0, s1, t < 0 ? 0 : 1, 0.08, -0.7, BROWN, { ribs: 3.2, lip: LIGHT }); const [a, b] = [mine[0][0], mine[mine.length - 1][0]]; p.fence(a, o, b, o, y(a) - 0.6, max(y(a), y(b)) + 1.17);
  }
  return { leaves: both, arms: arms(k, p, w), alarm: alarm(k, p, w), shut, open, hulls: hulls() };
}

/** The gates that stop the road, one on each side, each with an arm that comes down: along, across, and which way it falls. */
export const GATES: [number, number, 1 | -1][] = [[-4, 13, -1], [55.6, -12.6, 1]];
const POST = 1.5;
function arms(k: Kit, p: Place, w: Way) {
  return GATES.map(([s, o, t]) => {
    const S = new Shape(), n = 17; for (let i = 0; i < n; i++) S.box(0.1 - 0.003 * i, 0.2 + i * 0.52, 0, 0.08, 0.53, 0.2 - 0.006 * i, i % 2 ? 0xf0eee6 : 0xc8372f, M.SHOW); S.box(0, -0.2, 0, 0.14, 0.8, 0.3, 0x3a3f41);
    for (const i of [4, 9, 15]) S.box(0.1, 0.2 + i * 0.52, 0, 0.13, 0.14, 0.14, 0xff3524, M.FLASH);
    const a = new THREE.Group(), [X, , Z] = p.world(s, 0, o), hold = new THREE.Group(); a.add(solid(S)); hold.position.set(X - k.x, k.g.world.floor(X, Z, 9).y + POST - k.y, Z - k.z); hold.rotation.y = turn(w); hold.add(a); a.userData.t = t; k.extra.push(hold);
    return a;
  }) as [THREE.Group, THREE.Group];
}

/** Red lamps that are lit while the bridge is not shut: on the blocks in the middle of the road, and along the tips of the leaves for whoever flies. */
function alarm(k: Kit, p: Place, w: Way) {
  const S = new Shape(); S.at(p.x - k.x, p.y - k.y, p.z - k.z, turn(w));
  for (const h of [1, -1]) { const s = (h > 0 ? EAST : WEST) + h * (TAIL + 1.1), u = top(w, s) + 1.02; for (const q of [0.74, 1.14]) S.tube([[s + h * 0.2, u + q, 0], [s + h * 0.215, u + q, 0]], [0.15, 0.13], 12, 0xff2a1c, M.FLASH); }
  const m = solid(S); m.visible = false; m.castShadow = false; k.extra.push(m); return m;
}

const SLABS = 5;
const hulls = () => Array.from({ length: SLABS * 2 }, (): Prism => ({ minX: 0, maxX: 0, minZ: 0, maxZ: 0, z0: -99, z1: -98, rings: [new Float32Array(8)], style: -1 }));
/** Bring the solid pieces to where the leaves are. */
export function follow(H: Prism[], w: Way, a: number) {
  const c = cos(a), n = sin(a), y = top(w, WEST); let i = 0;
  for (const h of [-1, 1] as const) for (let j = 0; j < SLABS; j++) {
    const P = H[i++], hinge = h > 0 ? EAST : WEST, d0 = 0.6 + ((ARM - 0.6) * j) / SLABS, d1 = 0.6 + ((ARM - 0.6) * (j + 1)) / SLABS, s0 = hinge - h * d0 * c, s1 = hinge - h * d1 * c, r = P.rings[0];
    [[s0, w.edge[0]], [s1, w.edge[0]], [s1, w.edge[1]], [s0, w.edge[1]]].forEach(([s, o], q) => { const [x, z] = spot(w, s, o); r[q * 2] = x; r[q * 2 + 1] = z; });
    P.minX = min(r[0], r[2], r[4], r[6]); P.maxX = max(r[0], r[2], r[4], r[6]); P.minZ = min(r[1], r[3], r[5], r[7]); P.maxZ = max(r[1], r[3], r[5], r[7]); P.z0 = y + d0 * n - 0.9; P.z1 = y + d1 * n + 0.05;
  }
  void abs;
}
