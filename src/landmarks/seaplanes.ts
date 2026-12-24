import type { Game } from '../game/game';
import { stand } from '../game/race/stand';
import { WEAR } from '../render/people';
import { stamp } from '../game/race';
import { AIR } from './races/air';
import { base, HUT } from './seaplanes/base';
import { landing, LANDING } from './seaplanes/landing';
import { lesson, SOLO, TEACHER } from './seaplanes/lesson';
import { show } from './seaplanes/show';
import { ASHORE } from './seaplanes/sortie';
import { STUNTS, stunts } from './seaplanes/stunts';

/** The seaplane jetty on the point north of North Avenue Beach: first flights, two games, the air races, and in August a show. */
export function seaplanes(g: Game) {
  base(g); show(g);
  const [x, z] = [ASHORE.x, ASHORE.z], look = ASHORE.look;
  g.games.add(
    { id: LANDING, name: 'Down on the mark', say: (n) => `${n} of 100`, x, z, look, medals: [50, 72, 90] },
    { id: STUNTS, name: 'Sixty seconds', say: (n) => `${n.toLocaleString('en-US')} points`, x, z, look, medals: [350, 800, 1300] },
  );
  g.quests.add({ id: SOLO, name: 'First solo', what: `Fly the seaplane once around with ${TEACHER} at the jetty north of North Avenue Beach.`, xp: 150, x, z, look });

  const races = async () => {
    const R = g.races, all = AIR.filter((c) => !R.locked(c.id));
    for (let i = 0; ; i = i + 3 >= all.length ? 0 : i + 3) {
      const page = all.slice(i, i + 3), n = await g.ask(TEACHER, 'Green on your left, red on your right. In the air that is most of the rules.', [...page.map((c) => { const b = R.best(c.id); return b === null ? c.name : `${c.name}, ${stamp(b)}`; }), ...(all.length > 3 ? ['More'] : [])]);
      if (n === null) return;
      if (n < page.length) { R.open(page[n].id); return; }
    }
  };
  const ask = async () => {
    const first = !g.quests.has(SOLO), n = await g.ask(TEACHER, first ? 'You want to go up. Everybody who walks this far does.' : 'She is fueled and dry. What will it be?', [first ? 'A first flight' : 'The first flight again', 'Down on the mark', 'Sixty seconds of tricks', 'The air races']);
    if (n === 0) lesson(g); else if (n === 1) landing(g); else if (n === 2) stunts(g); else if (n === 3) await races();
  };
  g.locals.add({
    id: 'seaplane-mechanic', name: TEACHER, job: 'seaplane mechanic', x: HUT.x + 0.4, z: HUT.z - 2.6, yaw: -0.5, mode: 'stand',
    folk: { skin: 0xb98560, hair: 0x8b8781, top: 0x3f6a86, low: 0x4a4f55, accent: 0xc4403a, wear: WEAR.cap },
    lines: [
      'Two seats, two floats, one propeller. Fewer parts than a bicycle, if you do not count.',
      'Low over the lake she is faster. The air piles up under the wings. The gulls have known for years.',
      'Pull too long and too slow and she nods off. Let her. She wakes up again by herself.',
      'At the top of a loop, press for a trick once more. You come out facing the other way and higher up. It is named after somebody. I forget who, they never came by.',
      'Under the bridges on the North Branch there is just room. I did not say that.',
      () => (g.stage.conditions.wind[0] ** 2 + g.stage.conditions.wind[1] ** 2 > 40 ? 'The sock is straight out. Good day for flying, bad day for hats.' : 'The sock hangs. Good day for hats.'),
    ],
    then: () => { void ask(); },
  });
  // Boards out where the other courses begin.
  stand(g, 'edges', { x: 2262, z: 756, a: 2.4 });
  stand(g, 'shore', { x: 1318, z: -2376, a: 0 });
  stand(g, 'river', { x: -1700, z: -332, a: -1.4 });
  stand(g, 'towers', { x: 2104, z: 1004, a: 0 });
  stand(g, 'lamps', { x: 1744, z: -1530, a: 0 });
  stand(g, 'pylons', { x: 1731, z: -621.5, a: 2.6 });
}
