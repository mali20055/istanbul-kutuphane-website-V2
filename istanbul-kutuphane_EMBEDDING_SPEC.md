# EMBEDDING / ANLAMSAL ARAMA — Teknik Spec (Taslak)

> İstanbul Kütüphanesi'nin "büyük özelliği". Mimari daha önce konuşuldu, **web tarafında henüz
> inşa edilmedi.** Bu dosya, özelliği tek başına kurabilecek bir ajan için yeterli detayı
> hedefler. `[TEYİT]` işaretli yerleri koda/Firebase'e bakarak doğrula; `[KARAR]`
> işaretli yerleri ben onaylamadan kodlama.
>
> **Teyit notu (11 Ara 2026, Faz 1):** Canlı veri profiline (`docs/reference/veri-profili-canli.md`,
> 5 Ara 2026) göre **vektörler zaten üretilmiş**: 2.424 kitapta `descriptionEmbedding`
> (Firestore VectorValue, **768 boyut**). Kaynak alan `aiSummary` değil **`description`**.
> Vektörleri hangi aracın ürettiği bilinmiyor (A-11); `enrich-books.js` bu repoda yok (eski
> Android reposunda olabilir). Bu yüzden "Aşama A"nın büyük kısmı fiilen yapılmış durumda;
> asıl iş sorgu tarafı (Faz 9, `docs/ARCHITECTURE.md` §9 + `docs/GECE_MODU.md` §5.3, K-17 önerisi).
> Aşağıda teyit edilen yerler ✅/⚠️ ile işaretlendi.


> **Karar (11 Ara 2026, K-21):** Bu spec'in açık `[KARAR]` noktaları kapandı: vektörler `book_vectors/{id}`'ye
> taşınır; metrik **COSINE**; en yakın **40** aday sözcük adaylarıyla birleştirilir, model en fazla **12** öneri
> seçer; model adı mevcut vektörlerle kosinüs karşılaştırmasıyla belirlenir; sorgu sunucuda kullanıcının ID
> belirteciyle REST `findNearest` (yedek: salt okunur servis hesabı). Ayrıntı ve sıra: `docs/DECISIONS.md` K-21.
> Uygulama tüm diğer kullanıcı işleri bittikten sonra, kullanıcının "başla" demesiyle yapılır.

---

## 1. Amaç

Kullanıcı serbest metin yazsın ("Fatih döneminde İstanbul'un su yapıları" gibi), sistem
anahtar kelime eşleşmesi değil **anlam** üzerinden en yakın kitapları döndürsün. Bu
koleksiyon niş/akademik/yerel yayıncılık ağırlıklı olduğu için klasik arama zayıf kalıyor;
anlamsal arama burada belirgin fark yaratır.

## 2. İki aşamalı mimari

**Aşama A — İndeksleme (bir kerelik + yeni kitapta tetiklenen):**
- Her kitabın `description` (AI açıklaması) alanı Gemini embedding API'sine gönderilir.
  ✅ Teyit: alan adı `description` (`aiSummary` diye bir alan yok).
- Dönen vektör Firestore'da kitap dokümanına yazılır. ✅ Teyit: canlıda alan adı
  **`descriptionEmbedding`** (2.424 belge, 768 boyut). Yeni ad (`embedding`) açılmaz.
- ⚠️ `enrich-books.js` bu repoda yok. Mevcut vektörleri üreten araç bilinmiyor (A-11); Firebase
  "Vector Search with Firestore" eklentisi olabilir (`npx firebase ext:list --project istanbulkutuphane`,
  kullanıcı girişi gerekir). Eklenti etkinse her `books` yazmasında vektörü kendisi yeniden üretir:
  ayrı bir `embed-books.js` gereksiz olabilir ve A-12 taşımasını etkiler.

**Aşama B — Sorgu (hızlı, ucuz):**
- Kullanıcının sorgusu çalışma anında embedding'e çevrilir.
- Firestore'da vektör araması yapılır, en yakın N sonuç döner.
- Bu kısım **AI değil, saf sayısal karşılaştırma** olduğu için anlık ve neredeyse ücretsiz.
  "Her aramada her şeyi yeniden oku" değil; "bir kere hazırla, sonra hızlı karşılaştır".

## 3. Teknik seçimler

- **Embedding modeli:** Gemini embedding API. `[TEYİT]` ✅ **Boyut 768** (canlı veride ölçüldü).
  ⚠️ Model adı veride yazmıyor (`embeddingModel` alanı yok). Sorgu vektörü **aynı modelle**
  üretilmek zorunda; model adı vektörü üreten araçtan öğrenilmeli (A-11). Config'ten oku, hard-code etme.
