# Mini golf and golf: report on part B of `w2-lawn.md`

Branch `claude/v2-golf`, merged with the common branch, `claude/v2-bags` and `claude/v2-landmarks-west` (both on December 24). All eight steps of part B are built; nothing was left out from the end.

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
- **Long drive without wind and without the net.** What counts is where the ball would end on an empty field in still air, so every bay and every day are worth the same. The old record of 257 stays comparable: a clean drive goes 232 to 236 yards, all one has 256 to 259.
- **A lost ball** goes back to where it was hit from, or just before the bridge when the bridge has opened there.
- **Deck golf counts only for the stars** and has a card of its own. The lanes roll, the house does not.
- **The players on the field of Wrigley Field** take a break while somebody plays from the upper deck.
- Two steamer chairs of the beach house moved to the lake side, a few seats behind home plate made room for the platform, trees that grew through the windows on North Avenue are gone.

## Numbers

NUMBERS

## Changed in shared files

- `src/ui/card.ts`, `card.css`: `boxes`, a row of boxes with something over each; from ten on two rows.
- `src/ui/hud.ts`: `entitle(big, small)`, a title that belongs to the game that is on. Since title cards wait during a game, the name of a hole came after it.
- `src/world/world.ts`, `worker.ts`, `build/props.ts`: `clearing(ring, { posts: true })` leaves out the posts under a canopy. Bit 512, because the west side took 64.
- `src/landmarks/exteriors/flatiron.ts`: exports `LOFT`; the third floor is hollow, with solid walls, floor and roof.
- `src/landmarks/wrigley/plan.ts` (`PLATFORM`), `seats.ts`; `wrigley/game/index.ts` names the group of players `ballplayers`.
- `src/landmarks/beachhouse/season.ts`: the two chairs.
- `src/landmarks/lawn/kit.ts`: the aiming dots, `swingPose` and `layClub` of version 1 are gone; nobody used them any more.

## For others

- **The golf shot from home plate** (secrets): `teeOf(g, kit)` in `pins.ts` gives swing, camera, trail and words; `pins(g, kit, stand)` is a whole game from any tee with any flags. `Swing.update(dt, ball, yaw, field, lie)` alone gives `'hit'` in the frame of the contact, then `shot` flies through the `Field` one hands in (ground, wind, net, `touch`).
- **More mini golf**: a `Nine` for `rounds(g, kit).add(…)`, holes made with `make` as in `artgolf.ts`, ids that nobody has (used: 1 to 9, 11 to 19, 21 to 23), a site that calls `course.base` as in `deckgolf.ts`. The stars, the card, the look at a hole and the way to the next tee come by themselves.
- Pictures: `.v2/tools/golf/pic.cjs` with the helpers of `help.js` (`tee`, `bay`, `loft`, `easel`, `ship`, `nine`, `deck`), strips: `scene:putt`, `scene:drive`, `scene:flags`, `scene:putter`.

## Weak points, for `LOG.md`

- The ninth is easier for the best players than planned: 62 % need three strokes or fewer (plan about 25 %). A putt with the real button is more even than in the plan's model. Median and medals fit.
- From some places on a green or a lane the sign of the hole fills the right edge of the picture, when the ball lies one or two metres past it.
- A golfer whose ball lies farther than 2.4 m away comes in from outside the picture instead of walking all the way.
- Other people do not play. The lanes, the bays and the ninth are empty but for the keeper and the ball picker.
- The pictures on the walls of the Flat Iron are our own jokes about kinds of art; no real work, no name.
- Snow lies on the floor of the range's upper tier; only the mats are swept.
