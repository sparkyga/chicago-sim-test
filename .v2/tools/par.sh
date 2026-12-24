#!/bin/bash
# par.sh name…  browser suites, two at a time, logs in $OUT/log
mkdir -p $OUT/log
one() { s=$(date +%s); .v2/bin/slot web timeout 540 node tests/browser/$1.cjs > $OUT/log/$1.txt 2>&1; echo "$1 exit $? $(( $(date +%s)-s ))s: $(tail -1 $OUT/log/$1.txt)"; grep -A3 -E 'FAIL' $OUT/log/$1.txt; }
for n in "$@"; do one $n & done; wait
