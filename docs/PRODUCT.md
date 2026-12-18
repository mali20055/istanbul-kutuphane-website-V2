# PRODUCT.md — Ürün Tanımı

## 1. Amaç

Kullanıcının fiziksel İstanbul kitaplığını (2.317+ kitap) yöneten, telefona uygulama gibi kurulan,
profesyonel kalitede bir web uygulaması. Kullanıcının kendi değerlendirmesiyle mevcut site "1/10".
Hedef "10/10": her ekran bir ürün tasarımcısının imzasını taşıyacak kadar özenli, arama hiç yanılmayan,
ekleme akışı telefonda 30 saniyede biten bir uygulama.

Bu uygulama Android uygulamasının (`istanbul-kutuphane-V2`) **yerini alır**. Android'deki işlevlerin
web karşılıkları:

| Android uygulamasında | Web'de |
|---|---|
| Kitap listesi + arama + filtre + sıralama | Katalog (`/katalog`): baştan tasarlanmış arama motoruyla |
| Kitap ekle (kamera/galeri + kırp) | Kitap ekle (`/ekle`): PC'de sürükle-bırak/yapıştır, telefonda kamera |
| Kitap detayı, düzenle, sil | Detay (`/kitap/[id]`), düzenle, **çöp kutusu** (geri alınabilir silme) |
| Barkod okuma | Sonra (v1.1): `BarcodeDetector` destekleyen tarayıcılarda |
| İstatistikler | Sonra (Faz 11) |
| Çevrimdışı kayıt kuyruğu | PWA + Firestore kalıcı önbellek (`PWA.md`) |

## 2. Kullanıcılar ve kullanım anları

Kullanıcı: kitaplığın sahibi ve ortak parolayı bildiği birkaç kişi (aile vb.). Hepsi aynı yetkiye sahip.

Tasarımın çözmesi gereken **gerçek anlar**:

1. **Sahafta / kitap fuarında, telefonda:** Elinde bir kitap var. "Bende var mı?" Tek elle, zayıf
   sinyalde, 3 saniyede cevap. → Açılışta arama kutusu hazır, çevrimdışı katalog, yazım hatasına
   toleranslı arama, sonuçta kapak görseli (görerek teyit).
2. **Evde, rafın önünde, telefonda:** Belli bir kitabı fiziksel olarak bulmak. → Detayda raf konumu
   büyük ve net, Mekân & Raf planında konum.
3. **Evde, masada, PC'de:** Yeni alınan 10 kitabı sisteme girmek. Kapaklar başka bir yerde
   çekilmiş/taranmış dosyalar. → Sürükle-bırak, art arda ekleme modu ("Kaydet ve yenisini ekle"),
   klavye kısayolları, otomatik tamamlama.
4. **Evde, kanepede, telefonda:** Yeni aldığı kitabı kameraya çekip eklemek. → Kamera doğrudan açılır,
   kırpma parmakla kolay, form tek elle doldurulur.
5. **Gezinti:** Koleksiyonu keyifle dolaşmak, bir yazarın tüm kitaplarına, bir yayınevinin serisine,
   bir on yıla göz atmak. → Yazar/yayınevi tıklanabilir, filtreler, raf görünümü, keşif şeritleri.
6. **Bakım:** Kapağı eksik 141 kitabı tamamlamak, raf bilgilerini toplu girmek. → "Kapak eksik" akıllı
   filtresi, çoklu seçim + "Rafa ata".

## 3. Kapsam

**v1 (bu yol haritası, Faz 0–10):**
- Tek parolalı giriş, kalıcı oturum
- Katalog: arama, filtre, sıralama, 3 görünüm (kapak ızgarası, liste, ahşap raf)
- Kitap detay, düzenleme, çöp kutusu
- Kitap ekleme (PC sürükle-bırak/yapıştır/dosya seç, telefon kamera/galeri, kırpma, sıkıştırma, mükerrer uyarısı)
- Raf konumu ve etiketler (isteğe bağlı alanlar), raf tanımlama, toplu atama
- Mekân & Raf Planı (tek salon: 3D kütüphane planında oluşturulan raflarla, K-58)
- Kütüphane Kâtibi (yapay zekâ ile konu araması, sadece koleksiyondaki kitaplardan öneri)
- PWA: kurulum, çevrimdışı katalog, güncelleme bildirimi
- Ayarlar: parola değiştir, çıkış, tema (koyu/açık), çöp kutusu, dışa aktar (CSV/JSON)

**v1.1 / sonra:**
- ~~İstatistik ekranı (Faz 11)~~ → yapıldı, `/istatistik` (K-49, §5.9)
- ~~Barkod/ISBN ile ön doldurma (Google Books / Open Library)~~ → yapıldı (K-29); künye fotoğrafından doldurma (K-46)
- Android'den Web Share Target (galeriden "Paylaş → Kitaplık" ile kapak gönderme)

