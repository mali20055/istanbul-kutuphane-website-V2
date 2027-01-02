#!/bin/bash
# Alev karelerini baştan üretir: uret.sh <geçici klasör>. Yaklaşık yarım saat, 250 MB geçici yer. Sonra: node atlas.mjs <geçici klasör>
set -e; cd "$(dirname "$0")"; C=$1; mkdir -p "$C"
g++ -O3 -march=native -fopenmp -ffast-math alev.cpp -o "$C/alev"
kos() { ad=$1; shift; echo "{\"en\":$1}" > "$C/$ad.json"; "$C/alev" "$ad" "$C/$ad.bin" en="$@"; }
kos mesale 0.95 boy=1.9 nx=56 r=.19 zst=.3 dag=.0014 wi=.5 ara=.9 kap=26 B=14 cfl=3
kos buyuk 1.85 boy=2.8 nx=88 r=.58 zst=.31 dag=.002 ara=1.2 gir=.06 B=13 cfl=3 kap=13
kos su 2.6 boy=1.6 nx=96 r=1.15 zst=.54 dag=.003 wi=.09 ara=1.75 B=12 cfl=3
