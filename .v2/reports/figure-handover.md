# figure: hand-over

Branch `wt/figure`, last commit `b17b0ab`, tree clean, `npx tsc --noEmit` clean. No patch: nothing is left uncommitted. The common branch is merged in up to about 06:15 UTC, `wt/moves` up to `8027a30` (the new way of stopping).
The common branch has gone on since (48 commits when I stopped), and the lead has merged mine only up to `d417a7e`. My servers and runs are stopped.

Read `briefs/common.md`, `briefs/figure.md`, `reports/figure-2.md` (how to pose people, for other builders) and "Bodies and movement" in `docs/building.md`.

## Done

All five steps of the brief are built: strip tool, player's body, adapter and all callers, all other people, own body in first person with camera sway and steps by ground. New since the lead's last merge:

- Whoever came near walking stood up to 38 cm in the street for half a second (`begin()` in `mover.ts` took the foot in the air to have left the ground at height 0). Fixed; "moves" has it too.
- Waving, clapping, cheering, shrugging and flexing go on while the player walks (`walks: true` in `emotes.ts`). Steps of people within 9 m are heard (`People.onstep`, `Tread.hear`).
- Own body also on seats, swing, slide, carousel, ladder, ship's wheel, lounger, in the ballpark, on the L, in the cinema, at every show, and own hands on the fishing rod.
- In a jump the eyes go up with the body (`player.ts`); the camera behind the player is as late as before (`late`).
- People who walk within 18 m get a pose for every picture.

## Tested, and on which state

- On the last commit: headless `figure` 14/14, `street` 10/10, `falls` 12/12. Strips of stopping, side and behind: foot down by 0.15 s, standing after 0.5 s.
- One batch ran while I merged `wt/moves` and changed `player.ts`, so its suites may come from either state: moves 8/8, made 24/24, steps 84/84, people 5/5, both 5/5, seats 5/5, meet 5/5, rides 11/11, street-player 6/6; kit 64/65 (a stopwatch check), street 9/10 (see traps).
- Before the last two merges only: ballpark 18/18, batting 21/21, courts 6/6, lawn 16/16, fishing 17/17, halls 36/36, pages 13/13, zoo 3/3, visit 11/11, ice 15/15, seams 15/15, pins 5/5, derby 15/15, border 15/15, atbat 17/17, over-land, over-gates, over-wet, soak 3/3 each.
- Browser, all on `634c99a`, nothing newer: street 20/20, sidewalk 14/14, neighbors 37/37, gestures 8/8, ride 21/21, rides 10/10, batting 15/15, lawn 12/12, golf 12/12, fishing-gear 14/14, trains-ride 10/10, trains-cost 3/3, hunt 19/19, jobs 15/15, wieners 18/18, beachhouse 17/17, zoo-rides 18/18, hands 9/9, tennis 20/20, stones 7/7, range 10/10, phone 47/47, ui 25/25, walk 7/7. Failed there: the four in point 2 below.
- Cost, measured on `59b4a23` with the machine loaded: 60 people within 6 m, all walking, 0.69 ms a frame (fastest tenth) and 0.87 ms (middle); standing 0.37 and 0.42. The player 12 and 16 µs. Budget 0.8 ms on a desktop core.
- Triangles: near 1,490 without what they wear, 2,284 with everything; far 288 and 420 (two fewer since, not counted again); the player 5,144. Others have added shorts and bare feet since.
- Feet: the player's slide 0.3 to 2.2 cm, passers-by at most 1.8 cm.

## Open, most important first

1. Merge the common branch, `tsc`, then all headless suites. Never run by me: airraces, animals, bags, bagsladder, city, courses, fronts, grid, plane, races, route, slips, stones, volley, zoo-walls. Then the lead can merge.
2. Browser suites that failed on `634c99a`. Causes are fixed, none has been run again:
   - `figures` 5/6: far figure 420 triangles, the check wants fewer than 420. I took two off the backpack. If shorts or bare feet push it over, trim; do not raise the limit (near below 2,300, far below 420).
   - `courts` 28/29, `courts-phone` 17/19: hoops showed two pairs of arms in first person. Its act now says `arms: true`; a picture shows one pair.
   - `fishing` stopped at its last check, which read a part of the old figure. The common branch's version of that check is merged.
3. Browser suites whose ground has changed since: trains-ride (I changed its check from "figure hidden" to "head hidden"), halls, shows, shows-walls (these three I never ran), beachhouse, zoo-rides, ride, hands, gestures, walk, phone. In `kit.sim.mjs` I changed the same kind of check.
4. Pictures still missing: Look tab, settings with "Camera sway", phone layout (`proof.sh ui phone` was written but stopped before it finished), a full crowd at Wrigley Field. `walk.png` is older than the new stopping.
5. Film `after` again (`film.sh after`), measure cost and triangles again, look at the last commits a third time, then write `reports/figure.md` and the short last message as `common.md` asks.
6. Nobody has listened to the steps of others; only the code path ran.

## Decisions

- Acts that leave the camera alone: the eyes move to the head, because hands and feet are on something. Acts that place the camera at the eyes: the body moves under the camera, `return g.under(dt, cam.position)`. If the two are more than 50 cm apart sideways or 35 cm in height, the figure is hidden as in V1.
- An act with arms of its own (hoops) says `arms: true`: the figure then only throws its shadow.
- I tried drawing distant walkers where their last pose was made. Feet stood still, but people moved in jerks at low frame rates (the lawn suite caught it), so walkers get a pose every frame instead.
- Checks changed because the behaviour changed on purpose: first person in `trains-ride.cjs` and `kit.sim.mjs`.

## Traps

- `g.under` moves `avatar.root` after the pose. What a pose worked out in world coordinates (a fishing line) stays behind; return `'own'` there.
- Put `root` in its place before `avatar.update`; the steps come from how it moves.
- Stopwatch checks in steps, made and kit fail when the machine is loaded. Run those alone.
- `street`, "feet are on the ground", fails now and then near (-1890, -866): a bridge deck ends 0.3 to 0.5 m above the ground beside it. Not from my changes.
- `docs/building.md` on the common branch carried left-over conflict marks around "An act with `easy: true`". Solved in my branch; check with grep after merging.
- The two cpu slots are often taken for ten minutes. Queue long runs in the background without `timeout`, or the limit is used up by waiting.
- `shot.cjs` leaves the old picture when it crashes; `proof.sh` deletes it first.

## Weak spots for LOG.md

Tennis partners still have their own boxy bodies (`Person.bones` is there for them). First person hides the body while swimming. Own feet slide about 4.5 % of a step in first person, because the body is drawn that much larger to meet the eyes. On a swing that tips far, one can look into the collar. Prints in snow are faint. Near and far figures have somewhat more triangles than the brief's "about 1,200" and "about 250".

## Tools in `run/figure`

- `snap.sh`: frozen copy of the last commit with a server on 5472. `browser.sh <suites>`: runs them there one after the other, results in `browser/all.log`.
- `proof.sh walk people eyes seats hoops ui phone`: pictures into `proof/` (needs `snap.sh` first). `proof.js` has the helpers.
- `film.sh after`: strips of everything; V1 is in `before/`.
- `bench2.ts`: costs. `node tests/tools/strip.mjs $OUT/w/x.png --with $OUT/bench2.ts "game:await X.costs();;" --n 1`.
- Good pictures so far: `proof/walk.png`, `proof/people.png`, `proof/eyes.png`, `proof/seats.png`, `w/stop.png`, `sheet/feet.png`.
