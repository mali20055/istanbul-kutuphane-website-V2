## Tarih 3B — Faz 15 raporu: sertleştirme, A yolunun sonu

Tarih: 21 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-76 · Önceki teslimat: `docs/raporlar/tarih-3b-faz-14.md`

### 1. Özet

A yolunun son fazı. Bütün `/tarih`'i (belgesel, “Şehirde gez”, zaman sayfası) yük, bellek, hata durumları,
erişilebilirlik ve hız açısından baştan sona denedim. İki gerçek hata çıktı, ikisi de düzeldi:

- **Kare döngüsü çoğalıyordu (asıl bulgu).** Canlılık açıkken motorun kare döngüsü her yıl geçişinde kopyalanıyor,
  kopyalar hiç sönmüyordu. Gez'de birkaç dönem değiştirince yıl akarken bir karede sahne yüzlerce kez çiziliyordu
  (en kötü karede 30.960 çizim çağrısı; olması gereken 17–34). Telefonda bu, ısınma, pil ve takılma demekti.
  Düzeldi; geliştirme kipine bir daha olursa uyaran bir bekçi kondu.
- **Açılışta yerleşim kayması.** Yavaş bağlantıda başlık yazı tipi geç gelince “Şehrin Hikâyesi” önce iki satır,
  sonra tek satır oluyordu; açılış bloğu 25 px zıplıyordu (CLS 0,082). Artık telefonda başlık hep tek satır
  (CLS 0,001).

Ayrıca:

- **Gez'de “Yeniden dene”:** ekran kartıyla bağlantı yolda koparsa (telefonda uzun arka plan) açıklama ve düğme
  çıkar; maket baştan kurulur.
- **3B veri çevrimdışı:** servis çalışanı sahne verisini (içerik özetli adresler) önbelleğe alır; bir kez inen maket
  zayıf bağlantıda ve çevrimdışında açılır.
- **Erişilebilirlik:** axe denetimi ekranda görünen her şeyde temiz (bir ARIA hatası düzeldi).
- **Belgeler:** `docs/MOTION.md` §8 ve `docs/DESIGN.md` §14 `/tarih` 3B sahnesinin kurallarını yazıya döktü.
- Yeni npm bağımlılığı yok.

