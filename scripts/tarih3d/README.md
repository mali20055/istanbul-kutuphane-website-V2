# `/tarih` 3B veri hattı (K-61)

1453 maketinin arazi ve çizgi dosyalarını üretir. Çıktılar `public/tarih3d/1453/` altında, repoda duruyor;
yeniden üretmek yalnız kıyıyı ya da çizgileri değiştirirken gerekir. Canlı veriye ve Firebase'e dokunmaz.

Python 3 ve şu paketler: `numpy scipy pillow tifffile imagecodecs` (`pip install …`). Python her zaman `-I` ile
çalıştırılır (indirilen dosyaların yanındaki modüller yüklenmesin).

## 1. Yükselti ızgarası (Copernicus GLO-30)

Copernicus DEM GLO-30 karolarını (`Copernicus_DSM_COG_10_N40_00_E028_00_DEM.tif` ve `N41`) bir klasöre indirin
(`scripts/tarih/README.md`, K-40), sonra:

```bash
GLO_DIR=<karolar>/ python3 -I scripts/tarih/harita/glo30.py <çıktı>
```

`<çıktı>/z13_elev.npy` oluşur (şehir pürüzü temizlenmiş yükselti).

## 2. 1453 arazisi

```bash
python3 -I scripts/tarih3d/arazi_1453.py <çıktı> public/tarih/geo.json public/tarih3d/1453 [önizleme.png]
```

- Bugünkü kara, Sémhur'un 1453 kıyı çizgisiyle (`geo.json` → `eskikiyi`) kesilir; aradaki parçalar `kiyi.py` ile
  adlandırılır (§5c). 1453'te su olan parçalar denize çevrilir (Yenikapı, Kennedy Caddesi, Eminönü, Karaköy, Kadırga
  limanı…); o yıl kara olan eski limanlar (Theodosius = Langa bostanı, Prosphorion) karada kalır, bostan rengiyle.
  Güney kıyıdaki 2 ha'dan küçük modern dalgakıran adacıkları silinir (Kız Kulesi kalır). (K-66; önceki sürüm
  “Sémhur çizgisine değen 3 km²'den küçük her parça dolgudur” diyordu ve Theodosius limanını da açıyordu.)
- `arazi.png`: 519×445 ızgara (~30 m), yükseklik = (R·256 + G) / 20 − 100 metre. Deniz −6 m.
- `renk.webp`: 2048×1757 maket rengi (deri tonları, bostan lekeleri, deniz).
- `arazi.json`: kutu, ızgara ve kodlama bilgisi (birim test `lib/tarih3d/geo.ts` ile karşılaştırır).

Bilinen sınır: Haydarpaşa ve Anadolu yakasındaki dolgular kalır (o kıyı için eski çizgi yok).

## 3. Surlar, kıyı, zincir

```bash
python3 -I scripts/tarih3d/cizgiler_1453.py public/tarih/geo.json public/tarih3d/1453/cizgiler.json
```

`geo.json` katmanları metreye çevrilir, parçalar birleştirilir, sadeleştirilir: `kara_ic`, `kara_dis`,
`hendek`, `blakherna`, `deniz`, `galata`, `zincir`, `lykos`, `sur_ici` (çokgen), `galata_ici` (çokgen).

Koordinat sistemi (`ortak.py`, TypeScript eşi `lib/tarih3d/geo.ts`): kutu boylam 28.895–29.080, enlem
40.975–41.095; başlangıç kutunun ortası, x doğuya, z güneye, y yukarı, birim metre.

## Lisans

`public/tarih3d/1453/LISANS.txt`: yükselti Copernicus (atıfla serbest), kıyı ve sur çizgileri Sémhur
(CC BY-SA 4.0; `cizgiler.json` ve arazi maskesi türev eserdir, aynı lisansla).

## 4. Sürüm özetleri (Faz 2, K-62)

Veri dosyalarından biri değişince (yeniden üretildiyse) özetleri yenileyin:

```bash
node scripts/tarih3d/surum.mjs
```

`lib/tarih3d/varliklar.ts` her dosyanın içerik özetini ve boyunu tutar. Sayfa dosyaları `?v=<özet>` ile ister;
`next.config.ts` bu adreslere bir yıllık değişmez önbellek verir. Birim test özetlerin diskle uyuştuğunu ve
boyut bütçesini (sahne başına ilk indirme ≤ 1,5 MB, klasör ≤ 5 MB) denetler: betik çalıştırılmazsa test düşer.
Taban adres `NEXT_PUBLIC_TARIH3B_URL` ile değiştirilebilir (verilmezse `/tarih3d`).

## 5. Şehrin katmanları (Faz 5, K-66)

Üç dosya `public/tarih3d/katman/` altında; deneme sayfası `/panel/tarih-3b/harita`, hesaplar `lib/tarih3d/katmanlar.ts`.

### 5a. Eski harita izleri (Allmaps)

```bash
python3 -I scripts/tarih3d/haritalar.py public/tarih3d/katman/haritalar.json          # önbellekten
python3 -I scripts/tarih3d/haritalar.py public/tarih3d/katman/haritalar.json --indir  # eksikleri indir (saniyede 1 istek)
```

- Sabit 60 Allmaps kimliği (`KIMLIKLER`); ham anotasyonlar `scripts/tarih3d/veri/allmaps/` altında (CC0, kişisel veri yok).
- Her harita için kontrol noktalarından yerel metre düzlemine **afin** oturtma: `rms` (sapma, m), `loo` (bir nokta
  dışarıda bırakılınca o noktanın sapması, n ≥ 6), `guven` (n ≥ 10 iyi, 6–9 orta, < 6 zayıf), `kullanilir`
  (n ≥ 6 ve loo ≤ 80 m). `iz`: görüntü maskesinin oturtmayla düzleme düşen çokgeni.
- 150 km²'den büyük (bölge haritası) ve 0,01 km²'den küçük izler ile aynı görüntünün tekrarı elenir.
- `BILINEN`: Allmaps'te adı ya da yılı eksik/yanlış haritaların düzeltmesi (Necip Bey 1918, Guédik-Pacha 1922,
  Stolpe 1882, van Schoonhoven, Topkapı planı, Braun ve Hogenberg 1575).
- **Görüntüler depoya girmez**; sayfa Allmaps görüntüleyicisine bağlanır. Görüntü lisansı sağlayıcıya göre
  (`GORUNTU`); Rumsey görüntüleri CC BY-NC-SA, bu yüzden sayfaya konmaz.

### 5b. Yer listesi (Wikidata)

```bash
python3 -I scripts/tarih3d/yerler.py public/tarih3d/katman/yerler.json [ham.json]
```

- Kutunun içindeki Wikidata ögeleri (sınıf beyaz listesi, `TURLER` 10 grup), yapım/yıkım yılı ve kesinliği, Pleiades
  kimliği, mimari üslup. Sorgu ~50 sn sürer, bazen 502 döner: bir kez daha deneyin. `ham.json` verilirse ham yanıt
  önbelleğe yazılır ve sonra oradan okunur.
- Eleme: 1960'tan sonra yapılanlar, postmodern üslup, yalnız “yıkılmış bina” olup 1924'ten önce izi olmayanlar,
  genel sınıflardan (yapı, bina) olup 1924'ten önce yapılmamış ya da Pleiades'te olmayanlar.
