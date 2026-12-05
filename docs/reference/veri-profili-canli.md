# Canlı veri profili

> Üretildi: 5 Aralık 2026 23:54 (İstanbul saati) · `scripts/profile.mjs` (salt okunur, firebase-admin).
> Karşılaştırma: Temmuz yedeği `firestore-backup-2026-07-24T16-17-06-722Z.json` (2026-07-24T16:17:06.723Z), **aynı kodla** profillendi.
> Bu dosya script tarafından üretilir; elle düzenleme yerine scripti yeniden çalıştır.

## 1. Temmuz yedeğine göre farklar (özet)

| Ölçü | Temmuz 2026 | Canlı | Fark |
|---|---|---|---|
| Kitap sayısı | 2.317 | 2.539 | +222 |
| `id` alanı eksik | 143 | 0 | −143 |
| coverSyncStatus = `synced` | 2.317 | 2.537 | +220 |
| coverSyncStatus = `failed` | 0 | 2 | +2 |
| Kapak URL: storage.googleapis.com (genel URL) → kapak_gorselleri/ | 62 | 2.174 | +2.112 |
| Kapak URL: firebasestorage (token'lı indirme URL'si) → kapak_gorselleri/ | 131 | 363 | +232 |
| Kapak URL: storage.googleapis.com (genel URL) → kapak_resimleri/ | 2.124 | 2 | −2.122 |
| `createdAt` tipi: null | 2.174 | 2.173 | −1 |
| `createdAt` tipi: int | 0 | 224 | +224 |
| `createdAt` tipi: timestamp | 143 | 142 | −1 |
| `updatedAt` tipi: null | 2.317 | 2.168 | −149 |
| `updatedAt` tipi: int | 0 | 371 | +371 |
| Koleksiyon `books` belge sayısı | 2.317 | 2.539 | +222 |
| Koleksiyon `debug_logs` belge sayısı | 87 | 87 | = |

**DATA.md §2'de olmayan alanlar (canlı):** `descriptionEmbedding` (2.424), `hasDescription` (2.428)

## 2. `books` alan tablosu (DATA.md §2, canlı)

"Dolu" = alan var, `null` değil, boş metin/boş dizi değil (0 sayısı dolu sayılır). Parantez içi: Temmuz.

| Alan | Tipler (canlı) | Var | Dolu | Not |
|---|---|---|---|---|
| `id` | string 2.539 | 2.539 | 2.539 (2.174) | 0 belgede eksik (Temmuz 143). Belge kimliğinden farklı: 0 |
| `title` | string 2.539 | 2.539 | 2.539 (2.317) | %97,8 BÜYÜK HARF. Baş/son boşluk 99, çift boşluk 74 |
| `author` | string 2.539 | 2.539 | 2.539 (2.317) | 1.745 farklı ham değer (temizlenince 1.737). KOLLEKTİF varyantları: "KOLLEKTİF" 148, "KOLLEKTİF " 31, "Kollektif" 5, "KOLEKTİF" 3. Çok yazarlı (, - & ve): 407 |
| `publisher` | string 2.539 | 2.539 | 2.534 (2.317) | 1.091 farklı ham değer (temizlenince 1.031). "YAYINEVİ BİLGİSİ YOK" 26 |
| `year` | int 2.539 | 2.539 | 2.539 (2.317) | 1820–5026. 0 olan 11. Gelecek yıl 6 |
| `pages` | int 2.538, string 1 | 2.539 | 2.539 (2.317) | Sayı olmayan: "Açıklama Yok"×1. 0 olan 0 |
| `size` | string 2.539 | 2.539 | 2.469 (2.248) | En sık: 13,5x19,5 cm (199), 13,5x21 cm (130), 16,5x24 cm (59) |
| `price` | int 2.515, float 24 | 2.539 | 2.539 (2.317) | 0 olan 1, negatif 0 |
| `current_value` | float 1.362, int 1.177 | 2.539 | 2.539 (2.317) | 0 olan 1, negatif 0 |
| `description` | string 2.539 | 2.539 | 2.427 (2.246) | "AÇIKLAMA YOK" veya boş: 163. Gerçek açıklama: 2.376 (Temmuz 343), ortalama 1.110 karakter, 200+ karakter 2.373 |
| `imageUrl` | string 2.539 | 2.539 | 2.539 (2.317) | storage.googleapis.com (genel URL) 2.176; firebasestorage (token'lı indirme URL'si) 363 |
| `coverSyncStatus` | string 2.539 | 2.539 | 2.539 (2.317) | synced 2.537, failed 2 |
| `createdAt` | null 2.173, int 224, timestamp 142 | 2.539 | 366 (143) | Aralık 2026-01-13 → 2026-11-19 |
| `updatedAt` | null 2.168, int 371 | 2.539 | 371 (0) | Aralık 2026-07-25 → 2026-11-19 |
| `isbn` | string 2.539 | 2.539 | 140 (0) | 13 hane 127, 12 hane 7, 6 hane 1, 3 hane 1, 5 hane 1, 8 hane 1 |
| `location` | string 2.539 | 2.539 | 1 (0) | Değerler: "2 ADET VAR" ×1 |
| `category` | string 2.539 | 2.539 | 371 (0) | "İSTANBUL" 231, "İstanbul" 135, "istanbul" 3, "ISTANBUL" 1, "İstanbul ." 1 |
| `categories` | array 2.428 | 2.428 | 2.428 (0) | 22 farklı değer (sabit konu listesi, §5) |
| `descriptionEmbedding` | object 2.424 | 2.424 | 2.424 (0) | Firestore VectorValue: 768 boyut × 2.424 · **DATA.md'de yok** |
| `hasDescription` | boolean 2.428 | 2.428 | 2.428 (0) | true 2.371, (alan yok) 111, false 57 · **DATA.md'de yok** |

