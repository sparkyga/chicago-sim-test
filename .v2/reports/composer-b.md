# Composer B: places and seasons

Branch `claude/v2-composer-b`. Seven tracks, 14.6 MB: the five moods of the set, one more for the holidays, one for spring, which nobody had. No errors in `music/check.py` (state of the music branch, `e00ca28`, merged in).
Nobody has listened. What is said about sound below comes from the score, the piano roll, the checks and the ear.

| Track | Mood, tags | Key, metre, tempo | Lead | Length | Liking, making |
| --- | --- | --- | --- | --- | --- |
| Once a Year | winter holidays, any hour, `early`, `rare=2` | E flat major, 6, dotted quarter 43 | music box, then felt piano | 2:57 | 7.4, 8.1 |
| Nearly Midnight | winter holidays, night and late, `rare=2` | D flat major, 7, 60 | five church bells, the trailer's electric piano | 2:41 | 7.2, 7.6 |
| One Sailboat | river, a little on the water, any hour | F sharp minor, 5, 98 | two marimbas, cello | 3:08 | 7.5, 8.0 |
| Holding Pattern | in the air, any hour | C, E and A flat by turns, 4, 66 | violin and horn over pad and piano | 2:36 | 7.2, 7.9 |
| Home Opener | opening day, day, gold, night a little, `early`, groove | A major, B major after the stretch, 4, 104 | guitar asks, organ answers | 2:04 | 7.7, 8.4 |
| Leaf by Leaf | autumn park, day, gold, night a little | B minor, 3, 92 | clarinet, nylon guitar | 2:52 | 7.6, 8.2 |
| Above Freezing | spring and the end of winter, clear, by day | E major, 4, 100 | harp, marimba, flute | 2:58 | 7.6, 8.2 |

The marks leave out the last ten seconds, the fade. No ten seconds before that are below 6.7. The trailer has 7.7 and 8.4.

## The tracks
Each has one idea that is also its form. In four of them one can see it in the piano roll (pictures beside this file).

- **Once a Year.** A music box from a drawer. The first sound is the last note of its tune, because last year the spring ran out just before it. The tune never changes (a cylinder); every round only gets other chords. When it stops again before its last note, the piano goes on from
  exactly that note, in B major, and has to find back when somebody turns the key. Then all together: the bass climbs an octave, a horn comes down through it, low voices sing along a bar late. At the end it stops where it stopped last year; the piano lays a chord under the note that is left. The tune is my own, no carol.
  *Not sure:* whether the turning key (a few soft ticks at 0:02 and 1:35) is understood, and whether the slow end is touching or eerie. The ear says cosy 69 %, eerie 5 %, and for the end alone 35 against 17.
- **Nearly Midnight.** Five church clocks strike twelve, each at its own pace; one can count along. All five meet once, by arithmetic, at 1:17, and are a D flat major chord with ninth and thirteenth. Before that somebody behind a closed window looks for the tune of the music box with one hand; on that
  stroke the window opens. It closes before the last note, and the late clock counts on alone. So the city has a carol of its own that exists nowhere else. *Not sure:* the lowest marks of the set, because of the dull sound through the window, which is the point. First version with a choir and organ behind a church door: 5.5, thrown away.
- **One Sailboat.** A drawbridge. Two marimbas interlock like gears with five and four teeth, the deck hums under every car, and the signal of the boat is the real one of the river, one long and one short: four beats and one, hence the five. The marimbas rise apart like the two leaves, the boat goes through the gap from left to
  right, they come down and lock. *Not sure:* the first minute is steady on purpose; whoever wants a tune waits until 1:26.
- **Holding Pattern.** The harmony goes up a major third, three times round is an octave. Every voice climbs a step or stays, all sing the same line in canon, and after twelve chords everything is where it was (checked by machine). Nobody plays the root, so the chords are cold; once, bar 18, the bass comes in and the same notes are warm.
  *Not sure:* the least memorable tune, and it is never silent.
- **Home Opener.** Nine innings of six bars, three outs each side; the visitors (guitar) ask, the park (organ) answers. In the seventh everybody stands up and the organist comes back a step higher. There is no bottom of the ninth, the home side is ahead: it ends on a question. Not heard inside the ballpark, which keeps its own organ.
- **Leaf by Leaf.** A crown of 96 guitar notes that comes round every sixteen bars; a note that has fallen stays away. Behind it, in the same octave and from the first bar, a slow line of strings nobody notices until the leaves are gone: the lake. That doubling is excused in the score.
- **Above Freezing.** Every drop falls at a wrong moment, and each time the pattern comes round its error is smaller, until the drops are a rhythm and the rhythm a tune. The bottom right corner of its picture shows order coming out of nothing.

## Decisions
- `rare=2` for the two holiday tracks: they have four weeks a year. Simulated with the real chooser and the 17 songs of this branch: whoever starts to play now meets one of them after 7 to 14 minutes (median), and in 35 to 78 % of the games it is the very first song.
- Six of seven can be heard on a clear night (all but Above Freezing): README and `music-1.md` ask for more of those.
- Once a Year and Nearly Midnight share their tune on purpose, otherwise no two of the set share a key, a metre and a lead.

## What others must know
- **New instrument** at the end of `music/studio/voices.py`: `cylinder`, a rounder music box with two teeth a note and a wooden case. The ear took the old one for a toy keyboard in 59 % of its guesses, this one in 12 %. The other instruments are untouched.
- **Bug, not mended by me:** `music/ear.py --install` forgets `requests`; `audiobox_aesthetics` then fails on import. Add it to the list in line 37.
- **Size:** with the sets of A and C the library comes to about 70 MB. `tests/sim/music.sim.mjs` allows 72.
- The two wishes I have: let the player start `nearly-midnight` at 23:58:43 on 24 and 31 December, if music is on and nothing is playing. Its five clocks then meet at midnight exactly. And if a bridge over the river ever goes up, `one-sailboat` is its music.

## Tests
On the state with the common branch as of `29bf27a`:
- `npx tsc --noEmit` clean; `tests/data.test.mjs` 7 of 7; 47 of 48 headless suites pass in one go, `music` 44 of 44. The one is `animals`: a pigeon in a wall. Run alone it passes twice here, and on the common branch without my work another check of it failed once (a goose 0.3 cm off the ground). It depends on chance, not on the songs.
- All seven files play in Chromium through an `<audio>` element and decode to the length in their JSON; first sound after 0.3 s.
- `tests/browser/music.cjs` does **not** get through on this machine: three checks pass, then the page runs out of memory (one Chrome process at 9.7 GB). The music branch without my work (`e00ca28`) crashes at the same place, so it is not the songs; I did not look further.

Merging, and what I decided there:
- `src/landmarks/wrigley/game/crowd.ts`: both the new loudness of the crowd and the line that keeps other music out of the ballpark.
- `docs/building.md`: both new chapters, Music and Races. The common branch also has an old unresolved conflict in that file (lines 88 to 92, one line twice, with its markers); it is mended in my branch.

## Approximate, for LOG.md
The bells are one model of a bronze bowl at five pitches, not recordings of real churches. Real drawbridges on this river open by radio and schedule, the horn signal is the one in the federal rules. Real clocks strike faster than one stroke in 4.5 to 10 seconds.
