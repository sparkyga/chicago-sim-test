#!/bin/bash
# Searches fast lines for the bot, three courses at a time, and writes them into tests/sim/lines.json:   .v2/tools/race/tune.sh seconds id ...
cd "$(git rev-parse --show-toplevel)"; . .v2/setup > /dev/null; mkdir -p $OUT/lines; export T=$1; shift
one() { SIM_OUT=$OUT/g-$1 timeout $((T + 60)) node .v2/tools/race/go.mjs .v2/tools/race/tune.mjs $1 $T $OUT/lines/$1.json $OUT/lines/$1.json 2>&1 | tail -4; }; export -f one
printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'one {}'
python3 -I -c "
import json, os, sys
f = 'tests/sim/lines.json'; a = json.load(open(f)) if os.path.exists(f) else {}
for i in sys.argv[1:]: a[i] = json.load(open(f'/tmp/v2out/lines/{i}.json'))
open(f, 'w').write('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in sorted(a.items())) + '\n}\n')" "$@"
