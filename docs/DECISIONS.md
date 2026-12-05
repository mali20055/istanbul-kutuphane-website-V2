# DECISIONS.md — Karar Günlüğü ve Açık Sorular

Yeni karar alındıkça en alta eklenir. Kararı kimin verdiği yazılır (Kullanıcı / Claude önerisi, kullanıcı onaylı).

## Alınan kararlar

| Kod | Tarih | Karar | Veren |
|---|---|---|---|
| K-01 | 2026-12-05 | Web uygulaması Android uygulamasının (`istanbul-kutuphane-V2`) yerini alır. Android emekliye ayrılır | Kullanıcı |
| K-02 | 2026-12-05 | Siteye **tek ortak parolayla** girilir. Giren herkes her şeyi yapabilir. Kayıt ol yok | Kullanıcı |
| K-03 | 2026-12-05 | Ortak parola, Firebase Auth'ta tek bir e-posta/parola hesabıyla uygulanır. Kurallar bu hesabın UID'sine kilitlenir (`FIREBASE.md` §4–5) | Claude önerisi (K-02'nin uygulanışı) |
| K-04 | 2026-12-05 | "Kütüphane Kâtibi (AI)" ve "Mekân & Raf Planı" bölümleri **kalır**. Salon/raf bilgileri kullanıcı tarafından sonra elle girilir | Kullanıcı |
| K-05 | 2026-12-05 | Kitap formunda **raf konumu** ve **etiketler** isteğe bağlı alanlar olarak bulunur | Kullanıcı |
| K-06 | 2026-12-05 | Hosting: **Vercel** | Kullanıcı |
| K-07 | 2026-12-05 | Kapak görselleri genel okunur kalır (mevcut URL'lerin çoğu zaten herkese açık GCS URL'si). Kitap verisi ve fiyatlar kilitli | Claude önerisi |
| K-08 | 2026-12-05 | Firestore alan adları değişmez (`current_value`, `location`, `categories`…). `location` = raf belge kimliği, `categories` = etiketler | Claude önerisi |
| K-09 | 2026-12-05 | BÜYÜK HARF veri değiştirilmez. Görüntüleme `formatTitle` ile Türkçe başlık düzeninde. Yeni kitaplar varsayılan olarak BÜYÜK HARF kaydedilir (tutarlılık), ayarlardan kapatılabilir | Claude önerisi, kullanıcı onayı bekliyor (A-03) |
| K-10 | 2026-12-05 | Arama tamamen istemcide (MiniSearch + Türkçe normalizer), sonuç kümesi asla kesilmez | Claude önerisi (gerçek veriyle test edildi) |
| K-11 | 2026-12-05 | Silme = çöp kutusuna taşıma (`books_trash`), geri alınabilir | Claude önerisi |
| K-12 | 2026-12-05 | Vercel görsel optimizasyonu kullanılmaz, küçük kapaklar Storage'da üretilir (`kapak_kucuk/`) | Claude önerisi |
| K-13 | 2026-12-05 | Kâtip iki adımlı çalışır (sorgu genişletme → istemcide aday seçimi → model seçimi). Sunucuda servis hesabı tutulmaz | Claude önerisi |
| K-14 | 2026-12-05 | Varsayılan tema koyu ("Gece"), açık tema ("Parşömen") ayarlardan | Claude önerisi |

## Açık sorular

| Kod | Soru | Varsayılan (cevap gelene kadar) | Ne zaman gerekli |
|---|---|---|---|
| A-01 | Android geçişi: kurallar Faz 1'de hemen tam kilitlensin mi (A), yoksa ekleme web'e gelene kadar okuma açık mı kalsın (B)? (`FIREBASE.md` §6) | A (hemen kilitle) | Faz 1 |
| A-02 | Ortak hesabın e-postası | `kitaplik@istanbulkutuphane.app` | Faz 1 |
| A-03 | Yeni kitaplar BÜYÜK HARF'e çevrilerek mi kaydedilsin? (K-09) | Evet | Faz 6 |
| A-04 | "KONSTANTİNOPOLİS / İSTANBUL İMPARATORLUK" kitabının gerçek yılı (veride 2055) | Düzeltilmez, uyarı rozeti | Faz 3 |
| A-05 | Firestore zamanlanmış yedekleri açılsın mı? (küçük ücret) | Hayır, manuel yedek | Faz 1 |
| A-06 | Özel alan adı kullanılacak mı? (örn. kitaplik.ornek.com) | Hayır, `*.vercel.app` | Faz 7 |
| A-07 | Kâtip için Gemini API anahtarı: mevcut bir anahtar mı kullanılacak, yeni mi açılacak? | Yeni, kotası sınırlı | Faz 9 |
| A-08 | Public eski repolar (`KutuphaneApp`, `KutuphaneApp_V2`) private yapılsın mı? (`FIREBASE.md` D2–D3) | Önerilir, kullanıcı yapar | Herhangi bir zaman |
| A-09 | `C:\Projects\CLAUDE.md` (Akademik İnşaat) kendi proje klasörüne taşınsın mı? Taşınmazsa bu projede de yüklenir | Taşınması önerilir | Faz 0 öncesi |
| A-10 | Canlı veride `categories` artık **22 sabit konuyla dolu** (2.428 kitap, kitap başına ort. 6–7; `docs/reference/veri-profili-canli.md` §5). K-08 bu alanı kullanıcı **etiketleri** için ayırmıştı. Konular "Konu" faseti olarak mı kullanılsın, etiketler için yeni bir alan (örn. `tags`) mı açılsın? | Mevcut değerlere dokunulmaz. `categories` salt okunur "Konu" verisi sayılır; etiket alanı kararı kullanıcıda | Faz 1 (okuyucu şeması), Faz 8 |
| A-11 | 2.376 kitapta uzun (ort. 1.110 karakter) yapay zekâ üretimi açıklama, 2.424 kitapta 768 boyutlu `descriptionEmbedding` vektörü ve `hasDescription` alanı var. Bunları hangi araç yazdı, hâlâ çalışıyor mu? Web'de yeni kitaplar için açıklama/vektör üretimi sürmeli mi? Kâtip (ARCHITECTURE.md §9) bu vektörleri kullanmalı mı? | Veriye dokunulmaz; okuyucu bu alanları yok sayar, yazmalar `merge` ile korur. Kâtip tasarımı Faz 9'da yeniden değerlendirilir | Faz 1 (bilgi), Faz 9 |
| A-12 | **Performans riski:** vektörler belge başına ~7–10 KB. İstemci SDK'sı dinleyicide alan seçemez; katalogun soğuk yüklemesi ~1 MB yerine **~17–24 MB** olur ve IndexedDB'de tutulur (SEARCH.md §3, PWA.md varsayımlarını bozar). Vektörler ayrı koleksiyona (örn. `book_vectors/{id}`) taşınsın mı? (yedekli, dry-run'lı migrasyon, kullanıcı onayıyla) | Taşıma önerilir, onay bekliyor. O zamana kadar Faz 1 ölçer ve raporlar | Faz 1 başında |
| A-13 | SEARCH.md açıklama ağırlığını (×0.2) "açıklamalar boş" varsayımıyla koydu. Artık açıklamalar uzun: tek kelimelik aramalarda (ör. `bizans`) açıklamada geçen yüzlerce kitap sonuca girebilir. Varsayılan aramada açıklama yer alsın mı? | Varsayılan arama ad/yazar/yayınevi; açıklama ayrı bir "açıklamalarda da ara" seçeneği. Faz 4'te ölçülüp karar verilir | Faz 4 |
| A-14 | Canlıda yılı bu yıldan büyük **6** kitap var (2046, 2047, 2055, 2083, 2824, 5026), A-04 genişledi | Düzeltilmez, uyarı rozeti; Faz 3'te liste kullanıcıya sorulur | Faz 3 |
| A-15 | Storage'da `updates/` (3 nesne, 82 MB) ve `logs/` (3 nesne) klasörleri var (Android güncelleme/günlük dosyaları olabilir). FIREBASE.md §5 kural taslağı bunları kapatır. `kapak_resimleri/` klasörü artık yok; 2 kitap hâlâ oraya işaret ediyor (`failed`) | Kurallar taslaktaki gibi kapatır; dosyalar silinmez | Faz 1 |
| A-16 | Tekil `category` alanında "İSTANBUL" varyantları (371 kitap, Android varsayılanı gibi). `location`'da tek değer: "2 ADET VAR" (raf değil, not) | `category` yok sayılır (korunur). "2 ADET VAR" notu Faz 3'te açıklamaya/nota taşınması için kullanıcıya sorulur | Faz 3 |
