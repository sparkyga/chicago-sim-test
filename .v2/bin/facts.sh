#!/bin/bash
# facts.sh: from the lines of the helpers ($OUT/facts/*.jsonl) to drawn fronts, names, boards. Prints what is left out into $OUT/facts/out.txt
.venv/bin/python .v2/bin/facts.fronts.py $OUT/facts/*.jsonl > $OUT/facts/out.txt; tail -1 $OUT/facts/out.txt; node .v2/bin/pages.mjs $OUT/pages2.json > /dev/null; .venv/bin/python .v2/bin/facts.old.py; .venv/bin/python .v2/bin/facts.fronts.py $OUT/facts/*.jsonl > $OUT/facts/out.txt; python3 .v2/bin/facts.today.py; python3 -I pipeline/boards.py | tail -1; node_modules/.bin/tsc --noEmit -p . | cut -c1-260
