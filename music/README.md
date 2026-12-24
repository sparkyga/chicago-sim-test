# Music

The soundtrack of the game: scores in Python, played by a small studio in numpy, checked by numbers because nobody can listen here, and written as MP3 into `public/music`.
Nothing in this folder runs in the browser.

```bash
.venv/bin/python music/render.py late-train
```

plays `music/tracks/late-train.py`, prints the checks, draws `music/out/late-train.png` and, if nothing is wrong, writes `public/music/late-train.mp3` and `src/core/songs/late-train.json`. The game finds the new song by itself.
About 40 to 70 seconds; parts that did not change are not played again.

## A new track in an hour

1. **Idea, ten minutes, no code.** One sentence that says where one stands, at what hour, and what happens in the music. One motif of three to five notes that can be sung. A key, a tempo, three to five instruments. Look at the table below for what is missing, and choose what no other track has: another key, another metre, another lead.
2. **Copy** `tracks/first-light.py` (free, melodic) or `tracks/late-train.py` (steady, layered) to `tracks/<id>.py`. The file name, with dashes, is the id for ever: saves refer to it.
3. **Chords and form first**, then the lead, then the bass, then what lies between. `python music/check.py` reads all scores in two seconds without playing them: mend rubs, low intervals and strangers there.
4. **Render**, read the checks, look at the picture, write down three things that a strict teacher would say, change them. At least three rounds. `--only felt pad` plays parts by themselves.
5. Commit the score, the MP3 and the JSON together. Each track has its own three files, so composers never touch the same one.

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
| `after` | minutes one must have played before it can come |
| `rare` | 1 is normal, 0.2 is a surprise |
| `disc` | True: a record that has to be found |
| `line` | a few dry words for the Music page |

Name two or three things at most. A track that wants dawn, fog, the lake and a fishing rod is never heard.

## What makes a track fit

- It begins when nothing happens and it ends without a point. No introduction that promises something, no final cadence. The last chord is a question or simply the end of the sound.
- Short questions, long rests. The lead is silent for a third of the time or more. Rests are longer than one dares.
- One idea a track, and one place where the light changes: another chord colour, a new instrument, a higher register. Once is enough.
- Warm and dark on top. Major sevenths, ninths, sus chords, modes. Few dominant sevenths that want to go home.
- Two or three layers at a time, that come and go. If a part can go, it goes.
- No drums, or a brush and a tick. Tracks with a beat are for races, games and riding, and are `kind="groove"`.
- Loudness: -20 LUFS for calm tracks, about -18 for a light groove, -16 for races. The game sets it beside footsteps and traffic: what is quieter than 12 LU below the rest is lost in a street.
- Two to four minutes. No loops: bars that come back should come back changed.
- No melody, title or progression that belongs to somebody. No voice that says words.

## What the checks mean

`ERROR` stops the file, `look` is a remark, `meant` was excused in the score. Excuse only what you can give a reason for: `t.excuse("silence", "the train has stopped")`, and `t.allow(12, 14, "the horn leans on the seventh")` for rubs and strange notes between two bars.

| Check | What it wants to tell you |
| --- | --- |
| rubs | Two notes a half step or a ninth and a bit apart sound together. High up, both in the chord and short, it is a colour and allowed. Usual cause: a pad that holds the seventh while the tune rests on the root. Give the pad fewer notes, or notes by hand |
| low intervals | Thirds and seconds below E3 turn to mud. Open the chord: root, fifth, tenth |
| strangers, hanging | Long notes outside chord and key, or a half step above a chord note |
| parallels | Bass and top of the pad move in fifths or octaves. Let one of them stay |
| line | For parts at level -3 or louder: range, steps against leaps, where the highest note is (once, after the middle), how much is silent, the longest phrase in beats |
| again | Share of bars that are exact copies |
| balance | Ten octaves against the reference. Mend it in the score: too much at 250 means too many instruments between C3 and C4; too little at 4000 means everything is felt: add glass, brushes, waves, a harder touch |
| mud, harsh, whistle | Moments when 200 to 400 Hz stands alone, when a third between 2 and 5 kHz jumps out, or one overtone does. A bell cut on that part helps: `fx=[tone(("bell", 2900, -5, 0.8))]` |
| held | The limiter presses single peaks down, usually crackle, a kick or a joint at too high a level |
| covered | 0 to 1: how much of a part one can hear while it plays. Below 0.3 move it to another register before making it louder |
| stereo, tuning, clicks, dc, end, start | As they say. A click names the part and the second |

In the picture: notes over time in the colours of the parts, then the spectrogram on the same time and pitch scale, loudness, balance (grey is the reference), and the likeness of all bars with each other. Look for: a lead with air around it, a bass that has rests, a loudness curve with one hill and not a wall, blank corners where nothing plays.

## The studio

| File | |
| --- | --- |
| `studio/dsp.py` | pitch, seeded chance (`dice`), filters, dying sines |
| `studio/theory.py` | names, scales, chords, voicings, lines |
| `studio/voices.py`, `drums.py` | the instruments, drums and places |
| `studio/rooms.py` | rooms, echo, tape, chorus, leslie, drive, moving filter |
| `studio/desk.py` | `Track`, `Part`, the mix |
| `studio/master.py` | loudness, balance, limiter, MP3 |

Everything that is chance has a name and a seed: the same score gives the same file. A change in `voices.py`, `drums.py`, `dsp.py`, `theory.py` or `desk.py` changes every track that is rendered again, so add instruments and leave the ones that are there alone; new ones go to the end of the file.
Known weak spots: the choir on "oo" is nearly a sine (mix in "oh"), soft instruments alone are too dark, and the trumpet is sharp (`far=1` and a cut above 2 kHz).

## What is there

| Track | Mood | Key, metre, tempo | Lead |
| --- | --- | --- | --- |
| First Light | lake at dawn | D lydian, 4, 58 | felt piano |
| Late Train | L at night | E dorian, 4, 78 | muted guitar, far trumpet |
