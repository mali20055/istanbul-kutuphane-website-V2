# PWA.md — Telefona Kurulabilen Uygulama

Hedef: kullanıcı siteyi telefonuna "uygulama" olarak kurar. Tam ekran açılır, ikonu ana ekranda durur,
zayıf sinyalde veya çevrimdışıyken katalog açılır ve arama çalışır, kamera ile kitap eklenir.
Mağaza yok, ücret yok.

## 1. Manifest (`app/manifest.ts`)

```ts
{
  name: 'İstanbul Kitaplığı',
  short_name: 'Kitaplık',
  description: 'Kişisel İstanbul kitaplığı: ara, bul, ekle.',
  id: '/',
  start_url: '/?kaynak=pwa',
  scope: '/',
  display: 'standalone',
  orientation: 'portrait',            // tablette serbest: 'any' değerlendirilebilir
  background_color: '#140D08',
  theme_color: '#140D08',
  lang: 'tr',
  dir: 'ltr',
  categories: ['books', 'productivity'],
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  shortcuts: [
    { name: 'Kitap Ekle', short_name: 'Ekle', url: '/ekle?kaynak=kisayol', icons: [{ src: '/icons/sc-ekle.png', sizes: '96x96' }] },
    { name: 'Ara', short_name: 'Ara', url: '/katalog?odak=ara', icons: [{ src: '/icons/sc-ara.png', sizes: '96x96' }] },
  ],
  screenshots: [ /* 390x844 iki ekran (katalog, detay) + 1440x900 bir ekran: Android'de zengin kurulum penceresi */ ],
}
```

## 2. İkonlar ve açılış görselleri

- Tasarım: koyu ceviz zemin üstünde varak altın **şemse** madalyonu, içinde stilize kitap/kubbe. Yazı yok.
- Üretilecekler: `icon-192`, `icon-512`, `maskable-512` (güvenli alan %80), `apple-touch-icon` 180×180
  (`app/apple-icon.png`), `favicon.ico` + `icon.svg`, kısayol ikonları 96×96.
- iOS açılış görselleri (`apple-touch-startup-image`): en yaygın 6 iPhone boyutu için koyu zemin + ortada
  şemse. Next metadata `appleWebApp.startupImage` ile.
- `appleWebApp: { capable: true, title: 'Kitaplık', statusBarStyle: 'black-translucent' }`.
  Güvenli alan payları (`env(safe-area-inset-*)`) üst ve alt çubukta uygulanır.

## 3. Service worker (Serwist)

