# Second tester: the browser suites from m to z

24 December, 13:30 to 16:20 UTC. Round 1 on 66d6f6f8, round 2 on the common branch of about 15:05, round 3 (18 suites) on 6b82c65c. All with the software renderer, two or three suites at once.

Round 1: 43 of 56 suites passed at once. Of the 13 others 6 failed on something real or outdated, 6 only because the machine was busy or out of memory, 1 is open. Round 2 (22 suites: those that had failed, except `street`, and those near what was merged): all pass, `map` after one more repair. Round 3: 18 of 18.

## Mended in the game

- **Lakefront sprint** (`rides`). The rebuilt seats of the Chess Pavilion stand across the trail and stopped every bike, so the sprint could not be won. Route and paving go around them, Walt sits 1 m farther out. 91.7 s with Shift, 142.8 s without; the limit is 120.
- **Trains drove through each other** (`trains-way`). Brown and Red Line north of Belmont, 4 s in every 150: the offsets of the timetable did not fit the corrected tracks. New offsets with 6 s to spare. The new headless suite `crossing` names the offsets at which they would meet.
- **Stations** (`trains`). At Sheridan a door stood 18 to 19 cm from the platform, on the curve: the train stops 7 m farther along, 12 cm now. At Diversey a door reached 1 mm into the platform. Whoever comes to a station by the map looks at its entrance from where they really stand; at Addison it was 20 degrees off.
- **The big map** (`map`). It learned its size only with its first picture; on a slow machine a click before that went more than a kilometre away. And the longer legend lay on the source of the map on upright phones and in narrow windows.
- **Draw calls.** One for the shade under all cars instead of two, none under a bus too far away to have one.

## Brought up to date

- `photo` waited 150 ms after a click whose timer came after 341 ms on a busy machine. It waits for the button now.
- `trains` knows that one lands beside the bus shelter at Addison, and walks up from there and from the door.
- `map` also checks that the map knows its size from the first moment.

## Open

- `street`, 19 of 20: traffic and people take 14 draw calls, 12 are allowed. With a bicycle close by: cars 4, bicycle 3, shade 1, people 6. If the simple figures threw the shadow of the near ones, as the simple cars do, every crowd would save 2 calls; shadows would change everywhere, so I left it. The limit is as it was.

## For whoever runs the suites

- Pages reach 3 to 4 GB in the long suites. That is no leak: after a collection the script memory was 60, 63 and 66 MB after three rounds through four places, with the same number of shapes and textures. On 14 GB two heavy suites at once are safe. With three, the system kills one, and the suite says "Target crashed".
- `range` and `zero` measure time. Under a load of 15 they fail, alone they pass.