- **Vektör araması:** Firestore native vector search (KNN). `[TEYİT]` indeks gereksinimi
  ve bölge (region) desteği. ⚠️ Faz 1'de doğrulanmadı (ağ/konsol erişimi yok): veritabanı `eur3`
  (Avrupa çoklu bölge, `docs/reference/firebase-durum.md`). Vektör indeksi konsol/CLI ile kullanıcı
  onayıyla oluşturulur. Faz 9 başında Google belgelerinden teyit edilecek.
- **Mesafe metriği:** `[KARAR]` COSINE öneri; DOT_PRODUCT / EUCLIDEAN alternatif.
- **Döndürülecek sonuç sayısı:** `[KARAR]` ilk etapta 20, arayüzde 10 göster.

## 4. Veri modeli (books koleksiyonu)

✅ Teyitli mevcut alanlar (canlı, 5 Ara 2026):
- `description` (string): gerçek açıklama 2.376 kitapta, ort. 1.110 karakter, Markdown italik içerir.
  `"AÇIKLAMA YOK"` veya boş: 163.
- `hasDescription` (boolean): true 2.371, false 57, alan yok 111.
- `categories` (string[]): 22 sabit konu ("Genel" dahil), 2.428 kitapta.
- `descriptionEmbedding` (VectorValue, 768): 2.424 kitapta. Gerçek açıklaması olmayan ama vektörü olan: 51.

Eklenecek (yazma işi; onay gerektirir):
- `embeddingModel`: hangi model+sürümle üretildiği (model değişince yeniden indeksleme için).
- `embeddedAt`: zaman damgası.
- Vektör alanı **`descriptionEmbedding` olarak kalır** (K-08: Firestore alan adları değişmez).
  A-12 onaylanırsa vektörler `book_vectors/{id}` koleksiyonuna taşınır (katalog yükü için).

Web okuyucusu (`lib/books/schema.ts`, Faz 1) vektörü okumaz, sadece varlığını (`hasEmbedding`) not eder;
yazmalar `merge` ile yapıldığından Android/araçların yazdığı alanlar korunur.

## 5. İndeksleme scripti — davranış

- Yalnızca `hasDescription == true` ve (`descriptionEmbedding` yok **veya** `embeddingModel`
  güncel değil) olan kitapları işle → tekrar çalıştırınca baştan üretmesin.
- Batch + hız sınırı (API kotası). Hata olan kitabı atla, sonunda özet rapor yaz.
- `description` boşsa veya "AÇIKLAMA YOK" ise embedding üretme, atla ve logla.
  (Bugün 51 kitapta açıklama yokken vektör var: bunlar ayrıca raporlanmalı.)
- Script tek kaynaktan config okur; API anahtarı ortam değişkeninden gelir, **koda gömülmez.**

## 6. Sorgu akışı — arayüz

1. Kullanıcı arama kutusuna yazar.
2. Sorgu embedding'e çevrilir (sunucu tarafı / API route — anahtar istemciye sızmaz).
3. Firestore vektör araması → en yakın N kitap.
4. Sonuçlar mevcut kitap kartı bileşeniyle listelenir; skorla sıralı.
5. **Yedek:** vektör araması boş/başarısızsa mevcut klasik aramaya düş.

## 7. Maliyet / performans notu

- İndeksleme tek seferlik ana maliyet; sonra yalnızca yeni kitaplarda tetiklenir.
- Sorgu başına maliyet = 1 küçük embedding çağrısı; karşılaştırma Firestore tarafında.
- `[KARAR]` sorgu embedding'lerini kısa süreli cache'lemek (aynı aramayı tekrar
  edenler için) istenir mi?

## 8. Bu özellik hangi siteye?

`[KARAR]` Daha önce "hangi siteye eklenecek" sorusu açıktı: İstanbul Kütüphanesi keşif
sitesi mi, yoksa ortak backend üzerinden ikisi de mi? Bu spec kütüphane sitesi içindir;
ortak kullanılacaksa script ve API route paylaşımlı tasarlanır.

Not: `CLAUDE.md`'ye göre bu repo **özel, parolalı** uygulamadır; sunucuda servis hesabı tutulmaz
(K-13). Sorgu API'si kullanıcının Firebase ID belirteciyle Firestore REST `findNearest` çağırır
(GECE_MODU.md §5.3). "Herkese açık site" yönü (A-17) seçilirse bu tasarım değişir.

## 9. SORMADAN YAPMA

- Üretim Firestore'una toplu `embedding` yazma işlemini ben onaylamadan başlatma
  (önce küçük bir örnek kümede dene, raporla).
- Model/boyut/metrik seçimini kesinleştirmeden tüm koleksiyonu indeksleme (yeniden
  üretmek pahalı olur).
