# The gap: the Cortland Street bridge opens, and one may jump it

Branch `claude/v2-gap`. Pictures: `gap-open.jpg` (the open bridge), `gap-jump.jpg` (waiting, up the leaf, over the river, down), `gap-strip.jpg` (one whole jump, a picture every 0.42 s), `gap-phone-night.jpg` (phone upright by day and sideways at night).

## What it is

- **The bell** at the bridge (quest pin "The gap") does what bells there do. A lamp goes on in the tender's house, Stosh comes out, gates and red lamps, both leaves stand up. One duck swims up, stops, looks, and swims through. The first time one sees that from the water, for about 14 seconds or until E, because from the bell the open leaf itself hides the river. Every opening has one duck more, up to six. 5 XP for the bell as before.
- **The cab**, orange, stands behind a white line on the west side from then on. Space rings: the bridge rises, 2.6 degrees a second, and does not stop. Space again: the cab goes, foot down. A, D steer, W and S tip the nose in the air. The longer the wait, the more feet of air.
- **The edge**: engine and grating fall silent, there is only wind, time runs at half speed, and the picture cuts to the river with the skyline behind. When the cab drops behind the far edge the picture cuts to the street over there: it comes over the top of the standing street and down towards the camera.
- **Endings**: clean, with sparks and a hubcap that goes on alone, too short (its nose meets the edge, then it floats), nose or tail wrong (over the railing, out of sight, splash), or far too late: it stops halfway up, thinks, and rolls back into the gate with the horn stuck. Each has lines of its own from Stosh.
- **Again** is one press, and the cab is on its line in the next frame.
- A dial with a needle stands in the median, the best jump is painted under it. 30 ft give a cab driver's cap. With a medal, one's own bike, scooter, moped, goat, hot dog car or bus may do it, if it is parked beside the cab; that does not count for medals. The bus is a secret quest.
- With snow the road is slick and the leaves shed theirs as they rise.

## Numbers, set again

The brief's model had leaves of 24.5 m. The drawing had them turn 3.6 m out over open water, 10.5 m from the middle. In photos the racks are quarter circles that sink behind the hinge, so the hinges belong over the piers. They are there now, and each leaf is 14.4 m long.

- Best possible 41 ft after about 16.5 s; the button alone lands up to 27 ft. Medals 15, 25, 35 ft, the fourth 40.
- An old engine gets better while it runs: every second of waiting makes the cab a little faster. Without that, short waits overshoot the far leaf.
- `src/landmarks/gap/model.ts` is the whole jump as plain numbers in steps of 1/120 s.

## Where

`src/landmarks/gap.ts` (quest, Stosh, bell, rules) and `src/landmarks/gap/`: `model` (numbers), `span` (the machine), `leaves` (drawing, floors, walls), `drive` (car, cameras, noise), `sign` (dial, line, cap), `duck`, `words`, `bell`.

Changed for others, all small: `Kit.part` in `exteriors/kit.ts` (a piece that moves or comes and goes), `BARS` in `street/closed.ts` with one line in `life.ts` (cars stop there), `g.races.closed` (a reason why a course cannot begin), `rackLeaf` can leave its wall behind. `docs/building.md` has the lines for builders.

## Rules of the bridge

- It moves only when nobody is on it: the player, their parked vehicle, cars, walkers. Whoever lands on it from above is let down.
- Claim `cortland` from the bell until it is shut. No race on "Under the bridges" and "River run" begins while it is open, and while one runs the bell only gets an answer from Stosh.
- Leaving, a teleport, a menu, another act, or going away: it comes down empty and the player stands beside the line.

## Decisions

- The deck of the map is taken out from bank to bank; the street there is the module's own, also when shut. The new street data has a narrower slab there, with curbs and railings across the walk and a tree in the lane. Those are gone. The closed bridge is walked and driven by the suite `river` as before.
- The camera in the cab is always the game's, also for players who like first person. The jump cannot be read from inside.
- Stosh stands at the door and not in a window: the windows of that house are painted on.
- The landing counts from the moment the wheels touch, so that nobody loses a record by being quick with Space or E.

## Tests

The code is that of 3ec1b340.

- New: headless `gap` 39 of 39 (every wait from 0 to 40 s, 30, 60 and 144 frames, leaving at eight moments in three ways, race on and race start, bus, traffic). It ran three times on the last code, 18 openings with traffic. Browser `gap` 9 of 9: 31,000 triangles and 10 draw calls for the open bridge, card and buttons on a phone both ways.
- `meet-shows` has the scenes `gap`, `gapair` and `gapwet`; those pass.
- `river`: Cortland Street passes everything. The suite fails at other bridges since the new street data, on the common branch as well: steps at North Avenue and Fullerton, walks that do not lead across at Damen, North, Ashland and both Division bridges. On this branch alone, before that data, it was 10 of 10.
- **The full headless run was not finished.** It was stopped at 13 of 108 suites when the branch was merged. 12 of those passed. `bloomingdale` fails (Leavitt, 3.7 m of headroom), on the common branch as well. `airraces` passes. The conductor ran `courses`.
- `pins`, `people`, `visit` and `fronts` passed before the last merges.
- Browser: `walk` 7 of 7. `terrain` 5 of 7 (railings: only 6 tried; the beach shelves), not compared with the common branch. `exteriors`, `rides`, `places` and `street` ran out of time on a busy machine and gave no result; `ride`, `races`, `sidewalk` and `phone` were not run.
- One check was changed: `river` allows this bridge 12 draw calls instead of 6, as the brief does.

## Weak spots, for `LOG.md`

- Nobody has played it with their own hands. The medals come from the model and from a bot that sees the future. Gold needs about half a second of W at the right time; I think that is fair, but it is a guess.
- The sound was measured (silence at the edge, the landing is the loudest moment), not heard.
- The feel on a real phone was not tried, only its layout.
- Counterweights, motors and the pit are not drawn. From the river one sees the racks go into the stone.
- Racks and legs of the leaves pass through the still road behind the hinge without slots in it.
- When the cab lands deep on the leaf, the front view shows the last third of a second of the flight; the nose is harder to judge there.
- The bridge is drawn as open to traffic. In reality it has been closed since September 2025.
- A chain-link fence of the works site stands in the curb lane north-east of the bridge since the new street data. It was not touched.
- A walker at the hinge turns round instead of waiting and looking.
