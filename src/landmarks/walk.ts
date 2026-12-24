import { tee } from '../anim/wardrobe';
import { audio } from '../core/audio';
import type { Game } from '../game/game';
import { dark } from '../game/news';
import { U } from '../render/materials';
import { HOUSE } from './musicbox/plan';
import { AT } from './walk/route';
import { doorSet, shirt, streetSet } from './walk/set';
import { ID, Tale } from './walk/tale';
import { curb } from './walk/curb';

/** For the suite and the tools. */
export const tales: Tale[] = [];

/** The walking man of the light at Addison and Southport has left his lamp, and one walks beside him to the movies. A secret, and one without words. */
export function walk(g: Game) {
  g.quests.add({ id: ID, name: 'Walk', secret: true, xp: 400, hint: 'At one corner the light has nobody in it.', what: 'Walked somebody to the movies on Southport Avenue.', steps: ['After dark he is on the wall. He needs something bright to walk on.', 'They have him almost. Keep going north.', 'He is in the lobby of the Music Box.'] });
  g.news.add({ id: ID, ad: 'MISSING from his post: one pedestrian. Glows. Last seen walking.', head: 'HAND SEEN AT BAR. "LONG SHIFT."' });
  tee({ id: 'walkers', name: 'Walk tee', color: 0x23272b, need: { quest: ID, text: '???' } }, shirt);
  const T = new Tale(g), S = curb(g, T); tales.push(T);
  // No parked car between him and whoever comes along, nor on the way he takes over the lot.
  g.world.clearing([[-1157.9, -3022], [-1160.6, -3022], [-1163.4, -3318], [-1160.3, -3318]], { trees: false, furniture: false, cars: true });
  g.world.clearing([[-1157, -3046], [-1157, -3100], [-1145.5, -3100], [-1145.5, -3046]], { trees: false, furniture: false, cars: true });
  // The first piece of the lot has a garden fence on the map, and four crowns hang down to eye height in front of the long wall.
  g.world.clearing([[-1155, -3044.9], [-1155, -3069], [-1141, -3069], [-1141, -3044.9]], { trees: true, furniture: false, cars: false, plants: true });
  g.world.clearing([[-1158.4, -3101], [-1158.4, -3151], [-1153.4, -3151], [-1152.2, -3101]], { trees: true, furniture: false, cars: false });
  g.sites.add({ id: 'walk-street', x: -1152, z: -3165, r: 200, build() { const y = [AT.sign, 3074, AT.R, AT.daisy].every((s) => g.world.isReady(-1152, -s, 6)); if (!y) return { update: () => { if ([AT.sign, 3074, AT.R, AT.daisy].every((s) => g.world.isReady(-1152, -s, 6))) g.sites.drop('walk-street'); } }; T.base.clear(); return streetSet(g, T.base); } });
  g.sites.add({ id: 'walk-doors', x: HOUSE.x + 9, z: HOUSE.z + 4, r: 60, build: () => doorSet() });
  const lamp = U.uWalk.value; let near = 0;
  g.each.push((dt) => {
    const P = g.player, d = Math.hypot(P.x - AT.light[0], P.z - AT.light[1]), done = g.quests.has(ID);
    lamp.set(done ? 2 : 1, AT.light[0], AT.light[1], done ? 0 : 26);
    if (!done && d < 14 && !dark(g)) { if ((near += dt) > 5) g.quests.hint(ID); }
    S.frame(dt); T.frame(dt);
    if (T.on && T.M.show && T.now !== 'sign' && T.far() < 30) audio.own(); // no songs: one is to hear his feet
  });
}
