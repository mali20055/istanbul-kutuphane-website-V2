# 20 · Riskler ve kullanıcıya sorulacak kararlar

Hazırlayan: Claude Code · 20 Ara 2026 · Dayanak: bu klasördeki 01–17 (ve 19) belgeleri; burada yeni araştırma yok,
yalnız toparlama. Her maddenin kaynağı ilgili belgenin numarasıyla verildi.

## Kısaca

- En büyük **teknik** risk telefondur: Türkiye'de yaygın orta sınıf Android'in (Galaxy A) grafik gücü üç–dört yıllık bir
  iPhone'un ~⅓'ü ve WebGPU almıyor; iPhone ise ısınınca ~¼ yavaşlıyor ve ~1,5 GB'de sekmeyi öldürüyor (14). Bütçe bu
  cihazlara göre kurulmazsa sayfa telefonda takılır. **Bu gece hiçbir ölçüm gerçek telefonda yapılmadı.**
- En büyük **tarihsel** risk "ayrıntının kanıtı aşması"dır: konut dokusu 1900 öncesi için her dönemde temsilîdir (03, 04,
  07); gerçekçi görünüm "bu böyleydi" iddiası taşır (16). Sanat yönü (13) ve etiket sistemi (16) bu riskin ilacıdır.
- En büyük **hukuki** risk herkese açık depodur: satın alınan model ve kısıtlı lisanslı yapay zekâ çıktıları depoya ve
  `public/`'e giremez (08, 17). Hunyuan/Tencent ve World Labs çıktıları sayfada hiç kullanılmamalı (09, 10, 17).
- En büyük **zaman** riski kapsamdır: dünyadaki benzer projeler yıllar sürdü (02). 17 bölümün hepsini birden 3B yapmak
  yerine tek dönemlik pilot ve bölüm bölüm ilerleme (15, PLAN-TASLAGI).
- Riskleri azaltan iki yeni bulgu: **Akrotiri–Thera** (MIT, Aralık 2026) aynı yükselti verisiyle, kanıt katmanlı,
  tarayıcıda kodla kurulmuş tarihî kent: A yolunun çalışan emsali (19); **“Dersaadet maketi”** sanat yönü gölgesizken
  düz stil kadar ucuz ve “bu bir modeldir” dürüstlüğünü kendiliğinden taşıyor (13).
- Sayfanın bugünkü iki kararı yeni istekle çelişiyor: **K-37 (4) "three.js sayfada çalışmaz"** ve **K-37 (1) "yapay
  zekâ görüntüsü yok"**. İkisi de `DECISIONS.md`'ye açık soru olarak eklendi (A-35, A-36). Plan bunlara bağlı.

## Bulgular: risk kaydı

Ölçek: Olasılık (D düşük / O orta / Y yüksek) × Etki (D / O / Y). "Önlem" ilgili belgede ayrıntılı.

### Teknik

