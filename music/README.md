# Music

The soundtrack of the game: scores in Python, played by a small studio in numpy, checked by numbers because nobody can listen here, and written as MP3 into `public/music`.
Nothing in this folder runs in the browser.

```bash
.venv/bin/python music/render.py late-train
```

plays `music/tracks/late-train.py`, prints the checks, draws `music/out/late-train.png` and, if nothing is wrong, writes `public/music/late-train.mp3` and `src/core/songs/late-train.json`. The game finds the new song by itself.
About 40 to 60 seconds; parts that did not change are not played again. `music/ear.py` gives a second opinion, see below.

## A new track in an hour

1. **Idea, ten minutes, no code.** One sentence that says where one stands, at what hour, and what happens in the music. One motif of three to five notes that can be sung. A key, a tempo, three to five instruments. Look at the tables at the end for what is missing, and choose what no other track has: another key, another metre, another lead.
2. **Copy** `tracks/first-light.py` (free, melodic), `tracks/late-train.py` (steady, layered) or `tracks/full-ahead.py` (a beat) to `tracks/<id>.py`. The file name, with dashes, is the id for ever: saves refer to it.
3. **Chords and form first**, then the lead, then the bass, then what lies between. `python music/check.py` reads all scores in a few seconds without playing them: mend rubs, low intervals and strangers there.
4. **Render**, read the checks, look at the picture, write down three things that a strict teacher would say, change them. At least three rounds. `--only felt pad` plays parts by themselves.
   Then ask the ear for every ten seconds (`ear.py --long`) and look at what falls behind.
5. Commit the score, the MP3 and the JSON together. `t.quality = 6` in a score makes its MP3 about an eighth smaller than the usual 5; twelve have it. Each track has its own three files, so composers never touch the same one.

```python
"""Name. One or two sentences: where, when, what happens."""
from studio import *

t = Track("Side Street", bpm=84, key="G major", seed=5, where="home busy:.3", hour="day gold:.5", sky="clear cloud", doing="walk", line="Three blocks without a car")
t.breathe(4, 0.03)                     # phrases of four bars that slow down a little at their ends
t.section("one", 0)                    # names for the picture
t.chords("| Gmaj9 | . | Em9 | Cmaj7 D9sus4 | x2")      # a dot holds the chord, x2 plays it twice
g = t.part("nylon", level=0, room=-10, hall=-14)
g.play(0, "d5:1 b4 a4:2 | -:4 | g4:1.5 a4:.5 b4:2 | -:4", v=(.4, .55, .4))
b = t.part("upright", level=-6)
b.roots(4, 8, 31, v=.5)
```

The variable must be called `t`. Everything else about the notation is in the docstrings of `studio/theory.py` and `studio/desk.py`; read them once, they are short. `python music/audition.py` lists all instruments, and `python music/audition.py horn 60` draws one.

### Notation

- Melody: `f#4:1.5` is a note and its beats, and the beats stay until changed. `-` rest, `|` must fall on a bar line, `+` together, `!` louder, `?` softer, `~` rings on. Steps of the key are digits: `5, 7, 3'`, beside the key `7b` and `4#`. `b4` is always the note b.
- A `Line` can be turned over: `line("...").steps(2, t.key)`, `.slow(2)`, `.flip(t.key)`, `.back()`, `.cut(0, 4)`, `.only(0, 2)`. Vary a motif this way instead of writing a new one.
- `hold` long chords, `comp` chords in a rhythm, `arp` broken chords (a pattern that does not fill a bar runs on across the bar lines and takes long to repeat), `roots` the bass, `drops` single notes by chance out of the chord, `beat` drums, `bed` a sound of a place.
- `level` is loudness against the lead (0), measured and set by the desk: -5 is a second voice, -9 lies behind, -15 to -22 is a colour or a noise of the place. `room=-14, hall=-8, sky=-10, echo=-7` are sends. `ride((bar, dB), ...)` is the fader.
- `t.into("E major", 20, 28)` says that the piece is in another key between two bars.
- `v` is how hard it is played, 0.2 to 0.7, and may be a curve over the line. Change it: it also changes the colour of the instrument.

### Where it plays

All of it is optional. What is named and true makes a track likelier, what is named and false keeps it out, what is not named does not matter. `lake:.5` is half as fitting.

| | |
| --- | --- |
| `where` | lake park home busy river rail air water |
| `hour` | dawn day gold night late |
| `sky` | clear cloud rain snow storm fog heat |
| `days` | spring summer autumn winter holidays firstsnow opening |
| `doing` | walk ride fish game race |
| `early` | True: friendly and easy to remember, comes more often in the first half hour |
| `after` | minutes one must have played before it can come |
| `rare` | 1 is normal, 0.2 is a surprise |
| `disc` | True: a record that has to be found |
| `line` | a few dry words for the Music page |

