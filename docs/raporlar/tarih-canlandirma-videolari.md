# Canlandırma videoları: ilk üç deneme (K-89)

1 Ocak 2027. Kullanıcı, anlatım bitince arkada duran haritanın yerine her bölümde video istedi. Önce üç an denendi.

| An | Video | Süre | Model | Ücret |
|---|---|---|---|---|
| `hipodrom` | Araba yarışı, 500 dolayları | 8 sn | Muse Video 2, referansla | 0,64 $ |
| `gemiler-karadan` | Gemiler karadan yürütülüyor, 21–22 Nisan 1453 | 8 sn | Muse Video 2, referansla | 0,64 $ |
| `katmanlar` | Gravür harita canlanıyor, Fatih'in şehri, 1475 dolayları | 10 sn | Muse Video 2, ilk kareden | 0,80 $ |

## Nasıl çalışır
- “İzle”de söz bitince metin çekilir, video belirir; bitmesine 1,5 sn kala altında sıradaki sahne kurulur ve video söner.
- Fatih'in şehrinde harita kamerası önce videonun ilk karesine uçar. Uçuşun son karesi videonun ilk karesiyle 1280 × 720 ve
  1440 × 900'de yan yana bakılarak karşılaştırıldı, kıyı ve yapılar üst üste oturuyor.
- Elle gezerken açılmaz. Duraklat, hız, Esc ve kaydırma çalışır.
- Videonun ortam sesi yalnız sesli anlatım açıkken duyulur.
- Hareket azaltma ve veri tasarrufunda kendiliğinden açılmaz. 3 sn içinde yüklenmezse belgesel sürer.
- Video yalnız belgesel izlenirken ve sırası yaklaşınca iner: retina ve geniş ekrana 1440p, telefona ve küçük ekrana 1080p;
  önce AV1, açamayan cihaza H.264.

## Bilinen kusurlar
- Kaynak 720p'dir; netlik sonradan eklenmiştir (aşağıda).
- Hipodrom: mavi arabada bazı karelerde üç at görünür, yeşil araba birden öne geçer.
- Gemiler: ilk saniye karanlıktır. Fatih'in şehri: Fatih Camii seçilmez, Topkapı temsilîdir.
- Gerçek ekran kartında, telefonda ve Safari'de denenmedi; videoların sesi dinlenmedi.

## Netlik turu (1 Ocak 2027)

Kullanıcı videoları bulanık buldu ve “Videoyu izle” düğmesini istemedi; düğme kalktı, video yalnız “İzle”de kendiliğinden açılır.
Dört yöntem Fatih'in şehrinde aynı karede karşılaştırıldı:

| Yöntem | Süre | Ücret | Sonuç |
|---|---|---|---|
| Lanczos + keskinlik (ilk yayın) | – | – | bulanık |
| Real-ESRGAN, makinede | kare başına ~11 sn | 0 $ | kenarlar net, dokular düz |
| ByteDance 4K, standart | 169 sn | 0,26 $ | ücretsize yakın |
| **Topaz Starlight Precise 2.5, 2 kat** | 381 sn | 0,72 $ | **seçilen**: kiremit, pencere, taş ayrıntısı gerçekten artıyor |

Fatih'in şehrinde altın dalga geçene kadar henüz dönüşmemiş bölgeler haritanın kendi 2560 × 1440 çiziminden gelir
(`scripts/tarih/canlandirma/birlestir.py`); videonun yalnız duran haritadan oluşan ilk saniyesi yarım saniyeye indi.
Topaz da ayrıntıyı kendisi ekler: evlerin, ağaçların ve taşların dokusu belge değildir, görüntü temsilî kalır.

Hipodrom ve karadan gemiler de aynı yolla netleştirildi (8'er sn, her biri ~5,5 dk, toplam 1,28 $); üç videonun da 1440p sürümü var.
Topaz özgün videodaki hataları düzeltmez: Hipodrom'da hızlı geçen atların bacaklarında ve araba tekerleklerinde bozulma sürüyor.
