# The second night

The owner has played version 2 and says: some buildings are old and are not there any more or look different now; many fences are missing; movement is far better than it was but still iffy, and there should be more variation. And: go on with more buildings and details.

**Usage is capped.** Everything together may take 33 % of the limit, and about 25 % is for building. Be economical: no helpers, no second reading of big outputs, pictures on sheets, suites near your change. When your list is done or gets thin, stop; do not look for work. The conductor may tell you to hand in early: then push what is green within ten minutes and end your turn.

Files that several jobs touch have one owner tonight, named below. All others send that owner two lines instead of editing. Hand in to the conductor: merge the common branch `claude/happy-hawking-wbnfga`, tsc, the suites named, push your branch, one message with commit, what was done, numbers, what is weak. `.v2/reports/night-<job>.md`: short, with the lines for `LOG.md` and one or two sheets of pictures under 400 KB.

## survey: the map brought up to date (first round)

Owner of `pipeline/`, the map tiles in `public/data` and `houses.bin`. The outlines of the city are from 2015, the heights from April 2017. `.v2/permits/<part>.md` (made by `.v2/bin/permits.py`, data portal of the city) lists what was torn down (1,820) and newly built (2,730) since. Bring the map to today:
1. Get what is newer: OpenStreetMap as it is now (the fetch scripts are in `pipeline/`; buildings, `start_date`, `height`, `building:levels`), a newer laser survey or newer outlines if a public one exists (look for ten minutes, not longer), permits for floors and kind.
2. Torn down: the building goes. A permit alone is not proof: there must be a new permit at the address, or no outline in OpenStreetMap today, or a building there whose year or outline differs. Never remove a landmark or anything a quest, `FRONTS`, a page with `made` or a site in `src/landmarks` stands on without checking it by name.
3. New: outline from OpenStreetMap, else the old outline or the lot; height from its tags, else from the storeys of the permit (3.1 m a floor and the base); kind and year so that the rules dress it as a building of its time. Under construction since mid 2026: a fenced empty lot. What is torn down with nothing new: an empty lot with grass and gravel.
4. Pages in `src/world/book` that describe the house that is gone: list them, delete them, and note the address with what stands there now in `.v2/new/<part>.md` for the neighborhood builders (place, permit text, floors, year). Their ground is dressed by rule in the meantime.
5. Buildings the 2017 survey lacks or has only as a foot (as Newberry Plaza did): compare floors recorded with height measured and mend what is plainly wrong.
Only the tiles that change may change. Quests, races, doors, ladders, routes keep working: suites `book houses fronts visit free stoops finder papers city`, `node --test tests/data.test.mjs`, browser `exteriors places skyline`. Hand in within two hours, in two steps if that helps (first the removals and replacements with sure sources).

## fences (first round)

Owner of `src/world/build/yards.ts`, `plot.ts` and all fences by rule. The map has 877 mapped fences, 400 walls, 585 retaining walls, 58 guard rails and 25 hedges from OpenStreetMap that the game does not use (only hedges). And the rules put a fence before too few houses.
1. Mapped fences and walls into the map data (a small pack of their own like `green.bin`, made by a script in `pipeline/`), with height and kind from the tags or from what they enclose: school yards and ball fields chain link, parks and churches black iron, parking lots low rail or iron, rails and the L yards chain link, construction board, cemetery wall. Gates where paths, doors and roads cross them. Not twice where a hand-made fence stands already.
2. By rule where Chicago has them and the map is silent: school grounds, playgrounds and dog parks, tennis and ball courts, backstops, parking lots along sidewalks, empty lots, railroad embankments and L structures at the alley, gas stations and yards of industry, outdoor seating, back yards along the alley (boards 1.8 m, the most missing thing), side gates between houses, front yards (black iron 1.1 m is what most of Lincoln Park, Lake View, Wicker Park and Ukrainian Village has; about two of three houses with a front garden, whole rows alike). Look at street photos of ten blocks in different parts first (`street`) and count, then set the shares by neighborhood.
3. Kinds: iron with spears, plain iron, chain link with and without slats, boards, horizontal boards, low brick with iron on top, wood pickets, guard rail. Few triangles, readable from ten metres and from a hundred, one material.
4. People, routes, balls and cars know them: collision, jumping over where one could, `ways.bin` is made anew by the conductor at the end. Nobody gets locked in: `yards.ts` has a check for board fences, extend it to all; gates stand open wherever a yard would be closed. Suites `free over-gates freed houses stoops finder visit traffic street green`, browser `neighbors places phone shaders`; `tests/tools/cost.mjs` on ten dense streets before and after: at most 6 % more triangles and no more than 3 draw calls.
Hand in within two hours.

## movement (first round, three builders)