**Kapsam dışı:** çoklu kullanıcı/rol, ödünç takibi, sosyal özellikler, e-ticaret.

## 4. Rotalar ve bilgi mimarisi

| Rota | Ekran | Navigasyonda adı |
|---|---|---|
| `/giris` | Parola ekranı | — |
| `/` | Giriş & Rehber (ana sayfa) | Giriş |
| `/katalog` | Dijital Raflar | Raflar |
| `/kitap/[id]` | Kitap detayı | — |
| `/kitap/[id]/duzenle` | Kitap düzenle | — |
| `/ekle` | Kitap ekle | (orta "+" düğmesi) |
| `/katip` | Kütüphane Kâtibi (AI) | Kâtip |
| `/mekan` | Mekân & Raf Planı | Plan |
| `/ayarlar` | Ayarlar, çöp kutusu, dışa aktar | (menü) |
| `/istatistik` | İstatistik (Faz 11) | — |

**Navigasyon:**
- Masaüstü (≥1024px): üst çubuk: logo, Giriş · Raflar · Kâtip · Plan, sağda büyük arama tetikleyici
  (`/` veya `Ctrl+K`), "Kitap Ekle" birincil düğmesi, ayarlar menüsü.
- Mobil (<1024px): alt sekme çubuğu: Giriş · Raflar · **(+)** · Kâtip · Plan. Ortadaki "+" düğmesi
  öne çıkar, `/ekle`'yi açar. Üstte ince başlık + arama ikonu. Güvenli alan (safe-area) payları.

Katalog durumu (arama sorgusu, filtreler, sıralama, görünüm, kaydırma konumu) **URL'de** tutulur.
Geri tuşu her zaman beklenen yere döner. Detaydan geri gelince liste aynı kaydırma konumunda olur.

### 4.1 Güncel rota haritası (16 Ara 2026)

Yukarıdaki tablo ilk tasarım. K-26'dan beri site herkese açık, yazma işleri `/panel` altında:

| Rota | Ekran | Kim |
|---|---|---|
| `/` | Ana sayfa (açılış: εἰς τὴν Πόλιν → İSTANBUL, K-35) | herkes |
| `/katalog` | Envanter: arama, süzgeç, sıralama | herkes |
| `/kitap/[id]` | Kitap sayfası (fiyat yalnız sahibe) | herkes |
| `/katip` | Kütüphane Kâtibi (ziyaretçiye günlük sınır) | herkes |
| `/mekan` | Mekân & 3D raf planı | herkes |
| `/istatistik` | İstatistik (§5.9; değer bölümü yalnız sahibe) | herkes |
| `/sahaf` | Sahaf modu: “bu kitap bende var mı?” (§5.10) | herkes; ISBN yazma sahipte |
| `/tarih` | Şehrin Hikâyesi belgeseli (K-37…K-41) | herkes |
| `/ayarlar` | Görünüm, önbellek, hakkında | herkes |
| `/giris` | Parola ekranı (yalnız `/panel` için) | — |
| `/panel` | Yönetim paneli: tam yedek, bağlantılar | sahip |
| `/panel/ekle`, `/panel/duzenle/[id]` | Kitap formu (ISBN ile, künyeden doldur) | sahip |
| `/panel/aranan` | Aranan kitaplar (§5.11) | sahip |
| `/panel/veri` | Veri bakımı: eksikler, yazımlar, çiftler (§5.12) | sahip |
| `/panel/isbn` | ISBN ve raf girişi: önce “Raf bilgisi var mı?”; barkodu okut ya da künyeyi çek, kitabı seç; raf seçildiyse raf ve sıra da yazılır (§5.15, K-56…K-58) | sahip |
| `/panel/sayim` | Eski adres: `/panel/isbn`'e yönlendirir (`?raf=` korunur) (K-58) | sahip |
| `/panel/sayim/bekleyenler`, `/panel/sayim/etiketler` | Eski raf sayımından kalan eşleşme bekleyenler; raf etiketleri (karekod) (K-25) | sahip |
| `/panel/sayim/fotograf` | Fotoğrafla raf sayımı (§5.13) | sahip |
| `/panel/sayim/fotograf/demo` | Fotoğrafla sayımın denemesi: evdeki kitaplarla, yazmasız (§5.13, K-53) | sahip |
| `/panel/plan` (+ `/demo`) | 3D kütüphane planı düzenleyici (K-30…K-34) | sahip |

İstatistik ana menüde değil: ana sayfadaki “Bütün istatistikler”, altbilgi, panel ve künyeden açılır.

## 5. Ekranlar

