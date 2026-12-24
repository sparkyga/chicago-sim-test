# Tunes: the other songs read for borrowed melodies

Branch `claude/v2-tunes`. Read: the 11 first songs and sets B and C, 26 songs (Right on Red came after the count of 25). Every lead, hook, bass figure and ostinato, transposed and in other meters.
**Twelve songs changed, eleven tunes** (Four Right Turns quotes Side B). Ids, names, tags, lengths, keys and forms are the same. No tune in the 26 is quoted from the public domain on purpose, so nothing stays for that reason. **Nobody has listened.**

## What was changed

| Song | Line | Too close to | How sure | Now |
| --- | --- | --- | --- | --- |
| First Light | the question, felt piano and cello: 3 5 2' 1' | the first four notes of Edelweiss, nearly its rhythm | compared with the notes | falls a fourth, leaps a seventh, late step down |
| Long Shadows | plucked tune: 5 7 3' 2' 7, and the horn with 1 3 6 5 3 | the second phrase of the Pokémon Center theme, same steps over the same chord, nearly the same rhythm | compared | 7 3' 5 2' 6. The last bars still forget it |
| Full Ahead | hook, first bar: E G A, G E | the last four beats of the Smoke on the Water riff. A first replacement was the Strange Days riff and went too | first from memory, second compared | A E G, C E |
| Right on Red | the tune at every speed: B E D, B F sharp | the middle of the Day Tripper riff, same key | compared | the low B is in the middle of each group, not first |
| Rain Delay | vibraphone, bar 24: 5 6 5 3 | Silent Night; also Silly Love Songs | first from memory, second compared | 3 5 7 2 |
| Home Opener | what the guitar asks, both forms: 5 3 5 6 5 3 2 | Camptown Races without its repeated notes, in a ballpark | from memory | a falling fourth, and again higher |
| Best of Three | every throw: 5 5 on the upbeat, a leap that grows, a step down | the gesture of Happy Birthday | from memory, a likeness of gesture | half a beat in the air before the ball lands, then a fall of a third or more |
| Whose Turn Is It | guitar: flat 3 4 5, 6 5 4 2 in G dorian and in three | Greensleeves | compared | flat 3 5 4, 6 4 5 2 |
| One Sailboat | the boat: 3 3 5 6 1' | the first five notes of Mo Li Hua, other rhythm | from memory | 3 3 6 5 1' |
| Side B | the turn and the leap: 3 4 sharp 2 3 1' | the beginning of the waltz Fascination, same contour | from memory, notes not found | the turn goes down first |
| Four Right Turns | the record in the window, forwards and backwards | the same, since it is Side B | as above | follows Side B |
| Lake Effect | third line of the tune: 2 1 6 5 6 1 in three | a line of Mull of Kintyre | compared | 7 6 1 5 3 |

## Read and left alone

| Song | Line | Why it stays |
| --- | --- | --- |
| Late Train | trumpet call 3 2 1 6 | four notes, also in A Natural Woman and in over 240 other songs of the reference. The whole call is in none |
| Porch Light | bass down the scale | the bass of A Whiter Shade of Pale and Bach's Air goes this way, with two notes to a chord. Common property; no melody of either is near |
| Bucket Brigade | first call 5 6 1' 6 5 | in over 100 songs. The first four notes are also those of Never Gonna Give You Up, but it falls back where that one leaps |
| Holding Pattern | tune 1 5 6 3 in its own key | the steps of Pachelbel's bass, but in a long-short rhythm and changing key after four notes |
| Low Pass | 3 2 1 5 in the strings | the notes of one quarter of the Westminster chimes, in the rhythm 3 1 2 2 |
| Rain Delay | falling 7 5 3 2 of the window | a broken major ninth. It might be near Christmas Time Is Here; I could not find the notes of that song |

Side Street, High Rise, No Wake, Once a Year, Nearly Midnight, Leaf by Leaf, Above Freezing, Green to Ashland and Nothing Biting: only agreements of a few notes, nothing one would name.

## For the lead

1. **The trailer** had the Pokémon Center phrase too (`TUNE` in `trailer/music.py`, and its echoes at 1, 40, 76 and 80 s). All of them have the new line now, close to that of Long Shadows, with the same beats and length. Its own check finds no rubs. I did not make the sound or the film again.
2. **Size.** The job said 72 MB at most and 71.4 now; it was 74.0, since Right on Red came later. My twelve songs are therefore written with MP3 quality 6 instead of 5 (`t.quality = 6` in the score, read by `render.py`), about an eighth smaller, and all together are 70.4 MB. For the ten songs I measured both ways the ear gives the same marks within 0.02. Meanwhile the common branch allows 80 MB. If 74 is fine, take the line out of the twelve scores and render them again, about six minutes.

## How it was compared

- By eye and memory, as steps of the scale.
- By program: intervals exactly, rhythm up to tempo, five to seven notes, against 13,700 named files of pop, film and classical music (the clean part of the Lakh MIDI collection) and 1,970 of games, films, carols and hymns. Neither is complete, and neither is in the repository.
- The new lines went through the same comparison. Matches of four or five notes remain, as in any tune.

## Checks

| Song | Liking, making before | Now |
| --- | --- | --- |
| First Light | 7.23, 7.87 | 7.20, 7.86 |
| Long Shadows | 7.51, 8.24 | 7.54, 8.24 |
| Full Ahead | 7.71, 8.35 | 7.71, 8.34 |
| Right on Red | 7.72, 8.25 | 7.72, 8.24 |
| Rain Delay | 7.29, 7.95 | 7.30, 7.96 |
| Home Opener | 7.7, 8.4 | 7.70, 8.37 |
| Best of Three | 7.6, 8.2 | 7.58, 8.24 |
| Whose Turn Is It | 7.5, 8.2 | 7.55, 8.17 |
| One Sailboat | 7.5, 8.0 | 7.42, 7.99 |
| Side B | 7.2, 7.6 | 7.21, 7.65 |
| Four Right Turns | 7.1, 7.9 | 7.14, 7.91 |
| Lake Effect | 7.06, 7.83 | 7.08, 7.84 |

"Before" is from the reports of the composers. No errors in `music/check.py`, all 33 scores. In Side B the new notes made the splice of the stuck groove click; it has a short fade there now.
On the merged state: `tsc` clean, data tests 15 of 15, `music` headless 49 of 49, in the browser 15 and 3. The other suites were not run; nothing outside `music/` and `public/music` changed.

If somebody listens to only three: First Light, Right on Red, Home Opener.
