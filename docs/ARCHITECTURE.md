# ARCHITECTURE.md — Mimari

## 1. Mevcut durum (başlangıç noktası)

- Google AI Studio'da üretilmiş Next.js 15 uygulaması (`package.json` adı hâlâ `ai-studio-applet`).
- Tek sayfa: tüm "sayfalar" `app/page.tsx` içinde `useState<ActivePage>` ile değişiyor. **URL yok,
  geri tuşu çalışmaz, derin link yok.**
- Veri: `lib/data.ts`'de 15 uydurma kitap. Firebase bağlantısı yok. `@google/genai` bağımlılığı var
  ama kullanılmıyor (Kâtip uydurma anahtar kelime eşleştirmesi yapıyor).
- Tailwind v4, Motion, lucide kurulu. 3.600 satır bileşen kodu.
- Korunacak fikirler: `BookCoverArt` (kapak sanatı, geliştirilecek), renk paleti yönü (koyu ceviz + altın),
  `ByzantineDecor` içindeki SVG'ler (incelenip `components/ornament/`'e dönüştürülür veya yeniden çizilir).
- Kaldırılacaklar: `lib/data.ts`, `lib/types.ts` (yerine `lib/books/schema.ts`), sayfa durum makinesi,
  uydurma salon/raf verileri, `metadata.json` (AI Studio kalıntısı).

## 2. Yığın ve sürümler

Kurulumda **güncel kararlı sürümler** alınır (Aralık 2026: Next.js 16.x). Ana sürümler sabitlenir.

| Alan | Paket | Not |
|---|---|---|
| Çatı | `next@16`, `react@19`, `react-dom@19`, `typescript@5` | App Router, Turbopack. 15 → 16 yükseltmesi: `npx @next/codemod@canary upgrade latest` |
| Stil | `tailwindcss@4`, `@tailwindcss/postcss`, `clsx`, `tailwind-merge` | Mevcut. `class-variance-authority`, `tw-animate-css`, `@tailwindcss/typography`, `autoprefixer` kullanılmadığı için 16 Ara 2026'da kaldırıldı (H26) |
| Firebase | `firebase@13` | Auth, Firestore, Storage (modüler). 16 Ara 2026: 13.5.1. Ziyaretçi hiç yüklemez (K-51); Storage yalnız kapak yüklerken |
| Arama | `minisearch@7` | `SEARCH.md` |
| Animasyon | `motion@12`, `gsap@3` | `MOTION.md`. Motion `LazyMotion` + `m` ile (K-42): özellik paketi ilk çizimden sonra iner. `@gsap/react` kullanılmıyordu, kaldırıldı (H26) |
| Grafik | `echarts@6` | K-43. Yalnız `/istatistik`, dinamik içe aktarma; modüler kurulum `lib/stats/echarts-setup.ts` (çubuk, ızgara, ipucu, aria, SVG çizici) |
| Ölçüm | `@vercel/speed-insights` | K-52. Yalnız Vercel'de ve panelden açılınca; sorgu dizgisi gönderilmez |
| UI ilkelleri | `@radix-ui/react-{dialog,popover,dropdown-menu,tooltip,checkbox,slider,tabs,scroll-area,toggle-group}`, `vaul`, `sonner`, `cmdk` | Erişilebilirlik hazır gelir, görünüm bizim |
| İkon | `lucide-react` | Mevcut |
| Form | `react-hook-form`, `zod@4`, `@hookform/resolvers` | zod şu an yok, eklenecek |
| URL durumu | `nuqs` | Katalog filtreleri URL'de |
| Sanal liste | `@tanstack/react-virtual` | |
| Görsel | `react-easy-crop`, `heic2any` (dinamik), `idb` | `ADD_BOOK.md` |
| Belgesel (`/tarih`) | `gsap` eklentileri (ScrollTrigger, ScrollTo, DrawSVG, SplitText, CustomEase, Observer, Flip, MotionPath), `thumbhash` | K-37. Eklentiler `components/tarih/gsap.ts`'te bir kez kaydedilir; yalnız `/tarih` yükler. three.js sayfada çalışmaz (videolar önceden çizildi) |
| 3D plan | `three` (+ `@types/three`, dev) | K-30. Düz three.js, React sarmalayıcısı yok (fiber/drei eklenmedi); yalnız 3D görünüm açılınca dinamik yüklenir. K-33: three'nin kendi `examples/jsm` eklentileri (RoomEnvironment, EffectComposer, GTAO, bokeh; bloom K-34 ile kaldırıldı); kod `components/plan/three/` |
| PWA | `serwist`, `@serwist/turbopack` (veya Serwist "configurator" modu) | `PWA.md`. Turbopack ile uyum Faz 7'de doğrulanır, olmazsa `next build --webpack` |
| Sunucu | `@google/genai` (mevcut), `jose` | Kâtip API'si, Firebase ID belirteci doğrulama |
| Test | `vitest`, `@testing-library/react`, `happy-dom`, `@playwright/test` | |
| Scriptler | `firebase-admin`, `sharp`, `tsx` (dev) | Sadece yerel scriptler |
| Gök hesabı denetimi | `astronomy-engine` (dev, MIT) | K-71. Yalnız `scripts/tarih3d/gok.mjs` ve birim testleri; sayfaya girmez. Sayfadaki hesap kendi Meeus kodumuz (`lib/tarih3d/gok.ts`) |
| Firebase CLI | `firebase-tools` (mevcut dev), `@firebase/rules-unit-testing` | Kurallar ve emülatör |

