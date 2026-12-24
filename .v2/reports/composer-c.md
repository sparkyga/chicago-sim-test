# Composer C: eight pieces for doing things

Branch `claude/v2-composer-c`. It has `claude/v2-music` up to `e00ca28` merged in, and all eight are rendered with that studio. Of my own there are only three files per track, six instruments at the end of `voices.py` and `drums.py`, and this report. 19.1 MB for the eight, 40.1 MB for all 18.
Nobody has listened to any of it. What stands here is scores, checks, and marks from networks.

## The eight

Rows for the table in `music/README.md` (I left that file alone, since three composers would have met in it):

| Track | Mood | Key, metre, tempo | Lead |
| --- | --- | --- | --- |
| Best of Three | small games, by day | F major, 4 swung in phrases of three bars, 96 | kalimba against marimba |
| Whose Turn Is It | small games, evenings | G dorian, 3, 138 | vibraphone and guitar |
| Green to Ashland | riding fast | E major, 4, 110 | electric guitar, flute |
| Bucket Brigade | a race on land | C major, 12/8, 132 | piano against plastic buckets |
| Low Pass | a race in the air | G major, 4, 156 | strings over a muted guitar |
| Nothing Biting | fishing | D flat major, 5, 50 | steel guitar and harp |
| Four Right Turns | long and strange, after an hour | C lydian, a minor third up at every corner, 7, 88 | felt piano, forwards and backwards |
| Side B | the rare record | C major, 4 slow, 66 | cello as the singer, violin |

| Track | Length | Liking | Making | Lowest ten seconds before the end |
| --- | --- | --- | --- | --- |
| Best of Three | 2:25 | 7.6 | 8.2 | 7.4 |
| Whose Turn Is It | 2:11 | 7.5 | 8.2 | 7.3 |
| Green to Ashland | 2:32 | 7.6 | 8.1 | 7.4 |
| Bucket Brigade | 2:31 | 7.9 | 8.4 | 7.7 |
| Low Pass | 2:35 | 7.5 | 8.2 | 7.4 |
| Nothing Biting | 2:46 | 7.1 | 7.9 | 6.7 |
| Four Right Turns | 4:31 | 7.1 | 7.9 | 6.4, where one stops |
| Side B | 2:06 | 7.2 | 7.6 | 7.3 |

All end without `ERROR`. Excused: `doubled` in Side B (the same players twice, on the record and in the hall) and in Low Pass (the piano strikes what the strings hold). Two stretches of Four Right Turns are allowed to rub, because a record is playing in a window in a key of its own.

### Best of Three
**Idea.** A match nobody has to win, and everything comes in threes. The figure is two bounces on one note and a throw, and every throw goes a step further: sixth, seventh, octave, ninth.
**Form.** Phrases of three bars: throw, answer, a bar to watch it fly. Round one (bar 3): kalimba serves, marimba returns, the third time it has to think, the fourth time it misses and the ball bounces away. Round two (15): the other way round, until one goes over the fence. Behind it (27) others are playing the same game in D flat, a flute and a harp, and they do not look up; the ball comes back. Round three (36): both throw at once, one up and one down, and a rally closes the fan on one note. At the end only the bounces.
**Tags.** `doing="game"`, `early=True`, all hours, day most.
**Not sure.** Whether the ball that slows down is heard as a ball.

### Whose Turn Is It
**Idea.** Two who have lost count: the vibraphone counts in twos, the guitar in threes, and they agree every sixth beat.
**Form.** Turns (4), each a bar too early (20), both at once (36), both stop to let the other go first and nobody does (48), the bass takes the turn and counts both ways (56), each counts as the other did (72), nobody takes the last turn (88).
**Tags.** `doing="game"`, all hours, night most.
**Not sure.** The awkward pause at 1:03 is ten seconds of nearly nothing. It is the joke, and it could also sound like a mistake to somebody who is busy throwing.

