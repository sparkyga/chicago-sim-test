# play: what shows once in twenty runs

Branch `claude/v2-finish-play`. Picture: `finish-play.jpg`. For each fault a scene in which it came every time was looked for first, then the cause, then the mend, then the same scene and other seeds.

## What a player meets

| Fault | Cause | Mend | Before, after |
|---|---|---|---|
| Garbage truck "stops too late" | It does not. 576 people were put 3.2 m before it, in curves too: it stopped before all of them. The check was red because the truck touched something. Its way through an alley was tried at single points, so poles and thin corners of walls were not seen: it drove through them | The whole body is tried against everything (`CollisionWorld.within`), every half metre | 21 of 361 ways at random places touched something, now 0 of 150; finding a way costs a third less time. 34 seeds of the alley part of `service` and two of the whole suite green |
| Gaps between roofs, 3436 N Hamilton, -266,-3810, and the slot at -2326,2395 | A slot wide enough to fall into, too narrow for a ladder and closed at the ends | `player/slot.ts`: whoever pushes there for a second and gets nowhere is back at the edge, or at the nearest place with room. Rooms, yards and passages that lead on do not count | At the three places 19 of 120 falls got stuck, now 0 of 120. Of 3,200 narrow places that do lead to the street none is taken for a slot. The one at -2326,2395 lies 60 m beyond the border, where nobody gets |
| Vehicles one cannot move any more (hover, moped, bus) | Whoever drove off a roof sank through its edge while the tail was still over it, and stood in the wall. From there the vehicle was put back to the same bad spot in every step | The edge carries the tail until it is past it. The way back is tried once. On the way to a free place nobody sinks into a gap. If there is no room far and wide (a bus in a back yard), it comes again within 45 m | A bus off the roof at 580,-2523 stood for good every time, now never. 23 of 109 drives at 610,-2498 went deep into a wall, now 2 of 102, and those get out. In the last three rounds none of 787 drives into something ended for good; before, 8 of 617 did |
| People jump onto a bench at a station | When the benches of a station came, some of those waiting were put on them although one saw it | Only where nobody looks. Some of the others walk there and sit down | 14 jumps in view at 48 arrivals, now 1 at 78 |
| Buses dark inside | The light in them was turned down at night, and from 50 m on the windows were only glass | Lamps along the ceiling, lit from afar too | see the picture |
| Traffic and the road tunnel at Oak Street | The network leaves tunnels out | `pipeline/build_oakramp.py` adds the ramp to `streets.bin`, with its heights, from the light at Oak Street onto the Drive. In `build.sh`, after `build_streets` | 38 cars went through in 13 minutes: none touched anything, none left the road or stopped dead, all got onto the Drive |
| The road behind a plow | Nothing was drawn | `street/plowed.ts`: a cleared lane that snow closes again in three minutes. One draw call, only while a plow drives | see the picture. Side streets stay unplowed, as in the city, where the main streets come first |
| Snow banks across crossings | They ended only at painted crosswalks | They end at every corner | |
| Nobody in the tunnels for walkers | The walking network ends at their mouths | `Net.load` lays the ways through between its corners; the router leaves them out, it has its own links | People and 18 dogs went through ten tunnels, on the floor and out of the walls. Checked in `passages` from now on |
| Front doors one cannot get out of | Hand-made fences and hedges with the gate beside the front walk, and steps of the rules left standing where a front has its own | Every front door with steps was walked out of, straight to the sidewalk (the sweep is described below). Of 17,231, 39 were blocked, 10 of them beyond the edge of the map. Gates or gaps at 14 doors, second stairs taken away where a front has its own (the row by Louis Sullivan at 1826 N Lincoln Park West had them under its windows, 3322 N Damen behind its balconies, 614 W Surf under its bay). The row by Silsbee at 2105 N Clark was mended by the builder of `lincolneast` | After the merge of 05:01 again: 23 of 16,283, 10 of them beyond the edge, 2 mended since (3322 N Damen; 614 W Surf, whose door is beside the bay now, not under it). At the other 11 the straight way is blocked, but one gets out to the side, see below |
| A foot that slides after a dive (volleyball) | The key poses pulled the left foot half a meter flat over the sand while the body came up | The toes hold, then the foot steps forward (`volley/keys.ts`) | 65 slides over 6 cm in eight minutes of play, now 23. Those left are the body sliding in the sand |

## Checks that were red by chance

