#!/bin/bash
# Film strips of all moves at once:   .v2/tools/hoops/films.sh [folder]      (first: . .v2/setup)
O=${1:-$OUT/m}; mkdir -p $O; F="--with .v2/tools/hoops/film.ts --sides ${SIDES:-side,quarter,front} --n ${N:-13} --size ${SIZE:-112x196}"
one() { local f=$1; shift; local a=(); for m in "$@"; do a+=("pose:(t) => X.move('$m', t)"); done; SIM_OUT=$OUT/film-$f node tests/tools/strip.mjs $O/$f.png $F "${a[@]}" > $O/$f.log 2>&1; }
[ -n "$2" ] && { one some "${@:2}"; cat $O/some.log | grep -v "k triangles"; exit; }
one jump jump sag & one run layup dunk & one style under hook back & wait
one hold crate reach hip low scoop chalk &
wait; cat $O/*.log | grep -v "k triangles"
