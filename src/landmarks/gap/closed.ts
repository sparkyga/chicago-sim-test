import type { Game } from '../../game/game';
import * as A from '../border/art';
import { Zone } from '../border/parts';
import { spot, turn, type Way } from '../exteriors/crossings';
import { group, type Kit } from '../exteriors/kit';

/** The bridge at Cortland Street has been closed to cars since September 2025, for years, and stays open on foot. Barricades across the street on both sides: metres along the bridge, across it from and to,
 *  and 1 for the side toward which they look. They stand well outside the run of the old cab. A third one takes half of the street at Clybourn Avenue, where only those who live there may turn in. */
const ACROSS: [s: number, o0: number, o1: number, to: 1 | -1][] = [[-46, -5.4, 7.6, -1], [79, -3.9, 10.6, 1]];
/** Where the one at Clybourn Avenue stands: the lane that leads west. */
const EARLY = [-868, 318.2] as const;
/** Points on the ways of the traffic that end there: nobody drives into them. See `close` in border/line.ts, which also takes the lanes that lead nowhere else. */
export const NO_CARS: [number, number][] = [[-1149, 324], [-1192, 342], [-1237, 353], [-1236, 356]];

export function closed(g: Game, w: Way) {
  for (const [s, o0, o1] of ACROSS) g.world.clearing([[s - 3, o0], [s + 3, o0], [s + 3, o1], [s - 3, o1]].map(([a, o]) => spot(w, a, o)), { trees: false, furniture: false, cars: true });
  g.world.clearing([[-872, 315], [-864, 315], [-864, 320.4], [-872, 320.4]], { trees: false, furniture: false, cars: true });
  // +x of a zone looks at whoever comes.
  const zone = (k: Kit, x: number, z: number, a: number) => new Zone(k, k.at(x, z, a), { bits: [], lamps: [], crew: [], rnd: () => 0.4 });
  group(g, 'cortlandlocal', ...EARLY, 'chunk', (k) => { zone(k, ...EARLY, 0).barricade(0, 0, 3.2, { text: A.plate(['ROAD CLOSED', 'LOCAL TRAFFIC ONLY']), key: 'cortland:local' }); });
  for (const [i, [s, o0, o1, to]] of ACROSS.entries()) {
    const mid = (o0 + o1) / 2, [x, z] = spot(w, s, mid);
    group(g, `cortlandshut${i}`, x, z, 'chunk', (k) => {
      const Z = zone(k, x, z, turn(w) + (to > 0 ? 0 : Math.PI)), wide = o1 - o0;
      const n = Math.round(wide / 3.2), d = wide / n, says = [['ROAD', 'CLOSED'], ['BRIDGE CLOSED', 'TO VEHICLES'], ['SIDEWALK', 'OPEN'], ['ROAD', 'CLOSED']];
      for (let j = 0; j < n; j++) Z.barricade(j % 2 ? 0.25 : 0, -wide / 2 + d * (j + 0.5), d - 0.3, { text: A.plate(says[j % 4]), key: `cortland:${j % 4}` });
    });
  }
}
