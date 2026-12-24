# Music, part 1: composers can start

Branch `claude/v2-music`. Read `music/README.md` first (score, render, check, what fits), then `music/tracks/first-light.py` and `late-train.py`. One track is three files of its own, so composers never meet in one file:
`music/tracks/<id>.py`, `public/music/<id>.mp3`, `src/core/songs/<id>.json`. The player collects the JSON files by itself; no list has to be edited.

```bash
. .v2/setup; cd "$V2/.."; slot cpu .venv/bin/python music/render.py <id>     # 40 to 70 s; picture in music/out/<id>.png
```

## Rules for composers
- Do not change `music/studio/*` instruments that exist: every track depends on them. New instruments and effects go to the end of their file; say so in your report. Bugs: tell the lead, who tells me.
- `music/render.py <id>` must end without `ERROR`. At least three rounds a track with the picture in view. An excuse needs a reason in the score.
- At most 3 MB a track on average (2:00 to 3:30 at the quality that is set). 24 tracks must stay under 70 MB.
- Take ids that nobody has. Mine are first-light, late-train, side-street, long-shadows, a rain, a snow and a water track, and a race track `full-ahead`.

## Three sets of moods that are free
Titles and keys are yours; no two of a set should share a lead instrument, a key and a metre.

| Set | Tracks |
| --- | --- |
| A, weather and night | fog on the lake (bowls, soft horn; `sky="fog"`); storm (low cello, toms far away, tension without drums); heat (wurli, very slow, tape that sways); deep night in the streets (choir, organ breath, `hour="late"`, `after=40`); dusk in a busy street (electric piano and brushes, about 92) |
| B, places and seasons | river and industry (marimba and drones, in 5); high in the air (strings, glass, wide chords that move in thirds); winter holidays (celesta, music box, own melody and not a carol; `days="holidays"`); opening day (organ and hand percussion, light groove); autumn park (clarinet, nylon guitar, in 3) |
| C, doing things | small games (kalimba, shaker, light groove; `doing="game"`); riding fast (pulse in eighths, 108 to 112, `doing="ride"`); a second race, on water (`doing="race"`, `where="water"`); fishing, the calmest of all (`doing="fish"`); a long strange one for after an hour (`after=60`, five minutes at most) and one very rare record (`disc=True, rare=.2`) |

## How sure this is
Nobody has listened to anything. Both tracks pass every check: loudness, balance against the calm parts of the trailer's music within 5 dB an octave, no rubs, no clicks, tuning within a cent. The same score gave the same MP3 twice.
What numbers do not tell: whether an instrument is pleasant for three minutes. One listen by a person to these two files, before twenty more are made with the same instruments, would be worth more than any check.
