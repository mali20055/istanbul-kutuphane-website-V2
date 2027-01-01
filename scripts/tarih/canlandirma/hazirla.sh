#!/usr/bin/env bash
# Netleştirilmiş 2560x1440 kareleri (K-89) site için kodlar: büyük ekrana 1440p, telefona ve küçük ekrana 1080p; ses ayrı mp3.
# hazirla.sh <kare klasörü | netleşmiş.mp4> <ses kaynağı.mp4> <kimlik> [sesin başından atlanacak sn] [kalite payı: karanlık sahnede 7]   → public/tarih/video/canli-<kimlik>-*
set -euo pipefail
G="$1"; K="$2"; N="$3"; A="${4:-0}"; P="${5:-0}"; O="$(cd "$(dirname "$0")/../../.." && pwd)/public/tarih/video/canli-$N"
if [ -d "$G" ]; then I=(-y -loglevel error -framerate 24 -i "$G/%04d.png" -an); L=$(ls "$G" | wc -l)
else I=(-y -loglevel error -i "$G" -an); L=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$G"); fi
R=(-pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709); F="scale=out_color_matrix=bt709:out_range=tv"; B="scale=1920:1080:flags=lanczos:out_color_matrix=bt709:out_range=tv"
ffmpeg "${I[@]}" -vf "$F" -c:v libsvtav1 -preset 7 -crf $((35-P)) -g 48 "${R[@]}" "$O-1440.webm"
ffmpeg "${I[@]}" -vf "$B" -c:v libsvtav1 -preset 7 -crf $((36-P)) -g 48 "${R[@]}" "$O-1080.webm"
ffmpeg "${I[@]}" -vf "$F" -c:v libx264 -preset slow -crf $((27-P/2)) -profile:v high -movflags +faststart "${R[@]}" "$O-1440.mp4"
ffmpeg "${I[@]}" -vf "$B" -c:v libx264 -preset slow -crf $((27-P/2)) -profile:v high -movflags +faststart "${R[@]}" "$O-1080.mp4"
# Ses söze yakın ama altında kalır; başta söner, sonda sayfa geçişe başlamadan (CIKIS, son 1,5 sn) sönmüş olur
SON=$(python3 -c "print($L/24-2.8)")
ffmpeg -y -loglevel error -ss "$A" -i "$K" -vn -af "loudnorm=I=-25:TP=-4:LRA=9,afade=t=in:d=0.9,afade=t=out:st=$SON:d=1.3" -ar 44100 -c:a libmp3lame -b:a 128k "$O.mp3"
ls -la "$O"*
