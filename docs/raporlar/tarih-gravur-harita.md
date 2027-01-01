## Tarih sayfası: altın gravür harita ve “İçeri gir” başlangıçları

Tarih: 1 Oca 2027 · Karar: K-88

### 1. Ne değişti

- **Kahverengi kabartma harita ve üç arazi uçuşu videosu kalktı.** Yerine koyu zeminde altın çizgili, tarayıcıda canlı
  çizilen 3B harita geldi. Resim değil çizim olduğu için her ekranda nettir.
- **Harita anlatımı izler.** Kamera, yükselen yapılar, surlar, ordu yolları ve levhalar sözün saniyesine bağlı. Söz bitince
  kamera yavaş süzülmeyi sürdürür; arkada duran bir kara parçası kalmaz.
- **Yer adları levha oldu:** ad, yıl ve tek satır bilgi. Yeni gelen levhanın yerinde halka yayılır. Sığmayan levha gizlenir,
  üst üste binmez.
- **Kapanıştaki “Şehrin haritası”** da aynı harita: dört dönem, tıklanan yere kamera gider.
- **“İçeri gir”** artık düğmenin yanındaki metnin anlattığı yere götürür. Aynı sahneyi paylaşan 8 sahnenin anları ayrı
  noktalardan başlar:

| Sahne | Anlar ve başlangıçları |
|---|---|
| Yenikapı’daki köy | kulübelerin önü · kildeki ayak izlerinin başı |
| Dareios’un köprüsü | köprünün üstü · iki dikili taşın önü · kralın seyir yeri |
| Konstantin Forumu | törenin içi · Mese’den kemerin altı, karşıda sütun |
| Hipodrom | dönüş direğinin karşısı · Mavilerin tribünü önü |
| Kara surları | iki surun arası · onarımın içi |
| Haliç zinciri | zincirin bağlandığı yer · 20 Nisan deniz savaşını gören top mevzii |
| Karadan gemiler | kızak yolunda gelen geminin karşısı · tepede, Haliç’e iniş · Haliç kıyısı, suya inen gemi |
| Galata Köprüsü | köprünün üstü · Şirket-i Hayriye iskelesi |

### 2. Nasıl çalışıyor

- Motor `components/tarih/gravur/`, sahneleme `lib/tarih/gravur.ts` (bütün anların saniyeleri tek dosyada), saat
  `components/tarih/perde-saati.ts`.
- Evler ve arazi işçide (Worker) kurulur. Yavaş cihazda önce uzaktaki evler, sonra çözünürlük azalır.
- WebGL açılmazsa ya da kaybolursa haritanın kendisinden alınmış hazır kareler gösterilir (`public/tarih/gravur/kare/`).
  Hareket azaltma açıksa her an son hâliyle durur.
- Yeni harita anı eklenince: `lib/tarih/gravur.ts`'e kurgusu yazılır, `node scripts/tarih/gravur/kareler.mjs` çalıştırılır;
  eksik kalırsa birim test uyarır.

### 3. Veri ve dürüstlük

- Yükselti GEM-15 ve Copernicus GLO-30, çevre kıyısı ESA WorldCover, dönem kıyıları ve surlar Sémhur’dan uyarlama. Künyede
  ve `public/tarih/gravur/LISANS.txt`'te yazılı.
- Yükseklik 1,55 kat abartılı. Evler temsilî. Yapılar uzaktan seçilsin diye büyütülmüş. Üçü de künyede yazıyor.
- Ücretli hizmet kullanılmadı, yapay zekâ görüntüsü yok.

### 4. Denetim

- `typecheck` ve derleme geçti, `lint` 0 hata. Birim testler geçti; `tarih3d-yapilar`'daki iki üçgen sayımı bu makinede
  5 sn'lik süre sınırını aştı, sınır uzatılınca 30/30 geçti (kodları değişmedi).
- `/tarih` uçtan uca testi 390 ve 1440 px'te geçti. Ana sayfa, panel ve 404 testleri bu ortamda Firestore'a erişilemediği için
  (`/api/katalog` 502) geçmedi.
- 1440 px'te bütün harita anları, 390 px'te seçme anlar ve kapanış haritası gözle bakıldı. WebGL kapalı ve hareket azaltma
  açık denendi. Aynı sahneyi paylaşan 18 andan 14'ünün ilk bakışı görüntüyle kontrol edildi (kalan dördünün başlangıcı eskisi gibi); hepsinin yürünür yerde olduğunu birim
  test denetler.
- Haritanın işlemci işi 6 saniyede birkaç on ms; arazi çiziminden gereksiz doku okumaları çıkarıldı (ekran kartsız makinede
  kare süresi 533 → 375 ms).
- **Gerçek ekran kartında ve telefonda ölçülmedi.**

### 5. Bu işte bulunan ve düzeltilen iki sorun

- **Çok yavaş cihaz:** canlı harita sayfayı ağırlaştırıyordu. Uzun kareler üst üste 2,4 saniyeyi bulursa harita artık yerini
  kendi hazır karesine bırakıyor.
- **Uzun atlama:** “End” ya da bölüm listesiyle uzağa atlayınca sayfa hedefin 416 px ötesinde kalabiliyordu. Sayfanın kendi adres
  güncellemesini kullanıcı hareketi sanıyordu; artık yer durulana kadar hedefe oturuyor.
