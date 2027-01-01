#!/usr/bin/env bash
# Yapay zekâ videosunu (K-89) site için hazırlar: masaüstüne 1080p (lanczos + hafif keskinlik), telefona 720p, sesi ayrı mp3.
# Kullanım: hazirla.sh <kaynak.mp4> <kimlik>      Çıktı: public/tarih/video/canli-<kimlik>-*
set -euo pipefail
K="$1"; N="$2"; O="$(cd "$(dirname "$0")/../../.." && pwd)/public/tarih/video/canli-$N"
S=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$K"); SON=$(python3 -c "print($S-2.8)") # sayfa son 1,5 sn'de geçişe başlar (CIKIS); ses o ana sönmüş olur
R="-pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709"
B="scale=1920:1080:flags=lanczos,cas=0.35"
ffmpeg -y -loglevel error -i "$K" -an -vf "$B" -c:v libsvtav1 -preset 6 -crf 33 -g 48 $R "$O-1080.webm"
ffmpeg -y -loglevel error -i "$K" -an -vf "$B" -c:v libx264 -preset slow -crf 24 -profile:v high -movflags +faststart $R "$O-1080.mp4"
ffmpeg -y -loglevel error -i "$K" -an -c:v libsvtav1 -preset 6 -crf 34 -g 48 $R "$O-720.webm"
ffmpeg -y -loglevel error -i "$K" -an -c:v libx264 -preset slow -crf 25 -profile:v high -movflags +faststart $R "$O-720.mp4"
# Ses söze yakın ama altında kalır; başta ve sonda söner
ffmpeg -y -loglevel error -i "$K" -vn -af "loudnorm=I=-25:TP=-4:LRA=9,afade=t=in:d=0.9,afade=t=out:st=$SON:d=1.3" -ar 44100 -c:a libmp3lame -b:a 128k "$O.mp3"
ls -la "$O"*
