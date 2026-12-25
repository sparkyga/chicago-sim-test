# animals: how they move, and what they do when

Picture: `after-animals.jpg` (before, now, in the game, a chase round a trunk; pigeons on a wire, geese in the snow).

## Ten worst things, mended

1. No animal slept on its side. Now lions, wolves, painted dogs, bears, pigs, ponies, zebras, cows and goats do, each kind in its own share, and others curl up nose to tail. They go over from lying and come back onto the belly before they get up. Kangaroos, camels and giraffes stay as they were.
2. The cat sat up like a squirrel, hands in the air. It sits like a cat, tail round its feet.
3. A small dog's paw hung in the air at a curb, up to 10 cm when it stopped there. Measured with a terrier, a beagle, a cat and a labrador at eleven places each: 3 to 4 cm for a few pictures while it steps down, 5 to 6 cm at two places for the cat and one for the beagle. In the suite `dogs`: none of 5,198 looks.
4. Terriers and beagles slept with their tail straight up.
5. Birds jumped off at 4 to 5 m/s from one picture to the next. Now 2 m/s, and faster with every beat.
6. Tails and wingtips went through the ground on landing. Now 2 cm at most.
7. The tail of a cardinal was in the ground while it sang, preened or slept.
8. A dog lifted its hind foot to scratch before it sat.
9. Whoever lay or sat could slide along when it set off. Now it gets up first (0.00 m/s while it is down, geese and cats measured), and the person with the leash waits.
10. A pigeon could settle inside a tree trunk.

## Habits

- **Dogs** wear coats in the cold, most of the small ones, few of the big ones: red plaid, quilted navy, olive, knitted with rings; a yellow one in the rain. They shake themselves more often when it is wet, and do not lie down in the cold. With snow lying they keep out of the gutter, where the plow's banks are: those are only drawn (`drift.ts`), and a dog stood in one up to its head.
- **Squirrels** in pairs chase each other round a trunk, the second in the tracks of the first, more often in winter.
- **Geese** in the cold sit in the grass with their breast to the wind, or stand on one leg.
- **Pigeons and sparrows** sit down more in the cold. Whoever walks under birds on a ledge no longer scares them.
- **Rabbits** come out on winter evenings as well.
- **Cats** are new: four looks, in alleys and front yards, rare in winter, not in rain. They nap by a wall, sit, walk a few steps and run from whoever runs. Most of them come to somebody who stands still for five seconds. They are not in the journal, so nobody's count changes.
- **Wires**: pigeons and sparrows sit in rows on the thick wires of the alleys, feet on the pieces as they are drawn, and not among branches. It switches itself on when the poles of "alleys" (`world.lines`) are in; until then nothing happens. Tried in a throwaway copy on top of their commit 2259f4f1: 12 flocks on wires in 24 looks at six places, all within 7 cm of the ideal curve. The picture of it was taken there, with one line of theirs mended: `hangWires` rounded to quarters of a metre and left out up to 41 % of the spans. They know; as long as that stands, some birds sit on a wire that is not drawn.

## Files outside `src/landmarks/animals`

`src/anim/quad.ts`, `skeleton.ts`, `fowl.ts` (postures, curb, landing), `src/landmarks/zoo/stances.ts`, `life.ts` (who sleeps how), `src/landmarks/animals.ts`.

## Numbers

- Ten streets: the same mean of 1,262 k triangles before and after; calls differ by one on two streets, once up and once down. No new draw call.
- Processor time per animal, three places, two seeds, in turns with the version before: 16.7 against 16.9 µs.

## Tests

Headless: `animals` 28, `habits` 10 (new, about 110 s; the check of the gutter came last), `gaits` 14 (three new checks), `dogs` 11, `zoo` 3, `farm` 17, `zoogrounds` 15, `wedding` 40, `guests` 8, `recordsback` 11, `thirteen` 53. `animals`, `habits`, `dogs`, `guests`, `zoogrounds`, `recordsback` and `thirteen` ran on the state handed in last, merged with the common branch; `gaits`, `zoo`, `farm` and `wedding` on the hand-in before it (since then only `land.ts` changed, and what came with the common branch). Browser: `zoo-budget` 5, `shaders` 3.
- Browser `animals` is 11 of 12 here: the gulls may take 1 ms and took 1.0 to 1.2 in three runs, 0.7 in a fourth; the version before took 0.8 twice. The processor time above says there is no difference, but on this machine that is not proven in a browser. Please run it alone on a quiet one.
- In its first run `animals` was also red on "spotting a goose". Not explained: 28 tries on their own and the next full run were good.
- Changed in old checks: `dogs` looks on until three trees have been read (it stopped as soon as the other numbers were in); the lowest point of an animal leaves out long hair everywhere, and the ear that is lain on for whoever lies on its side.

- `dogs` is not steady with every run. On the last merge: 2 of 7 runs red on the length of a leash (15 and 26 cm over), 1 on too few trees read. With the person stopping as soon as the dog is caught behind something: 12 runs (seeds 5 to 16), none red on the leash (6 cm at most), one red because a dog and a person came within 14 cm of each other (20 are asked for). The common branch alone, six runs: green, 4 cm and 20 cm at the edge.

## What is weak

- The phone was only looked at emulated (touch, 844 x 390, snow at sunset): no errors, 10 to 12 animals, 0.6 to 0.7 ms on this machine. People, and dogs that cross a street, still walk through the banks of snow. Geese and rabbits were seen in falling snow at sunset; coats, cats and the chase only at noon without snow.
- A lion that lies on its side has some of its mane in the ground.
- Dogs that wait for more than 45 s in summer lie on their side; seen in the strips, not in a street.

For `LOG.md`: Lions, pigs, wolves and ponies sleep on their side or curled up. Dogs wear coats in winter, squirrels chase each other round trunks, geese sit out the cold, and there are cats in the alleys.
