# golf: hand-over

Branch `claude/v2-golf`, tree clean, `npx tsc --noEmit` clean at `cdd9c91f`. No patch: nothing is left uncommitted. The common branch is merged in up to `408d21e1`, and it has everything of this branch but this note. My server and runs are stopped.

Read `w2-golf.md` first: what there is, where, decisions, numbers, how others use it. This note has only what is not in there.

## Done

All of part B of `briefs/w2-lawn.md`: repairs, card, mini golf, swing, pins, Flat Iron, ninth, deck.

## Tested, and on which state

- `c3a151e5`: the full headless set once, 63 of 67. Browser: `golf` 13, `range` 11, `lawnphone` 18.
- `e8c17f6c`, one merge later: headless `swing` 20, `nine` 11, `golf` 20, `art` 15, `deck` 10, `golfbreaks` 10; `tinker` 2 of 3.
- `cdd9c91f`, the last state: only browser `golf` 13 and `range` 11.
- Older than the merge of trees and snow: browser `wrigley`, `phone`, `lawnbots`, `lawn`, `stones`, `pad`, `ui`, `beachhouse`, `exteriors`.

## Open, in order of importance

1. Red, and nobody has them: `courses` ("Under the bridges"), `airraces` ("River run") and `plane` (Cortland Street) since the west side's river bridges are in. The fast runs need to be made again and one dotted line moved. `benches` seems to expect the benches of The 606 from before its rebuild, I did not check. `tinker` is offered no fishing at -2809, -1536; it failed twice, also alone.
2. The ninth is too easy for the best: 62 % need three strokes or fewer, planned about 25 %, and three strokes are the dark medal (`top: 3` in `ninth.ts`). It is the putting: with the real button it is more even than in the plan's model. Either `top: 2`, or a slope at the cup that the arrows show.
3. Nobody else plays, at none of the places.
4. A golfer whose ball lies more than 2.4 m away steps in from outside the picture (`stepUp` in `golf.ts`).
5. The controller is tested for mini golf and for the flags, not for the long drive and the ninth.

## Traps

- **Snow has thickness.** What lies flat on a lawn gets buried. Lanes, hut and the ballpark's field are `swept` in `clearing`; on the ninth everything goes through `top()`, and what is built through `bed()`. For pictures in the deepest snow, fix `U.uDeep` at 0.24; the setting "snow" gives only 0.1.
- **Time comes from the event.** `swing.ts` subtracts `input.late('Space')` at press, release and tap. Whoever counts frames there again loses the 20 ms window.
- **The Flat Iron.** `LOFT` in `exteriors/flatiron.ts` is the contract: solid floor, roof and walls, hollow between. The room hides the site `ext:flatiron` while somebody is inside. The marquee over the doors is a floor too: a test that puts the player there needs the height of the sidewalk.
- **Titles wait during a game.** Use `hud.entitle` for the name of a hole, not `announce`.
- **`shy()` in `kit.ts`** and `arty.ts` replace pieces of the shared shader. If a piece is renamed there, they say so in the console; only browser suites see it. The same goes for any fault in `glsl.ts`.
- **Hole ids** go up to 23, as long as `course.clock` in `greens.ts`. The look at a hole comes once a session for each id.
- **Every place runs `Rounds`**, so a change in `golf.ts` needs `golf`, `art`, `deck` and `golfbreaks`. A change in `swing.ts` or `pins.ts` needs `swing`, `nine` and `golfbreaks`. `SIM_ONLY=1` to `8` runs one block of `golfbreaks`.

## How to go on

`. .v2/setup`, `game-up`, then for pictures `node .v2/tools/golf/pic.cjs out.png --when winter "name::await nine(); press(0.8)"`; the helpers are at the top of `.v2/tools/golf/help.js`.
