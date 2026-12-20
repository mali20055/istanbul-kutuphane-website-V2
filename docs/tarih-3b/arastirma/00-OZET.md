# 00 — Yönetici özeti: `/tarih` sayfasını yaşayan bir 3B şehre çevirmek

20 Aralık 2026 · araştırma gecesi 19 Ara 22:40 → 20 Ara sabah (UTC) · 20 belge + plan taslağı + planlama promptu ·
~1.000 kaynak atfı (belgeler arası tekrarlar dahil; 70'e yakını ikinci turda tek tek yeniden doğrulandı) · 30'a yakın
küçük deney (hepsi bu konteynerde, yazılım GPU'sunda)

## Ne istendi, ne bulduk

İstek: `/tarih` belgeselinde “hangi dönemdeysek o dönemin haritası”; yalnız kara parçası değil, **binalar, meydanlar,
canlı şeyler**. A'dan C'ye bir yol, 15–20 fazlık bir plan.

Kısa cevap: **Mümkün, ücretsiz araçlarla, telefonda da.** Doğru yol tek ve kalıcı bir 3B sahne: kodla kurulan bir
“müze maketi” şehir. Kaydırma bugünkü gibi anı seçer, kamera zamanla uçar; bölüm değişince **yıl ilerler** ve yapılar
gerçek tarih sırasıyla yükselir ya da çöker. Satın alınan modeller ve yapay zekâ sahneleri bu yapının üstüne, ancak
sonra ve ayrı kararla gelir.

## En önemli 10 bulgu

1. **Motor değişmiyor.** Sitede zaten olan three.js (r187), son sürümlerinde bize gereken çoğu şeyi çekirdeğe almış:
   kademeli güneş gölgesi, su, gökyüzü, splat gösterimi, hatta kodla şehir/insan/ağaç üreteçleri. Yeni tarayıcı
   teknolojisi WebGPU her telefonda yok (Türkiye'de yaygın Galaxy A'larda yok), ama three.js kendiliğinden eski yola
   (WebGL2) düşüyor. Babylon, Unity, Unreal, Cesium gerekmiyor. (06)
2. **Şehri kodla kurmak hem ucuz hem hafif.** 50.000 ev, hazır model dosyası olarak 4 MB'ı aşarken “parametre listesi”
   olarak **282 KB**. Süleymaniye kodla 6,5 bin üçgen ve 30 KB. Dünyadaki iyi projelerin hepsi aynı şeyi yapıyor:
   simge yapılar elle/özenle, aradaki doku kuralla. (02, 07, 08, 14)
3. **Asıl zor iş kod değil, veri:** evleri **nereye** koyacağımız. 1900 civarı için eski sigorta haritaları (Goad,
   Pervititch) bina bina kat sayısı ve malzeme veriyor ve kamu malı; 1786 için Kauffer planı iskelet veriyor; daha
   eskisi için ev ev kaynak yok, konut dokusu dürüstçe **“temsilî”** olmalı. Bizans 1453'ü dolu bir şehir değil,
   bostanlarla ayrılmış köy kümeleriydi. (03, 04, 05)
4. **Bilmediğimiz bir şey — en yakın emsal bu ay çıktı:** *Akrotiri–Thera* (Aralık 2026, MIT lisanslı): bir tarihî
   kent, tarayıcıda, **bizim kullandığımız aynı yükselti verisiyle** kodla kurulmuş; binaları “kazıda bulunan /
   yeniden kurulan / kuralla üretilen” diye kanıt katmanlarına ayırıyor. A yolunun çalışan bir örneği. (19)
5. **Bilmediğimiz bir şey — gökyüzü kanıtla kurulabilir:** 22 Mayıs 1453'teki kısmi ay tutulmasında ay İstanbul'da
   **tutulmuş hâlde doğmuş** (hesapla doğrulandı). Kronikteki “kehanet” bu. Belgelenmiş gök ve hava olaylarını
   (tutulma, sis, yangın günü) sahnede göstermek mümkün. (12)
6. **Görünüm dili: “Dersaadet maketi”.** Bugünkü haritanın deri tonlu arazisi ve koyu denizi üstünde boyasız alçı
   evler; belgeli simge yapılar gerçek renginde; tek sıcak güneş. Hem en ucuzu, hem sitenin temasına en uygunu, hem de
   kendiliğinden “bu bir modeldir” diyor. Matrakçı minyatürü dili yalnız bir “imza anında”. Metnin okunması için
   arkasında koyu perde şart (ölçüldü). (13)
7. **Telefon gerçek sınır.** Orta sınıf Android, üç–dört yıllık bir iPhone'un ~⅓'ü; iPhone ısınınca yavaşlıyor ve
   bellek dolunca sekmeyi kapatıyor. Bütçe buna göre yazıldı (telefonda 30 kare/sn, ≤ 250 bin üçgen, ≤ 150 MB GPU
   belleği). **Bu gece hiçbir şey gerçek telefonda ölçülmedi**; pilotun ilk işi bu. (14)
8. **Dürüstlük bizim farkımız olabilir.** Uluslararası ilkeler (London Charter, Seville) “neyin bilindiğini, neyin
   tahmin olduğunu göster” diyor ama projelerin çoğu bunu yalnız yazıyla yapıyor. Her nesneye kaynak kartı ve yıl
   aralığı, sahnede açılıp kapanan bir kanıt katmanı öneriyoruz. (02, 16)
9. **Yapay zekâ alanında zemin kaydı.** Görüntüden gezilebilir dünya üreten World Labs Marble **8 Ocak 2027'de
   kapanıyor**; Sora 2 API ve Veo 3.1 Preview kapandı; Tencent'in açık modellerinin lisansı Avrupa'da gösterimi
   yasaklıyor. Yapay zekâ simge yapı için hâlâ yanlış araç (gravürden denedik: minareler silindi). İşe yaradığı yer:
   kayık, araba, çeşme gibi sayısı çok, doğruluğu ölçülmeyen nesneler ve “bizim geometrimiz, onun fırçası” videoları. (09, 10, 11)
10. **Depo herkese açık olduğu için satın alınan model sayfaya konamaz.** Pazar yerlerinin hiçbiri ham dosyanın açık
    web'e konmasına izin vermiyor; satın alınan model ancak önceden çizilmiş videoda güvenli. A yolu bu yüzden de
    kendi kodumuzla. (08, 17)

## Önerilen yol

| Yol | Ne | Para | Emek (tahmin) |
|---|---|---|---|
| **A — Yaşayan maket** (faz 1–15) | kodla şehir, simge yapılar, canlılar (insan, gemi, kuş, duman), kanıtlı gökyüzü, dönem geçişleri, “Şehirde gez” kipi, kanıt katmanı | **0 $** | ~95–125 iş günü |
| **B — Gerçekçi canlandırma** (faz 16–18) | aynı şehirden Blender ile sinematik videolar, yakın plan simge yapılar | kiralık GPU ~10–50 $; model/sanatçı için teklif gerekir | ~20–30 iş günü |
| **C — Yapay zekâ sahneleri** (faz 19–20) | “gravürün içine bir adım”, sokak seviyesi “yorum” kipi; yalnız kararla | ~10–100 $ | ~12–18 iş günü |

**İlk faz (pilot): 1453 Konstantinopolis**, parola arkasında ayrı bir deneme sayfasında, belgesele dokunmadan:
arazi, kara ve deniz surları, Ayasofya, Galata, Haliç zinciri, seyrek mahalleler, gemiler, dönemin gökyüzü; telefonda
ve masaüstünde ölçülür. Ardından ilk karar noktası: görünüm ve performans tamam mı? (PLAN-TASLAGI §2, Faz 1)

Planın dışında, hemen yapılabilecek küçük bir iş: bugünkü sayfada iPhone Düşük Güç Modu'nda videoların oynamaması
(`FilmMedia.tsx:142`) ve künyedeki birkaç lisans/atıf eksiği (17). Ayrı küçük PR.

## Kullanıcının vermesi gereken kararlar

1. **Canlı 3B sahne olsun mu?** Bugünkü karar (K-37) “three.js sayfada çalışmaz” diyor. (A-35, S1)
2. **Yapay zekâ görüntüsü olsun mu?** Bugünkü karar (K-37) “yok” diyor; C yolu buna bağlı. (A-36, S2)
3. **Görünüm dili:** “Dersaadet maketi” mi, gravür mü? (S3; `deneyler/13-stil/` görselleri)
4. **Pilot 1453 mü?** (S4)
5. **Ölçüm cihazı:** telefonun hangisi, bir orta sınıf Android'e erişim var mı? (S11)

## Nerede ne var

- Plan: `docs/tarih-3b/PLAN-TASLAGI.md` · Sabah yapıştırılacak prompt: `docs/tarih-3b/PLANLAMA-PROMPTU.md`
- Araçlar tek tabloda: `18-araclar-matrisi.md` · Riskler ve kararlar: `20-riskler-sorular.md`
- Belgeler: 01 bugünkü sayfa · 02 dünyadaki örnekler · 03–05 tarih kaynakları (Bizans, Osmanlı, Cumhuriyet) ·
  06 motorlar · 07 kodla şehir · 08 simge yapılar · 09 yapay zekâ ile 3B · 10 splat ve dünya modelleri · 11 video ·
  12 canlılık · 13 sanat yönü · 14 performans · 15 etkileşim · 16 tarihsel doğruluk · 17 lisans · 19 yeni keşifler
- Deney çıktıları (kendi çizimlerimiz): `deneyler/08-simge-kit/`, `deneyler/13-stil/`

## Sınırlar

- Bütün kare hızı ölçümleri yazılım GPU'sunda: yalnız karşılaştırma için, mutlak değil.
- Fiyatlar 19–20 Aralık 2026'da okunan resmî sayfalardan; satın alma ve sanatçı fiyatı yok (teklif gerekir).
- Hukuki notlar avukat görüşü değildir.
- Bazı siteler bu ortamdan açılamadı (SALT arşivi, threejs.org, Rumsey ayrıntı sayfaları, İstanbul Urban Database,
  Atatürk Kitaplığı kataloğu…); ilgili belgelerin “açık kalanlar” bölümünde listeli.
- Derinlik turunda düzeltilenlerden plana dokunanlar: three.js r188 (henüz çıkmadı) `Water2`'yi kaldırıyor; Alman
  Mavileri ev izi vermiyor; Harvard'ın hazır georeferanslı haritaları “yalnız eğitim” şartlı; Allmaps'te tarihî
  yarımada için 60 hazır georeferanslı harita var.
