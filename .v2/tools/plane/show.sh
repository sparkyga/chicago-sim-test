#!/bin/bash
# The August show, seen from the sand.   .v2/tools/plane/show.sh out.png view ...   (views as in tests/tools/shot.cjs, such as "js:sim.advance(4,1/30)")
out=$1; shift
exec slot web node tests/tools/shot.cjs "$out" --cols ${COLS_N:-3} --size ${SIZE:-960x540} --pre "sim.game.settings.life=1; sim.game.outside=()=>{}; sim.stage.conditions.time=new Date('2026-08-15T14:00:00-05:00'); { const put = sim.hud.put.bind(sim.hud); sim.hud.put = (n, s) => { if (!/^Unlocked|^New in/.test(n.textContent)) put(n, s); }; }" "$@"
