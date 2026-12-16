// Ad birleştirme (Ö6): aynı yazarın ya da yayınevinin farklı yazımlarını bulur ve tek yazıma çevirme planı
// çıkarır. Hiçbir şey kendiliğinden değişmez: öneriler kullanıcıya gösterilir, o seçer.
// Büyük/küçük harf ve boşluk farkı zaten tek seçenek sayılıyor (keyOf); burada GERÇEK yazım farkları aranır.
// Saf; testlenir (tests/unit/quality-names.test.ts).
import { AUTHOR_SEPARATOR, cleanText, type Book } from '@/lib/books/schema';
import { keyOf } from '@/lib/search/facets';
import { fold } from '@/lib/search/fold';

export type NameField = 'author' | 'publisher';

export type NameVariant = {
  /** Katlanmış anahtar (büyük/küçük harf, boşluk, Türkçe harf farkı yok). */
  key: string;
  /** En sık görülen ham yazım. */
  label: string;
  /** Bu yazımı taşıyan kitap sayısı. */
  count: number;
  ids: string[];
};

export type NameReason = 'yazim' | 'kisaltma' | 'benzer';

export type NameGroup = {
  /** Kararlı kimlik: değişken anahtarlarının sıralı birleşimi (gizleme listesi bunu tutar). */
  id: string;
  field: NameField;
  reasons: NameReason[];
  /** Önerilen hedef önde. */
  variants: NameVariant[];
};

const PUBLISHER_STOP = new Set([
  'yayinlari',
  'yayinlar',
  'yayinevi',
  'yayincilik',
  'yayin',
  'yay',
  'yayinevleri',
  'kitabevi',
  'kitapevi',
  'kitapcilik',
  'basimevi',
  'matbaasi',
  'matbaa',
  'ltd',
  'sti',
  'as',
  'a',
  's',
  'tic',
  'san',
  've',
]);

/** Kelimelere böler: katlar, noktalama → boşluk. */
function words(s: string): string[] {
  return fold(s)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

/**
 * Gevşek anahtar: yazım farklarını siler.
 * - çift harf teke (KOLLEKTİF = KOLEKTİF),
 * - sondaki d/b → t/p (Reşad = Reşat, Ragıb = Ragıp, Mehmed = Mehmet),
 * - yayınevinde "Yayınları", "Yayınevi", "Ltd. Şti." gibi ekler atılır.
 */
export function looseKey(s: string, field: NameField): string {
  let ws = words(s).map((w) => {
    let x = w.replace(/(\p{L})\1+/gu, '$1');
    if (x.length >= 4) x = x.replace(/d$/, 't').replace(/b$/, 'p');
    return x;
  });
  if (field === 'publisher') {
    const kept = ws.filter((w) => !PUBLISHER_STOP.has(w));
    if (kept.length) ws = kept;
  }
  return ws.join(' ');
}

/** Tek harf yazım hatası aranacak en kısa kelime. */
export const MIN_TYPO_WORD = 7;

/** Damerau-Levenshtein (bitişik yer değiştirme dahil), `max`'ı aşınca erken çıkar. */
export function editDistance(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const m = a.length;
  const n = b.length;
  let prev2: number[] = [];
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v);
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[n];
}

/** Kısaltma mı: tek harfli kelime (R. E. KOÇU) ya da 2–5 harflik tek kelime (YKY). */
function isAbbrev(label: string): boolean {
  const ws = words(label);
  if (ws.length === 1) return ws[0].length >= 2 && ws[0].length <= 5;
  return ws.slice(0, -1).some((w) => w.length === 1);
}

/** Kitaplardaki yazımları toplar (yazarda her kişi ayrı). */
export function collectVariants(books: readonly Book[], field: NameField): NameVariant[] {
  const byKey = new Map<string, { spellings: Map<string, number>; ids: string[] }>();
  for (const b of books) {
    const names = field === 'author' ? b.authors : b.publisher ? [b.publisher] : [];
    const seen = new Set<string>();
    for (const raw of names) {
      const key = keyOf(raw);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      let v = byKey.get(key);
      if (!v) byKey.set(key, (v = { spellings: new Map(), ids: [] }));
      v.spellings.set(raw, (v.spellings.get(raw) ?? 0) + 1);
      v.ids.push(b.id);
    }
  }
  return [...byKey].map(([key, v]) => ({
    key,
    label: [...v.spellings].sort((a, b) => b[1] - a[1])[0][0],
    count: v.ids.length,
    ids: v.ids,
  }));
}

