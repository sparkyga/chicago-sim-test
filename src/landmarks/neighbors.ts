import type { Game } from '../game/game';
import type { Local } from '../game/locals';
import { WEAR, type Folk } from '../render/people';
import { favors, type Favor } from './neighbors/favors';
import { accordion, biscuit, bookcart, chesstable, glasses } from './neighbors/things';
import type { Prism } from '../world/collision';
import { cold, month } from './street/cold';

const WEST = Math.PI / 2;
/** Colours for the cold half of the year; the rest stays as it is. */
type Winter = Partial<Folk>;

const LILY: Favor = {
  id: 'lorna', who: 'Lorna', ask: 'There is an old lily pool north of the zoo, behind a wooden gate. Birds stop there when they are tired. Would you look in for me?', yes: 'I will look',
  x: 1333, z: -526, label: 'the lily pool', done: 'Looked in on the lily pool for Lorna', thanks: 'You went to the lily pool. Good. Now there are two of us who check on it.',
};
const TIN: Favor = {
  id: 'nadia', who: 'Nadia', ask: 'The Wizard of Oz was written in Chicago, and the Tin Man stands in Oz Park. Would you tell him it is still in print?', yes: 'I will tell him',
  x: 487, z: -190.5, label: 'the Tin Man in Oz Park', done: 'Told the Tin Man for Nadia', thanks: 'You told him? How did he take it? He never shows much.',
};

