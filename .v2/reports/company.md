# company: two secrets that come along

Both jobs of `.v2/briefs/w3-company.md` are built from the first hint to the end, on branch `claude/v2-company`.
Pictures: `company-window.jpg` (six stages on the glass), `company-belmont.jpg` (the figure on the platform), `company-snowman.jpg` (two looks back, the cab, the L), `company-towel.jpg` (the end, in snow and in spring).

## A. Window seat

| File | What it does |
|---|---|
| `src/landmarks/trains/window.ts` | the seat: when the glass fogs up, finger, hand, view, Belmont, the umbrella in the corner, the shower |
| `trains/window/rules.ts` | the game by itself: what is on the glass, what the other side answers. In the save under `window:` |
| `trains/window/hand.ts` | everything that is drawn, as strokes in metres: field, crosses, rings, finger capitals, face, portrait from the look |
| `trains/window/glass.ts` | the fogged pane: a canvas that says how clear each spot is, lamps that go by at night, drops |
| `trains/window/friend.ts`, `umbrella.ts` | the figure at Belmont; the umbrella, open and folded, and the gesture |

- A window seat is one that looks ahead (ten in a car). F breathes on the glass. One draws with the mouse, a finger, the right stick and A, or puts a ring with 1 to 9. A ring drawn by hand stays the way it was drawn.
- Somebody who plays well needs 16 stops, others 8 to 18: win, AGAIN?, draw and a straight face, NEW RULE with a line that bends through all four crosses. Then the player may draw past the edge too, the field fills the pane with a fish and a small house in it, and CALL IT A DRAW. Portrait, GETTING OFF AT BELMONT.
- The figure stands on the platform on the side the player looks to and raises a hand for three seconds as the train pulls out. It only counts if the player has seen it; otherwise it is there again the next time. If the platform is on the other side, the glass says OTHER WINDOW.
- The gesture "Yellow umbrella" is walked along with and put away by making it again. It turns inside out above 25 mph.

## B. Wish you were here

| File | What it does |
|---|---|
| `src/landmarks/snowman.ts` | the story, in the save under `snowman:` |
| `snowman/follow.ts` | where it may stand, whether one sees it, the way the player came |
| `snowman/along.ts` | its place on 14 vehicles and on the L |
| `snowman/body.ts`, `cards.ts`, `read.ts` | snowman, dented hat, towel; the two postcards; holding one up |

All of the brief is in. It is solid, leaves a groove, and gets on a vehicle at the moment the vehicle appears, or later while nobody looks.

## Decisions

- The fourth game is short: the player answers NEW RULE with a line of their own, and one stop later it is a drawing. It covers one pane, not both windows.
- **"It is going to rain" comes true.** Whoever takes the umbrella gets rain for three and a half minutes after getting off, whatever the forecast or the setting says. Nothing in the settings is changed.
- The passenger beside the player's window seat is left out, because one leans over there.
- Whoever rides behind their own back the whole way gives the snowman no chance to get on. It then stands beside the road far ahead, and one goes past it.
- Seen from behind the player it stands 2.4 to 4.8 m to one side, or the player's own back would hide it.
- The arrival needs the player within 26 m of the water between z 215 and 520, not within a radius of three points.
- In a vehicle without its own place for it, the jetpack, it stays behind and is there ten seconds after landing.

## Small changes elsewhere

- `trains/ride.ts`: a `Guest` at the player's seat (keys, input, eyes, hands). `trains/crowd.ts`: `vacate(train, car, seat)`. `trains/car.ts`: two constants exported.
- `game.ts`: `act.takes(code)` for digits, `g.roof` for the umbrella.
- `render/people.ts`: walkers far away in the cold asked for a movement called "cold" that does not exist, stood still and slid. They walk now, and the warning in the console is gone.
- `tests/sim/meet.mjs`: a scene can say `rail: true`. Nobody can leave a train with E between two stations, so there a teleport stands in for it.
- `docs/building.md`: three entries under "Shows and secrets".

## Merging with `claude/v2-flatcar` (tried at 3340859b)

Five files conflict, and everywhere both sides stay:

- `game.ts`: keep `takes` and `moves`. `trains.ts`: create `seat` and `flat`, and name both in `Object.assign`. `crowd.ts`: keep `vacate` and `hail`. `meet-shows.sim.mjs`: both lists.
- `ride.ts`, the act: title and `moves` of theirs, and at the end `takes: (c) => !!this.guest?.takes(c)`.
- `ride.ts`, `words`: `does` of theirs and `more` of mine, both in `id`. Keys: `[E(does?.label ?? 'Get off'), ...(more.some((k) => k.code === 'Space') ? [] : [SPACE(t.seat >= 0 ? 'Stand' : t.deck?.sits ?? 'Sit')]), V(…), ...more]`.
- `ride.ts`, `pose`: their line, with `this.guest?.pose(SIT) ?? SIT` in place of `SIT`.

Window and snowman already leave a trip with a `deck` alone: no glass there, and other seats. `claude/v2-acting` merges without a conflict.

## Tests

- `window` (new, 40 checks): 500 games against somebody who plays anyhow, half-finished ones carried over to next week, mild weather and heat, mouse, digits and stick, several rides on different lines to the goodbye, Belmont on four routes, umbrella, gale, shower.
- `snowman` (new, 36 checks): all seven parks, the whole story, 14 vehicles, the L, jump, menu, thaw, a week later, night, and random ways with a head that keeps turning: 14 by default, `SPOTS=100` for more. On the last code 200 ways with two seeds and 1,034 moves: never in sight, never in a street, a wall or water. A run of 100 before that had found one move in 479 that could be seen past a corner; since then the sight is checked in three sizes.
- `meet-shows` has three new scenes. 5 of 5 for `windowseat`, `windowdraw` and `snowcard`.
- Browser, passed: `trains-ride`, `trains-phone` and `gestures` on the merged code (12b27542), `ride` before the merge.
- Every headless suite ran once on the common branch as of 4b9d4ac7 merged with this work, in two parts, because the first run hit a time limit. After the later merge (12b27542) only the suites near this work were repeated.

**What fails also fails on the common branch** (4b9d4ac7, run side by side): headless `green`, `benches`, `hawk`, `free` and `visit` (Maxine), with the same checks and for `free` and `visit` with the same seeds; browser `rides` (the sprint without Shift) and `trains-cost` (94k triangles at Belmont, the limit is 90k). `figure`, `net` and `street` failed once on the busy machine and passed when repeated.

## Wrong or approximate (for `LOG.md`)

- `seen` takes trees, people and cars for air. So the snowman sometimes does not move although a trunk hides it.
- Farther away than 62 m nobody counts as looking. On a large screen somebody who stares at one spot could see it come or go there.
- After a jump it stands in the open behind the player and not beside a lamp: the map has no list of lamps that a module can ask.
- The goat does not look elsewhere. The carrot is gone.
- The sounds (the shuffle, the finger on wet glass, rain on the umbrella) were made by numbers. Nobody has listened to them.
- The blurred lamps on the glass at night are made up and do not belong to lamps outside.
- The field sits to the left on some seats, because it has to be in front of the eyes. On a phone held sideways it is close to the small map.
- Drops fall through the umbrella when one looks at it from far off.
