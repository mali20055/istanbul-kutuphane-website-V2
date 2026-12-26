# Serbest gezi V13: performans ve görüntü düzeltmesi (26 Aralık 2026)

Motor `istanbul-3d` deposunda (ilk paket `001b6144`, görüntü düzeltmesi `7ca60a07`), paket `public/sehir/v13/peninsula` klasöründe. V12 dosyaları değişmedi; V13 onlara dayanır.

## Şikâyet, neden, düzeltme

| Şikâyet | Neden | Düzeltme |
| --- | --- | --- |
| Uzak dokular bozuk ya da eksik | Yeni bir doku gelince bütün doku dizisi yeniden yükleniyordu; dizi dolunca yeni evler dokusuz kalıyordu | Yalnız gelen doku yüklenir, kullanılmayan yer geri kazanılır |
| Dönem yaklaşık 1 dakikada açılıyor | İlk karede görünmeyen modeller ve tam boy dokular da bekleniyordu | Önce yakın halka ve küçük dokular, tam boyu arkadan |
| Yandaki video takılıyor | Motor ekranın verdiği her kareyi çiziyordu (ölçüm: ortalama 128 fps) | 60–85 fps; pencere odakta değilken 30 |
| Sokağa inince 4–5 saniye boşluk | Modeller karışık sırayla geliyor, hepsi bitince görünüyordu; eski istek de bekleniyordu | En yakından uzağa, üç adımda; iniş yeri alçalırken hazırlanır |
| 1890 Ayasofya çevresinde havada duran avlu, çit, türbe | Yapıların tabanı ile arazi farklı yükseklikteydi | Arazi paket kurulurken yapıların tabanına getirilir |
| Havada pencere, kepenk, kapı | Duvarı olmayan ekler ve göz evin içine girince çizilmeyen duvar | 1890'da 80 ek çıkarıldı; göz duvardan içeri giremez |

## Ölçümler

Fiziksel ekran kartı olmayan bir makinede, tek koşu. Süreler çizim kapalı ölçüldü.

| | Canlıdaki V12 | V13 |
| --- | ---: | ---: |
| 1890 açılışında inen | 70 MB | 25 MB |
| MÖ 340 / 330 / 1453 | 44 / 56 / 57 MB | 16 / 17 / 21 MB |
| 1890 açılışı, 20 Mbit/s hat (ikisi aynı anda) | 36,9 s | 16,7 s |

100 Mbit/s hatta V13 1890'ı 6,5 saniyede açtı. Hızlı uçuştan inişte F tuşundan sonra ilk 26 m 1,3 s, bütün çevre 2,7 s'de geldi; V12'de iniş aynı yöntemle ölçülmedi.

## Denetim

- Dört dönem masaüstü ve telefon profiliyle açıldı, başlangıç noktaları gezildi (süre sınırı yüzünden telefonda hepsi değil): yüklenemeyen model ve sayfa hatası yok.
- Ayasofya çevresi, açılış karesi ve tam boy dokular geldikten sonraki kare gerçek çizimle görüldü.
- Site: typecheck, lint, 727 birim testi ve üretim derlemesi geçti.
- Motor testleri: 5 test ve `city-crowd.test.js` dosyası, bu ortamda bulunmayan kaynak model dosyalarını istediği için koşamadı. Kalan 263 test geçti.

## Açık kalanlar

- Gerçek ekran kartında kare hızı, yanda video ve gerçek telefon denenmedi. Gezide P tuşu ölçüm raporu üretir.
- Açılıştan sonra çevrenin tamamlanması önceki V13 paketine göre hızlanmadı (çizimsiz 4,3 s yerine 5,5 s).
- Bazı kişilerin yüz ve sakal görünüşüne dokunulmadı.
- Başka yerlerde de yerden yüksek duran parçalar var: iki 1890 çeşmesi, Topkapı Bâbüssaâde, Mısır Çarşısı ve Kapalıçarşı. Bir kısmı bilerek yapılmış taban olabilir; tek tek bakılmadı.

## Görüntü düzeltmesi (aynı gün, K-82)

İlk paket canlıya alınınca kullanıcı açılışta ve uçuşta bozuk görüntü bildirdi. Canlı paketle yeni paket aynı noktalarda gerçek çizimle yan yana alındı; şikâyet görüntüsü canlı pakette birebir çıktı.

| Görünen | Neden | Düzeltme |
| --- | --- | --- |
| Basamaklı, pürüzlü kenarlar | V13 dalında “Dengeli” ayarda kenar yumuşatma kapatılmıştı | Yeniden açık |
| Uçarken bulanık, iri piksel | Yükleme takılınca çözünürlük 0,71'e iniyordu (1280×720 yerine 908×511) | Yalnız ekran kartının süresine bakar, en az 0,86 |
| Gri, penceresi siyah kutu binalar | Açılışta 22 m'den ötesi uzak şehir kutusuyla çiziliyordu | 80 m; bakılan yön tam ayrıntılı |
| Yanı başında dokusuz küp, tuğla, hasır | Yakın model eşiği, seçimin yenilenme aralığı kadardı (V12'den beri) | Eşikler genişledi, seçim daha sık |

Bedeli: 1890 açılışında 25 yerine 34 MB iner (V12: 70 MB), açılış ilk pakete göre uzar. Yukarıdaki ölçüm tablosu ilk pakete aittir. Gerçek ekran kartında kare hızı yine ölçülmedi.
