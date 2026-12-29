# Sahne yazarı rehberi

Belgeselin (`/tarih`) canlı sahneleri burada üretilir. Bir sahne = bir **tarif** (`sahneler/<id>.mjs`). Tarif derlenir, Blender'da ışığı pişer,
tarayıcı için paketlenir (`public/tarih/sahne/<id>/`). Sayfa sahneyi poster → canlı geçişiyle gösterir; ziyaretçi “İçeri gir” deyince içinde yürür.

**Örnekler (önce bunları oku):** `sahneler/pers-koprusu.mjs` (dış mekân, deniz, ordu, kayık) ve `sahneler/yerebatan.mjs` (iç mekân, kandil, su, yeni model).
**Modeller:** `KATALOG.md` (3000+ satır; `grep` ile ara, adı uydurma). **Yeni mimari model:** `modeller/<ad>/build.py` (örnek `modeller/yerebatan/build.py`), kit `kit/KIT-REHBERI.md`, `kit/ist3d/model.py`.

## Sınırlar (kesin)
- Yalnız `/home/user/tarih-sahneler` içinde yaz; `/home/user/istanbul-*` depoları salt okunur. Push, deploy, canlı siteye istek yok. Ücretli hizmet yok (Tripo, Canva üretimi yok).
- Yalnız **kendi** dosyalarına yaz: `sahneler/<id>.mjs`, `modeller/<senin-modelin>/`, gerekirse `components/tarih/sahne/ozel/<id>.ts` (+ `ozel/index.ts`'e bir satır). Motoru, hattı, başkasının tarifini değiştirme; bir hata bulursan raporunda yaz (küçük ve kesin hatayı düzeltebilirsin, raporda söyle).
- Dosya silmek için `rm` kullanma (izin denetimine takılır); kullanılmayanı bırak ya da `mv` ile `.ara/cop/` altına koy.
- Makine ortak (4 çekirdek): komutlar ~1 dakikada bitsin. Uzun pişirmeyi arka planda başlat: `(./yap.sh <id> > .ara/<id>.log 2>&1 &)`, sonra günlüğü oku. Aynı anda en çok iki Blender çalışır, sıra beklemek olağandır. Yalnız kendi başlattığın süreci durdur.

## Eksen ve ölçü
X sağ (doğu), Y yukarı, **−Z kuzey** (+Z güney). Metre. Açı derece. Modelin önü +Z'ye bakar; `r: 90` onu +X'e, `180` −Z'ye, `-90` −X'e çevirir. Yükseklik (`y`) verilmezse öğe zemine oturur; `dy` zeminden kayma.
Güneş `gunes: {az, yuk}`: az pusula yönü (0 kuzey, 90 doğu, 180 güney), yuk ufuktan derece.

## Çalışma döngüsü
```
node derle.mjs <id>                     # tarif denetimi (saniye): ad, yer, düzey, kaynak hatalarını söyler
./yap.sh <id> --boy 1024 --ornek 6      # hızlı pişirme (~1 dk)
node cek.mjs <id> [an ...]              # belgesel kareleri → .ara/kare/<id>-<an>.jpg (Read ile BAK)
node cek.mjs <id> <an> --kam "x,y,z>bx,by,bz@açı"    # serbest kamera (yerleşim denetimi)
node cek.mjs <id> <an> --gez x,z,yön    # içinden göz hizası kare
./yap.sh <id> --kursuz                  # yalnız kişi, eşya, çekim, bilgi, hava değiştiyse (ışık kalır)
./yap.sh <id>                           # son kalite (2048 / iç mekânda 28 örnek); arka planda
node cek.mjs <id> --poster              # belgesel posterleri (son adım; zorunlu)
./model.sh <klasör> --hizli [ad]        # yeni modelin taslağı → modeller/<klasör>/taslak/<ad>.jpg
./model.sh <klasör> [ad]                # GLB'ler
```
`cek.mjs` çıktısındaki sayılar: çizim çağrısı ≤ 250, üçgen ≤ 1,2 milyon (yakın karede), konsolda hata yok. Paket ≤ 26 MB (yap.sh sonunda yazar).

## Kalite ölçütü (kabul)
Kareye bakınca “oyun motoruyla çekilmiş film karesi” demeli. Kontrol et ve düzelt; ilk hâliyle bırakma (en az 3 tur kare):
1. **Kadraj:** Belgeselde metin solda durur, konu **karenin sağ-orta kısmına** kayar (motor kendisi kaydırır; `--poster` da öyle çeker). Olayı anlatan şey yakın ve büyük olsun; ön planda bir şey (kişi, taş, halat), ortada olay, arkada derinlik. Boş gök/boş zemin karenin yarısını kaplamasın. Kamera göz hizasına yakın (1,6–6 m) olsun, haritaya bakar gibi yüksekten değil.
2. **Canlılık:** insanlar bir iş yapar (yürür, taşır, vurur, seyreder), bir yöne bakar; boşlukta dizilmiş kukla yok, birbirine girmiş kişi yok, havada duran ayak yok. En az iki kişi türü karışımı, renk çeşidi. Duman, toz, bayrak, kuş, su, ateşten uygun olanlar.
3. **Işık:** `pozlama`yı kareye bakarak ayarla (dış ~0,6; iç ~1–1,8). Beyaz patlama, zifiri karanlık yok. Gölge yönü anlatılan saatle uyumlu.
4. **Oturma:** hiçbir şey havada durmaz, yere gömülmez, birbirinin içinden geçmez. Duvarların arkası/açık ucu görünmez (kamera ve yürünür alan içinden).
5. **Dönem:** o yılda olmayan yapı, giysi, eşya yok. Aynı döneme ait model yoksa en yakınını seç ve `temsili` listesine yaz.
6. **Yürüyüş:** `gez.baslangic` açık bir yerde; oradan bakınca olay görünür. `--gez` ile en az üç noktadan bak. Alan 40–120 m; sınırı duvar, kalabalık, su ya da yamaçla doğal biter.

## Doğruluk
Bilgi uydurma. Kart metinleri kaynağa dayanır; sahnede bilinmeyen her şey `belge.temsili`de yazar. `duzey`: `belgeli` | `tahmin` (kaynağa dayalı) | `temsili`.
Bilgi noktası metni 1–3 cümle, doğal Türkçe, kitap dili değil; “şahit olun, büyüleyici” gibi süs yok. Tırnak ve kesme için ’ “ ” kullan. Uzun tire (—) kullanma.

## Tarif alanları
```js
export default {
  id, ad: 'Sahnenin adı', tarih: 'MÖ 513',
  odak: [x, z], yaricap: 60,            // ışık haritasında ayrıntının toplandığı yer
  yakinMenzil: 60, ortaMenzil: 190,     // yapı modelinin düzeyi (yakin/orta/uzak) odağa uzaklığa göre; `lod:` ile elle
  gok: { hdr: 'gunduz|sabah|yaz|acik|ogleden|aksam|gunbatimi|safak|gundogumu|kapali|gri|sisli|gece',
         gunes: { az, yuk, guc: 4–12, renk }, siddet: 1, pozlama: 0.62, ic: false,   // ic:true → iç mekân (güneş de pişer)
         titresim: 0.05,                 // kandil ışığı titremesi
         sis: { renk, uzak: 1500, tavan: 260 } },
  zemin: { kare: [x0, z0, x1, z1], adim: 1, uzak: 800, buyume: 1.2, h: (x, z) => y, kat: [en çok 4 doku], olcek: [m], agirlik: (x, z, y) => [w0..w3] },
     // dokular: toprak kuru-toprak kum kiyi ot cayir orman kaya kiyi-kaya tarla camur cakil moloz yamac arnavut parke desenli-parke kare-tas tas-yol mermer duz-mermer tahta tugla
  deniz: { y: 0, dalga: 0.22, yon, renk, sig, berrak, yansima: true (küçük kapalı suda gerçek yansıma), kopuk, boyut },
  yapilar: (h) => [{ m, x, z, y?, r?, s?, sx?, sy?, sz?, lod?, modul?, gecilir? }],   // ışık pişen katı yapılar. 6+ aynı model kendiliğinden modül olur (tek ışıkla çoğalır); iç mekânda modul:false
  esya: (h) => [{ m, x, z, r, s, boy? }],     // küçük eşya, 3–200 tane
  agac: (h) => [...], cim: () => [{ x, z, s, t: 0–3 }],
  hareketli: [{ m, ad, x, y, z, yol: [[x, z, y]...], hiz, dongu: 'sar|gitgel|dur', bas, yuz: 1 (suda yalpalar), kurek: { en, sn, aci, kalk } }],
  aksesuar: { ad: { sekil: 'mizrak|uzun-mizrak|kisa-mizrak|mesale|mum|kandil|fener|sancak|flama|hac|ikona|kilic|pala|balta|cekic|kazma|kurek|sopa|asa|yay|kalkan|uzun-kalkan|borek|kavuk|fes|migfer|tepeli-migfer|tac|hasir|sepet|kova|tepsi|fincan|kitap|ferman|mala|firca|taskiri|cuval|tufek|semsiye|baston', kemik: 'elSag|elSol|bas|sirt', renk, olcek } },
  kalabalik: (h) => [{ ad, kim: ['1-kole', ...] | '!1-kisi-oturan' | '%4/figur/biletci', n, yol: [[x, z, y?]...] | yerler: [[x, z, yön, y?]...] | alan: [x0, z0, x1, z1],
       yap: 'dur|is|alkis|cek|vur|kurek|nisan|dua|dovus|dus|egil|tut', hiz, sira, yay, aralik, dongu, aksesuar: [...], oran, renk, tohum, klipler }],
       // kim adında @ yazılmaz: '@2-memur' → '2-memur'. Katalogda `iskelet` yazanlar hareket eder; `iskelet(oturur)` oturur. [C] notlu modellerden kaçın.
  isikler: [{ yer: [x, y, z], guc: W, renk, r }],   // pişen lambalar (iç mekân, gece). Kandil ~20–60 W, mum 8–15 W; yanına hava: ates + halka koy
  hava: [{ tur: 'duman', yerler, n, boyut: [baş, son], omur, hiz, yogun, koz, renk, ruzgar }, { tur: 'ates', yerler, boy }, { tur: 'isin', yerler, yon, boyut: [en, boy], uzun, renk, parlak },
         { tur: 'toz', kutu: [x0, y0, z0, x1, y1, z1], n }, { tur: 'bayrak', yerler, boyut, renkler: [a, b], desen: 'duz|hac|ay|serit|kartal', aci }, { tur: 'kus', yer, r, n, boy },
         { tur: 'ok', nereden: [x, y, z, yayılma], nereye: [...], n, kavis, omur, ara, kure (taş/gülle), parlak }, { tur: 'yagmur', kar }, { tur: 'halka', yerler, boy, renk, parlak }],
  bilgi: [{ baslik, metin, yer: [x, y, z] | [x, z], duzey, kaynak: [{ ad, url? }], menzil: 14 }],     // 3–6 nokta, yürünür yerden görünen
  gez: { baslangic: [x, z, yön, y?], alan: [x0, z0, x1, z1], adim: 0.25, tavan: 4.5 (iç mekânda tavanın altı), yasak: [[çokgen]], goz: 1.66, hiz: 1.55 },
  pisir: { boy: 2048, ornek: 12, zeminYogun: 0.8 },
  cekim: { '<an>': { yol: [geliş, varış, ağır gezinti...] /* {p: göz, b: bakılan, a: dikey açı 34–55} */, sure: 34, gelis: 6, dar: [dikey telefon için duraklar], olay } },
  ses: { ruzgar, deniz, dalga, kalabalik, tezahurat, ates, kus, marti, at, davul, cekic, kurek, damla, can, zil, kilic, yagmur, makine, ilahi, yanki },   // 0..1
  belge: { ozet, duzey, kaynaklar: [{ ad, url? }], temsili: [...] },
  ozel: '<id>',                          // olay betiği varsa
};
```
Yardımcılar (`ortak.mjs`): `rastgele(tohum)` (`.ara(a,b)`, `.sec(dizi)`, `.tam(a,b)`), `fbm`, `yumusak(x,a,b)`, `kar(a,b,t)`, `dizi(n,f)`, `serp({alan,n,ara,tohum,uygun})`, `cizgide(yol,aralik)`, `cizgiye(x,z,yol)`, `icinde(x,z,çokgen)`, `arazi(enlem, boylam, aci)` (gerçek yükselti, 1453 kıyısı; bugünkü ölçüde sahne kurarken).

### Model adları
`'3/kara-surlari/dilim'` yapı (1 = MÖ 340, 2 = 330, 3 = 1453, 4 = 1890, 0 = ortak) · `'@1-okuz-arabasi'` eşya/figür · `'%4/figur/biletci'` kent parçaları · `'!1-kisi-oturan'` · `'~sketchfab-652a637d'` lisanslı arşiv modeli (atıfı kendiliğinden eklenir; büyükse üçgenine bak) · `'#yerebatan/goz-a'` bu işte yapılan model.
Figürlerin küçük resimleri: `/tmp/claude-0/s/969133187272/scratchpad/dizin/*.jpg` (Read ile bak; kimin neye benzediğini tahmin etme).

### Olay betiği (`components/tarih/sahne/ozel/<id>.ts`)
Zamanla değişen olay (gülle, çöküş, yükselen taht) için: `export default (s: SahneOrnek) => ({ kur, an(an), kare(dt, t), birak })`. `ozel/index.ts` içindeki `OZEL` nesnesine `'<id>': () => import('./<id>')` ekle, tarife `ozel: '<id>'` yaz.
Erişim: `s.hareketli.get('ad')![i].kok` (konum/dönüş/`visible`, `hizCarpan`), `s.kisi!.gruplar.get('ad')` (`yap('dus', { dagit: 2 })`, `goster(false)`, `yolla([...])`), `s.hava!.ogeler.find(o => o.ad === 'x')!.guc(0..1)`, `s.sarsinti = 0.6`, `s.ses?.patla(1)`, `s.t`, `s.kok.add(...)`. Döngüsel kur (ör. 24 sn'de bir), bellekte yer ayırma (kare içinde `new` yok), `birak`'ta oluşturduğunu bırak. TypeScript strict.

### İç mekân
`gok.ic: true`, kapalı kabuk (tavan, dört duvar, zemin) gerekir; ışık pencere/kapıdan güneşle ve `isikler` ile gelir. Işık tamamen pişer, bu yüzden aydınlık bölgeyi `isikler`le kur, `sis` koyu ve kısa (100–150 m). Tek göz tekrarlıysa `modul: false`.