### Kimlik biçimleri (belge kimliği)

| Biçim | Canlı | Temmuz |
|---|---|---|
| sayısal (5–7 hane, eski toplu içe aktarma) | 2.102 | 2.103 |
| UUID (Android) | 294 | 71 |
| Firestore otomatik kimlik (20 karakter) | 143 | 143 |

### Yılı 2026'dan büyük kayıtlar (veri hatası adayları, M4)

- `89e86f37-0e8b-4df3-9456-339ae8149c1e` BEYOĞLU'NDA BÜYÜLÜ GECELER: **2046**
- `8a2a346a-3a50-4323-a6a7-6d8c2e1f18d8` DEVRİM ERBİL ŞİİRSEL SOYUTLAMALARLA İSTANBUL: **2047**
- `a931b9b3-c364-4a67-bf35-28b02e0a1cbf` İSTANBUL PERİLİ KÖŞKLER KENT REHBERİ İSTANBUL'UN TARİHİ YAPILARINDAKİ MİTLER VE HAYALET ÖYKÜLERİ: **5026**
- `c96030f4-8fe8-4e14-af8e-96323be72c0b` GÖZTEPE'DE BİR KÖŞKÜ VURDULAR: **2083**
- `fe9095aa-2658-49d8-9e9a-cb0a5008bf73` TO THE CITY ALONG THE ANCİENT WALLS OF ISTANBUL: **2824**
- `zZuh4UxTBQizPad0u3Pj` KONSTANTİNOPOLİS / İSTANBUL İMPARATORLUK BAŞKENTİNDE MEKÂNIN VE İMGENİN YENİDEN İNŞASI: **2055**

## 3. Kapak dosyaları (Storage, canlı)

Bucket `istanbulkutuphane.firebasestorage.app`: toplam 2.543 nesne.

| Klasör | Nesne | Boyut |
|---|---|---|
| `kapak_gorselleri/` | 2.537 | 260 MB |
| `logs/` | 3 | 0 MB |
| `updates/` | 3 | 82 MB |

- `imageUrl`'nin gösterdiği nesne **bulunamayan** kitap: **2**
- `coverSyncStatus = failed`: 2; bunlardan nesnesi aslında var olan: 0
- Nesnesi yok ama `failed` işaretli değil: 0
- Aynı dosya adı iki klasörde birden (`kapak_gorselleri/` ve `kapak_resimleri/`): 0
- Hiçbir kitabın `imageUrl`'sinin göstermediği kapak nesnesi (yetim aday): 0

Kapağı bulunamayan ilk 10 örnek:

- `140ff1f6-b325-4644-be7c-948435ff145a` İstanbul Havacılık Müzesi → `kapak_resimleri/140ff1f6-b325-4644-be7c-948435ff145a.jpg` (durum: failed)
- `14c51233-91db-42fd-82af-362fb2480861` Meşhur Yenikapı Cinayeti → `kapak_resimleri/14c51233-91db-42fd-82af-362fb2480861.jpg` (durum: failed)

## 4. Arama ve arayüzü etkileyen profil (DATA.md §3, canlı)

| Ölçü | Canlı | Temmuz | DATA.md'de yazan |
|---|---|---|---|
| Ad/yazar/yayınevinde "istanbul" ile başlayan kelime | 1.736 | 1.617 | 1.617 |
| Adda kesme işareti | 809 | 731 | 731 |
| Boşluksuz yapışık noktalama (M.ORHAN, KÜLTÜR,SANAT) | 302 | 273 | 160 |
| Şapkalı harf (Â Î Û) | 169 | 141 | 140 |
| Adda tek karakterli kelime | 413 | 369 | 369 |
| Adda Roma rakamı (ii–xxxix) | 81 | 75 | — |
| "İSTANBULUM" serisi | 59 | 59 | 56 |
| Yıl 1990–2020 arası | 1.969 | 1.813 | 1.761 |

