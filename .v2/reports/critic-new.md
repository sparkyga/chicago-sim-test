# Critic: new

Somebody who has never played it. About an hour and a half of play in a software-drawn browser on December 24, 10:45 to 12:15 UTC.

**Devices:** iPhone upright (390 x 664) and sideways (750 x 342), small Android upright (360 x 640) and sideways (640 x 360), desktop 1280 x 720. Fingers were real touch events, keys real key presses. In a locked browser here the mouse reports nothing, so looking around on the desktop was fed in by hand.

**Places:** loading, start card, tutorial (in order, out of order, skipped), North Avenue Beach, first map, first teleport, bags, volleyball, batting practice, First laps, bottle post up to the first throw, the stairs up to the Red Line at Addison, Belmont Harbor in the water, Music Box, bike, jetpack, boat, e-scooter, moped, cab. Every quest and every small game was reached once by search and teleport, to see what one sees on arrival (29 and 26 pictures), and all 14 stations.

**Hours:** the real one (night), midday, sunset. Seasons: winter and summer.

**Limits:** three to five frames a second here, so nothing is said about speed, hitches or how long a real phone loads. No real iPhone: notch, Safari bars and sound were not seen. I did not ride a train, finish a long quest or find a secret by chance.

## Mended

By weight.

1. **Open water was "too high to climb".** With the stick of a phone or a controller pushed less than two thirds, the game said "Too high to climb here. There is a ladder to the right, 190 ft" in the middle of the harbor. The check compared the push once with its square. `src/player/player.ts`, check in `bugs`.
2. **Words lay on the rider.** On an upright phone every message and the tutorial stood exactly on the back of whoever rode or flew, also in the ring run. They are in the sky now, below the speed. What can be tapped stays where it was. `style.css`, check in `phone`.
3. **The tutorial gave no credit for what was done early.** Who took the bike first, as I did, was still told to look around, then to walk, then to get a bike. Every step counts from the start now. Check in `bugs`.
4. **A secret was given away.** The Games page listed "Act like a building" with a Show button, while the same name was ??? under Quests. It is listed once somebody has played it. Check in `kit` for all secrets, in the list of games and in the search.
5. **"Catch the L" began behind a bus shelter** that hid the entrance of Addison. One stands in front of the gates now (`stand` in `plans.ts`).
6. **"Night at the movies" began behind a tree** in third person, and so did the Vic. Check in `fronts`: no trunk between the lens and the player.
7. **Night on a phone.** Many will come in the evening, and only the keyboard had a key for daylight. The card behind the clock has a button now, and the end of the tutorial mentions it when it is dark. Check in `phone`.
8. **A tap on the small map did nothing.** It opens the map. Check in `phone`.
9. **Leave and Restart in a race did nothing when tapped.** They want to be held, which one could read only while holding. The line stays for a moment after a tap.
10. **The picture behind the start card** showed the city from below the ground, with dune grass in the sky, until the block was there. It stays plain until then. After the download the button says "Building the city" instead of standing at 99%.
11. **The weed along the beach** was a row of blurred dark rectangles, right where a new game begins. `turf.ts`.
12. The line about the wind hid the pitcher from somebody who was still being told how to swing. It comes after the sixth pitch then.
13. Volleyball said "Let go when the rings meet" without saying what to hold.
14. At the driving range one arrives at the foot of the stairs, and nothing said that the tees are on the upper tier. Check in `lawn`.
15. The map did not explain its flags. The last line of the tutorial says what green marks and flags are.

Asked for afterwards by the conductor:

16. **News in one line.** Vehicles, clothes and gestures that XP unlocks were a dozen lines in the first ten minutes. `hud.news(kind, names)` gathers them: one line of a kind, one at a time, and none while a task, a title, a question, a card, a game, a race or a menu is up. 700 XP at once gave eight lines, now three. More than four names become "and n more". What is still waiting when the page is closed is not told again; the garage and the Look tab have it. Check in `ui`.
17. An upright phone shows one message at a time beside the tutorial.
18. **The last two rows of the Music Box** are seen through one's own eyes, also in third person: over the shoulder half the picture was the wall of the way to the lobby.
19. **Race comes first** in the card of a race on the map, and Enter starts it.
20. The card of the clock stepped back behind messages when a tap opened it on an upright phone. It has the first rank while it is open. Check in `phone`.

## Open

1. "Get off" and "Ride the checker cab" for a car one drives. Left as it is, as agreed.
2. In the card of a race on a phone sideways (640 x 360) one still has to scroll to "Save this pin".

## Tests

The full headless set did not run to the end: I stopped it after 70 of 139 suites, because the tree had moved on. On the last merged state I ran the suites near my changes, see the message to the conductor. Red without a part of mine:

- `falls`, one roof of 36 (-426, -3481): green at 4bf7ec15, red from c05fef11 on ("Merge free"). The faller ends 0.6 m above the roof.
- `flatcar-months`, the pool: green at 82af7762, red from d0c012ac on (merge of `v2-speed`). Nobody goes over the edge and the pool does drain, but the ride ends some 20 s later than the 170 s for which the suite watches. Whether the train really waits longer, or only in the suite, is not known.
- `light`, 2 of 17: known from the report on July. `houses`: the cards room (110.8, 649.5) is not in `hung.ts`; seen once, on the tree of 12:11.
- `batting` in the browser, 3 of 15: triangle budgets, the same numbers on the common branch.

## What was good

- The start asks for one tap, and seven short steps are over in two minutes.
- Search understands what one types, and "Close by" in the journal answers "what now".
- Arrivals: 27 of 29 quests and all games put one in front of the thing, mostly with the offer already there.
- Batting, bags and the first race were understood within ten seconds. After the race I wanted to go again.
- The letter in the bottle.
- Back on Android closes a menu and does not leave the game. Turning the phone in the middle of anything did no harm.
- No error in the console in the whole time.
