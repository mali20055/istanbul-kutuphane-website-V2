# Keşif raporu — Faz 0 (5 Aralık 2026)

Mevcut kodun durumu, korunmaya değer parçalar ve riskler. `ARCHITECTURE.md` §1'in doğrulaması.
Canlı veri bulguları ayrı belgede: `veri-profili-canli.md`.

## 1. Genel yapı

- 2 commit (`Initial commit`, `feat: initialize Next.js project structure`). Google AI Studio çıktısı.
- Takip edilen 3.783 satırın ~3.350'si `components/` altında, 13 bileşen. Hepsi `'use client'`.
- Repoda **lockfile yoktu** (Faz 0'da `package-lock.json` eklendi).
- `app/page.tsx`: tek sayfa, `useState<ActivePage>` ile 5 "sayfa" (home, catalog, detail, map, ai-search)
  arasında geçiş. URL yok, geri tuşu ve derin link çalışmıyor. ✅ §1 doğru.
- `app/globals.css` tek satır (`@import "tailwindcss"`). Token yok: bileşenlerde **~430 sabit hex renk**
  (`bg-[#170E08]`, `text-[#C59B27]` …). Tema değiştirmek için her dosyaya dokunmak gerekir.

## 2. Bileşenler ne yapıyor

| Bileşen | Satır | Ne yapıyor | Not |
|---|---|---|---|
| `Navbar` | 206 | Masaüstü üst sekmeler + mobilde alt sabit çubuk, "2200+ Cilt Açık" rozeti | Uydurma sayı. Mobil alt çubuk fikri doğru yönde |
| `HomePageView` | 387 | Hero, "Kütüphanede Eser Nasıl Bulunur" 3 adım, öne çıkan eser, 6 "Tematik Salon" kartı | Uydurma salonlar ve kitap. 3'lü eşit kart ızgarası (yasak listesinde) |
| `CatalogPageView` | 238 | Arama kutusu, kategori çipleri, sıralama, ızgara/raf görünümü değiştirici | Arama `toLowerCase().includes()`, Türkçe katlama yok |
| `CategoryChips` | 113 | 22 kategori çipi (çoklu seçim) | Kategoriler `lib/types.ts`'den. **Canlı veride aynı 22 konu artık `categories` alanında var** (DECISIONS A-10) |
| `BookCard` | 92 | Izgara kartı: kapak sanatı + ad + yazar | Gerçek kapak görseli desteği yok |
| `BookCoverArt` | 305 | Kapak yokken temaya göre (10 renk teması × 10 motif SVG) cilt çizer | Korunacak fikir. Motif SVG'leri (Ayasofya, Galata…) faydalı. Tema/motif kitaba elle atanmış, kimlikten türetilmiyor |
| `BookDetailPageView` | 264 | Detay sayfası: kapak, künye, raf kodu, "haritada göster" | Uydurma alanlar (`callNumber`, `excerpt`) |
| `BookDetailModal` | 269 | Detayın modal hali | **Hiçbir yerde kullanılmıyor** (ölü kod) |
| `HeroWelcome` | 96 | Eski hero | **Kullanılmıyor** (ölü kod) |
| `FloorPlanPageView` | 320 | 5 uydurma salon, raf kodundan salon tahmini (`startsWith('Raf A')`) | Tamamen uydurma veri |
| `AiSearchPageView` | 435 | "Kâtip": `setTimeout` + anahtar kelime eşleştirme ile sahte AI cevabı, "2200 ciltlik koleksiyon" metni | `@google/genai` kurulu ama hiç import edilmiyor ✅ §1 doğru |
| `ByzantineDecor` | 102 | `ByzantineDivider`, `ByzantineCorner`, `MosaicBackground` (nokta deseni), `ImperialSeal` | SVG'ler basit; Kosebent/Semse için çıkış noktası olabilir |
| `PageTransition` | 66 | Motion `AnimatePresence` ile tek tip sayfa geçişi | QUALITY.md "tek tip sayfa geçişi" tespiti doğru |
| `hooks/use-mobile.ts` | 24 | `useIsMobile` | **Kullanılmıyor** |
| `lib/data.ts` | 344 | 15 uydurma kitap + kategori listesi | Faz 1'de kaldırılacak |

## 3. Korunmaya değer (ARCHITECTURE.md §1 doğrulaması)

- ✅ `BookCoverArt` fikri ve motif SVG'leri. Faz 2/3'te kimlikten belirlenimci renk + `coverColor` ile yeniden yazılmalı.
- ✅ Renk yönü (koyu ceviz + altın): DESIGN.md token'larıyla örtüşüyor (`#170E08` ≈ `--bg #140D08`, `#C59B27` ≈ `--gold`).
- ✅ `ByzantineDecor` SVG'leri: incelenip `components/ornament/`'e taşınabilir; çoğu yeniden çizilmeli (köşe süsü çok basit).
- ➕ **§1'e ek:** Mobil alt sekme çubuğu fikri (`Navbar` içinde) ve kategori çipleri. Ancak 22 konu artık gerçek
  veride var: "uydurma kategori" değil, gerçek bir faset adayı (A-10).
- ❌ Gerisi (sayfa durum makinesi, uydurma salon/raf, sahte Kâtip, uydurma metinler) §1'deki gibi kaldırılmalı.

## 4. §1'de eksik veya düzeltilmesi gerekenler

| ARCHITECTURE.md §1 | Gerçek |
|---|---|
| "3.600 satır bileşen kodu" | ~3.350 satır `components/`, toplam 3.783 |
| "Tailwind v4, Motion, lucide kurulu" | Doğru. Ayrıca kullanılmayan: `@hookform/resolvers` (react-hook-form/zod kurulu değil), `@tailwindcss/typography`, `tw-animate-css`, `autoprefixer` (Tailwind v4'te gereksiz). Faz 2'de temizlenir |
| "Cinzel sadece latin" (QUALITY.md) | Doğru (`subsets: ['latin']`). Ayrıca **EB Garamond ve Cinzel yükleniyor ama hiçbir yerde kullanılmıyor**: sadece Cormorant (inline `style`) uygulanıyor. Gövde metni Tailwind'in varsayılan `font-serif` yığınına düşüyor (Windows'ta Georgia, Linux'ta başka serif). Bu yüzden `eski-site/*.png` ile yerel ekran görüntüleri yazı tipinde farklı görünüyor |
| Ölü kod | `BookDetailModal`, `HeroWelcome`, `hooks/use-mobile.ts` (§1'de yok) |
| `next.config.ts` | AI Studio kalıntıları vardı: `webpack` HMR hilesi (Next 16 Turbopack derlemesini **bozuyordu**), `output: 'standalone'` (Cloud Run), kaldırılan `eslint` anahtarı. Faz 0'da temizlendi |

## 5. Riskler

1. **Veri belgelerle uyuşmuyor (en önemli).** Canlıda 2.539 kitap, uzun açıklamalar, 768 boyutlu vektörler,
   dolu `categories`. Arama ağırlıkları, Kâtip tasarımı ve etiket alanı kararı etkileniyor (DECISIONS A-10…A-13).
2. **Katalog yük boyutu.** Vektörler yüzünden istemcinin `books` dinleyicisi ~17–24 MB indirir (A-12).
   Faz 1 başlamadan karar verilmeli; aksi halde PWA/çevrimdışı ve mobil açılış hedefleri tutmaz.
3. **Güvenlik (FIREBASE.md K1) hâlâ açık.** Firestore kuralları doğrulanana kadar veri herkese açık varsayılmalı.
   Faz 0 yedeği alındı: `.data/backups/firestore-2026-12-05T20-53-09-160Z.json` (2.626 belge, 51 MB).
4. **Erişilebilirlik borcu.** 9 bileşende hiç `aria-*`/`role` yok, odak halkaları tanımsız. Faz 2'de baştan.
5. **Ölçeklenmeyen arama/render.** Liste sanal değil, arama `includes()`; 2.500 gerçek kitapla mevcut arayüz
   yavaşlar. Faz 1'deki "geçici adaptör" sadece doğrulama içindir, performans beklenmemeli.
6. **Bağımlılık sürümleri.** `typescript` 7.x ve `motion` 15.x çıkmış; belgeler `typescript@5`, `motion@12`
   sabitliyor. Faz 0'da belgeye uyuldu (5.9.3 / 12.43). Yükseltme ayrı bir karar.
