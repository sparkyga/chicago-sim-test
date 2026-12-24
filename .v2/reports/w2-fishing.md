# Fishing: bobber, lure, a hole in the ice, derby, list, smelt

Branch `claude/v2-fishing`. New: `src/landmarks/ice.ts` and, in `src/landmarks/fishing/`, `lure`, `hole`, `icefield`, `derby`, `dares`, `places`, `smelt`, `box`, `sounder`, `acting`, `moves`, `keys`. `stance.ts` is gone. Part 1 (`w2-fishing-1.md`) describes the interface of `ice.ts` and `act.game`.

Everything in the brief is built, the smelt included.

![On the ice of Diversey Harbor, from outside, through the eyes, the shelter at night, drilling](w2-fishing-ice.jpg)
![Lure at sunrise, a coho in the air, end of a derby, the smelt in April](w2-fishing-water.jpg)
![On a phone: ice, a fight, a catch, the news after it](w2-fishing-phone.jpg)
![V1 beside the new body: cast, heavy fish, landing, putting it back](w2-fishing-moves.jpg)

## What is there

- **Repairs.** Fishing is offered within 2.2 m of the water and never from a street. One steps up to the edge or the rail. Bigger bobber with a ring, a long lens while one waits, tension and words at the bottom, own arms in first person. On an upright phone the arc is beside the legs.
- **Bobber** as in V1, same odds. After 15 s without a bite one sits down on the tackle box.
- **Lure.** C opens the tackle box. A shadow follows; how close it swims is what it thinks. Even pace, stops or jerks, by kind; the log says which after the first catch. "Once around" at the feet.
- **Ice**, December 15 to March 5, in the harbor and on North Pond. Three open holes, a bucket, a round sounder, a red shelter ("Occupied."), a hand auger for a hole of your own.
- **Derby** at five boards: four minutes from the first cast, five longest fish, 40, 75, 105 inches, top 125.
- **Casimir's list**, ten things, 40 to 100 XP each, his second thermos for all of them. C puts a fish back by hand.
- **Places:** the hook, the Wild Mile with a paddler who waves, South Pond with a duck, a buoy with bell and light on the reef at 3000, -600.
- **Smelt**, April and the first five evenings of May, 7 pm to 1 am, lake wall at 1578, -1104: net on a boom, lantern, three people, a radio. Casimir says where.
- **Bodies.** 27 moves as key poses. The feet follow a big fish along the shore, the figure kneels to land it, puts the rod down and lifts the fish with both hands.
- **Sound:** reel by winding speed, drag, a humming line, the bell, booms in the ice, the auger. Nothing cheers.

## Decisions that differ from the plan

- **The record of the derby is `fishderby`, not `derby`.** Both the fishing brief and the batting job use `derby`. With both merged, 77 inches would have become 77 home runs. The home run derby was on the common branch first, so mine moved.
- The lure paid too well with the numbers of the brief. Where good fish are about, followers are rarer and harder to please (`usual`, `rare`, `share`, `shy`, `mild` in `lure.ts`). The times between hooks stay as planned.
- Places that are known for certain fish have factors of 0.3 to 3 on the odds (`KNOWN` in `odds.ts`), the reef for lake trout and burbot for instance. The rest of the table is V1.
- C "By hand" is a press, not a hold. The kneeling takes 2.5 s by itself.
- On the ice the ice rod is always lent, whoever comes. The board in the harbor asks "From the wall" or "On the ice".
- The last three holes of your own are kept in the save until the thaw.
- News waits until the catch is no longer held up, and in a derby until the end.
- The derby board at South Pond stands on the grass at 1555.4, 322.5, not on the dock. The new pile of skipping stones lies there, and stones come first within 3 m.
- The smelt stands 4 m north of the planned spot, on a small plank platform, because the wall slopes there and the derby board is close. The first five evenings of May count, so that "spring" in the settings (May 4) shows it.
- The poses run on a small tool of my own (`fishing/keys.ts`), not on `src/anim/keys.ts`: it blends several moves at once, carries speed from one to the next and keeps the feet where they stand.

## How it was tested

Made-up players on the rules alone (`angling.sim.mjs`):

| | careless | average | good | plan |
|---|---|---|---|---|
| lure, seconds per hook (only reels 144) | 84 | 45 | 29 | 81, 45, 30 (136) |
| ice, seconds per bite | 24 | 20 | 12 | 22, 20, 12 |
| XP an hour, bobber | 334 | 718 | 1,176 | average 600 to 900 |
| XP an hour, lure | 151 | 804 | 1,208 | |
| XP an hour, ice | 422 | 682 | 1,171 | |
| derby inches, bobber | 27 to 48 | 63 to 92 | 76 to 118 | 27 to 46, 62 to 92, 81 to 118 |

Hammering the button earns 0 in all three ways.