Her ekran için yükleniyor, boş, hata ve çevrimdışı durumları tasarlanır. Aşağıdaki "Kabul" maddeleri
fazların bitmiş sayılması için şarttır.

### 5.1 `/giris` — Parola ekranı

- Tek alan: **parola**. (Arka planda sabit bir e-posta hesabıyla Firebase'e girilir, `FIREBASE.md` §4.)
- Göster/gizle düğmesi, Enter ile gönder, yanlışta sarsılma + "Parola yanlış" mesajı, çok denemede
  Firebase'in bekletme mesajının Türkçesi.
- Başarılı girişte oturum kalıcıdır (cihaz başına bir kez parola).
- Görsel: temanın en iddialı anı burada olabilir (`MOTION.md` İmza 1). Ama 1,5 saniyede kullanılabilir olmalı.
- **Kabul:** yanlış parolada veri okunamaz. Doğru parolada `/`'a yönlenir. Sayfa yenilenince oturum
  sürer. Çıkış yapınca önbellekteki veri ekranda kalmaz.

### 5.2 `/` — Giriş & Rehber (ana sayfa)

Amaç: hızlı başlangıç noktası. Pazarlama sayfası değil, kitaplığın kapısı.

İçerik (yukarıdan aşağı):
1. **Büyük arama kutusu**, odakta değil ama tek dokunuşla açılır. Yazınca katalog sonuçlarına geçer.
2. **Koleksiyon özeti:** canlı sayılar (toplam kitap, bu ay eklenen, kapağı eksik). Uydurma rakam yok.
3. **Son eklenenler** şeridi (yatay, kapaklarla). Eski kayıtlarda tarih olmadığı için sadece tarihi olanlar.
4. **Raftan bir kitap:** her açılışta rastgele bir kitap. Keşif hissi verir.
5. **Raf planı:** raflar varsa “Kütüphane · N raf · M kitap rafında” bağlantısı (/mekan). Raf yoksa sahibe tek satırlık
   davet: “Raf ekle” → 3D kütüphane planı (`/panel/plan`). Tek salon vardır; salon adı gösterilmez (K-58).
6. **Bakım kartı:** "141 kitabın kapağı eksik" gibi. Tıklayınca ilgili akıllı filtreyle katalog açılır.

Hızlı eylemler: "Kitap Ekle", "Kâtibe sor".
- **Kabul:** ana sayfa 390px'te kaydırmadan aramaya ve "Kitap Ekle"ye erişilir. Tüm sayılar canlı veriden gelir.

### 5.3 `/katalog` — Dijital Raflar (uygulamanın kalbi)

**Arama çubuğu** (yapışkan): anlık sonuç (her tuşta, debounce yok, < 50 ms). Sorgu dili ipuçları
(`SEARCH.md` §5): `yazar:`, `yayınevi:`, `yıl:1990-2000`, `"tam ifade"`, `-hariç`. Sağda temizle (×).
Son 8 arama hatırlanır (cihazda).

**Sonuç başlığı:** "1.618 kitap" (sayı animasyonlu). Gevşetilmiş aramada açıklama: "Tüm kelimeleri
içeren kitap yok, en yakın sonuçlar gösteriliyor".

**Filtreler** (masaüstünde sol panel, mobilde alt sayfa (bottom sheet); seçili olanlar çip olarak):
- Yazar (aranabilir çoklu seçim, kitap sayılarıyla)
- Yayınevi (aranabilir çoklu seçim, sayılarla)
- Yayın yılı (aralık kaydırıcı + on yıl histogramı)
- Ebat (gruplu: cep < 20 cm, orta 20–24 cm, büyük 24–30 cm, albüm > 30 cm, ham değerler alt seçenek)
- Raf (tanımlıysa)
- Etiketler (tanımlıysa)
- Akıllı filtreler: **Kapak eksik**, **Raf atanmamış**, **Açıklaması olan**, **Son 30 günde eklenen**
- Sayfa sayısı aralığı, fiyat/değer aralığı (açılır "Diğer" bölümünde)

Her filtre seçeneğinin yanında **mevcut sonuç kümesindeki** sayı yazar (faceted). Sıfır sonuç
verecek seçenekler soluk ama seçilebilir değildir.

**Sıralama:** İlgi (arama varken varsayılan) · Ad A→Z (varsayılan, Türkçe sıralama) · Ad Z→A ·
Yazar A→Z · Yayın yılı (yeni→eski / eski→yeni) · Eklenme (yeni→eski) · Sayfa sayısı · Alış fiyatı ·
Güncel değer.

**Görünümler** (seçim cihazda hatırlanır):
1. **Kapak ızgarası** (varsayılan): kapak + ad + yazar + yıl. Masaüstü 6–7 sütun, tablet 4, mobil 2 (veya 3 sıkı).
2. **Liste:** küçük kapak + ad + yazar + yayınevi + yıl + raf. Masaüstünde sütun başlığına tıklayarak sıralama.
3. **Ahşap raf:** kitaplar sırt sırta, rafta. Sırt rengi kapaktan türetilir (`DESIGN.md` §8.3). Gezinti/keyif görünümü.

**Eşleşme vurgusu:** arama varken ad/yazar içinde eşleşen kısım altın altı çizgiyle vurgulanır
(Türkçe katlamadan bağımsız doğru konumda).

**Çoklu seçim:** uzun basma (mobil) veya kart köşesindeki onay kutusu / Shift+tık (masaüstü).
Seçim çubuğu: "12 kitap seçildi · Rafa ata · Etiket ekle · Dışa aktar · Çöp kutusuna taşı".

**Performans:** 2.300+ kitap `@tanstack/react-virtual` ile sanal listede. Kapaklar küçük görselden
(`thumbUrl`) tembel yüklenir, yer tutucu kapak sanatı (`BookCoverArt`, mevcut bileşen geliştirilir)
yükleme sırasında ve kapak eksikse görünür.

- **Kabul:** `docs/reference/search-golden-queries.json`'daki tüm sorgular geçer. 390px'te filtre
  sayfası başparmakla kullanılır. Geri tuşu filtre durumunu korur. Kaydırma 60 fps.
  Çevrimdışıyken son senkronize katalogla tam çalışır.

### 5.4 `/kitap/[id]` — Kitap detayı

- Büyük kapak (dokununca tam ekran, yakınlaştırılabilir). Kapak yoksa kapak sanatı + "Kapak ekle" düğmesi.
- Ad (büyük, display font), yazar(lar) (her biri tıklanabilir → katalogda o yazar), yayınevi (tıklanabilir), yıl.
- **Raf konumu**: büyük ve net ("Raf A-03 · 5. sıra"). Tıklayınca planda gösterir. Yoksa "Raf ata".
- Künye tablosu: sayfa, ebat, alış fiyatı, güncel değer (değer artışı yüzdesiyle), eklenme tarihi, kayıt no.
- Açıklama/not (yoksa bölüm hiç görünmez; "AÇIKLAMA YOK" metni asla gösterilmez).
- Etiketler.
- "Aynı yazardan", "Aynı yayınevinden" şeritleri.
- Eylemler: Düzenle · Rafa ata · Paylaş (künye metni) · Çöp kutusuna taşı (onaylı, 10 sn "Geri al").
- Önceki/sonraki kitap (katalogdaki mevcut sıraya göre). Masaüstünde ← → tuşlarıyla.
- Katalogdan gelişte kapak, karttan detaya **akışkan geçişle** büyür (`MOTION.md` İmza 5).
- **Kabul:** derin link çalışır (`/kitap/2812793` doğrudan açılır). Silinen kitap linki "Bu kitap
  çöp kutusunda: Geri yükle" gösterir.

### 5.5 `/ekle` ve `/kitap/[id]/duzenle` — Form

Ayrıntı: `ADD_BOOK.md`. Özet:
- Kapak alanı en üstte. PC'de sürükle-bırak bölgesi + "Dosya seç" + Ctrl+V ile yapıştır. Telefonda
  "Kamerayla çek" (doğrudan arka kamera) + "Galeriden seç". Ardından kırp/döndür.
- Alanlar: **Kitap adı*** · Yazar(lar) · Yayınevi (otomatik tamamlama) · Yayın yılı · Sayfa · Ebat
  (sık kullanılan ebat çipleri) · Alış fiyatı · Güncel değer · Raf (seçim) · Etiketler · Açıklama/Not.
- Kitap adı yazılırken **mükerrer kontrolü**: "Bu kitap zaten olabilir" + benzer kitapların kapakları.
- "Kaydet" ve "Kaydet ve yenisini ekle". Masaüstünde `Ctrl+Enter`.
- Kaydedilmemiş değişiklikle çıkmaya çalışınca onay.
- **Kabul:** telefonda kameradan kayda kadar < 30 sn mümkün. PC'de bir dosyayı sürükleyip bırakmak
  kapağı yükler. Yükleme başarısızsa veri kaybolmaz, yeniden dene sunulur.

### 5.6 `/katip` — Kütüphane Kâtibi (yapay zekâ)

- Doğal dille konu sorusu: "Boğaziçi yalılarıyla ilgili ne var?", "Bizans surları hakkında kitaplarım".
- Kâtip **sadece koleksiyondaki kitaplardan** önerir. Her öneri gerçek bir kitap kartıdır (tıklanır),
  yanında 1 cümle "neden" açıklaması. Uydurma kitap asla gösterilmez (sunucu ID'leri doğrular).
- Yanıt akışla (streaming) gelir, kâtip "yazıyor" hissi (`MOTION.md` İmza 8).
- Örnek soru çipleri gerçek koleksiyondan türetilir (sabit uydurma liste değil).
- Mimari ve sınırlar: `ARCHITECTURE.md` §9. Açıklamaların çoğu boş olduğu için Kâtip ağırlıkla
  ad/yazar/yayınevi/yıl üzerinden akıl yürütür. Bu sınır arayüzde dürüstçe belirtilir.
- **Kabul:** cevapta koleksiyonda olmayan kitap yok. Giriş yapmamış istek 401 alır. API anahtarı istemcide görünmez.

### 5.7 `/mekan` — Mekân & Raf Planı

- **Tek salon (K-58):** kütüphane tek salondur, 3D planı çizilen salon. Arayüzde salon sözcüğü, salon ekleme, seçme
  ya da silme yoktur. Eski veride birden çok salon kaydı varsa raflar yine tek listede gösterilir (planı olan salonun
  rafları önce); salon kayıtları silinmez.
- **Raflar 3D kütüphane planında oluşturulur** (`/panel/plan`, K-30…K-34): plan kaydedilince planın raf kodları raf
  olur. /mekan'da raf **eklenmez**; “Raf ekle” düğmesi ve boş ızgaradaki ekleme kutusu 3D plana gider. /mekan'da rafın
  adı, notu ve sırası düzenlenir, raf silinir (kitaplar rafsız kalır, onaylı).
- Plan görünümü: planı varsa 3D kütüphane planı, altında rafların ızgarası (sürükle-bırakla sıralanabilir). Her rafta
  kitap sayısı ve doluluk.
- Bir rafa tıklayınca: o raftaki kitaplar (katalog filtresiyle). Kitap detayından gelince ilgili raf vurgulu.
- Boş durum (hiç raf yokken): sahibe “Henüz raf yok.” + “Raf ekle” (3D plan); ziyaretçiye “Raf planı henüz hazır değil.”
- Toplu atama: katalogda çoklu seçim → “Rafa ata”, ayrıca raf penceresinde “Kitap ekle” (arama ile seç). Raflara kitap
  yerleştirmenin hızlı yolu ISBN ve raf girişi (§5.15).
- **Kabul:** raf kodu değişince kitaplardaki referans bozulmaz (ID ile bağlı, `DATA.md` §5). Hiçbir ekranda “salon”
  sözcüğü görünmez.

### 5.8 `/ayarlar`

- Görünüm: koyu (varsayılan) / açık / sistem.
- Parolayı değiştir (eski parola + yeni parola ×2). Bilgi: "Diğer cihazlar en geç 1 saat içinde çıkış yapar."
- Çıkış yap.
- Çöp kutusu: listele, geri yükle, kalıcı sil (ayrı onay).
- Dışa aktar: tüm katalog CSV (Excel'de Türkçe karakterler bozulmadan, UTF-8 BOM) ve JSON.
- Uygulama hakkında: sürüm, son senkronizasyon zamanı, önbelleği yenile.

### 5.9 `/istatistik` — İstatistik (K-49, Ö3)

- Herkese açık. **Değer bölümü** (alış toplamı, güncel değer, en değerliler) yalnız sahibe; ziyaretçi o bölümü hiç görmez.
- Bölümler: genel bakış, konular ve birlikte görülen konular, on yıllar ve yıllar, yazarlar ve yayınevleri,
  sayfa ve ebat, adda geçen semtler, raf doluluğu (3D plandan), alan kapsamı, eklenme, değer.
- Her sayı kayıtlardan o an hesaplanır; bilinmeyen değer sayılmaz ve “şu kadar kayıt dışarıda” her grafikte yazılır.
  Uydurma ya da tahmini sayı yok.
- Grafikler ECharts (K-43), her birinin tablo ikizi ve aria açıklaması var. Çubuğa dokununca Envanter o süzgeçle açılır.
- Koleksiyon seçici; varsayılan İstanbul.
- **Kabul:** 390 ve 1440'ta taşma yok; açık ve koyu temada okunur; klavyeyle seçiciler kullanılır; ziyaretçide fiyat
  hiçbir yerde görünmez.

### 5.10 `/sahaf` — Sahaf modu (K-47, Ö1)

- Barkod okut ya da ISBN yaz → “Bu kitap sende var” (rafı ve sırasıyla) / “benzer adlılar var” / “yok”.
- Çoğu kitapta ISBN kayıtlı olmadığı için ISBN'le bulunamazsa künye kaynaklarından ad ve yazar alınıp kitaplıkta
  aranır: kitap varken “yok” denmesin. Sahipse eşleşen kayda ISBN tek dokunuşla yazılır (geri alınabilir).
- Sahipte aranan listesindeki bir kitap okutulursa “Aradığın kitap” uyarısı.
- Zayıf sinyalde çalışır: katalog cihazda; ISBN kaynakları yoksa ad yazma kutusu.

### 5.11 `/panel/aranan` — Aranan kitaplar (K-47, Ö2)

- Almak istenen kitaplar: ad, yazar, yayınevi, yıl, ISBN, not. Yalnız sahip.
- Sahaf modunda ve Bul'da “Aradığın kitap” olarak çıkar. “Aldım” → kitap formu dolu açılır; kaydedilince listeden düşer.

### 5.12 `/panel/veri` — Veri bakımı (K-48, Ö5–Ö6)

- **Eksikler:** yıl, ISBN, raf notu, yayınevi, sayfa, ebat, açıklama, konu, fiyat eksik ya da şüpheli kayıtların
  sayısı; her biri katalogda *Bakım* süzgeciyle açılır.
- **Yazımlar:** aynı yazarın/yayınevinin farklı yazımları. Önizleme, etkilenen kayıtların yedeği, birleştir, geri al.
- **Çiftler:** aynı ad + yazar ya da aynı ISBN. Yan yana karşılaştırma; “bunu tut” boşları tamamlar, fazlasını
  çöp kutusuna taşır; “ayrı kitaplar” bir daha önerilmez.

### 5.13 `/panel/sayim/fotograf` — Fotoğrafla raf sayımı (K-46)

- Raf seçilir; kitapların künye/iç kapak sayfası sırayla çekilir (uygulama içi kamera, galeri ya da sürükle-bırak).
- Okuma arka planda; bağlantı gidince bekler, gelince sürer. Sayfa kapansa da oturum cihazda kalır.
- Sonuçlar dört kümede: kesin eşleşme, “hangisi?” (adaylar), katalogda yok (formu künyeden dolu aç), okunamadı.
- **Kontrol ekranından önce hiçbir şey yazılmaz.** “Kaydet” rafı, sırayı ve eksikse ISBN'i tek seferde yazar; toplu geri alınabilir.
- **Barkodla doğrulama (K-55):** künye çekildikten sonra kitap çevrilip arka kapaktaki barkod gösterilir; aynı kamera okur,
  görüntünün altındaki şerit künyedeki ISBN'le karşılaştırmayı söyler (“aynı”, “farklı”, “ISBN barkoddan alındı”). Kontrol
  listesinde her satırda “Barkodla doğrula” (künyede ISBN yoksa “Barkodu okut”) ve “Barkodu kaldır”. Aynıysa ya da künyede
  ISBN yoksa ISBN barkoddan yazılır; **farklıysa hiçbir ISBN kendiliğinden yazılmaz**, satır karar bekler (“Barkoddaki /
  Künyedeki”). Kameranın altındaki “Çektikten sonra barkodu da oku” anahtarıyla kapatılır.
- **Deneme (`/demo`, K-53):** aynı ekran, evdeki kitaplarla. “Evdeki kitapların” listesine ad ve yazar yazılır (ISBN'siz, katalog kaydı gibi); künyeler gerçekten okunur, eşleştirme bu listeyle ve istenirse katalogla (yalnız okunur) yapılır. “Denemede kaydet” yalnız bu cihazdaki listeye yazar; katalog kitabı için “gerçekte ne yazılacaktı” gösterilir. Her satırda yapay zekânın okuduğu bütün alanlar, yazının netliği ve okuma süresi. Panelden, ya da fotoğrafla sayımın raf seçiminden (“Önce evdeki kitaplarla dene”) açılır; raf tanımlı olmasa da çalışır.

### 5.14 Kameralar: netleme (K-54)

Barkod (raf sayımı, Sahaf, kitap formu), künye (fotoğrafla sayım) ve raf karekodu kameraları için ortak kural:

- Kamera doğru lensle açılır: bu cihazda seçilmiş lens, yoksa Android'de ana lens, yoksa tarayıcının seçimi.
- Görüntünün sol üstünde, telefon destekliyorsa: **lens düğmesi** (seçim bu cihazda hatırlanır), **2×**, ve
  görüntüye **dokunarak netleme**. Desteklenmeyen düğme hiç görünmez.
- Altında **“Netlemiyor mu?”** (kapalı başlar): o telefonda geçerli öğütler ve telefonun kendi kamerasına
  çıkış. Barkodda fotoğraftaki barkod okunur; künyede fotoğraf sıraya eklenir. Kamera açılamasa da görünür.
- **Kabul:** barkod okunmuyorsa kullanıcı sayfadan çıkmadan ya lensi değiştirebilir ya da telefonun
  kamerasıyla çekip okutabilir.

### 5.15 `/panel/isbn` — ISBN ve raf girişi (K-56, K-57, K-58)

Kitaplara ISBN yazmak ve istenirse aynı okutmayla onları rafa yerleştirmek için. Rafsız ISBN girişi (K-56, K-57) ile
barkodla raf sayımı (K-25) bu ekranda birleşti (K-58). Panelde tek satır: “ISBN ve raf girişi”. Eski `/panel/sayim`
adresi buraya yönlendirir.

**Önce soru: “Raf bilgisi var mı?”** (`/panel/isbn`)
- **Yok, yalnız ISBN** (`?raf=yok`): rafsız giriş; aşağıdaki ISBN kuralları aynen.
- **Var, rafı seçeceğim** (`?raf=sec`): raf seçimi. Rafların ızgarası (kod, ad, kitap sayısı), raf etiketini (karekod)
  okutma, “Kaldığın yer” (son raf). Raf yoksa “Sistemde henüz raf yok” + **“Raf ekle”** → 3D kütüphane planı
  (`/panel/plan`), yanında “Rafsız devam et”. Raf seçilince raflı giriş (`?raf=<id>`).
- Sorunun altında “Kaldığın yerden: …” (son seçim bu cihazda hatırlanır) ve ilerleme (ISBN'i kayıtlı, rafı belli).

**ISBN kuralları (iki kipte de):**
- Barkod okutulur (telefonda kamera açık başlar; masaüstünde “Kamerayla okut”) ya da ISBN yazılır. Bilgisayara takılı
  barkod okuyucu kutuya yazıp Enter'a bastığı için o da çalışır.
- Kitap Sahaf'taki yolla bulunur: ISBN kayıtlıysa “Bu ISBN kayıtlı”; değilse künye kaynaklarından ad ve yazar alınıp
  kitaplıkta aranır (“Bu kitap mı?”, “Adı benzeyen kitaplar var”); kaynaklarda yoksa ya da ulaşılamazsa adından birkaç harf
  yazılır. Her satırın tamamı “Bu kitap” düğmesidir.
- Yazma merge ile, `updatedAt` ile; fiyat ve öteki alanlar değişmez. Kayıtta başka bir ISBN varsa önce sorulur.
- Okutulanlar bu cihazda liste olarak kalır (yeniden yüklemede de). “Kitap seçilmeyenler” süzgeciyle sonra dönülür;
  “Listeyi temizle” onay ister, kayıtlara dokunmaz.
- “Başka bir nüshası da var mı?” öteki nüshaya da yazar. “Kitaplıkta yok: ekle” formu ISBN'le (raflı girişte raf ve
  sırayla) açar; kaydedince bu ekrana dönülür.
- **Künye fotoğrafı (K-57):** barkod kamerasının altında “Künyeyi çek” (canlı kameradan; barkod okuması sürer),
  yanında “Telefonun kamerasıyla”; masaüstünde “Künye fotoğrafı seç” (en çok 3). Kitap bulunamayan kartta “Künyesini çek”.
  Yapay zekâ künyede adı, yazarı, yayınevini, yılı ve ISBN'i okur; kitap künyedeki adla bulunur (“Künyeye göre bu
  kitap”, “Künyeye göre hangisi?”, “Künyedeki adla kayıt çıkmadı”). Kartta “Künyede okunan” kutusu: okunanlar,
  ISBN'in barkodla uyumu, “Künyeyi yeniden çek”.
- Sıra serbest: barkod önce okutulduysa künye o kitaba bağlanır; künye önce çekildiyse kart “Şimdi barkodu okut”
  der ve künyeye göre kitaplıktaki olası kaydı gösterir, okutulan barkod künyeye bağlanır. Künyede tek ISBN varsa
  barkodsuz da olur (listede “künyeden”); birden çok ISBN varsa (takım + cilt) seçilir. Künyedeki ISBN az önce
  okutulan barkoddan farklıysa künye ayrı kitap sayılır.
- Kitap yine kullanıcı seçer (“Evet, bu”); ISBN kendiliğinden yazılmaz.

**Rafsız giriş:** yalnız ISBN yazılır; raf ve sıra değişmez. Liste: Yazıldı / Zaten kayıtlı / Geri alındı / Yazılamadı /
Kitap seçilmedi. Üstte ilerleme: “ISBN’i kayıtlı: X / Y kitap”. Rafın karekodu okutulursa raflı girişe geçilir.

**Raflı giriş:**
- Üstte raf kartı: raf kodu, adı, “Bu rafta N kitap · Sıradaki: M. sıra”, “Rafı değiştir”. Başka rafın karekodu
  okutulunca kamera kapanmadan o rafa geçilir. Kitaplar raftaki dizilişle (soldan sağa) okutulur.
- **ISBN'i kayıtlı kitap** okutulunca hemen bu rafa, sıradaki numaraya konur (raf, sıra, `updatedAt`). Başka raftaysa
  taşınır (“Taşındı”, “Önceki yeri: …”). Zaten bu raftaysa yeri değişmez (“Zaten bu rafta”, yeni satır açılmaz).
- **ISBN'i kayıtlı olmayan kitap:** kart açılır; “Evet, bu” deyince ISBN, raf ve sıra birlikte yazılır. Kayıtta başka ISBN
  varsa: “Yeni ISBN’i yaz ve rafa koy” ya da “Eski ISBN kalsın, yalnız rafa koy”.
- **Sıra okutulduğu anda ayrılır:** kitap sonra seçilse de okutulduğu sıraya konur; araya giren okutmalar sonraki
  numaraları alır.
- **Barkodsuz kitap:** “Barkodsuz kitap: adıyla bul” → kitap adıyla bulunur, ISBN yazılmadan sıradaki numarayla rafa
  konur. Künyede ISBN yoksa künyeye göre bulunan kitap “Rafa koy”. Barkodsuz kitap çoksa fotoğrafla sayıma bağlantı.
- Liste satırında sıra numarası ve raf kodu: Rafa kondu / Taşındı / Zaten bu rafta / Yazıldı / Geri alındı / Yazılamadı /
  Kitap seçilmedi. “Geri al” ISBN'i, rafı ve sırayı eski hâline döndürür (kitap o arada başka yere konduysa geri alınmaz).
- **Kabul:** raf tanımlı olmasa da (rafsız) çalışır; rafsız girişte raf ve sıra değişmez; raflı girişte sıra numaraları
  okutma sırasıyla, boşluksuz ve çakışmasız verilir; aynı barkod kamerada kaldıkça tekrar sayılmaz; künye ile barkod
  hangi sırayla gelirse gelsin aynı kitapta buluşur; künyedeki ISBN başka bir kitabınsa yanlış okutmaya bağlanmaz;
  hiç raf yoksa “Raf ekle” 3D plana götürür; 390 ve 1440'ta taşma yok.

## 6. Ortak davranışlar

- **Bildirimler (toast):** alt ortada (mobil) / sağ altta (masaüstü). Geri alınabilir işlemlerde "Geri al" düğmesi.
- **Çevrimdışı:** üstte ince şerit "Çevrimdışısın, son senkronize katalog gösteriliyor". Yazma
  işlemleri Firestore tarafından kuyruğa alınır. Kapak yüklemesi çevrimiçi olunca devam eder (`ADD_BOOK.md` §7).
- **Klavye kısayolları (masaüstü):** `/` veya `Ctrl+K` arama · `N` yeni kitap · `G` sonra `R` raflar ·
  `Esc` kapat · detayda `←`/`→` · `E` düzenle. `?` kısayol listesini açar.
- **Yükleniyor:** iskelet (skeleton) ekranlar, altın parıltı. 300 ms'den kısa yüklemelerde iskelet gösterilmez.
- **Hata:** insan diliyle mesaj + "Tekrar dene". Teknik ayrıntı sadece konsolda.

## 7. Görüntüleme kuralları (veri → ekran)

Verinin %97'si BÜYÜK HARF girilmiş. Veri değiştirilmez, görüntüleme katmanı düzenler:

- **Kitap adı:** `formatTitle()` → Türkçe kurallarla başlık düzeni ("TARİHİN AYNASINDA İSTANBUL HAYATI"
  → "Tarihin Aynasında İstanbul Hayatı"). İstisnalar: Roma rakamları (XIX, II), kısaltmalar (T.C., İBB,
  İTO, YKY, TBMM), "ve/ile/ya da/de/da/ki" küçük kalır (ilk kelime hariç), kesme sonrası ek küçük
  ("İstanbul'un"). Ayarlarda "Özgün yazımı göster" seçeneği var.
- **Yazar:** aynı kural. Birden fazla yazar virgül, tire veya "&" ile ayrılmışsa ayrı tıklanabilir
  bağlantılar. "KOLLEKTİF" → "Kollektif" (soluk renkte).
- **Yayınevi:** aynı kural. "YAYINEVİ BİLGİSİ YOK" → gösterilmez.
- **Açıklama:** "AÇIKLAMA YOK" veya boşsa bölüm gizlenir.
- **Yıl:** 0 ise "—". 2026'dan büyükse (veri hatası, örn. 2055) uyarı rozeti (sadece detayda).
- **Para:** `₺1.162,50` (tr-TR). Değer artışı: "+%55".
- **Ebat:** veri olduğu gibi ("13,5x19,5 cm"), filtrede gruplanır.
- **Sayı:** `2.317`.

`formatTitle` saf bir fonksiyon olarak `lib/format/` altında, birim testleriyle (en az 30 gerçek örnek).