Owners: **gait** `gait.ts mover.ts steps.ts foot.ts flow.ts poise.ts solve.ts skin.ts body.ts` (and leads the other two: they send it what the engine lacks); **acts** `gestures.ts clips.ts moves.ts speech.ts folk.ts company.ts habits.ts` and the people of the street; **modes** `modes.ts src/player/pose.ts rope.ts afloat.ts` and everything where a body meets a thing: vehicles on and off, seats, stairs, ladders, vaults, swimming, sports, landing, carrying.
Look first, for half an hour: film strips (`tests/tools/strip.mjs`) and short films (`reel.cjs`) of everything in your part from the side, the front and the usual camera, the way a strict animator does. Write the ten worst things down with a picture each, and mend them in that order. What usually makes movement look iffy: weight that does not shift, feet that slide or land flat, knees that snap straight, arms like pendulums or stiff at the elbow, hips and shoulders that do not turn against each other, a head that does not lead a turn, stops without a last step, starts at full speed, all joints arriving at once, poses that pop, loops one can count, everybody in step with everybody.
Then variation: ways to walk by age, build, mood, weather, load and shoes; idles that do not repeat within a minute (weight shifts, looking around, phone, pockets, cold hands, stretching); starts, stops, turns on the spot, two or three versions of jumps, landings, mounting and dismounting, small stumbles and corrections, reactions to others passing, to rain, to a train overhead; groups that walk like groups; at least twice as many things for people in the street to do. The player too: idles, a different walk when tired, on sand, in snow, uphill.
It must answer the keys as fast as before, cost no more than 10 % per figure, and keep feet planted (suite `gaits` for animals, `made moves figure walk steps strides` whatever exists for people). Phones get the same. Judge again at the end with the same strips, before beside after on one sheet.
Hand in after about ninety minutes, once more after three hours at most.

## neighborhoods (second round, starts when survey and fences are merged)

About sixteen builders, each for one or two of the old parts; files as before: `src/world/book/<part>.ts`, `src/landmarks/hoods/<part>*.ts`. In this order:
1. **Is it still so?** Everything built by hand and every named place of your parts: closed, renamed, torn down, painted, rebuilt? Check with the newest photo and its date, news, the website of the school, parish or park, `.v2/permits/<part>.md`. Shops that closed lose their name (or get what is there now, if it is known; plain letters, no logos). Write down the year of your source.
2. `.v2/new/<part>.md`: pages for what is new, by hand for the ones everybody knows.
3. Fences, gates, walls and signs by hand where the rules cannot know: schools, parks, churches, hospitals, along the lake.
4. `.v2/left/<part>.md`: what never got attention. Then the main streets on foot, then house by house where good photos exist.
A page wants a photo or a record. Look at every page you write in the game, on sheets.

**The standard of tonight:** whole blocks, every house on them from its newest photo, none left to the rules, and the things that make a house that house built by hand (porch, stoop, balcony, closed porch, stairs to the right side, front garden with its fence and gate, garden on the lot beside it). Work like that: after steps 1 to 3 take whole blocks, one after the other, beginning with the streets most people know, and finish a block before you open the next one. Fewer blocks that are right are worth more than many that are half right.

Limits per builder: about two and a half hours or 70 % of your context, whichever comes first; a hand-in every hour. Faults of the rules that you see again and again: two lines to the conductor, with three places.

## conductor

Merges into the common branch `claude/happy-hawking-wbnfga` (never `main`, that is the lead's), tests as in `city.md`, measures speed, makes `houses.bin`, `hung.ts` lines and `ways.bin` at the end, keeps `.v2/reports/night.md` (table) and `docs/`, `LOG.md`, `README.md`.
Usage: every half hour read `list_events` of a running session, kinds `["rate_limit_event"]`: `unifiedWindows.seven_day.utilization`. **At 0.25 everybody hands in and stops; at 0.28 nothing runs but tests; 0.33 is never passed.** Tell the lead at once when survey, fences are merged and green (then the lead starts the second round), at 0.25, and when the final commit is tested: headless set in parts on the builders' machines (`split.md`, new suites added), browser suites, results honest.

## Second round: how it starts

- `survey` brings the new outlines, heights and the lists `.v2/new/<part>.md` to the common branch within the hour. Begin with step 1 (is it still so?), it needs none of that. Fetch the common branch every half hour; when `.v2/new/` is there, merge it before you write any page for a building of after 2017, and before you open your first whole block.
- One part is yours alone, its files too. Pages of your part that lie in `src/world/book/streetsnorth.ts` or `streetssouth.ts` (the main streets) are yours as well: change them there, line by line, nothing else in those files.
- Helpers: none. Machine, branch and hand-ins as in the README; suites `book houses fronts` each time, `free visit` with the last one.
- Hand in to the conductor every hour. In the report one table by street, plain, no word about what came first or why.
- **Every hand-in brings one sheet of pictures**, `.v2/reports/night-<part>-<n>.jpg`, under 400 KB: six to nine views of what is new, from the sidewalk across the street, the way a player comes by (`look` makes it in a minute). Say in the message which picture you are least happy with. The conductor looks at these sheets and does not search for the places.
- Names of groups and sites begin with the short name of your part (`gi-`, `ot-`, `uv-`): two parts had the same name for one, and then the two take turns in the game (suite `fronts`).
