import { WEAR } from '../render/people';
import type { Game } from '../game/game';
import { stamp } from '../game/race';
import type { Run } from '../game/race/ghost';
import { stand } from '../game/race/stand';
import { AIR } from './races/air';
import { STANDS, WATER } from './races/water';

/** Races on the water and in the air, each with the place where it is entered, and three people who have to do with those on the water. The boards for the air are in seaplanes.ts. */
export function races(g: Game) {
  const R = g.races, best = (id: string) => R.best(id), winter = (q: Game) => q.stage.conditions.snowCover > 0.25;
  R.add(...WATER, ...AIR);
  // Fast runs to race against. They come a moment later, so that nobody waits for them at the start.
  for (const file of [import('./races/ghosts.json'), import('./races/airghosts.json')]) void file.then((m) => { Object.assign(R.gold, m.default as Record<string, Run>); }, () => { /* offline: then without */ });
  for (const [id, at] of Object.entries(STANDS)) stand(g, id, at);
  g.locals.add(
    {
      id: 'opal', name: 'Opal', job: 'timekeeper', x: 2321.6, z: 786.6, yaw: 0.5, does: 'time', folk: { skin: 0x704327, hair: 0x2c1f18, top: 0x7d8c78, low: 0x3a4048, accent: 0xc9c2ae, wear: WEAR.cap | WEAR.longHair },
      lines: [
        'Twice around the four cans. The clock starts with the green light, whether you do or not.',
        () => { const b = best('oval'); return b === null ? 'No time on the board yet. This is the best moment to become the fastest person I know.' : `${stamp(b)} is on the board. It is yours, so nobody will mind if you beat it.`; },
        'Open the throttle just as it turns green. Too early is no better than too late.',
        'Lean into a turn and stay in it, then straighten up. The boat gives back what you put in.',
        (q) => (winter(q) ? 'Ice on the jetty, and the lake is still racing itself. Mind the rail.' : 'This arm is shaped like a hook. Behind it the water is flat, and that is where people learn.'),
      ],
    },
    {
      id: 'rufus', name: 'Rufus', job: 'harbormaster', x: 704.6, z: -3103.4, yaw: -1.1, does: 'list', folk: { skin: 0xc78a5f, hair: 0xa9a7a3, top: 0x5d6f80, low: 0x3a4048, accent: 0xe08a1e, wear: WEAR.vest | WEAR.cap },
      lines: [
        'No wake in the harbor. It says so on the sign, and I say so from the dock.',
        () => { const n = R.runs('harbor') + R.runs('harbor-back'); return n > 1 ? `You again. That makes ${n} times. I write them down.` : n ? 'That was you, just now. I wrote it down.' : 'Somebody put up a board about a race. There is no race. There is a harbor.'; },
        (q) => (winter(q) ? 'The boats come back in May. Until then I shout at ice.' : 'The boats stay from May to October. The docks stay all year. Remember that in the turns.'),
        'If you must go fast, go fast somewhere else. If you must go fast here, at least go straight.',
      ],
    },
    {
      id: 'mavis', name: 'Mavis', job: 'swan keeper', x: 1462.6, z: 271.6, yaw: 0.4, does: 'crumbs', hours: [7, 21], folk: { skin: 0xf3cfb3, hair: 0xa9a7a3, top: 0x9a8f86, low: 0x55606a, accent: 0x8c9f8a, wear: WEAR.longHair | WEAR.apron },
      lines: [
        'The white ones with pedals are mine. The white ones with opinions are not.',
        'Twice around the island, red cones on your right. The real swans have the right of way. They know it.',
        () => { const b = best('swans'); return b === null ? 'Nobody has raced one yet that I know of. People usually bring a sandwich.' : `${stamp(b)}. For a swan that is indecent.`; },
        'Brake in a turn and the whole bird swings around. It looks silly, and it works.',
      ],
    });
}
