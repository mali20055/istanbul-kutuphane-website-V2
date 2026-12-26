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

V13 hazırlığında yeni sürümü ayrı bir yolda doğrulayın. Dört dönem için yürüyüş, F ile uçuş, iniş, M ile harita, dönemler arası geçiş ve 2026 maketini deneyin. Atıf ve veri bağlantılarıyla birlikte kontrol edin. Görselleri ilgili kamu sürümünden alın. Yeni giriş adresini `lib/tarih3d/sehirler.ts` içinde değiştirin ve önbellek kuralını uyarlayın.
