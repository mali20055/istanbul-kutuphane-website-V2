# İstanbul Kitaplığı — Belgeler

Bu klasör, İstanbul Kitaplığı web uygulamasının tek doğruluk kaynağıdır. Kod ile belge çelişirse önce
belgeye bakılır. Belge yanlışsa kullanıcıya sorulur, sonra belge düzeltilir.

## Çalışma düzeni

```
Kullanıcı ──(faz promptu)──▶ Claude Code ──(kod + rapor)──▶ Kullanıcı
    ▲                                                            │
    └────(sonraki prompt, düzeltmeler)◀── Claude (sohbet) ◀──(rapor)┘
```

1. Kullanıcı `ROADMAP.md`'deki faz promptunu Claude Code'a yapıştırır.
2. Claude Code işi yapar, faz sonunda **rapor formatında** (ROADMAP.md §Rapor formatı) rapor verir.
3. Kullanıcı raporu sohbetteki Claude'a iletir. Claude raporu inceler, gerekirse belgeleri günceller
   ve bir sonraki promptu (veya düzeltme promptunu) hazırlar.

Bu döngü, Claude Code'un oturum sıkıştırmasından (autocompact) etkilenmez: bütün kararlar dosyalarda.

## Okuma sırası (ilk oturum)

1. `../CLAUDE.md`: kurallar
2. `PRODUCT.md`: ne yapıyoruz
3. `DATA.md` + `FIREBASE.md`: gerçek veri ve güvenlik durumu
4. `ARCHITECTURE.md`: nasıl yapıyoruz
5. `DESIGN.md` + `MOTION.md`: nasıl görünüyor ve hissettiriyor
6. `SEARCH.md`, `ADD_BOOK.md`, `PWA.md`: kritik özelliklerin ayrıntısı
7. `ROADMAP.md`: sıradaki faz
8. `QUALITY.md`: bitti demeden önce
9. `DECISIONS.md`: kararlar ve açık sorular

## Dizin

| Dosya | Özet |
|---|---|
| `PRODUCT.md` | Amaç, kullanım anları, kapsam, rotalar, ekran ekran içerik ve kabul kriterleri |
| `DATA.md` | Firestore'daki gerçek şema, Temmuz 2026 yedeğinden veri profili, hedef şema, migrasyonlar |
| `FIREBASE.md` | Güvenlik denetimi bulguları, tek parolalı giriş tasarımı, kurallar, env, maliyet, Android'in emekliye ayrılması |
| `SEARCH.md` | Eski uygulamanın aramasının kitapları neden kaçırdığı (kanıtlı), yeni motor tasarımı, sorgu dili, filtre/sıralama, testler |
| `ADD_BOOK.md` | Ekleme/düzenleme formu, kapak hattı (sürükle-bırak, yapıştır, kamera, kırp, sıkıştır, yükle), mükerrer kontrolü |
| `DESIGN.md` | "Dersaadet Kitaplığı" tasarım dili, renk/tipografi/boşluk token'ları, bileşenler, duyarlı kurallar, kalite çıtası |
| `MOTION.md` | Hareket ilkeleri, kütüphaneler ve görev dağılımı, süre/eğri token'ları, 10 imza an, azaltılmış hareket |
| `ARCHITECTURE.md` | Yığın ve sürümler, klasör yapısı, veri katmanı, kimlik doğrulama, görseller, test, deploy |
| `PWA.md` | Manifest, ikonlar, Serwist, önbellek stratejisi, iOS ayrıntıları, güncelleme akışı |
| `ROADMAP.md` | 12 faz, her biri yapıştırılmaya hazır prompt + kabul kriterleri + rapor formatı |
| `QUALITY.md` | 10/10 puan kartı: 12 başlık, her biri için "1 nedir, 10 nedir" |
| `DECISIONS.md` | Karar günlüğü ve açık sorular |
| `reference/search-golden-queries.json` | Gerçek veriden çıkarılmış 22 arama testi |
| `reference/search-prototype.mjs` | Önerilen arama motorunun çalışan referans kodu (Node) |
| `reference/eski-site/*.png` | Başlangıç noktası: sitenin 5 Aralık 2026'daki hali |
