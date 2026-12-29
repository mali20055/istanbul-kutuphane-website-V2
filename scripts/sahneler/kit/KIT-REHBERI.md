# Üretim rehberi (ist3d)

Blender 5.3 Python modülü (`bpy`) ve Cycles ile çalışır. Kurulum: `python3 -m venv .venv && .venv/bin/pip install bpy pillow numpy scipy moderngl` ve `--hizli` için `apt-get install -y libegl1 libegl-mesa0`.
`istanbul-3d` ile `istanbul-donemler-referans` yan yana durmalı (dokular oradaki CC0 Poly Haven fotoğraflarından üretilir).

## Düzen

```
production/claude/
  DEVIR.md                       durum ve devir notu
  ortak/ist3d/                   kütüphane: model.py (geometri), dokular.py (malzeme), uretim.py (dışa aktarım, denetim, render)
  ortak/govdeler/<kimlik>.py     dönemler arası ortak gövde: kur(m, hal='1453')
  ortak/doku-cache/              üretilen dokular ve katalog.png (git'e girmez)
  <dönem>/_kit.py                döneme özgü ortak parçalar
  <dönem>/<kimlik>/build.py      model; yanında 3 GLB, rapor.json, README.md, onizleme/*.jpg
```
Kimlik ve klasör adı araştırma deposundakiyle aynıdır. Dosya adı `<dönem-no>-<kimlik>-<yakin|orta|uzak>.glb`.

## Bir modelin yolu

1. `yapi.md` ve varsa `YAKIN-PLAN.md` okunur; `gorseller/` içindeki 1–4 iyi görsele **bakılır**. Var/yok listesi, ölçü ve renkler oradan gelir.
2. `build.py` yazılır (örnek: `3-konstantinopolis-1453/galata-kulesi/build.py`).
3. `python build.py --hizli` → birkaç saniyede `taslak/hizli.jpg` (OpenGL, gölgeli; render kilidini beklemez) ve üç düzeyin üçgen sayısı. Düzeltme döngüsü burada döner. Gerekirse bir kez `--taslak` (Cycles, `taslak/hepsi.jpg`). Görsele bakılır, referansla karşılaştırılır, düzeltilir. İlk hâliyle bırakılmaz.
4. `python build.py` → üç GLB yeniden açılıp denetlenir: üçgen bütçesi, ters yüz, çakışan yüz, taban kotu, doku boyu. `GEÇTİ` olmalı.
5. `python build.py --onizle` → son render'ları **sıraya koyar ve hemen döner**; `bash production/claude/isci.sh bitir` sıradakileri çeker, sıra boşalınca çıkar ve `onizleme/` klasörünü kendisi commit eder. Beklemeden sıradaki modele geç; ara sıra çıkmış önizlemelerine bak, kusur görürsen düzelt.
6. `README.md` (kısa): ne, ölçü ve güven, tahmin edilen parçalar, üçgenler, eksik/Codex'e bırakılan parça.
7. `kaydet.sh "..." <klasör>` → commit + push.

Kabul ölçütü: sokaktan (göz hizası) ve üstten bakınca inandırıcı; büyük düz boş duvar, havada duran parça, delik, ters yüz, doku yönü
hatası (yan yatmış taş sırası, ters akan kiremit), çakışan yüz titremesi yok; dönemde olmayan ek yok; oran belgedeki gibi.

## Kütüphane kısa rehberi (ayrıntı model.py docstring'lerinde)

Eksen: X sağ, Y arka, Z yukarı; **ön cephe -Y**. Duvar dışarıdan bakınca soldan sağa (yukarıdan CCW). `m.lod` 0/1/2.

| İş | Çağrı |
|---|---|
| Yerel çerçeve | `with m.at(x,y,z,rot,s,ayna)`; `for i in m.around(n, r)`; düğüm: `with m.part('kubbe')` |
| Açıklık | `Op(u, v, w, h, tip, derin, dolgu, cerceve=(mat,en,çıkıntı), kemer=(...), denizlik=(...), kademe=n)`; `dolgu=None` açık geçit |
| Duvar | `m.duvar(p0,p1,z0,z1,mat,ops,kalin,tepe,arka)`, `m.cevre(xy,...,ops={kenar:[...]})`, `m.dilim(R,z0,z1,mat,ops,a0,a1,n)` eğri duvar (`M.aciu(R, derece)` → u), `m.panel(f,...)` her yüzey |
| Kütle | `m.box, m.kutu, m.pahli, m.prizma, m.loft, m.fill, m.torna (dönel), m.boru, m.tonoz` |
| Çatı | `m.besik, m.kirma, m.tekyon, m.piramit, m.kubbe(R,z,mat,yuk,kaburga,dilimli,a0,a1)` |
| Silme | `m.silme(xy,z,[(çıkıntı,dz)...],mat)`, `m.halka_silme(R,z,prof,mat)` |
| Sütun | `m.sutun(x,y,z,h,d,'dor|toskana|ion|korint|bizans|baklava|mukarnas|duz',mat,...)`; çok kopyada `m.korint_hafif=True` |
| Öbür | `m.kemer_dizisi, m.mazgal, m.mazgal_halka, m.konsollar, m.basamak, m.minare, m.alem, m.mahya_kiremit` |
| Çokgen | `daire(R,n)`, `cokgen(R,n)`, `dikd(x0,y0,x1,y1)`; eşit aralık `M.dizi(n, L, lambda u,i: Op(...))` |

Malzeme: katalog adı doğrudan (`'kesme-tas'`; tam liste `ortak/doku-cache/katalog.png` ve dokular.py sonundaki `tanim(...)` satırları). Renk/desen
değiştirmek için takma ad: `m.over = {'govde': ('siva', dict(renk='#C9A27A')), ...}`; özel anahtarlar `rough=`, `iki_yuz=True`. Modelde ≤ 10–12 malzeme.
Döşenen dokular metre ölçülüdür: `uv` verirken metre ver. Taş sırası yerden sayılır (v = z), köşelerde tutar.

Bilinmesi gerekenler
- Yüzler tek taraflı. Serbest duran duvarda `kalin` + `arka=True` kullan, korkuluk vb. için kutu.
- İki yüzü aynı düzleme koyma; en az 2 cm (uzak düzeyde 10 cm) ayır ya da birini kaldır.
- orta düzeyde pencereler kendiliğinden düz çıkartmaya döner, uzakta yalnız > 5 m² açıklık kalır. Bütçe tutmazsa `if m.lod == 0:` ile küçük parçayı at.
- Cycles render'ı tek sıradır ve 4 çekirdek ortaktır: tasarımda `--hizli` kullan, `--taslak` ve `--simdi`den kaçın.
- Aynı dönemde birden çok ajan çalışır: yalnız kendi klasörlerine yaz. Ortak parçalarını `_kit_<konu>.py` dosyana koy; başkasının kitini içe aktarabilir ama değiştiremezsin.
