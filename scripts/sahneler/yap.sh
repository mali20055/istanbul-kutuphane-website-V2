#!/usr/bin/env bash
# Bir sahneyi baştan sona üretir:  ./yap.sh pers-koprusu [--kursuz] [--boy 2048] [--ornek 32]
#   --kursuz : ışık pişirmeden yalnız yerleşim ve yürünür alan (öncekinin ışığı kalır; hızlı deneme)
set -euo pipefail; cd "$(dirname "$0")"; id=$1; shift || true
PY=${IST3D_PY:-/tmp/claude-0/s/969133187272/scratchpad/bvenv/bin/python}; mkdir -p .ara; export LD_LIBRARY_PATH="$(dirname "$PY")/../lib:${LD_LIBRARY_PATH:-}"
node derle.mjs "$id"
( flock 9; node -e "import('./zemin.mjs').then(async m=>{const y=JSON.parse(require('fs').readFileSync('.ara/$id/yer.json'));await m.zeminYap(y.zemin?.kat??[])})" ) 9>.ara/zemin.kilit >/dev/null
# Makine paylaşılıyor: aynı anda en çok iki Blender
# (boşalan ilk yuvayı alır; yalnız 1. yuvada beklemek 2. yuvayı boş bırakıyordu)
# KUYRUK=1: son kalite kuyruğu kendi yuvasında çalışır (sira.sh iki işçi açar), deneme pişirmelerini bekletmez
kilit() { if [ -n "${KUYRUK:-}" ]; then renice -n "${KUYRUK_NICE:-0}" $$ >/dev/null; exec 8>".ara/blender.k$KUYRUK.kilit"; flock 8; return; fi; while :; do for i in ${YUVA:-1 2}; do exec 8>".ara/blender.$i.kilit"; if flock -n 8; then return; fi; done; sleep 2; done; }
# Işık pişirmeyen kısa işler ayrı yuvada: uzun pişirmelerin arkasında beklemesin
case " $* " in *" --kursuz "*) YUVA=h;; esac
kilit; "$PY" -u kur.py "$id" "$@" 2>&1 | grep --line-buffered -E "^\[|Error|Traceback|File|Warning: hata" ; test "${PIPESTATUS[0]}" = 0; exec 8>&-
mkdir -p ../../public/tarih/sahne/"$id"
case " $* " in *" --kursuz "*) ;; *) "$PY" isik.py "$id" ../../public/tarih/sahne/"$id";; esac
node paketle.mjs "$id" | grep -vE "^(prune|Slice|Total slices|Mode:|basis_|Info:)"; test "${PIPESTATUS[0]}" = 0
