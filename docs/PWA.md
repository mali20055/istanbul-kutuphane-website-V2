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
| `kapak_kucuk/*` (küçük kapaklar) | Stale-while-revalidate, en fazla 3.000 giriş, 60 gün | Katalog çevrimdışı kapaklı görünür (~2.300 × 30 KB ≈ 70 MB: tarayıcı kotası içinde, gerekirse en çok görülenlerle sınırla) |
| `kapak_gorselleri/*` (tam kapaklar) | Cache-first, en fazla 300 giriş, 30 gün | Sadece açılan detaylar |
| Firestore / Auth / Storage API çağrıları | **Önbelleğe alınmaz** (SW dokunmaz) | Firestore'un kendi kalıcı önbelleği var |
| `/api/katip/*` | Ağ (önbellek yok) | Çevrimdışıyken Kâtip "çevrimiçi olunca" mesajı verir |

- Navigasyon yedeği: önbellekte olmayan rota çevrimdışıyken `/` kabuğuna düşer.

## 4. Çevrimdışı davranış

- Firestore `persistentLocalCache`: son senkronize katalog IndexedDB'de. Çevrimdışı açılışta anında yüklenir.
- Arama tamamen istemcide, çevrimdışı tam çalışır.
- Yazmalar Firestore tarafından kuyruğa alınır. Kapak yüklemeleri `ADD_BOOK.md` §7 kuyruğuyla.
- Arayüz: `OfflineBanner` (çevrimdışı), "Senkronize ediliyor…" rozeti (`hasPendingWrites`), son senkronizasyon zamanı Ayarlar'da.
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
