// Veri profili: saf fonksiyonlar. Girdi: { [docId]: data } (serializeValue biçiminde; Timestamp →
// { __type: 'timestamp', value }). Hem canlı veride hem eski yedek dosyalarında aynı kodla çalışır,
// böylece karşılaştırma elma-elma olur.

export const KNOWN_FIELDS = [
  'id', 'title', 'author', 'publisher', 'year', 'pages', 'size', 'price', 'current_value',
  'description', 'imageUrl', 'coverSyncStatus', 'createdAt', 'updatedAt', 'isbn', 'location',
  'category', 'categories',
];

const FOLD_MAP = { 'İ': 'i', 'I': 'i', 'ı': 'i', 'Ğ': 'g', 'ğ': 'g', 'Ş': 's', 'ş': 's', 'Ç': 'c', 'ç': 'c', 'Ö': 'o', 'ö': 'o', 'Ü': 'u', 'ü': 'u', 'Â': 'a', 'â': 'a', 'Î': 'i', 'î': 'i', 'Û': 'u', 'û': 'u' };

/** SEARCH.md §4.1 ile aynı katlama. */
export function fold(s) {
  let out = '';
  for (const ch of String(s ?? '')) out += FOLD_MAP[ch] ?? ch;
  return out.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

const words = (s) => fold(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const clean = (s) => String(s ?? '').trim().replace(/\s+/g, ' ');
const upperTR = (s) => String(s).toLocaleUpperCase('tr-TR');

/** Değerin "gerçek" tipi: yok | null | string | int | float | boolean | timestamp | array | object */
export function typeOf(obj, key) {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) return 'yok';
  const v = obj[key];
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'float';
  if (typeof v === 'object') return v.__type ?? 'object';
  return typeof v;
}

/** Dolu: var, null değil, boş string değil (trim), boş dizi değil. 0 sayısı doludur (ayrıca sayılır). */
export function isFilled(obj, key) {
  const t = typeOf(obj, key);
  if (t === 'yok' || t === 'null') return false;
  const v = obj[key];
  if (t === 'string') return v.trim() !== '';
  if (t === 'array') return v.length > 0;
  return true;
}

function countBy(items, keyFn) {
  const m = new Map();
  for (const it of items) {
    const k = keyFn(it);
    if (k === undefined) continue;
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
}

const top = (map, n = 10) => [...map.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), 'tr')).slice(0, n);
const obj = (map) => Object.fromEntries([...map.entries()].sort((a, b) => b[1] - a[1]));

/** imageUrl → { format, folder, objectPath } */
export function classifyImageUrl(url, bucketName) {
  const u = String(url ?? '').trim();
  if (!u) return { format: 'boş', folder: null, objectPath: null };
  let objectPath = null;
  let format = 'diğer';
  try {
    const parsed = new URL(u);
    if (parsed.hostname === 'storage.googleapis.com') {
      const p = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''));
      if (p.startsWith(`${bucketName}/`)) objectPath = p.slice(bucketName.length + 1);
      format = 'storage.googleapis.com (genel URL)';
    } else if (parsed.hostname === 'firebasestorage.googleapis.com') {
      const m = parsed.pathname.match(/^\/v0\/b\/([^/]+)\/o\/(.+)$/);
      if (m && m[1] === bucketName) objectPath = decodeURIComponent(m[2]);
      format = parsed.searchParams.has('token') ? 'firebasestorage (token\'lı indirme URL\'si)' : 'firebasestorage (token\'sız)';
    } else {
      format = `diğer host: ${parsed.hostname}`;
    }
  } catch {
    format = 'geçersiz URL';
  }
  const folder = objectPath ? (objectPath.includes('/') ? objectPath.split('/')[0] + '/' : '(kök)') : null;
  return { format, folder, objectPath };
}

export function idFormat(id) {
  if (/^\d{5,7}$/.test(id)) return 'sayısal (5–7 hane, eski toplu içe aktarma)';
  if (/^\d+$/.test(id)) return `sayısal (${id.length} hane)`;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return 'UUID (Android)';
  if (/^[A-Za-z0-9]{20}$/.test(id)) return 'Firestore otomatik kimlik (20 karakter)';
  return 'diğer';
}

function dateOf(v) {
  if (v && typeof v === 'object' && v.__type === 'timestamp') return new Date(v.value);
  if (typeof v === 'number') return new Date(v > 1e12 ? v : v * 1000);
  if (typeof v === 'string' && !Number.isNaN(Date.parse(v))) return new Date(v);
  return null;
}

/**
 * Ana profil fonksiyonu.
 * @param {Record<string, Record<string, unknown>>} docs
 * @param {{ bucketName: string, currentYear: number }} opts
 */
