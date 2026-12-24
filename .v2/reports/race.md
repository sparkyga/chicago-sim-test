# race: racing against oneself, boats first

Branch `claude/v2-race`. The interface for other builders is in `race-1.md` and in `docs/building.md`, section "Races". Pictures: `race-courses.jpg` (six courses, the ghost in violet or orange), `race-dipper.jpg` (the flight over the night course), `race-phone.jpg`.

## What is there

**Eleven courses on the water**, three of them layouts in reverse that open with gold. Seconds; "people" are the medians of five simulated runs each (beginner, someone with practice, good driver).

| Course | Boat | Its idea | Shipped run | Bronze, silver, gold, fourth | People |
|---|---|---|---|---|---|
| First laps (`oval`) | motorboat | teaches the one trick: hold a turn, straighten, shoot out | 56.80 | 82, 67, 61, 57.5 | 64.0, 62.1, 59.9 |
| Four hairpins (`hairpins`) | motorboat | too tight for the wheel, one has to slide | 67.77 | 112, 88, 78, 70 | 89.0, 81.8, 74.9 |
| Harbor sprint (`harbor`) | motorboat | between moored boats, past a harbormaster who shouts | 51.78 | 75, 61, 55, 52.5 | 57.1, 56.2, 53.0 |
| Rough water (`waves`) | jet ski | ramps, booms to hop over, steep waves | 83.30 | 120, 98, 88.5, 84.5 | 96.9, 89.5, 86.9 |
| Swan boat derby (`swans`) | swan | 12 mph, two laps, real swans in the way | 105.92 | 155, 126, 114, 107.5 | 123.8, 116.5, 112.0 |
| Under the bridges (`bridges`) | motorboat | a rhythm of left and right every 54 m, five bridges | 109.03 | 180, 146, 128, 112 | 145.0, 135.2, 126.9 |
| The Big Dipper (`dipper`) | motorboat | at night; the boat draws both dippers, Polaris is the finish | 69.05 | 98, 80, 73, 70 | 74.0, 73.7, 71.8 |
| Oak Street and back (`lakefront`) | jet ski | the long one, slaloms down, rollers home | 339.82 | 480, 395, 350, 342.5 | 374.7, 353.1, 345.6 |
| Last laps, Four hairpins reversed, Late for supper (`…-back`) | motorboat | the other way round | 57.38, 74.31, 54.07 | in `water.ts` | 60.3, 79.6, 55.1 (good) |

- **Boats** (`src/game/boats.ts`): they answer at once (half of a turn after 0.22 s, was 0.37; jet ski 0.16 s, was 0.40). Space swings the stern round: a turn by 180° takes 11 m of water with it and 74 m by wheel alone. Weaving on a straight and hopping gain nothing. In a race full throttle is full speed without Shift, and steering costs no throttle, so thumb, stick and keys are equal.
- **Water** (`game/wash.ts`, `render/spray.ts`, `render/wake.ts`): sheets of spray, foam that opens into lace, steep waves made of the lake's own water. The lake is left out inside the motorboat, whose windshield can be looked through now.
- **Gates**: curtains of light, beams by day, arrows to the side one passes on. **Ghost**: a colour of its own, a ribbon of light 1.6 s long that shows its line and how far ahead it is, a dot on bar and map. By day it could not be seen at all before (0 pixels stood out, 800 now).
- **Around it**: a board, a jetty and the boat at every start, three locals (timekeeper, harbormaster, swan keeper), a journal section, flags and the course line on both maps, "Race against" in the settings.
- **Tools**: `node tests/tools/race.mjs feel | tune | people | ghosts`; `.v2/tools/race/film.cjs` takes pictures of a race, `.v2/tools/hear.cjs` and `hear.py` turn a drive into a sound file and a spectrogram.

## Decided

- Medals: the fourth just above the best known line, gold a good run without mistakes, silver some practice, bronze for whoever gets round. The ghost set to "The next medal" drives the shipped line at the pace of the medal one does not have yet.
- The old quests with buoys, rings and the sprint stay quests. Their clocks start flying, so their old times could not be compared.
- The reverse layouts are a choice on the card, not flags of their own on the map.
- `river` became `bridges`, because the air courses have a `river`.

## Tested

- Data 7/7. All 39 headless suites, among them `races` 52/52 and `courses` 24/24 (new: the bot drives all eleven courses to the fourth medal in the whole game, 0 gates missed). Two checks of others are touchy: `fishing` ("nothing left lying about") failed once and passed in all six runs since, `kit` ("takes 7.5 µs a time") failed once on a busy machine and passed twice on a quiet one.
- Browser, all passed: `races` (new, 26: two thumbs both ways, a controller, every card on four phone sizes, the ghost by noon, evening and night, the dry cockpit; the last two fail with the old faults put back), `phone` 47, `ui` 25, `fit` 23, `ride` 21, `jobs` 15, `start` 15, `rides` 10, `pad` 9, `sound` 8, `places` 5, `stream` 4.
- `figures` 5/6 failed in the same way on the common branch as it was at `aba3ecb` ("2352 triangles").
- The same keys give the same time at 30, 60 and 144 frames per second. A race adds 10 to 19 draw calls and at most 41,000 triangles. 25 restarts and 12 new races leave nothing in memory.
- Trial merges. With `v2-plane`: `airraces` 44/44, `plane` 46/46, `races`, `courses`; the ghost and its ribbon work in the air as they are. With `v2-free`: `races`, `courses`, `slips`.

## For LOG.md: wrong or approximate

- Nobody has driven it with their own hands. Feel, medals and fairness rest on numbers, pictures and simulated people, and these know the course from the start. Real first runs will be slower.
- Nobody has listened to it. Levels and spectrogram are fine: 2 to 3 dB louder than the cab at full speed.
- On this branch alone fast drivers can get wedged between the docks of Belmont Harbor for minutes. That is the old collision code; with `v2-free` merged everybody gets through, and the harbor times above are measured that way.
- Gates, docks and moored boats stand where the map has them; the courses are made up. The bridge at Cortland Street stays shut.
- In winter the courses are raced on open water. The ice of the common branch lies on none of them.
- The key of the big map has no entry for the race flags (`ui/map.ts` belongs to hud).

## For whoever merges

- **Please merge `v2-free` together with this branch**, or the harbor is a trap in between.
- `v2-free` (tried at `093c7b7`) clashes in three files. `boats.ts`: take race. `game.ts`: both, `this.act?.update(dt)` before `wayOutOfWater`; in `status()` race's line for `act` and free's line for `!v`. `tests/sim/scenes.mjs`: take the common one.
- `v2-plane` (tried at `93305a4`) has merged this branch already. What is left: three lines in `game.ts`, where plane's contain race's, and the list in `landmarks/index.ts` (`…, courts, volley, lawn, races, seaplanes`).
- After a change to boats or a course: `docs/building.md` has the order of work.
