import type { Game } from '../../../game/game';
import { People } from '../../../render/people';
import { Batting } from '../../baseball/batting';
import { Crew } from '../../baseball/crew';
import { screen } from '../../baseball/screen';
import { SPEED } from '../../baseball/swing';
import type { Venue } from '../../baseball/venue';
import { Carry } from '../../wieners/food';
import { AIM, BOARD, FENCE, HOME, OX, OZ, diamondY, fence, fieldY, toHome } from '../plan';
import { Scores } from './board';
import { Crowd, MOST } from './crowd';
import { corner } from './corners';
import { Counter, goods, locals } from './folks';
import { Hawks } from './hawks';
import { ladder, loft } from './loft';
import { Park } from './park';
import { Seats } from './seat';
import { Stands } from './stands';
import { short, TEAM } from './team';
import { zero } from '../zero';

/** How far from the middle of the park its people are drawn. */
const NEAR = 235;

/** What there is to do in the ballpark. The building itself is next door, in the files around this folder. */
export function ballgame(g: Game) {
  const spot = { x: -478, z: -3104, look: [-482.5, -3100.3] as [number, number] };
  g.quests.add({ id: 'snowball', name: 'Frozen rope', what: 'Hit a home run at Wrigley Field while there was snow.', xp: 300, secret: true, hint: 'Nobody bats in winter. The ballpark is open anyway.' });
  g.games.add({ id: 'homer', name: 'Batting practice', say: (n) => `${n} ft`, medals: [380, 420, 445], ...spot });
  g.games.add({ id: 'derby', name: 'Home run derby', say: (n) => `${n} ${n === 1 ? 'home run' : 'home runs'}`, medals: [4, 9, 18], ...spot });
  g.games.add({ id: 'nine', name: 'Nine at-bats', say: (n) => `${n} ${n === 1 ? 'base' : 'bases'}`, medals: [6, 13, 20], ...spot });
  g.news.add({ id: 'derby', ad: 'The ballpark lends its field to anybody with a bat. Ten outs, then somebody else.', head: (d) => (d.best.derby > 1 ? `${d.best.derby} HOME RUNS IN ONE DERBY, WAVELAND AVENUE KEEPS THE BALLS` : 'DERBY HELD, WINDOWS FINE') },
    { id: 'nine', ad: 'Nine pitchers seek one batter for an afternoon. Bring patience.', head: (d) => `NINE PITCHERS, ONE BATTER, ${d.best.nine ?? 0} BASES` });
  // Two groups, which take two draw calls each: the seller and the quiet people in the seats, and everybody on the field, who are looked at through a long lens.
  const people = new People(MOST + 4, 240, 15), field = new People(12, 260, 60), d = { x: HOME.x, z: HOME.z, aim: AIM, y: diamondY }, crew = new Crew(d, field, TEAM), crowd = new Crowd(g, people), scores = new Scores(g), stands = new Stands(), hawks = new Hawks(field, g.world);
  const net = screen(d, 16.35), S = g.store.data, wall = fence(0).d;
  const venue: Venue = {
    place: 'wrigley', d, flat: fieldY, base: 27.43, mound: 18.44, speed: SPEED, wall, outline: () => FENCE.map(([x, z]) => toHome(x, z)), modes: ['practice', 'derby', 'nine'], ask: 'At the plate',
    rules: (W) => new Park(W), short, corner, street: (b) => (b.x > -372 ? 'onto Sheffield Avenue' : 'onto Waveland Avenue'), echo: [[0.19, 0.20], [0.34, 0.11]],
    begin: (_, snow) => { if (snow) g.quests.hint('snowball'); },
    out: (street, snow, where) => { g.quests.complete('homerun'); if (snow) g.quests.complete('snowball'); if (street && !S.counts.waveland) { S.counts.waveland = 1; g.store.touch(); g.progress.gain(100, `Hit one ${where}`); } },
    boards: scores, crowd, stands, hawks, screen: (on) => { net.visible = on; },
  };
  const batting = new Batting(g, venue, crew);
  const lunch = new Carry(g, [OX, OZ], 190), counter = new Counter(g, people, (i) => { if (i === 0) lunch.give('mustard'); });
  const seats = new Seats(g, (x, z) => crowd.fans.some((f) => Math.hypot(f.x - x, f.z - z) < 0.42), lunch);
  people.root.visible = false; people.root.name = 'ballgame'; people.root.userData = { batting, crew, crowd, scores, stands, hawks, counter, seats, lunch }; // for the tests
  field.root.name = 'ballplayers'; people.root.add(field.root, stands.mesh, net);
  g.stage.scene.add(people.root);
  g.sites.add({ id: 'wrigley:loft', x: BOARD.x, z: BOARD.z, r: 75, build: loft });
  g.sites.add({ id: 'wrigley:goods', x: counter.at.x, z: counter.at.z, r: 32, build: () => goods(counter.at) });
  locals(g);
  const alone = zero(g, { crowd, field: field.root, busy: () => batting.on });
  people.root.userData.zero = alone;
  let here = false;
  g.each.push((dt) => {
    const P = g.player, near = Math.hypot(P.x - OX, P.z - OZ) < NEAR && g.sites.live.has('wrigley:field');
    if (near !== here) { here = near; people.root.visible = near; alone.near(near); if (near) { crew.reset(); counter.open(); crowd.arrive(); } else { crowd.leave(); counter.shut(); stands.empty(); } }
    if (!near) return;
    if (batting.on) alone.back();
    batting.offer(); seats.update(dt); counter.update(dt); ladder(g);
    if (!batting.on) crew.update(dt, null);
    crew.pitcher.keen = batting.on;
    crowd.house = stands.house; crowd.update(dt, batting.on, batting.busy); scores.update(dt); stands.update(dt); hawks.update(dt, batting.live);
    people.update(g.stage.camera.position); field.update(g.stage.camera.position);
  });
  g.onEmote.push((id) => { if (here) crowd.answer(id, g.player.x, g.player.z); });
}
