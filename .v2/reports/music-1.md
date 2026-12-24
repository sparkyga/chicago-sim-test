# Music, part 1: composers can start

Branch `claude/v2-music`. Read `music/README.md` first (score, render, check, ear, what fits), then the three scores: `first-light.py` (free, melodic), `late-train.py` (steady, layered), `full-ahead.py` (a beat).
One track is three files of its own, so composers never meet in one file: `music/tracks/<id>.py`, `public/music/<id>.mp3`, `src/core/songs/<id>.json`. The player collects the JSON files by itself; no list has to be edited.

```bash
. .v2/setup; slot cpu .venv/bin/python music/render.py <id>     # 40 to 60 s; checks, and a picture in music/out/<id>.png
.venv/bin/python music/ear.py --install                         # once, 4 GB outside the repository
.venv/bin/python music/ear.py --long music/out/<id>.mp3         # 30 s: marks for every ten seconds
```

## Rules for composers
- Do not change instruments, effects or the desk in `music/studio/`: every track depends on them and would sound different when it is rendered again. New instruments go to the end of `voices.py` or `drums.py`; say so in your report. Bugs: tell the lead, who tells me.
- `music/render.py <id>` must end without `ERROR`. At least three rounds a track with the picture in view and the ear's marks for every ten seconds. An excuse needs a reason in the score.
- At most 3 MB a track on average (2:00 to 3:30 at the quality that is set). 24 tracks must stay under 70 MB.
- Take ids that nobody has. Mine are first-light, late-train, full-ahead, long-shadows, side-street, no-wake, a rain and a snow track.

## Three sets of moods that are free
Titles and keys are yours; no two of a set should share a lead instrument, a key and a metre.

| Set | Tracks |
| --- | --- |
| A, weather and night | fog on the lake (bowls, soft horn; `sky="fog"`); storm (low cello, toms far away, tension without drums); heat (wurli, very slow, tape that sways); deep night in the streets (choir, organ breath, `hour="late"`, `after=40`); dusk in a busy street (electric piano and brushes, about 92) |
| B, places and seasons | river and industry (marimba and drones, in 5); high in the air (strings, glass, wide chords that move in thirds); winter holidays (celesta, music box, own melody and not a carol; `days="holidays"`); opening day (organ and hand percussion, light groove); autumn park (clarinet, nylon guitar, in 3) |
| C, doing things | small games (kalimba, shaker, light groove; `doing="game"`); riding fast (pulse in eighths, 108 to 112, `doing="ride"`); a second race, on land (`doing="race"`); fishing, the calmest of all (`doing="fish"`); a long strange one for after an hour (`after=60`, five minutes at most) and one very rare record (`disc=True, rare=.2`) |

## What changed since the first version of this note
- The first two tracks were not good enough and are written again. What was wrong is now advice in the README: no figure that comes back, two parts in the same octave, noise where music should be.
- Piano, cello, strings, horn and choir were built again after measurements of real single notes; violin and the trailer's electric piano (`tines`) are new. Single notes used to stick out by up to 11 dB; now every note is evened out.
- The limits of the checks come from 77 pieces by people instead of from a guess.

## How sure this is
Nobody has listened to anything. Two independent things agree: every check passes, and networks that learned from people's marks give the three tracks 6.8, 7.6 and 7.7 for liking (the trailer 7.7, the middle of ambient and soundtracks by people 6.8 to 7.0) and 7.9 to 8.4 for making (trailer 8.4, people 7.3 to 7.5).
Late Train rendered from an empty folder gave the same MP3 byte for byte. One listen by a person before twenty more are made would still be worth more than all of this.
