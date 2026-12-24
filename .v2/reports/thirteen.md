# thirteen: Thirteen

Branch `claude/v2-thirteen`, built on `g.hold` of the switches. At night the clock tower by the golf course strikes once too often, and the city stands still except the player. Pictures: `thirteen-geese.jpg`, `thirteen-winder.jpg`, `thirteen-seasons.jpg`.

## What it is, and where

| part | file (`src/landmarks/thirteen/`) |
| --- | --- |
| journal, news, strokes, stages, prompts, side rails | `../thirteen.ts` |
| places and numbers | `plan.ts` |
| bell, glass, slow honk, winding, door | `sound.ts` |
| what hangs in the air and rings | `hang.ts` |
| eighteen geese, the gull, the key, the stairs | `flock.ts` |
| Ansel with five movements | `ansel.ts` |
| the doorway of the tower and what one sees in it | `door.ts`, called from `exteriors/fieldhouses.ts` |
| the gesture "Hold it" | `minute.ts`, `still.ts` |

One sits down on one of the two benches after dark, or stands within 100 m at midnight. Thirteen strokes, 2.2 s apart. From the eleventh on geese take off behind one's back. Then nothing moves. Ansel comes out of the tower and wants his key, which a gull has in its beak. One walks up over the backs of the geese, takes the key, brings it back, he winds, one sits down, and it goes on: the geese fly over the bench, stop in front of the tower, turn round and look.

## Decisions

- **The benches look at the tower, not over the lawn** as the brief says. Kept: one sees the door open and the light fall out, and the geese are what one finds behind oneself.
- So the geese do not turn round where they hung, which nobody on the bench would have seen. They fly on over the bench and turn in the air in front of it.
- The view of somebody who sits there and does not look around turns by itself to the door, and at the end to the geese. Any movement of the mouse or thumb stops that.
- The walk is a slope of 22 degrees through the middle of the backs, and the feet find the backs. The rails give way after 0.4 s of real pushing sideways (more than 0.62 of the speed). At the jump and at the last back walking on is held as well.
- Nothing falls on a clear night: frost in winter, leaves from late September to late November, cottonwood fluff in May and June, and **fireflies in July and August**, which are not in the brief.
- **The clocks of the world** (street sign, tower, opening hours, trains by the timetable) go by `present()` in `core/clock.ts`: after a hold they go on where they stopped and run a quarter faster until they have caught up.
- The bell of the hour has its own reach, 400 m. After the quest the tower is one minute slow for good.
- Whoever has done it can do it again after 12 minutes. The gesture rests for 10 minutes by the clock of the device, also across a reload.
- Eighteen geese against "at most 14 people and animals": the brief wants both. They cost 9,100 triangles and 4 draw calls together with gull, key and Ansel.

## Changed outside its own folder

- `benches.ts`: offers a seat while the world stands (`always`).
- `people.ts`: `people.clocked`, a clock of its own for a crowd. `fowl.ts`: `wingAt` is public. `atmosphere.ts`: `falling` gives the seeds of the drops.
- `emotes.ts`, `game.ts`: `wait` of a gesture, shown on the wheel. `ambience.ts`: `onBell`. `clock.ts` of the exteriors: minutes a clock is slow.

## Tested

RESULTS

## Wrong or approximate (for `LOG.md`)

- The room behind the door is painted. The wall of the house is 10 cm behind the leaf. Seen from the side within two metres it is flat, and Ansel walks out of the picture.
- Somebody who stands still between two backs has bent knees, because the slope is up to 29 cm below the back there.
- The light of the door is a soft box, not a beam: it has the same strength at Ansel's feet as at the door.
- All flakes are the same size, so the pitch goes by how fast they fell, not by size.
- A flake that rang is missing 18 m further on as well, because the drops repeat. I have not seen it.
- Sound was only checked by numbers and by the code. Nobody has listened to bell, glass and slow honk.
- Not tried on a real phone.

## For the lead

- **The floor of the concourse at Wrigley Field is missing** near (-480, -3040): one looks at the sky below one's feet. It is the same on the common branch without this one.
