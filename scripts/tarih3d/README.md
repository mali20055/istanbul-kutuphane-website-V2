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

- Bugünkü kara, Sémhur'un 1453 kıyı çizgisiyle (`geo.json` → `eskikiyi`) kesilir; çizgiye değen 3 km²'den küçük
  kara parçaları dolgu sayılıp denize çevrilir (Yenikapı, Eminönü, Karaköy, Kadırga limanı…).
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