Listede olmayan bağımlılık eklenecekse gerekçe faz raporuna yazılır.

## 3. Klasör yapısı

Mevcut düzen korunur (kökte `app/`, `components/`, `lib/`, `src/` yok).

```
app/
  layout.tsx                 # fontlar, tema betiği (yanıp sönme önleme), Providers, metadata (noindex)
  globals.css, styles/tokens.css
  manifest.ts                # PWA manifest
  sw.ts                      # Serwist service worker kaynağı
  (auth)/giris/page.tsx
  (app)/layout.tsx           # AuthGate + AppShell (TopBar / BottomTabs / OfflineBanner)
  (app)/page.tsx             # Giriş & Rehber
  (app)/katalog/page.tsx
  (app)/kitap/[id]/page.tsx
  (app)/kitap/[id]/duzenle/page.tsx
  (app)/ekle/page.tsx
  (app)/katip/page.tsx
  (app)/mekan/page.tsx
  (app)/ayarlar/page.tsx
  (app)/tarih/page.tsx       # Şehrin Hikâyesi: belgesel (K-37)
  api/katip/genislet/route.ts
  api/katip/sec/route.ts
components/
  ui/          # Button, IconButton, Input, Textarea, MoneyInput, Chip, Dialog, Sheet, Tooltip, Toast, Skeleton…
  ornament/    # Kosebent, Zencerek, Semse, VarakLine, Skyline, CiniTile, Ebru, PaperGrain
  icons/       # 8 temalı glif
  shell/       # TopBar, BottomTabs, MobileHeader, OfflineBanner, UpdateToast, CommandPalette
  book/        # Cover, BookCoverArt, BookCard, BookRow, BookSpine, BookDetail, BookMeta
  catalog/     # SearchBar, Suggestions, FilterPanel, FilterSheet, ActiveFilters, SortMenu, ViewToggle,
               # VirtualGrid, VirtualList, ShelfView, SelectionBar, ResultCount
  form/        # BookForm, CoverPicker, DropOverlay, CropDialog, AuthorInput, PublisherInput, DuplicateHint
  katip/       # KatipChat, KatipAnswer, InkIndicator
  mekan/       # HallGrid, ShelfCard, HallEditor, ShelfEditor
  tarih/       # Film (izleme modu, klavye), Stage (sabit sahne), Sections (perdeler), FilmMap, FilmMedia,
               # Silhouette, Drawings (Ayasofya, Hipodrom), Charts, Names, Chrome (çizelge, denetimler)
lib/
  firebase/    # client.ts (tekil başlatma), auth.ts, firestore.ts, storage.ts
  books/       # schema.ts (okuma, zod), formSchema.ts, store.ts (useBooks), mutations.ts, derive.ts
  shelves/     # store.ts, mutations.ts
  search/      # fold, tokenize, synonyms, queryParser, engine, highlight, facets, sort
  images/      # decode, heic, resize, dominantColor, upload, pendingQueue
  format/      # formatTitle, splitAuthors, money, number, size
  motion/      # tokens, gsap (eklentileri tembel kaydet), useReducedMotion
  pwa/         # register, update akışı, kurulum ipucu (iOS)
  katip/       # client.ts (iki adımlı akış)
  tarih/       # film.ts (senaryo), timeline.ts (saf mantık: anlar, süre, izdüşüm, kamera), images.ts, siluet.ts
scripts/       # backup, profile, export-fixture, migrate-*, thumbs, export-missing-covers (Node, firebase-admin)
tests/
  unit/  search/  rules/  e2e/
firestore.rules, storage.rules, firebase.json, .firebaserc
docs/
```

## 4. Görüntüleme stratejisi

