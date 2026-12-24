# Composer D: two songs for streets by day, and the trailer's sound track

Branch `claude/v2-composer-d`. `claude/v2-music` and `claude/v2-tunes` are in the common branch, which is merged here. **Nobody has listened.** What is said about sound comes from the scores, the pictures, the checks and the ear.

## The songs

| Song | Tags | Key, metre, tempo | Lead | Length, size | Liking, making | Lowest ten seconds |
| --- | --- | --- | --- | --- | --- | --- |
| After You | busy street, day; also gold, dawn; houses and river at .3 | C major, then B flat, 4, 88 | violin and clarinet | 3:00, 2.07 MB | 7.5, 8.1 | 6.8, the first |
| The Way Back | houses, day; also gold; busy streets and park at .3 | A major, 4, 78 | reed piano, cello | 2:32, 1.5 MB | 7.4, 8.0 | 6.9 |

Both are `early`, so they come in the first half hour. Neither has a beat: a brush at most.

- **After You.** Two people come towards each other on a sidewalk: a violin from below, a clarinet from above, both with the same gait (a step, a quick step, and they stand). They meet at bar 28: both step left, both step right, both wait, both start at once. Then they are past each other, the violin high and the clarinet low, in another key, and the two tunes that were alone until then fit together.
- **The Way Back.** Eight houses, a bar each. The way home gets shorter each time one walks it: rounds of 8, 7 and 6 bars, then somebody on a porch tells a long story (cello) and the piano nods, then 5, 4, 3, 2, and the last round is the first house alone. *Not sure:* How Far Off also counts down, with thunder. The surface is another one.

**How often they come**, computed with the game's own chooser for a clear summer day on foot, after 40 minutes. Busy street by day: After You 43 %, Side Street 30 %, The Way Back 27 %. Houses by day: 41 % Side Street, 36 % The Way Back, 23 % After You. Before, only Side Street fitted either.
The journal's Music page lists both by itself, with their places and the line under the title.

## Borrowed tunes

By program against 17,256 files of pop, film and classical music (Lakh, clean part) and the folk collections of music21; by eye; and by a reader who had written none of it and got only the notes. The collection of game music that "tunes" used could not be found again, so games were checked by eye alone. Thrown out:

| Where | Too close to | Found by |
| --- | --- | --- |
| The Way Back, first draft | Moon River, 5 2' 1' | eye |
| The Way Back, second draft | Everybody Loves Somebody, seven notes | program |
| The Way Back, the story | Ain't No Sunshine, six notes and the rhythm | program and eye |
| After You, bar 7 | the end of the first line of Edelweiss, a likeness only | reader |
| Trailer, three notes at the small door | Song of Time (Zelda), the same note names, other direction | reader |

What is left are runs of five notes that dozens of songs share.

## The trailer

- **`TUNE`** is that of "tunes" with one change: the second half climbs once to a high note instead of touching the same top four times. The three notes at the small door end on another note, see above. The ear gives 7.78 and 8.41, before 7.75 and 8.41, which is no difference.
- **`trailer/soundtrack.m4a`**: 88.0 s, 2.5 MB, AAC 224 kbit/s, -14.1 LUFS, true peak -1.6 dB. Music and the noises of all 29 shots.
- **Cues** are the same: groove at 8, the bat at 23.5, calm at 40, F major at 52, the door at 76, the title at 80, silence at 85.5, the last note at 87.5.
- **How the noises were made.** `rig.cjs` played every shot and wrote down its sounds, without drawing (`--every 9999`), then `sound.cjs` and `mix.py` as always.
- **They belong to the game of today.** The finished film shows older versions of batting, golf, bags, fishing, tennis and basketball. Under those pictures a noise can be off by a few tenths of a second. I could not compare: the film is not in the repository.
- **Two shots no longer ran** because their games are new, and are mended: golf and bags. I looked at both on contact sheets. In golf the white aiming line shows in the first third of a second. The bat is made of single sounds now, and `music.py` finds it again.

## Size

35 songs are 74 MB. The check in `tests/sim/music.sim.mjs` allows 80 as agreed; it was 72. The averages (2.5 MB a song, 3.6 the largest) are unchanged.

## Tests

With the common branch as of 137f7070:
- `npx tsc --noEmit` clean, `tests/data.test.mjs` 15 of 15, all 35 scores without an error.
- `music` headless 49 of 49, `records` 20 of 20. `tests/browser/music.cjs` 15 of 15 and, with music off, 3 of 3. The browser suite ran shortly before the last merge.
- All 127 headless suites once: 122 pass.
  - `benches` (eight benches left out), `visit` (four locals that one walks through) fail in the same words on the common branch without my work.
  - `street` fails there too, at other places and with one more check: it differs from run to run.
  - `bottle` (the swash moved the bottle by 0.03 m, just too little) and `parade` (there at eight lights, nine are needed) failed once. Each passed twice more here and twice on the common branch. Both depend on chance that has no seed.
- Outside `music/`, `trailer/`, the songs and this folder I changed one line of `LOG.md` and the size in `tests/sim/music.sim.mjs`.

## Open

One listen by a person. If only two places: After You from 1:15 to 2:00 (they meet and pass), The Way Back from 1:05 to 1:40 (the story).
