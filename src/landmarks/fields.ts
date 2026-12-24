import type { Game } from '../game/game';
import { ahead } from './baseball/plate';
import { ballfield } from './fields/field';
import { diamond, FIELDS } from './fields/plan';
import { Softball } from './fields/softball';

/** Ball fields in the parks: what they look like, and what is played there. */
export function fields(g: Game) {
  const W = g.world;
  for (const p of FIELDS) {
    // The laser took some backstops for trees, and one grows on nearly every plate.
    for (const [x, z] of p.stumps ?? []) W.clearing([[x - 3, z - 3], [x + 3, z - 3], [x + 3, z + 3], [x - 3, z + 3]], { furniture: false, cars: false });
    // The camera stands behind the plate, and high up for a run.
    { const a = (p.turn * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a); W.clearing([[-16, -13], [9, -13], [9, 13], [-16, 13]].map(([f, r]): [number, number] => [p.x + s * f + c * r, p.z - c * f + s * r]), { furniture: false, cars: false }); }
    g.sites.add({ id: `field:${p.id}`, x: p.x, z: p.z, r: 190, build: () => ballfield(W, p) });
  }
  const parks = FIELDS.filter((p) => p.games.includes('sixteen')), look = (p: (typeof FIELDS)[number]): [number, number] => ahead(diamond(p, W), 11.6, 0), stand = (p: (typeof FIELDS)[number]) => { const [x, z] = ahead(diamond(p, W), -1.3, 1.4); return { x, z, look: look(p) }; };
  g.games.add({ id: 'sixteen', name: '16-inch softball', say: (n) => `${n} ${n === 1 ? 'run' : 'runs'}`, medals: [3, 6, 11], ...stand(parks[0]), spots: parks.map((p) => ({ name: p.name, ...stand(p) })) });
  g.quests.add({ id: 'shorthanded', name: 'Short-handed', what: 'Bat an inning of 16-inch softball in three parks. They are always short.', xp: 300, ...stand(parks[0]), count: () => `${Math.min(3, parks.filter((p) => g.store.data.counts[`sixteen:${p.id}`]).length)} of 3` });

  // One team for all the parks: it is wherever the player is.
  let ball: Softball | null = null, here: (typeof FIELDS)[number] | null = null;
  g.each.push((dt) => {
    const P = g.player, near = parks.find((p) => Math.hypot(P.x - p.x, P.z - p.z) < 150 && g.sites.live.has(`field:${p.id}`)) ?? null;
    if (near !== here) { here = near; if (near) ball ??= new Softball(g); ball?.move(near); }
    if (!near || !ball) return;
    ball.offer(); ball.idle(dt);
  });
}
