# Music: hand-over to a fresh session

Branch `wt/music`, commit `878033f`. It has the studio in `music/` (Python, numpy and scipy only). There are **no tracks, no `check.py`, no `render.py`, no README, no
player and no tests yet**. `reports/music-1.md` (the go for composers) is not written: it needs steps 1 to 3 below. The brief stays `briefs/music.md`.

## What is built, and how far it was tried
- `music/studio/dsp.py` pitch, seeded chance (`dice("name", 3)`), filters, EQ, `modes()` (sum of dying sines as a matrix product), wavetables, `warp` for bends and tape.
- `theory.py` note names, scales, chord symbols (`Gmaj7#11/D`), `voicing()` (searches clean voicings with little movement, no minor ninths, wide gaps low down), `line()` (text
  melodies with bar line checks, also as scale steps) and `Line` (steps, slow, flip, back, cut, only).
- `voices.py` felt piano, piano, rhodes, wurli, organ, vibes, marimba, kalimba, celesta, musicbox, glass, bowl, nylon, guitar, harp, pluck (trailer), upright, bass (trailer), sub, pad,
  saws, strings, choir; whole phrases with breath and slurs: flute, clarinet, horn, trumpet, cello, lead.
- `drums.py` kick, clap, hat, shaker, rim, conga, tom, brush, snare, ride, crash, tick, joint (rail gap); places: rain, waves, crickets, train, crackle, wind, radiator, hiss.
- `rooms.py` five rooms by convolution (room, plate, hall, church, sky), tape echo, tape, chorus, wander, tremolo, leslie, drive, sweep, ducks (kick), width, squash (not used yet).
- `desk.py` `Track` (tempo, `breathe`, swing, lead sheet `chords("| Dmaj9 | . | Bm11 |")`, tags for the player) and `Part` (`play chord hold comp arp roots drops beat hit bed ride rest`).
  `level` is measured, not guessed: 0 is the lead, -9 is 9 LU below it while it plays. `render()` also says per part how much of it is covered by others (`heard`, 0 to 1).
- `master.py` LUFS (BS.1770), loudness range, true peak, balance against a reference curve with at most 3 dB of correction, limiter, MP3 by ffmpeg, `load()`.
- `audition.py` numbers and a picture for one instrument, `sheet.py` many on one picture. Both write PNGs that can be read as images.

Tried: every instrument makes sound without clicks at the end; spectra, decay and tuning of about 35 notes were looked at in pictures. One test piece (4 bars, felt, pad, upright, horn, tick)
went through the whole desk: 21 s of music took 14 s on the overloaded machine, MP3 at -20.0 LUFS, -2.7 dBTP, 83 kbit/s.
Not tried: a long track, determinism (same file twice), most effects inside a mix, `flip/back/drops/comp/arp/rest`, swing. Nobody has listened to anything.

```python
import sys; sys.path.insert(0, "music")
from studio import *; from studio import master
t = Track("Test", bpm=66, key="D major", seed=1, where="lake park:.5", hour="dawn", sky="clear fog")
t.chords("| Dmaj9 | Bm11 | Gmaj9 | A9sus4 |"); t.breathe(4, .03)
t.part("felt", level=0, pedal=True, room=-14, hall=-9).play(0, "f#4:1 a4 d5:2 | c#5:3 b4:1 | a4:4 | - e4:3", v=(.4, .6, .45))
t.part("pad", level=-9, hall=-6).hold(0, 4, 4, 52, 74, v=.5)
x, facts = t.render(); master.mp3(x, Path("public/music/test.mp3"), "Test"); print(facts["heard"])
```

## What was found
- Measured on the trailer's music, as the sound to stay close to: -15.4 LUFS, range 5.8 LU, true peak -3.0. Its calm parts, dB per octave band against the whole, 63 Hz to 8 kHz:
  -6 -9 -6 -6 -11 -20 -23 -27. House parts: -3 -8 -8 -10 -12 -18 -21 -21. The curves CALM and GROOVE in `master.py` come from these. Literature gives about -6 dB per octave.
- Why the calm game music works (own knowledge; a search confirmed only piano and strings, a muted, slightly detuned piano, long silences and random gaps of up to 10 or 20 minutes):
  short questions without answers, rests longer than phrases, major sevenths, added ninths and sus chords, no V-I endings, one or two layers that come and go, dark top, long rooms,
  slight wobble, quiet dynamics, starting when nothing happens.
- **File format is not verified.** `canPlayType` in the test browser never got a free slot. MP3 is the plan (every browser should play it). Check first: `audio/mpeg` and a real file.
- `src/core/audio.ts`: one object `audio`. `start()` comes from a click and makes `out` (gain) -> compressor -> speakers. `hush()` fades `out` to 0 while a menu is open, `sleep()` suspends
  the context on `document.hidden`. Context and nodes are private, so music needs a small addition: a gain of its own into the compressor beside `out` (the Music page must sound while
  `out` is hushed), multiplied with the main volume.
