## Tarih 3B — Faz 0 ve Faz 1 raporu: 1453 maketi (ilk sürüm)

Tarih: 20 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-61 · Sayfa: `/panel/tarih-3b` (parolalı)

### 1. Özet

- **Faz 0 bitti.** `/tarih`'te video oynatılamazsa (iPhone tasarruf kipi gibi) son kare ve “Videoyu oynat” düğmesi
  çıkıyor; künyeye eksik atıflar eklendi; Sémhur haritasının lisans notu yazıldı.
- **Faz 1'in ilk sürümü hazır:** 1453 Konstantinopolis'i bir maket olarak, döndürülüp yakınlaştırılabilir.
  Arazi gerçek yükseltiden, kıyı 1453'e döndürülmüş; kara ve deniz surları, Blakherna, hendek, Galata surları,
  Haliç zinciri, 14 simge yapı, ~4.400 ev (telefonda), bostan ağaçları, ~1.000 çadırlık ordugâh, 35 gemi.
- Her şeyin bir **kaynak kartı** var: dokununca ne kadar kesin olduğu (yer, biçim, yükseklik…) ve hangi kaynaktan
  geldiği yazıyor. Görünüş kanıta göre: belgeli yapılar kendi renginde, temsilî olanlar (evler, çadırlar, gemiler)
  alçı beyazı, biçimi bilinmeyen Havariyun saydam ve altın çizgili.
- Beş sabit kamera, ad etiketleri, üç kalite seviyesi, **ölçüm paneli ve 10 saniyelik “Ölç” düğmesi** (telefonda
  söylenecek sayı burada: p95).
- 3B açılamayan cihazda 1453 kıyılı düz harita ve yapı listesi gösteriliyor.

### 2. Yapılanlar

