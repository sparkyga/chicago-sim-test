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
| Front doors onto a fence without a gate, 1826 to 1846 N Lincoln Park West | Gates beside the doors, and the steps of the rules still stood under the windows of the row by Louis Sullivan | Gates at the doors, the second stairs gone | 6 blocked doors, now 0 of 32 there |

## Checks that were red by chance

| Suite | Cause | Now |
|---|---|---|
| `service` | the garbage truck, see above. Also: the check moved the player more than 70 m, which takes the truck away, so that often nothing was tested | the player steps before it where it stands, and it has to be there still |
| `free`, seed 104 | ladders on houses made by hand stand once the player is within 90 m. The check searched from farther off | the player goes there first. Green |
| `free`, seeds 303763, 771, 222, 51234 | the gaps and the vehicles above | green, and the places are in the suite for good: three gaps, three roofs |
| `window` | the train waits at Belmont until the station has loaded, as it should. The check let time pass without letting anything load, so the train stood there and the friend was not called. No fault in play | it waits for the station. 34 of 34 arrivals, two whole runs green |
| `bystanders` | people who went to a door, a bus or back to the sidewalk lost a frame on the way, companions turned corners sideways, somebody at a light was turned two ways at once. The line about the siren counted six people | they keep walking, and go round before they go on. Dead stops 0.8 a minute before, 0.1 now (limit 1); looking elsewhere up to 3.3 %, now 0.8 to 2.2 % (limit 3). The siren is counted until 16 people were there. 13 seeds green with the last version, limits as they were |
| `street` | a post can be put up where somebody stands, when a block or a place by hand arrives; only those who walked went round it | whoever stands steps out of it. 12 of 12 stayed in it, now 0 |
| `green` | not chance: the fence on Lincoln Park West | see above |
| `traffic` | could not be made to happen: no two vehicles touched in 180 minutes at ten corners, nor in twelve seeds | left as it is |

## No fault

- Routes through the tunnels for walkers: all twelve are used, on foot and by bicycle. `Router.now` without `load()` knows nothing of them; a test has to load the survey.
- The bus stops at Division Street are left out on purpose, the stairs of the tunnel are there.
- Balls in the tunnels: the only ones are on the beach.

## Left

- People go through ten of the twelve tunnels. The one at Oak Street has no corner of the walking network near its south mouth, nor have two at Clybourn a second one.
- A real Safari, Firefox or phone was not at hand here.
