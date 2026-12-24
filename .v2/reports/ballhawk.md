# ballhawk: home runs on the street, and Strikeout at a painted box

Branch `claude/v2-ballhawk`. Two new games, three places for the first, four for the second, one small secret.

## What there is

**Ballhawk** (`src/landmarks/hawk/`, record `hawk`, medals 12, 19, 26 of 31). Nine balls, one an inning, about 105 s. Real launches in the live wind, flown through the ballpark and then through the street with its houses, trees, front steps and parked cars. One hears the bat, reads the people at the rail, runs, and stands where the ring closes.

| place | its own |
| --- | --- |
| Waveland and Kenmore | the classic; long ones go up Kenmore |
| Sheffield Avenue | a long narrow street, lefties, trees; harder to read |
| Lincoln Park, first diamond of `fields/` | the big soft ball, bare hands, one sees who bats; a runner on third instead of the visitors, thrown out at home |

- `round.ts` rules without a picture, `block.ts` what a ball meets on the street, `legs.ts` the runner (vault, stretch, leap, dive, scoop, fish), `eye.ts` camera, `hawk.ts` what one sees and hears, `places.ts` only numbers.
- Two regulars play along. They leave every fly within 3 m of you, tip the cap, and stay out of the line between camera and player.
- During a round the street is closed: sawhorses, no traffic, nobody strolls through (`street/closed.ts`).
- V looks through one's own eyes: they follow the ball, the ring closes on the ball, an arrow on it says where to run. The same arrow helps in the usual view when the ring lies beside the picture.
- Quests: "Glove work" (five on the fly in one round); secret "Return to sender" (a home run of the visitors back over the wall).

**Strikeout** (`src/landmarks/strikeout/`, record `strikeout`, medals 4, 8, 11). A box on a school wall, four pitches, batters who remember the last ones, no bases but ghosts, over after three runs. Prescott, Mayer, LaSalle II and Nettelhorst, each with its own wall, arcs, chalk and street. `duel.ts` rules, `yard.ts` the bay, chalk, lamp, `strikeout.ts` the rest.

**It takes a smaller ball** (`hawk/tee.ts`), a secret: after dark, two steps in front of home plate, whoever has played the driving range is asked "Tee it up". A clean drive (within about 60 ms) hits the scoreboard 143 m away.

## Decisions

- Three balls a round are caught at the wall and come on top of the nine, so the most is 9 × 3 + 2 × 2 = 31.
- What the radio says about a batter is always true; it only does not say much. A first, second and third round each teach one thing: the ring, the people at the rail, the radio.
- The people at the rail run along it to where the ball will come down, then point. That is seen from much farther away than an arm.
- The camera backs off instead of turning round, turns at most 60° a second, and on upright phones opens its lens to 88°. It may stand inside mapped houses, whose walls are drawn from outside only.
- 104 to 118 mph as asked, up to 124 on days with wind against the ball, or some draws would never end. The player runs 6.2 m/s, the regulars 5.2.
- A good throw flies free of trees and poles; a bad one does not.
- Strikeout is seen with a long lens (15°, 8 m behind the line) instead of the 30° of the brief: box and batter are one and a half times as large. A hit is seen from over the windows; a drive back at the pitcher from behind, until it is past.
- The three cars at Prescott are ours. Mayer's box is where the brief has it, LaSalle's 3 m and Nettelhorst's 1.5 m to the left, away from corners; the headings of all walls are measured to 0.01°.
- In snow the chalk is trodden instead, and a white ball is orange.
- **Left out: the left field bleachers.** They need a runner among benches and balls that stay in the ballpark, and the brief says to drop places before polish.

## Changes to files that are not mine

- `wrigley/outfield.ts`: the windscreen of the bleacher walkway is half as high, with two rails above, where Kenmore comes in and along Sheffield. The people there could not be seen from the street.
- `street/traffic.ts`, `walkers.ts`, `life.ts`: a set of closed ways, beside the `shut` and `off` of the road works. `world/collision.ts`: `columns(x, z, r)`, posts and trunks near a point.
- `baseball/batting.ts`, only in the merge: `g.claims` from the common branch now uses "wrigley" at the ballpark and "field" in the parks.
- `tests/sim/scenes.mjs`: scenes `hawk`, `hawkfar`, `hawkdive`, `hawkstretch`, `hawkback`, `strikeout`, `strikefield`, `strikebat`, `strikehit`.
- Shared baseball parts are used, not changed.

## Another place

`PLACES` in `hawk/places.ts` and `YARDS` in `strikeout/places.ts` are only numbers, and the suites run over all of them. A street needs: chair, start and the way one looks there, zone, field, closed box, rail. `facing()` turns it into ahead and right, so the wall may lie in any direction. A yard needs: foot of the wall, its exact heading, arcs, distance and name of the street, what to clear.