export function profileBooks(docs, { bucketName, currentYear }) {
  const entries = Object.entries(docs).map(([docId, data]) => ({ docId, data: data ?? {} }));
  const N = entries.length;
  const D = entries.map((e) => e.data);

  // --- Alan tablosu (DATA.md §2) ---
  const allKeys = new Set();
  for (const d of D) for (const k of Object.keys(d)) allKeys.add(k);
  const fieldNames = [...KNOWN_FIELDS, ...[...allKeys].filter((k) => !KNOWN_FIELDS.includes(k)).sort()];
  const fields = {};
  for (const f of fieldNames) {
    const types = countBy(D, (d) => typeOf(d, f));
    fields[f] = {
      present: N - (types.get('yok') ?? 0),
      filled: D.filter((d) => isFilled(d, f)).length,
      types: obj(types),
      known: KNOWN_FIELDS.includes(f),
    };
  }

  // --- Alan notları ---
  const str = (d, k) => (typeof d[k] === 'string' ? d[k] : '');
  const notes = {};

  const idMissing = entries.filter((e) => !isFilled(e.data, 'id')).length;
  const idMismatch = entries.filter((e) => isFilled(e.data, 'id') && String(e.data.id) !== e.docId);
  notes.id = { missing: idMissing, mismatch: idMismatch.length, mismatchSamples: idMismatch.slice(0, 5).map((e) => ({ docId: e.docId, id: e.data.id })) };

  const titles = D.map((d) => str(d, 'title')).filter((t) => t.trim());
  notes.title = {
    allCaps: titles.filter((t) => /\p{L}/u.test(t) && t === upperTR(t)).length,
    total: titles.length,
    edgeWhitespace: titles.filter((t) => t !== t.trim()).length,
    doubleSpace: titles.filter((t) => /\s{2,}/.test(t.trim())).length,
  };

  const authorsRaw = D.map((d) => str(d, 'author'));
  const kollektif = countBy(authorsRaw.filter((a) => upperTR(clean(a)) === 'KOLLEKTİF' || upperTR(clean(a)) === 'KOLEKTİF'), (a) => JSON.stringify(a));
  notes.author = {
    distinctRaw: new Set(authorsRaw.filter((a) => a.trim())).size,
    distinctClean: new Set(authorsRaw.map(clean).filter(Boolean)).size,
    kollektifVariants: obj(kollektif),
    multiAuthor: authorsRaw.filter((a) => /,|\s-\s|&|\s+ve\s+/i.test(a)).length,
    edgeWhitespace: authorsRaw.filter((a) => a && a !== a.trim()).length,
  };

  const pubsRaw = D.map((d) => str(d, 'publisher'));
  notes.publisher = {
    distinctRaw: new Set(pubsRaw.filter((p) => p.trim())).size,
    distinctClean: new Set(pubsRaw.map(clean).filter(Boolean)).size,
    noInfo: pubsRaw.filter((p) => upperTR(clean(p)) === 'YAYINEVİ BİLGİSİ YOK').length,
  };

  const yearNums = D.map((d) => d.year).filter((y) => typeof y === 'number');
  const yearsPos = yearNums.filter((y) => y > 0);
  notes.year = {
    min: yearsPos.length ? Math.min(...yearsPos) : null,
    max: yearsPos.length ? Math.max(...yearsPos) : null,
    zero: yearNums.filter((y) => y === 0).length,
    future: entries.filter((e) => typeof e.data.year === 'number' && e.data.year > currentYear).map((e) => ({ docId: e.docId, title: clean(e.data.title), year: e.data.year })),
    nonNumber: obj(countBy(D.filter((d) => isFilled(d, 'year') && typeof d.year !== 'number'), (d) => JSON.stringify(d.year))),
  };

  notes.pages = {
    nonNumber: obj(countBy(D.filter((d) => isFilled(d, 'pages') && typeof d.pages !== 'number'), (d) => JSON.stringify(d.pages))),
    zero: D.filter((d) => d.pages === 0).length,
  };

  notes.size = { top: top(countBy(D.map((d) => clean(str(d, 'size'))).filter(Boolean), (s) => s), 10) };

  for (const k of ['price', 'current_value']) {
    notes[k] = {
      zero: D.filter((d) => d[k] === 0).length,
      negative: D.filter((d) => typeof d[k] === 'number' && d[k] < 0).length,
      nonNumber: obj(countBy(D.filter((d) => isFilled(d, k) && typeof d[k] !== 'number'), (d) => typeOf(d, k))),
    };
  }

  const desc = D.map((d) => str(d, 'description'));
  const descEmpty = D.filter((d) => {
    const v = clean(str(d, 'description'));
    return !v || upperTR(v) === 'AÇIKLAMA YOK';
  }).length;
  const realDesc = desc.map(clean).filter((v) => v && upperTR(v) !== 'AÇIKLAMA YOK');
  notes.description = {
    emptyOrPlaceholder: descEmpty,
    real: N - descEmpty,
    placeholderExact: desc.filter((v) => upperTR(clean(v)) === 'AÇIKLAMA YOK').length,
    over200: realDesc.filter((v) => v.length > 200).length,
    avgLength: realDesc.length ? Math.round(realDesc.reduce((a, v) => a + v.length, 0) / realDesc.length) : 0,
    withMarkdown: realDesc.filter((v) => /\*[^*\s][^*]*\*/.test(v)).length,
  };

  // Temmuz'dan sonra eklenen içerik alanları
  const cats = D.flatMap((d) => (Array.isArray(d.categories) ? d.categories : []));
  notes.categories = {
    distinct: new Set(cats).size,
    top: top(countBy(cats, (c) => String(c)), 30),
    perBook: Object.fromEntries([...countBy(D.filter((d) => Array.isArray(d.categories)), (d) => d.categories.length).entries()].sort((a, b) => a[0] - b[0])),
  };
  notes.category = { top: top(countBy(D.map((d) => str(d, 'category')).filter((c) => c.trim()), (c) => c), 10) };
  notes.hasDescription = { values: obj(countBy(D, (d) => (typeOf(d, 'hasDescription') === 'yok' ? '(alan yok)' : String(d.hasDescription)))) };
  notes.descriptionEmbedding = {
    dims: obj(countBy(D.filter((d) => d.descriptionEmbedding && typeof d.descriptionEmbedding === 'object'), (d) => {
      const v = d.descriptionEmbedding._values ?? d.descriptionEmbedding.values ?? d.descriptionEmbedding;
      return Array.isArray(v) ? `${v.length} boyut` : 'bilinmeyen biçim';
    })),
    withoutRealDescription: D.filter((d) => d.descriptionEmbedding && !(clean(str(d, 'description')) && upperTR(clean(str(d, 'description'))) !== 'AÇIKLAMA YOK')).length,
  };
  notes.location = { values: top(countBy(D.map((d) => str(d, 'location')).filter((v) => v.trim()), (v) => v), 10) };
  notes.isbn = { lengths: obj(countBy(D.map((d) => str(d, 'isbn').replace(/[^0-9Xx]/g, '')).filter(Boolean), (v) => `${v.length} hane`)) };

  const img = entries.map((e) => ({ ...e, c: classifyImageUrl(e.data.imageUrl, bucketName) }));
  notes.imageUrl = {
    formats: obj(countBy(img, (x) => x.c.format)),
    folders: obj(countBy(img, (x) => x.c.folder ?? '(yol çözülemedi)')),
    formatByFolder: obj(countBy(img, (x) => `${x.c.format} → ${x.c.folder ?? '—'}`)),
  };

  notes.coverSyncStatus = {
    values: obj(countBy(D, (d) => (typeOf(d, 'coverSyncStatus') === 'yok' ? '(alan yok)' : String(d.coverSyncStatus)))),
  };

  for (const k of ['createdAt', 'updatedAt']) {
    const dates = D.map((d) => dateOf(d[k])).filter(Boolean).map((x) => x.getTime());
    notes[k] = {
      types: fields[k].types,
      min: dates.length ? new Date(Math.min(...dates)).toISOString() : null,
      max: dates.length ? new Date(Math.max(...dates)).toISOString() : null,
    };
  }

  const ids = countBy(entries, (e) => idFormat(e.docId));
  const otherIds = entries.filter((e) => idFormat(e.docId) === 'diğer').slice(0, 5).map((e) => e.docId);

  // --- Arama/arayüzü etkileyen profil (DATA.md §3) ---
  const tap = (d) => [str(d, 'title'), str(d, 'author'), str(d, 'publisher')].join(' ');
  const decades = countBy(yearsPos.filter((y) => y >= 1800 && y <= currentYear), (y) => `${Math.floor(y / 10) * 10}'ler`);
  const searchProfile = {
    istanbulWord: D.filter((d) => words(tap(d)).some((w) => w.startsWith('istanbul'))).length,
    apostropheInTitle: D.filter((d) => /['’]/.test(str(d, 'title'))).length,
    gluedPunctuation: D.filter((d) => /[\p{L}\p{N}][.,]\p{L}/u.test(tap(d))).length,
    circumflex: D.filter((d) => /[ÂÎÛâîû]/.test(tap(d))).length,
    singleCharWordInTitle: D.filter((d) => words(str(d, 'title')).some((w) => w.length === 1)).length,
    romanNumeralInTitle: D.filter((d) => words(str(d, 'title')).some((w) => w.length >= 2 && /^(x{0,2})(ix|iv|v?i{0,3})$/.test(w))).length,
    seriesIstanbulum: D.filter((d) => words(tap(d)).includes('istanbulum')).length,
    years1990to2020: yearsPos.filter((y) => y >= 1990 && y <= 2020).length,
    decades: Object.fromEntries([...decades.entries()].sort((a, b) => a[0].localeCompare(b[0]))),
    topPublishers: top(countBy(pubsRaw.map(clean).filter(Boolean), (p) => p), 10),
    topAuthors: top(countBy(authorsRaw.map(clean).filter(Boolean), (a) => a), 10),
  };

  return {
    count: N,
    fields,
    notes,
    idFormats: obj(ids),
    otherIdSamples: otherIds,
    searchProfile,
    // Storage karşılaştırması için (canlı profilde kullanılır)
    _imageObjects: img.map((x) => ({ docId: x.docId, objectPath: x.c.objectPath, status: x.data.coverSyncStatus ?? null, title: clean(x.data.title) })),
  };
}
