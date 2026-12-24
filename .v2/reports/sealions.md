# sealions: Party of seventeen

Branch `claude/v2-sealions`. Seventeen sea lions, one in every neighborhood but the zoo's, each with one note; a choir at the seal pool, a concert that ends early, and an eighteenth on a buoy.
Pictures: `sealions-places.jpg`, `sealions-night-snow.jpg`, `sealions-concert.jpg`, `sealions-body.jpg`.

## What it is, and where

| part | file (`src/landmarks/seventeen/`) |
| --- | --- |
| journal, telephone, news, wave, gesture, Inez and Dot | `../seventeen.ts` |
| **the table: place, note, look, where one stands, the way home** | `plan.ts` |
| the seventeen scenes with their things and jokes | `scenes.ts` |
| what they share: bark, hello, answer, gallop, gone | `outing.ts`, `lion.ts` |
| rocks, brass numbers, slate, song, concert | `choir.ts` |
| the buoy and the eighteenth | `buoy.ts` |
| skin, bark and snore, gesture "Ork" | `body.ts`, `voice.ts`, `gesture.ts` |
| bones: 15 postures, gallop, steps on the spot, bark | `src/anim/sealion.ts` |

- **Finding.** A bark every six to nine seconds, heard up to 95 m away and from its own side in stereo. The journal (Finds) lists who is out. For a neighborhood where the player has been it adds what somebody told the zoo on the phone ("The church with the angels, on Hermitage. Please count them."). Inez passes on one call each time one talks to her.
- **Hello** by key, by wave, or C from a vehicle. It looks, says its note, gets down in its own way and gallops round a corner. 25 XP. It is home the moment it is greeted, also if one leaves.
- **Home.** They bark through the song with a rest for everybody who is out. With all seventeen they wait for an audience: "Listen", 28 seconds, a waltz under it, and they stop before the second half of "peanut" and look at the lake. 300 XP and the gesture. Real ones answer it.
- **The eighteenth.** After the concert, at night, an F every 17 seconds from the lake, and a green light. By boat one says hello. It says its note, the shore sings, and it has the last word. From then on one hears it answer at the pool.

## Decisions, and where I left the brief

- **3, Wrigleyville:** a pitcher always stands on the mound. The sea lion takes a lead off first base and scrambles back.
- **15, Gold Coast:** the pool of the map is on the garage, 5 m above the sidewalk, not at 58 m. From below one sees it look over the edge beside a parasol; from the roof it lies on its mattress and really takes the elevator.
- **9, Bucktown:** between two angels on a gable, 25 m from where one stands.
- **45 m was too little.** A neighborhood is about a square kilometer. Hence 95 m, stereo and the telephone, which the brief does not have.
- **Not lined up by size** for the concert: their places are the brass numbers, in the order of the song. Big ones are low, small ones high.
- **The eighteenth sings with the shore.** In the brief seventeen bark back once. Here they sing the whole line and it puts the missing note at the end.
- **The story of 1889 is not confirmed.** The brief calls it true. I found only a community wiki, with two sea lions in the 1890s and a restaurant on Clark Street, and nothing on the zoo's own page about a year, eighteen, or the lake. Inez tells it as a story. The library book "due in 1889" is a joke and stays.
- The harbor seals swim a shorter round, because the rocks of the choir lie along the north rim.

## How it was tested

NUMBERS

## What is wrong or approximate (for `LOG.md`)

- Nobody has listened to it. Pitch was measured on the rendered sound (every note within 5 hundredths of a semitone, two read an octave low because of the chest tone), loudness and clipping too. Whether a bark is funny has to be heard.
- Nothing was tried on a real phone.
- Upright on a phone the choir is small: it has to fit the width.
- Cars stop for a sea lion on its way as they do for people on a crossing. Tried with a probe on Clark Street, there is no suite for it.
- Arms stretch by up to three quarters when the chest is high; one does not see it unless one looks for it.
- The buoy itself appears only where the lake is loaded in detail, on a phone about 260 m away. Its light is always there.
- The pool of Hamlin Park is flat on the map: in winter the sea lion sits on it, not in an empty deep end.
- The violin shop, the menu, the book drop, the wind tunnel, the H on the hospital's pad and the elevator are made up or placed by eye.

## What others must know

- If a street or house changes near one of them: move its line in `plan.ts`, then `node .v2/tools/go.mjs .v2/tools/ways.mjs <number>` proposes a way round the next corner. The suite `seventeen` says whether it holds.
- `IN_THE_WAY` in `street/walkers.ts`: strollers go round whatever is in it, and cars stop for what moves.
- `HELD` in `musicbox/show.ts`: seats that somebody keeps.
- `.v2/tools/lions.cjs` (pictures of all places), `lions-film.cjs` (strips in the game), `lions-hear.cjs` (sound files), `tests/tools/sealions.mjs` (strips without a browser).