- Hooks in the game: `g.each.push(dt => …)` runs always, also on the start screen; `g.act?.title` ("Fishing" and others); `g.inside`; `g.stage.conditions` and `g.stage.air.sunElevation`;
  `g.garage.def?.kind`, `.riding`, `.flying`; `chicagoHour()`; `Ambience.sense()` already works out lake, street, expressway and green (private: make it readable, do not sense twice).
- Places that seem to have music of their own, found by search, not read yet: `musicbox/score.ts`, `musicbox/show.ts`, `zoo/carousel.ts`, `wrigley/game/crowd.ts`, `shows/kit.ts`.
- In Node there is no AudioContext and the HUD is a stand-in, so the choosing must be a pure function apart from the playing.
- `reports/hud-1.md` (`g.pages.add`, `g.options.add`) was not there yet.

## What was decided
- One file per track, `music/tracks/<name>.py`. Rendering writes `public/music/<id>.mp3` and one small JSON per track, read with `import.meta.glob`, so composers never touch the same file.
- 44.1 kHz stereo, MP3 quality 5: about 83 to 110 kbit/s, so 24 tracks of 3 minutes are about 45 to 60 MB. Calm tracks -20 LUFS, grooves about -18, races about -16, peaks below -1 dBTP.
- Player: two lasting `<audio>` elements, unlocked by a tiny silent sound inside the click on Start (iPhones), each through `createMediaElementSource`, a lowpass and a gain; `src` is set only when a
  track starts. Pause them on `document.hidden`, do not rely on the suspended context alone.
- Choosing: weight = rarity x match of `where hour sky days doing` (tags in `desk.py`). Named and true counts about three times as much as "does not matter", named and false is 0. `after` is the number
  of minutes played before a track may come. Not among the last eight, nothing in the first one to two minutes, gaps of 1 to 5 minutes by the setting, 1.5 times as long at night.
- A track finishes unless a race starts or a hall has its own music: then 3 to 4 s of fade. Indoors in the wrong place: lowpass near 900 Hz and -4 dB. Duck about 5 dB under speech and fanfares.
- Others say what they do through a small call or an optional `music` field on `Act` (`none`, `race`, `calm`, `light`). Found tracks live in `store.data.counts['song:<id>']`.

| First eight | Mood | Key, tempo | Idea |
| --- | --- | --- | --- |
| First Light | lake, morning | D lydian, 58, free | felt piano alone, three notes and a wait; glass, then strings as the sun comes |
| Side Street | houses, afternoon | G, 84, light swing | nylon guitar picking, clarinet answers, upright, brushes, five-bar phrases |
| Long Shadows | park, golden hour | F, 60 | the trailer's tune (steps 5 7 3' 2' 7) at half speed in pieces, rhodes, pad, horn |
| Late Train | night L ride | E dorian, 78 | muted guitar with echo, rail joints as rhythm, sub, rhodes, a far trumpet |
| (rain, no name yet) | rain | A flat, 54 | vibes and piano as drops (`drops`), tape strings, rain very low |
| (snow, no name yet) | first snow | B or E, 50, in three | celesta, music box, "oo" choir, almost nothing |
| No Wake | on the water | B flat, 6/8, 52 | rocking kalimba or marimba, analog pad that swells |
| Full Ahead | race | 124 to 126 | the trailer's house, faster and leaner, at full strength from the first bar |

## Plan
1. `render.py` (one track, `--only`, `--stems`) and `check.py` with limits that fail: loudness over time, balance, 2 to 5 kHz resonances, 200 to 400 Hz, clicks, clipping, DC, stereo, tuning, rubs and low
   intervals, density, longest silence, repetition, register, length, ending; piano roll and spectrogram (`picture.py` has both). About 400 lines.
2. First Light and Late Train, at least three rounds each. They will show what the studio lacks.
3. `music/README.md`, commit, `reports/music-1.md`, tell the lead: composers can start.
4. `src/core/music.ts`, settings, Music page, `unlock(id)`, `discs`; headless suite (a simulated day) and browser suite (starts, ducks, fades, stops when hidden, no download when off).
5. The other six tracks. Radio only if all of that is excellent.

## Traps
- Low loudness of one band is easy to miss: the test piece was 14 dB below the reference at 4 kHz and the master may lift only 3. Felt, pad and bass alone are too dark; add glass, air or brushes.
- `level` measures the loud moments of a part, after `ride`. A part that is faded down for most of the piece is still set by its loudest stretch.
- The choir on "oo" is nearly a sine (second overtone at -33 dB). Mix in "oh" or widen the first two tones in `VOWEL`.
- `Part.play` handles `~` (ring) clumsily; tidy it. Music ends with the last bar of `chords()` plus `tail` seconds, so write the empty bars at the end too.
- `slot web` can wait for minutes. Give every call a timeout and use pictures from Python meanwhile.
