#!/bin/bash
# three films at a time: benches-par.sh "id opts" "id opts" ...
. .v2/setup >/dev/null 2>&1
n=0; for a in "$@"; do set -- $a; f=$1; shift; timeout 170 node .v2/tools/benches-film.cjs $OUT/$f.png $@ 2>&1 | tail -3 & n=$((n+1)); [ $((n % 3)) = 0 ] && wait; done; wait
