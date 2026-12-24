# Critic "words"

I read every text a player can see, about 12,000 strings in `src`, plus `index.html`, `README.md`, the song lines and the manifest. Tools in `.v2/tools/words/`: `list.mjs` pulls them out with file and line, `sheet.mjs` makes a sheet for reading, `mend.mjs` replaces pairs in source and tests, `phone.cjs` photographs every page of journal, settings and controls on an upright phone and reports text that runs out of its box.

## Mended

- **"One" as a pronoun** ("One has to see far", "if one counts", "all one gets"): now "you", also in three song lines (JSON and score).
- **British to American:** round to around, "Bottle post" to "Message in a bottle", window cleaner to window washer, laundry to laundromat, room to let, storeys, flats, cellar, lift, further, "10.30", "full marks", "struck off", a "row" of wins to a streak, "any more" to "anymore". Theatre stays where it is somebody's name.
- **Contractions:** about 260 lines of everyday people (regulars, hosts, neighbors, Ro and Vern, Stosh, Dot, Inez and others) now say "don't" and "that's". The interface does not. Leopold, Casimir, the band, the barn, Winnie, Santa and the visitors from Sweden keep their formal voice on purpose. This is the only change of tone, and it has a commit of its own ("people of the city talk with contractions"). It is in the common branch already. To undo it, revert that commit and the one that mends `barber` and `july`.
- **Facts:** The 606 inside the map is one mile, not 1.7. The lake is 54 miles wide in the Echo too, not forty. Sedgwick is northwest of Clark/Division, not west. The bus is 13 ft down, not 4 m.
- **One name for one thing:** "the Drive"; "Auto-walk" in Controls as in the message; "road work"; the fourth medal's ghost is "Skyline", not "The maker"; races are "finished", since some are flown or run.
- **Clearer:** messages for no WebGL, a block that does not load, data saver, a browser that is too old; "Undo" on the ruler; "win by two"; scores as 7-5.
- **Could be misread:** the ad for the missing walk signal said "one pedestrian. White."; it says "Glows." now. Three softball lines no longer call an unnamed player "he".

## Checked and left

- Years and numbers of the places against what I know, and two by search: the groundbreaking at the Finkl site (October 21, 2026) and the museum's praise for the Passerelle (MoMA, 1944). Both are right. The others were not looked up one by one.
- Names, hints and unlock texts of the secret quests: `???` stands where it should.

## Open

- `docs/building.md` has one new line on language for whoever writes next.
- "Race, not driven yet" is still said of boats. It is odd, not wrong.
- Invented places (the tennis hall "from 1946", the record shop at 614 W Belmont) stand in lists beside real ones. I left them; a decision for the conductor.

## Good

The street closures, the small ads, the weather lines of the Echo, the plates on the benches, the barn.

## Tests

- `tsc` clean, `tests/data.test.mjs` passed.
- Browser: `screens` 51/51, `bottle` 24/24, `cards` 16/16, `load` 7/7, `tennis` 22/22, `rush` 11/11. The 28 menu pages at 375 x 667: nothing runs out of its box.
- Headless: 48 suites that touch the texts, 46 green. Not the full set. `barber` and `july` were red in the common branch for a short while, because they compared the old words of Sal and Eddie; mended here.
- `stations` 5/6: "the slowest station is built in" has a limit of 25 ms and took 47.9, 34.5, 26.8 and, on a nearly quiet machine, 26.9 ms, a different station each time. I changed no geometry and did not run it on the code from before my changes, so whether it was red before is open.
- `meet-shows`: no result. It did not finish in 17 minutes beside other suites, nor in 14 minutes on its own at the end; I stopped it. It printed nothing, so I cannot say whether it hangs or is only slow. Somebody should run it on a quiet machine.
- `cardsout`, `walk`, `finder` and `hoops` failed once under load or before the last merge, and passed when run again.
- Most suites ran before the last merges of the common branch, not after.