class UnionFind {
  parent = new Map<string, string>();
  reasons = new Map<string, Set<NameReason>>();
  find(x: string): string {
    let p = this.parent.get(x) ?? x;
    if (p !== x) {
      p = this.find(p);
      this.parent.set(x, p);
    }
    return p;
  }
  union(a: string, b: string, why: NameReason) {
    const ra = this.find(a);
    const rb = this.find(b);
    const rs = new Set([...(this.reasons.get(ra) ?? []), ...(this.reasons.get(rb) ?? []), why]);
    if (ra !== rb) this.parent.set(rb, ra);
    this.reasons.set(ra, rs);
  }
}

/** Önerilen hedef önde: kısaltma olmayan, sonra en çok kitapta geçen, sonra uzun yazım. */
function byPreference(a: NameVariant, b: NameVariant) {
  return Number(isAbbrev(a.label)) - Number(isAbbrev(b.label)) || b.count - a.count || b.label.length - a.label.length;
}

export function findNameGroups(books: readonly Book[], field: NameField): NameGroup[] {
  const variants = collectVariants(books, field);
  const uf = new UnionFind();
  const loose = new Map<string, string>(); // variant key → loose key

  // 1) Aynı gevşek anahtar: yazım farkı.
  const byLoose = new Map<string, string[]>();
  for (const v of variants) {
    const l = looseKey(v.label, field) || v.key;
    loose.set(v.key, l);
    const arr = byLoose.get(l);
    if (arr) arr.push(v.key);
    else byLoose.set(l, [v.key]);
  }
  for (const keys of byLoose.values()) for (let i = 1; i < keys.length; i++) uf.union(keys[0], keys[i], 'yazim');

  // 2) Tek kelimede tek harf farkı, diğer kelimeler aynı: yazım hatası (GÜLERSOY / GÜLERSYO).
  // Kısa kelimede tek harf çoğu zaman başka bir addır (ORHAN / ERHAN, KEMAL / CEMAL, KAYA / KARA): en az 7 harf.
  // Yazarda yalnız soyadı (son kelime); adlar arasında tek harf farkı ayrı kişidir.
  const masked = new Map<string, { key: string; word: string }[]>();
  for (const [l, keys] of byLoose) {
    const ws = l.split(' ');
    ws.forEach((w, i) => {
      if (w.length < MIN_TYPO_WORD) return;
      if (field === 'author' && ws.length > 1 && i !== ws.length - 1) return;
      const sig = `${ws.length}|${i}|${ws.filter((_, j) => j !== i).join(' ')}`;
      const arr = masked.get(sig) ?? [];
      arr.push({ key: keys[0], word: w });
      masked.set(sig, arr);
    });
  }
  for (const arr of masked.values()) {
    if (arr.length < 2 || arr.length > 400) continue;
    for (let i = 0; i < arr.length; i++)
      for (let j = i + 1; j < arr.length; j++) {
        const a = arr[i];
        const b = arr[j];
        if (a.word !== b.word && editDistance(a.word, b.word, 1) <= 1) uf.union(a.key, b.key, 'benzer');
      }
  }

  // 3) Kısaltmalar.
  if (field === 'author') {
    // "R. E. KOÇU" ↔ "REŞAD EKREM KOÇU": soyadı aynı, adların baş harfleri aynı.
    const sigOf = (l: string) => {
      const ws = l.split(' ');
      if (ws.length < 2 || ws[ws.length - 1].length < 3) return null;
      return ws.slice(0, -1).map((w) => w[0]).join('') + ' ' + ws[ws.length - 1];
    };
    const full = new Map<string, string[]>();
    const abbr: { key: string; sig: string }[] = [];
    for (const v of variants) {
      const l = loose.get(v.key)!;
      const sig = sigOf(l);
      if (!sig) continue;
      const ws = l.split(' ');
      if (ws.slice(0, -1).some((w) => w.length === 1)) abbr.push({ key: v.key, sig });
      else full.set(sig, [...(full.get(sig) ?? []), v.key]);
    }
    for (const a of abbr) for (const k of full.get(a.sig) ?? []) uf.union(a.key, k, 'kisaltma');
  } else {
    // "YKY" ↔ "YAPI KREDİ YAYINLARI": tek kelimelik kısaltma, öbürünün kelimelerinin baş harfleri.
    const initials = new Map<string, string[]>();
    for (const v of variants) {
      const ws = words(v.label);
      if (ws.length >= 2 && ws.length <= 5) {
        const ini = ws.map((w) => w[0]).join('');
        initials.set(ini, [...(initials.get(ini) ?? []), v.key]);
      }
    }
    for (const v of variants) {
      const ws = words(v.label);
      if (ws.length === 1 && isAbbrev(v.label)) for (const k of initials.get(ws[0]) ?? []) uf.union(v.key, k, 'kisaltma');
    }
  }

  const groups = new Map<string, NameVariant[]>();
  for (const v of variants) {
    const r = uf.find(v.key);
    const arr = groups.get(r);
    if (arr) arr.push(v);
    else groups.set(r, [v]);
  }
  const out: NameGroup[] = [];
  for (const [root, vs] of groups) {
    if (vs.length < 2) continue;
    vs.sort(byPreference);
    out.push({
      id: `${field}:${vs.map((v) => v.key).sort().join('|')}`,
      field,
      reasons: [...(uf.reasons.get(root) ?? [])],
      variants: vs,
    });
  }
  // Çok kitabı etkileyen gruplar önce.
  return out.sort((a, b) => b.variants.reduce((s, v) => s + v.count, 0) - a.variants.reduce((s, v) => s + v.count, 0));
}

