# Music: studio, player, first eight songs

Branch `claude/v2-music`. For composers: `.v2/reports/music-1.md` and `music/README.md`. For builders: "Music" in `docs/building.md`.

## What there is

- **Studio** (`music/`): 40 instruments and places in numpy, rooms, a desk that measures and sets levels, a master, checks that stop a bad file, a picture of every track, and `ear.py`, a second opinion from networks trained on what people said about music. Nothing of it runs in the game. The same score gives the same MP3, byte for byte (tried from an empty folder).
- **Eight songs**, 17 MB in all (24 will be about 50 MB). Every file passes every check.

| Song | Where and when | What happens | liking | making |
| --- | --- | --- | --- | --- |
| First Light | lake, dawn | three notes up, one that hangs, a late step down; a cello asks it in the sun | 7.2 | 7.9 |
| Side Street | houses, afternoon | nylon guitar walks, clarinet hums a tune five bars long | 7.3 | 8.2 |
| Long Shadows | park, golden hour | the trailer's tune at half speed: three notes, a line, all of it once, a cloud, forgotten again | 7.5 | 8.2 |
| Late Train | the L, night | muted guitar counts in sevens over wheels in fours, a far trumpet, a cello that falls by half steps | 7.6 | 8.1 |
| Rain Delay | rain | one E flat drips from first to last bar, the chords under it wander to E major and back | 7.4 | 7.9 |
| Lake Effect | snow | a tune that only falls over a piano that only climbs; choir and one violin in the middle | 7.1 | 7.9 |
| No Wake | on the water | in six; at anchor the bass never moves, under way it goes down step by step | 7.3 | 8.0 |
| Full Ahead | races | the trailer's band at 126, everybody from the first bar | 7.7 | 8.4 |

  For comparison, measured the same way: the trailer 7.7 and 8.4, ambient and soundtracks by people 6.8 to 7.0 and 7.3 to 7.5, the best tenth of them 7.6 and 8.2.
- **Player** (`src/core/music.ts`, `src/game/soundtrack.ts`): chooses by place, hour, weather, season, what one does, how long one plays, and chance. Music for about 44 % of the time at "Often", never one of the last eight, silences of one to five minutes, longer at night. A race cuts in, a hall with music of its own (Music Box, organ at Wrigley Field, carousel) silences it, speech and fanfares push it back, walls muffle it. Streams a song when it begins and never before.
  Settings "Music" (on, volume, how often, show title) and the page "Music" in the journal: heard songs can be played, the others say where they wait ("On the L, at night").

## Decisions
