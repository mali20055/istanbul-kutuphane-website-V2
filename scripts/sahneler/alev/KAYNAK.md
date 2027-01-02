# Alev kareleri: kaynak ve yöntem

Dışarıdan alınmış görüntü, video ya da model yoktur; her kare bu klasördeki benzetimden çıkar (kendi yapımımız, lisans kaydı gerekmez).

- `alev.cpp`: yakıt–hava karışımını üç boyutta taşıyan küçük bir yanma benzetimi. Alev, karışımın tam yandığı ince yüzeydir
  (S. P. Burke, T. E. W. Schumann, “Diffusion Flames”, *Industrial & Engineering Chemistry* 20, 1928). Hız alanı: MacCormack taşıma
  (A. Selle vd., “An Unconditionally Stable MacCormack Method”, *J. Sci. Comput.* 35, 2008), girdap güçlendirme
  (R. Fedkiw, J. Stam, H. W. Jensen, “Visual Simulation of Smoke”, SIGGRAPH 2001), çok ızgaralı basınç çözümü. Yöntemler yayımlanmış
  makalelerden, kod baştan yazıldı.
- `atlas.mjs`: kareleri 8×8 dokuya dizer; ışıma, örtme ve bir karelik taşınma ayrı saklanır. Çıktı `public/tarih/sahne/hava/alev-*.webp`.
- `uret.sh <geçici klasör>`: üç türü baştan üretir (4 çekirdekte yarım saatten az).

| Tür | Kullanım | Benzetimin ölçüsü | Dosya |
|---|---|---|---|
| `buyuk` | odun yığını, yangın (`boy` > 0,8 m) | 1,16 m çaplı, parça parça yanan taban | 189 KB |
| `mesale` | meşale, ocak, sarkan bez (0,14–0,8 m) | 0,38 m çaplı taban | 112 KB |
| `su` | su yüzünde yanan sıvı | 2,3 m çaplı, zayıf ve dağınık taban | ~100 KB |

Renk dokuda yoktur: gölgelendirici, ışımadan kurum alevinin 1000–1900 K rengini verir (`ates.ts`, `KOR`).
