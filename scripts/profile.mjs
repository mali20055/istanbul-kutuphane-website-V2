// M0 — Canlı veri profili (SALT OKUNUR). DATA.md §2–3 tablolarını canlı veriyle yeniden üretir ve
// Temmuz 2026 yedeğiyle karşılaştırır.
//
// Okur:  Firestore `books` (tam), kök koleksiyon adları + sayıları (count()), Storage nesne listesi.
// Yazar: SADECE yerel dosyalar → docs/reference/veri-profili-canli.md, .data/reports/profile-<zaman>.json
// Firestore'a ve Storage'a HİÇBİR yazma yapmaz.
//
// Kullanım: npm run scripts:profile [-- --compare <yedek.json>] [-- --no-storage]
import fs from 'node:fs';
import path from 'node:path';
import { BUCKET, DATA_DIR, REPO_ROOT, bucket, ensureDir, listRootCollections, readCollection, timestampSlug } from './lib/firebase.mjs';
import { profileBooks } from './lib/profile-core.mjs';

const args = process.argv.slice(2);
const argVal = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const DEFAULT_COMPARE = 'C:\\Projects\\istanbul-kutuphane-V2\\scripts\\firestore-backup-2026-07-24T16-17-06-722Z.json';
const comparePath = argVal('--compare') ?? DEFAULT_COMPARE;
const withStorage = !args.includes('--no-storage');
const now = new Date();
const currentYear = now.getFullYear();

const nf = new Intl.NumberFormat('tr-TR');
const n = (x) => (typeof x === 'number' ? nf.format(x) : (x ?? '—'));
const pct = (a, b) => (b ? `%${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format((100 * a) / b)}` : '—');
const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const typesStr = (t) => Object.entries(t).filter(([k]) => k !== 'yok').map(([k, v]) => `${k} ${n(v)}`).join(', ') || '—';
const delta = (a, b) => {
  if (typeof a !== 'number' || typeof b !== 'number') return '';
  const d = a - b;
  return d === 0 ? '=' : d > 0 ? `+${n(d)}` : `−${n(-d)}`;
};

async function main() {
  console.log('Canlı veri okunuyor (salt okunur)…');
  const t0 = Date.now();
  const [books, collections] = await Promise.all([readCollection('books'), listRootCollections()]);
  console.log(`  books: ${Object.keys(books).length} belge (${Date.now() - t0} ms)`);
  console.log(`  kök koleksiyonlar: ${collections.map((c) => `${c.name}(${c.count})`).join(', ')}`);

  const live = profileBooks(books, { bucketName: BUCKET, currentYear });

  // --- Storage (salt okunur listeleme) ---
  let storage = null;
  if (withStorage) {
    console.log('Storage nesneleri listeleniyor…');
    const [files] = await bucket().getFiles({ autoPaginate: true });
    const existing = new Set(files.map((f) => f.name));
    const byFolder = new Map();
    for (const f of files) {
      const folder = f.name.includes('/') ? f.name.split('/')[0] + '/' : '(kök)';
      const cur = byFolder.get(folder) ?? { count: 0, bytes: 0 };
      cur.count += 1;
      cur.bytes += Number(f.metadata?.size ?? 0);
      byFolder.set(folder, cur);
    }
    const missing = live._imageObjects.filter((x) => !x.objectPath || !existing.has(x.objectPath));
    const failed = live._imageObjects.filter((x) => x.status === 'failed');
    const failedButExists = failed.filter((x) => x.objectPath && existing.has(x.objectPath));
    const missingNotFailed = missing.filter((x) => x.status !== 'failed');
    // Belge adına göre (kapak_gorselleri/<id>…) iki klasörde birden olanlar
    const stem = (name) => name.split('/').pop().replace(/\.[a-z0-9]+$/i, '');
    const inG = new Set(files.filter((f) => f.name.startsWith('kapak_gorselleri/')).map((f) => stem(f.name)));
    const inR = new Set(files.filter((f) => f.name.startsWith('kapak_resimleri/')).map((f) => stem(f.name)));
    const inBoth = [...inG].filter((s) => inR.has(s)).length;
    const referenced = new Set(live._imageObjects.map((x) => x.objectPath).filter(Boolean));
    const orphanCovers = files.filter((f) => /^kapak_(gorselleri|resimleri)\//.test(f.name) && !f.name.endsWith('/') && !referenced.has(f.name)).length;
    storage = {
      totalObjects: files.length,
      byFolder: Object.fromEntries([...byFolder.entries()].sort()),
      booksWithMissingObject: missing.length,
      missingSamples: missing.slice(0, 10).map(({ docId, title, objectPath, status }) => ({ docId, title, objectPath, status })),
      failedStatus: failed.length,
      failedButObjectExists: failedButExists.length,
      missingButNotMarkedFailed: missingNotFailed.length,
      stemsInBothFolders: inBoth,
      orphanCoverObjects: orphanCovers,
    };
    console.log(`  ${files.length} nesne, kapağı bulunamayan kitap: ${missing.length}`);
  }

  // --- Temmuz yedeği (aynı kodla) ---
  let july = null;
  let julyMeta = null;
  if (comparePath && fs.existsSync(comparePath)) {
    console.log(`Karşılaştırma yedeği okunuyor: ${comparePath}`);
    const raw = JSON.parse(fs.readFileSync(comparePath, 'utf8'));
    const data = raw.data ?? raw;
    julyMeta = {
      generatedAt: raw.generatedAt ?? null,
      collections: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, Object.keys(v ?? {}).length])),
    };
    july = profileBooks(data.books ?? {}, { bucketName: BUCKET, currentYear });
  } else {
    console.log('Karşılaştırma yedeği bulunamadı, sadece canlı profil üretilecek.');
  }

  // --- Çıktılar ---
  const report = { generatedAt: now.toISOString(), projectId: 'istanbulkutuphane', collections, live: strip(live), storage, july: july ? strip(july) : null, julyMeta };
  const reportPath = path.join(ensureDir(path.join(DATA_DIR, 'reports')), `profile-${timestampSlug(now)}.json`);
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

  const mdPath = path.join(REPO_ROOT, 'docs', 'reference', 'veri-profili-canli.md');
  fs.writeFileSync(mdPath, renderMarkdown({ live, july, julyMeta, collections, storage }));
  console.log(`\nRapor: ${path.relative(REPO_ROOT, reportPath)}\nBelge: ${path.relative(REPO_ROOT, mdPath)}`);
}

