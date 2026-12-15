# Şehrin Hikâyesi: tam ekran, netlik ve fon müziği (15 Aralık 2026)

Kullanıcı `/tarih`'i tam ekranda izledi ve dört şey istedi: tam ekranda yazılar kayboluyor; arka plandaki
görüntü “144p gibi”; harita çok düşük çözünürlüklü; sunuma uygun, 16 dakika boyunca dönen bir fon müziği.
Karar kaydı: DECISIONS **K-38**. Yeni bağımlılık yok.

## 1. Tam ekranda kaybolan yazı ✅
**Neden:** perdeler ekran yüksekliğinde (`100svh`). Tam ekrana (ya da sinema kipine) geçince ekran uzuyor,
perdeler de uzuyor, ama kaydırma konumu aynı kalıyor. Sayfa bir önceki perdenin ortasına denk geliyor; etkin
olmayan perdenin yazısı bilerek soluk (%18) tutulduğu için “yazı kayboldu” görünüyordu.

**Çözüm:** geçiş anında etkin perde tutulur; ölçüler yerleşince (260 ms) ScrollTrigger yenilenir ve sayfa aynı
perdeye anında geri konur. Aynısı tam ekran değişiminde ve pencere yeniden boyutlanınca da olur.

## 2. Harita ✅
**Neden:** harita, her katman için tek bir küçük altlıkla çiziliyordu (1 piksel ≈ 1 harita birimi). Şehir
yakın planlarında bu, 4–5 kat büyütme demekti.

**Çözüm:** dört yükselti katmanından (z11, z13, z14, Boğaz) **ayrıntı karoları** üretildi (`scripts/tarih/harita/tiles.py`):
- beş düzey, birim başına 0,25–4 piksel; 1024 px'lik 184 karo, toplam ~2 MB AVIF;
- sayfa, kameranın varacağı görünüm için ekranın piksel oranına yetecek düzeyi seçer ve **yalnız görünen karoları**
  yükler (zayıf cihazda en çok 1,5×);
- kaba altlıklar ilk anda ve uçuş sırasında görünür, karolar gelince yumuşakça üstlerine oturur.

Ayrıca:
- **Uçuştan sonra kalan bulanıklık:** bir kamera uçuşu yarıda kesilince (tam ekran, hızlı geçiş) `will-change`
  takılı kalıyordu. Tarayıcı haritayı uçuşun başındaki ölçekte çizip büyütüyordu; artık her durdurmada kalkıyor.
- **Basamaklı kıyılar:** yakın planda Boğaz kıyısındaki ~100 m'lik veri basamakları görünüyordu. `colorize.py`
  kıyıyı ve kıyıya 90 m yakın gölgelemeyi metre cinsinden yumuşatıyor; iç kesimlerde gölgeleme keskin kalıyor.
- Eski büyük altlıklar ve `rasters.py` kaldırıldı.

Denetim: 2000×1125 sinema kipinde altı görünüm (akropol, gemi köprüsü, buğday yolu, kara surları,
Khrysopolis, mahalleler) ekran ekran kontrol edildi. Birim testi her görünümde kaplamayı, sırayı ve bellek
sınırını denetliyor (1440, 2000 ve 390 px; piksel oranı 1–2,5).

## 3. Görseller ✅ (kaynağın izin verdiği kadar)
**Neden iki katmanlıydı:**
1. Sayfa en çok 1280 px'lik görsel indiriyordu; tam ekranda 2000 px'e büyüyordu.
2. Daha önemlisi: **birçok özgün dosyanın kendisi küçük.** Commons'taki Darius gravürü 996 px, işgal
   fotoğrafı 500 px, Sinan ayrıntısı 381 px. Commons, özgünden büyük istenen küçük resmi büyüterek veriyor;
   bu ayrıntı eklemiyor, yalnız dosyayı şişiriyor.

**Çözüm:**
- **Boylar:** görseller artık 640 / 1280 / 1920 / 2560 px boylarında. Hepsi özgünün izin verdiği kadar;
  özgün iki boyun arasındaysa kendi boyu da üretiliyor. Tarayıcı ekran ve piksel oranına göre seçiyor; masaüstünde
  yavaş yakınlaşmanın 1,16 katı hesaba katılıyor. Telefonda bu pay eklenmiyor: 3× ekranda bile 1280 px yetiyor,
  telefon eskisi gibi en çok 1280 px indiriyor (iPhone 13 öykünmesinde denendi). Her görselin Commons'taki özgün
  boyu `images.src.json`'da (`ow`, `oh`); betik özgünü aşan boy üretmiyor. Test, hiçbir boyun özgünü aşmadığını
  denetliyor.
- **Daha büyük taramalar:** aynı eserin daha büyük kopyaları Commons kategorilerinde arandı ve bulunanlar alındı:

