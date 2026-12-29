#!/usr/bin/env bash
# Son kalite sırası: .ara/sira.txt'teki sahneleri iki işçiyle pişirir ve posterini çeker.  ./sira.sh <1|2>
# Listeye satır eklemek yeter; "DUR" satırına gelince işçi çıkar. Sonuçlar .ara/kuyruk.log'da.
cd "$(dirname "$0")"; export KUYRUK=$1; n=$1; export KUYRUK_NICE=$(( n == 1 ? -4 : -1 ))
al() { ( flock 7; id=$(head -n 1 .ara/sira.txt); [ -n "$id" ] && [ "$id" != DUR ] && sed -i 1d .ara/sira.txt; echo "$id" ) 7>.ara/sira.kilit; }
while :; do
  # İkinci işçi yalnız bellek boşken başlar (takas yok)
  if [ "$n" != 1 ] && [ "$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)" -lt 6500 ]; then sleep 15; continue; fi
  id=$(al); [ "$id" = DUR ] && exit; [ -z "$id" ] && { sleep 10; continue; }
  echo "$id" > ".ara/sira.$n"
  if ./yap.sh "$id" > ".ara/son-$id.log" 2>&1 && nice -n 2 node cek.mjs "$id" --poster >> ".ara/son-$id.log" 2>&1; then echo "BİTTİ $id $(date +%H:%M) $(grep -o 'toplam.*MB' ".ara/son-$id.log" | tail -1)" >> .ara/kuyruk.log; else echo "HATA $id $(date +%H:%M)" >> .ara/kuyruk.log; fi
  : > ".ara/sira.$n"
done
