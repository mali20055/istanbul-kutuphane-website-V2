# Serbest gezinme ve tarih maketi

`/gez` dönem seçimini adreste saklar. `#340`, `#330`, `#1453` ve `#1890` yürüyüş ve uçuş sunar. `#2026` mevcut OSM tabanlı maketi açma seçeneğini gösterir. `/tarih` belgeselinde dört tarihî dönemin konut konumları, boyutları ve yönleri aynı kamu verisinden gelir. Ev tipleri ve örnekleme sıklığı kuşbakışı için sadeleştirilir. Ara tarihler, anıtlar, yangınlar ve 2026 için belgeselin zaman çizgisi korunur. Yerleşim yüklenemezse önceki üretici devreye girer.

## Akıcı gezinti V14

Dört tarihî dönemin giriş noktası `/sehir/v14/peninsula/index.html?donem=4#4` biçimindedir. Dönem numarası 1–4 arasındadır. 2026 maketi değişmez. Haritadaki görüntü seçenekleri ile önceki V13 görünümü ve yeni çizim yöntemleri arasında geçiş yapılabilir. Yürürken konum ve bakış, uçarken son yürüyüş noktası taşınır.

Motorun kaynağı `istanbul-3d/production/codex/atlas` altındadır. Paketleyici bu sitenin V12 ve V13 kamu arşivlerini okur. İki arşivi de yayında tutun. Gezinti bölge geçişlerinde V12 arazisini kullanır. V13 başlangıç haritaları ve eski çizim motoru da kullanılmaya devam eder. V14 dosya adları SHA-256 özetinin ilk 24 hanesini taşır. Üretilmiş dosyaları elle düzenlemek yerine boş bir çıkış dizinine yeniden derleyin.

```sh
# Motor deposunda. SITE, sitenin kök dizininin mutlak yoludur.
cd production/codex/atlas
npm ci
node --test city-quick.test.js
OUT=$(mktemp -d)
node city-quick-pack.mjs "$SITE/public/sehir" "$OUT"
# Yeni dizini kontrol edin. Yayındaki klasörün yedeğini public dışında tutun.
diff -qr "$SITE/public/sehir/v14/peninsula" "$OUT"
```

Yeni V14 paketini geçirirken eski giriş dosyasını yenisiyle değiştirin. Önceki sürümdeki karma adlı dosyalardan açık sekmelerin isteyeceği bağımlılıkları da tutun. Şu an site iki V14 sürümünün birleşimini barındırıyor. `tests/unit/gezi.test.ts` her iki sürüm için dosya özetlerini ve dört dönemle 5.311 model kaydının bağlantılarını doğrular. Sonraki sürümde bu testteki `previous` değerini o an yayında olan motor dosyasının adıyla güncelleyin. Ağır testleri yerel kopyada çalıştırın.

Görüntüleme yöntemi cihazın çizim süresine göre ayarlanır. Hareket sırasında düşük çözünürlük, durunca daha keskin görüntü ve daha düşük kare hızı normaldir. Donanım hızlandırması yoksa WebAssembly kullanılabilir. Çok yavaş WebGL sürücülerinde aynı manzara işlemciyle de ölçülür. Yeterli kazanç varsa sayfa yeniden yüklenmeden geçiş yapılır. M ile açılan haritada elle seçim de mümkündür.

Node.js 22+, Python 3 ve WebP destekli Pillow gerekir. Derlenmiş Wasm dosyası motor deposundadır. Yalnızca yazılım çizicisi değişirse Zig 0.14.1 ile `sh quick/build.sh` çalıştırın. Paket değişiminden sonra sitede `npx vitest run tests/unit/gezi.test.ts` çalıştırın. Bu kontrol her paketin içerik özetini, model ve ortak doku kayıtlarını, giriş sayfalarını ve dönemleri karşılaştırır. Paketleri başka bir özel arşivle birleştirmeyin.

Aşağıdaki ölçümler yerel üretim sunucusunu ve Python Playwright ile Chromium kurulumunu kullanır. Çıktıda her satır tek JSON kaydıdır. `--browser no-gpu` ekran kartı olmayan profili seçer. `--phone` tarayıcı öykünmesidir. GPU süresi ve gerçek cihaz verisi yerine kullanmayın.

```sh
python3 quick/perf.py http://localhost:3000/sehir/v14/peninsula/index.html --seconds 12
python3 quick/perf.py http://localhost:3000/sehir/v14/peninsula/index.html --browser no-gpu --width 390 --height 844 --phone --dpr 3
```

## V12 taban paketini yenileme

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

Motor kaynağı `istanbul-3d` deposundaki `7ca60a074116855ca6a29b71ca56d6253ca0dfa6` kaydıdır. `production/codex/atlas/V13-PERFORMANS.md` dosyasında ölçüm koşulları ve sınırlar yer alır. `/gez` girişleri `public/sehir/v13/peninsula` klasörünü kullanır. Bölge ve model arşivleri, atıflar, veri ve lisanslar için `public/sehir/v12` dizinini koruyun. V13 dosyalarını tek başına taşımayın.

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

Donanım hızlandırmalı tarayıcı ve gerçek telefon henüz ölçülmedi. Son turun nedenleri, ölçümleri ve sınırları `docs/raporlar/gezi-v13-performans.md` dosyasındadır.