Name two or three things at most. A track that wants dawn, fog, the lake and a fishing rod is never heard.

## What makes a track fit

- It begins when nothing happens and it ends without a point. No introduction that promises something, no final cadence. The last chord is a question or simply the end of the sound. But the first second is music already: twelve seconds of only wheels or waves sound like a fault.
- **One figure that comes back in the same shape.** Three to five notes, said at least three times in the first half: the same rhythm, another step, another chord under it. Change what is around it before you change it. A tune that wanders on and on is correct in every bar and nobody remembers it.
- Short questions, long rests. The lead is silent for a third of the time or more. Rests are longer than one dares.
- One place where the light changes: another lead, another key, a higher register. Once is enough. When it ends, let something hold on (two notes of the strings, fading): where everything stops at once there is a hole.
- An idea that is more than a mood makes a piece out of a loop: a tune that only falls over a piano that only climbs, one drop that never changes while the chords wander, a bass that lies at anchor and then moves.
- Look for the line that is hidden in the chords (sevenths and thirds that fall by steps) and give it to somebody low and quiet: `late-train.py`, the cello.
- Warm and dark on top. Major sevenths, ninths, sus chords, modes. Few dominant sevenths that want to go home.
- A lead lives between C4 and C6. Above that violin, celesta, music box and glass are all glare: let a warm instrument have the tune and gild it an octave higher.
- **Whoever leads owns the octave.** Held chords and broken chords go above it or below it. This was the commonest fault in the first versions here: a horn whose every second note was already in the pad.
- Every register has one owner. Two or three layers at a time, that come and go. Two parts in the same octave are one part too many: move one, or take it out. If a part can go, it goes.
- The game makes the sounds of the city itself: lake, rain, wind, crickets, trains. A track does not repeat them. Hiss, crackle and waves cost more than they give; use one for a few bars at most.
- The game rings on top of it: the gates of a race are C D E G A, a find is C E G, a fanfare C major. Races therefore live in A minor, D dorian, C, F or G; elsewhere the music only steps back for a second.
- No drums, or a brush and a tick. Tracks with a beat are for races, games and riding, and are `kind="groove"`. What the trailer does against its plucked tune (0): kick +4, bass and piano +2.5, clap -1, electric piano -2, pad -3.5, congas -5, hats -7.5.
- Loudness: -20 LUFS for calm tracks, about -18 for a light groove, -16 for races. The game sets it beside footsteps and traffic: what is quieter than 12 LU below the rest is lost in a street.
- Two to four minutes. No loops: bars that come back should come back changed.
- No melody, title or progression that belongs to somebody. No voice that says words.
- **A good figure of four or five notes is usually taken.** Two people who had written none of the first 33 songs compared them with tens of thousands of known tunes, in steps of the scale and in other metres: more than twenty places were too close, and none of the composers had noticed. A program finds what it knows and the eye finds the rest: of the two latest songs one draft began like Moon River, which only the eye saw, and the next like Everybody Loves Somebody, which only the program saw. Often one other note is enough. Let somebody else look for the twin of every new tune, with exactly that question.
  So that nobody brings them back (`'` octave up, `,` down; more in `.v2/reports/tunes.md`): 3 5 2' 1' ("Edelweiss", "Je te veux"), 5 3 2' 1' ("Talking to the Moon"), 5 2' 1' ("Moon River"), 1 3 6 5 3 ("Secunda"), 5 7 3' 2' 7 (the Pokémon Center), 3 2 6, 1 (the title piece of the model), 1 b3 2 5, in three ("A Time for Us"), b3 4 5, 6 5 4 2 in three ("Greensleeves"), 1 3 5 | 6 5 ("See You Again"), 5 5 | 5' 4' ("Let It Snow"), 5 5 5' 3' (the birthday song), 5 b7 1' b7 5 ("Scarborough Fair", "Smoke on the Water"), 5 1' b7 | 5 2' ("Day Tripper"), 5 6 5 3 ("Silent Night"), 5 3 4 5 | 7 ("Basket Case"), 5, b7, 1 b3 4 ("Misty Mountains"), 3 3 5 6 1' ("Mo Li Hua"), #2 3 1' ("Stormy Weather"), 5 3 5 6 5 3 2 ("Camptown Races", "L-O-V-E").

## What the checks mean

`ERROR` stops the file, `look` is a remark, `meant` was excused in the score. Excuse only what you can give a reason for: `t.excuse("silence", "the train has stopped")`, and `t.allow(12, 14, "the horn leans on the seventh")` for rubs and strange notes between two bars.

