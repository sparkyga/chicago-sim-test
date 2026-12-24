# Music: hand-over

Branch `claude/v2-music`. The job is finished; this is for whoever goes on with it. The whole report is `music.md`, the guide for writing songs `music/README.md`, the words for other builders "Music" in `docs/building.md`.

## Done
- **Studio** `music/`: `render.py` plays a score, checks it and writes the MP3, `check.py` reads all scores in seconds, `ear.py` gives a second opinion (`--install` once, 4 GB outside the repository).
- **Player** `src/core/music.ts` (which song when, two players that fade) and `src/game/soundtrack.ts` (what the game knows about the moment, settings, journal page).
- **33 songs**, 70 MB. Three files each: `music/tracks/<id>.py`, `public/music/<id>.mp3`, `src/core/songs/<id>.json`.

## Tested
On the last state (common branch at bc5ad064): types, data tests, all 33 scores, headless `music` and `records`, in the browser `music`, `sound`, `start`, `races`. The full headless run was on an older state, see `music.md`.

## Open, most important first
1. Somebody has to listen. Nobody has heard a note.
2. iPhone, Safari and Firefox: does the first touch free both players, does the music of other apps go on.
3. The trailer has a phrase that is too close to known tunes, see `tunes.md`. It was not touched here.
4. A song for a busy street by day, and one for the L by day. Both have to fit into the 72 MB at which `tests/sim/music.sim.mjs` stops: 1.6 MB are left.

## Traps
- A change in `voices.py`, `drums.py`, `dsp.py`, `theory.py` or `desk.py` changes every song that is rendered again. New instruments go to the end of the file.
- After a change render, and commit score, MP3 and JSON together. The same score gives the same bytes; if it does not, something in the studio has changed.
- Every new tune needs somebody else who looks for its famous twin. The figures that are taken are in `music/README.md`.
- New kinds of acts: `music: '...'` or `game` in the act is enough. Without either the title decides, and the soundtrack takes it for a walk.
- After a merge restart the game server, or it goes on serving files that are gone.
- On a song that is stopped the download ends with an error in the browser. That is meant.

## How to go on
```bash
. .v2/setup; .venv/bin/python music/check.py            # all scores, seconds
.venv/bin/python music/render.py <id>                   # half a minute to a minute
.venv/bin/python music/ear.py --long public/music/<id>.mp3
node tests/sim/run.mjs music; URL=$URL node tests/browser/music.cjs
```