- Uygulama **özel** (tek parola) ve veri istemciden Firestore'a gidiyor. Veri sunucuda render edilmez.
- `(app)` grubu istemci tarafında `AuthGate` ile korunur: auth durumu bilinene kadar şemse yükleme
  ekranı (kalıcı oturumda ~100 ms), oturum yoksa `/giris`'e yönlendirme.
- Sayfa iskeletleri (shell) statik olarak önceden render edilir. PWA'da anında açılır, veri önbellekten gelir.
- **16 Ara 2026, K-50 (H16):** `(app)` grubu artık `ClientOnly` ile sarılmıyor: üst çubuk, sekmeler, sayfa başlıkları
  (`PageHead`) ve iskeletler derlemede HTML olarak çizilir, ilk ekran JavaScript beklemez. Kurallar:
  - Tarayıcıya özgü değer (tarih, `localStorage`, kurulum durumu) çizimde okunmaz; `useHydrated()`
    (`lib/hooks/useHydrated.ts`) ile hidrasyondan sonra gösterilir. Hidrasyon uyuşmazlığı sıfır olmalı (prod derlemede denetlendi).
  - Açılış töreni boyamadan önce karar verir: `lib/settings-script.ts` içindeki satır içi betik ilk oturum açılışında
    `<html data-intro="…">` koyar (`lib/motion/intro.ts`, `INTRO_ROUTES`), CSS animasyonu oradan başlatır; `useCeremony`
    `hydrated && play` döner. Böylece sunucu HTML'i ile hidrasyon arasında yazı kaybolup yeniden belirmez.
  - Katalog, istatistik, ayarlar başlıkları sunucuda; Kâtip, Sahaf ve Mekân araç ekranları istemcide (Suspense/ClientOnly).
  - `experimental.inlineCss` **kullanılmaz** (her geçişte +65 KB; K-50).
- `robots: { index: false }` ve `X-Robots-Tag: noindex`.
- Güvenlik başlıkları (`next.config.ts` → `headers`): `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(self), microphone=()`.

## 5. Veri katmanı

```
Firebase Auth ──▶ AuthProvider (uid, status)
                       │
Firestore (persistentLocalCache + çoklu sekme)
   books  ──onSnapshot(includeMetadataChanges)──▶ BooksStore (Map<id,Book>)
                                                     ├──▶ SearchIndex (MiniSearch, docChanges ile artımlı)
                                                     ├──▶ Facets / derived (yazar listesi, yayınevleri, ebatlar)
                                                     └──▶ useBooks(), useBook(id), useSyncStatus()
   halls, shelves ──onSnapshot──▶ ShelvesStore
   books_trash ──(sadece Ayarlar açıkken dinlenir)
```

- `lib/firebase/client.ts`: `initializeApp` tekil. `initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })`.
- `BooksStore`: `useSyncExternalStore` tabanlı küçük bir depo (ek bağımlılık gerekmez). Durum:
  `loading | ready`, `fromCache`, `hasPendingWrites`, `lastSyncedAt`, `error`.
- Her `docChanges()` olayında: `added` → `index.add`, `modified` → `index.replace`, `removed` → `index.discard`.
  İlk yüklemede `addAll` (73 ms).
- Okuma dönüştürücüsü `toBook(doc)` asla hata fırlatmaz, bozuk alanları sayar. Faz 1 raporunda "kaç belgede hangi alan zorlandı" listesi.
- Yazmalar `lib/books/mutations.ts` üzerinden: `addBook`, `updateBook`, `trashBook` (writeBatch: trash'e yaz + books'tan sil),
  `restoreBook`, `purgeBook` (+ Storage temizliği), `assignShelf(ids[], shelfId)` (500'lük batch'ler), `addTags(ids[], tags[])`.
- Firestore çevrimdışı yazmaları kuyruğa alır. Arayüz `hasPendingWrites` ile "senkronize ediliyor" rozeti gösterir.

**Ziyaretçi yolu (K-51, 16 Ara 2026).** Yukarıdaki şema sahip içindir. Ziyaretçi Firebase SDK'sı yüklemez:

```
/api/katalog (Node, Firestore REST, kimliksiz; CDN: s-maxage=60, SWR=600, stale-if-error=86400)
   └─▶ lib/books/cdn-source.ts  (tek fetch, Cache Storage 'kitaplik-katalog', STALE ise 4 sn sonra bir kez tazele,
        │                         sekme 5 dk'dan uzun gizliyse ya da bağlantı dönünce tazele)
        ├─▶ booksStore  (DirectSource 'books')   ─▶ aynı SearchIndex, aynı useBooks()
        ├─▶ hallsStore  (DirectSource 'halls')
        └─▶ shelvesStore(DirectSource 'shelves')
```

