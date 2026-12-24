#!/bin/bash
# .v2/tools/tennis/strip.sh move [move …]    film strips of the moves in src/landmarks/courts/strokes.ts into $OUT/s-<move>.png. SIDES, N, EXTRA change the picture.
cd "$(git rev-parse --show-toplevel)"
one() { node tests/tools/strip.mjs $OUT/s-$1.png --sides ${SIDES:-side,quarter,behind} --n ${N:-12} --trail ${EXTRA} --with .v2/tools/tennis/film.ts "body:X.play('$1', b, t, F)" --to $(node -e "console.log({forehand:1.44,backhand:1.44,serve:2.2,volley:0.9,backvolley:0.9,soft:1.25,backsoft:1.25,smash:1.2,ready:0.55,drop:1.4,chop:1.1,backchop:1.1,under:1.77}['$1'])") 2>&1 | tail -1; }
SIM_OUT0=$SIM_OUT; for m in "$@"; do SIM_OUT=$SIM_OUT0-$m one $m & done; wait
