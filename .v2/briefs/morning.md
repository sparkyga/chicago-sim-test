# The morning after: the other three quarters

What the second night made is online (`main`; the common branch `claude/happy-hawking-wbnfga` is `main` plus this folder). 10,795 of 41,300 buildings have a page of their own, garages not counted. The others, about 30,000, are dressed by the rules, and a third of the brick ones have no year, so their look is drawn by lot. This round is small. It has nine builders, each with a job of its own, then two critics.

Read `.v2/README.md` first ("Looking things up" is strict), then only your job here, then the report of the night that is named with it. What `night.md` says about being economical, owners of files, hand-ins and pictures counts here too: one report `.v2/reports/morning-<job>.md` (short, with the lines for `LOG.md`), one sheet before and after under 400 KB, one table by street where there are streets, plain, no word about what came first or why.

**Clock (UTC).** First hand-in to the conductor by 14:30, last one by 15:45. Building ends at 15:45, or earlier when the conductor says so (the usage meter shows 0.25). What is not green by then stays out. Before each hand-in: merge the common branch, tsc, the suites named, push.

**For everybody.** What a page says comes before any rule: houses with a page may only get better. Nobody gets locked in (suite `free` near your places). It runs on a phone: triangles and draw calls of `tests/tools/cost.mjs` on the ten streets of `.v2/streets10.txt` at most 3 % up for a rule job. Old saves keep working.

## records: every home by its record

Owner of `pipeline/homes.py`, `pipeline/build_houses.py`, `houses.bin` and of `look.ts` but for its last part (see stoops). Read `night-rules.md`.
The county's data portal (open; `homes.py` asks it already for wood or brick) knows more about 17,500 homes: year built, storeys and type, number of flats, basement and whether somebody lives in it, garage (cars, frame or masonry), enclosed porches, roof, attic.
1. Fetch the fields once, one request at a time. See which are filled and believable: hold them against sixty pages whose photos somebody has seen.
2. Put into `houses.bin` what the look needs, a few bytes a house: the year where the map has none or is plainly wrong, flats, lived-in basement, enclosed porch, garage. The tiles stay as they are.
3. Let the rules use it. A house looks like what was built here in its decade: cottage with a gable, frame two-flat, greystone, brick two- and three-flat with a bay, the wide triple windows and sun porches of the twenties, plain brick and balconies of the sixties, split-face block and stacked balconies of the nineties, wide dark windows now. As many doors and bells as flats. Count on street photos (`street`) of ten blocks without pages what share has which feature, by decade, and set the shares from that, not from memory.
4. Rows: houses of one year and one outline side by side are brothers and look it. Otherwise no two of five neighbors alike in wall, windows, head and porch.
Suites `book houses fronts stoops yards`, `node --test tests/data.test.mjs`. Sheets of ten side streets in different parts, before and after.

## stoops: stairs, porches, garden floors

Owner of `houseTrim.ts`, `STOOP` and the last part of `lookOf` in `look.ts` ("Steps end before the sidewalk"). Read "Weak" in `night-westtown.md`.
Photos show 1.3 to 1.9 m of stairs before most old houses here. The rule cuts them to 0.9 m or less where the front yard is under 3.4 m, so whole streets stand too low. Look at how the real ones do it (steeper flights, a flight along the wall with a landing, the first step at the sidewalk, the door of the garden flat under the stairs) and give as many houses as possible their right height without a step on the sidewalk. Railings of iron or stone cheeks by age. Windows of the garden floor. Then the backs: the gray wooden stairs and porches of two- and three-flats toward the alley, which are half of what one sees in an alley here: how many houses have them, how do they look, do they vary? Closed porches as the record says once `records` has it.
Everybody must still get up and down: `stoops steps stairs free walk visit houses fronts yards` whatever exists, passers-by walk past without a detour.

## faults: what is known to be wrong

1. `comeback`: who comes back to the edge of a platform of the L can be pushed over it by somebody who waits there. Nobody pushes the player off anything; people make room.
2. `hawk`: the check of hedge ends. Find out whether the game or the check is wrong, mend that.
3. The bridge at Cortland Street has been closed to cars since September 2025: barricades, a sign, cars turn before it, people may cross if they could in reality. If a race, a quest or a bus needs it, leave it and say so.
4. "Left alone" in `.v2/new/<part>.md`: about 150 places where something made by hand contradicts the survey (3647 and 3649 N Southport, 3226 and 2030 N Clark, the floors on Illinois Masonic). Those on streets people know first.
5. From the reports of the critics: the towers of 1165 and 1201 N Clark are plain glass; the foot of the Mark Twain Hotel has empty panes; Sandburg Village lacks its pool and two tennis courts; Dad's Park on Clark Street; six shop fronts half in the ground (1640 W Division, 57 and 63 E Oak, Clybourn, Costco, 1230 W Augusta) if they still are; 1558 N Milwaukee is a floor too low; new houses named there without a page.
6. `traffic`: two cars still touch once in many hours, at Belmont and Clark.