- `lib/store/collection.ts`: kaynak ya Firestore dinleyicisi (`Source`, `getBackend()` üzerinden) ya `DirectSource`
  (`{ direct(onSnap, onError) }`; `getBackend()` hiç çağrılmaz, Firebase parçası inmez).
- `lib/books/store.ts` `startLibrary('public')` CDN kaynaklarını, `startLibrary('owner')` Firestore dinleyicilerini bağlar.
  Örnek veri (fixture) kipinde ziyaretçi eski SDK'sız `publicBooksSource`'u kullanır.
- Yük biçimi `DATA.md` §9; ayrıştırma ve fark çıkarma `lib/books/catalog-payload.ts` (ilk yüklemede metin karşılaştırması yok).
- Sunucu emülatöre yalnız `demo-` projesinde bağlanır (`lib/server/public-catalog.ts` `catalogSource`).
- Yedek yol: `cdn-source` çevrim içiyken katalog alınamazsa ve kopya yoksa `onCatalogFailure` dinleyicilerine haber
  verir; `store.ts` `fallBackToFirebase()` üç depoyu o sayfa oturumu için eski kaynaklara (`publicBooksSource`,
  Firestore `halls`/`shelves` dinleyicileri) geçirir. Çevrimdışıyken geçilmez (Firebase de ulaşamaz). Konsolda
  `[katalog] CDN kopyası alınamadı, Firebase ile okunuyor` uyarısı kalır.

## 6. Kimlik doğrulama

`FIREBASE.md` §4. Uygulama tarafı:
- `lib/firebase/auth.ts`: `signIn(password)` → `signInWithEmailAndPassword(auth, NEXT_PUBLIC_LIBRARY_LOGIN_EMAIL, password)`.
  Hata kodları Türkçe mesajlara eşlenir (`auth/invalid-credential`, `auth/too-many-requests`, `auth/network-request-failed`).
- `setPersistence(auth, browserLocalPersistence)`.
- Çıkışta: Firestore dinleyicileri kapatılır, `terminate` + `clearIndexedDbPersistence` (cihazda veri kalmasın), arama indeksi boşaltılır.
- **Tembel oturum (K-51):** `AuthProvider` Firebase Auth'u yalnız `/giris` ve `/panel*` sayfalarında ya da bu cihazda
  sahip girişi bilindiğinde açar. İşaret `localStorage` `kitaplik-sahip-cihaz` (`'1'` sahip, `'0'` bakıldı/yok); her oturum
  bildiriminde güncellenir (`lib/auth/session.ts`). İşaret yoksa `lib/auth/owner-hint.ts` Firebase'in kendi kayıt
  anahtarlarına bakar: önce `localStorage` `firebase:authUser:*`, sonra IndexedDB `firebaseLocalStorageDb`
  (Firebase yeniden yüklemede oturumu oraya taşıyor). Veritabanı yoksa yoklama onu **oluşturmaz**; hata ya da 1,5 sn
  zaman aşımında güvenli taraf: sahip sayılır. Kâtip ziyaretçide kimlik belirteci istemez.

## 7. Görseller

- `components/book/Cover.tsx`: düz `<img>` (`width`/`height` ile oran, `loading="lazy"`, `decoding="async"`,
  ilk görünür satırda `fetchPriority="high"`), `thumbUrl ?? imageUrl`. Hata → `BookCoverArt`. Yüklenene kadar
  `coverColor` zemin + kapak sanatı. Bu dosyada `@next/next/no-img-element` kuralı kapatılır
  (Vercel görsel optimizasyonu bilinçli olarak kullanılmıyor, `DATA.md` §6).
- Yükleme hattı `ADD_BOOK.md` §3–4.

## 8. Katalog durumu ve rotalar

- `nuqs` ile: `q`, `yazar`, `yayinevi`, `yil`, `ebat`, `raf`, `etiket`, `akilli`, `sira`, `gorunum`.
  `history: 'replace'` (yazarken geçmiş kirlenmez), filtre değişimlerinde `push`.
