# Neighborhood builders: every building like its photograph

Version 2 is online. Now the city itself gets better, part by part, until 20:45 UTC today. One part is yours; its name is in your first message. These three files belong to you alone:

- `src/world/book/<part>.ts`: one line per building for what the rules draw (storeys, brick, windows, cornice, height). Read `src/world/book/index.ts` first, it is the fastest tool you have.
- `src/landmarks/hoods/<part>.ts`: what is built by hand on and around these buildings (add files `hoods/<part>-*.ts` as you like).
- `.v2/hoods/<part>.md`: everything with a name in your part, with place, size, height, floors, year and address. Your worklist.

People who live there should recognise their own school, church, park and corner. That is the measure. Schools come first, then parks, then houses of worship, then landmarks and other public buildings, then the other buildings with a name and the rows on the main streets. As many as possible, but each one right: a building is done when you have seen a photo of it, ours stands beside it in a picture, and you would call it 7 of 10 or better.

## The way to work

1. Set up (`. .v2/setup`, `game-up`). Read `.v2/README.md`, and from `docs/building.md` only: Coordinates, Custom buildings, Ordinary houses, The book of single buildings, A module, Ground, Surfaces, Nobody gets stuck, Budgets, Traps. Then `src/landmarks/exteriors/kit.ts` (`group`, `Kit`, `Place`, `board`), and one example each: `exteriors/nettelhorst.ts` (a school), `exteriors/churches.ts`, `exteriors/fieldhouses.ts`. `src/landmarks/hoods/parts.ts` is written right now by another builder and will have ready-made portals, steeples, school and park signs, flagpoles, fences, playgrounds: merge the common branch at about 18:20 UTC and use it.
2. Go in batches of six to ten buildings of one kind. Collect photos first, on one contact sheet. Note per building: storeys (count them), window groups, brick and trim colour in plain daylight, how the roof ends, where the entrance is, and the two or three things that make it recognisable. Write the pages for the whole batch, reload, photograph all of them from the photos' standpoint on one sheet, compare, correct.
3. Then build by hand what a page cannot say: portal, tower, steeple, gable, clock, cupola, name over the door, flagpole, fence with gates, sign in front, mural (a design of your own in the same spirit, never a copy), playground, courts. Add `made: true` to the page of a building that carries something.
4. First the whole list gets pages, that takes two or three minutes each. Then the ten or fifteen places that people know best get things made by hand. The best two to four get real depth: you should want to walk around them.
5. Walk your main streets at the end, in third person, and fix what looks wrong, whoever made it: a tower that ends in a box, a church without a steeple, a blank wall on a main street, a sign inside a tree.

Parks: the Park District describes every park (fieldhouse, playground, courts, pool, history). Compare with what stands there. Paths, fences with gates, the fieldhouse in its real shape and colours, playground on rubber ground, courts and diamonds in the right place and direction, benches along paths, a sign with the name at the main entrance, the monument if there is one. Trees where the map has them.

## Photos

- `ref` (see the README) for Wikimedia. If it answers 429, wait some minutes, use other sources meanwhile.
- `https://chicagohistoricschools.wordpress.com/?s=<name>` has many of the older public schools with pictures and history; `https://www.chicagoparkdistrict.com/parks-facilities/<name>` the parks; the websites of schools and parishes; `WebSearch` with `WebFetch` for descriptions ("three-story red brick, limestone trim, terra cotta portal").
- One request at a time, with pauses, with the user agent that `ref` uses. A page that refuses gets no second try. Pictures stay in `$OUT` and never go into the repository or the game.
- No photo and no description: leave the building to the rules. Do not invent landmarks.

## Rules

- Outlines and heights are measured. The laser saw the highest thing on the roof; `high` says where the walls really end.
- Names of schools, churches, parks, libraries in plain lettering are fine. No logos, no brands' artwork, no names of living people. Interface texts are not your job.
- Do not touch: the rules (`world/build`), shaders, `houses.bin`, `hung.ts`, files of other parts, quests, games, doors and places that quests and `FRONTS` use. Something general is wrong? Tell the conductor in two lines.
- Budgets: about 2,500 triangles for an ordinary school or church, 6,000 for one people come to see, `cast` 0 for signs and small things, signs of neighbors together in one `quarter`, boards at 64 pixels per metre or less. No new materials.
- Solid things need walls (`block`, `fence`), and every fence needs a gap people can walk through. Nobody may get stuck: the lead lets test players into every corner of the map at the end, and a yard without a way out comes off again.
- Phones get the same city. No detail that only works large.

## Handing in

Every 45 to 60 minutes, not only at the end: merge the common branch, `npx tsc --noEmit` (or `node_modules/.bin/tsc`), `node tests/sim/run.mjs book houses fronts`, push, and send the conductor three lines (branch, commit, how many buildings by page and by hand, what is weak). First hand-in by 18:40 UTC at the latest, last one at 20:45 UTC. What comes later stays out.
With the last one: `.v2/reports/hood-<part>.md` with a table (building, source, what was done, score before and after, honest), lines for `LOG.md` (what is guessed), and two sheets of pictures (jpg, under 400 KB).
Then stop servers and end your turn.

## Buildings since about 1950: the word `type`

For pages of kind `modern`, `courtyard`, `towerConcrete` and `towerGlass` (a courtyard may need `head: 'brick'`): `loggias` open balconies inside the wall, one over the other; `balconies` that stand out before glass doors; `piers` of brick or concrete from the ground to the roof with wide windows between; `boxes` (since about 2010) of another color before a plain wall; `slabs` (1955 to 1985) edges of concrete floors, brick under the windows; `ribbon` windows in bands from end to end (offices, clinics); `grid` a frame of concrete or steel, glass from floor to ceiling (lofts of the 2000s). `wall` is the brick or panel, `trim` the caps of the piers, slabs and boxes; `box: 0x…` is the color of the boxes. Floors, head and shop work as before. Example: `{ kind: 'modern', floors: 7, wall: 0x4a4644, head: 'none', type: 'boxes', box: 0xb98a5a, round: true, shop: true }`; for a tower `towerConcrete` with `balconies`, `piers`, `slabs` or `loggias`. On `towerGlass` only `loggias` does something. A page without `type` stays as it is.
