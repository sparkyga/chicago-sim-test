# Builder "echo": The North Side Echo

**Owner's wish, in our words:** more fun things to do, spread across the map; a few secret quests that show ??? and are found by just playing.

A newspaper whose news is what the player did, in coin boxes all over the city, and a paper round by bike through Old Town. The paper is the one place besides the journal that gives hints. Start late, when most `w3-*` jobs are merged: they have put their lines into `g.news`.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `src/game/{news,quests,games,progress}.ts`, `src/core/{live,save,days}.ts`, `src/game/garage.ts` (the bike), `src/ui/card.ts`, `src/landmarks/jobs/run.ts`.

# A. The paper

**Where.** Sixteen coin boxes on sidewalks (x, z): Wells and North (1348.7, 994.2), Clark and Division (1568.6, 1796.1), Halsted and North (133.5, 1000), Polish Triangle (-1465.9, 1837.7), Damen and North (-2287.9, 1048.1), Armitage and Damen (-2300.3, 241), Division and Western (-3059.7, 1875.3), Fullerton and Halsted (111.3, -615.7), Armitage and Halsted (113.6, 194.9), Diversey and Broadway (484.5, -1416.1), Belmont and Halsted (74.6, -2227.5), Addison and Sheffield (-348.9, -3017.3), Southport and Roscoe (-1144.8, -2608.7), Roscoe and Leavitt (-2769.6, -2563.1), Belmont and Western (-3169.5, -2151.3), Belmont and Ashland (-1536.2, -2196.9). Any hour, any season; the front page is in the window, large enough that one reads the headline in passing.
"Take a paper." The figure opens it (a pose: both hands, the paper hides the face in third person), the page fills the view. E closes. K keeps it as a picture.

**What is on it.** THE NORTH SIDE ECHO, drawn fresh for every real day:
1. **One headline**, the newest or greatest thing the player did, in the voice of a paper that has seen everything, with a two-line story and a picture (a small gray print drawn by code). 2. **Two smaller ones** from the last days. 3. **The weather**, the real one: "23 and windy. You noticed." 4. **Three small ads**: hints for secrets and quests that are not done, one line each, first those within 1.5 km of this box. 5. One correction, one line that is always true: "The river flows the other way since 1900."
- 431 FEET. BALL STILL MISSING. "It came through here quite fast," says neighbor.
- LAWN CHAIR RETURNED. NEWPORT AVENUE SLEEPS AGAIN.
- GOAT ADMITTED AFTER 81 YEARS. HAD TICKET WHOLE TIME. (this year minus 1945)
- CUSTOMER ORDERS CORRECTLY. STAFF SHAKEN.
- STONE SKIPS 14 TIMES, SINKS. SERVICE SATURDAY.
- LOCAL FINDS TENTH NEIGHBORHOOD. REST OF CITY STILL OUT THERE.
- NOTHING HAPPENED. Full report on page 2. (For somebody who has done nothing at all. Page 2 is empty.)
- CORRECTION: Yesterday we wrote that the goat was let in. The goat was let out.

**Rules.** Jobs give `{ id, ad, head }`; you write the lines for everything that was there before (all quests, places, games, races, fish, the treasure hunt, medals, 40 at least). Every headline needs a real cause in the save; numbers are the player's own. Order: quests by their time in `store.quests`, records by a stamp you set when they fall. The same main headline never two days running if there is another. Ads for secrets never name place and thing together. A line that is longer than 46 letters gets smaller type, never three rows.
**True:** an old headline or two at the bottom of page 1 on its real date (the fire of 1871 on October 8, the goat on October 6, 1945, the first game at Clark and Addison on April 23, 1914): the ones we have sources for are in `LOG.md`.

# B. The round

**Where, when.** Old Town Triangle, bundle and bike at Eugenie and Sedgwick, (943, 795). 970 m: (943, 795), (1043, 795), (1045, 581), (1138, 579), (1139, 650), (1107, 653), (1101, 712), (1181, 711), (1181, 792), (1043, 795), back. 80 houses, 24 of them with a lamp burning over the door mat. A minute and a half. Morning edition from 5 h, evening edition from 16 h to midnight, each with its own light; between them the bundle is still tied.
**Found by** the bundle and a note on the bike, bleached by the sun: "Off to college. Please continue. 14 has a dog. The dog is fine. The window is not. Theo". Pin in the list of games.

1. "Take the round." 26 papers in the basket. Left button throws left, right button right; hold a little longer for the far side.
2. The paper keeps the speed of the bike. So one throws before the door, not at it: at 5 m/s 4.5 m early, at 8 m/s seven meters, at 12 m/s eleven. The mat is 1.6 m wide, which leaves 0.2 s, or 0.13. That is the whole art, and one feels it after five papers.
3. On the mat 25 cents, on the steps 10. Three doors stand open, with somebody in slippers looking for the paper: straight past them down the hall, 50. A window costs a dollar, a light goes on, and a voice says: "I know your boss." There is no boss.
4. Everything thrown before the coffee is ready, 1:30, brings a dollar on top. In winter a sheet of ice in front of 14.
5. It ends where it began. The cents are counted out. "A record," says nobody. A new note from Theo, by mail: "Heard you are better. Do not write."

**Record** id `papers`, tips in cents, medals 300, 450, 600 (775 is the most). Papers in the snow go *thup* and stick upright.
**Controls.** As on the bike, plus left and right: arrow keys or the mouse buttons, LB and RB, on phones two round buttons in the right lower corner. E gives up at a stop. No fall from the bike in this game.
**Journal** `{ id: 'echo', name: 'The North Side Echo', xp: 100, x: 943, z: 797, look: [943, 795], what: 'Somebody left a bundle of newspapers and a bike in Old Town. The coffee is ready in ninety seconds.' }`. For silver a cap that says ECHO.

**Trap: doors.** The front doors belong to "houses" and may move: the game brings its own mats and lamps and finds a place for them at load time (the door nearest to each of 24 points along the line, from the data of the house look), and checks that each can be hit from the street. Parked cars and trees in the line of a throw: choose other doors.

# Prove it

- Headless: a page for 200 random saves and for the empty one: no empty field, no line too long, no ad for something that is done, none for something that is not built; the same page all day; dates in Chicago. The round with bots (perfect, 60 and 120 ms of scatter: about gold, silver, bronze), every mat reachable at 5, 8 and 12 m/s; leave, teleport, menu, vehicle; old save.
- `sidewalk`, `street`, `rides`, `phone` still pass.
- Pictures: eight different front pages at 1280 and on phones of 360 and 412 pixels (upright: one column, scrolls); a box by day, at night, in snow; the round at dawn and dusk in January and October; a strip of the throw.
- A box 900 triangles, all of them one instanced mesh; the page at most 8 ms, drawn when somebody comes within 20 m.

Order: page with 40 lines, boxes, ads, pose, round without extras, open doors and window, ice, corrections. First to go: the round's evening edition, never the paper.