- Kaydırma konumu: detaya gidip gelince korunur (sanal liste ofseti `sessionStorage`'da, rota anahtarıyla).
- Detayda önceki/sonraki: katalogdaki mevcut sıralı kimlik listesi bir bellek deposunda tutulur.

## 9. Kütüphane Kâtibi (AI)

Amaç: doğal dil konu sorusuna **sadece koleksiyondaki** kitaplardan, gerekçeli öneri. Kararlar: K-13, K-21, K-22.

```
1) İstemci ──POST /api/katip/genislet {soru}──▶ Sunucu
      ├─ Gemini (yapılandırılmış çıktı) → { anahtarKelimeler[], esAnlamlilar[], ilgiliAdlar[], yilAraligi? }
      └─ (paralel) soruyu gömme modeliyle vektöre çevir → Firestore REST runQuery + findNearest
         (book_vectors, COSINE, 40), KULLANICININ ID belirteciyle: kurallar uygulanır, sunucuda sır yok
   ◀── { ...genişletme, yakinlar: [kitapId…], vektor: 'tamam' | 'yok' | 'hata' }

2) İstemci yerel arama motoruyla terimlerden aday seçer (ad/yazar/yayınevi + açıklamada geçenler),
   `yakinlar` ile sıra füzyonu (RRF) yapar → en fazla 80 aday

3) İstemci ──POST /api/katip/sec {soru, adaylar:[{id, ad, yazar, yayınevi, yıl, ozet}]}──▶ Sunucu ──▶ Gemini
   ◀── akış (NDJSON): giriş cümlesi + [{ id, neden }] (en fazla 12). Sunucu her id'yi aday listesine karşı doğrular.
```

- Vektörler `book_vectors/{kitapId}`: `embedding` (768), `model`, `task`, `sourceHash`, `embeddedAt`, `source`.
  Katalog bunları indirmez (A-12: 26,8 MB → 4,2 MB). Kitap kaydedilirken açıklama/ad değiştiyse istemci
  `/api/katip/vektor`'dan vektör alır ve `book_vectors`'a kendisi yazar; başarısızsa `scripts:embed-books` tamamlar.
- Gömme ayarları `KATIP_EMBED_MODEL / _DOC_TASK / _QUERY_TASK / _TEXT` (değerleri `scripts:embed-probe` belirler);
  sohbet modelleri `GEMINI_MODEL` (+ isteğe bağlı `GEMINI_SELECT_MODEL`), sabit adlar (K-22).
- Script sırası: `embed-probe` (salt okunur) → `migrate-vectors` (kopya) → `embed-books` (eksikler) →
  sonra ayrı onayla `strip-book-vectors`. Vektör indeksi: `firestore.indexes.json`.
- Her uç: `Authorization: Bearer <Firebase ID belirteci>`; `jose` ile securetoken JWKS doğrulaması, `sub = LIBRARY_OWNER_UID`.
- Gemini'ye ulaşılamazsa yerel sonuçlar gerekçesiz gösterilir; vektör araması başarısızsa sözcük adaylarıyla devam edilir.
- Gizlilik: Gemini'ye soru, künye ve açıklama özeti gider; fiyat/değer gitmez.

## 10. Test stratejisi

| Katman | Araç | Kapsam |
|---|---|---|
| Birim | Vitest | `lib/search/*`, `lib/format/*`, `lib/books/schema.ts` (bozuk veri örnekleri), `lib/images/resize` (boyut hesapları) |
| Altın arama | Vitest | `docs/reference/search-golden-queries.json` + temel doğruluk (`SEARCH.md` §9) |
| Kurallar | Emulator + rules-unit-testing | `FIREBASE.md` §5 (Java varsa) |
| Bileşen | Testing Library | BookForm doğrulama, SearchBar, filtre faset sayıları |
| Uçtan uca | Playwright | 390×844 ve 1440×900: giriş, arama (`bizans` ≥ 53), filtre + geri tuşu, detay derin link, ekleme (dosya bırakma, emülatörde) |

E2E testleri emülatöre (Auth + Firestore + Storage) karşı fixture verisiyle koşar. Canlı veriye asla yazmaz.

## 11. Deploy

- Vercel projesi GitHub reposuna bağlanır (`mali20055/istanbul_kutuphanesi_website`). `main` → üretim,
  diğer branch'ler → önizleme URL'leri.
- Ortam değişkenleri `FIREBASE.md` §7. Önizleme ve üretim aynı Firebase projesini kullanır (tek kullanıcı,
  ayrı proje gereksiz). Bu yüzden önizleme dağıtımlarında da veri gerçektir, dikkat.
- Vercel alan adı (örn. `istanbul-kitapligi.vercel.app`) Firebase Auth yetkili alan adlarına eklenir.
  Önizleme URL'leri için `*.vercel.app` joker eklenemez: önizlemede giriş için ilgili URL elle eklenir
  veya önizlemeler sadece arayüz kontrolü için kullanılır.
- İsteğe bağlı özel alan adı (kullanıcı kararı).
