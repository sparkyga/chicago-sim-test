# Music: studio, player, songs

Branch `claude/v2-music`. Composers read `.v2/reports/music-1.md` and `music/README.md`. Builders read "Music" in `docs/building.md`.
On this branch are all 33 songs, 70 MB: eleven of mine (below), seven of composer A, seven of B, eight of C (their reports: `composer-a.md`, `composer-b.md`, `composer-c.md`).

## What there is

- **Studio** (`music/`, Python): 44 instruments and drums, 8 sounds of places, rooms and effects, a desk that measures and sets levels, a master. `render.py <id>` plays a score, checks it, draws a picture and writes the MP3 for the game only if no limit is broken. `check.py` reads all scores in a few seconds without playing them. `ear.py` gives a second opinion from networks that were trained on what people said about music. None of it runs in the game.
- **Eleven songs of mine** in `public/music`, 23.5 MB, 2:21 to 3:13 long. Each has a score in `music/tracks/` and its places and hours in `src/core/songs/`.
- **Player** (`src/core/music.ts`, `src/game/soundtrack.ts`): chooses by place, hour, weather, season, what one does, how long one has played, and chance. Never one of the last eight, one to five minutes of only the city in between, longer at night. A race cuts in with its own song. Places with music of their own silence it (Music Box, organ at Wrigley Field, carousel). It steps back for speech and fanfares and is muffled behind walls. A song is loaded when it begins, never before; with music off nothing is loaded.
- **Settings** "Music": on, volume, how often, show title. **Journal** page "Music": songs one has heard can be played, the others say where they wait.

| Song | Where and when | What happens | liking | making |
| --- | --- | --- | --- | --- |
| First Light | lake, dawn | a question: two short notes that fall, a leap, one that hangs, a late step down; a cello asks it in the sun | 7.20 | 7.86 |
| Side Street | houses, afternoon | a nylon guitar walks, a clarinet hums a tune five bars long | 7.37 | 8.22 |
| Long Shadows | park, golden hour | a tune one knew from somewhere, at half speed: three notes, a line, all of it once, a cloud, forgotten again | 7.54 | 8.24 |
| Porch Light | houses, night | electric piano asks, guitar answers; somebody walks past and whistles both as one tune | 7.37 | 8.15 |
| High Rise | lake and park, night | every chord is a tower of fifths, the tune sinks from floor to floor | 7.32 | 8.01 |
| Late Train | the L, night | a muted guitar counts in sevens over wheels in fours, a far trumpet, a cello that falls by half steps | 7.53 | 8.10 |
| Rain Delay | rain | one E flat drips from first to last bar while the chords under it wander to E major and back | 7.30 | 7.96 |
| Lake Effect | snow | a tune that only falls over a piano that only climbs; choir and one violin in the middle | 7.08 | 7.86 |
| No Wake | on the water | in six; at anchor the bass never moves, under way it goes down step by step | 7.37 | 7.90 |
| Full Ahead | races, on water first | the trailer's band at 126, everybody from the first bar | 7.70 | 8.34 |
| Right on Red | races | the bass goes down four steps while the tune goes up four, each time twice as fast; a complete stop, a tunnel, two speeds at once | 7.72 | 8.24 |

The marks are the ear's. Measured the same way: the trailer 7.7 and 8.4, the middle of ambient, soundtracks and classical by people 6.8 to 7.2 and 7.3 to 7.5, the best tenth of them 7.6 and 8.2. The first versions of First Light and Late Train had 6.1 and 7.1, 6.9 and 7.0; both are written again from the first bar.

Pictures: `music-late-train.jpg`, `music-high-rise.jpg` and `music-right-on-red.jpg` (notes, spectrum, loudness, balance, which bars are alike), `music-journal.jpg`.

## Decisions

