# Music: studio, player, eleven songs

Branch `claude/v2-music`. Composers read `.v2/reports/music-1.md` and `music/README.md`. Builders read "Music" in `docs/building.md`.

## What there is

- **Studio** (`music/`, Python): 44 instruments and drums, 8 sounds of places, rooms and effects, a desk that measures and sets levels, a master. `render.py <id>` plays a score, checks it, draws a picture and writes the MP3 for the game only if no limit is broken. `check.py` reads all scores in four seconds without playing them. `ear.py` gives a second opinion from networks that were trained on what people said about music. None of it runs in the game.
- **Eleven songs** in `public/music`, 23.5 MB in all, 2:21 to 3:13 long. Each has a score in `music/tracks/` and its places and hours in `src/core/songs/`.
- **Player** (`src/core/music.ts`, `src/game/soundtrack.ts`): chooses by place, hour, weather, season, what one does, how long one has played, and chance. Never one of the last eight, one to five minutes of only the city in between, longer at night. A race cuts in with its own song. Places with music of their own silence it (Music Box, organ at Wrigley Field, carousel). It steps back for speech and fanfares and is muffled behind walls. A song is loaded when it begins, never before; with music off nothing is loaded.
- **Settings** "Music": on, volume, how often, show title. **Journal** page "Music": songs one has heard can be played, the others say where they wait.

| Song | Where and when | What happens | liking | making |
| --- | --- | --- | --- | --- |
| First Light | lake, dawn | three notes up, one that hangs, a late step down; a cello asks it in the sun | 7.23 | 7.87 |
| Side Street | houses, afternoon | a nylon guitar walks, a clarinet hums a tune five bars long | 7.37 | 8.22 |
| Long Shadows | park, golden hour | the trailer's tune at half speed: three notes, a line, all of it once, a cloud, forgotten again | 7.51 | 8.24 |
| Porch Light | houses, night | electric piano asks, guitar answers; somebody walks past and whistles both as one tune | 7.37 | 8.15 |
| High Rise | lake and park, night | every chord is a tower of fifths, the tune sinks from floor to floor | 7.32 | 8.01 |
| Late Train | the L, night | a muted guitar counts in sevens over wheels in fours, a far trumpet, a cello that falls by half steps | 7.53 | 8.10 |
| Rain Delay | rain | one E flat drips from first to last bar while the chords under it wander to E major and back | 7.29 | 7.95 |
| Lake Effect | snow | a tune that only falls over a piano that only climbs; choir and one violin in the middle | 7.06 | 7.83 |
| No Wake | on the water | in six; at anchor the bass never moves, under way it goes down step by step | 7.37 | 7.91 |
| Full Ahead | races, on water first | the trailer's band at 126, everybody from the first bar | 7.71 | 8.35 |
| Right on Red | races | the bass goes down four steps while the tune goes up four, each time twice as fast; a complete stop, a tunnel, two speeds at once | 7.72 | 8.25 |

The marks are the ear's. Measured the same way: the trailer 7.7 and 8.4, the middle of ambient, soundtracks and classical by people 6.8 to 7.2 and 7.3 to 7.5, the best tenth of them 7.6 and 8.2. The first versions of First Light and Late Train had 6.1 and 7.1, 6.9 and 7.0; both are written again from the first bar.

Pictures: `music-late-train.jpg`, `music-high-rise.jpg` and `music-right-on-red.jpg` (notes, spectrum, loudness, balance, which bars are alike), `music-journal.jpg`.

## Decisions

- **Three songs more than asked.** Two for a clear night: the game runs on Chicago's clock, from four to midnight it is night for 61 % of the time over the year, 86 % in December, and only two of the first eight fitted that. One for races: there are eleven courses on the water and seven in the air now, and whoever tries for medals all evening would have heard the same two and a half minutes again and again.
- **The city keeps its own sounds.** Rain Delay has no rain in it and First Light no waves: the game makes them already. Only Late Train begins with twelve bars inside the train.
- **Volume by measurement.** At the usual settings a song lies at about -35 LUFS, 7 dB above one's footsteps (-42) and 12 above birds and far traffic (-47). Beside engines it comes up by 3 dB. In a race music and vehicle are equally loud, recorded side by side for twelve seconds: -27.9 LUFS each for the boat in "First laps", -28.0 for the music and -28.3 for the seaplane in "Pylon laps".
- **If nothing that fits is left**, the place is forgiven first, then fair weather, never the hour. After four more minutes the song from longest ago may come again. Without these rules rain would fall silent after one song.
- **Off means off**, also for a song picked by hand. Whoever has a device that saves data gets only songs they pick.
- **No radio in the vehicles.** Three stations need about four songs each that fit them. Eleven songs in all are too few. It can come after the composers.
- **No song is a record (`disc`) yet.** Eight records out of eleven songs would leave three. See the end.
- **The ear stays outside the repository** (4 GB, `ear.py --install`). It compares versions; it stops nothing. What stops a file are limits taken from 77 pieces by people, measured and not kept.