**On yıl dağılımı (canlı):** 1820'ler 1 · 1880'ler 2 · 1900'ler 1 · 1910'ler 2 · 1920'ler 1 · 1930'ler 7 · 1940'ler 13 · 1950'ler 29 · 1960'ler 39 · 1970'ler 72 · 1980'ler 126 · 1990'ler 341 · 2000'ler 664 · 2010'ler 910 · 2020'ler 314

**En kalabalık yayınevleri (trim + tek boşluk):**

- İSTANBUL BÜYÜKŞEHİR BELEDİYESİ KÜLTÜR A.Ş. (114)
- İSTANBUL BÜYÜKŞEHİR BELEDİYESİ (95)
- İSTANBUL 2010 AVRUPA BAŞKENTİ (70)
- YAPI KREDİ YAYINLARI (58)
- TÜRKİYE İŞ BANKASI KÜLTÜR YAYINLARI (53)
- DOĞAN KİTAP (38)
- İLETİŞİM YAYINLARI (38)
- İSTANBUL TİCARET ODASI (31)
- TARİH VAKFI (31)
- YAYINEVİ BİLGİSİ YOK (26)

**En kalabalık yazarlar:**

- KOLLEKTİF (179)
- ÇELİK GÜLERSOY (29)
- HALÛK Y. ŞEHSUVAROĞLU (23)
- HALDUN HÜREL (12)
- EMİNE B. TESAVUL (10)
- RAKIM ZİYAOĞLU (10)
- M. ÂKİF AYDIN - COŞKUN YILMAZ (9)
- ORHAN ERDENEN (9)
- İHSAN YÜCEL (8)
- İLBER ORTAYLI (8)

**En sık ebatlar:** 13,5x19,5 cm (199) · 13,5x21 cm (130) · 16,5x24 cm (59) · 14x21 cm (57) · 17x24 cm (55) · 16x24 cm (52) · 14x20 cm (50) · 13x19,5 cm (47) · 16x23 cm (47) · 13.5x21 cm (44)

## 5. Temmuz'dan sonra eklenen içerik (belgelerde yok)

- **Açıklamalar artık dolu.** Gerçek açıklaması olan kitap: 2.376 / 2.539 (Temmuz: 343). Ortalama 1.110 karakter, 200+ karakter 2.373, Markdown italik (`*…*`) içeren 1.966. Metinler ansiklopedik ve yapay zekâ üretimi görünümünde.
- **`hasDescription`** (boolean): true 2.371, (alan yok) 111, false 57.
- **`descriptionEmbedding`** (Firestore VectorValue): 768 boyut × 2.424. Gerçek açıklaması olmayan ama vektörü olan: 51.
- **`categories`** (dizi): 2.428 kitapta dolu, 22 farklı değer. Değerler sabit bir konu listesinden (eski `lib/types.ts`'deki 22 kategoriyle aynı adlar). Kitap başına sayı dağılımı: 1→63, 2→30, 3→106, 4→196, 5→327, 6→452, 7→428, 8→391, 9→232, 10→125, 11→49, 12→21, 13→6, 14→2.

| Konu (`categories` değeri) | Kitap |
|---|---|
| Semt Tarihi | 1.862 |
| Mimari | 1.848 |
| Osmanlı Dönemi | 1.597 |
| Kent Yaşamı | 1.352 |
| Sanat ve Müze | 1.259 |
| Azınlıklar | 935 |
| Anı-Hatırat | 820 |
| Cumhuriyet Dönemi | 784 |
| Eğitim | 747 |
| Bizans Dönemi | 606 |
| Akademik Yayın | 587 |
| Fotoğraf | 581 |
| Siyasi Tarih | 517 |
| Roman | 498 |
| Ulaşım | 459 |
| Çarşı ve Ticaret | 446 |
| Din ve Tasavvuf | 411 |
| Gastronomi | 265 |
| Seyahatname | 187 |
| Gezi Rehberi | 80 |
| Genel | 57 |
| Çocuk Kitabı | 33 |

- **`category`** (tekil): "İSTANBUL" 231, "İstanbul" 135, "istanbul" 3, "ISTANBUL" 1, "İstanbul ." 1.
- **`isbn`**: 140 kitapta dolu (13 hane 127, 12 hane 7, 6 hane 1, 3 hane 1, 5 hane 1, 8 hane 1).
- **`location`**: "2 ADET VAR" ×1 (raf kimliği değil, serbest not).

---

Notlar: tanımlar `scripts/lib/profile-core.mjs` içinde. DATA.md'deki sayılar sohbette farklı bir betikle
hesaplanmıştı; "Temmuz" sütunu aynı yedeğin **bu kodla** yeniden hesaplanmış halidir. İkisi arasındaki
küçük farklar tanım farkıdır, veri değişikliği değildir. Asıl değişim "Temmuz → Canlı" sütunlarındadır.
