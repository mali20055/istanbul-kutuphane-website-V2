#!/usr/bin/env bash
# Yeni mimari model:  ./model.sh <klasör> [--hizli] [ad ...]     (modeller/<klasör>/build.py)
set -euo pipefail; cd "$(dirname "$0")"; k=$1; shift
PY=${IST3D_PY:-/tmp/claude-0/s/969133187272/scratchpad/bvenv/bin/python}; export LD_LIBRARY_PATH="$(dirname "$PY")/../lib:${LD_LIBRARY_PATH:-}"
export IST3D_FOTO=${IST3D_FOTO:-/home/user/istanbul-donemler-referans/asset-research/ucretsiz/ortak/doku/PolyHaven} PYTHONPATH="$PWD/kit"
mkdir -p "modeller/$k/taslak" .ara; "$PY" -u "modeller/$k/build.py" "$@" 2>&1 | grep -vE "^(Info|Blender|.*Draco|.*glTF|[0-9:]+ \| INFO)" 