### Green to Ashland
**Idea.** Four notes, three eighths apart, near ones louder than far ones: four lights that turn green one behind the other.
**Form.** The pulse in eighths never stops. The lights come an eighth early and against the beat (4, 20), a flute answers. A viaduct (36), dark, where a cello has the same four notes slowly. Then the whole band falls into step with them and they go on and on (46). At Ashland the fourth light stays red.
**Tags.** `doing="ride"`, `where="busy home:.8 lake:.7 river:.6 park:.5"`, so it stays off the L, and all hours.
**Not sure.** With a guitar, a cello and a steady pulse it is the closest of mine to Late Train.

### Bucket Brigade
**Idea.** What only a race has: the gap. A piano runs in front, buckets and a muted guitar hand its figure on. The figure has only C, D, E, G and A, the notes the gates ring, so whoever drives through one plays along.
**Form.** A bar behind (2), half a bar (18), four bars of buckets alone (34), breath (38), one beat (44), neck and neck with a sprint (60), and on the last stretch the buckets lead and the piano follows (76). Full drive from the first bar.
**Tags.** `doing="race"`, `where="busy home park:.8 lake:.6 river:.6"`.
**Not sure.** Whether anybody notices the gap closing while driving. It works without that.

### Low Pass
**Idea.** From a plane what is near flies by and what is far hardly moves. One figure in the proportion 3 : 1 : 2 : 2 runs at several speeds at once.
**Form.** Low (4, 36, 74): guitar in sixteenths, bass in eighths, strings in quarters. Pulling up (20, 60) it slows down. High (24, 62): strings at half speed over a bass that stays, a harp for lights on the ground. In a dive (32, 70) the figure doubles its speed twice until the ground is there. The filter opens with it, hence the title.
**Tags.** `doing="race"`, `where="air water:.3 lake:.3"`. In G; the chord of every dive is made of the same five notes as the gates.
**Not sure.** The most conventional of the eight in its chords.

### Nothing Biting
**Idea.** A cast, a drop, rings on the water, and waiting. A bar has five beats, one more than one expects.
**Form.** The harp hurries upwards and rings, far out something drops, and two voices move apart from one note and grow softer. Now and then a steel guitar has a thought of four notes. A nibble (13): everybody holds their breath, a cloud passes in A major with the same thought on a cello, and it was nothing. After the last cast (19) the rings run backwards and close.
**Tags.** `doing="fish"`, water and park, all hours, not in a storm.
**Not sure.** The networks call it a little sad before they call it calm.

### Four Right Turns
**Idea.** Around the block. Each side is a phrase, each corner turns the key up a minor third, and four of them make an octave: home. The last note of a side stays while the ground turns under it, a fifth that becomes a major seventh.
**Form.** Alone (0). Somebody walks a bar behind, and a window on the far side plays Side B in a time of its own (12). One stops (24). The whole walk backwards, sound included (26). Both directions at once: on every side the two meet in the middle and change places (38). At home one stops, and whoever was behind walks on (50).
**Tags.** `after=60`, streets first, night first.
**Not sure.** The minute backwards is the weakest by the marks (6.7 to 7.0). It is strange on purpose, but a minute is long.

### Side B
**Idea.** A slow dance on an old record. While it plays the walls move apart, until one stands in the hall. Then the needle sticks, and it is a record again.
**Form.** Small (0), the walls move (from 4), in the hall (17), everybody (25), four turns of the stuck groove (30), last chord, run-out.
**Tags.** `disc=True, rare=.2`, nothing else. The one piece with dominant sevenths that want to go home: it is meant to be from another time.
**Not sure.** The run-out is quiet. The jump at 1:49 is on purpose, and a player might report it as a bug.

Pictures: `composer-c-nothing-biting.jpg` (cast, rings that open and close), `composer-c-low-pass.jpg` (dives), `composer-c-four-right-turns.jpg` (forwards, backwards, both), `composer-c-bucket-brigade.jpg` (the gap closes).

