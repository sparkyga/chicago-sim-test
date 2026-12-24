# Mini golf and golf: report on part B of `w2-lawn.md`

Branch `claude/v2-golf`, merged with the common branch (0da3ac70) and, because the third floor stands in their new Flat Iron, with `claude/v2-landmarks-west` in its last state (e90edd2c). Whoever merges this branch gets the west side with it. Where the west side and the new trees, yards and snow of the common branch met, in `world.ts`, `worker.ts` and `build/ground.ts`, I kept both. All eight steps of part B are built; nothing was left out from the end.

Pictures: `w2-golf-1.jpg` every place on a December evening with snow, `w2-golf-2.jpg` summer, `w2-golf-3.jpg` the putt and the drive with version 1 above them, `w2-golf-4.jpg` on a phone.

## What there is to play

| Game (id) | Where | How one gets there | Files in `src/landmarks/lawn/` |
| --- | --- | --- | --- |
| Mini golf (`minigolf`) | Nine holes on Diversey, as before | Hut or any tee | `golf.ts` (`Rounds`, one engine for all holes), `course.ts`, `greens.ts`, `putt.ts` |
| | "Nine by nine artists", Flat Iron, third floor | Freight elevator behind the studio doors, 1579 Milwaukee | `artgolf.ts` (holes), `flatiron.ts` (elevator, room), `gallery.ts`, `sculptures.ts`, `arty.ts` (material) |
| Deck golf | Three lanes on the lower deck of the beach house | Stairs of the ship | `deckgolf.ts` |
| Ten balls at the flags (`pins`) | Diversey, upper tier; Wrigley Field, platform on the upper deck | Mapped steps; ramps and stairs of the ballpark | `pins.ts`, `range.ts`, `upperdeck.ts` |
| Long drive (`drive`) | Diversey, lower deck | As before | `range.ts` |
| The ninth (`ninth`) | Lakefront course, 323 real yards toward the clock tower | From the Lakefront Trail | `ninth.ts` |

One swing for all of golf: `swing.ts` (`Meter` on the ground, `Swing`), rules in `drive.ts`. The body is in `golfer.ts`, sounds in `golfsounds.ts`, line, ball and club bag in `golfmarks.ts`.

## Decisions

- **Third floor of the Flat Iron.** The elevator is at 1579 Milwaukee Avenue, as the plan says. The green arch of the plan is on North Avenue in the measured house, so the doors with the red marquee are the way in. The room is only built while somebody is up there; the outside of the house is hidden from in there, because its walls are drawn from both sides and would hang in the windows. The windows stand between the real piers.
- **The ninth has no driver.** With one, 81 % of the best players needed three strokes. The board at the tee says why there is none.
- **Pins: the yards on the ring are for the tee one stands on.** From the upper deck of the ballpark a ball flies farther; the clubs know that (`Bag(drop)`).
- **Long drive without wind and without the net.** What counts is where the ball would end on an empty field in still air, so every bay and every day are worth the same. The old record of 257 stays comparable: a clean drive goes 230 to 235 yards, all one has 256 to 259.
- **A lost ball** goes back to where it was hit from, or just before the bridge when the bridge has opened there.
- **Signs dissolve** when the camera of a golfer comes closer than two metres, or they would stand before a ball that lies just past the tee.
- **V, the view key of the common table:** from above in mini golf and on the ninth's green, close to the ball in the full swing. Upright phones begin close, because the ring is 1.4 times larger there.
- **Snow.** Since the new blanket has thickness, it is kept off the lanes on Diversey, the hut and the field of the ballpark. On the ninth ball, ring and shoes are on top of it; its mown tee and its green lie on it like carpets. In 24 cm of snow everything can be played. No beach grass in the bunkers of the ninth and no prairie before the ball.
- **Deck golf counts only for the stars** and has a card of its own. The lanes roll, the house does not.
- **The players on the field of Wrigley Field** take a break while somebody plays from the upper deck.
- Two steamer chairs of the beach house moved to the lake side, a few seats behind home plate made room for the platform, trees that grew through the windows on North Avenue are gone.

## Numbers

Players of the plan on the real code, medians or means (plan in brackets):

| | Beginner | Casual | Good | Expert |
| --- | --- | --- | --- | --- |
| Flags, no wind, of 100 | 39 (42) | 62 (62) | 84 (84) | 96 (95) |
| Flags, 4 m/s | 31 (32) | 58 (57) | 83 (81) | 94 (94) |
| The ninth, strokes | 5.4 (5.5) | 4.5 (4.6) | 4.1 (4.2) | 3.5 (4.0) |

| Nine holes | First time | With practice |
| --- | --- | --- |
| Diversey | 27.8 (27.9) | 20.4 (20.0) |
| Flat Iron | 31.5 (29.4) | 17.8 (17.3) |
| Beach house, three lanes, par 8 | 10.9 | 5.7 |

