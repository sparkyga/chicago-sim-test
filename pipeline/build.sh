#!/usr/bin/env bash
# Rebuild public/data from scratch. Everything stays inside this folder.
#   pipeline/build.sh            all steps (downloads about 5 GB the first time)
#   pipeline/build.sh process    skip the downloads
#   pipeline/build.sh pack       only repack the finished geometry
set -euo pipefail
cd "$(dirname "$0")/.."
PY=".venv/bin/python -I"
run() { echo "== $1 ${*:2}"; $PY "pipeline/$1.py" "${@:2}"; }

# The copy of the list is made last, so a broken install is done again.
if ! cmp -s pipeline/requirements.txt .venv/requirements.txt; then
  rm -rf .venv
  python3 -m venv .venv
  .venv/bin/pip install -q -r pipeline/requirements.txt
  cp pipeline/requirements.txt .venv/
fi

step="${1:-all}"
if [ "$step" = all ]; then
  run fetch_osm
  run fetch_footprints & a=$!
  run fetch_dem & b=$!
  run lidar_index
  run fetch_lidar
  run fetch_beyond
  run fetch_2022
  run fetch_now
  wait $a; wait $b
fi
if [ "$step" = all ] || [ "$step" = process ]; then
  run extract_osm & a=$!
  run extract_lake & b=$!
  run rasterize_lidar
  wait $a; wait $b
  run extract_beyond
  run raster_beyond --raster
fi
if [ "$step" = all ] || [ "$step" = process ] || [ "$step" = geometry ]; then
  run prepare_dem
  run measure_roads
  run paint_streets & a=$!
  run build_layers
  wait $a
  run grade_streets
  run raster_beyond --ground
  run build_decks & a=$!
  run build_buildings & b=$!
  wait $a; wait $b
  run build_facades
  run build_ground
  run build_props
  run build_curbs
  run build_names
  run build_streets & a=$!
  run build_courts & c=$!
  run beyond_houses
  run build_skyline
  run build_beyond
  wait $a; wait $c
fi
run write_chunks
run renew  # what changed since: today.json, made by renew_find.py
run build_houses
run build_green
run build_fences # knows where hand-built places have fences from hands.json, which tests/tools/hands.mjs writes
run build_alleys # knows from alleys.json where the finished game has something in the way of a pole, which tests/tools/poles.mjs writes
run build_street # the same for what stands along the streets: street.json, which tests/tools/things.mjs writes
# On the finished tiles, in this order; each leaves a mark and changes nothing the second time.
run build_oakramp  # traffic through the road tunnel at Oak Street, which the network leaves out: streets.bin
run build_walks    # paths without a gray rim, things out of the way on sidewalks: walks.json
run build_paths    # gravel off asphalt and stone in the parks: paths.json
run build_quays    # paths and lawn at the river and the harbors, level
run build_rounds   # paving where a house stands on the walk: rounds.json
run build_wider    # sidewalks at least a metre and a half wide beside lawns and houses: wider.json
run build_shards   # loose grey triangles in lawns and lanes, stripes over stripes, a bank in the lanes at Ashland: shards.json
run build_passages # points of the ground beside the tunnels
run fetch_roofs    # the county's picture from the air, five minutes
run build_roofs    # the color of every roof, in the order of houses.bin
# Movement of people, from recordings that are not downloaded by this script (pipeline/moves.py says where they come from).
if [ -f data/raw/moves/cmu_2020_dfe3e9e0.h5 ]; then run moves; fi
