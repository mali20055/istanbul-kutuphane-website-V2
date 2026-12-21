# `/tarih` 3B — Kesin plan (sade sürüm)

20 Aralık 2026 · kullanıcının isteği: “Çok güzel bir etkileşimli sayfa. Şehirde dönemine göre evler olsun, canlılık
olsun. Şu anki hâli çok sade, sadece harita var ve üstünde yazı çıkıyor. Süreci uygun fazlara böl; ağır ağır, adım
adım gideceğiz.”

Bu belge kullanıcı için **sade** plandır. Teknik ayrıntı (kabul ölçütleri, araçlar, riskler) `PLAN-TASLAGI.md`'de,
gerekçeler `arastirma/` belgelerinde. İkisi çelişirse bu belge geçerlidir.

## Verilen kararlar (kullanıcı kararı bize bıraktı; K-59, K-60)

| Konu | Karar |
|---|---|
| Sayfada canlı 3B şehir | **Evet.** Kaydırdıkça dönemin şehri görünür; harita düz resim olmaktan çıkar. |
| Görünüm | **“Dersaadet maketi”**: müze maketi gibi; evler açık alçı renginde, önemli yapılar (Ayasofya, camiler, surlar) kendi renginde, sıcak güneş ışığı. Bir yerde, bir kez, Matrakçı minyatürü havası. |
| İlk dönem (deneme) | **1453, Konstantinopolis'in kuşatması.** |
| Canlılık | Gemiler, insanlar, kuşlar, duman, dönemin gökyüzü (1453'teki ay tutulması gibi gerçek olaylar). Ses isteğe bağlı, varsayılan kapalı. |
| Telefon | Orta sınıf telefonda akıcı olacak; zayıf telefonda sade sürüm, 3B açılmazsa bugünkü harita. |
| Dürüstlük | Bilinmeyen evler “temsilî” diye işaretlenir; her yapının kaynağı tıklanınca görünür. |
| Para | A yolu tamamen **ücretsiz**. Para gerektiren her adımdan önce sorulur. |
| Yapay zekâ görüntüsü | **Şimdilik yok** (bugünkü kural sürüyor). Son iki faz (19–20) yapılacaksa ayrıca sorulur. |
| Güvenlik | Her faz ayrı dalda; canlıya alma her seferinde senin onayınla. Kitap verilerine hiç dokunulmaz. |

## Fazlar

Her faz bitince sana kısa bir rapor ve **ekran görüntüleri / video** gelir; “devam” dersen sonrakine geçilir. ⛳ işaretli
fazlardan sonra özellikle senin bakıp karar vermen gerekir. Süreler kabaca, bir “gün” ≈ bir uzun çalışma oturumu.

### Hazırlık

| Faz | Ne yapılacak | Sen ne göreceksin | Süre |
|---|---|---|---|
| **0** ✅ | Bugünkü sayfadaki küçük hatalar: iPhone'da tasarruf kipinde videoların oynamaması, künyedeki birkaç eksik atıf | Videolar her telefonda oynar ya da “Oynat” düğmesi çıkar | ½ gün |

### A — Yaşayan maket (asıl iş)

| Faz | Ne yapılacak | Sen ne göreceksin | Süre |
|---|---|---|---|
| **1** ⛳ 🟡 | **Deneme: 1453 şehri.** (ilk sürüm hazır: `/panel/tarih-3b`, rapor `docs/raporlar/tarih-3b-faz-1.md`; telefon ölçümü bekleniyor) Ayrı bir deneme sayfasında (parola arkasında) surlar, Ayasofya, Galata, Haliç zinciri, seyrek mahalleler, gemiler | Telefonda ve bilgisayarda döndürüp bakabileceğin 1453 İstanbul'u. Senden tek ricam: telefonunda açıp ekranda çıkan bir sayıyı bana söylemen | 8–10 gün |
| **2** ✅ | Altyapı: denemeyi bütün bölümlerin kullanacağı sağlam bir motora çevirmek (K-62, rapor `docs/raporlar/tarih-3b-faz-2.md`) | Aynı şehir, daha hızlı açılır; yapılara dokununca kaynağı çıkar | 5–7 gün |
| **3** ⛳ ✅ | **Belgesele ilk giriş:** XI. bölüm “Elli üç gün” 3B olur (K-63, rapor `docs/raporlar/tarih-3b-faz-3.md`; gerçek telefonda denenmedi) | `/tarih`'te o bölüme gelince harita yerine 1453 şehri; kaydırdıkça kamera zincire, surlara gider | 4–5 gün |
| **4** ✅ | Önemli yapılar kütüphanesi: Ayasofya'nın 8 hâli, camiler, saraylar, kuleler, köprüler (17 yapı, 65 hâl, `/panel/tarih-3b/vitrin`; 4a K-64, 4b K-65: hisarlar, saraylar, Milion, forum, eşlik eden yapı, eski fotoğrafla oran levhaları; levha 3 yapıda, 5 aday indirilemedi; raporlar `docs/raporlar/tarih-3b-faz-4.md`, `tarih-3b-faz-4b.md`) | Her yapıyı dönem dönem değişirken gösteren bir vitrin sayfası | 10–15 gün |
| **5** 🟡 | Eski haritaları bugünkü haritaya oturtmak (1786, 1882, 1904, 1918…) (K-66, `/panel/tarih-3b/harita`, rapor `docs/raporlar/tarih-3b-faz-5.md`: Allmaps'teki 33 haritanın izi ve oturtma hatası, 7'si karşılaştırmaya uygun; Wikidata'dan 5.588 yer; kıyı durumları K0–K5 ve 1453 kıyısının düzeltilmesi; 1786 yolları, 1904 adaları ve bugünkü binalar ertelendi) | Katman katman eski haritalar, kıyıların değişimi | 6–8 gün |
| **6** 🟡 | Evler: Bizans evi, Osmanlı ahşap evi (cumbalı), 19. yy kâgir ev, bugünkü binalar (K-67, rapor `docs/raporlar/tarih-3b-faz-6.md`: on ev stili, beş dönem karışımı, sokak dizisi kuralı; 1453 şehri yeni evlerle; vitrinde Sıradan ev ve Mahalle dokusu 1453/1559/1750/1880/~1960; bugünkü binalar ve 50 bin evin telefonda ölçümü bekliyor) | Dönemine göre mahalleler | 6–8 gün |
| **7** ✅ | Zaman geçişi: bölüm değişince yapılar sırayla yükselir ya da yıkılır, yangınlar, kıyı dolguları (K-68, `/panel/tarih-3b/zaman`, rapor `docs/raporlar/tarih-3b-faz-7.md`: MÖ 700 → bugün kaydırıcı, İzle, 127 olaylık liste, dört yangın, 11 kıyı parçası, hayalet izler; yıl değişimi p95 0,2 ms; gerçek telefonda denenmedi) | Bir kaydırıcıyla MÖ 600'den bugüne şehrin büyümesi | 4–5 gün |
| **8** ⛳ ✅ | **“Şehirde gez”**: sayfanın sonunda serbestçe gezilebilen şehir (4 dönem, 30 yer) (K-69, rapor `docs/raporlar/tarih-3b-faz-8.md`: kapanışta düğme, tam ekran katman, sınırlı kamera, yer kartları, arama, küçük harita, ok düğmeleri, klavye ve ekran okuyucu; ayakta olmayan evler artık çizilmiyor; gerçek telefonda denenmedi) | Parmakla dolaşıp yerlere dokunarak okuyabileceğin şehir | 6–8 gün |
| **9** ✅ | Canlılık: insanlar (dönem kıyafetiyle), gemiler, kayıklar, kuşlar, duman, gece pencere ışıkları (K-70, rapor `docs/raporlar/tarih-3b-faz-9.md`: beş gemi türü yılına göre, dümen suyu, martı sürüleri, ev, vapur ve ordugâh dumanı, altı dönem kıyafetiyle yürüyen insanlar; XI. bölümde ve “Şehirde gez”de; Hafif'te 8 çağrı ve 0,2 ms; gece ışıkları Faz 10'a, ses Faz 15'e kaldı; gerçek telefonda denenmedi) | Şehir yaşıyor: limanda gemiler, sokakta insanlar | 6–8 gün |
| **10** ✅ | Gökyüzü ve ışık: dönemin güneşi ve ayı, gerçek gök olayları, sis, gece-gündüz (K-71, rapor `docs/raporlar/tarih-3b-faz-10.md`: Meeus hesabı, astronomy-engine ile denetlendi; XI'de 22 Mayıs tutulması ve 29 Mayıs şafağı hesap kartıyla; zaman sayfasında ve “Şehirde gez”de Maket/Şafak/Öğle/Akşam/Gece; gece pencere ışıkları; +1 çağrı, işlemci değişmedi; 1660 günü Faz 12'ye, sisin görüntüsü sonraya; gerçek telefonda denenmedi) | 22 Mayıs 1453 akşamı tutulmuş ayın doğuşu | 3–4 gün |
| **11** ⛳ ✅ | Antik ve Bizans bölümleri (I–X) 3B'ye geçer (K-72, rapor `docs/raporlar/tarih-3b-faz-11.md`: 31 an zaman şehrinde, her an kendi yılında, anlar arasında şehir yıldan yıla akar; akropol, Severus ve Konstantin surları 3B; X → XI'de 1453 maketine geçiş; bölüm başına ≤ 1 MB; I–IV'te nesne az, uydurma yok; gerçek telefonda denenmedi) | İlk on bölüm baştan sona 3B | 10–14 gün |
| **12** ✅ | Osmanlı bölümleri (XII–XIV): Sinan'ın camileri yükselir, 1660 yangını, minyatür anı (K-73, rapor `docs/raporlar/tarih-3b-faz-12.md`: 8 an 3B, silüet Salacak'tan ve ölçülü çizimle ≤ %5, yükseklikler 3 kat, gök temsilî akşam; Fatih'in şehrinde tek minyatür anı; 1660 yangınının günü, sonra 1720'ye akış; 9 yeni simge yapı (Bayezid, Şehzade, Rüstem Paşa, Mihrimah, Eyüp, Yedikule, Eski Saray, Beyazıt Kulesi, Bedesten); hareket azaltmada ve Hafif'te silüet 2B; gerçek telefonda denenmedi) | Silüetin doğuşu 3B'de | 8–10 gün |
| **13** 🟡 | Yakın dönem (XV–XVII): 1900'lerin ev ev şehri, köprüler, vapurlar, bugünün İstanbul'u (K-74, rapor `docs/raporlar/tarih-3b-faz-13.md`: bugünkü şehir OSM'nin 182 bin bina izi + GEM-15 yüksekliği, 1995'te temsilî evlerin yerini alır; 6 yeni simge yapı (Boğaziçi, FSM, Haliç Metro, Atatürk köprüleri, Haydarpaşa, Sirkeci); belgeselde 6 yeni an (Galata Köprüsü, Tünel, 1919 işgal bölgeleri şematik, Boğaz köprüleri); künyede OSM atfı; **1900 dokusu ve eski fotoğraf bindirme ertelendi**; gerçek telefonda denenmedi) | Belgesel baştan sona 3B | 8–10 gün |
| **14** 🟡 | Kaynak katmanı: “ne biliniyor, ne tahmin” düğmesi, her yapının kaynak kartı (K-75, rapor `docs/raporlar/tarih-3b-faz-14.md`: Kanıt düğmesi ve K, beş düzey renk ve desenle, renk körlüğü denetimi; belgesel, zaman, Gez ve 1453'te; lejant ve ekran okuyucu listesi; kartta görsel etiketler, nasıl kuruldu (US/USVs/USVn), 3 tartışma; `/tarih/nasil-yapildi` sayfası, 170 kart, 82 kaynak; kullanıcı testi yönergesi hazır, test kullanıcıda; gerçek telefonda denenmedi) | Tek düğmeyle şehir “kanıt rengine” boyanır | 5–6 gün |
| **15** 🟡 ⛳ | Son cila: hız, telefon denemeleri, erişilebilirlik; **A bitti, tamamı canlıda** (K-76, rapor `docs/raporlar/tarih-3b-faz-15.md`: kare döngüsünün çoğalması düzeldi (en kötü karede 30.960 → 34 çağrı), 10 dk ısınmada bellek düz, dönem gidip gelmede kaynaklar aynı; bağlam kaybında 2B ve Gez'de Yeniden dene; WebGL'siz tarayıcıda 2B; 3B veri servis çalışanında; axe ekranda temiz; açılış kayması 0,082 → 0,001; LCP normal 4G ~1,0 sn; 100 an 390/1440 temiz; trafik için R2 gerekmez; **gerçek telefon turu kullanıcıda**) | Bitmiş sayfa | 4–6 gün |

### B — Gerçekçi canlandırma (A bittikten sonra, istersen)

| Faz | Ne yapılacak | Sen ne göreceksin | Süre / para |
|---|---|---|---|
| **16** | Aynı şehirden sinematik uçuş videoları (Blender) | Film kalitesinde kısa geçişler | 5–7 gün · kiralık bilgisayar ~10–50 $ (önce sorulur) |
| **17** | Videoların kaydırmayla akıcı oynaması | Kaydırdıkça ileri-geri akan uçuşlar | 4–6 gün |
| **18** ⛳ 🟡 | Birkaç önemli yapıya yakın plan ayrıntı | Ayasofya'ya yaklaşınca zengin ayrıntı · (a) kendi modellerimiz yapıldı: 5 yapı, pencere ve alem, kanıt sınırlı, vitrinde ve Yüksek'te şehirde yaklaşınca (K-79); (b), (c) para ister | 10–15 gün |

### C — Yapay zekâ sahneleri (yalnız sen istersen; şimdilik planda bekliyor)

| Faz | Ne yapılacak | Sen ne göreceksin | Süre / para |
|---|---|---|---|
| **19** | Eski bir gravürün “içine adım atmak” denemesi, “yorum” etiketiyle | Gravür canlanıp birkaç adım içine girilebiliyor | 5–8 gün · ~10–100 $ |
| **20** | Birkaç yerde “sokaktan bak” kipi | Sokak seviyesinde dolaşma | 7–10 gün |

## Toplam

- **A (faz 0–15):** kabaca 95–125 gün çalışma; para yok. Sayfa her ⛳ noktasında kısmen canlıya alınabilir: XI.
  bölüm (faz 3) ve “Şehirde gez” (faz 8) erken gelir, gerisi bölüm bölüm.
- **B:** ~20–30 gün, küçük para. **C:** ~12–18 gün, yalnız istersen.

## Her fazda değişmeyen kurallar

- Bugünkü belgeselin metni, bölümleri, müziği ve İzle kipi aynen kalır; 3B yalnız arkadaki haritanın yerini alır.
- Sayfa telefonda hızlı açılmaya devam eder; 3B sonradan yüklenir, açılmazsa bugünkü harita görünür.
- Hareket azaltma ayarı açık olanlarda uçuş ve canlılık durur, bilgi kalır.
- Satın alınmış ya da kısıtlı lisanslı hiçbir dosya herkese açık depoya girmez.
- Ayrıntılı kurallar: `PLAN-TASLAGI.md` §3 (performans, doğruluk, lisans, erişilebilirlik).
