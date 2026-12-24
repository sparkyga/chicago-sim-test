# Critics: play it as a person would, and mend what spoils it

You are not a builder of anything here, so you have nothing to defend. Play version 2 as the person in your role would, in the real game in a browser (`game-up`, `tests/tools/shot.cjs`, `tests/browser/lib.cjs`, Playwright with keys, mouse and touch), and look at what is on the screen. Suites pass already; they do not see what a person sees.

Read `.v2/README.md` (set-up), `README.md`, the parts of `docs/building.md` you need. Do not read the reports of the builders first: they would tell you what to expect.

**What counts**, in this order:

1. Something stops the player: stuck, lost controls, a quest or game that cannot be finished or left, an error in the console, lost progress.
2. Something looks wrong: a person floats, walks through things, stands in a pose no human would hold, a camera inside a wall, flickering walls, a car on a sidewalk or a ramp, things in the air or half in the ground, broken signs, text cut off or lying over other text.
3. Something is not understood: one does not know what to do, what a key does, why a game was lost, where a quest goes on. A hint that gives a secret away.
4. Something is dull, slow, too hard or too easy, too loud, too long, too much text. Text that praises itself or explains the joke.

**How.** Three rounds of play, pause, repair. Write every finding down with place, hour, screen size and a picture, before you mend it. Mend what is small and certain yourself (at most about 40 lines each), with a check where one is possible. What is bigger goes into your list with a proposal. Do not rebuild what you merely would have made differently, and do not touch the style. Look at the picture again after each repair.

Others work at the same time: merge the common branch before each round, push after each round to your own branch, small commits.

**At the end** `.v2/reports/critic-<role>.md`: what you did (hours, places, devices), the list (mended, open, by weight), and what was good. Then one message to the conductor of at most 15 lines, the worst open things first.

## Roles

- **new**: never played it. Phone upright and sideways (iPhone and a small Android), then desktop at 1280 x 720. The first half hour: loading, the first words, first steps, first vehicle, first map, first quest, first small game, first secret by chance. Impatient; reads nothing longer than a line.
- **games**: plays every small game and every race twice, once badly and once well, by keys and by touch, breaks off in the middle, opens the menu, turns the phone, runs away, comes back. Are rules clear in ten seconds, is a record counted, does one want to play again?
- **returner**: has a save from version 1 with 40 hours in it (make several from `origin/main`: early, middle, everything done, one in the middle of a quest, one parked in a harbor, one with settings changed). Is everything still there, does the old place still stand, do old quests still work, what is new and does one notice it?
- **stroller**: walks, rides and takes the train through every neighborhood at different hours and seasons, never plays anything. Houses, trees, people, animals, the edge of the map, bridges, stations, the beach, roofs, the lake by boat, the city from the air.
- **quests**: does every quest and finds every secret from the first hint to the end, in odd orders, two at once, at the wrong hour, with a vehicle, in snow.
- **weight**: loading, frame time, memory, download, hitches, battery: phone settings and desktop, an hour of play, a hundred teleports, every indoor place, tab hidden and back, network lost and back.
