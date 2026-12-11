# EMBEDDING / ANLAMSAL ARAMA — Teknik Spec (Taslak)

> İstanbul Kütüphanesi'nin "büyük özelliği". Mimari daha önce konuşuldu, **henüz inşa
> edilmedi.** Bu dosya, özelliği tek başına kurabilecek bir ajan için yeterli detayı
> hedefler. `[TEYİT]` işaretli yerleri koda/Firebase'e bakarak doğrula; `[KARAR]`
> işaretli yerleri ben onaylamadan kodlama.

---

## 1. Amaç

Kullanıcı serbest metin yazsın ("Fatih döneminde İstanbul'un su yapıları" gibi), sistem
anahtar kelime eşleşmesi değil **anlam** üzerinden en yakın kitapları döndürsün. Bu
koleksiyon niş/akademik/yerel yayıncılık ağırlıklı olduğu için klasik arama zayıf kalıyor;
anlamsal arama burada belirgin fark yaratır.

## 2. İki aşamalı mimari

**Aşama A — İndeksleme (bir kerelik + yeni kitapta tetiklenen):**
- Her kitabın `aiSummary` (AI açıklaması) alanı Gemini embedding API'sine gönderilir.
- Dönen vektör Firestore'da kitap dokümanına yazılır (`embedding` alanı).
- Mevcut `enrich-books.js` scriptine benzer, ayrı bir script olur (ör. `embed-books.js`).

**Aşama B — Sorgu (hızlı, ucuz):**
- Kullanıcının sorgusu çalışma anında embedding'e çevrilir.
- Firestore'da vektör araması yapılır, en yakın N sonuç döner.
- Bu kısım **AI değil, saf sayısal karşılaştırma** olduğu için anlık ve neredeyse ücretsiz.
  "Her aramada her şeyi yeniden oku" değil; "bir kere hazırla, sonra hızlı karşılaştır".

## 3. Teknik seçimler

- **Embedding modeli:** Gemini embedding API. `[TEYİT]` model adı ve boyut (ör. 768 /
  1536) — projede hangisinin kullanılacağına karar verince sabitle, hard-code etme,
  config'ten oku.
- **Vektör araması:** Firestore native vector search (KNN). `[TEYİT]` indeks gereksinimi
  ve bölge (region) desteği.
- **Mesafe metriği:** `[KARAR]` COSINE öneri; DOT_PRODUCT / EUCLIDEAN alternatif.
- **Döndürülecek sonuç sayısı:** `[KARAR]` ilk etapta 20, arayüzde 10 göster.

## 4. Veri modeli (books koleksiyonu)

Mevcut alanlar: `description` / `aiSummary`, `categories` (21 + "Genel"), `hasDescription`.
Eklenecek:
- `embedding`: vektör (array) — Aşama A çıktısı.
- `embeddingModel`: hangi model+sürümle üretildiği (model değişince yeniden indeksleme için).
- `embeddedAt`: zaman damgası.

`[TEYİT]` alan adlarını mevcut Firestore şemasıyla hizala; Kotlin uygulamasının yazdığı
alanları bozma.

## 5. İndeksleme scripti — davranış

- Yalnızca `hasDescription == true` ve (`embedding` yok **veya** `embeddingModel`
  güncel değil) olan kitapları işle → tekrar çalıştırınca baştan üretmesin.
- Batch + hız sınırı (API kotası). Hata olan kitabı atla, sonunda özet rapor yaz.
- `aiSummary` boşsa embedding üretme, atla ve logla.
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

## 9. SORMADAN YAPMA

- Üretim Firestore'una toplu `embedding` yazma işlemini ben onaylamadan başlatma
  (önce küçük bir örnek kümede dene, raporla).
- Model/boyut/metrik seçimini kesinleştirmeden tüm koleksiyonu indeksleme (yeniden
  üretmek pahalı olur).
