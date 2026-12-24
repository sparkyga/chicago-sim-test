#!/bin/bash
# Drives the courses with the bot, four at a time, and draws where it went:   .v2/tools/race/all.sh [ids]   (pictures: $OUT/tr-<id>.png)
cd "$(git rev-parse --show-toplevel)"; . .v2/setup > /dev/null; one() { SIM_OUT=$OUT/g-$1 timeout 110 node .v2/tools/race/go.mjs .v2/tools/race/drive.mjs $1 --path $OUT/tr-$1.json; }; export -f one
printf '%s\n' ${@:-oval oval-back hairpins hairpins-back harbor harbor-back river dipper} | xargs -P 4 -I{} bash -c 'one {}'