| Check | What it wants to tell you |
| --- | --- |
| rubs | Two notes a half step or a ninth and a bit apart sound together. High up, both in the chord and short, it is a colour and allowed. Usual cause: a pad that holds the seventh while the tune rests on the root. Give the pad fewer notes, or notes by hand |
| low intervals | The table arrangers use (`theory.LOWEST`): an open fifth may stand on B flat 1, a third only on B flat 2, a second on E flat 3. Below that it is mud. Open the chord: root, fifth, tenth |
| strangers, hanging | Long notes outside chord and key, or a half step above a chord note |
| parallels | Bass and top of the pad move in fifths or octaves. Let one of them stay |
| line | For parts at level -3 or louder: range, steps against leaps, where the highest note is (once, after the middle), how much is silent, the longest phrase in beats |
| doubled | How much of the time another part holds the lead's own note. Then one hears one voice less than is written. Move held and broken chords out of the lead's octave |
| again | Share of bars that are exact copies |
| balance | Ten octaves against the reference: the middle between the trailer and 77 pieces by people. The limits are where nine out of ten of those stay: dark is fine, too much between 200 and 700 Hz is not. Mend it in the score: too many instruments between C3 and C4 |
| mud, harsh, whistle | Moments when 200 to 400 Hz stands alone, when a third between 2 and 5 kHz jumps out, or one overtone does. `check.py <id> --at 89` lists the strongest tones of every part at that second. Often the part simply plays too high; else a bell cut helps: `fx=[tone(("bell", 2900, -5, 0.8))]` |
| held | The limiter presses single peaks down, usually crackle, a kick or a joint at too high a level |
| covered | 0 to 1: how much of a part one can hear while it plays. Below 0.3 move it to another register before making it louder. It looks at half seconds: a click or a rim reads 0.00 and is heard all the same |
| stereo, tuning, clicks, dc, end, start | As they say. A click names the part and the second |

In the picture: notes over time in the colours of the parts, then the spectrogram on the same time and pitch scale, loudness, balance (grey is the reference), and the likeness of all bars with each other. Look for: a lead with air around it, a bass that has rests, a loudness curve with one hill and not a wall, blank corners where nothing plays.

## The ear

`python music/ear.py --install` once (4 GB, two minutes), then `python music/ear.py --long music/out/<id>.mp3`. Three networks that were trained on what people said about music give marks: liking, making, richness.
They are no part of the game. They tell noise from Beethoven and a good clip from a poor one, and they found real faults here. Measured the same way:

| | liking | making |
| --- | --- | --- |
| the trailer | 7.7 | 8.4 |
| soundtracks, ambient, classical by people (the middle of each) | 6.8 to 7.2 | 7.3 to 7.5 |
| the best tenth of them | 7.6 | 8.2 |
| the first versions of First Light and Late Train | 6.1, 6.9 | 7.1, 7.0 |
| the 35 that are here now | 7.1 to 7.9 | 7.6 to 8.4 |

Use: a sparse track should reach about 7.0 and a full one 7.4, and no ten seconds before the end should fall more than one below the rest. Compare versions, not tracks: sparse music gets less than full music, and it should still be sparse. When it falls, find the reason in the score.

## The studio

| File | |
| --- | --- |
| `studio/dsp.py` | pitch, seeded chance (`dice`), filters, dying sines |
| `studio/theory.py` | names, scales, chords, voicings, lines |
| `studio/voices.py`, `drums.py` | the instruments, drums and places |
| `studio/rooms.py` | rooms, echo, tape, chorus, leslie, drive, moving filter |
| `studio/desk.py` | `Track`, `Part`, the mix |
| `studio/master.py` | loudness, balance, limiter, MP3 |
| `ear.py` | the second opinion, optional |

Everything that is chance has a name and a seed: the same score gives the same file. A change in `voices.py`, `drums.py`, `dsp.py`, `theory.py` or `desk.py` changes every track that is rendered again, so add instruments and leave the ones that are there alone; new ones go to the end of the file.
Piano, cello, violin, strings, horn and choir are built after measurements of single recorded notes (Musical Instrument Samples of the University of Iowa, free for any use): how fast each overtone dies, what the wooden box favours, how loud a horn's overtones are. No recording is in here.
The desk measures every note an instrument plays and makes all of them equally loud.
Known weak spots: a horn alone still sounds a little like an organ, the choir on "oo" is nearly a pad ("ah" is best), the trumpet is sharp (`far=1` and a cut above 2 kHz), a bowl has a minor third in it that rubs against major chords, high glass, celesta and music box by themselves are thin, and a ride cymbal that keeps time lies over everything like haze (without it a whole section of Right on Red rose from 7.7 to 8.2 for making).

## What is there

