# Composer C: eight pieces for doing things

Branch `claude/v2-composer-c`. It grows from `claude/v2-music` (`7b2f462`) and only adds: three files per track, six instruments at the end of `voices.py` and `drums.py`, this report. 19.1 MB for the eight, 26.0 MB with the first three.
Nobody has listened to any of it. What stands here is scores, checks, and marks from networks.

## The eight

Rows for the table in `music/README.md` (I left that file alone, since three composers would have met in it):

| Track | Mood | Key, metre, tempo | Lead |
| --- | --- | --- | --- |
| Best of Three | small games, by day | E flat major, 4 swung in phrases of three bars, 96 | kalimba against marimba, a whistle |
| Whose Turn Is It | small games, evenings | G dorian, 3, 138 | vibraphone and guitar |
| Green to Ashland | riding fast | E major, 4, 110 | electric guitar, flute |
| Bucket Brigade | a race on land | A major, 12/8, 132 | piano against plastic buckets |
| Low Pass | a race in the air | G flat major, 4, 156 | strings over a muted guitar |
| Nothing Biting | fishing | D flat major, 5, 50 | steel guitar and harp |
| Four Right Turns | long and strange, after an hour | C lydian, a minor third up at every corner, 7, 88 | felt piano, forwards and backwards |
| Side B | the rare record | C major, 4 slow, 66 | cello as the singer, violin |

| Track | Length | Liking | Making | Lowest ten seconds before the end |
| --- | --- | --- | --- | --- |
| Best of Three | 2:25 | 7.5 | 8.2 | 7.4 |
| Whose Turn Is It | 2:11 | 7.5 | 8.2 | 7.3 |
| Green to Ashland | 2:32 | 7.6 | 8.1 | 7.4 |
| Bucket Brigade | 2:31 | 7.7 | 8.4 | 7.6 |
| Low Pass | 2:36 | 7.6 | 8.2 | 7.4 |
| Nothing Biting | 2:46 | 7.1 | 7.9 | 6.8 |
| Four Right Turns | 4:30 | 7.2 | 7.9 | 6.5, where one stops |
| Side B | 2:06 | 7.2 | 7.7 | 7.4 |

All end without `ERROR`. Nothing is excused. Two stretches of Four Right Turns are allowed to rub, because a record is playing in a window in a key of its own.

### Best of Three
**Idea.** A match nobody has to win, and everything comes in threes. The figure is two bounces on one note and a throw, and every throw goes a step further: sixth, seventh, octave, ninth.
**Form.** Phrases of three bars: throw, answer, a bar to watch it fly. Round one (bar 3): kalimba serves, marimba returns, the third time it has to think, the fourth time it misses and the ball bounces away. Round two (15): the other way round, until one goes over the fence. Bar 27: somebody whistles in G flat while they look for it. Round three (36): both throw at once, one up and one down, and a rally closes the fan on one note. At the end only the bounces.
**Tags.** `doing="game"`, all hours, day most.
**Not sure.** Whether the ball that slows down is heard as a ball. The whistle is a model, close to a person for the networks, but a person decides.

### Whose Turn Is It
**Idea.** Two who have lost count: the vibraphone counts in twos, the guitar in threes, and they agree every sixth beat.
**Form.** Turns (4), each a bar too early (20), both at once (36), both stop to let the other go first and nobody does (48), the bass takes the turn and counts both ways (56), each counts as the other did (72), nobody takes the last turn (88).
**Tags.** `doing="game"`, all hours, night most.
**Not sure.** The awkward pause at 1:03 is eight bars of nearly nothing. It is the joke, and it could also sound like a mistake to somebody who is busy throwing.

### Green to Ashland
**Idea.** Four notes, three eighths apart, near ones louder than far ones: four lights that turn green one behind the other.
**Form.** The pulse in eighths never stops. The lights come an eighth early and against the beat (4, 20), a flute answers. A viaduct (36), dark, where a cello has the same four notes slowly. Then the whole band falls into step with them and they go on and on (46). At Ashland the fourth light stays red.
**Tags.** `doing="ride"`, `where="busy home:.8 lake:.7 river:.6 park:.5"`, so it stays off the L.
**Not sure.** With a guitar, a cello and a steady pulse it is the closest of mine to Late Train.

### Bucket Brigade
**Idea.** What only a race has: the gap. A piano runs in front, buckets and a muted guitar hand its figure on.
**Form.** A bar behind (2), half a bar (18), four bars of buckets alone (34), breath (38), one beat (44), neck and neck with a sprint (60), and on the last stretch the buckets lead and the piano follows (76). Full drive from the first bar.
**Tags.** `doing="race"`, `where="busy home park:.8 lake:.6 river:.6"`.
**Not sure.** Whether anybody notices the gap closing while driving. It works without that.

### Low Pass
**Idea.** From a plane what is near flies by and what is far hardly moves. One figure in the proportion 3 : 1 : 2 : 2 runs at several speeds at once.
**Form.** Low (4, 36, 74): guitar in sixteenths, bass in eighths, strings in quarters. Pulling up (20, 60) it slows down. High (24, 62): strings at half speed over a bass that stays, a harp for lights on the ground. In a dive (32, 70) the figure doubles its speed twice until the ground is there. The filter opens with it, hence the title.
**Tags.** `doing="race"`, `where="air water:.3 lake:.3"`.
**Not sure.** The most conventional of the eight in its chords.