- No hole is an ace every time any more. The most frequent ones with practice: "Diner, late" 75 %, "Two people and a fork" 58 %.
- 84,000 strokes of beginners on Diversey: every ball comes to rest, none gets stuck.
- From hit to next ball 5.4 to 6.0 s without touching anything; ten balls in a hurry take 22 s.
- Holding and tapping count from the moment of the event: 24, 30, 60, 75 and 144 pictures a second give the same ball within 2 yards, the tap within half a thousandth of a second. A tap within 20 ms is pure; 60 ms off costs 15 of 192 yards with the wood and bends the ball by 9.
- 253 interruptions (E, teleport, bike, menu, a call; at 5 to 9 stages of every game) and a ride up and down with four kinds of trouble: nothing stays behind, nobody is stuck. Random keys: 60 s and more at every place.
- An old save with bags 12, mini golf 18, drive 257 and skips 14 keeps all four, also after poorer rounds.
- To draw, counted once: Diversey 6 calls and 25,700 triangles, range 7 and 19,600, ninth 4 and 4,500, beach house 5 and 5,700, Flat Iron 4 and 45,300. By day, when shadows draw most of it two more times: Diversey 16 and 76,600, range 13 and 50,100, ballpark 6 and 4,300, ninth 6 and 6,500, beach house 7 and 6,800. Diversey and the range were there before and cost about the same then.

Suites on the final code: all 67 headless ones once, 63 green, among them `golf` 20, `swing` 20, `art` 15, `nine` 11, `deck` 10, `golfbreaks` 10 (new or anew), `meet`, `both` and `tinker` 3 (it plays the long drive, the flags and the ninth now). Data 7 of 7. Browser: `golf` 13, `range` 11, `lawnphone` 18 on the final code; `wrigley` 23 and `phone` 47 one merge before; `lawnbots` 10, `lawn`, `stones`, `pad`, `ui`, `beachhouse` and `exteriors` two merges before, all green.

After that the common branch had moved on twice. On its state 408d21e1 I ran golf's own suites (headless before the last of the two merges, `golf.cjs` and `range.cjs` after it), all green. The shared shader did not compile there: in `src/render/glsl.ts` the wire fence used a name `link` that a merge had lost, and nothing hand-built was drawn. Fixed in the last commit of this branch. `tinker` finds no fishing at Humboldt Park (-2809, -1536) on that state; not golf.

Four headless suites fail, in places I did not touch. The west side's new bridges over the North Branch meet the courses of boats and plane: `courses` ("Under the bridges" takes the bot 1.3 s longer than its shipped run), `airraces` ("River run", a wall at -531, 1007 beside the dotted line, and its ghost), `plane` (one bump under Cortland Street). These three fail with the same numbers on the common branch plus the west side without my work; I tried it. `benches` counts the benches of The 606 as they were before the west side rebuilt it (-2278, 643).

The old browser suites for golf, range, players and phone tested version 1 (ten balls, dots, a card as a list) and now play the new games; what they checked is still checked. Changed on purpose: `both` recognizes the putter as something held in the hand, not carried in the arms, and `tinker` asks for the new games; a ball that lies on the drawbridge is followed until the bridge has moved, and the triangle limit is 30,000 a place, as in the brief, not 44,000 for two.

## Changed in shared files

- `src/ui/card.ts`, `card.css`: `boxes`, a row of boxes with something over each; from ten on two rows.
- `src/ui/hud.ts`: `entitle(big, small)`, a title that belongs to the game that is on. Since title cards wait during a game, the name of a hole came after it.
- `src/world/world.ts`, `worker.ts`, `build/props.ts`: `clearing(ring, { posts: true })` leaves out the posts under a canopy. Bit 512, because the west side took 64. `swept: true` keeps the blanket of snow off a convex ring (`build/drift.ts`, `grow.ts`), `plants: true` keeps yards and small plants off a ring. Both are in `docs/building.md`.
- `src/landmarks/exteriors/flatiron.ts`: exports `LOFT`; the third floor is hollow, with solid walls, floor and roof.
- `src/landmarks/courts/cue.ts`: kind 6, a number on the ground with a dark edge.
- `src/landmarks/wrigley/plan.ts` (`PLATFORM`), `seats.ts`, `clear.ts` (no blanket of snow through the turf); `wrigley/game/index.ts` names the group of players `ballplayers`.
- `src/landmarks/beachhouse/season.ts`: the two chairs.
- `src/landmarks/lawn/kit.ts`: `shy(material)` and `GAP` for the signs; the aiming dots, `swingPose` and `layClub` of version 1 are gone; nobody used them any more.

## For others

- **The golf shot from home plate** (secrets): `teeOf(g, kit)` in `pins.ts` gives swing, camera, trail and words; `pins(g, kit, stand)` is a whole game from any tee with any flags. `Swing.update(dt, ball, yaw, field, lie)` alone gives `'hit'` in the frame of the contact, then `shot` flies through the `Field` one hands in (ground, wind, net, `touch`).
- **More mini golf**: a `Nine` for `rounds(g, kit).add(…)`, holes made like those in `artgolf.ts`, ids that nobody has (used: 1 to 9, 11 to 19, 21 to 23; `course.clock` in `greens.ts` ends at 23), a site that calls `course.base` as in `deckgolf.ts`. The stars, the card, the look at a hole and the way to the next tee come by themselves.
- Pictures: `.v2/tools/golf/pic.cjs` with the helpers of `help.js` (`tee`, `bay`, `loft`, `easel`, `ship`, `nine`, `deck`), strips: `scene:putt`, `scene:drive`, `scene:flags`, `scene:putter`.

## Weak points, for `LOG.md`

- The ninth is easier for the best players than planned: 62 % need three strokes or fewer (plan about 25 %). A putt with the real button is more even than in the plan's model. Median and medals fit.
- A golfer whose ball lies farther than 2.4 m away comes in from outside the picture instead of walking all the way.
- Other people do not play. The lanes, the bays and the ninth are empty but for the keeper and the ball picker.
- The pictures on the walls of the Flat Iron are our own jokes about kinds of art; no real work, no name.
- Snow lies on the floor of the range's upper tier; only the mats are swept.
