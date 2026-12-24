#!/bin/bash
# run.sh name [options...]: looks at name.look.js, writes $OUT/name.jpg
L=$(cd "$(dirname "$0")" && pwd); cd "$L/../../.." && . .v2/setup >/dev/null 2>&1
n=$1; shift
slot web timeout 170 node $L/look.cjs $OUT/$n.jpg --cols ${COLS2:-2} --w ${W:-960} "$@" $L/$n.look.js