/**
 * Yazar metnindeki eşleşen kişileri hedef yazımla değiştirir; ayraçları (", ", " - ", " & ", " VE ") korur.
 * Değişiklikten sonra aynı kişi iki kez kalırsa ikincisi (önündeki ayraçla) atılır.
 */
export function rewriteAuthors(author: string, fromKeys: ReadonlySet<string>, target: string): string {
  const re = new RegExp(`(${AUTHOR_SEPARATOR.source})`);
  const parts = author.split(re);
  const out: string[] = [];
  const seen = new Set<string>();
  // split yakalama grubuyla: [ad, ayraç, ad, ayraç, ...]; ayraç grubu bir kez yakalanır.
  for (let i = 0; i < parts.length; i += 2) {
    const name = cleanText(parts[i] ?? '');
    const sep = i > 0 ? parts[i - 1] : '';
    if (!name) continue;
    const next = fromKeys.has(keyOf(name)) ? target : name;
    const k = keyOf(next);
    if (seen.has(k)) continue;
    seen.add(k);
    if (out.length) out.push(sep);
    out.push(next);
  }
  return cleanText(out.join(''));
}

export type MergeChange = { id: string; before: string; after: string };

/** Birleştirme planı: hangi kitabın alanı neye dönüşecek. Değişmeyen kitap listeye girmez. */
export function planNameMerge(books: readonly Book[], field: NameField, fromKeys: ReadonlySet<string>, target: string): MergeChange[] {
  const t = cleanText(target);
  if (!t) return [];
  const out: MergeChange[] = [];
  for (const b of books) {
    if (field === 'publisher') {
      if (b.publisher && fromKeys.has(keyOf(b.publisher)) && b.publisher !== t) out.push({ id: b.id, before: b.publisher, after: t });
    } else if (b.authors.some((a) => fromKeys.has(keyOf(a)))) {
      const after = rewriteAuthors(b.author, fromKeys, t);
      if (after !== b.author) out.push({ id: b.id, before: b.author, after });
    }
  }
  return out;
}
