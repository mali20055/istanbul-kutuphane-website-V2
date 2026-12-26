# İstanbul Arşivi • Dört Zaman

Bu, dağıtım izni belli olmayan modellerin çıkarıldığı kamu derlemesidir. Aşağıdaki kaynaklar aynı lisansa sahip değildir.

- Araştırma, tarihler, anıt dosyaları ve görsel yön için istanbul-donemler-referans kullanıldı. Ana belgeler `KARARLAR.md` ve `donemler/` dizinindedir. `gorsel-reeferanslar/` altındaki Flow kareleri yalnızca görsel karşılaştırmaya yardım etti. Paketteki kareler gerçek 3B çalışmanın görüntüleridir.
- Mimari, ağaç, gemi ve tarihî çevre modelleri istanbul-3d model kataloğundan geliyor. Yapıya özel kaynaklar, varsayımlar ve ölçü güveni ilgili modelin README ve rapor dosyalarında yer alır.
- Eşyalar ve ek modeller istanbul-3d üretim klasöründeki önceki Blender çalışmalarındandır. İnsan figürleri bu derleme için koddan üretildi. Tripo üretimi model yoktur.
- Meshoptimizer 0.22, Arseny Kapoulkine, MIT. MESHOPT-LICENSE.txt dosyasına bakın.
- Three.js r180, MIT. Tam metin THREE-LICENSE.txt dosyasındadır.
- [Poly Haven](https://polyhaven.com/license) CC0. Ortam ışığı için kloofendal_48d_partly_cloudy_puresky, evening_road_01_puresky ve wasteland_clouds_puresky gökyüzleri kullanıldı. Malzemeler white_plaster_02, weathered_planks, white_sandstone_blocks_02, old_stone_wall, church_bricks_02, clay_roof_tiles, marble_01, cobblestone_floor_08, dirt, sparse_grass, coast_sand_01, pine_bark, dry_ground_01 ve dry_ground_rocks. Kaynak sayfasına erişmek için https://polyhaven.com/a/ adresinin sonuna ilgili adı ekleyin.

## Tarihsel sınırlar

MÖ 340 liman ve konut dokusu ile gemi barınakları için çağdaş Yunan örneklerinden yararlanılmıştır. 330 Forumu, kemerleri ve revakları için birden fazla olası rekonstrüksiyon vardır. 1453, 28 Mayıs akşamını gösterir. Ayasofya'nın çevresinde kaybolmuş yapıların konumu ile Hipodrom'un kullanımı yorumlanmıştır. 1890'da Karaköy, Galata, Eminönü ve Sirkeci arasındaki mesafeler ve görüş hatları sadeleştirilmiştir. Modeller coğrafi ölçme veya arkeolojik kanıt amacıyla kullanılmamalıdır.

Poly Haven malzemelerinin 1K OpenGL normal ve pürüzlülük haritaları da kullanılır. İndirme şablonu `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{ad}/{ad}_{nor_gl veya rough}_1k.jpg`.

## Yarımada önizlemesi

Arazi paketinde her dönemin kaynak ve belirsizlik kayıtları `peninsula/<sıra>/kaynaklar.json`, kullanılan özel Git sürümü ise `surum.txt` dosyasındadır. Yükseklik ve deniz tabanı verilerinde Google GEM-15 DTM ve EMODnet [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) kaynaklarından yararlanıldı. Dönem kıyıları yorumlandı, yükseklikler yeniden örneklendi ve yürüyüş için bölgelere ayrıldı. Uzak çevre güncel topoğrafyanın sadeleştirilmiş biçimidir. Model dokuları çevrimdışı kullanım için yeniden boyutlandırıldı. Bu paket, kaynaklardaki arkeolojik kesinlik düzeylerini değiştirmez.

Yol ve konum verileri için © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Dönemsel yeniden yorumlama, örnekleme ve düzenleme yapıldı. Dış yayından önce türetilmiş veritabanı kapsamı, atıf görünürlüğü ve paylaşım yükümlülükleri incelenmelidir.

Arazi atıfları

- GEM-15 DTM — This dataset is produced by Google. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- EMODnet Bathymetry Consortium. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- © OpenStreetMap katkıda bulunanlar. [ODbL 1.0](https://www.openstreetmap.org/copyright). Yol izlerinin ve bazı yapı konumlarının dönem yorumlarında kullanıldı.
- Sémhur / Wikimedia Commons. Bizans yol ve sur haritaları araştırma deposundaki dönem katmanları üzerinden uyarlandı. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

### Dört dönem

Arazi, yerleşim, yol ağı ve mimari modelleri için kaynak kayıt `d93cea06feeddc191212227a65acffce84740db0` (istanbul-3d, production/world-data ve production/claude). Döneme özgü dayanaklar bu paketteki `peninsula/1/kaynaklar.json` ile `peninsula/4/kaynaklar.json` arasındaki dört dosyada yer alır. 1453 duba köprüsünün yeri yaklaşık. Kapalıçarşı içinde Cevahir ve Sandal bedestenleri gezilebilir. Uzak konut çatıları yerleşimden türetilmiş yaklaşık siluetlerdir.

Sıkıştırılmış doku okuyucusu Basis Universal, Three.js r180 ile gelen dağıtım. Apache 2.0 lisansı `v8/BASIS-LICENSE.txt` içinde. Altı ışık alanı bu kaynak kaydındaki üçgenlerden Intel Embree ile hesaplandı. Paket Embree çalıştırmaz.