function strip(p) {
  const { _imageObjects, ...rest } = p;
  return rest;
}

function renderMarkdown({ live, july, julyMeta, collections, storage }) {
  const L = live;
  const J = july;
  const out = [];
  const p = (s = '') => out.push(s);
  const dateTR = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Istanbul' }).format(now);

  p('# Canlı veri profili');
  p();
  p(`> Üretildi: ${dateTR} (İstanbul saati) · \`scripts/profile.mjs\` (salt okunur, firebase-admin).`);
  p(`> Karşılaştırma: Temmuz yedeği \`${path.basename(comparePath)}\`${julyMeta?.generatedAt ? ` (${julyMeta.generatedAt})` : ''}, **aynı kodla** profillendi.`);
  p('> Bu dosya script tarafından üretilir; elle düzenleme yerine scripti yeniden çalıştır.');
  p();

  // Özet
  p('## 1. Temmuz yedeğine göre farklar (özet)');
  p();
  p('| Ölçü | Temmuz 2026 | Canlı | Fark |');
  p('|---|---|---|---|');
  p(`| Kitap sayısı | ${n(J?.count)} | ${n(L.count)} | ${delta(L.count, J?.count)} |`);
  p(`| \`id\` alanı eksik | ${n(J?.notes.id.missing)} | ${n(L.notes.id.missing)} | ${delta(L.notes.id.missing, J?.notes.id.missing)} |`);
  const allStatus = new Set([...Object.keys(L.notes.coverSyncStatus.values), ...Object.keys(J?.notes.coverSyncStatus.values ?? {})]);
  for (const s of allStatus) {
    const a = J?.notes.coverSyncStatus.values[s] ?? 0;
    const b = L.notes.coverSyncStatus.values[s] ?? 0;
    p(`| coverSyncStatus = \`${esc(s)}\` | ${n(a)} | ${n(b)} | ${delta(b, a)} |`);
  }
  const allFmt = new Set([...Object.keys(L.notes.imageUrl.formatByFolder), ...Object.keys(J?.notes.imageUrl.formatByFolder ?? {})]);
  for (const f of allFmt) {
    const a = J?.notes.imageUrl.formatByFolder[f] ?? 0;
    const b = L.notes.imageUrl.formatByFolder[f] ?? 0;
    p(`| Kapak URL: ${esc(f)} | ${n(a)} | ${n(b)} | ${delta(b, a)} |`);
  }
  for (const k of ['createdAt', 'updatedAt']) {
    const allT = new Set([...Object.keys(L.notes[k].types), ...Object.keys(J?.notes[k].types ?? {})]);
    for (const t of allT) {
      const a = J?.notes[k].types[t] ?? 0;
      const b = L.notes[k].types[t] ?? 0;
      p(`| \`${k}\` tipi: ${t} | ${n(a)} | ${n(b)} | ${delta(b, a)} |`);
    }
  }
  const colNames = new Set([...collections.map((c) => c.name), ...Object.keys(julyMeta?.collections ?? {})]);
  for (const c of colNames) {
    const a = julyMeta?.collections[c];
    const b = collections.find((x) => x.name === c)?.count;
    p(`| Koleksiyon \`${c}\` belge sayısı | ${n(a ?? 0)} | ${n(b ?? 0)} | ${delta(b ?? 0, a ?? 0)} |`);
  }
  p();
  const newFields = Object.entries(L.fields).filter(([, v]) => !v.known).map(([k]) => k);
  if (newFields.length) p(`**DATA.md §2'de olmayan alanlar (canlı):** ${newFields.map((f) => `\`${f}\` (${n(L.fields[f].present)})`).join(', ')}`);
  else p('**DATA.md §2\'de olmayan alan yok** (canlı veride bilinmeyen alan bulunmadı).');
  p();

  // Alan tablosu
  p('## 2. `books` alan tablosu (DATA.md §2, canlı)');
  p();
  p('"Dolu" = alan var, `null` değil, boş metin/boş dizi değil (0 sayısı dolu sayılır). Parantez içi: Temmuz.');
  p();
  p('| Alan | Tipler (canlı) | Var | Dolu | Not |');
  p('|---|---|---|---|---|');
  for (const [f, v] of Object.entries(L.fields)) {
    const jf = J?.fields[f];
    p(`| \`${f}\` | ${typesStr(v.types)} | ${n(v.present)} | ${n(v.filled)} (${n(jf?.filled ?? 0)}) | ${esc(fieldNote(f, L, J))} |`);
  }
  p();

  p('### Kimlik biçimleri (belge kimliği)');
  p();
  p('| Biçim | Canlı | Temmuz |');
  p('|---|---|---|');
  for (const k of new Set([...Object.keys(L.idFormats), ...Object.keys(J?.idFormats ?? {})])) p(`| ${k} | ${n(L.idFormats[k] ?? 0)} | ${n(J?.idFormats[k] ?? 0)} |`);
  if (L.otherIdSamples.length) p(`\n"Diğer" örnekleri: ${L.otherIdSamples.map((s) => `\`${s}\``).join(', ')}`);
  p();

  if (L.notes.year.future.length) {
    p(`### Yılı ${currentYear}'dan büyük kayıtlar (veri hatası adayları, M4)`);
    p();
    for (const x of L.notes.year.future) p(`- \`${x.docId}\` ${esc(x.title)}: **${x.year}**`);
    p();
  }

  // Storage
  if (storage) {
    p('## 3. Kapak dosyaları (Storage, canlı)');
    p();
    p(`Bucket \`${BUCKET}\`: toplam ${n(storage.totalObjects)} nesne.`);
    p();
    p('| Klasör | Nesne | Boyut |');
    p('|---|---|---|');
    for (const [k, v] of Object.entries(storage.byFolder)) p(`| \`${k}\` | ${n(v.count)} | ${n(Math.round(v.bytes / 1024 / 1024))} MB |`);
    p();
    p(`- \`imageUrl\`'nin gösterdiği nesne **bulunamayan** kitap: **${n(storage.booksWithMissingObject)}**`);
    p(`- \`coverSyncStatus = failed\`: ${n(storage.failedStatus)}; bunlardan nesnesi aslında var olan: ${n(storage.failedButObjectExists)}`);
    p(`- Nesnesi yok ama \`failed\` işaretli değil: ${n(storage.missingButNotMarkedFailed)}`);
    p(`- Aynı dosya adı iki klasörde birden (\`kapak_gorselleri/\` ve \`kapak_resimleri/\`): ${n(storage.stemsInBothFolders)}`);
    p(`- Hiçbir kitabın \`imageUrl\`'sinin göstermediği kapak nesnesi (yetim aday): ${n(storage.orphanCoverObjects)}`);
    if (storage.missingSamples.length) {
      p();
      p('Kapağı bulunamayan ilk 10 örnek:');
      p();
      for (const m of storage.missingSamples) p(`- \`${m.docId}\` ${esc(m.title)} → \`${m.objectPath ?? '(yol çözülemedi)'}\` (durum: ${m.status ?? '—'})`);
    }
    p();
  }

  // Arama profili
  const S = L.searchProfile;
  const JS = J?.searchProfile;
  p('## 4. Arama ve arayüzü etkileyen profil (DATA.md §3, canlı)');
  p();
  p('| Ölçü | Canlı | Temmuz | DATA.md\'de yazan |');
  p('|---|---|---|---|');
  const row = (label, key, doc) => p(`| ${label} | ${n(S[key])} | ${n(JS?.[key])} | ${doc} |`);
  row('Ad/yazar/yayınevinde "istanbul" ile başlayan kelime', 'istanbulWord', '1.617');
  row('Adda kesme işareti', 'apostropheInTitle', '731');
  row('Boşluksuz yapışık noktalama (M.ORHAN, KÜLTÜR,SANAT)', 'gluedPunctuation', '160');
  row('Şapkalı harf (Â Î Û)', 'circumflex', '140');
  row('Adda tek karakterli kelime', 'singleCharWordInTitle', '369');
  row('Adda Roma rakamı (ii–xxxix)', 'romanNumeralInTitle', '—');
  row('"İSTANBULUM" serisi', 'seriesIstanbulum', '56');
  row('Yıl 1990–2020 arası', 'years1990to2020', '1.761');
  p();
  p('**On yıl dağılımı (canlı):** ' + Object.entries(S.decades).map(([k, v]) => `${k} ${n(v)}`).join(' · '));
  p();
  p('**En kalabalık yayınevleri (trim + tek boşluk):**');
  p();
  for (const [k, v] of S.topPublishers) p(`- ${esc(k)} (${n(v)})`);
  p();
  p('**En kalabalık yazarlar:**');
  p();
  for (const [k, v] of S.topAuthors) p(`- ${esc(k)} (${n(v)})`);
  p();
  p('**En sık ebatlar:** ' + L.notes.size.top.map(([k, v]) => `${esc(k)} (${n(v)})`).join(' · '));
  p();

  // Temmuz'dan sonra eklenen içerik
  const ND = L.notes;
  p('## 5. Temmuz\'dan sonra eklenen içerik (belgelerde yok)');
  p();
  p(`- **Açıklamalar artık dolu.** Gerçek açıklaması olan kitap: ${n(ND.description.real)} / ${n(L.count)} ` +
    `(Temmuz: ${n(J?.notes.description.real)}). Ortalama ${n(ND.description.avgLength)} karakter, 200+ karakter ${n(ND.description.over200)}, ` +
    `Markdown italik (\`*…*\`) içeren ${n(ND.description.withMarkdown)}. Metinler ansiklopedik ve yapay zekâ üretimi görünümünde.`);
  p(`- **\`hasDescription\`** (boolean): ${Object.entries(ND.hasDescription.values).map(([k, v]) => `${k} ${n(v)}`).join(', ')}.`);
  p(`- **\`descriptionEmbedding\`** (Firestore VectorValue): ${Object.entries(ND.descriptionEmbedding.dims).map(([k, v]) => `${k} × ${n(v)}`).join(', ')}. ` +
    `Gerçek açıklaması olmayan ama vektörü olan: ${n(ND.descriptionEmbedding.withoutRealDescription)}.`);
  p(`- **\`categories\`** (dizi): ${n(L.fields.categories.filled)} kitapta dolu, ${n(ND.categories.distinct)} farklı değer. ` +
    'Değerler sabit bir konu listesinden (eski `lib/types.ts`\'deki 22 kategoriyle aynı adlar). Kitap başına sayı dağılımı: ' +
    Object.entries(ND.categories.perBook).map(([k, v]) => `${k}→${n(v)}`).join(', ') + '.');
  p();
  p('| Konu (`categories` değeri) | Kitap |');
  p('|---|---|');
  for (const [k, v] of ND.categories.top) p(`| ${esc(k)} | ${n(v)} |`);
  p();
  p(`- **\`category\`** (tekil): ${ND.category.top.map(([k, v]) => `"${esc(k)}" ${n(v)}`).join(', ') || '—'}.`);
  p(`- **\`isbn\`**: ${n(L.fields.isbn.filled)} kitapta dolu (${Object.entries(ND.isbn.lengths).map(([k, v]) => `${k} ${n(v)}`).join(', ')}).`);
  p(`- **\`location\`**: ${ND.location.values.map(([k, v]) => `"${esc(k)}" ×${v}`).join(', ') || 'boş'} (raf kimliği değil, serbest not).`);
  p();
  p('---');
  p();
  p('Notlar: tanımlar `scripts/lib/profile-core.mjs` içinde. DATA.md\'deki sayılar sohbette farklı bir betikle');
  p('hesaplanmıştı; "Temmuz" sütunu aynı yedeğin **bu kodla** yeniden hesaplanmış halidir. İkisi arasındaki');
  p('küçük farklar tanım farkıdır, veri değişikliği değildir. Asıl değişim "Temmuz → Canlı" sütunlarındadır.');
  p();
  return out.join('\n');
}

