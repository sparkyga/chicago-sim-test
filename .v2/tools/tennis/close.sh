#!/bin/bash
# .v2/tools/tennis/close.sh move "t0,t1,…" [sides]    large pictures of single moments of a move (seconds from the ball) into $OUT/c-<move>.png
cd "$(git rev-parse --show-toplevel)"
F=$(grep -A2 "^const $1: Key" src/landmarks/courts/strokes.ts | grep -o "t: -[0-9.]*" | head -1 | cut -c4-); F=${F:--0.8}
A=$(node -e "console.log('$2'.split(',').map((t) => (Number(t) - ($F)).toFixed(3)).join(','))")
SIM_OUT=$SIM_OUT-c$1 node tests/tools/strip.mjs $OUT/c-$1.png --sides ${3:-side,quarter,behind} --at $A --size ${SIZE:-240x290} --zoom ${ZOOM:-0.86} --with .v2/tools/tennis/film.ts "body:X.play('$1', b, t, F)" 2>&1 | tail -1
