import type { Game } from '../../../game/game';
import { People } from '../../../render/people';
import { Carry } from '../../wieners/food';
import { BOARD, OX, OZ } from '../plan';
import { Batting } from './batting';
import { Scores } from './board';
import { Crowd, MOST } from './crowd';
import { Counter, goods, locals } from './folks';
import { ladder, loft } from './loft';
import { Seats } from './seat';
import { Team } from './team';

/** How far from the middle of the park its people are drawn. */
const NEAR = 235;

/** What there is to do in the ballpark. The building itself is next door, in the files around this folder. */
export function ballgame(g: Game) {
  g.games.add({ id: 'homer', name: 'Batting practice', say: (n) => `${n} ft`, x: -478, z: -3104, look: [-482.5, -3100.3] });
  // One group for everybody, which takes two draw calls: the pitcher, three outfielders, the seller, and the crowd.
  const people = new People(MOST + 8, 240, 24), team = new Team(people), crowd = new Crowd(g, people), scores = new Scores(g), batting = new Batting(g, team, crowd, scores);
  const lunch = new Carry(g, [OX, OZ], 190), counter = new Counter(g, people, (i) => { if (i === 0) lunch.give('mustard'); });
  const seats = new Seats(g, (x, z) => crowd.fans.some((f) => Math.hypot(f.x - x, f.z - z) < 0.42), lunch);
  people.root.visible = false; people.root.name = 'ballgame'; people.root.userData = { batting, team, crowd, scores, counter, seats, lunch }; // for the tests
  g.stage.scene.add(people.root);
  g.sites.add({ id: 'wrigley:loft', x: BOARD.x, z: BOARD.z, r: 75, build: loft });
  g.sites.add({ id: 'wrigley:goods', x: counter.at.x, z: counter.at.z, r: 32, build: () => goods(counter.at) });
  locals(g);
  let here = false;
  g.each.push((dt) => {
    const P = g.player, near = Math.hypot(P.x - OX, P.z - OZ) < NEAR && g.sites.live.has('wrigley:field');
    if (near !== here) { here = near; people.root.visible = near; if (near) { team.reset(); counter.open(); crowd.arrive(); } else { crowd.leave(); counter.shut(); } }
    if (!near) return;
    batting.offer(); seats.update(dt); counter.update(dt); ladder(g);
    team.update(dt, batting.live); crowd.update(dt, batting.on, batting.busy); scores.update(dt);
    people.update(g.stage.camera.position);
  });
  g.onEmote.push((id) => { if (here) crowd.answer(id, g.player.x, g.player.z); });
}