| Track | Mood | Key, metre, tempo | Lead |
| --- | --- | --- | --- |
| First Light | lake at dawn | D lydian, 4, 60 | felt piano, then cello |
| Side Street | houses, afternoon | G major, 4, 84 light swing | clarinet, nylon guitar |
| After You | busy street, day | C major, B flat major, 4, 88 | violin from below, clarinet from above, they pass |
| The Way Back | houses, day | A major, 4, 78, in rounds of 8, 7, 6, 5, 4, 3, 2, 1 bars | reed piano, cello |
| Long Shadows | park, golden hour | F major, 4, 60 | the trailer's plucked line, electric piano, horn |
| Late Train | L at night | E dorian, 4, 78 | muted guitar, far trumpet |
| Rain Delay | rain | A flat major, 4, 54 | vibraphone, one drop of felt piano |
| Where the Lake Was | fog, by the lake first of all | D flat major, 6, 64 | horn, harp |
| How Far Off | thunderstorm | F minor, 5, 60 | piano, cello, violin |
| Window Fan | heat | B major, 3, 52 | slide guitar |
| Lake Effect | snow | D flat major, 3, 72 | felt piano with celesta, violin and choir |
| No Wake | on the water | B flat major, 6, 52 in twos | flute over kalimba |
| Porch Light | houses at night | E flat major, 4, 66 light swing | electric piano and guitar by turns, a whistle |
| Open Late | busy street, dusk and night | F sharp major, 4, 91 with a light beat | the trailer's electric piano |
| Other People's Windows | houses in the evening | G major, 4, 72 | piano, violin, guitar, music box |
| Some Nights, Michigan | lake, clear night | D dorian, 7, 71 | piano and its mirror image |
| Don't Walk | streets after midnight | F major and D dorian, 4, 88 | walking bass, somebody who whistles |
| High Rise | lake and park at night | C lydian and three more, 4, 54 | harp, reed piano, strings |
| Full Ahead | a race, on water first of all | A dorian, 4, 126 | plucked line, the trailer's band |
| Right on Red | a race, anywhere | E minor, 4, 168 with a broken beat | vibraphone, guitar and plucked line by turns |
| Bucket Brigade | a race on land | C major, 12/8, 132 | piano against plastic buckets |
| Low Pass | a race in the air | G major, 4, 156 | strings over a muted guitar |
| Green to Ashland | riding fast | E major, 4, 110 | electric guitar, flute |
| Best of Three | small games, by day | F major, 4 swung in phrases of three bars, 96 | kalimba against marimba |
| Whose Turn Is It | small games, evenings | G dorian, 3, 138 | vibraphone and guitar |
| Nothing Biting | fishing | D flat major, 5, 50 | steel guitar and harp |
| One Sailboat | river, any hour | F sharp minor, 5, 98 | two marimbas, cello |
| Holding Pattern | high in the air | C, E and A flat by turns, 4, 66 | violin and horn over pad and piano |
| Leaf by Leaf | park in the fall | B minor, 3, 92 | clarinet, nylon guitar |
| Above Freezing | end of winter and spring, by day | E major, 4, 100 | harp, marimba, flute |
| Home Opener | around opening day | A major, B major at the end, 4, 104 | guitar asks, organ answers |
| Once a Year | winter holidays | E flat major, 6, 43 in twos | music box, felt piano |
| Nearly Midnight | winter holidays at night | D flat major, 7, 60 | five church bells, the trailer's electric piano |
| Four Right Turns | streets at night, after an hour | C lydian and up in minor thirds, 7, 88 | felt piano, forwards and backwards |
| Side B | the rare record that has to be found | C major, 4 slow, 66 | cello as the singer, violin |

## What is missing most

The game runs on Chicago's own clock, and people play in the evening. Between four in the afternoon and midnight it is night for 61 % of the time over the year, 86 % in December. So **every third song should fit a clear night**, on foot, among houses, in busy streets, in the park.
**Houses and busy streets by day** have three songs that were written for them: Side Street, The Way Back and After You. Next the L by day. Of a place or an hour that has only two songs one gets tired in one evening.
Songs that name no place or no hour help everywhere. A song for one kind of weather is three times as likely while that weather lasts.
Several songs now wait for something that is rarely true: a storm, fog, a very hot day, the holidays, opening day. That is right for them, and enough: a song nobody meets is work nobody hears.
All of them together are 74 MB, about 2.1 each, and `tests/sim/music.sim.mjs` stops at 80. That is where it should stay: a new one takes the place of an old one, or the lead agrees to more.

Eight of them lie about in the city as records (`src/landmarks/records`, the table `JOBS` in `spots.ts`): Above Freezing, Whose Turn Is It, Four Right Turns, One Sailboat, Home Opener, Nothing Biting, Bucket Brigade and Side B. Whoever finds one can play it from then on. Seven also come by themselves in their season or their moment; only Side B is kept back (`disc=True`).