### Nothing Biting
**Idea.** A cast, a drop, rings on the water, and waiting. A bar has five beats, one more than one expects.
**Form.** The harp hurries upwards and rings, far out something drops, and two voices move apart from one note and grow softer. Now and then a steel guitar has a thought of four notes. A nibble (13): everybody holds their breath, a cloud passes in A major with the same thought on a cello, and it was nothing. After the last cast (19) the rings run backwards and close.
**Tags.** `doing="fish"`, water and park, all hours. Beside First Light it comes about every second time by day, less often at dawn, and nearly always at night.
**Not sure.** The networks call it a little sad before they call it calm.

### Four Right Turns
**Idea.** Around the block. Each side is a phrase, each corner turns the key up a minor third, and four of them make an octave: home. The last note of a side stays while the ground turns under it, a fifth that becomes a major seventh.
**Form.** Alone (0). Somebody walks a bar behind, and a window on the far side plays Side B in a time of its own (12). One stops (24). The whole walk backwards, sound included (26). Both directions at once: on every side the two meet in the middle and change places (38). At home one stops, and whoever was behind walks on (50).
**Tags.** `after=60`, streets first, night first.
**Not sure.** The minute backwards is the weakest by the marks (7.0 to 7.2). It is strange on purpose, but a minute is long.

### Side B
**Idea.** A slow dance on an old record. While it plays the walls move apart, until one stands in the hall. Then the needle sticks, and it is a record again.
**Form.** Small (0), the walls move (from 4), in the hall (17), everybody (25), four turns of the stuck groove (30), last chord, run-out.
**Tags.** `disc=True, rare=.2`, nothing else. The one piece with dominant sevenths that want to go home: it is meant to be from another time.
**Not sure.** The run-out is quiet. The jump at 1:49 is on purpose, and a player might report it as a bug.

Pictures: `composer-c-nothing-biting.jpg` (cast, rings that open and close), `composer-c-low-pass.jpg` (dives), `composer-c-four-right-turns.jpg` (the likeness of the bars runs in both directions), `composer-c-bucket-brigade.jpg` (the gap closes).

## New instruments

| | |
| --- | --- |
| `whistle` (line, C5 to D7) | a person who whistles, and more than half of the networks' vote says so |
| `steel` (note, A2 to F#6) | pedal steel guitar. `bend=-2, after=.4, glide=.2` is picked a whole step low and pulled up. The networks say electric guitar, not pedal steel |
| `rewind` (line) | any struck or plucked instrument on a tape that runs backwards: `who="felt"`. Written as it is heard, so `line(...).back()` is the real thing |
| `snap` | two fingers |
| `pail` | a plastic bucket and drumsticks: `where="low"`, `"mid"`, `"rim"`, and `size`. It rings at a fixed pitch for the whole piece: choose sizes whose notes are in the chords |
| `tambourine` | |

## For the other composers
Measured by taking one thing away at a time (`liking`, first half minute or whole track):
- A clarinet alone below C5 as the lead costs 1.6 points: 5.1, and 6.6 with a cello in its place.
- Long brush strokes (`brush long=`) cost 1.2 where little else plays, crackle about 0.6.
- One held string note under a thin beginning gives 0.4.
- `clap` instead of `snare` gives 0.15.
- Which instrument answers the lead makes no difference, so choose by idea.

## Traps in the tools, for the builder of the music
- `ear.py --install` does not install `requests`, which `audiobox_aesthetics` needs. `~/.cache/chicago-ear/venv/bin/python -m pip install requests` mends it.
- A part may not be called `held`, `leaned` or `heard`: `render()` keeps facts under these names and `check.picture` stops.
- Two renders of the same track at the same time delete each other's `*.mix.npy`.
- `hold` and `comp` find no voicing for three or more notes of an open fifth (`G5`), nor for two notes closer than a fifth. Write those by hand.
- `_heard` measures half seconds, so short clicks (rim, bucket rims) read 0.00 although they stand out.

## Tests
- All eight rendered again from an empty cache: seven gave the same MP3 byte for byte, the eighth had been changed in between.
- Merged with the common branch in a scratch worktree: `tsc` clean, data 7 of 7, all 37 headless suites pass (`music` 30 of 30, with 11 songs).
- `tests/browser/music.cjs` on the same state: 13 of 14. **"Next goes to another one" fails, and fails in the same way without my songs**: the suite walks at noon, only First Light fits that, and `next()` otherwise looks only among songs that were heard. It should pass as soon as set A or B brings a song for a walk by day. A player who presses Next at such a moment gets nothing, so the builder of the music may want `next()` to forgive more.
- Merging the common branch into `claude/v2-music` gives one conflict, in `src/game/game.ts`, two places, none of it mine. I did not resolve it here, because three composers would each have done so in their own way. What I tested: keep the common branch's text in both places and add `this.music = new Soundtrack(this);` before `this.progress.quiet`.

## For `LOG.md`
- Eight of the songs are for doing things: two for small games, one for riding, two for races, one for fishing, a long one after an hour and a record that has to be found.
- The street drummers, the steel guitar and the person who whistles are models without recordings.

## Open
1. Side B needs a place to lie in the city: `music.unlock('side-b')`.
2. One listen by a person. If only two: Side B from the start to 1:20, and Bucket Brigade.