function fieldNote(f, L, J) {
  const N = L.notes;
  switch (f) {
    case 'id': return `${n(N.id.missing)} belgede eksik (Temmuz ${n(J?.notes.id.missing)}). Belge kimliğinden farklı: ${n(N.id.mismatch)}`;
    case 'title': return `${pct(N.title.allCaps, N.title.total)} BÜYÜK HARF. Baş/son boşluk ${n(N.title.edgeWhitespace)}, çift boşluk ${n(N.title.doubleSpace)}`;
    case 'author': return `${n(N.author.distinctRaw)} farklı ham değer (temizlenince ${n(N.author.distinctClean)}). KOLLEKTİF varyantları: ${Object.entries(N.author.kollektifVariants).map(([k, v]) => `${k} ${n(v)}`).join(', ') || '—'}. Çok yazarlı (, - & ve): ${n(N.author.multiAuthor)}`;
    case 'publisher': return `${n(N.publisher.distinctRaw)} farklı ham değer (temizlenince ${n(N.publisher.distinctClean)}). "YAYINEVİ BİLGİSİ YOK" ${n(N.publisher.noInfo)}`;
    case 'year': return `${N.year.min ?? '—'}–${N.year.max ?? '—'}. 0 olan ${n(N.year.zero)}. Gelecek yıl ${n(N.year.future.length)}${Object.keys(N.year.nonNumber).length ? `. Sayı olmayan: ${Object.entries(N.year.nonNumber).map(([k, v]) => `${k}×${v}`).join(', ')}` : ''}`;
    case 'pages': return `Sayı olmayan: ${Object.entries(N.pages.nonNumber).map(([k, v]) => `${k}×${v}`).join(', ') || 'yok'}. 0 olan ${n(N.pages.zero)}`;
    case 'size': return `En sık: ${N.size.top.slice(0, 3).map(([k, v]) => `${k} (${v})`).join(', ')}`;
    case 'price': case 'current_value': return `0 olan ${n(N[f].zero)}, negatif ${n(N[f].negative)}${Object.keys(N[f].nonNumber).length ? `, sayı olmayan ${JSON.stringify(N[f].nonNumber)}` : ''}`;
    case 'description': return `"AÇIKLAMA YOK" veya boş: ${n(N.description.emptyOrPlaceholder)}. Gerçek açıklama: ${n(N.description.real)} (Temmuz ${n(J?.notes.description.real)}), ortalama ${n(N.description.avgLength)} karakter, 200+ karakter ${n(N.description.over200)}`;
    case 'categories': return `${n(N.categories.distinct)} farklı değer (sabit konu listesi, §5)`;
    case 'category': return N.category.top.map(([k, v]) => `"${k}" ${n(v)}`).join(', ') || '—';
    case 'hasDescription': return Object.entries(N.hasDescription.values).map(([k, v]) => `${k} ${n(v)}`).join(', ') + ' · **DATA.md\'de yok**';
    case 'descriptionEmbedding': return `Firestore VectorValue: ${Object.entries(N.descriptionEmbedding.dims).map(([k, v]) => `${k} × ${n(v)}`).join(', ')} · **DATA.md'de yok**`;
    case 'location': return N.location.values.length ? `Değerler: ${N.location.values.map(([k, v]) => `"${k}" ×${v}`).join(', ')}` : '';
    case 'isbn': return Object.entries(N.isbn.lengths).map(([k, v]) => `${k} ${n(v)}`).join(', ');
    case 'imageUrl': return Object.entries(N.imageUrl.formats).map(([k, v]) => `${k} ${n(v)}`).join('; ');
    case 'coverSyncStatus': return Object.entries(N.coverSyncStatus.values).map(([k, v]) => `${k} ${n(v)}`).join(', ');
    case 'createdAt': case 'updatedAt': return N[f].min ? `Aralık ${N[f].min.slice(0, 10)} → ${N[f].max.slice(0, 10)}` : 'Hiçbirinde tarih yok';
    default: return L.fields[f].known ? '' : '**DATA.md\'de yok**';
  }
}

main().catch((err) => {
  console.error('Profil hata ile sonlandı:', err);
  process.exit(1);
});