- **Three songs more than asked.** Two for a clear night: the game runs on Chicago's clock, from four to midnight it is night for 61 % of the time over the year, 86 % in December, and only two of the first eight fitted that. One for races: there are eleven courses on the water and seven in the air now, and whoever tries for medals all evening would have heard the same two and a half minutes again and again.
- **The city keeps its own sounds.** Rain Delay has no rain in it and First Light no waves: the game makes them already. Only Late Train begins with twelve bars inside the train.
- **Volume by measurement.** At the usual settings a song lies at about -35 LUFS, 7 dB above one's footsteps (-42) and 12 above birds and far traffic (-47). Beside engines it comes up by 3 dB. In a race music and vehicle are equally loud, recorded side by side for twelve seconds: -27.9 LUFS each for the boat in "First laps", -28.0 for the music and -28.3 for the seaplane in "Pylon laps".
- **If nothing that fits is left**, the place is forgiven first, then fair weather, never the hour. After four more minutes the song from longest ago may come again. Without these rules a rainy day would fall silent after one or two songs.
- **Off means off**, also for a song picked by hand. Whoever has a device that saves data gets only songs they pick.
- **A song for one kind of weather comes first while that weather lasts**: it counts three times. Otherwise songs that name a place, an hour and a season had pushed Rain Delay aside.
- **Midnight.** On December 24 and 31 Nearly Midnight begins at 23:58:43 if music is on and the game shows the real night. Its five church clocks then meet at midnight. Nobody else begins a song in the five minutes before; a race or a song picked by hand is left alone. The idea is composer B's.
- **No radio in the vehicles.** It would take songs of its own, about four for each of three stations, and there is no room left for them (see size).
- **One song is kept back as a record (`disc`)**: Side B, the last one of the job "Day jobs". The other seven records of that job are songs that also come by themselves, so nobody misses them who does not search.
- **The ear stays outside the repository** (4 GB, `ear.py --install`). It compares versions; it stops nothing. What stops a file are limits taken from 77 pieces by people, measured and not kept.
- **Size.** 33 songs, 70 MB, as the brief asks. The job "tunes" wrote twelve of them with MP3 quality 6 instead of 5 (`t.quality = 6` in the score), about an eighth smaller; the ear hears no difference. The check stops at 72 MB for all, at 2.5 MB a song on average and at 3.6 for the largest.

## How it was tested

- **On the state that is handed in** (common branch at bc5ad064): `tsc`, data tests 15 of 15, all 33 scores without an error, headless `music` 49 of 49 and `records` 20 of 20, in the browser `music` 15 and 3, `sound` 8, `start` 15, `races` 26. What follows was run on the states before it; since then only songs, their tests and the reports changed here.
- `music`, headless, 49 of 49 checks: a simulated day in many places (music 44 % of the time at "Often", 26 % "Now and then", 96 % "Always"), six hours in one place without running dry, half an hour of races, a real race from the flight over the start through a restart to the result card, midnight on December 24, halls, records, offline, Stop, Next, volume through zero.
- `music`, in the browser, 15 and 3: a song really sounds, ducks, fades, pauses with the page hidden, and nothing is loaded when music is off.
- The browser suites near it, at e14062df: `races` 26, `fishing` 34, `sound` 8, `start` 15, `ui` 25, `golf` 13, `range` 11, `lawn` 13, `murmur` 7, `wrigley` 23, all passed; `jobs` 13 of 15.
- All 82 headless suites ran on the state before that (444f462): 77 pass in one go. `green` failed once beside other work and passes alone, three times of three.
- **What fails in the same words on the common branch without my work:** `benches`, `hall`, `hawk`, `tinker` (at 444f462), and in the browser `jobs`: "there is a real gap between two parked cars", "carried back on foot and put between the cars" (at e14062df).
- `wrigley` in the browser is a matter of luck since e14062df, with and without my work: the page sometimes grows to 6 GB and is killed. It is the suite and not the game. While somebody plays, memory stays at 1.4 GB (two minutes measured), and with a pause after each check the suite passes with 3.5 GB: it runs thousands of frames in one go.
- `tsc` and the data tests pass. Every song passes every check of the studio. All 33 songs, also those of the composers, rendered with the present studio from an empty folder gave the same files byte for byte (16 minutes for all).
- **Borrowed tunes.** Two people who had written none of them read the first 26 songs for likenesses to known melodies, at the same time and without knowing of each other: the job "tunes" (`tunes.md`, 15,700 files) and a helper of mine (about 47,000 transcribed tunes, among them many newer ones). Each found places the other had missed; both had First Light at the top ("Edelweiss", "Je te veux") and arrived at the same new question for it, note for note. What is here now is the version of "tunes" with what only my helper found: changes in No Wake, Porch Light, Once a Year, Nearly Midnight, the violin of Lake Effect, the vibraphone of Whose Turn Is It and the flute and harp of Best of Three. The combined figures were compared once more. The list of figures that are taken is in `music/README.md`.
  Left as they are: a blues formula in Late Train, a falling scale in Leaf by Leaf, three notes in Above Freezing. Nobody could compare Home Opener with "Go Cubs Go".
