# Araştırma durumu
Başlangıç: 2026-12-19 22:40 (UTC) · Son güncelleme: 2026-12-20 07:25

Prompt: `docs/tarih-3b/ARASTIRMA_PROMPTU.md`

## Belgeler
| No | Belge | Durum | Kaynak |
|---|---|---|---|
| 01 | mevcut-durum | ✅ | 12 iç + 3 dış kaynak, ölçümlü |
| 02 | dunyadaki-ornekler | ✅ + derinlik | 89 + 6 kaynak; 12 doğrulandı |
| 03 | kaynaklar-bizans | ✅ + derinlik | 78 + 16 kaynak; 14 doğrulandı, 2 düzeltme |
| 04 | kaynaklar-osmanli | ✅ + derinlik | 77 + 8 kaynak; 9 doğrulandı, 8 düzeltme notu |
| 05 | kaynaklar-cumhuriyet | ✅ | 46 kaynak, 4 deney (Overpass, GEM-15, EMODnet, paketleme) |
| 06 | web-3b-motorlari | ✅ + derinlik | 44 + 7 kaynak; r188 (dev) geçiş notu, WebGPU desteği düzeltildi |
| 07 | prosedurel-sehir | ✅ + derinlik | 51 + 12 kaynak; Allmaps 60 harita, METU JFA 2018 ölçüleri |
| 08 | simge-yapilar | ✅ | 60 kaynak; Sketchfab API taraması (728 model), parametrik kit deneyi |
| 09 | yapay-zeka-3b-uretim | ✅ | 52 kaynak (65 bağlantı), TripoSR gravür deneyi; fiyatlar arama özetinden |
| 10 | noral-gorsellestirme | ✅ | 52 kaynak, 3 deney (SPZ/SOG boyut, paket boyutu); Marble kapanışı doğrulandı |
| 11 | video-uretimi | ✅ | 48 kaynak, 5 deney (Blender bpy, EEVEE, AV1, kaydırma, derinlik pası) |
| 12 | canlilik | ✅ | 48 kaynak, 4 deney (VAT, boids, gemi, LOD) |
| 13 | sanat-yonu | ✅ | 52 dış + 5 iç kaynak; 5 stil deneyi (maket, gravür, minyatür, toon, düz), dönem ışığı, belirsizlik malzemesi, okunaklılık ölçümü |
| 14 | performans-teslim | ✅ | 49 dış + 6 iç kaynak; ev sayısı ve boyut deneyi (bizim), çözücü ölçümü; performans sözleşmesi |
| 15 | etkilesim-anlatim | ✅ | 44 kaynak, dönem geçişi deneyi; 17 bölüm dönüşüm tablosu, WCAG 2.2 listesi |
| 16 | tarihsel-dogruluk | ✅ | 39 kaynak; etiket şeması, paradata türü, renk denetimi; K-37 çelişkisi → A-35, A-36 |
| 17 | lisans-hukuk | ✅ | 50 dış + 8 iç kaynak; risk tablosu, repo/CDN/hiç sınıflaması, mevcut sitede 4 açık |
| 18 | araclar-matrisi | ✅ | sentez 01–19; 10 tablo, A/B/C araç setleri |
| 19 | yeni-kesifler | ✅ | 62 kaynak, 36 keşif; Pervititch renk deneyi; adaylar doğrulandı (arXiv, repo, npm) |
| 20 | riskler-sorular | ✅ | iç kaynaklar 01–19; T1–T12, H1–H7, L1–L10, M1–M5; kararlar S1–S12 |
| 00 | OZET | ✅ | 10 bulgu, yol, kararlar |
| — | PLAN-TASLAGI | ✅ | 20 faz (A 1–15, B 16–18, C 19–20), pilot 1453; 13, 19 ve derinlik turu işlendi |
| — | PLANLAMA-PROMPTU | ✅ ilk sürüm | yalnız Faz 1, karar listesi S1–S12 |

## Şu an ne yapıyorum
**Bitti** (20 Ara 07:25 UTC; toplam ~8 saat 45 dk). 20 belge + plan taslağı + planlama promptu; tur 1 belgeleri (02, 03, 04, 06, 07) derinlik turundan geçti. Sabah: kullanıcı kararları (S1–S12) ve `PLANLAMA-PROMPTU.md`.

## Ham notlar
- Mevcut /tarih ölçümü (yerel üretim sunucusu, 19 Ara): 1440 px yük 1,34 MB, kaydırmayla 7,5 MB (video 3,6 MB, görsel 2,4 MB), ort. ~39 fps, p95 50 ms; 390 px (4× CPU yavaşlatma) yük 1,23 MB, 5,7 MB, ~49 fps, p95 33 ms; LCP ~0,3 s; konsol hatası yok.
- Harita canlı 3B değil: CSS dönüşümlü raster altlık + SVG çizgiler; three.js yalnız ön-render videolarda (scripts/tarih/video).

## Denemeler