| Suite | Cause | Now |
|---|---|---|
| `service` | the garbage truck, see above. Also: the check moved the player more than 70 m, which takes the truck away, so that often nothing was tested | the player steps before it where it stands, and it has to be there still |
| `free`, seed 104 | ladders on houses made by hand stand once the player is within 90 m. The check searched from farther off | the player goes there first. Green |
| `free`, seeds 303763, 771, 222, 51234 | the gaps and the vehicles above | green, and the places are in the suite for good: three gaps, three roofs |
| `window` | the train waits at Belmont until the station has loaded, as it should. The check let time pass without letting anything load, so the train stood there and the friend was not called. No fault in play | it waits for the station. 34 of 34 arrivals, two whole runs green |
| `bystanders` | people who went to a door, a bus or back to the sidewalk lost a frame on the way, companions turned corners sideways, somebody at a light was turned two ways at once. The line about the siren counted six people | they keep walking, and go round before they go on. Dead stops 0.8 a minute before, 0.1 now (limit 1); looking elsewhere up to 3.3 %, now 0.8 to 2.2 % (limit 3). The siren is counted until 16 people were there. 13 seeds green with the last version, limits as they were |
| `street` | a post can be put up where somebody stands, when a block or a place by hand arrives; only those who walked went round it | whoever stands steps out of it. 12 of 12 stayed in it, now 0 |
| `green` | not chance: the fences on Lincoln Park West | see above |
| `traffic` | none in 180 minutes at ten corners, then one after 130 minutes at Belmont and Clark alone, and that showed it: a car swings out around something in its lane while another comes, and both judge the room where they are at that moment, though the two lanes draw closer together 45 m on | the room at the narrowest place counts (`Traffic.between`). The scene stands in the suite: 6 of 16 touched, now 0, and 12 still swing out |
| `animals`, "a goose hisses … from 0.0 to 1000000000.0 m" | no goose was there. On arrival the squares round the player are filled once, in full view; afterwards somebody new may only come out of sight. Since places by hand load in files of their own they are later than the ground, the squares were passed over, and the lawn of the geese stayed empty. The same happened to a player who arrived | the arrival waits for the places by hand (`animals.ts`). Of 87 arrivals at the geese before, 11 without geese, now 0 of 9. A scene with places that come half a second late stands in the suite: before, 4 and 3 of 5 well known places empty in two runs, now none |
| `animals`, "they fly round the houses" | `Route.open` leaves a flock half the room in its first and last three seconds, because everybody finds its own way there. `Trip.thread` looked at 1.7 seconds only, and if none of its three ways was clear it took the last one, through the wall. More roofs and bays make that more frequent | it looks at the whole three seconds, tries a way closer to the others too, and takes the one with the least in it. The same 1,494 flights with both: 18 birds for 228 frames in a wall before, 13 for 65 now, none longer than 20. Those left start or land less than half a meter from a corner. The large case, 318 frames of 12,721, did not come here in 12 fresh starts, so it is not proven that this was its cause |
| `animals`, "1 flocks walked into" | the check wants two flocks at least; in 2 of 8 runs all but one sat on a ledge or were in the air | it looks for others until two were walked into, the limits as they were |

## No fault

- Routes through the tunnels for walkers: all twelve are used, on foot and by bicycle. `Router.now` without `load()` knows nothing of them; a test has to load the survey.
- The bus stops at Division Street are left out on purpose, the stairs of the tunnel are there.
- Balls in the tunnels: the only ones are on the beach.

## Left

- People go through ten of the twelve tunnels. The one at Oak Street has no corner of the walking network near its south mouth, nor have two at Clybourn a second one.
- At eleven front doors one cannot walk straight on. From each, 24 headings were tried: 5 to 14 of them reach the paving in 0.5 to 4 seconds, so nobody is shut in. Five look at another building a step away (-2799,-2287 · -2294,1991 · -1920,-1819 · -982,-3055 · -1397,-1017), 1308 W Wrightwood at a garden wall (-1046,-996), -1340,-3826 at the terrace at Irving Park, 710,-1982 and 485,-2684 at the high fences of an estate and a school, -2241,-3403 and -434,415 along a wall of their own house.
- `free` was red once elsewhere at 430.6,-1268.6, height 14.1, seed lost. It did not come again: of the 187 doubtful places within 14 m the 40 nearest were searched, with the block laid seven ways round it (280 tries), and six ways without the mend for late ladders (240). All came down by ladder. There is no gap between roofs there. The cause is not known.
- `animals`: once in five runs with the old waiting, one flock of four stayed on the ground as the player walked into it (-1471.8,1741.2). 63 other flocks, 36 of them put on that very spot, all went up. The cause is not known.
- `riding` measures milliseconds; with three suites beside it that line is red. Once in nine runs the hips rose at 8.6 m/s for one frame as one climbs back into the boat; not looked into.
- 3326 N Damen: the block of the map stands 2.4 m before the front made by hand and hides its southern half.
- A real Safari, Firefox or phone was not at hand here.

## For whoever goes on

Scenes that show a fault every time are worth more than seeds. These were made here, and the ones that matter are in the suites `free`, `traffic`, `passages`, `bystanders`, `window` and `service`. The sweep over the front doors: for every pair of prisms of style 16 that is a landing with its steps, put the player on the landing, look out, walk six seconds, and see whether the paving is reached. It takes fifteen minutes on four cores for the whole map.
