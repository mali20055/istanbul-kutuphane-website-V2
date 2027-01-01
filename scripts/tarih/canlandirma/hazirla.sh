#!/usr/bin/env bash
# Netleştirilmiş 2560x1440 kareleri (K-89) site için kodlar: büyük ekrana 1440p, telefona ve küçük ekrana 1080p; ses ayrı mp3.
# hazirla.sh <kare klasörü> <ses kaynağı.mp4> <kimlik> [sesin başından atlanacak sn]   → public/tarih/video/canli-<kimlik>-*
set -euo pipefail
G="$1"; K="$2"; N="$3"; A="${4:-0}"; O="$(cd "$(dirname "$0")/../../.." && pwd)/public/tarih/video/canli-$N"
I=(-y -loglevel error -framerate 24 -i "$G/%04d.png" -an)
R=(-pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709); F="scale=out_color_matrix=bt709:out_range=tv"; B="scale=1920:1080:flags=lanczos:out_color_matrix=bt709:out_range=tv"
ffmpeg "${I[@]}" -vf "$F" -c:v libsvtav1 -preset 7 -crf 35 -g 48 "${R[@]}" "$O-1440.webm"
ffmpeg "${I[@]}" -vf "$B" -c:v libsvtav1 -preset 7 -crf 36 -g 48 "${R[@]}" "$O-1080.webm"
ffmpeg "${I[@]}" -vf "$F" -c:v libx264 -preset slow -crf 27 -profile:v high -movflags +faststart "${R[@]}" "$O-1440.mp4"
ffmpeg "${I[@]}" -vf "$B" -c:v libx264 -preset slow -crf 27 -profile:v high -movflags +faststart "${R[@]}" "$O-1080.mp4"
# Ses söze yakın ama altında kalır; başta söner, sonda sayfa geçişe başlamadan (CIKIS, son 1,5 sn) sönmüş olur
L=$(ls "$G" | wc -l); SON=$(python3 -c "print($L/24-2.8)")
ffmpeg -y -loglevel error -ss "$A" -i "$K" -vn -af "loudnorm=I=-25:TP=-4:LRA=9,afade=t=in:d=0.9,afade=t=out:st=$SON:d=1.3" -ar 44100 -c:a libmp3lame -b:a 128k "$O.mp3"
ls -la "$O"*