| Görsel | Eski | Yeni | Kaynak |
|---|---|---|---|
| Dareios'un köprüsü | 996 px (1904 baskısı) | **2416 px** (1850 ilk baskısı, gravür W. Roberts; alt yazı şeridi kırpıldı) | Internet Archive Book Images, kamu malı |
| Zonaro, *Gemilerin Haliç'e indirilmesi* | 700 px | **2148 px** (notta yıl 1903 → 1908, dosyadaki gibi) | Tablo kamu malı; fotoğrafı Sefer azeri, CC BY-SA 4.0 |
| Yılanlı Sütun, 1574 | 460 px (kırpılmış kopya) | **1572 px** (aynı sayfanın tam taraması; kenar boşlukları kırpıldı) | Freshfield Albümü, Cambridge Trinity College ms. O.17.2, kamu malı |
| Mimar Sinan | 381 px (ayrıntı kopyası) | **634 px** (aynı minyatürün 4040 px'lik taramasından ayrıntı) | Lokman, *Târîh-i Sultân Süleymân*, Chester Beatty T 413 f. 115b, 1579, kamu malı |
| Belisarius Kulesi | 550 px (gravürün fotoğrafı) | **1583 px** (gravürün kendisi; kule solda, adıyla) | Nicolas de Fer, *Les Forces de l'Europe*, 1696, kamu malı |
| Ayasofya güneybatı girişi mozaiği, Deesis, rünler, Rum ateşi (Madrid Skylitzes), Delacroix, Yeni Cami 1895, bugünkü panorama | 1280 px | **1920 px** (aynı dosya; özgünleri 2223–7461 px) | Değişmedi |

  Aynı dosyaların 2560 px'i için 3840 px'lik küçük resim gerekiyordu; Wikimedia bunları ve özgün dosyaları
  otomatik isteklere vermedi (429, “çok istek”). 1920 px, 1440 ve 2000 px'lik ekranlarda sahneyi kaplamaya yetiyor:
  2000 px tam ekranda mozaiğin taşları tek tek seçiliyor.

  Bakılıp **değiştirilmeyenler:**
  - Fossati'nin Ayasofya içi: Kongre Kütüphanesi taraması bütün kitap sayfasını içeriyor; levha 1920 px'lik küçük
    resimde ~930 px kalıyor (şimdiki 1078 px'ten küçük) ve renkleri farklı bir baskıdan.
  - Schedel'in 1493 İstanbul'u: büyük TIF boyasız bir nüsha; boyalı 1000 px'lik nüsha kaldı.
  - Tavernier'nin kuşatma minyatürü ve Byzantion sikkesi: daha büyük kopyalar Wikimedia'nın sınırı yüzünden
    indirilemedi. İkisi de dikey ya da kare; ekranda yüksekliğe sığdığı için şimdiki boyları (1210 ve 1280 px) yetiyor.

- **Levha görünümü:** özgünü küçük bir görsel büyük ekranda alanı kaplamaya yayılmıyor. Bir özgün pikseli en çok
  1,5 CSS pikseline büyüyor; aşarsa görsel çerçeveli bir levha gibi, kendi boyuna yakın ve arkası kendi renginde
  bulanık gösteriliyor. 1440 px'lik dizüstünde çoğu görsel yine sahneyi kaplıyor; levha daha çok büyük ekranda
  ve tam ekranda devreye giriyor.
  - Telefonda değişen bir şey yok.
  - Daha büyük kopyası bulunamayanlar levha olarak kaldı: işgal (500 px) ve kurtuluş (1200 px) fotoğrafları,
    Leonardo'nun köprü taslağı (786 px), Abdullah Biraderler'in köprü fotoğrafı (967 px), Surnâme (435 px) ve
    *Fatih'in İstanbul'a girişi* (903 px).
- **Künye kutusu:** resmin üstündeki künye zemini koyulaştırıldı (%66 → %84). En açık kâğıt tonunda bile
  ≥ 4,5:1 okunuyor; Darius'un yeni sarı kâğıdı bunu gösterdi.
- **Telefonda künye:** künye görüntü alanının dibindeydi; metin aşağıdan yukarı uzadığı için 390 px'te 27 görsel
  perdesinin 11'inde metnin altında kalıyordu (K-37'den beri; uzayan künyelerle daha görünür oldu). Üst köşeye
  almak dikey görsellerde önemli yeri kapattı (Yılanlı Sütun'un başları). Künye artık telefonda ve tablette
  görselin üstünde değil, metnin altında, notun hemen ardından duruyor; masaüstünde yeri değişmedi. Videoların
  “canlandırma” açıklaması da aynı yere geldi.

Klasör 8 MB'tan 12 MB'a çıktı, ama bir ziyaretçi yalnız ekranına yeten boyu indiriyor: 27 görselin hepsi telefonda
3,1 MB (önce 3,6 MB; sahte büyütülmüş 1280'ler kalktı), en büyük ekranda 5,5 MB. Görseller perdesi yaklaşınca yükleniyor.

## 4. Fon müziği ✅
- **Parça:** *Hüseynî Saz Semâîsi*. Hafız Kemal Bey kemençede, Hayriye Hanım udda; 20. yüzyıl başı taş plak
  kaydı. Gallica (Fransa Millî Kütüphanesi) arşivinden Wikimedia Commons aracılığıyla, kamu malı.
- **Neden bu parça:**
  - Osmanlı klasik müziğinin sözsüz saz eseri; anlatının önüne geçmiyor.
  - Gerçek bir dönem kaydı; uydurma ya da yapay zekâyla üretilmiş müzik değil (K-37 ilkesi).
- **Kayıt hazırlığı:**
  - tek kanal;
  - uğultu ve tıkırtı hafifçe azaltıldı (yüksek geçiren süzgeç, tık temizleme, hafif gürültü azaltma);
  - ses yüksekliği −20 LUFS'a eşitlendi;
  - 3 dk 11 sn; başta ve sonda kısa bir sönme, döngüde her tekrar arasında bir nefeslik sessizlik.
- **Dosyalar:** Opus/WebM 1,2 MB, Safari için AAC/M4A 1,5 MB. Müzik ilk kez gerektiğinde yükleniyor.
- **Davranış:**
  - **İzle** ile başlar, 1,8 saniyede yükselerek girer; duraklatınca 0,7 saniyede söner.
  - Döngüde çalar: 16 dakikalık film boyunca ~5 kez döner.
  - Denetim çubuğunda ses düğmesi var (`aria-pressed`), **M** tuşu da aynı işi görür.
  - İzlemiyorken düğmeye basılırsa müzik yine de çalar (dinlemek isteyen için).
  - Tercih hatırlanır. Veri tasarrufu açıksa müzik varsayılan olarak kapalıdır.
  - Sekme arka plana geçince belgesel duraklar, müzik de susar; dönünce “Devam” ile sürer.
- **Teknik tercihler:**
  - Düz `<audio>` öğesi kullanıldı, Web Audio değil: iPhone'un sessiz düğmesine ve ses ayarına uyar.
  - Safari için ilk dokunuşta “hazırlanır”.
  - Servis çalışanı ses dosyasına karışmaz (parça parça yükleme bozulmasın).
- Künyeye “Fon müziği” başlığıyla kaynak eklendi; klavye yardımına ve açılıştaki ipucuna **M** eklendi.
- **Telefon:** ses düğmesi çubuğa sığsın diye 420 px'ten dar ekranda oynat düğmesi yalnız simge (adı ekran
  okuyucuda duruyor) ve ayraç yok. 390 px'te çubuk 346 px, bütün düğmeler (hız dahil) 44 px. 375 px'ten dar
  ekranda (ör. 360) hız düğmesi gizli.

## Denetimler
- typecheck ✓ · lint ✓ · test **232 ✓** (25 atlandı: emülatör/gerçek fixture bekleyenler) · build ✓ · e2e **10/10 ✓**
  (390 + 1440; müzik düğmesi ve M tuşu duman testinde).
- **Tam ekran / sinema kipi:** 1920×1080 ve 2000×1125'te perde değişimi, geri dönüş ve pencere boyutu değişimi;
  yazı etkin perdede kalıyor.
- **Görseller**, ekran ekran:
  - 2000×1125 sinemada Darius, mozaik, Deesis, Rum ateşi, Delacroix, Yeni Cami, rünler ve panorama;
    1920×1080'de de Fer;
  - 1440×900'de Sinan, Yılanlı Sütun ve Zonaro;
  - 390×844'te Darius, Sinan, Yılanlı Sütun ve Lorichs (künye metnin altında);
  - 820×1180'de Sinan;
  - iPhone 13 öykünmesinde (3×) seçilen boy 1280.
  Üretim derlemesinde de denendi; konsol hatası yok.
- **Hareket azaltıldı:** 390 ve 1440'ta sayfa açılıyor, `film-reduced` etkin, görsel ve künye doğru; hata yok.
- **Müzik** (başsız Chromium): İzle ile çalıyor, döngü açık, ses 0,8'e yükseliyor. Boşluk ile duruyor ve sürüyor;
  M ile susuyor ve tercih kaydediliyor; `aria-pressed` doğru. Sekme gizlenince duruyor.
- **Gerçek telefonda ve Safari'de denenmedi:** müziğin ilk dokunuşta başlaması (iOS) ve sessiz düğmesine uyması
  orada ayrıca bakılmalı.
