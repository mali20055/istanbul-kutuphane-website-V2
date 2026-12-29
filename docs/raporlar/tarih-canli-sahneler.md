## Tarih sayfası: canlı sahneler

Tarih: 29 Ara 2026 · Kararlar: K-83, K-84 · Dal: `tarih-sahneler` (yalnız yerel; siteye yüklenmedi)

### 1. Özet

Belgeselin arkasında artık bütün şehrin maketi değil, anlatılan olayın kendi yeri var. Her yer ayrı kuruldu, ışığı
önceden hesaplandı. “İçeri gir” düğmesiyle sahnenin içinde yürünüyor. Serbest gezinti sayfası `/gez` kalktı.

(SAHNE LİSTESİ)

### 2. Nasıl çalışıyor

- **Tek tuval.** Sayfada bir tek WebGL bağlamı var (`components/tarih/sahne/motor.ts`). Bölüm geçişinde yeni bağlam,
  yeni gölgelendirici ya da maket kurulmaz. Sıradaki sahne okunurken arkada parça parça hazırlanır.
- **Önce resim, sonra canlısı.** Her çekimin kendi karesinden alınmış geniş ve dar posteri var. Poster hemen görünür,
  sahne hazır olunca üstüne açılır. Hazır değilse kimse beklemez.
- **Bellek.** En çok üç sahne açık kalır (önceki, şimdiki, sonraki).
- **Yedek.** WebGL yoksa, veri tasarrufu açıksa ya da hareket azaltılmışsa poster kalır; metin ve kaynaklar aynıdır.
- **Üretim hattı.** `scripts/sahneler/` (kullanımı `REHBER.md`): sahne tarifi (`sahneler/<id>.mjs`) → Blender'da
  dolaylı ışık → sıkıştırma → `public/tarih/sahne/<id>`. Model, doku ve kişiler ortak havuzda tutulur.

### 3. Ölçümler

(ÖLÇÜM)

### 4. Kanıt ve uydurma sınırı

Her sahnenin künyesinde kanıt düzeyi (belgeli, kaynağa dayalı tahmin, temsilî), kaynaklar ve neyin temsilî olduğu
yazılıdır; hepsi `/tarih/nasil-yapildi` sayfasında toplanır. Olayın dönem resmi, fotoğrafı ya da buluntusu varsa
kartta canlandırmanın yanında durur. İnsan figürleri ve bazı eşyalar `istanbul-3d` deposundaki kendi model
kitaplığımızdandır (yapay zekâ destekli modelleme); hiçbiri belge olarak sunulmaz.

### 5. Haritada kalan anlar

Yolu, sınırı ya da bütün şehri anlatan anlar 2B haritada kaldı (Megaralıların gelişi, surların genişlemesi, kuşatma
yönleri, işgal bölgeleri, köprüler, kapanış haritası). Bunların arkasında 3B maket artık yok.

### 6. Kabul ve eksikler

(KABUL)
