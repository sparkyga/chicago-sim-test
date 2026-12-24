# Builder "records": Day jobs

**Owner's wish, in our words:** a soundtrack in the manner of Minecraft; more fun things to do, spread across the map, like the treasure hunt but easier.

Eight records of the soundtrack are out in the city, and each has found other work: as a bird table, a chimney lid, a patch on the street. Whoever brings a job somebody else to do it may take the record, and from then on that song belongs to the player. Start after `.v2/briefs/w3-kit.md` and when the first songs with `disc: true` are in the common branch.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `src/game/soundtrack.ts` (`discs`, `unlock`, `found`), `src/core/music.ts`, `music/README.md`, `src/landmarks/neighbors.ts` and its files, `src/landmarks/animals/`, `src/landmarks/street/life.ts`.

## The shop

614 W Belmont, Northalsted: a small record shop, front on the north sidewalk at (405, -2236). Window, a wooden loudspeaker over the door, one lamp. In the window eight empty stands and a card: "WANTED: my old records. Some of them have found other work." Maxine at the counter behind glass: "I lent them out for one evening. In 1986."
The loudspeaker plays what has come back, one song after the other, quietly, to be heard for 30 m; before the first one it only crackles. Each record stands in the window with its sleeve once it is found (nobody has to carry it there).
Quest pin at the shop; the eight have no pins. The journal says for each what its job is, not where: "One holds up a table." A rainbow glint on black vinyl every five seconds, from 20 m.

## The eight

| | job | place | how it comes free |
| --- | --- | --- | --- |
| 1 | bird table | the bird sanctuary near Addison, on a stump by the path (842, -3216), 15 m from Lorna, Lakeview East | Twelve sparrows eat seeds off it. Stand still for ten seconds within 3 m: they come nearer, one sits on your head. When the seeds are gone they leave, and the record is clean. In the grooves a last seed: tick. Lorna: "They like the B side." |
| 2 | table leg | the one café table on Division (-1930, 1876), East Village | It lies under the short leg. "Eleven years this table has been straight," says the man with the cup. "Hold the table" (keep the ball of the cup level with left and right for six seconds) while he folds a parking ticket. "That will do until spring." |
| 3 | patch in the street | Roscoe west of Hoyne, in the westbound lane (-2608, -2574), Roscoe Village | It fits the pothole exactly; every car says *tock*. Take it between two cars. The next one says *TOCK*, and a hubcap rolls off, past you, round in a circle, and lies down. Take that, too. |
| 4 | chimney lid | flat factory roof on Goose Island (-298, 1535), roof y 16.3; iron ladder at the west side | Each puff lifts it: tack, tack. Take it at the top of a puff. From then on the chimney blows smoke rings, slowly and proudly, for good, to be seen from the river. |
| 5 | frisbee | the dog run on Sheffield (-284.7, -1169.7), Sheffield & DePaul | A brown dog called Juno has it. She drops it at your feet and backs off. Throw it (hold Space). The third time she brings a real frisbee from behind a tree and keeps the record's place for that. |
| 6 | raft | the Lily Pool (1333, -512), Lincoln Park | A turtle lies on it in the sun, turning slowly, once in 33⅓ seconds if one counts. Sit down at the edge and wait; after 20 s it stretches, looks at you, and gets off. The record drifts to your feet. In winter a mallard on the ice, who simply stands up. |
| 7 | cymbal | bucket drummer, Clark and Division (1530, 1772), Old Town | Three buckets and a record on a stick. *Pock pock tsk.* Dez: "I would trade it for something with more ring." The hubcap from the pothole. He tries it. It is very good. Twelve seconds of solo. "That is an F sharp. Have you got any more potholes?" |
| 8 | the clock | the shop itself | After the seventh Maxine counts. "Seven. There were eight." Then you both look at the wall behind her. The clock is a record with hands. "I have looked at that every ten minutes since 1986." She takes it down. "What time is it?" "Three songs past four." |

**Taking one.** The figure picks it up, blows off the dust, tilts it to the light. The label is read: title, "33⅓". `soundtrack.unlock(id)` starts it, unless music is off; then the notice says "It is in the journal, under Music."
**Which songs.** The eight with `disc: true`. If there are fewer, choose calm ones that nobody has heard in the first hour and agree with the music lead: 1 a morning song, 2 something for dusk, 3 rain, 4 river and industry, 5 a light groove, 6 the calmest, 7 the one with a beat, 8 a late one. Songs with `disc` never play by chance before they are found.

**Controls.** E for everything; Space to throw, left and right to balance. Buttons on phones.

## Journal

`{ id: 'records', name: 'Day jobs', xp: 150, x: 405, z: -2234, look: [405, -2238], what: "Maxine's records have found other work. Bring them back.", count: '3 of 8' }`, 25 XP each (`counts['record:4']`), steps as a list of the jobs that are left. All eight: a tee with a blank label on it, and the shop's loudspeaker takes requests: "Play …" with any song one has.
News: ad "WANTED: my old records. All is forgiven. 614 W Belmont." head "CHIMNEY TAKES UP SMOKE RINGS."

## To build

- The record as an object: 30 cm, grooves whose highlight turns with the view (a small normal trick in canvas and gloss is enough), label, slightly warped; sleeve pictures, eight, drawn by code, each in two colors.
- The shop front in a mapped wall (`FRONTS` style of the exteriors kit): window with depth, eight stands, Maxine inside with four poses, the clock from the first day (that it is a record must be seen only when one knows).
- Eight small scenes that go on without the player: sparrows that come and go, a man who drinks, cars that say tock (from `street`, their real wheels), puffs, a dog, a turtle that turns, a drummer with a pattern of 16 beats who changes it after the trade.
- After each one the new worker does the job: seeds on a plate, the ticket, a real patch, no lid, the frisbee, a lily pad, the hubcap, a wristwatch on a nail.

## Traps

- Sound of the shop and the soundtrack: `duck` the soundtrack within 30 m, or let it be the soundtrack itself with a small-speaker filter.
- No. 3 in traffic: cars brake for the player (they do), and one cannot be pushed under a car while bending down.
- No. 7 needs no. 3: if one comes first, he says what he would like; that is all.
- A dog's throw behind a fence: bring it back.
- No. 4 by jetpack or ladder; nobody can fall into the chimney.

## Prove it

- Headless: all orders; leave in the middle of each; winter and summer; no music, no sound, music off; two sessions; old save; every worker does its job for ten minutes without the player.
- `animals`, `street`, `sound`, `neighbors`, `lawn` still pass.
- Pictures of all eight from where one first sees the glint, by day, at night, in snow; the window with 0, 3 and 8; phone both ways. Strips: pothole and hubcap, dog, smoke ring, drummer.
- Each place at most 8,000 triangles and 5 draw calls.

Order: record and shop, 3 and 7, 4, 6, 1, 5, 2, 8. Leave out 2 first, then say "seven" everywhere.
