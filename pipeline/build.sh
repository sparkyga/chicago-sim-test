#!/usr/bin/env bash
# Rebuild public/data from scratch. Everything stays inside this folder.
#   pipeline/build.sh            all steps (downloads about 3 GB the first time)
#   pipeline/build.sh process    skip the downloads
#   pipeline/build.sh pack       only repack the finished geometry
set -euo pipefail
cd "$(dirname "$0")/.."
PY=".venv/bin/python -I"
run() { echo "== $1 ${*:2}"; $PY "pipeline/$1.py" "${@:2}"; }

if [ ! -x .venv/bin/python ]; then
  python3 -m venv .venv
  .venv/bin/pip install -q -r pipeline/requirements.txt
fi

step="${1:-all}"
if [ "$step" = all ]; then
  run fetch_osm
  run fetch_footprints & a=$!
  run fetch_dem & b=$!
  run lidar_index
  run fetch_lidar
  wait $a; wait $b
fi
if [ "$step" = all ] || [ "$step" = process ]; then
  run extract_osm & a=$!
  run extract_lake & b=$!
  run rasterize_lidar
  wait $a; wait $b
fi
if [ "$step" = all ] || [ "$step" = process ] || [ "$step" = geometry ]; then
  run prepare_dem
  { run measure_roads; run build_layers; run build_decks; } & a=$!
  { run build_buildings; run build_facades; } & b=$!
  wait $a; wait $b
  run build_ground
  run build_props
  run build_names
fi
run write_chunks
