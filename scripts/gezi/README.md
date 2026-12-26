# Serbest gezinme ve tarih maketi

`/gez` dönem seçimini adreste saklar. `#340`, `#330`, `#1453` ve `#1890` yürüyüş ve uçuş sunar. `#2026` mevcut OSM tabanlı maketi açma seçeneğini gösterir. `/tarih` belgeselinde dört tarihî dönemin konut konumları, boyutları ve yönleri aynı kamu verisinden gelir. Ev tipleri ve örnekleme sıklığı kuşbakışı için sadeleştirilir. Ara tarihler, anıtlar, yangınlar ve 2026 için belgeselin zaman çizgisi korunur. Yerleşim yüklenemezse önceki üretici devreye girer.

## Kamu paketini yenileme

Motor kaynağı `istanbul-3d` deposunun `fdb9b74575d3bca508b25be2496191dfdddd5870` kaydı. Motor içindeki V11 dosya adları bu V12 sürümünde de kullanılıyor. Kamu mimarisi `94058580b7a2cbf98e9aa241e948197d50fa4352`. Bu kaydı üretmek için mimari kaydının tüm Git nesneleri gerekir. Ayrı bir çalışma ağacında, Atlas'ın Python, Chromium ve Embree bağımlılıklarını kurduktan sonra çalıştırın.

```sh
# istanbul-3d deposunun kökünde, SITE site deposunun mutlak yoludur.
git apply "$SITE/scripts/gezi/kamu-cesit.patch"
cd production/codex/atlas
npm ci
node --input-type=module -e "import {publishTextures} from './publish-textures.js'; publishTextures()"
python city-eleven.py --kamu
python city-v11-list.py
python city-v11-release.py /tmp/kamu --kamu --web
```

Yama, özel dünyada tanımlanıp kamu dünyasından çıkarılmış kilisenin kullanılmayan çeşit kuralını atlar. Etkin bir çeşidin dışlanmış bir modeli seçmesi yine hata verir.

Özel ZIP'in ve özel derleme görsellerinin yayın izni yok. Sitede yalnız Kamu-Web arşivini kullanın. Site deposunda `public/sehir/v12` klasörü bulunmayan boş bir hazırlık ağacında, `ATLAS` yukarıdaki atlas dizininin mutlak yoluyken aşağıdaki komutları çalıştırın. Python için ayrıca pyproj gerekir.

```sh
python scripts/gezi/maket.py "$ATLAS"
python scripts/gezi/yayin.py "$ATLAS" /tmp/kamu/Istanbul-V11-Kamu-Web.zip
npm ci
npm run typecheck
npm test -- --testTimeout=30000
npm run build
```

Kurucu dışlanmış modelleri ve paket bütünlüğünü denetler. İçerik özeti taşıyan bölge dosyaları uzun süre önbelleğe alınabilir. Motor seçilen dönemin dosyalarını HTTP üzerinden isteğe göre alır. Siteye gelen herkese bütün paketi indirmeyin.

## V13 performans paketi

Motor kaynağı `istanbul-3d` deposundaki `d9013cf76830d7face54a636340e3b9a713102ea` kaydıdır. `production/codex/atlas/V13-PERFORMANS.md` dosyasında ölçüm koşulları ve sınırlar yer alır. `/gez` girişleri `public/sehir/v13/peninsula` klasörünü kullanır. Bölge ve model arşivleri, atıflar, veri ve lisanslar için `public/sehir/v12` dizinini koruyun. V13 dosyalarını tek başına taşımayın.

Mevcut V12 kamu paketiyle çalışın. SITE site deposunun, ATLAS motorun `production/codex/atlas` klasörünün mutlak yoludur. Temiz bir çıktı için ayrı çalışma ağacında eski V13 klasörünü site dışına taşıyın. Node ve Python Pillow gerekir.

```sh
cd "$ATLAS"
npm ci
node city-web13.js "$SITE/public/sehir"
cd "$SITE"
npm ci
npm run typecheck
npx vitest run tests/unit/gezi.test.ts --testTimeout=30000
npm run build
```

İçerik özeti taşıyan JS, WebP ve ikili dosyalar kalıcı olarak önbelleğe alınır. Giriş HTML dosyası yeniden doğrulanır. Yayından önce dört dönem için yürüyüş, F ile uçuş ve iniş, M ile harita ve bölge değişimini sınayın. Gezinti sayfasının 2026 seçeneği mevcut makete gider. Geri dönüş için `lib/tarih3d/sehirler.ts` içindeki `geziAdresi` yolunu V12'ye alın ve adres testini eşleyin. Açık sekmeler için iki sürümün dosyalarını da saklayın.

### V13 hız ve görüntü denetimi

Gezintide P ile ölçüm başlatıp tekrar P ile durdurun. Raporu yerel JSON dosyası olarak indirebilirsiniz. İlk çizimin gönderimi, WebGL işlerinin tamamlandığının gözlendiği an ve çevrenin yüklenmesi ayrı zamanlardır. Tarayıcının görüntüyü gösterme anı bunlardan daha geç olabilir. Kamera hareketi sırasında rapordaki en uzun kareleri ve koordinatları kontrol edin.

Atlas klasöründe Playwright ve Chromium ile şu komutları çalıştırın. İlk komut dört dönemde veri akışını çizim kapalıyken sınar. İkincisi 1890’da WebGL işlerinin ilk 10 saniye içinde bittiğini, kameranın ilerlediğini ve ölçüm raporu üretildiğini denetler.

```sh
python city-web13-check.py http://127.0.0.1:3000
python city-web13-check.py http://127.0.0.1:3000 --draw --motion --first-only --eras 4 --max-start-ms 10000
```

Yazılımsal çizicide ikinci denetim başarısız oldu. Donanım hızlandırmalı tarayıcı ve gerçek telefon henüz ölçülmedi. 10 saniye hedefi ve kesintisiz uçuş doğrulanana kadar canlı V12 korunuyor.
