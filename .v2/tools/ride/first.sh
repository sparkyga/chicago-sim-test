#!/bin/bash
# First person on every vehicle: standing, riding, in a left turn, looking down.   first.sh out-prefix size "ids for sheet 1" "ids for sheet 2" [more options of pic.cjs]
cd "$(dirname "$0")/../../.."; . .v2/setup >/dev/null 2>&1; O=$1; S=$2; A=$3; B=$4; shift 4; MORE=("$@")
sheet() { local out=$1 a=() i; shift; for i in $*; do
  local lift=""; case $i in heli|lcar) lift="drive(['Space'],1.6);";; esac
  a+=("$i::await on('$i', undefined, true); run(0.8); own()" "$i go::$lift drive(['KeyW'],1.6); own()" "$i left::keys(['KeyW','KeyA']); run(0.8); own()" "$i down::keys(['KeyW','KeyA'],false); P.pitch=-0.75; run(0.1); own()"); done
  slot web node .v2/tools/ride/pic.cjs $out --cols 4 --size $S "${MORE[@]}" "${a[@]}"; }
(SIM_OUT=$OUT/sim sheet $O-1.png $A) & (SIM_OUT=$OUT/sim2 sheet $O-2.png $B) & wait