## moves: movement with fresh eyes

Owner of the files that `gait` and `modes` had (see "movement" in `night.md`). The owner's word after the first version was: far better than before, but still iffy. Read only "Weak" and the table of the twenty in `night-motion.md`.
Play first, forty minutes, without reading code: the usual camera, keyboard, then the stick of a phone; start, stop, turn, sprint, jump, land, climb, stairs, sand, bike, boat, jetpack, swimming, sitting. Write down the ten things that still give it away, by how often one sees them, a strip for each, and mend them in that order. Known: people take two steps at a time down the stairs with very bent knees; who starts to run with the hands behind the back pulls one through the hip; the lean in the first quarter of a second backwards; a stumble that costs no speed; who throws a stone stands frozen for a second; people beyond 18 m walk the plain recordings.
Keys answer as fast as before, at most 5 % more per figure. Suites as in the night.

## gestures: more variation

Owner of the files that `acts` had. Read "What is weak" in `night-acts.md`.
1. The wheel: every gesture has one version. Two or three each, with another beginning and end, so that the second press shows another one; into and out of walking, standing and sitting without a pop.
2. The player who stands: more to do that fits the place (at the lake, in the cold, before a shop, on a platform, after a sprint), nothing twice within two minutes.
3. People: who walks a dog stops where dogs stop; couples hold hands without a gap; at a light nobody stands inside another (0.15 % of all moments now); what people do is seen from 21 m, try 35 where it costs nothing. Not more people than now.
Same limits and suites as in the night.

## diversey, western, racine: the plain streets

Three builders in the manner of "neighborhoods" and "The standard of tonight" in `night.md`. Share of houses with a page, by 400 m: between Wellington and Fullerton from Western to Halsted 0 to 6 %, along Western Avenue 10 %, Racine 10 %, Ashland 7 % between Diversey and North, Irving Park Road 5 %, Diversey 2 %, Wrightwood 2 %.
- **diversey**: Diversey, Wrightwood, Barry, Wellington, Fullerton and Lincoln Avenue from Western to Halsted, then the side streets between them.
- **western**: Western Avenue from Irving Park Road to Oak Street, Irving Park Road, then Addison and Belmont west of Ashland, Elston Avenue.
- **racine**: Racine, Ashland, Southport and Sheffield from Irving Park Road to North Avenue, then Magnolia, Lakewood and Wayne.
Many of these houses belong to files of other parts (`book/<part>.ts`): put new pages into files of your own (`book/<job>.ts`, `hoods/<job>*.ts`), and mend an old page where it lies. Sources: `street` (pictures of 2022 and later, with date), licences and permits, single photo pages. **No photo, no page**: a house without one belongs to `records`. Corners, shops, churches, schools and whatever one remembers of the street by hand. Whole blocks, both sides, before the next one. Where two of you meet, the one named first above has the corner.

## weight: what the page loads before it starts

The main script is 13.8 MB, 4.75 MB compressed, and it grows with every round, because all pages of the book (3 MB of source) and everything made by hand (`src/landmarks/hoods`, 5.5 MB) lie in it. A phone has to load and read all that before the first picture.
Let the parts come when somebody is near: one file for each part of the city, fetched by the browser before the first tile of that part is built, so that houses, clearings, floors and doors are there from the first moment and nothing pops. What the whole map needs (names, places, quests, map pins, finder) stays at the start, small. Teleport, spawn anywhere, old saves, race and quest starts must work, also when a file comes late or a second time. The tests load everything at once.
First measure for twenty minutes what lies in the script, then decide. Goal: under 2.5 MB compressed at the start, no picture different. Hand in only when `load saves oldsaves fronts book visit free` and the browser suites `phone places exteriors` are green; the conductor merges you last. If it does not come out clean by 15:45, leave it out and write down how far you got.

## conductor

As in `night.md`, with these times. Merge as things come in, `weight` last. Read the meter every half hour. At 15:45 tell the lead the commit; two critics (`critics.md`, everything that is new this morning, and ten places of the night at random) work until 16:45. Then the lists and packs for the last time, the headless set in parts (`split.md`) and the browser suites on the builders' machines, on the final commit. `LOG.md` and `README.md` at the end with numbers counted, not remembered: today they still say 6,180 pages (it is 10,795) and 195 km of fences (188). Final commit to the lead by 17:30 with every red named: ours or older, seen by a player or not.
The lead does the search for places without a way out, `ladders.bin` and `main`.
