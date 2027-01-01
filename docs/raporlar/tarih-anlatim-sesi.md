# Belgeselin sesli anlatımı (K-86, 31 Aralık 2026)

“İzle” deyince `/tarih` belgeselinin metinleri okunur. Ses: ElevenLabs, **Mustafa Silici** (kullanıcı beş örnek arasından seçti), model `eleven_v4`.

## Ne okunur
- Perdelerin asıl metni, alıntılar, bölümün sırası ve adı: 119 klip, 44 dakika.
- “Biliyor muydunuz?” kutuları (K-90, 1 Ocak 2027): 41 klip, 9,3 dakika. Perdenin metni bitince kısa bir es, sonra kutu okunur; okunurken kutunun çerçevesi altına döner. Toplam 160 klip, 53,3 dakika.
- Notlar, künyeler ve kapanış haritası okunmaz; ekranda kalır.

## Nasıl çalışır
- **Saat sestir.** Perdenin ilerleme çizgisi ve geçişi anlatıcının konumuna bağlıdır (`components/tarih/Film.tsx`). Ses ağ beklerse belgesel de bekler. Söz bitince kısa bir es verilir, sıradakine geçilir. Perde, sessiz okuma süresinden de kısa kalmaz; kutular okunabilir.
- Dosya yoksa ya da ses 8 saniye ilerlemezse belgesel sessiz sürer; ses sonradan gelirse saat ona döner.
- Saat kare döngüsüne bağlı değil (50 ms zamanlayıcı): ağır 3B sahne kareleri seyreltince söz gecikmez. Sahneler arası kaydırma süresinde bitmezse yerine oturtulur (çok yavaş çizimde geçiş 26 sn yerine ~5 sn).
- Duraklat, devam ve hız (0,75–1,5×) kaldığı yerden sürer. Elle gezerken anlatıcı susar.
- **Müzik** konuşurken geri çekilir (0,8 → 0,16), aralarda biraz yükselir (0,32). iPhone'da ses düzeyi koddan değişmez; orada 14 dB kısık kaydedilmiş dosya çalar (`fon-muzigi-kisik.m4a`).
- Düğme: oynatma çubuğundaki mikrofon ya da **S**. Tercih saklanır; Veri Tasarrufu açıksa kapalı başlar. Dar telefonda hız seçimi bölüm listesine taşındı.
- Sıradaki klip önceden iner. Klipler ~250 KB; toplam ~37 MB, izledikçe iner.

## Metin değişirse
Ses, okunan metnin özetini taşır. Metin sonradan değişirse eski ses **çalınmaz**, o perde sessiz geçer. Yenilemek için:

```bash
npm run scripts:anlatim              # ne eksik, kaç kredi (üretmez)
npm run scripts:anlatim -- --uret    # yalnız eksikleri üretir
```

Yeni canlı sahne eklenince ya da `film.ts` metni değişince bu iki adım yeter. Sayılar, Roma rakamları ve yabancı adlar `scripts/tarih/anlatim/okunus.mjs`'de okunduğu gibi yazılır; yeni bir ad yanlış okunuyorsa oradaki `AD` listesine eklenir.
Harcama sınırı: `-- --uret --en-cok 5000`. Hesabın sayacı dakikalarca geriden geldiği için sınırı betik kendi toplar.
Beğenilmeyen tek perde: `-- --uret --yeni --yalniz <id>`.

Anahtar yerelde `.env.local` → `ELEVENLABS_API_KEY`; bulut oturumunda ortamın ağ sırrı olarak kayıtlı. Siteye ve git'e girmez, sayfa ElevenLabs'e hiç bağlanmaz.

## Denetim
- 105 klibin hepsi yazıya geri çevrilip metinle karşılaştırıldı: eksik ya da fazla cümle yok, kalan farklar yazım farkı (“Mandrokles / Mandrocles”).
- Perde (ortanca 120 Hz), tempo (14,8 harf/sn) ve ses yüksekliği (−18 LUFS) klipler arasında tutarlı; en uzun durak ~0,7 sn.
- Tarayıcıda 360, 390 ve 1440 px: oynat, duraklat, devam, anlatımı kapat/aç, sahne atla. Dosya yok, ağ askıda, ses düzeyi değişmeyen tarayıcı ve hızlı atlama durumları da denendi.
- Belgeselin tamamı 1,5× hızda izlendi (altı parça, 3B kapalı, 1280 ve 390 px): 105 klibin 104'ü bu izlemede, biri (`bolum-kostantiniyye`) ayrı denemede baştan sona çaldı; konsol hatası yok. 3B açıkken ekran kartı olmayan makinede (~4,5 kare/sn) yalnız ağır sahnelere tek tek bakıldı.
- `typecheck`, `lint` (0 hata), 735 birim testi, derleme ve `/tarih` uçtan uca testi (390 + 1440 px) geçti.
- Kutular: 41 klip yazıya çevrilip karşılaştırıldı, eksik ya da fazla cümle yok. Yanlış okunan “run” (“ran” duyuluyordu) “runik yazı” okunuşuyla yenilendi. `tutulma` ve `son-saldiri` kutularındaki hesap dökümü (saat, yüzde, derece) cümle olarak okunur; yazı değişmedi.
- Altı kutulu perde 390, 1000, 1280 ve 1440 px'te izlendi: kutu metinden ~0,85 sn sonra başlıyor, bitince ~1,4 sn'de sıradaki sahneye geçiliyor; duraklatınca kutunun ortasından sürüyor; kutunun sesi yoksa belgesel takılmıyor.

## Kredi
Beş örnek, denemeler ve denetim dahil ~20.500 kredi harcandı. API, v4'te karakter başına yaklaşık yarım kredi düştü.

Canlı sahnelerle gelen 16 an (14 yeni, metni değişen `son-saldiri` ve `rasathane`) sonradan üretildi: 3.400 kredi, hepsi ilk denemede. Yazıya çevrilince eksik ya da fazla cümle yok; ses yüksekliği ve duraklar eskilerle aynı aralıkta.

## Bilinenler
- Gerçek iPhone ve Android'de **denenmedi**; Chromium'da telefon boyunda ve iPhone'un ses kısıtı taklit edilerek denendi.
- Sesin güzelliğini makine ölçemez: yazıya çevirme eksik ve yanlış sözcüğü yakalar, vurguyu yakalamaz. Kulağa batan perde olursa tek başına yenilenir.
- `galata-koprusu` metni, bir önceki perdeyle aynı cümleyle başladığı için `scripts/sahneler/metin/plan-1.json`'daki hazır metinle değiştirildi.
