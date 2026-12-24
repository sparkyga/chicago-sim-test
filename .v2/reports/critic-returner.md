# Critic: the returner

Somebody comes back to version 2 with a save from version 1.

## What I did

- Ran version 1 (`origin/main`) beside version 2 in a browser and made six saves with it: first evening, half way, everything done, in the middle of several quests, at the wheel of a boat in Belmont Harbor, every setting changed. They were made by a script. The vehicles, positions, carrying the chair and visits to places are real play. The long lists (fish, locals, animals, records, most quests) were filled in through version 1's own functions or its save, not by 40 hours of play.
- They are in `tests/saves/v1-*.json`, each with the code version 1 gives for another device. `tests/sim/oldsaves.sim.mjs` loads each one: nothing lost, everything it names still exists, the old place, one greeting, half-done quests go on.
- Opened them in version 2: 1280 x 720, phone upright (390 x 844 and 360 x 700), phone sideways (740 x 340). Noon in summer, and a night in snow with the changed settings.
- Tried places where an old save may have been left: about 150 on land (places, quests, locals, and random spots within 8 m of them) and 112 on water (Belmont 60, Diversey 40, South Pond 11, river 1; every third one swimming). Nobody was stuck.
- Compared twelve old places and eight sets of clothes in both versions, side by side.
- Went to the first landing point of every quest and game pin, 120 in all, and looked at what is offered there.

## Mended

1. **Nothing said that there is more now.** With everything done one stood on the old spot, and only the journal's numbers had changed. The first XP then set off five messages in a row. Now one line at the start, once, and a second one 5 seconds later with what the XP already pays for (`Progress.welcome`). It also comes after a code from version 1 has been pasted.
2. **The pin of "Dibs" led to the wrong parking spot.** The spot had moved 3.5 m west, the pin had not.
3. **The tennis pin in Hamlin Park ended at the ball basket of the treasure hunt.** The first thing offered was the old key, not tennis. It now ends on the other side of the net, beside Dana.
4. **The Look tab cut off the head on the goat**, worst on a phone.
5. "Bags" said "No best yet, best turn 12". Now "Best turn 12".
6. One could walk through Maxine, Dez, Nils and Nadia. Mended at the same time on the common branch; I kept that version.

## Open

- **A tab with version 1 that is still open somewhere** writes a save without the new fields when it wakes up: own pins, the silent film, Casimir's list, holes in the ice, tackle. Version 1 cannot be changed any more. Proposal: keep a second copy of the last version 2 save under another key, and take those fields from it when a save without `pins` turns up. About 15 lines in `save.ts`; I left it because it touches how every save is read.
- **"Seen it all" stays done with 91 of 96 places.** Right as it is, I think, but the five new places give no reason to go there. Proposal: none needed.
- **Pins that end without anything being offered** after walking 4 s straight ahead: `gap`, `solo`, `loop`, `landing`, `stunts`, `moo`, `dryer`, both roof courts, "Beach house, for the stars", "Wrigley Field, upper deck". Most are at a stair, a door or in a boat's reach, so this is a list to look at, not a list of faults. I did not follow them up. The old ones among them (`lride`, `movie`, `trail606`, `drive`) I did look at: they end at the station, the front door, the ramp and the stairs.
- The first visit to the ballpark took 20 to 45 s to land here, all of it shader compilation in software. That says nothing about a real graphics chip, but it is the heaviest jump I met.

## Suites

The full headless set did not run through in one go: my time limit stopped it after 86 of 132. I ran the other 46 one by one from the same build, and repeated the red ones after the last merge.

- **Red: `falls`**, also on the common branch without my last commits. One of 36 falls ends 0.6 m above the roof at (-426, -3481). The same fall alone lands on the roof exactly, so something that happens earlier in the suite matters. Nobody falls through. Not mended.
- `shores` needs more than 300 s here when others run beside it; with more time it is 14 of 14.
- Red while three suites shared the machine, green alone or after the merge: `net`, `parade`, `stations`, `traffic`. `parade` was 62 of 64 once and 64 of 64 the second time. `city` and `river` turned green as well; for `river` the railings from the common branch did it.
- `tests/browser/shaders.cjs`: 3 of 3. No other browser suite was run.

## Not tested

- A real phone, Safari, or a save with 40 real hours in it.
- Old saves while a race, a film or a fishing act was on. Version 1 does not write those down, so one comes back beside them.

## Good

- Every quest, record, vehicle, place, piece of clothing and setting of version 1 came through. Old records have their medals at once.
- Old batting records can still be beaten: with 15 mph behind it the longest ball was 485 ft in version 1 and 496 ft in version 2 (6,000 good swings each).
- The hunt, begun in version 1 with two keys, ends properly in version 2.
- From the greeting to a new quest takes four taps: menu, journal, show, teleport.