## Where the sets have crossed
We could not see each other's work until late. I read the others' scores before the last round.
- **Best of Three** had the key, the middle key and somebody who whistles in common with Porch Light. I changed all three.
- **All Green** (set A) and **Green to Ashland** are both about lights that turn green one after the other. One walks at three in the morning, the other rides with a beat. I left mine. If one title is too many, mine can be called something else, but then its id should change before the first save.
- **Some Nights, Michigan** (set A) and **Four Right Turns** are both in seven with a second voice a bar behind. Theirs is a mirror from top to bottom, mine runs back in time.
- **High Rise**, **Holding Pattern** (set B) and **Four Right Turns** all go round in thirds, the first two in major ones, mine in four minor ones.

## New instruments

| | |
| --- | --- |
| `whistle` (line, C5 to D7) | a person who whistles; more than half of the networks' vote says so. No track of mine uses it any more. Porch Light and All Green whistle with `lead` and may want it |
| `steel` (note, A2 to F#6) | pedal steel guitar. `bend=-2, after=.4, glide=.2` is picked a whole step low and pulled up. The networks say electric guitar, not pedal steel |
| `rewind` (line) | any struck or plucked instrument on a tape that runs backwards: `who="felt"`. Written as it is heard, so `line(...).back()` is the real thing |
| `snap` | two fingers |
| `pail` | a plastic bucket and drumsticks: `where="low"`, `"mid"`, `"rim"`, and `size`. It rings at a fixed pitch for the whole piece: choose sizes whose notes are in the chords |
| `tambourine` | |

## What was measured on the way
By taking one thing away at a time (`liking`):
- A lead moved from E5 to E6 down to G4 to G5 (Bucket Brigade): 7.73 to 7.85.
- A clarinet alone below C5 as the lead costs 1.6 points: 5.1, and 6.6 with a cello in its place. This was before the winds lost their breath noise.
- Long brush strokes (`brush long=`) cost 1.2 where little else plays, crackle about 0.6.
- One held string note under a thin beginning gives 0.4.
- `clap` instead of `snare` gives 0.15.
- Which instrument answers the lead makes no difference, so choose by idea.

## Traps in the tools, for the builder of the music
- `ear.py --install` does not install `requests`, which `audiobox_aesthetics` needs. `~/.cache/chicago-ear/venv/bin/python -m pip install requests` mends it.
- A part may not be called `held`, `leaned` or `heard`: `render()` keeps facts under these names and `check.picture` stops.
- Two renders of the same track at the same time delete each other's `*.mix.npy`.
- `hold` and `comp` find no voicing for three or more notes of an open fifth (`G5`). Write those by hand.
- `_heard` measures half seconds, so short clicks (rim, bucket rims) read 0.00 although they stand out.
- Songs that name a place, an hour and a sky outweigh one that names only what one is doing. Two of mine therefore name their hours now: on wheels in a busy street Green to Ashland comes half of the time by day and a quarter at night, at the lake Nothing Biting about half of the time.

## Tests
On this branch as it is pushed: `tsc` clean, data tests pass, all headless suites pass (`music` 44 of 44, with 18 songs), `tests/browser/music.cjs` 18 of 18.
Before the last round all eight were rendered from an empty cache; seven gave the same MP3 byte for byte, the eighth had been changed in between.

## Merging
- `claude/v2-music`: nothing to do, it is in here.
- Composer B: one conflict at the end of `voices.py`, where both added instruments. Keep both.
- Composer A: none.
- The common branch: `docs/building.md`, `src/game/game.ts` and the crowd at Wrigley Field are in conflict between the music branch and the common one. None of it is mine, so I left it to whoever merges the music.

## For `LOG.md`
- Eight of the songs are for doing things: two for small games, one for riding, two for races, one for fishing, a long one after an hour and a record that has to be found.
- The street drummers, the steel guitar and the tape that runs backwards are models without recordings.

## Open
1. Side B needs a place to lie in the city: `music.unlock('side-b')`.
2. One listen by a person. If only two: Side B from the start to 1:20, and Bucket Brigade.