- Kaynak `app/sw.ts`. Geliştirmede kapalı, sadece üretim derlemesinde.
- Next.js 16 Turbopack ile `@serwist/turbopack` kullanılır. Sorun çıkarsa Serwist "configurator" modu
  veya `next build --webpack` (Faz 7'de karar, rapora yaz).

**Önbellek stratejisi:**

| İstek | Strateji | Not |
|---|---|---|
| Uygulama kabuğu (HTML rotaları, JS, CSS, fontlar) | Önbelleğe alma (precache) + yeni sürümde güncelleme | Tüm `(app)` rotaları çevrimdışı açılır |
| `kapak_kucuk/*` (küçük kapaklar) | Cache-first (adres belirteç içerir, kapak değişince adres değişir), **en fazla 400 giriş** | Bucket'ta CORS yok (A-20): yanıtlar "opaque" saklanır ve tarayıcı her birini kotada şişirilmiş sayar. Bu yüzden 3.000 değil 400. Depolama %80'i aşarsa kapak önbellekleri yarıya budanır (16 Ara 2026) |
| `kapak_gorselleri/*` (tam kapaklar) | Cache-first, **en fazla 80 giriş** | Sadece açılan detaylar |
| Storage meta isteği (`getDownloadURL`, `alt=media` olmayan) | **Önbelleğe alınmaz** | Önbellekten verilirse kapak değişince eski, geçersiz bağlantı kaydedilirdi (16 Ara 2026) |
| `/_next/static/*` | Cache-first, en fazla 800 giriş | Yeni sürümde kullanılanlar sona taşınır, budama eski sürümlerden başlar |
| Web Worker betikleri (`turbopack-worker-*`, `destination: worker`) | **SW dokunmaz** (tarayıcının kendi HTTP önbelleği) | Turbopack her işçiyi aynı başlatıcı adresinden, farklı `#params=` parçasıyla açar. Önbellek eşleşmesi parçayı yok sayar; saklı başlatıcı verilince her işçi ilk açılanın kodunu çalıştırıyordu (3B bugünkü binalar ve yakın plan işçide değil ana iş parçacığında kuruluyordu). Etkinleşen SW eski sürümlerin sakladığı başlatıcıları siler (K-80) |
| `/tarih3d/*?v=…` (3B sahne verisi, K-62) | Cache-first, **en fazla 60 giriş** (`kitaplik-tarih3b`) | Adres içerik özetini taşır, dosya değişmez (sunucu da bir yıl `immutable` verir). Bir kez inen 3B veri çevrimdışında ve zayıf bağlantıda açılır. Özetsiz adres (`?v=` yok) her zaman ağdan. Depolama %80'i aşarsa yarıya budanır (Faz 15, K-76) |
| Firestore / Auth / Storage API çağrıları | **Önbelleğe alınmaz** (SW dokunmaz) | Firestore'un kendi kalıcı önbelleği var |
| `/api/katip/*` | Ağ (önbellek yok) | Çevrimdışıyken Kâtip "çevrimiçi olunca" mesajı verir |
| `/api/katalog` (ziyaretçi kataloğu, K-51) | SW dokunmaz (`/api/` geçer); sayfa kendisi `kitaplik-katalog` önbelleğine son kopyayı yazar | Tek giriş, her başarılı indirmede üzerine yazılır. Sürümsüz ad: SW güncellemesinde silinmez. Yalnız herkese açık veri (fiyat yok), bu yüzden çıkışta silinmesi gerekmez |

- Navigasyon: ağ önce. Ağ 3,5 sn'de yanıt vermezse önbellekteki **aynı** sayfa verilir; o yoksa ağ beklenir
  (yavaş bağlantıda `/kitap/<id>` yerine katalog açılmaz). Ağ tamamen düşerse bölümün kabuğuna, o da yoksa
  `/katalog` ya da `/` kabuğuna düşer.
- Kalıcı depolama: sahip oturumunda ya da ana ekrana kurulmuş uygulamada `navigator.storage.persist()`
  istenir (H15). Ziyaretçiye istenmez: Firefox izin penceresi açar.

## 4. Çevrimdışı davranış

- Firestore `persistentLocalCache`: son senkronize katalog IndexedDB'de. Çevrimdışı açılışta anında yüklenir.
  (Bu sahip içindir.) **Ziyaretçi** (K-51) Firestore kullanmaz: `lib/books/cdn-source.ts` açılışta önce Cache Storage'daki
  son kopyayı gösterir (`fromCache`), sonra ağdan geleni fark olarak uygular. Ağ yoksa kopya kalır; kopya da yoksa
  katalog “şu an alınamıyor” der ve bağlantı dönünce (`online`) kendiliğinden tazelenir. Çevrim içiyken uç nokta
  hata verirse (kopya yoksa) ziyaretçi o oturum için Firebase SDK ile okumaya döner (`ARCHITECTURE.md` §5).
- Arama tamamen istemcide, çevrimdışı tam çalışır.
- Yazmalar Firestore tarafından kuyruğa alınır. Kapak yüklemeleri `ADD_BOOK.md` §7 kuyruğuyla.
- Arayüz: `OfflineBanner` (çevrimdışı), "Senkronize ediliyor…" rozeti (`hasPendingWrites`), son senkronizasyon zamanı Ayarlar'da.
- Kuyruktaki yazmalar (16 Ara 2026, H2–H4): kayıt sunucu onayını en fazla 8 sn bekler, gelmezse "bu cihaza
  kaydedildi, bağlantı gelince gönderilecek" der. Kuyruk 3 sn'den uzun sürerse şerit "N değişiklik
  gönderilmeyi bekliyor" gösterir. Sayfa kapansa da kuyruk IndexedDB'de durur; yalnız **çıkış** kuyruğu
  siler, bu yüzden Panel çıkışta gönderilmemiş değişiklik varsa sorar.
- Giriş: kalıcı oturum çevrimdışıyken de geçerli (Firebase Auth önbelleği). İlk giriş çevrimiçi gerektirir.

## 5. Güncelleme akışı

- Yeni sürüm yayınlanınca SW arka planda iner, bekleme durumuna geçer.
- Uygulamada bildirim: "Yeni sürüm hazır" + **Yenile** düğmesi → `skipWaiting` + sayfa yenileme.
- Form doluyken otomatik yenileme yapılmaz.

## 6. Kurulum deneyimi

- **Android (Chrome):** `beforeinstallprompt` yakalanır. Ana sayfada ve Ayarlar'da zarif bir "Uygulamayı
  telefona kur" kartı (ilk girişten sonra, kapatılabilir, 30 gün tekrar gösterilmez). Tıklayınca yerel kurulum penceresi.
- **iOS (Safari):** otomatik kurulum penceresi yok. Kart, 3 adımlı görsel rehber açar: Paylaş simgesi →
  "Ana Ekrana Ekle" → Ekle. iOS'ta Safari dışı tarayıcıdaysa (iOS 16.4+ Chrome/Edge da destekler)
  ilgili tarayıcının menüsü anlatılır.
- Kurulu çalışırken (`display-mode: standalone`) kurulum kartı hiç gösterilmez.

## 7. Kamera ve izinler

- Kamera `input capture` ile yerel kamerayı açar: ek izin penceresi yok, kurulu PWA'da iOS ve Android'de çalışır.
- `Permissions-Policy: camera=(self)` başlığı (`ARCHITECTURE.md` §4).
- Barkod: `BarcodeDetector` (Android Chrome) varsa yerel okuyucu, yoksa zxing WASM (`barcode-detector` paketi, iPhone dahil). Raf sayımında kullanılıyor (K-25).

## 8. (v1.1) Paylaşım hedefi

Android'de galeride bir fotoğrafı "Paylaş → Kitaplık" ile gönderip doğrudan `/ekle`'de kapak yapmak:
manifest `share_target` (POST, `multipart/form-data`) + SW'de yakalama. iOS desteklemez. v1'de yok.

## 9. Kabul kriterleri

- [ ] Lighthouse PWA/kurulabilirlik kontrolleri geçer (Chrome DevTools → Application → Manifest hatasız)
- [ ] Android Chrome'da "Uygulamayı yükle" çalışır, ikon ve kısa ad doğru, açılış koyu zemin + şemse
- [ ] iPhone Safari'de "Ana Ekrana Ekle" sonrası tam ekran açılır, durum çubuğu ve alt çubuk güvenli alanlara uyar
- [ ] Uçak modunda kurulu uygulama açılır, katalog ve arama çalışır, kapakların çoğu görünür
- [ ] Uçak modunda eklenen kitap, bağlantı gelince kapağıyla birlikte senkronize olur
- [ ] Yeni sürüm yayınlanınca "Yeni sürüm hazır" bildirimi çıkar, yenileyince yeni sürüm açılır
- [ ] Kurulu PWA içinde "Kamerayla çek" arka kamerayı açar