/** Five people who are out in the neighborhood and will talk. */
export function neighbors(g: Game) {
  const F = favors(g, LILY, TIN);
  const lorna: Local = {
    id: 'lorna', name: 'Lorna', job: 'birder', x: 853.7, z: -3214.2, yaw: WEST, mode: 'shout', scale: 0.97, hours: [5, 21],
    folk: { skin: 0xe3ad88, hair: 0xa9a7a3, top: 0x6f7a5c, low: 0x5b564a, accent: 0x8a7f63, wear: WEAR.cap | WEAR.vest },
    lines: F.lines(LILY, [
      (q) => `Shh. ${month(q) < 3 || month(q) > 11 ? 'There may be an owl. There may also be a pine cone.' : month(q) > 5 && month(q) < 9 ? 'Green heron, second branch. No, that is a leaf.' : 'Warblers. They came a thousand miles and they are the size of a thumb.'}`,
      'The woods belong to the birds. We get the path. It is a fair deal.',
      'In spring and fall the tall buildings downtown turn lights off at night, so the birds do not get lost. It helps more than you would think.',
      'Night herons nest at the zoo every summer, in the trees over the visitors. They know it is free.',
      'The totem pole across the park is the second one. The first went home to British Columbia in 1985.',
    ]),
    then: () => F.offer(LILY),
  };
  const walt: Local = {
    id: 'walt', name: 'Walt', job: 'chess player', x: 2084.86, z: 959.8, yaw: WEST, mode: 'sit', hours: [7, 23],
    folk: { skin: 0x704327, hair: 0xa9a7a3, top: 0x5a6b78, low: 0x3f4247, accent: 0x6d5f4c, wear: WEAR.vest },
    lines: [
      'I play both sides. So far it is even.',
      'The pavilion is from 1957. Some of the games are, too.',
      'The man who paid for it made electric organs. That may be why we like it quiet.',
      'The stone king and the stone queen stand at opposite ends. It happens in the best families.',
      'Go out on the long pier by the beach when the sun is low. The skyline does the rest.',
      'On windy days the lake takes a piece now and then. That salt shaker is a bishop.',
    ],
  };
  const bruno: Local = {
    id: 'bruno', name: 'Bruno', job: 'busker', x: -2286.6, z: 1138.4, yaw: -WEST, mode: 'carry', scale: 1.02, hours: [9, 1],
    folk: { skin: 0xc78a5f, hair: 0x2c1f18, top: 0x7a4a44, low: 0x2f3338, accent: 0x54493d, wear: WEAR.cap | WEAR.vest },
    lines: [
      'Any requests? I know four songs, so choose carefully.',
      'Trains have stopped here since 1895. They always come in on the chorus.',
      'This was Polish Downtown. An accordion on this corner was not a joke. It was a job.',
      'Three streets, six corners. Whichever way you go, you wait for a light.',
      'Up Damen there is a park in the air, on the old freight line. There is a ramp, so bring wheels.',
      'The building shaped like an iron is full of studios. First Friday of the month they leave the doors open.',
    ],
  };
  const paula: Local = {
    id: 'paula', name: 'Paula', job: 'dog owner', x: 798.7, z: -2809.3, yaw: WEST, scale: 0.98, hours: [6, 22],
    folk: { skin: 0xd9a27c, hair: 0x4e3020, top: 0x57798a, low: 0x4a4f57, accent: 0x9a8f7a, wear: WEAR.longHair },
    lines: [
      'This is Biscuit. He is white. You will have to trust me on that.',
      'The big dog beach is up at Montrose. This one is for dogs who do not like crowds, or waves, or sand.',
      'The boats go out at the end of October and come back in May. In between the harbor is ours.',
      'The Belmont Rocks were just down the shore. Gay Chicago spent thirty summers there and painted the stones.',
      'People fish for perch along the harbor wall. Biscuit has offered advice.',
    ],
  };
  const nadia: Local = {
    id: 'nadia', name: 'Nadia', job: 'bookseller', x: -2222.5, z: 1128.45, yaw: -0.73, mode: 'stand', scale: 0.95, hours: [9, 23],
    folk: { skin: 0x9a6038, hair: 0x1f1a19, top: 0x7b6a7d, low: 0x33363c, accent: 0x5f6d58, wear: WEAR.apron | WEAR.longHair },
    lines: F.lines(TIN, [
      'Three floors of used books. The good ones are upstairs. So are the others.',
      'Everything on the cart is a dollar. That is a price, not a review.',
      'Nelson Algren lived a few blocks south and wrote about all of this. There is a fountain for him at Division and Ashland.',
      'Bucktown is named after goats. People kept them in the yard. Now it is strollers.',
      'If it rains, the cart goes in. If it drizzles, we call it character.',
    ]),
    then: () => F.offer(TIN),
  };
  // On the ground, also where a platform of the L is overhead.
  for (const l of [lorna, walt, bruno, paula, nadia]) Object.defineProperty(l, 'y', { get: () => g.world.surface(l.x, l.z).y });
  g.locals.add(lorna, walt, bruno, paula, nadia);

  glasses(g, lorna);
  chesstable(g, walt);
  accordion(g, bruno);
  biscuit(g, paula);
  bookcart(g, nadia);

  // Nobody walks through them.
  const M = g.world.collision.moving, body = [lorna, walt, bruno, paula, nadia].map((l): [Local, Prism] => [l, { minX: l.x - 0.15, maxX: l.x + 0.15, minZ: l.z - 0.15, maxZ: l.z + 0.15, z0: 0, z1: 0, rings: [new Float32Array([l.x - 0.15, l.z - 0.15, l.x - 0.15, l.z + 0.15, l.x + 0.15, l.z + 0.15, l.x + 0.15, l.z - 0.15])], style: -1 }]);
  g.each.push(() => {
    for (const [l, b] of body) {
      const q = g.locals.figure(l), i = M.indexOf(b);
      if (q && i < 0) { b.z0 = q.y - 0.1; b.z1 = q.y + 1.7; M.push(b); } else if (!q && i >= 0) M.splice(i, 1);
    }
  });

  // Coats and hats while it is cold.
  const winter: [Local, Winter][] = [
    [lorna, { top: 0x55604a, accent: 0x7a4a44, wear: WEAR.coat | WEAR.beanie }],
    [walt, { top: 0x3b4450, accent: 0x5b564a, wear: WEAR.coat | WEAR.beanie }],
    [bruno, { top: 0x4d3a33, accent: 0x54493d, wear: WEAR.coat | WEAR.cap }],
    [paula, { top: 0x4b5b6b, accent: 0x8a7f63, wear: WEAR.coat | WEAR.beanie | WEAR.longHair }],
    [nadia, { top: 0x5b4a5e, accent: 0x5f6d58, wear: WEAR.coat | WEAR.longHair }],
  ], summer = winter.map(([l]) => ({ ...l.folk }));
  let t = 0, was = false;
  g.each.push((dt) => {
    if ((t -= dt) > 0) return;
    t = 2;
    const c = cold(g);
    if (c !== was) winter.forEach(([l, w], i) => Object.assign(l.folk, summer[i], c ? w : {}));
    was = c;
  });
}