**A yolu bitti (⛳ KN-5).** B yolu (Faz 16+, Blender'la sinematik videolar) kiralık GPU için para ister. Sormadan
başlamıyorum.

### 2. Performans sözleşmesi (15a)

Hepsi Playwright'ta, GPU'suz Chromium'da (SwiftShader, yazılımla çizim), Dengeli seviye zorlanarak. Buradaki süreler
yazılım çizimin süreleri; gerçek GPU'da çok daha kısa olur. Asıl ölçülen şey kaynakların **artıp artmadığı**.

**Belgeselde dört dönem arasında üç tur gidip gelme** (1440 × 900; akropol → son saldırı → Sinan silüeti →
köprüler → açılış):

| Durak | Tampon | Tampon MB | Doku MB | Render tamponu MB | Program |
|---|---|---|---|---|---|
| Akropol (zaman şehri) | 621 | 20,6 | 71,2 | 59,3 | 19 |
| Son saldırı (1453 maketi) | 136 | 7,1 | 71,2 | 59,3 | 18 |
| Sinan silüeti | 628 | 20,6 | 71,2 | 59,3 | 19 |
| Köprüler (bugünkü şehir) | 663 | 30,6 | 71,2 | 59,3 | 22 |
| Açılış (3B yok) | 0 | 0 | 0 | 0 | 0 |

- Üç turda her durakta sayılar **birebir aynı**. Aynı anda tek WebGL bağlamı; 3B'siz bölüme dönünce sıfır.
- JS belleği: başta 6 MB, 3B'de 14,7–18 MB, açılışa dönünce 15,1 MB; tur başına ~0,5 MB (çöp toplama zamanlaması).

**Gez'de 10 dakika ısınma** (390 × 844; her dakika dönem değişir, kamera ok tuşlarıyla gezer), düzeltmeden sonra:

| Dakika | 0 | 2 | 4 | 6 | 8 | 10 |
|---|---|---|---|---|---|---|
| JS belleği (MB) | 14,8 | 15,9 | 16,4 | 16,6 | 16,7 | 16,8 |
| GL tampon | 627 | 645 | 677 | 677 | 677 | 677 |
| GPU toplamı (MB) | 96 | 96 | 103 | 103 | 103 | 103 |

- Bellek dördüncü dakikadan sonra düz. Tek bağlam, 19 program, hata yok.
- Bugünkü şehrin tamponları ilk İstanbul ziyaretinden sonra yerinde kalır (önbellek): artış bu.
- 1440'ta Dengeli'de GPU ~151 MB (render tamponu 4× MSAA ile RGBA16F). Telefon bütçesi 150 MB'ın sınırında; telefon
  zaten 390 genişlikte ve ~100 MB.

**Kare başına çizim çağrısı** (dönem değiştikçe, sabit kamera, 390):

| | Önce: ortanca / en kötü kare | Sonra: ortanca / en kötü kare |
|---|---|---|
| Konstantinopolis (başta) | 18 / 1.903 | 18 / 18 |
| Kostantiniyye | 34 / 6.686 | 34 / 34 |
| İstanbul | 19 / 6.916 | 19 / 19 |
| 5.–8. geçiş | … / 17.533 → 30.960 | 17–34 / 17–34 |

Belgeselde zaman sahnesinin on anı arasında da en kötü kare = ortanca (17–23).

**Neden oluyordu:** döngü başında `raf = 0` yapılıyor. Döngünün içinden `kick()` çağrılınca (canlılığın yılı
güncellemesi, kanıt katmanı) bir sonraki kare isteniyor. Döngünün sonu da bir tane daha istiyordu. Canlılık her
karede “devam” dediği için iki kopya da yaşıyordu; her yıl geçişi bir kopya daha ekliyordu.

**Düzeltme:** `components/tarih3d/motor.ts`, kare yalnız istenmemişse istenir. Geliştirme kipinde aynı zaman damgalı
iki döngü bir kez uyarı verir. Bekçi denendi: hata geri konunca Gez'de üç dönem geçişinde uyardı, düzeltmeyle
uyarmadı. `components/plan/Plan3D.tsx` ve vitrin motoru aynı kalıbı taşımıyor (kare başında `frame = 0`, istek tek
yerden).

**Uzun görevler:** sahne değişiminde ~0,2 sn gölgelendirici derleme (`getProgramParameter`) ve ~0,2 sn bağlam
kapatma. İşlemci profilinde sabit hâlde 5 saniyenin ~5,1 saniyesi yazılım çizimin beklemesi, JS birkaç ms. Gerçek
GPU'da bunlar telefonla ölçülmeli.

### 3. Hata durumları (15b)

| Durum | 390 | 1440 | Ne oluyor |
|---|---|---|---|
| GPU bağlamı belgeselde kopuyor (zaman ve 1453 sahnesi) | ✅ | ✅ | Altta duran 2B harita görünür, sayfa akmaya devam eder; başka bir 3B sahneye geçince maket yeniden kurulur |
| GPU bağlamı Gez'de kopuyor | ✅ | ✅ | “3B maket durdu: ekran kartıyla bağlantı koptu” + **Yeniden dene**; yer listesi panelde kalır. Yeniden kurulumda tek tuval, sayfa hatası yok |
| WebGL ve WebGPU kapalı tarayıcı | ✅ | ✅ | Belgeselin dört denenen anında 2B harita ya da silüet tam ekran; Gez açıklama ve 9 yerle açılır, odak başlıkta; sayfa hatası yok |
| Servis çalışanı, 3B veri | ✅ | | `/tarih3d/1453/renk.webp?v=…` ilk istekte `kitaplik-tarih3b` önbelleğine girer, çevrimdışında 114.832 bayt aynen gelir; özetsiz adres önbelleğe girmez |

Konsoldaki tek kayıt three'nin kendi “WebGL Device Lost” iletisi (bağlam bilerek düşürüldü).

### 4. Erişilebilirlik ve bütün bölümler (15c)

**axe** (WCAG 2.0/2.1/2.2 AA + iyi uygulama), 390 ve 1440:

| Görünüm | 390 | 1440 |
|---|---|---|
| `/tarih` açılış | 0 | 0 ekranda (aşağıya bakın) |
| Akropol anı, kanıt açık | 0 | 0 ekranda |
| Son saldırı, kanıt açık | 0 | 0 ekranda |
| Gez | 1 → **0** | 1 → **0** |
| Gez, kanıt ve nesne listesi açık | 0 | 0 |
| `/tarih/nasil-yapildi` | 0 | 0 |

- **Düzeltilen:** Gez'de Kanıt düğmesinin `aria-controls`'u, lejant kapalıyken var olmayan bir öğeyi gösteriyordu.
  Artık yalnız lejant açıkken veriliyor.
- **Düzeltilmeyen, bilerek:** 1440'ta axe ~220 kontrast uyarısı veriyor. Hepsi ekran dışındaki perdeler: etkin
  olmayan perde %18 açıklıkta bekler, etkin olunca aydınlanır (K-39). Beş kaydırma noktasında uyarıların ekranda
  görünen kısmı ölçüldü: **sıfır**. Etkin perdenin yazısı kontrastı geçiyor.

**Bütün anlar** (100 an, 17 bölüm; her anın başına kaydırılır, her bölümün ilk 3B anında künye okunup ekran alınır):

| | 390 × 844 | 1440 × 900 |
|---|---|---|
| Yatay taşma | yok | yok |
| Sayfa hatası | yok | yok |
| 3B açılan bölüm | 17 / 17 | 17 / 17 |
| Aktarılan (3B verisi hariç) | 9,0 MB (video 6,4, JS/CSS 1,2, görsel 0,9, harita 0,5) | 12,5 MB (video 6,4, görsel 4,1, JS/CSS 1,2, harita 0,8) |

3B verisi Worker'da indiği için bu sayıma girmiyor; tamamı 2,55 MB (1453 0,36, katman 0,56, bugünkü şehir 1,63),
sahne başına ≤ 1 MB.

**Hız** (telefon 390 px, işlemci 4× yavaş, `next start`, önbellek boş):

| Ölçüm | `/tarih` | `/tarih/nasil-yapildi` |
|---|---|---|
| LCP, normal 4G (9 Mb/sn, 60 ms) | **0,98–1,13 sn** | 0,71–0,74 sn |
| LCP, yavaş 4G (1,6 Mb/sn, 150 ms) | 1,78–2,71 sn (iki küme) | 1,78 sn |
| CLS, yavaş 4G | 0,083 → **0,001** | 0 |
| TBT | 140–350 ms | 140–170 ms |
| Lighthouse telefon (puan / LCP) | 0,67–0,78 / 3,2–3,6 sn | 0,77–0,78 / 2,8 sn |

- LCP öğesi açılışın giriş cümlesi (EB Garamond italik). Yavaş 4G'deki iki küme (~1,8 / ~2,7 sn), yerel sunucunun
  HTTP/1.1 ile yazı tipi dosyalarını sıraya koymasından; K-39 ve K-40 raporlarında da aynı. Vercel HTTP/2 ile
  paralel indirir.
- Lighthouse'un simülasyonu yerelde hep daha kötü çıkıyor (önceki turlarda 2,9–4,5 sn). Gerçeğe yakın ölçü üstteki
  CDP satırları; asıl karar telefonda Vercel Speed Insights ile verilmeli.
- **Kaymanın düzeltmesi** (`components/tarih/film.css`): Cormorant'ta başlığın genişliği yazı boyunun ~6 katı, yedek
  harfte ~6,6 katı. 390'da kutu 350 px: yedek 356 px'e taşıp iki satıra kırılıyordu. 540 px altında başlık tek satır
  ve `min(54px, (100vw − 40px) / 6,3)` boyunda. 390'da yine 54 px; 360'ta 51, 320'de 44 px. Yedek harfin taşan
  birkaç pikseli bölüm kenarında kırpılır. 320–430'da sayfa yana taşmıyor, iki harfte de yükseklik aynı.

### 5. Belgeler (15d)

- **`docs/MOTION.md` §8:**
  - `/tarih` 3B sahnesinin hareket tablosu: normal ve azaltılmış hareket karşılığı.
  - Kurallar: yalnız gerektiğinde çiz, tek döngü, kare koruması, bellek başa döner (bu fazın ölçümüyle),
    gölgelendirici ön derlemesi, anlatım DOM'da, 2B yedek.
- **`docs/DESIGN.md` §14:** görünüm dili.
  - Dersaadet maketi.
  - Her sahnede künye.
  - Etiket biçimi.
  - Kanıt paleti ve desenleri.
  - Telefonda araç çubuğu.
  - Tek imza anı: XIII. bölümün minyatürü.
- **`docs/PWA.md`:** önbellek tablosunda `kitaplik-tarih3b` satırı.

### 6. Puan kartı: `/tarih` (QUALITY.md başlıklarıyla)

Katalog başlıkları (bulma, filtre, ekleme, veri) bu sayfada geçerli değil. Gerçek telefonda deneme yapılmadığı için
hiçbir başlığa 10 vermedim.

| # | Başlık | Puan | Kanıt | 10 için eksik |
|---|---|---|---|---|
| 5 | Mobil (390) | 9 | 100 an taşmasız; telefon araç çubuğu; Gez alt panel, ok düğmeleri; 3B 17/17 | Gerçek iPhone ve Android turu |
| 6 | Masaüstü (1440) | 9 | Klavye: Boşluk, ← →, F, M, K; Gez'de oklar, + −, Q E; 17/17 3B | — (dokunmatik olmayan büyük ekranda fare tekerleği ölçülmedi) |
| 7 | Görsel tasarım | 8 | Künye her sahnede; tek imza anı; kanıt paleti denetimli | Bazı 1440 açılarında maket tahtasının kenarı ve boşluk görünüyor; Klasik çağ gece sahnesi çok karanlık (aşağıda) |
| 8 | Hareket | 9 | Azaltılmış hareketin her harekette karşılığı (MOTION §8); tek döngü; 30 fps tavanı | Gerçek telefonda kare süresi |
| 9 | Performans | 8 | LCP normal 4G ~1,0 sn; CLS 0,001; bellek düz; çağrı sabit | Yavaş 4G'de LCP kümesi 2,7 sn; 1440 GPU ~151 MB; gerçek GPU'da uzun görev ölçülmedi |
| 10 | Erişilebilirlik | 9 | axe ekranda temiz; lejant cümleleri, nesne ve yer listeleri; odak yönetimi | Ekran okuyucuyla insan turu (VoiceOver/TalkBack) |
| 11 | Çevrimdışı | 8 | 3B veri ve ziyaret edilen sayfa çevrimdışı açılır; 3B yoksa 2B | Görseller ve videolar servis çalışanında değil, tarayıcı önbelleğinde |
| 12 | Metin ve ton | 9 | Tarihçi dili, kaynaklı; “nasıl yapıldı” dürüstlük kaydı | Kullanıcı testi (kanıt katmanı) bekliyor |

**Göz denetimi (critique; `/impeccable` bu ortamda kurulu değil, elle yapıldı):**

- 1440'ta Roma ve Pers köprüsü anlarında kamera maketin kenarına yakın: tahtanın kenarı ve arkasındaki boşluk
  görünüyor. “Maket” fikrine uyuyor ama yarım kalmış gibi de okunabilir. Öneri: o iki reçetede kamerayı biraz içeri
  almak (küçük iş, sonraki turda).
- Klasik çağ (Hekate, gece) 1440'ta çok karanlık: maket zor seçiliyor. Gece “temsilî” ve bilerek koyu; ortam ışığı
  biraz açılabilir.
- Telefonda 3B anlarda kart alt yarıyı kaplıyor, maket üst ~%45'te; künye okunuyor. İyi.

### 7. Barındırma trafiği

- **Bir tam izleme, ilk kez, en kötü durum:**
  - 390'da ~19 MB: sayfa 9,0 + 3B 2,55 + fon müziği sonuna kadar dinlenirse 7,3 MB.
  - 1440'ta ~22 MB.
  - Müzik parça parça iner: yalnız dinlenen kısım.
- **Tekrar ziyaret:** JS/CSS, 3B veri (değişmez adresler, servis çalışanı) ve görseller önbellekten gelir; yalnız
  sayfa ve videonun bir kısmı iner.
- **Vercel Hobby 100 GB/ay:** ~4.500 ilk tam izleme. Site `noindex` ve kişisel; şimdilik çok uzak.
- **R2 gerekmez.** Gerekirse yol hazır: 3B verisi `NEXT_PUBLIC_TARIH3B_URL` ile başka bir adrese taşınabilir
  (K-62). Video ve müzik için aynısı küçük bir iş.

### 8. Kabul ölçütleri (PLAN-TASLAGI §Faz 15)

| Ölçüt | Durum |
|---|---|
| Performans sözleşmesi denetimi: 4 dönem gidip gelme | ✅ §2: kaynaklar her durakta aynı |
| 10 dk ısınma | ✅ §2: bellek düz, çağrı sabit (önce çoğalıyordu, düzeldi) |
| iOS bellek tepesi | 🟡 tarayıcıda ölçülen GPU 96–103 MB (390), 151 MB (1440); iPhone'da ölçüm kullanıcıda |
| Bağlam kaybı | ✅ §3 (+ Gez'de Yeniden dene) |
| WebGL'siz tarayıcı | ✅ §3 |
| SW ve önbellek (içerik özetli 3B varlıklar) | ✅ §3 |
| MOTION.md ve DESIGN.md güncellemesi | ✅ §5 |
| `/impeccable audit` + `critique` | 🟡 araç kurulu değil; axe denetimi + elle göz denetimi (§4, §6) |
| Barındırma trafiği | ✅ §7: R2 gerekmez |
| QUALITY.md puan kartı | ✅ §6 |
| Bütün bölümler 390/1440 | ✅ §4: 100 an, 17 bölüm, ikisinde de temiz |
| Mobil LCP < 2,5 sn | ✅ normal 4G ~1,0 sn; yavaş 4G'de 1,8 sn kümesi geçiyor, 2,7 sn kümesi geçmiyor (§4) |
| Erişilebilirlik denetimi temiz | ✅ ekranda görünen her şeyde 0 ihlal |
| Gerçek cihaz turu | ⏳ kullanıcıda (aşağıda) |

### 9. Senin yapacağın (gerçek cihaz turu)

Telefonda `https://istanbul-kitapligi.vercel.app/tarih`:

1. Baştan sona kaydır, birkaç anda dur. Takılma ya da ısınma var mı?
2. “Şehirde gez”i aç, dört dönemi birkaç kez değiştir, 5 dakika gez. Isınma, takılma, kapanma?
3. Sekmeyi uzun süre arka planda bırakıp dön: maket duruyorsa “Yeniden dene” çalışıyor mu?
4. Uçak kipinde aynı sayfayı aç: daha önce gezdiğin 3B sahneler açılıyor mu?

Sorun çıkarsa telefonun modelini yazman yeter.

### 10. Ertelenenler ve bilinen kusurlar

- Gerçek telefon ve gerçek GPU ölçümü yok (bütün 3B fazlarında olduğu gibi).
- Görseller ve videolar servis çalışanında değil. Çevrimdışında 2B görseller tarayıcı önbelleğindeyse görünür.
  Hepsini önbelleğe almak ~30 MB; telefonda depolama yükü olur, istenirse ayrı karar.
- Belgeselde bağlam koparsa o sahnede 2B'de kalınır; başka sahneye geçince 3B döner. Belgeselde “Yeniden dene”
  düğmesi yok: anlatı akmaya devam etsin diye.
- ~~§6'daki iki görsel öneri~~: yapıldı, aşağıda §13 (K-77).
- Kanıt katmanı kullanıcı testi (Faz 14) hâlâ kullanıcıda.

### 11. Dosyalar

- Değişen kod:
  - `components/tarih3d/motor.ts`: tek döngü, geliştirmede bekçi.
  - `components/tarih3d/Gez.tsx`, `gez.css`: Yeniden dene.
  - `components/tarih3d/KanitKatmani.tsx`: `aria-controls`.
  - `app/sw.js/route.ts`: `kitaplik-tarih3b` önbelleği.
  - `components/tarih/film.css`: açılış başlığı.
- Değişen belgeler: `docs/MOTION.md`, `docs/DESIGN.md`, `docs/PWA.md`, `docs/DECISIONS.md` (K-76),
  `docs/tarih-3b/PLAN.md`, `CLAUDE.md`.
- Ölçüm betikleri depoya girmedi (geçici klasörde): dönem gidip gelme, ısınma, kare başına çağrı, bağlam kaybı,
  WebGL'siz, servis çalışanı, axe, bütün anlar, CLS ve LCP.

### 12. Denetimler

typecheck ✓ · lint ✓ · test **693 ✓** (25 atlandı: emülatör ya da gerçek fixture bekleyenler; 52 dosya) · build ✓ ·
e2e **10/10 ✓** (390 + 1440; bu ortamda `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium` ile, Playwright'ın kendi
tarayıcı sürümü kurulu değil).

### 13. Ek: iki görsel öneri (K-77)

Göz denetiminin (§6) iki önerisi, Faz 15'in ardından:

- **Boğaz'ın dar yeri.** Maketin kuzey kenarı gemi köprüsünün yalnız ~1 km ötesinde. III. bölümün iki anı
  (`gemi-koprusu`, `mandrokles`) ve X. bölümün hisarlar anı kuzeye alçaktan bakıyordu. Güvenli alanda yerin
  %27–51'i kutunun dışıydı (hesap). Bunlar artık 3B'ye özel bir görünümde (`darYakin`, 1.800 × 1.530 m):
  - köprü güneyden 54°;
  - Mandrokles doğu-kuzeydoğudan 40°;
  - hisarlar Anadolu yakasından 48°.

  Hesapta güvenli alanda kutunun dışı %0, köprü kadrajda. Test `tests/unit/tarih3d-kenar.test.ts`, eski açıyla
  düşüyor. Tarayıcıda 390 ve 1440'ta bakıldı.
  - Yakın bakışta arazinin dokusu yumuşak; maketin renk dokusu bu yakınlık için yapılmadı.
- **Roma.** Hesapla bakıldı: 1440'ta güvenli alanda kutunun dışı görünmüyor. Kenar sanılan, yangın ışığındaki
  Kadıköy burnu. Değişmedi.
- **Gece.** Yarıküre ışığı 0,72'den 2,6'ya çıktı (Aysız gece). Güneş −18°'nin altındayken 2,6, −12°'de 2,0, −6°'da
  1,3, −3°'de 1,1. Akşamdan geceye güç hiç azalmıyor, sıçrama yok (testli). Ay ışığı katsayısı 0,55'ten 0,7'ye çıktı.
  - Ekranda ölçülen parlaklık:
    - Klasik çağ gecesi, 1440, kara: ~19'dan ~29'a (0–255).
    - Gez'de Gece: 9'dan 21'e.
  - Pencereler yine yanıyor. Tutulma (Güneş ~0°) değişmedi. 29 Mayıs şafağı biraz aydınlandı.
  - Gecenin renkleri zaten temsilî (K-71); bu da öyle.


### 14. Ek: Faz 13'ün iki kusuru (K-78)

- **Yamaçta çatı kıymıkları (1995–99).** Bugünkü binalar yükselirken çatı, tabanın tek yüksekliğinden çıkıyordu.
  Eğimli arazide binanın yukarı yanı ilk yıllarda toprağın içinde kalıyor, yalnız aşağı yanı kıymık gibi görünüyordu.
  - Artık her bina, en yüksek köşesinin zemininden 0,3 m yukarıda başlar. Aşağı yanda kısa bir temel olarak belirir,
    sonra yükselir. Yükselişi başlamamış bina gölgelendiricide gizli.
  - Başlangıç yüksekliği renk dizisinin boş alfa kanalında (0,15 m adım). Yeni dizi yok, bellek aynı.
  - Test: yamaçtaki binanın başlangıcı en yüksek köşe zemininin üstünde, çatının altında; taban köşelerinde 0.
  - Tarayıcıda 1996 ve 1997'de Galata yamacına bakıldı: kıymıklar yok, temiz bloklar.
- **Haydarpaşa dolgusu.** Gar 1906–08'de denize doldurulan zemine kuruldu. Sahnenin arazisinde (GLO-30) garın güney
  kanadı ve rıhtımın bir şeridi su görünüyordu.
  - `kiyilar.json`'a `haydarpasa` kıyı parçası eklendi: 2,3 ha, 3 halka.
    - Kaynak: ESA WorldCover 2021 (10 m, CC BY 4.0) bugünkü kıyı ve garın izi, sahnede su olan yerler.
    - Kara yılı 1908. 1899–1908 arası belirsiz (liman 1899–1903, gar 1906–08). Kesinlik “güçlü tahmin”.
  - Betik `scripts/tarih3d/haydarpasa.py`.
    - OSM kullanılmadı: ODbL bu CC BY-SA dosyaya karışmasın.
    - Kadıköy ve Harem dolguları ayrılmadı. Dalgakıran çizilmedi.
  - Test: gar izinin 5 m ızgarasında 1908'den sonra hiçbir nokta suda değil; 1899'dan önce parça su.
  - Olay listesine “Haydarpaşa limanı ve garı doldurularak genişledi” (1908) eklendi (161 → 162).
  - `kiyilar.json` 104,5 → 110,2 KB.
  - Tarayıcıda 1895 (su), 1905 (dolgu beliriyor) ve 2026 (gar karada) yıllarına bakıldı.
