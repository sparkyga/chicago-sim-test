# flatcar: "Not in service"

Every fourth train of the Brown Line to the Loop (`run % 4 === 0`, every ten minutes) that has left between 17 and 23 h carries a flatcar as its third car. All seven months of the brief exist, December first. Branch `claude/v2-flatcar`.

Pictures: `flatcar-months.jpg` (every month), `flatcar-views.jpg` (platform, street, from outside, from the seat, in snow), `flatcar-ends.jpg` (four of the endings).

## What there is

- **The train.** Signs on all cars say NOT IN SERVICE, the two cars beside the flatcar are dark and shut. Boards at all stations before Sedgwick show the minutes for it. The loudspeaker: "This train is not in service. Please board."
- **The car.** Planks, railing, gates that swing open on the side of the platform, 220 bulbs on two strings, one soft light that goes along on planks, houses and street. It leans in curves. Hands go to the railing when one stands there and looks out.
- **45 windows** beside the track with somebody at home, painted, one draw call. They come to the window for this train only, and wave. Only on walls that were bare, and only where the map does not say church, garage or gym.
- **By day** the pin at Diversey and the boards offer "Read the board": "Not in service comes after five." / "Make it evening". In the evening one can let the time pass there ("Wait 6 min …").
- **Journal** as in the brief, 100 XP, 40 for each further month, "n of 7 months". The conductor cap comes with the second month. Ad and a headline for each month.

| Month | What one does | How it ends at Sedgwick |
|---|---|---|
| 12 | Santa, six plywood reindeer that gallop with the wheels, 40 trees. Sit beside him; ring the bell and the platform waves; "Have you been good?"; candy canes for the collar; the hat at Fullerton | Lamps go out but the nose. The train leaves, the sleigh does not stay on it: it flies past over the roofs |
| 1 | Norb, a hut, a hole in ice and planks with the street under it. Take the rod, press when it pulls: hat, ticket, bagel, at Armitage the trout | A net on a very long pole comes up through the hole and takes the trout back |
| 7 | A pool that tips up to 19 degrees and spills, a lifeguard, two who float. "No running." Get in and lie on the third mattress | Somebody pulls the plug |
| 10 | Eleven in evening dress, an original waltz of 32 bars. The twelfth chair has a triangle and one note, in a bar in which nobody else plays. They wait for it, and look up, once | One lamp after the other goes out, and whoever sat there is gone. Eleven chairs |
| 5 | A lawn that is really mown and grows again, "It smells like Saturday." Done at Armitage, then it has grown | Nothing more: he stands on his lawn in the dark |
| 11 | Seven at the table, one free chair. Dishes slide with curves and brakes. The direction keys lift the cloth, E takes a bite: eight dishes to taste | Everybody falls asleep |
| 6 | "Who has the rings?" Two washers. The question, the wheels scream, down in the street somebody runs along waving. "… then I pronounce you." A bouquet to catch | The best man stands on the platform: "I had the rings. I took a cab." |

## Where

- `src/landmarks/trains/flatcar.ts`: which train, light, boards' prompt, quest, news. `flat/deck.ts` car and bulbs, `flat/panes.ts` windows, `flat/month.ts` what a month is, `flat/worn.ts` clothes on bones and loose things, `flat/kit.ts` small helpers, one file for each month.
- Small changes in `line.ts` (`flat`), `fleet.ts` (`shut`), `car.ts` (dark cars, one more sign), `ride.ts` (`Deck`, `take`), `crowd.ts` (nobody boards the dark cars, `hail`), `furnish.ts` (boards), `station.ts` (`counts`), `presence.ts` (open air). Another car without walls needs only `ride.deck`.
- `Act.moves` in `game.ts`: a question is not taken back because the train goes on.
- A section in `docs/building.md` under "Shows and secrets".

## Decisions

- Whether a train has the car depends on the hour at which it left. So one that left at 22:55 keeps it to the end, and nobody loses it under their feet. While the player is aboard it stays in any case.
- The Brown Line's last stop on the map is Sedgwick: everybody gets off there, so nobody rides on past it.
- Winter in the settings is January, summer July. June and November can only be seen in their months (or by the suites). December too: right now it is the live one.
- "Make it evening" and "Wait" move the clock of all trains forward so that the train comes after 75 or 40 seconds.
- Bulbs, sleigh and dishes follow `curve`, the turn of the track times speed, smoothed over 0.4 s.
- The brief wants 14 degrees for the pool. With the second slosh it reaches 19.

## Tests

- `flatcar` 32 checks: which trains, boards, on and off at all nine stops, a restless rider to Sedgwick in every month, teleport, menu, 23 h while aboard, the month changing under one's feet, distance between trains, triangles, draw calls and time.
- `flatcar-months` 11 checks: what there is to do in each month, played by a small bot.
- `meet-shows` has seven new scenes (`flatcar`, `flatcarrod`, `flatcarpool`, `flatcarnote`, `flatcardinner`, `flatcarwedding`, `flatcarlawn`), run alone 5 of 5.
- A month has 11,100 to 22,900 triangles, 6 to 12 draw calls with the car itself, 0.02 to 0.15 ms a frame without a graphics card.
- Browser: `trains-ride` 10/10, `trains-phone` 7/7, `trains-clear` passed.
- The full headless set once, on 2f4de92: 2,232 of 2,238 checks in 128 suites. Six suites had one failure each. I ran those six again here and on the common branch (93e9c42):
  - `benches` fails there in the same way. `stations` failed there with the same check, and passed here the second time.
  - `street`, `traffic` and `guests` have traffic or visitors by chance and fail now and then: `street` fails on the common branch too, with another check; `traffic` and `guests` passed the second time.
  - `fishing-winter` was mine: the distant stand-in of the car turned up as something new in the scene. Now everything hangs in the group of the trains.

## Weak spots, for LOG.md

- The browser suites `trains` (432 doors) and `trains-cost` (Belmont and Wellington 95k triangles, the limit is 90k) fail, and they fail in the same way on the common branch without this work: I ran them there.
- There are two weddings now: this one in June, and the quest of that name.
- Nobody has heard it. The waltz and the bells were checked as spectrograms only; at first the wheels drowned the waltz, now it stands clear of them.
- Twenty runs from each station, as the brief asks, were not made: one full ride for each month and one stop on and off at each station.
- Where one looks along the wire the bulbs still run together a little.
- People at the windows are painted flat, and there are eight kinds of them for 45 windows.
- In June and October guests and players stand close between chairs; when the guests get up they brush the row in front.
- May has no ending of its own like the others: at Sedgwick Walt stops, the lamps go out, and he stays on the lawn.
- In November the seat is at the front end: from the rear gate "Sit down" takes one there at once.
- The best man runs on the ground beside the track without looking for trees or cars. I saw him in pictures at two moments; a tree or a parked car elsewhere on his 60 m was not ruled out.
- Whoever stands on the flatcar in December holds the bell and does not lean on the railing.
