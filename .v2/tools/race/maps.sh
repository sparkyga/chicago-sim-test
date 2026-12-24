#!/bin/bash
# The driven lines from all.sh on masks from mask.mjs, on one sheet:   .v2/tools/race/maps.sh out.png mask:scale:course ...
cd "$(git rev-parse --show-toplevel)"; . .v2/setup > /dev/null; out=$1; shift; i=0; for a in "$@"; do IFS=: read m s c <<< "$a"; .venv/bin/python .v2/tools/race/mask.py $OUT/$m.json $OUT/sheet$i.png $s $OUT/tr-$c.json $OUT/tr-$c.gates; i=$((i+1)); done
.venv/bin/python - $out $i <<'P'
import sys
from PIL import Image
a = [Image.open(f'/tmp/v2out/sheet{k}.png').convert('RGB') for k in range(int(sys.argv[2]))]
im = Image.new('RGB', (sum(i.width for i in a), max(i.height for i in a))); x = 0
for i in a: im.paste(i, (x, 0)); x += i.width
im.save(sys.argv[1]); print(im.size)
P
