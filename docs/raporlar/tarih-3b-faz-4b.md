## Tarih 3B — Faz 4b raporu: kalan simge yapılar, eşlik eden yapı, oran levhaları

Tarih: 20–21 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-65 · Sayfa: `/panel/tarih-3b/vitrin` (panel parolasıyla)
Önceki teslimat: `docs/raporlar/tarih-3b-faz-4.md` (4a: kit, hâl anahtarı, vitrin, 10 yapı)

### 1. Özet

- Vitrine **7 yapı ve 21 hâl** eklendi; vitrin artık **17 yapı, 65 hâl**:

| Yapı | Hâller | Görünüş |
|---|---|---|
| Rumeli Hisarı | 1452 külahlı kuleler · 1746 yangın (iki kulenin ahşabı yandı) · 1958 onarım ve müze | boyalı → alçı → boyalı |
| Anadolu Hisarı | 1394 Bayezid'in kulesi · ~1452 Fatih'in eklemeleri · 1993 onarım | alçı (ölçüler yayımlanmamış) |
| Topkapı Sarayı | 1465 Fatih · 1529 Kanuni'nin Divan'ı ve Adalet Kulesi · 1574 Sinan'ın mutfakları (10 kubbe, 20 baca) · 1825 kulenin feneri | alçı (yükseklikler kaynakta yok) |
| Dolmabahçe Sarayı | 1853 yeni saray (kubbe 36 m) · 1895 saat kulesi | boyalı → alçı (kulenin boyu kaynakta yok) |
| Büyük Saray | 330 Konstantin · 532 Justinianus · 1261 terk (vitrin 1609'da biter) | **hayalet**: köşklerin yeri ve biçimi bilinmiyor, yalnız ölçek (16 ha, altı teras, ~33 m iniş) |
| Milion | 330 dört ayaklı kubbeli kemer · ~1500 ortadan kalktı (kütle yok) · 1968 kazıda bulunan parça | alçı |
| Konstantin Forumu | 330 yuvarlak forum · 1204 yağmadan sonra · ~1500 yalnız sütun | alçı |

- **Eşlik eden yapı:** forumun ortasındaki Konstantin Sütunu ayrı bir yapı (kendi beş hâli var). Vitrin, forumu
  gösterirken sütunu da aynı yıldaki hâliyle çizer. Sütuna dokununca ya da paneldeki bağlantıya basınca sütuna
  geçilir, yıl aynı kalır. Şehir sahnesinde sütun iki kez çizilmesin diye forumun kütlesine katılmadı.
- **Yapıya özel kamera yönü:** uzun yapılar artık yandan görünür. Topkapı Marmara yanından (eksen boyunca bakınca
  kısa görünüyordu), Rumeli Hisarı ve Dolmabahçe denizden.
- **Oran levhaları:** “Fotoğrafla karşılaştır” düğmesi eski bir fotoğrafı modelin yanında açar. Açılınca yıl
  fotoğrafın yılına gider ve kamera fotoğrafçının durduğu yöne yumuşakça döner (azaltılmış harekette bir anda).
  Masaüstünde fotoğraf sağda, yapı solunda ve panelin üstünde; telefonda fotoğraf üstte, yapı aradaki boşlukta.
  Kaynak kartı ile levha aynı yeri kullanır, biri açılınca öteki kapanır.

### 2. Levhalar

| Yapı | Görsel | Neye bakılır |
|---|---|---|
| Galata Kulesi (1885) | Abdullah Frères, 1880–1893, Library of Congress, kamu malı | 1875'ten sonraki tepe: külah yok, ahşap kat |
| Galata Köprüsü (1885) | aynı fotoğraf | dubalar üstünde düz tabliye |
| Galata Köprüsü (2014) | Juraj Patekar, 2014, CC BY 2.0 (Galata Kulesi'nden) | bugünkü köprü, ortada açılır bölüm |
| Yeni Cami (1895) | Photoglob fotokromu, ~1895, kamu malı | kubbe, yarım kubbeler ve iki minarenin boy oranı |

Dört görsel de `/tarih` belgeseli için zaten hazırlanmış dosyalar (`public/tarih/img/`); yeni dosya eklenmedi.
Levha listesi `lib/tarih3d/levhalar.ts`.

**Eksik (plan: 5 yapı):** levhası olan yapı şimdilik 3. Ayasofya, Süleymaniye, Rumeli Hisarı, Kız Kulesi ve
Dolmabahçe için kamu malı adaylar bulundu ve lisansları dosya sayfasından okundu:

- Bonfils, Ayasofya dışı, ~1875–1900, Rijksmuseum, CC0
- Gaudin, Süleymaniye stereo görüntüsü, 1861–70, Rijksmuseum, CC0
- Library of Congress fotokromu, Rumeli ve Anadolu Hisarı, 1890–1900
- Zürich Merkez Kütüphanesi fotokromu, Kız Kulesi, 1891–1914
- Clement'in kitabından Dolmabahçe gravürü, 1895

Ama bu bulut ortamından Commons her isteğe “çok fazla istek” (429) döndü. Dosyalar indirilince
`scripts/tarih/images.src.json`'a eklenip `scripts/tarih/images.mjs` ile hazırlanır ve `levhalar.ts`'e bir satır
eklenir. İki aday (Galata 1900'ler ve Sultanahmet) yalnız ABD'de kamu malı sayıldığı için alınmadı.

### 3. Yapılanlar

| Dosya | Ne işe yarar |
|---|---|
| `lib/tarih3d/yapikit.ts` | `rumeliHisari` (kuleler Vikipedi ölçüleriyle: Sarıca Ø 23,30 m / 28 m, Halil on iki köşeli 22 m, Zağanos Ø 26,70 m / 21 m; 13 burç), `anadoluHisariHal`, `topkapi` (dört evre), `dolmabahce`, `buyukSaray`, `milion`, `forum`, ortak `duvarHatti` |
| `lib/tarih3d/haller.ts` | 7 yeni yapı ve kaynakları (Vikipedi maddeleri). `eslik` (eşlik eden yapılar), `kamera` (vitrin bakış yönü), `vitrinParcalari` (yılda gösterilecek kütleler), `vitrinKutusu` (eşlikçilerle birlikte) |
| `lib/tarih3d/levhalar.ts` | Levha listesi: görsel, yapı, yıl, fotoğrafçının yönü ve eğimi, kısa not |
| `components/tarih3d/vitrinMotor.ts` | Çok parçalı gösterim (her parça kendi yönü ve yeriyle), dokunulan parçanın kimliği, `bak()` ile yumuşak kamera dönüşü, sağdaki levha için yatay boşluk |
| `components/tarih3d/Vitrin.tsx`, `tarih3d.css` | Eşlik bağlantısı, levha düğmesi ve görüntüsü (künye, lisans, Commons bağlantısı) |
| `tests/unit/tarih3d-yapilar.test.ts` | +6 test (19): 17 yapı, Rumeli 28 m ve külahlar, Topkapı evreleri, Büyük Saray hayalet, Milion'un kayıp hâli, forum ve sütun, sütun yılındaki kaynak çelişkisi |
| `tests/unit/tarih3d-levhalar.test.ts` | 3 test: levha yapının bir hâline düşer, görselin künyesi ve dosyaları var, Commons bağlantısı |

### 4. Kabul ölçütleri (PLAN §Faz 4)

| Ölçüt | Durum |
|---|---|
| Her yapı ≤ 15k üçgen | ✅ yeni en ağır Topkapı 2.240 (bütün hâller testte) |
| Uzak ayrıntı ≤ 2k | ✅ Topkapı 1.880 |
| Her hâlin kartı ve yılı | ✅ (test) |
| Doğrulanmış yükseklikler | ✅ %3 içinde; yeni: Rumeli Hisarı 28 m, Anadolu Hisarı kulesi 25 m, Dolmabahçe kubbesi 36 m |
| Plandaki yapılar | ✅ hepsi vitrinde (17) |
| 5 yapı eski görüntüyle yan yana | 🟡 3 yapı (4 levha); 5 aday indirilemedi (yukarıda) |
| Toplam ≤ 1 MB brotli | ✅ yapılar kodla üretiliyor; levhalar var olan görselleri kullanıyor |

### 5. Kaynaklarda bulunan çelişkiler

- **Konstantin Sütunu'nun heykeli:** sütun maddesi 1106 diyor, forum maddesi 1150. Vitrin 1106'yı kullanıyor;
  kartta iki yıl da yazılı.
- **Topkapı'nın alanı:** madde içinde 59.260–70.000 m² ile 592.600–700.000 m² arasında; kullanılmadı.
- **Harem yangını:** madde içinde 1665 ve 1666; hâl olarak alınmadı.
- **Anadolu Hisarı:** Fatih'in eklemelerinin yılı kaynakta yok; ~1452 (Rumeli Hisarı ile aynı yıl) varsayıldı, kartta
  “temsilî”.
- 1453 belgesel sahnesindeki Rumeli Hisarı (eski üretici) kulelerin yerlerini farklı yorumluyor. O sahneye
  dokunulmadı; hâl anahtarına geçince (Faz 7/11) yenisi kullanılacak.

### 6. Denemeler

- Playwright (SwiftShader WebGL2), 1440×900 ve 390×844. Denenenler:
  - yeni 7 yapının ilk ve son hâlleri
  - forum ile sütun, eşlik bağlantısı
  - Topkapı kaynak kartı ve uzak ayrıntı
  - dört levha: açma, yıl ve kamera, kapatma, kartla yer değiştirme
  - 4a akışları (klavye, dokununca kart, adresle açma)
- Sonuç: konsolda hata yok, yatay taşma 0 px.
- Bulunup düzeltilenler:
  - Topkapı eksen boyunca görüldüğü için kısa görünüyordu → yapıya özel kamera.
  - Masaüstünde levha açılınca yapı sol alttaki panelin arkasına düşüyordu → yapı panelin üstüne kuruluyor.
  - Levha açılırken boşluk değişince kamera yapının ilk yönüne dönüyordu → kamera bulunduğu yönde kalıyor.

### 7. Bilinen sınırlar

- **Gerçek telefonda denenmedi.**
- Levhalar 3 yapıda (yukarıda).
- Büyük Saray yalnız ölçek gösteriyor. Teraslar düz kutu; arazinin gerçek eğimi şehir sahnesinde gelecek.
- Topkapı ve Dolmabahçe blokları kütle düzeyinde; avlu içindeki yapıların çoğu yok.

### 8. Sıradaki

Faz 5: eski haritaları oturtmak (georeferans), Bizans yer listesi, kıyı durumları.