- Yıkım yılı son yapım yılından önceyse yok sayılır (Ayasofya: 532 yıkım, 537 yapım).
- `TASINMIS`: başka yerde yapılıp getirilmiş anıtlarda yapım yılı şehre geliş yılıdır (Dikilitaş 390, Yılanlı Sütun
  320'ler); açıklama `notlar` alanında.
- `donem`: 0 bilinmiyor, 1 antik/Bizans, 2 Osmanlı (üslup), 3 Osmanlı (türünden tahmin), 4 19.–20. yy. Yapım yılı
  olmayan yer haritada döneminin başından beri (330, 1453, 1800) boş işaretle çizilir.

### 5c. Kıyı durumları (K0–K5)

```bash
python3 -I scripts/tarih3d/kiyilar.py <yükselti klasörü> public/tarih/geo.json public/tarih3d/katman/kiyilar.json [önizleme.png]
# 1453 arazisi aynı parçaları kullanır (kiyi.py), §2
```

- **Yükselti klasörü §1'deki GLO-30 ızgarasıdır** (Faz 1'de üretilen). Başka bir yükselti verilirse bütün arazi değişir.
- `kiyi.py`: bugünkü kara (GLO-30 > 0,4 m, sur içinin ~300 m çevresindeki iç çukurlar doldurulur: Yenikapı kazı
  çukuru) Sémhur kıyısıyla kesilir. Aradaki parçalar Marmara deniz surları (41,010° enlemin güneyi) ve liman ağzı
  çizgileriyle (`AGIZLAR`) ayrılır. Bugünkü denize değen parça dolgu, değmeyen parça liman havzası olur.
- Parça adları ve kara oluş yılları `LIMANLAR` ve `DOLGULAR`'da (araştırma 03 ve 15). Kural: yıl < `karaYili` ise su;
  `karaYili` yoksa 1900'den önce su; `belirsiz` aralığında su ama taralı çizilir.
- Lisans: Sémhur kıyısından türev, CC BY-SA 4.0 (`public/tarih3d/katman/LISANS.txt`).

## 6. Bugünkü şehir (Faz 13, K-74)

```bash
python3 -I scripts/tarih3d/bugun.py <Istanbul.osm.pbf> <gem_klasoru> public/tarih3d/bugun [rapor.json]
# rapor: docs/tarih-3b/arastirma/deneyler/bugun-rapor.json (bölge × düzey sayıları, yükseklik kaynakları)
node scripts/tarih3d/surum.mjs   # veri değişince içerik özetleri
```

- **OSM:** BBBike'ın İstanbul özütü (`download.bbbike.org/osm/bbbike/Istanbul/Istanbul.osm.pbf`; Geofabrik ve
  Overpass bu ortamdan açılmadı). Yalnız `building=*` alanları; yıkık, inşaat hâlindeki, çatı ve köprü izleri atlanır.
- **GEM-15 v1.1:** Google'ın 15 m yüzey ve zemin modeli (CC BY 4.0), w28s41 karosundan kutunun penceresi. `--gem-indir`
  ile betik pencereyi `rasterio` + `/vsicurl/` ile okur (~10 MB aralık okuması, dosya inmez); ya da `gem_klasoru`'nde
  `gem_dtm.npy`, `gem_dsm.npy` ve pencere dönüşümü (`*.tf`).
- **Yükseklik sırası:** OSM `height` → `building:levels` × 3,1 m + 1 → GEM-15 (iz içindeki hücrelerde yüzey − zemin
  ortancası, 2,5 m'den yüksekse) → varsayılan (2 kat, ~7 m). Kaynak her binada bayrakla saklanır, kart sayıları gösterir.
- **Çıktı:** `<bölge>.<bina|ada|kaba|uzak>.bin` (biçim betiğin başında) ve `bolge.bin` (100 m bölge ızgarası). Yalnız
  `lib/tarih3d/bugun.ts`'in `BUGUN_SECIMI` / `BUGUN_SECIMI_DAR` tablolarında kullanılan düzeyler yazılır.
- Paketler: `numpy shapely osmium rasterio pyproj` (pip). İndirilen veri ayrı bir klasörde durur; Python `-I` ile.
- Lisans: `public/tarih3d/bugun/LISANS.txt` (ODbL 1.0 türev veritabanı; GEM-15 atfı). Sahnede künye OSM atfını taşır.
