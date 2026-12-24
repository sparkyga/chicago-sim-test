import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { C } from '../../world/classes';
import { Kit } from '../exteriors/kit';
import * as A from './art';
import type { Glow } from './glow';
import { point, sides, type Side } from './line';
import { FLASH } from './parts';

/** Metres between two buoys, and between the floats on the rope. */
const GAP = 40, FLOAT = 4;
const SIGNS = [['END OF MAP', 'fish may proceed'], ['TURN BACK', 'the lake insists'], ['MICHIGAN 50 MILES', 'bring snacks'], ['NO WAKE', 'no kidding'], ['ROPE CLOSED', 'use other rope'], ['LAKE CONTINUES', 'without you']];

/** A line of buoys on a rope around the lake side of the map, with lamps, and a board on every fourth. The lamps of those can be seen
 *  from the beach at night, far out where the lake seems to end. */
export function lake(g: Game, glow: Glow) {
  let n = 0;
  const far: [number, number, number, number][] = [];
  for (const S of sides(g.world)) {
    const wet = (s: number) => g.world.classAt(...point(S, s, 1)) === C.LAKE && g.world.shore(...point(S, s, 1)) > 8;
    for (let a = 0; a < S.l; a += GAP * 6) {
      const list: number[] = [];
      for (let k = 0; k < 6; k++) if (a + k * GAP < S.l && wet(a + k * GAP)) list.push(a + k * GAP);
      if (!list.length) continue;
      const [x, z] = point(S, Math.min(S.l, a + GAP * 3), 1), first = n;
      list.forEach((s, k) => { if ((n + k) % 4 === 0) { const [u, w] = point(S, s, 1); far.push([u, 3.01, w, 1.2]); } });
      n += list.length;
      g.sites.add({ id: `buoys:${first}`, x, z, r: 620, build: () => row(g, glow, S, list, first, x, z) });
    }
  }
  glow.add('buoys', far);
}

function row(g: Game, glow: Glow, S: Side, list: number[], first: number, x: number, z: number) {
  const k = new Kit(g, x, z), out = Math.atan2(S.nz, -S.nx), lamps: [number, number, number, number][] = [], home = `buoys:${first}`;
  list.forEach((s, i) => {
    const [bx, bz] = point(S, s, 1), n = first + i, p = k.at(bx, bz, out, 0), D = p.draw, tall = n % 4 === 0;
    D.cyl(0, 0, -0.5, 0.42, 0.62, 0.66, 12, 0xee6a1c); D.cyl(0, 0, 0.42, 0.55, 0.66, 0.5, 12, 0xf3f1ea);
    if (tall) { // a mast with a board that faces the city
      for (const [u, v] of [[0.32, 0.32], [0.32, -0.32], [-0.32, 0.32], [-0.32, -0.32]]) D.beam([u, 0.5, v], [u * 0.3, 2.9, v * 0.3], 0.05, 0xd8d5cc);
      D.box(0.24, 1.75, 0, 0.04, 0.95, 1.7, 0x9aa0a3); p.board(1.62, 0.88, A.plate(SIGNS[(n / 4) % SIGNS.length], '#f0c02c'), 0.27, 1.75, 0, { px: 80 }); D.cyl(0, 0, 2.9, 3.12, 0.13, 0.11, 8, 0xffa51f, FLASH);
    } else { D.cyl(0, 0, 0.55, 1.35, 0.4, 0.14, 10, n % 2 ? 0xee6a1c : 0xf3f1ea); D.cyl(0, 0, 1.35, 1.52, 0.1, 0.09, 8, n % 2 ? 0xfff1c8 : 0xffa51f, n % 2 ? M.LAMP : FLASH); if (n % 2 === 0) lamps.push([bx, 1.43, bz, 0.8]); }
    p.post(0, 0, 0.6, -1, 1.4);
    // The rope to the next one, with a float every few metres.
    const next = Math.min(GAP, S.l - s), q = p.local(...at3(S, s + next)), m = Math.round(next / FLOAT);
    for (let f = 1; f < m; f++) { const t = f / m; D.ball(q[0] * t, 0.06, q[2] * t, 0.13, 0.13, 0.26, 6, f % 2 ? 0xf3f1ea : 0x2f63a8); }
    D.beam([0, 0.1, 0], [q[0], 0.1, q[2]], 0.035, 0xe9d9a8);
  });
  const b = k.built(), y = b.root!.position.y;
  let t = first;
  k.each.push((dt) => { t += dt; b.root!.position.y = y + 0.05 * Math.sin(t * 1.3); });
  glow.add(home, lamps);
  return { ...b, dispose: () => glow.remove(home), update: (dt: number, d: number) => { for (const f of k.each) f(dt, d); } };
}
const at3 = (S: Side, s: number): [number, number, number] => { const [x, z] = point(S, s, 1); return [x, 0, z]; };
