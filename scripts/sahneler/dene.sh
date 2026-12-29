#!/usr/bin/env bash
# Deneme: ./dene.sh <id> [--kursuz|--boy N ...] -- [cek seçenekleri]  → arka planda çalışır, .ara/dene-<id>.log sonunda "bitti"
cd "$(dirname "$0")"; id=$1; shift; Y=(); while [ $# -gt 0 ] && [ "$1" != -- ]; do Y+=("$1"); shift; done; shift || true
( ./yap.sh "$id" "${Y[@]}" && node cek.mjs "$id" "$@"; echo "bitti $?" ) > ".ara/dene-$id.log" 2>&1 &