## How it was tested

- All 48 headless suites pass on the merged state (common branch at 8027a30), `music` with 46 checks of its own: a simulated day in many places (music 44 % of the time at "Often", 26 % "Now and then", 96 % "Always"), six hours in one place without running dry, half an hour of races, a real race from the flight over the start through a restart to the result card, halls, records, offline, Stop, Next, volume through zero.
- Browser suites, all passed: `music` 15 and 3 (a song really sounds, ducks, fades, pauses with the page hidden, nothing is loaded when music is off), `races` 26, `jobs` 15, `sound` 8, `start` 15, `ui` 25, `golf` 12, `range` 10, `lawn` 13, `murmur` 7, `wrigley` 23.
- `tsc` and the seven data tests pass. Every song passes every check of the studio. Every song rendered from an empty folder gave the same file byte for byte (about half a minute a song).
- Two critics read along. One read the scores like a teacher of composition, in three rounds; what it found is corrected in the scores. In one point I did not follow: the fast version of the tune in Right on Red stays in even steps, because the exact halving stumbles. One read the player and found twelve faults; each is mended and has a check.

## Wrong or approximate (for LOG.md)

- **Nobody has listened to anything.** The music was judged by its scores, by measurement and by networks.
- The instruments are computed. Weakest: a horn alone sounds a little like an organ, the choir on "oo" is nearly a pad.
- Few songs for some moments. By day fog, the boat, the L, high in the air and fishing have two, houses and busy streets three; whoever stays there hears the first one again after twenty to thirty minutes. Races have two that take turns.
- Tested only in Chromium. Safari, iPhone and Firefox are written by the book and not tried: whether the first touch frees both players on an iPhone, and that other apps' music plays on.
- On the loudspeaker of a phone the songs lose 2.5 to 5.3 LU, mostly bass. The trailer loses 5.0.
- "The first snow" is any snow in November and December. Streets count as busy by a list of names.

## What others must know

- An act names its moment with `music: 'fish' | 'game' | 'race' | 'ride' | 'walk' | 'none'`; `game` in an act is enough for a small game. What is not an act pushes a question to `g.music.ask`.
- A place with music of its own calls `audio.own()` every frame. `g.music.deck.duck?.(seconds)` only makes it step back.
- Records: `g.music.discs`, `g.music.unlock(id)`. A song becomes a record with `disc=True` in its score, and then never plays by chance before it is found.
- `tests/browser/lib.cjs` no longer reports the ended download of a song as a failed request. A stopped song ends its download on purpose. Everything else is reported as before.
- Files of others that I changed: `wrigley/game/crowd.ts` (the organ), `jobs/{run,buoys,rings,sprint}.ts`, `lawn/{golf,range}.ts` and `seaplanes/{sortie,stunts}.ts` (one word each for the kind of moment: the minute of tricks gets the songs with a beat), `ui/style.css` (the title), `ui/options.ts` (credits), `docs/building.md`, `README.md`.
- Two checks of others hang on chance under load. `street` ("feet are on the ground") failed once in the last three full runs and passed four times alone, `animals` (the flocks) failed once and passed since.

## What the lead should decide

1. **Let a person listen before the next fifteen songs are made**: Porch Light, Late Train and Side Street, about eight minutes. A change to an instrument reaches every song that uses it, but each of them then has to be rendered, checked and balanced again. That is cheap now and expensive with thirty songs.
2. **Records.** The job "Day jobs" needs eight songs with `disc`. Let the composers mark eight of theirs and start that job after them.
3. Composers: the three sets in `music-1.md`. Most missing are houses and busy streets by day, clear nights, fog, fishing and the L by day.
