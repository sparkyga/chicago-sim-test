# Records: Day jobs

Branch `claude/v2-records`. A record shop on Belmont, eight records that found other work, and the song Side B at the end. All eight scenes are in; none was left out.
Pictures: `records-eight.jpg` (each place by day, at night, in snow), `records-ending.jpg`, `records-scenes.jpg`, `records-phone.jpg`.

## What there is

- **The shop** (`src/landmarks/records/shop.ts`): a one-story storefront built onto the front of the mapped house at 614 W Belmont, seven feet deep, as many streets here have them. There is room for the records and for one person, so the door says FULL, OCCUPANCY: 1. Eight stands in the window, Maxine behind the glass,
  a wooden loudspeaker over the door. What has come back stands in the window with its sleeve and is played by the loudspeaker, small and quiet, to be heard for 30 m; before the first one it only crackles.
- **Taking one** (`take.ts`) is the same everywhere: both hands, the dust is blown off, it is tilted to the light, one reads the label, and the song begins with that. About six seconds, E ends it earlier. It counts from the moment the hands are on it.
- **The eight**

| | What happens | Who does the job afterwards |
| --- | --- | --- |
| Above Freezing | sparrows eat off it. Stand still for ten seconds; one sits down on your head | a flat stone |
| Whose Turn Is It | the café table on Division. Hold it with left and right while Nils folds something; there is a meatball on it | a parking ticket |
| Four Right Turns | the pothole on Roscoe. Every right wheel says tock. Without it the next one says TOCK and loses a hubcap | a patch, by the next visit |
| One Sailboat | the lid of a chimney on Goose Island, up a ladder. It only comes off while a puff lifts it | nobody: smoke rings, for good |
| Home Opener | Juno the dog has it. Throw it three times | a real frisbee, which she had all along. She goes on playing |
| Nothing Biting | a turtle turns on it, once in 33⅓ seconds. Sit down and wait. While the pond is frozen a mallard sits on it | a lily pad |
| Bucket Brigade | Dez has it on a stick for a cymbal and would trade it for something with more ring: the hubcap. Twelve seconds of solo | the hubcap, in F sharp |
| Side B | Maxine counts seven. There were eight. Then both look at the clock | a wristwatch on the nail |

- **The ending**: she takes the clock down, holds it to the glass, puts it on. The loudspeaker opens from a small box to the whole hall over the first 44 seconds, which is what the song itself does. Afterwards she takes requests: any of the eight.
- **Journal**: "Day jobs" under Quests, and a list under Finds with what each job is, not where. Maxine names the place of one more record with every visit, and the list keeps it. 25 XP each, 150 at the end, the Blank label tee, a small ad and a headline.
- **A gleam** in all colors on the nearest record every five seconds, from 22 m (`glint.ts`).

## Decisions

- **Songs.** Only Side B is kept back (`disc`). Locking seven more would have left rain, fog or the river without their only song. The other seven are songs that one hears late or only in their season, so that a record brings something new: spring in December, opening day in the fall.
- **Places.** All in one table, `spots.ts`. Five of the brief's points were moved, because they were in the oncoming lane, inside a house, on the roof of the subway stairs, behind a fence or far out in the water. After a change to the streets the hole has to lie where right wheels roll: 0.8 m to the right of the middle of the westbound lane. It moved by 30 cm with the last street data.
- **The ball in the cup** became a meatball. The restaurant at that address is Swedish.
- **Maxine's hints** are not in the brief. Seven clues without a place are a treasure hunt, and this was to be easier than that one.
- The songs table in `music/README.md` and Nearly Midnight at 23:58:43 were done by the music branch at the same time. I kept theirs and took mine out.

## For others

- `g.music.unlock(id, false)`: found, but do not play it, something in the world does. `new Deck(base, wanted, through)`: filters on the way out. `Speaker` is a loudspeaker anywhere.
- `g.animals.guests`: animals of a quest, drawn at every setting of life. `critter.also`: a posture on top of its mood.
- `plays(g, local, busy)` in `records/things.ts`: a local who acts a part and does not get the new manners.
- The speech marks over people are gone during an act with `music: 'none'`.

## Tests

@@TESTS@@

## Wrong or approximate (for `LOG.md`)

- **Nobody has heard any of it.** The loudspeaker, the buckets, the hubcap, tock and TOCK are made by numbers. In the browser suite the loudspeaker plays the right song at the right time; whether it sounds like a small wooden box I cannot say.
- The shop is invented. The house behind it is real, and has no storefront.
- The hubcap is small and rolls about nine meters. Somebody who stands behind the parked cars does not see where it lies; the gleam marks it.
- With no traffic (setting "life" off, or 26 seconds without a car) the hubcap comes rolling by itself.
- The sparrows eat at any hour, also at night and in the rain. Real ones sleep.
- In first person one cannot see the sparrow on one's own head. A line says so.
- Between the find and the next visit the pothole stays open.
- A record is drawn with its real size, 30 cm. From far away the gleam is all one sees.
