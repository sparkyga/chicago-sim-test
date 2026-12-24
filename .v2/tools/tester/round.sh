#!/bin/bash
# round.sh TAG   everything for the state of the worktree in /tmp/v2out/run: types, data, headless (three at a time), build, browser (three at a time). Logs in /tmp/v2out/log/TAG
T=$1; R=/tmp/v2out/run; L=/tmp/v2out/log/$T; mkdir -p $L; cd $R || exit 1
echo "state $(git log -1 --format='%h %s' | cut -c1-120)" > $L/summary.txt
npx tsc --noEmit > $L/tsc.txt 2>&1 && echo "types ok" >> $L/summary.txt || echo "TYPES FAIL" >> $L/summary.txt
node --test tests/data.test.mjs 2>&1 | grep -E "^# (pass|fail)" | paste -sd' ' >> $L/summary.txt
SIM_OUT=/tmp/v2out/simRound node tests/sim/run.mjs > $L/sim.txt 2>&1; echo "headless: $(grep -cE '^---' $L/sim.txt) suites, failed: $(grep -E '^--- .*FAILED' $L/sim.txt | awk '{print $2}' | paste -sd' ')" >> $L/summary.txt
[ "$2" = sim ] && { echo "ROUND DONE" >> $L/summary.txt; exit 0; }
npx vite build --logLevel error --outDir /tmp/v2out/site-$T > $L/build.txt 2>&1 && echo "built, $(du -sh /tmp/v2out/site-$T | cut -f1)" >> $L/summary.txt || echo "BUILD FAILS" >> $L/summary.txt
export PORT=5199; URL=http://localhost:$PORT/; cat > /tmp/v2out/serve-run.mjs <<X
import { mergeConfig } from '$R/node_modules/vite/dist/node/index.js';
import base from '$R/vite.config.ts';
export default mergeConfig(base, { root: '$R', cacheDir: '/tmp/v2out/vite-run', server: { port: $PORT, strictPort: true, hmr: false } });
X
setsid nohup node node_modules/vite/bin/vite.js --config /tmp/v2out/serve-run.mjs > $L/serve.txt 2>&1 < /dev/null & SP=$!
for i in $(seq 1 60); do curl -s -m 5 -o /dev/null $URL && break; sleep 0.5; done
ls tests/browser/*.cjs | xargs -n1 basename | sed 's/\.cjs//' | grep -v '^lib$' > $L/list.txt
one() { while true; do n=$(flock $L/list.txt sh -c "head -1 $L/list.txt; sed -i 1d $L/list.txt"); [ -n "$n" ] || break; s=$(date +%s); URL=$URL timeout 600 node tests/browser/$n.cjs > $L/$n.txt 2>&1; c=$?; echo "$n exit $c $(( $(date +%s)-s ))s: $(tail -1 $L/$n.txt | cut -c1-120)" >> $L/browser.txt; [ $c = 0 ] || grep -E '^FAIL' $L/$n.txt | cut -c1-300 | sed "s/^/   $n: /" >> $L/browser.txt; done; }
one & one & one & wait %2 %3 %4 2>/dev/null; wait $(jobs -p | grep -v "^$SP$") 2>/dev/null
kill $SP 2>/dev/null
echo "browser: $(grep -c ' exit ' $L/browser.txt) suites, failed: $(grep -E ' exit [1-9]' $L/browser.txt | awk '{print $1}' | paste -sd' ')" >> $L/summary.txt; echo "ROUND DONE" >> $L/summary.txt
