import type { Game } from '../game/game';
import { part } from '../core/part';
import { ahead } from './baseball/plate';
import { Ground } from './fields/hard';
import { diamond, FIELDS } from './fields/plan';
import { Softball } from './fields/softball';

/** What comes when somebody is near. */
const FIELD = part(() => import('./fields/field'), (m) => m);

/** Ball fields in the parks: what they look like, and what is played there. */
export function fields(g: Game) {
  const W = g.world;
  for (const p of FIELDS) {
    // The laser took some backstops for trees, and one grows on nearly every plate.
    for (const [x, z] of p.stumps ?? []) W.clearing([[x - 3, z - 3], [x + 3, z - 3], [x + 3, z + 3], [x - 3, z + 3]], { furniture: false, cars: false });
    // The camera stands behind the plate, and high up for a run.
    { const a = (p.turn * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a); W.clearing([[-16, -13], [9, -13], [9, 13], [-16, 13]].map(([f, r]): [number, number] => [p.x + s * f + c * r, p.z - c * f + s * r]), { furniture: false, cars: false }); }
    g.sites.add({ id: `field:${p.id}`, x: p.x, z: p.z, r: 190, files: [FIELD], build: () => FIELD.it!.ballfield(W, p) });
  }
  const parks = FIELDS.filter((p) => p.games.includes('sixteen')), look = (p: (typeof FIELDS)[number]): [number, number] => ahead(diamond(p, W), 11.6, 0), stand = (p: (typeof FIELDS)[number]) => { const [x, z] = ahead(diamond(p, W), -1.3, 1.4); return { x, z, look: look(p) }; };
  g.games.add({ id: 'sixteen', name: '16-inch softball', say: (n) => `${n} ${n === 1 ? 'run' : 'runs'}`, medals: [3, 6, 11], ...stand(parks[0]), spots: parks.map((p) => ({ name: p.name, ...stand(p) })) });
  g.quests.add({ id: 'shorthanded', name: 'Short-handed', what: 'Bat an inning of 16-inch softball in three parks. They are always short.', xp: 300, ...stand(parks[0]), count: () => `${Math.min(3, parks.filter((p) => g.store.data.counts[`sixteen:${p.id}`]).length)} of 3` });
  g.news.add({ id: 'shorthanded', ad: 'Softball in four parks, sixteen inches, no gloves. Batter wanted. Ghosts are provided.', head: 'SOMEBODY SHOWED UP: SHORT-HANDED TEAMS PLAY ON' });

  // Practice and derby have one record each, wherever they are played.
  for (const id of ['homer', 'derby'] as const) { const q = g.games.list.find((k) => k.id === id); if (q?.x !== undefined) q.spots = [{ name: 'Wrigley Field', x: q.x, z: q.z!, look: q.look }, ...FIELDS.filter((p) => p.games.includes(id === 'homer' ? 'practice' : 'derby')).map((p) => ({ name: p.name, ...stand(p) }))]; }

  // One team for all the parks: it is wherever the player is.
  const made = new Map<string, Ground>();
  let ball: Softball | null = null, ground: Ground | null = null, here: (typeof FIELDS)[number] | null = null;
  g.each.push((dt) => {
    const P = g.player, near = FIELDS.find((p) => Math.hypot(P.x - p.x, P.z - p.z) < 150 && g.sites.live.has(`field:${p.id}`)) ?? null, soft = !!near?.games.includes('sixteen');
    if (near !== here) {
      here = near; if (soft) ball ??= new Softball(g); ball?.move(soft ? near : null);
      if (ground && ground.p !== near) ground.show(false);
      if (near && !soft) { if (ground?.p !== near) ground = made.get(near.id) ?? null; if (!ground) made.set(near.id, (ground = new Ground(g, near))); ground.show(true); }
    }
    if (!near) return;
    if (soft) { ball!.offer(); ball!.idle(dt); } else ground!.update(dt);
  });
}