| # | Risk | O | E | Önlem | Belge |
|---|---|---|---|---|---|
| T1 | Orta sınıf Android'de (WebGL2, Xclipse/Mali) sahne 30 fps'nin altına düşer | Y | Y | Bütçe bu cihaza göre; kalite seviyeleri + otomatik düşürme (`/panel/plan`'dan); dpr ≤ 1,5; gölge yok, pişmiş AO; ilk fazda gerçek cihazda ölçüm şartı | 14, 06 |
| T2 | iOS Safari bellek sınırı (jetsam) ve WebKit yeniden yükleme döngüsü | O | Y | GPU belleği ≤ 150 MB; dönem değişince eski dönemin geometrisini bırak; video/görsel ile 3B aynı anda büyük olmasın | 14 |
| T3 | iPhone ısınınca yavaşlar (10 dakikada ~%25) | Y | O | 30 fps tavanı, "yalnız gerektiğinde çiz", görünmezken dur, görsel/DOM anlarında sahne kararıp durur | 14, 15 |
| T4 | WebGPURenderer, çok nesneli sahnede WebGL'den CPU'da 1,5–2,3× yavaş | O | O | Az sayıda büyük çizim (instancing/merge); WebGL2 yolunu birinci sınıf tut; WebGPU'yu yalnız compute gereken "Yüksek" seviyede | 06, 14 |
| T5 | WebGL bağlam kaybı | O | O | Bağlam kaybında 2B haritaya (bugünkü raster) düş; sayfa hiç boş kalmaz | 14 |
| T6 | Varlıklar önbelleğe alınmıyor (`public/` `max-age=0`, SW `/tarih/*` atlıyor) | Y (bugün böyle) | O | İçerik özetli dosya adı + `immutable`; dönem paketleri SW'de | 14 |
| T7 | Kaydırmaya bağlı video `currentTime` ile takılır | Y (ölçüldü) | O | WebCodecs (Mediabunny) ya da kamerayı kaydırmaya değil ana bağla | 11, 15 |
| T8 | iOS Düşük Güç Modu'nda video oynamaz, `play()` hatası yutulur | Y (bugün var) | O | Hata yakalanıp poster yerine 3B/2B yedek; **bugünkü sayfada da düzeltilmeli** (`FilmMedia.tsx:142`) | 11 |
| T9 | three.js sürüm değişimleri (r18x hızlı) | O | D | Sürümü sabitle; yükseltmeyi ayrı fazda yap | 06 |
| T11 | Metin okunaklılığı: perdesiz hiçbir stilde açık metin 4,5:1'i geçmiyor (ölçülen 0,9–2,0:1) | Kesin | Y | Metin bandında koyu ceviz perde %62–65 (maket 7,2:1); bantta sahne sakin; en parlak durumda (yangın) yeniden ölçüm | 13, 15 |
| T12 | three r187'de `PCFSoftShadowMap` kaldırıldı (kaynakta doğrulandı); VSM pahalı | Kesin | D | PCF + durağan sahnede gölgeyi bir kez çizip dondur; telefonda pişmiş AO | 13, 14 |
| T10 | Bu gecenin ölçümleri yazılım GPU'da (SwiftShader): mutlak sayılar gerçek değil | Kesin | O | Pilot fazın kabul ölçütü gerçek cihazda (Galaxy A + iPhone) p95 kare süresi | 14 |

### Tarihsel

| # | Risk | O | E | Önlem | Belge |
|---|---|---|---|---|---|
| H1 | Konut dokusu uydurma görünür (1900 öncesi ev ev kaynak yok) | Kesin | Y | "Temsilî" etiketi; ayrıntı kanıtı aşmasın (pencere/süs yok); stilize sanat yönü | 03, 04, 07, 13, 16 |
| H2 | Anakronizm (Galata külahı 1875–1965 yok, Fatih Camii 1766 sonrası farklı, Yeni Cami 1597–1665, Kız Kulesi 1763…) | Y | O | Her nesneye `{from, to, kesinlik}`; "hâl anahtarı" JSON'u; anakronizm listesi testlere | 08, 15, 16 |
| H3 | 1453'ü "tam dolu şehir" çizmek (oysa sur içi bostan, köy kümeleri) | O | Y | Clavijo 1403 ve nüfus 30–50 bin; boşluk da veri | 03, 16 |
| H4 | Kaynakların birbiriyle çelişmesi (Konstantin heykeli 1106/1150 vb.) | Y | D | Kaynak kartında iki görüşü yaz; `tartışmalı` etiketi | 16 |
| H5 | Ses anakronizmi (hoparlörlü ezan, 1453 öncesi çan) | O | O | Semantron; dönem ses listesi; ses varsayılan kapalı | 12 |
| H6 | Ziyaretçi belirsizlik renklerini okuyamaz (kanıt zayıf: 10 kişilik deney) | O | O | Az düzey (4–5), renk + desen; kendi küçük kullanıcı testimiz | 16 |
| H7 | Yapay zekâ çıktısı "sentetik birincil kaynak" gibi algılanır | Y (C yapılırsa) | Y | A-36 kararı; yapılırsa kaynak yanında, sahne dışında, kalıcı rozet, kamera sınırı | 10, 16 |

### Hukuki (hukuki tavsiye değil; 17'deki tablonun özeti)

| # | Risk | O | E | Önlem | Belge |
|---|---|---|---|---|---|
| L1 | Satın alınan model açık depoya/`public/`'e girer → lisans ihlali | O | Y | Satın alınan model yalnız ön-render videoda; ya da hiç | 08, 17 |
| L2 | Hunyuan3D/HunyuanWorld/HY-World çıktısı AB/BK/G. Kore'de "gösterim" yasağı | O | Y | Tencent ailesi hiç kullanılmaz | 09, 10, 17 |
| L3 | World Labs ücretsiz/Standard çıktısının sahibi World Labs; Marble 8 Oca 2027'de kapanıyor | Kesin | O | Kullanılmaz | 10, 17 |
| L4 | CC BY-SA modelin değiştirilmesi → o dosya BY-SA kalır; BY-SA ses + video = uyarlama | O | D | BY-SA varlıkları ayrı dosyada tut, künyede belirt | 17 |
| L5 | SALT taramaları CC BY-NC-ND "yalnız bireysel araştırma" | O | O | Aynı haritanın BnF/LoC/Commons kopyasını kullan | 04, 17 |
| L6 | Pervititch 1931–45 paftaları ABD'de 95 yıl kuralıyla korunuyor olabilir | D | O | Türkiye'de kamu malı (2016); ABD barındırma riski not edilir | 17 |
| L7 | OSM bina izi karışırsa bütün bina verimiz ODbL | O | O | Bugün katmanı ayrı veri dosyası; atıf | 05, 17 |
| L8 | Google Photorealistic 3D Tiles: önbellek, türetme ve uzun video yasak | O | O | "Bugün" karşılaştırması için ya OSM ya kendi modelimiz | 05, 17 |
| L9 | Bugünkü sitedeki açıklar: LICENSE yok, Terrarium atfı eksik, 3 kırpılmış görselde "değiştirildi" yok, müzik izninin kapsamı belirsiz | Kesin | D | Bir öğleden sonralık düzeltme (pilot fazdan önce) | 17 |
| L10 | “Maket → üslup modeli” hattındaki açık modelin (Qwen-Image) lisansı yalnız araştırma; Tides of Fortune gemi kodu PolyForm NC | Kesin (yapılırsa) | O | Temiz lisanslı model seçilmeden C'nin bu türü yapılmaz; NC kod alınmaz | 19 |

### Maliyet ve zaman

| # | Risk | O | E | Önlem | Belge |
|---|---|---|---|---|---|
| M1 | Kapsam büyür (17 bölüm × dönem sahnesi) | Y | Y | Tek dönemlik pilot; ~8 kurulu sahne yeter (15); her fazda karar noktası | 02, 15 |
| M2 | Simge yapıların "kimliğini" yakalamak beklenenden uzun sürer (Ayasofya kütle sırası) | O | O | Ortak kit + yapı başına ayar; 15–20 iş günü tahmini | 08 |
| M3 | Barındırma: ayda 10k+ ziyaret Vercel Hobby'yi aşar | D–O | D | Gerekirse Cloudflare R2 (çıkış ücretsiz) | 14 |
| M4 | B yolu için kiralık GPU, C için ücretli API (fiyatlar sık değişiyor; Sora 2 API ve Veo 3.1 Preview kapandı) | O | D | Çıktıyı dosya olarak sakla; araç bağımlılığı yok; B ~10–50 $, C ~10–100 $ (tahmin) | 11 |
| M5 | Araç ve hizmetler aniden kapanıyor (Marble, Luma Genie, Sora 2 API) | Y | O | Açık kaynak + kendi kodumuz; bulut araçları yalnız "üretim aracı", sayfa onlara bağlı değil | 09, 10, 11 |

## Bize uygunluk (A/B/C)

| Yol | Ana riskler | Genel risk |
|---|---|---|
| **A — yaşayan maket** (kodla şehir, stilize, canlı) | T1–T3 (telefon), H1–H3 (doku dürüstlüğü), M1–M2 (kapsam) | **Orta, yönetilebilir.** Hukuki risk en düşük (kendi kodumuz, kamu malı kaynaklar) |
| **B — gerçekçi canlandırma** (Blender/ön-render, satın alma) | L1 (satın alma), H1 (gerçekçilik iddiası), M4 | Orta. Video olduğu için telefon riski düşük; doğruluk iddiası yüksek |
| **C — yapay zekâ sahneleri** | A-36 (K-37 çelişkisi), L2–L3, H7, M5 | **Yüksek.** Ancak dar, etiketli, sahne dışı bir "deneme" olarak |

## Kullanıcıya sorulacak kararlar

Plan bu soruların cevabına göre kesinleşir. Varsayılanlar, cevap gelene kadar geçerli olanlar.

| # | Karar | Seçenekler | Varsayılan önerim | Ne zaman |
|---|---|---|---|---|
| S1 | K-37 (4) kalkıyor mu: `/tarih`'te canlı 3B sahne (A-35) | Evet / Yalnız masaüstünde, telefonda video / Hayır | **Evet**, ama telefonda otomatik "hafif" seviye ve yedek 2B | Plan onayı |
| S2 | Yapay zekâ görüntüsü (A-36) | (a) hiç (b) yalnız etiketli, sahne dışı "deneme" (c) serbest | **(a)**; C fazları planın sonunda, ayrı onayla | C fazlarından önce |
| S3 | Sanat yönü | Maket/diorama · gravür (NPR) · minyatür · gerçekçi | **“Dersaadet maketi”** (alçı doku, belgeli yapılar boyalı, tek sıcak güneş); gravür yedek; minyatür yalnız bir imza anda (13; görseller `deneyler/13-stil/`) | Pilot öncesi |
| S4 | Pilot dönem | 1453 (Elli üç gün) · 1559 (Sinan silueti) · ~1900 (kanıtlı doku) · Byzantion | **1453** (15 ve 02 ile uyumlu); gerekçe PLAN-TASLAGI | Pilot öncesi |
| S5 | Yerleşim | Y1 harita perdeleri · Y2 kapanış atlası · Y3 ayrı "Şehirde gez" · Y4 karma | **Y4**, PLAN-TASLAGI sırasıyla: pilot (ayrı deneme sayfası) → motor → bölüm XI belgeselde → yapı/veri/konut → Gez v1 (kapanış atlası) → bölüm bölüm. 15'in önerdiği “önce atlas” sırası, “ilk faz tek dönemlik pilot” şartı yüzünden değişti | Plan onayı |
| S6 | Telefon hedefi | Galaxy A sınıfında 30 fps · yalnız amiral gemisinde canlı | **Galaxy A sınıfında 30 fps** | Plan onayı |
| S7 | Bütçe (para) | 0 $ · ≤ 50 $ (kiralık GPU) · ≤ 200 $ (+ ücretli API/model) | **0 $ (A)**; B için ≤ 50 $ ayrıca sorulur | B fazından önce |
| S8 | Satın alma | Hiç · yalnız ön-render videoda · sanatçı siparişi | **Hiç** (A kodla); B'de yeniden sorulur | B fazından önce |
| S9 | Ses (ortam sesi) | Yok · isteğe bağlı (varsayılan kapalı) | **İsteğe bağlı, kapalı** | Canlılık fazı |
| S10 | İşbirliği / izin | Constantinople·1150 (lisanssız), Istanbul Time Machine (Marmara Ü.), Bilgi Ü. ekibi, Isometric Istanbul | Şimdilik yok; ileride kullanıcı isterse yazışma | İsteğe bağlı |
| S11 | Gerçek cihazla ölçüm | Kullanıcının telefonu hangisi? Bir orta sınıf Android'e erişim var mı? | Pilotun kabul ölçütü bu cihazlarda | Pilot fazında |
| S12 | Bugünkü sitedeki küçük açıklar (T8 video, L9 lisans) | Hemen ayrı küçük düzeltme · planın ilk fazına | **Hemen, ayrı küçük PR** (3B'den bağımsız) | Sabah |

## Denemeler

Bu belgede deney yok. Risklerin dayandığı ölçümler: 01 §5 (bugünkü sayfa), 14 (ev sayısı, boyut, çözücü), 10 (splat
boyutu, paket), 11 (kodlama, kaydırma), 12 (canlılık), 15 (dönem geçişi), 08 (kit).

## Açık kalanlar

- Gerçek cihaz ölçümü (T1–T3, T10): bütün plan bunun üstüne kurulu; pilot fazın ilk işi.
- Kullanıcı testi (H6): belirsizlik gösteriminin anlaşılıp anlaşılmadığı.
- Hukuki maddelerin hiçbiri avukat görüşü değil (17).

## Kaynaklar

Bu belge iç kaynaklara dayanır (hepsi `docs/tarih-3b/arastirma/`, 20 Ara 2026):
01-mevcut-durum · 02-dunyadaki-ornekler · 03-kaynaklar-bizans · 04-kaynaklar-osmanli · 05-kaynaklar-cumhuriyet ·
06-web-3b-motorlari · 07-prosedurel-sehir · 08-simge-yapilar · 09-yapay-zeka-3b-uretim · 10-noral-gorsellestirme ·
11-video-uretimi · 12-canlilik · 13-sanat-yonu · 14-performans-teslim · 15-etkilesim-anlatim · 16-tarihsel-dogruluk ·
17-lisans-hukuk · `docs/DECISIONS.md` (K-37, A-35, A-36). Dış kaynaklar o belgelerin "Kaynaklar" bölümlerinde.