- **The golden fish** has the odds of V1 per cast. Per hour of fishing without a break: V1 once in 2.5 hours, now bobber 2.5, lure 2.2, ice 2.6 (average player, 12 kinds known, 300 casts).
- `shores.sim.mjs`: 300 places along all shores, offered at all of them, 298 or 299 casts, nobody in the water.
- `fishing-winter.sim.mjs`: 70 ways to leave (E, teleport, journal, phone call, bike at 14 moments), old and damaged saves, own holes, a derby, the list, the smelt.
- Sounds drawn into memory (`hear.cjs`), loudest 50 ms: a bite -32 dB, the strike -34, a line that snaps -34, the drag at full run -30, a footstep of the game -40, the bell of the buoy -20 at 12 m and -28 at 120 m. The strike and the snap were as quiet as a footstep before.
- Drawing: harbor and ice 5 to 10 draw calls and at most 5,638 triangles (limit 12 and 25,000), the smelt 10 and 10,500. In the browser a hole costs 0.02 to 0.17 ms a frame more than standing beside it.
- Looked at from the player's camera: noon, sunset, 6 pm in December, sunrise, night; phone upright and sideways; controller; every move as a strip.
- The new docks, ladders and lake depth of "free" are part of this state; all places still fit.

Last state, common branch at `738c4e14` plus this report: type check clean, data tests 14 of 14. Headless `fishing`, `fishing-winter`, `meetfishing`, `shores`, `angling`, `ice`, `slips`, `tinker` and `hoops` pass. In the browser `fishing`, `fishing-gear`, `fishing-odds`, `fishing-ice`, `stones`, `phone`, `pad`, `ui`, `sound` pass, 218 checks. New suites of mine: `angling`, `shores`, `fishing-winter`, `meetfishing`, `ice`, `fishing-ice`.

All 94 headless suites ran once on `fe3d0276`, the state that was merged at 07:36: 86 passed. Of the other eight, `benches`, `meet`, `meet-shows`, `meetfishing`, `tinker` and `wardrobe` pass since the common branch repaired them, `hoops` failed by chance. Two suites fail today, and neither is about fishing:

- `hawk`, 2 of 43: nobody jumps over parked cars.
- `stones`, 1 of 19: in the new map data one cell of the pier's edge at the hook is lake, x 2440.0 to 2440.5, z 568.5 to 569.0, right in front of the pile. Whoever takes a step ahead there swims. Either the cell gets its ground back or the pile moves by a meter.

Faults that only showed up late, all fixed and with a check of their own:

- A phone had no button for "By hand". The key worked, so every test passed.
- Whoever drilled had the right hand half a turn beside the crank. The film strip was too small to show it.
- In first person on the ice, looking back showed an empty collar.
- A boat in the slip that freezes lay with its bow against the ice (found by the tester). It now gets a place with 16 m of free way ahead.

Older checks I changed, because the behaviour changed: `fishing.sim`, `slips.sim`, `tinker.sim` and `fishing.cjs` stand at the edge now; `fishing-gear.cjs` allows 10 draw calls instead of 8 (the tackle box); `ice.sim` gives a jet ski two seconds to stop sliding.

## What is wrong or approximate (for `LOG.md`)

- No person has played this. The three skills are numbers for reaction, timing and knowledge.
- Nobody has heard the sounds. They are only measured.
- Only the slip beside Casimir and North Pond freeze. The rest of the harbor, the river and the other ponds stay open all winter. The ice comes and goes at once, on fixed dates, whatever the weather is.
- When one looks back over the shoulder in first person, the own body disappears. The shadow stays.
- On the west side of South Pond (1411, 330) the feet do not follow a fish; there is no room beside the water.
- At noon the sun makes a white disc on the water when one looks straight down. That is the water shader, not fishing.
- Smelt have no kind in the log, only a count: tonight and the best night.
- The film strips draw nothing that carries a picture. Fish appear there in one color.

## What others must know

- `card(g).show({ …, strip })` in `src/ui/card.ts`: an element as wide as the card, beside the existing `art`.
- `Act.view` may also return `'all'`: nothing of the figure is drawn, only its shadow. `inside(turned)` in `fishing/acting.ts` says `'own'` or `'all'` by the angle between view and body, `eyes(body, out)` where the eyes of a pose are. For any act in first person that sits, kneels or bends down.
- `M.LAMP` glows in the same near-white whatever color it gets. For a lantern that stays warm use `M.SIGN`, for a lit window `M.WINDOW`.
- `fishing-winter.sim.mjs` now checks that no two games, places or people share an id.
- Another derby board is a line in `BOARDS` (`derby.ts`), another open hole a line in `OPEN` (`icefield.ts`), another known place a line in `KNOWN` (`odds.ts`) and in `spotAt` (`places.ts`).
- Strips: `scene:fishcast`, `fishsit`, `fishheavy`, `fishjump`, `fishland`, `fishhand`, `fishsmall`, `fishround`, `icesit`, `icejig`, `iceperch`, `icetrout`.
- `.v2/tools/fishing/`: `pic.cjs` (pictures of any moment, `--phone`, `--side`, `--clock`), `hear.cjs`, `ingame.mjs` (made-up players in the real game), `econ.mjs`, `derby.mjs`, `tune-lure.mjs`.
