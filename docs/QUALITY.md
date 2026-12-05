# QUALITY.md — 10/10 Puan Kartı

Kullanıcı mevcut siteye "1/10" dedi. Bu kart "10/10"un somut tanımı. Her faz sonunda Claude Code ilgili
başlıkları puanlar (rapor §8). Faz 10'da hepsi puanlanır. 9'un altı, ne eksik olduğuyla birlikte yazılır.

Puanlama dürüst olmalı. Kanıtsız puan yok: her puanın yanında ölçüm, test veya ekran görüntüsü.

| # | Başlık | Bugün (5 Ara 2026) | 10 neye benzer | Nasıl ölçülür |
|---|---|---|---|---|
| 1 | **Bulma** (arama doğruluğu ve hızı) | 1: site gerçek veriye bağlı değil, 15 uydurma kitap. Android'de tek kelimelik aramalar kitapların çoğunu gizliyor | Koleksiyondaki her kitap, adının/yazarının herhangi bir kelimesiyle, Türkçe karakter, şapka, kesme, yazım hatası fark etmeksizin bulunur. Her tuşta anında. Eşleşme vurgulu | Altın testler + temel doğruluk %100. p95 < 10 ms. Elle 20 rastgele kitap denemesi |
| 2 | **Filtre ve sıralama** | 2: uydurma kategoriler, gerçek veride kategori yok | Yazar/yayınevi/yıl/ebat/raf/etiket/akıllı filtreler doğru sayılarla. Türkçe alfabetik sıralama kusursuz. URL'de, paylaşılabilir, geri tuşu doğru | Faset sayısı testleri, Türkçe sıralama testi, e2e geri tuşu |
| 3 | **Ekleme akışı** | 1: ekleme yok | Telefonda kameradan kayda < 30 sn. PC'de sürükle-bırak/yapıştır. Mükerrer uyarısı. Veri hiç kaybolmaz. Art arda mod | ADD_BOOK.md §10, kronometreyle gerçek cihaz testi |
| 4 | **Veri bütünlüğü ve güvenlik** | 1: veritabanı herkese açık (kod kanıtı), yedek düzensiz | Kurallar sahibe kilitli ve testli. Silme geri alınabilir. Toplu işlemler yedekli ve dry-run'lı. Düzenli yedek | Kural testleri, anonim erişim denemesi, yedek dosyaları |
| 5 | **Mobil deneyim** (390px) | 3: tema hoş ama URL yok, geri tuşu çalışmaz, alt navigasyon yok | Tek elle kullanım: alt sekme, başparmak bölgesinde eylemler, alt sayfalar, 44px hedefler, güvenli alanlar, klavye alanı kapatmaz | Playwright 390 ekranları, gerçek iPhone + Android turu |
| 6 | **Masaüstü deneyim** (1440px) | 3: geniş ekranı kullanmıyor, klavye kısayolu yok | Yan filtre paneli, yoğun ızgara/liste, klavye kısayolları, komut paleti, sürükle-bırak, çoklu seçim (Shift) | Kısayol listesi testi, 1440 ekranları |
| 7 | **Görsel tasarım ve tema** | 4: atmosfer var, ama tekdüze, süs fazla, tipografi hiyerarşisi zayıf, Cinzel sadece `latin` alt kümesiyle yüklendiği için Ğ, İ, Ş yedek fonta düşüyor | Tema hissedilir ama içerik önde. Tutarlı token'lar, net hiyerarşi, kapaklar parlıyor. Her ekranda tek imza. "Bunu bir ürün tasarımcısı yaptı" hissi | DESIGN.md §12–13 kontrolü, /impeccable critique, kullanıcının gözü |
| 8 | **Hareket** | 3: tek tip sayfa geçişi | Anlamlı, hızlı, kesilebilir. 10 imza an. Azaltılmış hareket karşılıkları. Hiçbir animasyon kullanıcıyı bekletmez | MOTION.md §4–6 kontrolü, 4× CPU'da fps |
| 9 | **Performans** | ?: ölçülmedi (15 kitapla anlamsız) | Mobil LCP < 2.5 s, CLS < 0.05, INP < 200 ms. 2.300 kitapta akıcı kaydırma. Küçük kapaklarla düşük bant | Lighthouse mobil, Web Vitals, DevTools Performance |
| 10 | **Erişilebilirlik** | 3: odak halkaları ve klavye gezintisi zayıf | WCAG 2.1 AA: kontrast, odak, klavye, ekran okuyucu etiketleri, canlı bölgeler, azaltılmış hareket | Lighthouse a11y ≥ 95, axe taraması, klavye ve ekran okuyucu turu |
| 11 | **Çevrimdışı ve PWA** | 1: PWA değil | Telefona kurulur, uçak modunda katalog ve arama tam çalışır, eklenen kitap sonra senkronize olur, güncelleme bildirimi | PWA.md §9 |
| 12 | **Metin, ton ve detay özeni** | 4: Türkçe iyi ama uydurma iddialar ("2.200+ cilt", "Byzantion'dan…" uydurma kitaplar) | Doğal Türkçe, "sen" dili, insan gibi hata mesajları, BÜYÜK HARF veri güzel görüntüleniyor, "AÇIKLAMA YOK" asla görünmüyor, boş durumlar özenli | DESIGN.md §11, ekran ekran metin turu |

## Faz bazında hedef

| Faz sonu | Hedeflenen başlıklar |
|---|---|
| 1 | 4 → 8 |
| 2 | 5, 6, 7 → 7 |
| 4 | 1, 2 → 9 |
| 6 | 3 → 9 |
| 7 | 11 → 9 |
| 10 | Hepsi ≥ 9 |
