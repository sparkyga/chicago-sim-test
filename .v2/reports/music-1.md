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
- At most 2.5 MB a track on average (2:00 to 3:30 at the quality that is set). The three sets below are done: 33 tracks, 70 MB. A new one takes the place of an old one, unless the lead agrees to more.
- Take ids that nobody has. Mine are first-light, late-train, full-ahead, right-on-red, long-shadows, side-street, no-wake, rain-delay, lake-effect, porch-light, high-rise.

## Three sets of moods (all three are done, reports `composer-a.md`, `composer-b.md`, `composer-c.md`)
Titles and keys are yours; no two of a set should share a lead instrument, a key and a metre.
**Night first.** The game runs on Chicago's clock and people play in the evening: from four to midnight it is night for 61 % of the time over the year, 86 % in December. At least two tracks of every set should fit a clear night (`hour="night"`, or no hour at all).

| Set | Tracks |
| --- | --- |
| A, weather and night | fog on the lake (bowls, soft horn; `sky="fog"`); storm (low cello, toms far away, tension without drums); heat (wurli, very slow, tape that sways); deep night in the streets (choir, organ breath, `hour="late"`, `after=40`; no electric piano with guitar, Porch Light has them); dusk in a busy street (electric piano and brushes, about 92) |
| B, places and seasons | river and industry (marimba and drones, in 5); high in the air (glass and high strings, nothing low; not chords a third apart, High Rise has them); winter holidays (celesta, music box, own melody and not a carol; `days="holidays"`); opening day (organ and hand percussion, light groove); autumn park (clarinet, nylon guitar, in 3) |
| C, doing things | small games (kalimba, shaker, light groove; `doing="game"`); riding fast (pulse in eighths, 108 to 112, `doing="ride"`); a third race (`doing="race"`; there are eleven courses on the water and seven in the air, so race songs are heard more than any other. Full Ahead is house at 126, Right on Red a broken beat at 168); fishing, the calmest of all (`doing="fish"`); a long strange one for after an hour (`after=60`, five minutes at most) and one very rare record (`disc=True, rare=.2`) |

## What changed since the first version of this note
- The first two tracks were not good enough and are written again. What was wrong is now advice in the README: no figure that comes back, two parts in the same octave, noise where music should be.
- Piano, cello, strings, horn and choir were built again after measurements of real single notes; violin and the trailer's electric piano (`tines`) are new. Single notes used to stick out by up to 11 dB; now every note is evened out.
- The limits of the checks come from 77 pieces by people instead of from a guess.
- Breath noise of flute, clarinet and trumpet is as on real ones, the violin has a mute, the bass can come and go softly (`a`, `d`), `walks()` lets somebody pass from left to right, `t.into(key, from, to)` says where the key changes, `t.allow(…, "low")` allows an open low ninth.
- New checks: `doubled` (the lead's own note in another part) and `check.py <id> --at <second>` (who makes which tone at that moment).
- All ten tracks were read by a second, strict pair of eyes; what it found is in the scores and in the README.

## How sure this is
Nobody has listened to anything. Two independent things agree: every check passes, and networks that learned from people's marks give the eleven tracks 7.1 to 7.7 for liking (the trailer 7.7, the middle of ambient and soundtracks by people 6.8 to 7.0) and 7.8 to 8.4 for making (trailer 8.4, people 7.3 to 7.5).
All eleven rendered from an empty folder gave the same MP3 byte for byte. One listen by a person before more are made would still be worth more than all of this.
