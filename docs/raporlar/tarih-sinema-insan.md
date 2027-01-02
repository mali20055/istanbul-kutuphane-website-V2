## Tarih sayfası: 41 sahnenin sinema hattı, yeni insanlar, yakın planlar ve uçuş

Tarih: 2 Oca 2027 · Kararlar: K-91, K-92, K-93

### 1. İstenen ve yapılan

Kullanıcının gönderdiği dört teknik listesinin karşılığı (41 sahnenin hepsinde, sahneye uyduğu yerde):

| Başlık | Yapılan |
|---|---|
| Yapılar | Silme, plaster, kemer taşı, pano, kabartmalı direkler geometriyle kuruldu; malzeme gerçek taş, sıva, ahşap ve metal dokusu taşır, yaşlanır, ıslanır, tozlanır |
| Doğa | Ağaç dallanarak büyür; yaprak ışığı geçirir; ot, çalı ve sarmaşık örneklenir, rüzgârda kımıldar; kaya ve toprak yakından ayrıntılı |
| Su ve hava | Dalga tayfından su, kırılma ve kıyı köpüğü; hacimli bulut, sis, ışık demeti; benzetimden alev ve duman; yağmur, toz, kıvılcım |
| Işık ve görüntü | Sahne başına pişmiş ışık; yumuşak gölge, köşe gölgesi, ekran yansıması, kareler arası birikim, alan derinliği, parlama, renk |
| İnsanlar | Aşağıda |
| Film dili | Belgesel buluttan inerek açılır; her sahnenin kendi saati, havası ve rengi var; anlatım sürerken 51 anda 155 yakın ve orta plan arkada oynar |

### 2. İnsanlar

- Eski figürlerin yerine parça parça kurulan kişiler geldi: baş, saç, giysi, başlık ve eşya ayrı. Aynı sahnede yüz, yaş, boy,
  ten ve kumaş rengi kişiden kişiye değişir.
- Hareketler gerçek insan kaydıdır (CMU, ACCAD, 100STYLE, Zenodo 6472155). Atıflar `public/tarih/sahne/insan/ATIF.json`'da
  ve künyede.
- Eller eşyayı kavrar: mızrak, kalkan, tepsi, fincan, kitap, kürek, çubuk, tokmak, gazete. Oturan oturduğu yere yerleşir.
- Giysiler dönemine göre dağılır: VI. yüzyıla sarık, 1555'e fes girmez. Dağılımı `scripts/sahneler/insan/kadro-yaz.mjs` yazar;
  elle ayarlar `kadro-ozel.json`'dadır.
- 1582 pehlivanları çıplak gövdeli ve deri kispetlidir; beden MakeHuman'dan (CC0) kuruldu (`insan/pehlivan.py`).
- Yüzler temsilîdir. Gerçek bir kişiyi andıran iki baş yeniden biçimlendi.

### 3. Gezinti

- “İçeri gir” sahneleri silinmedi; aynı yerin açıları birleşti ve her bölümün sonunda küçük resimli listede toplandı.
- “Uç” ile kamera havalanır, “Yere in” en yakın yürünür yere indirir, Esc her an çalışır. Yürünür alanlar genişledi.

### 4. Denetim

- 41 sahnenin ana kareleri ve 155 planın tamamı gözle bakıldı. Son turda 15 plan değişti, kaplumbağa düzeni, davulcular,
  trampetçiler, nakkareciler, rün kazıyan, gazete okuru, arabacılar ve pehlivanlar düzeltildi.
- Ağda en ağır sahne son saldırı: 23,5 MB. Sahne yalnız bölümüne yaklaşınca iner.
- Planların merceği kadrajdaki kişiyi izler, yürüyen kişi yerinde değilse plan atlanır (`kamera.ts`); yarışta iki plan arabayla
  birlikte gider (`Plan.izle`). `node scripts/sahneler/plan-dolu.mjs [sahne/an]` her planın kadrajının ne sıklıkta dolu olduğunu sayar.
- `typecheck` ve `lint` hatasız (44 uyarı, önceden gelen türden), üretim derlemesi geçti. `vitest`: 62 dosya, 790 test
  geçti; `tarih3d-yapilar`daki iki ağır testin süre sınırı 60 saniyeye çıkarıldı (bu makinede 12 saniye sürüyorlar).
- Derlenmiş sayfa 390 ve 1440 pikselde açıldı: yatay taşma, 44 pikselden küçük düğme, konsol ve ağ hatası yok; bölüm sonlarında
  42 giriş kartı var.

### 5. Bilinen eksikler

- **Gerçek ekran kartında ve gerçek telefonda ölçülmedi.** Bu makinede ekran kartı yok; akıcılık ancak gerçek cihazda görülür.
  Yavaş cihazda motor kendiliğinden daha hafif düzeye iner; çözünürlük 0,86'nın altına inmez (K-82).
- Galata Köprüsü ve hipodromun yüksekten bakışı en çok üçgen çizen iki görüntüdür.
- Uzakta duran on kadar çocuk ve hayvanlar (at, manda) eski modeldir.
- Süleymaniye'nin içinde iki işçinin çizmesi halıda yumuşak görünür; Nika kalabalığında yakın benzerler çıkabilir.
- Ücretli hizmet kullanılmadı.