| Dosya | Ne işe yarar |
|---|---|
| `components/tarih/FilmMedia.tsx`, `film.css`, `Sections.tsx` | Faz 0: oynatma yedeği, atıflar |
| `public/tarih/geo.json.LISANS.txt` | Faz 0: Sémhur CC BY-SA 4.0 notu |
| `scripts/tarih3d/` (`ortak.py`, `arazi_1453.py`, `cizgiler_1453.py`, `README.md`) | Veri hattı: GLO-30 + eski kıyı → `arazi.png`, `renk.webp`; surlar → `cizgiler.json` |
| `public/tarih3d/1453/` | Sahne verisi (toplam ~380 KB) ve `LISANS.txt` |
| `lib/tarih3d/geo.ts` | Ortak koordinat sistemi (metre), yükselti ızgarası, çokgen/çizgi yardımcıları, tohumlu rastgele |
| `lib/tarih3d/kanit.ts` | Kanıt düzeyleri, kaynak kartı türleri, “genel kanıt = en zayıf iddia”, görünüş kuralı |
| `lib/tarih3d/kit.ts` | Simge yapı kiti: Ayasofya (minaresiz), Aya İrini, Küçük Ayasofya, Pantokrator, haç-kubbe kilise, Konstantin Sütunu, harap Hipodrom, Havariyun, Tekfur Sarayı, Galata Kulesi, Anadolu Hisarı, otağ, kadırga, karaka, ev/ağaç/çadır birimleri |
| `lib/tarih3d/sahne1453.ts` | 1453 sahnesi: 13 kaynak, 27 kart, yapıların yeri, 17 mahalle kümesi, gemi grupları, kameralar, etiketler |
| `lib/tarih3d/uret.ts`, `uret.worker.ts` | Şehri kuralla üretir (Web Worker'da; açılmazsa ana iş parçacığında): evler, ağaçlar, çadırlar, araziyi izleyen surlar ve kuleler, Rumeli Hisarı, gemiler |
| `components/tarih3d/motor.ts` | three/webgpu motoru: WebGPU, yoksa WebGL2; yalnız gerektiğinde çizim, donmuş gölge, örnekli çizim, kamera geçişleri, dokununca kart, etiket yerleşimi (çakışan gizlenir), kare koruması, 10 sn ölçüm |
| `components/tarih3d/kalite.ts` | Hafif / Dengeli / Yüksek seviyeleri ve cihaz tahmini |
| `components/tarih3d/yukle.ts` | Verinin indirilmesi ve şehrin üretilmesi |
| `components/tarih3d/Sahne1453.tsx`, `Sahne1453Yukle.tsx`, `tarih3d.css` | Sayfa: künye, kameralar, ölçüm paneli, kaynak kartı, renk açıklaması, yapı listesi, yedek harita |
| `app/(app)/panel/tarih-3b/page.tsx` | Rota (parola arkasında); panelde “Şehrin maketi: 1453 (deneme)” satırı |
| `tests/unit/tarih3d.test.ts` | 15 birim test |

Adres seçenekleri: `?kalite=hafif|dengeli|yuksek`, `?gl=1` (WebGL2'yi zorla), `?olc=1` (ölçüm paneli açık gelir).

### 3. Kabul kriterleri

| Madde | Durum | Kanıt |
|---|---|---|
| Surlar, Ayasofya, Galata, Haliç zinciri, seyrek mahalleler, gemiler | ✅ | `docs/reference/tarih-3b-faz-1/1440-*.webp` |
| Dört sabit kamera (beş yapıldı) | ✅ | Bütün şehir, Haliç ve zincir, Kara surları, Galata'dan bakış, Boğaz ve hisarlar |
| Kalite seviyeleri | ✅ | Hafif / Dengeli / Yüksek, cihazdan tahmin, elle değişir ve hatırlanır |
| Ölçüm paneli | ✅ | Çizici, çözünürlük, üçgen, çizim çağrısı, GPU belleği, hazırlık süresi, 10 sn p50/p95 |
| Kaynak kartları ve künye | ✅ | Dokununca kart (Galata Kulesi'ne tıklama testi doğru kartı açtı), etiketle, listeden |
| WebGL yoksa 2B yedek | ✅ | WebGL kapalı tarayıcıda düz harita, sayfa hatası yok (`390-yedek-harita.webp`) |
| Telefonda p95 ≤ 40 ms | ⏳ | **Gerçek telefonda ölçülmedi** (bulutta GPU yok; yazılım çiziciyle ~6 kare/sn, anlamsız) |
| Bütçe: Dengeli ≤ 250 bin üçgen, ≤ 100 çizim çağrısı | ✅ | 245.510 üçgen, 11 çizim çağrısı, 69 MB GPU belleği (1440×900, Dengeli) |
| İlk indirme ≤ 1,5 MB | ✅ | ~0,7 MB: three/webgpu parçası 181 KB (gzip) + veri 377 KB + sayfa kodu |
| Hazırlık süresi | ✅ | Şehir üretimi 0,3 sn + maket kurulumu 0,1 sn (bulut makinesi; telefonda birkaç katı beklenir) |
| typecheck / lint / test / build | ✅ | 41 dosya, 461 test geçti (25 atlandı); derleme başarılı |
| Konsol hatası | ✅ | 390 ve 1440'ta sayfa hatası yok (yalnız “WebGPU yok, WebGL2'ye geçiliyor” uyarısı) |
| Klavye | ✅ | Kamera düğmeleri, Ölçüm, yapı listesi sırayla; kart Escape ile kapanır, açılınca başlığa odaklanır |
| Hareket azaltma | ✅ | Kamera geçişleri kesme, yumuşatma kapalı, yükleme dönmesi durur |

### 4. Belgelerden sapmalar

- **Dal:** CLAUDE.md her faz için `faz-N-…` dalı istiyor; bu oturum yalnız `claude/admiring-euler-bkzlsx`'e
  push edebiliyor. Faz 0 ve 1 orada.
- **Süre:** planda Faz 1 için 8–10 gün yazıyordu; bu bir **ilk sürüm**. Gerçek telefon ölçümü ve ona göre ayar
  (Faz 1'in ⛳ noktası) senden gelecek sayıyı bekliyor.
- Plan dört kamera diyordu; beş oldu (Boğaz ve hisarlar eklendi).
- Gökyüzü yok: maket karanlık odada, uzak kısımlar odanın karanlığına karışıyor (alçak bakışta kutunun kenarı
  görünmesin diye).

### 5. Senden beklenenler

1. **Telefonunda aç ve sayıyı söyle:** Panel → “Şehrin maketi: 1453 (deneme)” → sağ üstte **Ölçüm** → **Ölç: 10 sn tur**.
   Çıkan **p95 … ms** sayısını, telefonun modelini ve panelde yazan “Çizici”yi (WebGPU / WebGL2) bana yaz.
   Hedef 40 ms ya da altı. Yüksekse “Hafif”i seçip bir kez daha ölçebilirsin.
2. Görünüşü beğendin mi? (renkler, evlerin yoğunluğu, kameralar) Faz 2'den önce değiştirmek kolay.
3. Bu değişiklikler henüz yalnız çalışma dalında. **Canlıya alma senin onayınla** (main'e birleştirme + yayın).

### 6. Bilinen sorunlar / teknik borç

- Gerçek cihazda ölçülmedi; WebGPU yolu yalnız kodda (bulut tarayıcısında WebGPU yok, WebGL2 yolu denendi).
- Haydarpaşa ve Anadolu yakasındaki modern dolgular duruyor (o kıyı için eski çizgi yok).
- Rumeli Hisarı'nın planı sadeleştirilmiş beşgen + üç büyük kule; Anadolu Hisarı'nın dış duvarı tahmin.
- Zincir uzaktan ince bir çizgi gibi görünüyor; kapılar, mazgal dişleri, iskeleler yok (ayrıntı kanıtı aşmasın).
- Ağaçlar maket köpüğü gibi yuvarlak/koni; Faz 2–3'te güzelleşecek.
- Kare koruması yalnız çözünürlüğü düşürüyor; seviyeyi kendiliğinden değiştirmiyor.
- Etiketlerin dokunma alanı 44 px'ten küçük; aynı kartlara yapı listesinden 44 px düğmelerle ulaşılıyor.

### 7. Eklenen bağımlılıklar

npm bağımlılığı yok (three zaten vardı; `three/webgpu` aynı paketten). Veri betikleri için yerelde Python
paketleri: numpy, scipy, pillow, tifffile, imagecodecs (yalnız veri üretirken).

### 8. QUALITY.md öz-puanı

| Başlık | Puan | Gerekçe |
|---|---|---|
| Görsel kalite | 7/10 | Maket dili tutarlı ve okunaklı; ağaçlar ve gemiler hâlâ basit |
| Doğruluk ve dürüstlük | 9/10 | Her nesne kartlı, görünüş kanıttan türüyor, temsilî olan açıkça alçı |
| Performans | ?/10 | Bütçe içinde; telefon ölçümü bekleniyor |
| Erişilebilirlik | 8/10 | Yapı listesi, klavye, hareket azaltma, kontrastlı perdeler; etiket hedefleri küçük |
| Kod | 8/10 | Saf üretici + işçi + motor ayrı; 15 birim test |

### 9. Ekran görüntüleri

`docs/reference/tarih-3b-faz-1/`: `1440-butun-sehir-olcum`, `1440-halic`, `1440-kara-surlari`, `1440-galata`,
`1440-bogaz`, `1440-havariyun-hayalet`, `390-butun-sehir`, `390-kaynak-karti`, `390-yedek-harita` (yalnız sahne;
fiyat ya da kapak yok). Sahne her iki temada aynı karanlık odada.

### 10. Dal ve commit'ler

`claude/admiring-euler-bkzlsx`: `1e00d8c` (Faz 0) ve Faz 1 commit'i. PR açılmadı.