- Two critics read along. One read the scores like a teacher of composition, in three rounds; what it found is corrected in the scores. In one point I did not follow: the fast version of the tune in Right on Red stays in even steps, because the exact halving stumbles. One read the player and found twelve faults; each is mended and has a check.

## Wrong or approximate (for LOG.md)

- **Nobody has listened to anything.** The music was judged by its scores, by measurement and by networks.
- The instruments are computed. Weakest: a horn alone sounds a little like an organ, the choir on "oo" is nearly a pad, a ride cymbal that keeps time lies over everything like haze.
- Houses and busy streets by day have one song that was written for them. After it come songs that were meant for the lake, the river or the air. Different songs in six hours at one place: deep night 11, clear night 10, rain and snow 8, boat, L and fishing 6, fog 5, races 4.
- Tested only in Chromium. Safari, iPhone and Firefox are written by the book and not tried: whether the first touch frees both players on an iPhone, and that other apps' music plays on.
- On the loudspeaker of a phone the songs lose 2.5 to 5.3 LU, mostly bass. The trailer loses 5.0.
- "The first snow" is any snow in November and December. Streets count as busy by a list of names.

## What others must know

- An act names its moment with `music: 'fish' | 'game' | 'race' | 'ride' | 'walk' | 'none'`; `game` in an act is enough for a small game. What is not an act pushes a question to `g.music.ask`.
- A place with music of its own calls `audio.own()` every frame. `g.music.deck.duck?.(seconds)` only makes it step back.
- Records: `g.music.discs`, and `g.music.unlock(id)`, or `unlock(id, false)` if it is heard somewhere else already. It works for every song. One with `disc=True` in its score never plays by chance before it is found.
- `tests/browser/lib.cjs` no longer reports the ended download of a song as a failed request. A stopped song ends its download on purpose. Everything else is reported as before.
- Files of others that I changed: `wrigley/game/crowd.ts` (the organ), `jobs/{run,buoys,rings,sprint}.ts`, `lawn/{golf,range}.ts` and `seaplanes/{sortie,stunts}.ts` (one word each for the kind of moment: the minute of tricks gets the songs with a beat), `ui/style.css` (the title), `ui/options.ts` (credits), `docs/building.md`, `README.md`.
- After a merge restart the game server (`game-down`, `game-up`). Mine went on serving a file that the merge had deleted, and a suite failed because of it.

## What the lead should decide

1. **Let a person listen**: Porch Light, Late Train, Side Street and Bucket Brigade, about eleven minutes. A change to an instrument reaches every song that uses it, but each of them then has to be rendered, checked and balanced again: cheap now, expensive later.
2. **The trailer** has the same phrase that Long Shadows had: five steps of the Pokémon Center theme, and the beginning of "Secunda" from Skyrim. See `tunes.md`. It needs another line and a new sound track, or a decision to leave it.
3. What the soundtrack still lacks: a busy street by day, and the L by day.
