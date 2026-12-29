#!/usr/bin/env bash
# Son kalite kuyruğu: verilen sahneleri sırayla son ışıkla pişirir, posterini çeker.  ./kuyruk.sh <id> [id..]
# .ara/kuyruk.log: "BİTTİ <id>" ya da "HATA <id>"
cd "$(dirname "$0")"; export KUYRUK=1
for id in "$@"; do
  if ./yap.sh "$id" > ".ara/son-$id.log" 2>&1 && nice -n 10 node cek.mjs "$id" --poster >> ".ara/son-$id.log" 2>&1; then echo "BİTTİ $id $(date +%H:%M) $(grep -o 'toplam.*MB' ".ara/son-$id.log" | tail -1)"; else echo "HATA $id $(date +%H:%M)"; fi >> .ara/kuyruk.log
done
