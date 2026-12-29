#!/bin/sh
# macOS / Linux: sh dosyalar/baslat.sh   (Node 18 ya da yenisi gerekir)
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null 2>&1 || { echo "Node gerekiyor: nodejs.org"; exit 1; }
exec node sunucu.mjs "$@"
