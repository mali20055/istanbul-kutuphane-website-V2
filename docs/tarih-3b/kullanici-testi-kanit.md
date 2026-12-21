# Kanıt katmanı: küçük kullanıcı testi (Faz 14, K-75)

Amaç tek bir soru: **ziyaretçi kanıt katmanını doğru okuyor mu?** Yani maketteki bir yapının ne kadarının bilindiğini,
ne kadarının tahmin edildiğini renk ve desenden anlayabiliyor mu? Bu test yazılımla yapılamaz; insanla yapılır.

Araştırma notu (16 §Kısaca 3): bu konuda yayımlanmış deneyler küçük (Panto 2021: 10 kişi). Az düzey ve alışılmış renk
sırası anlaşılıyor, birbirini tamamlayan renkler kafa karıştırıyor. Bizim beş düzeyimiz bu sınırda: test bunu sınar.

## Kimlerle

- **5–8 kişi.** Tarihçi olmaları gerekmez. Biri gözlüklü ya da renk körü olursa çok iyi olur (erkeklerde yaklaşık
  12'de 1).
- En az ikisi telefonda, en az ikisi bilgisayarda.
- Kimse önceden kanıt katmanını görmemiş olsun.

## Hazırlık (5 dakika)

1. `https://istanbul-kitapligi.vercel.app/tarih` sayfasını açın, **XI. bölüme** (1453 kuşatması) kaydırın.
2. Katılımcıya yalnız şunu söyleyin: *“Bu bir tarih belgeseli. Alttaki düğmelerden katman simgesi olan düğmeye
   basacaksınız.”* Başka açıklama yapmayın: lejantı kendisi okusun.
3. Saat tutun; her soru için en çok 1 dakika.

## Sorular

Katılımcı kanıt katmanını açtıktan sonra:

| # | Soru | Doğru cevap |
|---|------|-------------|
| 1 | Bu renkler ne anlatıyor sizce? | Neyin bilindiği, neyin tahmin olduğu (benzeri bir ifade yeter) |
| 2 | Ayasofya'nın ne kadarı biliniyor? | Çok: “ayakta” ya da “güçlü tahmin” (bugün duruyor, maket sadeleştirilmiş) |
| 3 | Mavi çizgili bir yapı gösterin. O yapı için ne söyleyebilirsiniz? | Kaynak var ama bulanık; tahmin edilmiş |
| 4 | Gri noktalı evler gerçekten orada mıydı? | Böyle evler vardı, tek tek bunlar değil (temsilî) |
| 5 | Mor kafesli yapı (Havariyun) için ne biliyoruz? | Yeri belli, biçimi bilinmiyor |
| 6 | Bir yapıya dokunun. Açılan kartta “neden böyle” sorusunun cevabını bulun. | Kartta iddialar ve kaynaklar okunur |
| 7 | **Şehirde gez** düğmesiyle (sayfanın sonunda) bir dönem seçin, katmanı açın. Hangi yapı en az biliniyor? | Mor ya da gri olanlardan biri |

Son olarak iki açık soru:

- *“Katman açıkken şehir size daha az mı güzel geldi, daha mı ilginç?”*
- *“Bir şey kafanızı karıştırdı mı?”*

## Kayıt

Her katılımcı için bir satır yeter (isim yazmayın):

| Kişi | Cihaz | Renk körü mü? | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Not |
|------|-------|---------------|---|---|---|---|---|---|---|-----|
| A | telefon | hayır | ✓ | ✓ | ✗ | ✓ | ✓ | ✓ | ✓ | “mavi su sandım” |

✓ doğru, ~ yarım, ✗ yanlış.

## Nasıl okunur

- **Başarılı:** kişilerin en az %80'i 1, 3, 4 ve 5'i doğru cevaplıyor.
- 3 ya da 5'te çok yanlış varsa sorun desen ya da renkte: lejantın açıklaması güçlendirilir (`lib/tarih3d/kanitKatmani.ts`,
  `KANIT_RENK` ve `EVIDENCE_HINT`). Renk değişirse `tests/unit/tarih3d-kanit.test.ts` renk körlüğü denetimini yeniden
  geçmeli.
- 4'te çok yanlış varsa “temsilî” sözcüğü anlaşılmıyor demektir: sözcük değiştirilebilir (karar kullanıcıda).
- Renk körü bir katılımcı 3–5'i desenden ayırt edemezse desen sıklığı ya da kalınlığı artırılır
  (`components/tarih3d/kanitBoya.ts`, `kanitDeseni`).

Sonuçları bu dosyanın altına ya da `docs/raporlar/tarih-3b-faz-14.md`'ye ekleyin; bir sonraki oturumda Claude
bulguları uygular.
