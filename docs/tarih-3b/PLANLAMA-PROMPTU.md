# Planlama promptu — `/tarih` 3B

> **Güncelleme (20 Ara):** kullanıcı kararları bize bıraktı; kararlar verildi (K-59, K-60) ve sade plan
> `docs/tarih-3b/PLAN.md`'de. Aşağıdaki promptun 1. ve 2. adımları artık gerekmiyor: doğrudan Faz 0 ve Faz 1 ile başlanır.

Bu dosyayı Claude Code'a olduğu gibi yapıştır. Amaç: araştırma gecesinin plan taslağını seninle birlikte
kesinleştirmek ve **yalnız ilk fazı (pilot)** başlatmak.

---

```
GÖREV: /tarih 3B planını kesinleştir ve Faz 1'i (pilot: 1453) başlat.

0. Önce oku (sırayla, atlamadan):
   - CLAUDE.md (özellikle §4 mutlak kurallar, §5 kalite çıtası). Üst klasördeki Akademik İnşaat CLAUDE.md'si geçersiz.
   - docs/tarih-3b/arastirma/00-OZET.md
   - docs/tarih-3b/PLAN-TASLAGI.md (20 faz)
   - docs/tarih-3b/arastirma/20-riskler-sorular.md (karar tablosu S1–S12)
   - docs/tarih-3b/arastirma/18-araclar-matrisi.md
   - Faz 1 için ayrıntı: 01 (bugünkü sayfa), 03 (Bizans kaynakları), 08 (simge yapı kiti; deneyler/08-simge-kit/),
     13 (sanat yönü; deneyler/13-stil/), 14 (performans bütçesi ve sözleşme), 15 (etkileşim), 16 (doğruluk kuralları),
     17 (lisans). Ötekilere gerektikçe bak.
   - docs/DECISIONS.md: K-37, K-39, K-40, A-35, A-36. docs/MOTION.md §2.
   - Kod: components/tarih/*, lib/tarih/*, scripts/tarih/*, components/plan/* (kalite seviyeleri ve kare bekçisi buradan).

1. Bana kararları sor (tek mesajda, her biri için önerini ve gerekçeni bir cümleyle yaz; ben cevaplamadan koda geçme):
   S1  /tarih'te canlı 3B sahne olsun mu? (A-35; K-37 (4)'ü ve MOTION.md §2'yi değiştirir)
   S2  Yapay zekâ görüntüsü (A-36): (a) hiç (b) yalnız etiketli ayrı kipte (c) serbest — C fazları için
   S3  Sanat yönü (13'ün önerisi ve alternatifleri; deneyler/13-stil/ görsellerini göster)
   S4  Pilot dönemi: 1453 mü? (öneri 1453; gerekçe PLAN-TASLAGI §2)
   S5  Yerleşim: Y4 (pilot ayrı deneme sayfasında → XI bölümü → atlas/Gez → bölüm bölüm)
   S6  Telefon hedefi: Galaxy A sınıfında 30 fps
   S9  Ortam sesi: isteğe bağlı, varsayılan kapalı
   S11 Ölçüm cihazları: benim telefonum hangisi, orta sınıf bir Android'e erişimim var mı?
   S12 Bugünkü sitedeki küçük açıklar (PLAN-TASLAGI §1, Ö1–Ö6) ayrı küçük PR olarak önce düzeltilsin mi?
       Ö5 (LICENSE) için hangi lisansı istediğimi ayrıca sor.
   (S7 bütçe, S8 satın alma, S10 işbirliği B/C öncesine kalır; şimdi sorma.)

2. Cevaplarıma göre:
   - Kararları docs/DECISIONS.md'ye yeni K-numaralarıyla yaz (A-35, A-36'yı kapat ya da açık bırak).
   - PLAN-TASLAGI.md'yi kesinleştir: docs/tarih-3b/PLAN.md olarak kaydet (taslak yerinde kalsın). Değişen fazları
     ve nedenini en üste yaz.
   - CLAUDE.md §8 durum tablosuna "/tarih 3B" satırı ekle.

3. S12 "evet" ise önce Ö1–Ö6'yı ayrı dalda, ayrı küçük PR olarak yap (3B kodu yok). Bitince bana sor.

4. Sonra Faz 1'i (pilot 1453) PLAN.md'deki kapsam ve kabul ölçütleriyle başlat:
   - Dal: faz-3b-01-pilot-1453 (main'den). Başlamadan 3–6 maddelik plan yaz.
   - Deneme sayfası parola arkasında (/panel altında), herkese açık /tarih'e DOKUNMA.
   - Pilotun ilk işi ölçüm düzeneği: sayfada küçük ölçüm paneli (p95 kare, üçgen, çizim çağrısı, GPU belleği,
     indirme) + Playwright betiği (390/1440, CPU 4×).

KURALLAR (her fazda):
- Her push'tan önce: npm run typecheck && npm run lint && npm run test && npm run build. Vercel'de düşen deploy olmasın.
- main'e merge, canlıya alma, Firestore kuralı yayını, Vercel ayarı: HER SEFERİNDE ayrıca bana sor.
- Firebase'deki kitap verilerine dokunma; bu iş veri yazmaz.
- Performans sözleşmesi (14): telefon "Dengeli" p95 ≤ 40 ms, ≤ 250k üçgen, ≤ 100 çağrı, GPU ≤ 150 MB, ilk indirme
  ≤ 1,5 MB, dönem ≤ 5 MB; masaüstü p95 ≤ 22 ms. Aşan şey küçültülür ya da "Yüksek" seviyeye taşınır.
- Mobil LCP < 2,5 s bozulmaz: 3B kod ve varlıklar ilk boyamadan sonra, next/dynamic ile.
- WebGL2 yedeği birinci sınıf; WebGL yoksa bugünkü 2B harita. Sayfa asla boş kalmaz.
- prefers-reduced-motion: uçuş yok (kesme/solma), canlılık durur, bilgi kalır. Klavye ve ekran okuyucu yolu eşdeğer.
- Doğruluk (16): her 3B nesnenin kaynak kartı ve yıl aralığı var (birim test); temsilî nesneye ayrıntı eklenmez;
  her sahnede künye; faz sonunda 5 rastgele kart kaynağa karşı denetlenir.
- Lisans (17): depo herkese açık. Depoya yalnız MIT/Apache/CC0/kamu malı ya da bizim ürettiğimiz. CC BY / BY-SA
  atıfla. Satın alınmış ya da kısıtlı lisanslı hiçbir dosya depoya ve public/'e girmez. Telifli ölçülü çizim
  kopyalanmaz (ölçü alınabilir). Telifli görsel ekran görüntüsü commit'lenmez.
- Her faz 390 px ve 1440 px'te, gerçek veriyle kontrol edilir; konsol hatası yok. Gerçek telefon ölçümü için bana
  ne yapacağımı adım adım yaz (hangi sayfa, hangi düğme, hangi sayıyı bana söyleyeceğim).
- Kodda Türkçe arayüz metni doğal olsun; kod tanımlayıcıları İngilizce.
- three sürümü 0.187.x'te sabit; yükseltme ayrı iş.
- Yeni bağımlılık eklersen (ör. camera-controls, three-vat, astronomy-engine, meshoptimizer) gerekçesini ve
  lisansını rapora yaz; docs/ARCHITECTURE.md listesine ekle.
- Faz bitince docs/ROADMAP.md rapor biçiminde rapor ver; ekran görüntüleri ve ölçüm tablosuyla.
  Karar noktası (⛳) olan fazdan sonra bir sonrakine geçmeden bana sor.
```

---

## Notlar

- Prompt bilerek yalnız **ilk fazı** başlatıyor. Her faz bitince rapor gelir; bir sonraki fazın promptunu rapora göre
  birlikte hazırlarız (bugünkü çalışma düzeni).
- Karar listesindeki S-numaraları `arastirma/20-riskler-sorular.md`'deki tabloyla aynıdır.
- Gerçek telefon ölçümü planın en zayıf halkası: bu gece bütün ölçümler yazılım GPU'sunda yapıldı. Pilotta ölçüm
  cihazı belirlenmezse kabul ölçütleri doğrulanamaz.
